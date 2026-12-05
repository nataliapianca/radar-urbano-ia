import os
import hmac
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import UUID

from dotenv import load_dotenv

from fastapi import BackgroundTasks, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from app.classificador import classificar_em_segundo_plano
from app.schemas.classificacao import ClassificacaoIA
from app.geocodificacao import GeocodificacaoIndisponivel, buscar_endereco
from app.repositorio import RepositorioRelatos
from app.schemas.relatos import (
    EnderecoBusca,
    OpcoesLocalizacao,
    RelatoCriar,
    RelatoResposta,
    RelatosLista,
)


# Lê backend/.env (DATABASE_URL, GEOAPIFY_API_KEY...). Não sobrescreve variáveis já definidas.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def criar_repositorio():
    """PostgreSQL quando DATABASE_URL está definida; senão, memória (útil para testes)."""
    url = os.getenv("DATABASE_URL", "").strip()
    if not url:
        return RepositorioRelatos()
    from app.repositorio_postgres import RepositorioPostgres
    return RepositorioPostgres(url, modelo_ia=os.getenv("MODELO_IA", "openai/gpt-oss-120b"))


def criar_app() -> FastAPI:
    @asynccontextmanager
    async def ciclo_de_vida(app: FastAPI):
        yield
        fechar = getattr(app.state.repositorio, "fechar", None)
        if fechar:
            fechar()

    app = FastAPI(title="Radar Urbano IA", version="0.3.0",
                  description="API para registro e classificação de problemas urbanos",
                  lifespan=ciclo_de_vida)
    app.state.repositorio = criar_repositorio()
    app.state.classificacao_api_key = os.getenv("CLASSIFICACAO_API_KEY", "").strip()
    auto_classificar = os.getenv("AUTO_CLASSIFICAR", "true").strip().lower() == "true"
    origens = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[o.strip() for o in origens.split(",") if o.strip()],
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Content-Type", "X-Classificacao-Key"],
    )

    @app.get("/")
    def read_root():
        return {"status": "online", "mensagem": "API do Radar Urbano IA rodando"}

    @app.post("/relatos", response_model=RelatoResposta, status_code=201)
    def criar_relato(dados: RelatoCriar, request: Request, tarefas: BackgroundTasks):
        repositorio = request.app.state.repositorio
        relato = repositorio.criar(dados)
        if auto_classificar:
            tarefas.add_task(classificar_em_segundo_plano, repositorio, relato.id, relato.texto)
        return relato

    @app.post("/localizacoes/buscar", response_model=OpcoesLocalizacao)
    def buscar_localizacao(dados: EnderecoBusca):
        try:
            return OpcoesLocalizacao(resultados=buscar_endereco(dados.endereco))
        except GeocodificacaoIndisponivel as erro:
            raise HTTPException(status_code=503, detail=str(erro)) from erro

    @app.get("/relatos", response_model=RelatosLista)
    def listar_relatos(request: Request):
        return RelatosLista(relatos=request.app.state.repositorio.listar())

    @app.get("/relatos/{relato_id}", response_model=RelatoResposta)
    def buscar_relato(relato_id: UUID, request: Request):
        relato = request.app.state.repositorio.buscar(relato_id)
        if relato is None:
            raise HTTPException(status_code=404, detail="Relato não encontrado")
        return relato

    @app.put("/relatos/{relato_id}/classificacao", response_model=RelatoResposta)
    def classificar_relato(relato_id: UUID, dados: ClassificacaoIA, request: Request,
                           chave: str | None = Header(default=None, alias="X-Classificacao-Key")):
        chave_configurada = request.app.state.classificacao_api_key
        if not chave_configurada:
            raise HTTPException(
                status_code=503,
                detail="Rota de classificação manual desativada: CLASSIFICACAO_API_KEY não foi configurada.",
            )
        if not chave or not hmac.compare_digest(chave, chave_configurada):
            raise HTTPException(status_code=401, detail="Credencial de classificação ausente ou inválida.")
        relato = request.app.state.repositorio.classificar(relato_id, dados)
        if relato is None:
            raise HTTPException(status_code=404, detail="Relato não encontrado")
        return relato

    return app


app = criar_app()
