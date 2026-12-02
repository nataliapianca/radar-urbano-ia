"""Testes do repositório PostgreSQL e da API usando o banco.

Só rodam quando TEST_DATABASE_URL aponta para um banco DESCARTÁVEL: cada teste
apaga e recria as tabelas com o SCRIPT_BANCO.SQL. Nunca use a URL do banco do Aiven
com dados reais aqui. Sem a variável, os testes são pulados.
"""
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from uuid import uuid4

import pytest

URL = os.getenv("TEST_DATABASE_URL", "").strip()
pytestmark = pytest.mark.skipif(not URL, reason="TEST_DATABASE_URL não definida")

RAIZ = Path(__file__).resolve().parents[1]
TABELAS = ["informacao_relevante", "historico_status", "classificacao", "relato",
           "status_relato", "prioridade", "categoria"]


@pytest.fixture
def repo():
    import psycopg
    from app.repositorio_postgres import RepositorioPostgres

    with psycopg.connect(URL, autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS " + ", ".join(TABELAS) + " CASCADE")
        conn.execute((RAIZ / "SCRIPT_BANCO.SQL").read_text(encoding="utf-8"))
        conn.execute((RAIZ / "migracoes" / "001_relato_atribuicao.sql").read_text(encoding="utf-8"))
    repositorio = RepositorioPostgres(URL, modelo_ia="teste")
    yield repositorio
    repositorio.fechar()


def _relato(texto="Buraco grande na avenida principal"):
    from app.schemas.relatos import Localizacao, RelatoCriar
    return RelatoCriar(texto=texto, localizacao=Localizacao(
        latitude=-20.3, longitude=-40.3, endereco="Av. Beira Mar, Vitória", atribuicao="© OSM"))


def _classificacao(**alt):
    from app.schemas.classificacao import ClassificacaoIA
    dados = dict(categoria="Infraestrutura", prioridade="Alta", setor="Obras Viárias",
                 risco_associado="Risco de acidente", informacoes_relevantes=["Buraco", "Avenida"])
    return ClassificacaoIA(**{**dados, **alt})


def test_criar_e_buscar(repo):
    from app.schemas.relatos import StatusRelato
    relato = repo.criar(_relato())
    assert relato.status == StatusRelato.RECEBIDO
    assert relato.classificacao is None
    assert relato.localizacao.endereco == "Av. Beira Mar, Vitória"
    assert relato.localizacao.atribuicao == "© OSM"
    assert repo.buscar(relato.id) == relato
    assert repo.buscar(uuid4()) is None


def test_classificar_grava_e_muda_status(repo):
    from app.schemas.relatos import StatusRelato
    relato = repo.criar(_relato())
    classificado = repo.classificar(relato.id, _classificacao())
    assert classificado.status == StatusRelato.CLASSIFICADO
    assert classificado.classificacao.setor == "Obras Viárias"
    assert classificado.classificacao.informacoes_relevantes == ["Buraco", "Avenida"]
    assert repo.classificar(uuid4(), _classificacao()) is None


def test_reclassificar_mantem_uma_vigente(repo):
    import psycopg
    relato = repo.criar(_relato())
    repo.classificar(relato.id, _classificacao())
    novo = repo.classificar(relato.id, _classificacao(prioridade="Baixa", informacoes_relevantes=[]))
    assert novo.classificacao.prioridade.value == "Baixa"
    assert novo.classificacao.informacoes_relevantes == []
    with psycopg.connect(URL) as conn:
        total, vigentes = conn.execute(
            "SELECT count(*), count(*) FILTER (WHERE vigente) FROM classificacao WHERE relato_id = %s",
            (relato.id,)).fetchone()
        historico = conn.execute(
            "SELECT count(*) FROM historico_status WHERE relato_id = %s", (relato.id,)).fetchone()[0]
    assert (total, vigentes) == (2, 1)
    assert historico == 2  # criação + Recebido -> Classificado


def test_listar_em_ordem_de_criacao(repo):
    ids = [repo.criar(_relato(f"Relato número {i:02d} da lista")).id for i in range(5)]
    assert [r.id for r in repo.listar()] == ids


def test_classificacoes_concorrentes(repo):
    relato = repo.criar(_relato())
    with ThreadPoolExecutor(max_workers=5) as ex:
        list(ex.map(lambda _: repo.classificar(relato.id, _classificacao()), range(10)))
    assert repo.buscar(relato.id).classificacao is not None


def test_api_com_banco(repo, relato_valido, classificacao_valida):
    from fastapi.testclient import TestClient
    from app.main import criar_app

    app = criar_app()
    app.state.repositorio = repo
    with TestClient(app) as client:
        criado = client.post("/relatos", json=relato_valido).json()
        resp = client.put(f"/relatos/{criado['id']}/classificacao", json=classificacao_valida)
        assert resp.status_code == 200
        assert resp.json()["status"] == "Classificado"
        assert client.get("/relatos").json()["relatos"][0]["id"] == criado["id"]
