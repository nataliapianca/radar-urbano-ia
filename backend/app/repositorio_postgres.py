"""Repositório de relatos persistido em PostgreSQL (ex.: Aiven).

Mesma interface do RepositorioRelatos em memória: criar, listar, buscar e classificar.
O esquema é o do SCRIPT_BANCO.SQL (+ migracoes/001_relato_atribuicao.sql).

Mapeamento API -> banco:
- localizacao.endereco   -> relato.referencia_local
- localizacao.atribuicao -> relato.atribuicao
- classificacao          -> classificacao (linha vigente) + informacao_relevante
- mudanças de status     -> historico_status
"""
from uuid import UUID

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.schemas.classificacao import ClassificacaoIA
from app.schemas.relatos import Localizacao, RelatoCriar, RelatoResposta, StatusRelato

_SELECT_RELATOS = """
SELECT r.id, r.texto, r.latitude, r.longitude, r.referencia_local, r.atribuicao,
       s.nome AS status, r.criado_em,
       c.id AS classificacao_id, cat.nome AS categoria, p.nome AS prioridade,
       c.setor, c.risco_associado,
       COALESCE((SELECT array_agg(i.texto ORDER BY i.ordem)
                   FROM informacao_relevante i
                  WHERE i.classificacao_id = c.id), '{}') AS informacoes_relevantes
  FROM relato r
  JOIN status_relato s   ON s.id = r.status_id
  LEFT JOIN classificacao c ON c.relato_id = r.id AND c.vigente
  LEFT JOIN categoria cat   ON cat.id = c.categoria_id
  LEFT JOIN prioridade p    ON p.id = c.prioridade_id
"""


def _para_resposta(linha: dict) -> RelatoResposta:
    classificacao = None
    if linha["classificacao_id"] is not None:
        classificacao = ClassificacaoIA(
            categoria=linha["categoria"],
            prioridade=linha["prioridade"],
            setor=linha["setor"],
            risco_associado=linha["risco_associado"],
            informacoes_relevantes=list(linha["informacoes_relevantes"]),
        )
    return RelatoResposta(
        id=linha["id"],
        texto=linha["texto"],
        localizacao=Localizacao(
            latitude=linha["latitude"],
            longitude=linha["longitude"],
            endereco=linha["referencia_local"],
            atribuicao=linha["atribuicao"],
        ),
        status=StatusRelato(linha["status"]),
        criado_em=linha["criado_em"],
        classificacao=classificacao,
    )


class RepositorioPostgres:
    def __init__(self, url: str, modelo_ia: str | None = None):
        self._modelo_ia = modelo_ia
        self._pool = ConnectionPool(
            url,
            min_size=1,
            max_size=5,
            kwargs={"row_factory": dict_row},
            check=ConnectionPool.check_connection,  # descarta conexões derrubadas pelo servidor
            open=True,
        )

    def fechar(self):
        self._pool.close()

    def criar(self, dados: RelatoCriar) -> RelatoResposta:
        loc = dados.localizacao
        with self._pool.connection() as conn:  # o bloco é uma transação
            relato_id = conn.execute(
                """
                INSERT INTO relato (texto, latitude, longitude, referencia_local, atribuicao, status_id)
                VALUES (%s, %s, %s, %s, %s,
                        (SELECT id FROM status_relato WHERE nome = %s))
                RETURNING id
                """,
                (dados.texto, loc.latitude, loc.longitude, loc.endereco, loc.atribuicao,
                 StatusRelato.RECEBIDO.value),
            ).fetchone()["id"]
            conn.execute(
                """
                INSERT INTO historico_status (relato_id, status_anterior_id, status_novo_id)
                SELECT %s, NULL, status_id FROM relato WHERE id = %s
                """,
                (relato_id, relato_id),
            )
            return self._buscar(conn, relato_id)

    def listar(self) -> list[RelatoResposta]:
        with self._pool.connection() as conn:
            linhas = conn.execute(_SELECT_RELATOS + " ORDER BY r.criado_em, r.id").fetchall()
        return [_para_resposta(linha) for linha in linhas]

    def buscar(self, relato_id: UUID) -> RelatoResposta | None:
        with self._pool.connection() as conn:
            return self._buscar(conn, relato_id)

    def classificar(self, relato_id: UUID, dados: ClassificacaoIA) -> RelatoResposta | None:
        with self._pool.connection() as conn:
            # Trava o relato para que duas classificações simultâneas não deixem duas vigentes
            atual = conn.execute(
                """
                SELECT r.status_id, s.nome AS status
                  FROM relato r JOIN status_relato s ON s.id = r.status_id
                 WHERE r.id = %s
                   FOR UPDATE OF r
                """,
                (relato_id,),
            ).fetchone()
            if atual is None:
                return None

            conn.execute(
                "UPDATE classificacao SET vigente = false WHERE relato_id = %s AND vigente",
                (relato_id,),
            )
            classificacao_id = conn.execute(
                """
                INSERT INTO classificacao
                       (relato_id, categoria_id, prioridade_id, setor, risco_associado, modelo_ia)
                VALUES (%s,
                        (SELECT id FROM categoria  WHERE nome = %s),
                        (SELECT id FROM prioridade WHERE nome = %s),
                        %s, %s, %s)
                RETURNING id
                """,
                (relato_id, dados.categoria.value, dados.prioridade.value,
                 dados.setor, dados.risco_associado, self._modelo_ia),
            ).fetchone()["id"]

            if dados.informacoes_relevantes:
                with conn.cursor() as cur:
                    cur.executemany(
                        "INSERT INTO informacao_relevante (classificacao_id, ordem, texto) "
                        "VALUES (%s, %s, %s)",
                        [(classificacao_id, ordem, texto)
                         for ordem, texto in enumerate(dados.informacoes_relevantes, start=1)],
                    )

            # Mesma regra do repositório em memória: só sai de "Recebido" para "Classificado"
            if atual["status"] == StatusRelato.RECEBIDO.value:
                novo_status_id = conn.execute(
                    """
                    UPDATE relato
                       SET status_id = (SELECT id FROM status_relato WHERE nome = %s)
                     WHERE id = %s
                    RETURNING status_id
                    """,
                    (StatusRelato.CLASSIFICADO.value, relato_id),
                ).fetchone()["status_id"]
                conn.execute(
                    "INSERT INTO historico_status (relato_id, status_anterior_id, status_novo_id) "
                    "VALUES (%s, %s, %s)",
                    (relato_id, atual["status_id"], novo_status_id),
                )

            return self._buscar(conn, relato_id)

    @staticmethod
    def _buscar(conn, relato_id: UUID) -> RelatoResposta | None:
        linha = conn.execute(_SELECT_RELATOS + " WHERE r.id = %s", (relato_id,)).fetchone()
        return _para_resposta(linha) if linha else None
