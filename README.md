# 🏙️ Radar Urbano IA

### Plataforma inteligente para registro, classificação e priorização de problemas urbanos

> **Viu um problema na sua rua? Conte do seu jeito. A IA organiza, prioriza e indica quem deve resolver.**

O **Radar Urbano IA** é uma plataforma web desenvolvida para o **Projeto Integrador IV da FAESA**. Seu objetivo é facilitar o registro e a organização de problemas urbanos relatados pela população.

A proposta usa **Inteligência Artificial (IA)** e **Modelos de Linguagem (LLMs)** para transformar relatos escritos em linguagem natural em informações estruturadas: **categoria, prioridade, risco associado e setor responsável**.

## 🌐 Como acessar

- **Aplicação publicada:** [Radar Urbano IA](https://radar-urbano.onrender.com)
- **Frontend no Render:** [radar-urbano-frontend.onrender.com](https://radar-urbano-frontend.onrender.com/)
- **Histórico de deployments no GitHub:** [Deployments](https://github.com/nataliapianca/radar-urbano-ia/deployments)

O backend pode entrar em suspensão no plano gratuito do Render quando fica sem
acessos. Na primeira visita após esse período, aguarde enquanto o serviço volta
a iniciar.

---

## 🎯 Objetivo

Permitir que cidadãos registrem problemas urbanos de forma simples, descrevendo a situação do seu próprio jeito. A partir do relato, a plataforma deverá:

- 📝 Interpretar o problema informado;
- 🏷️ Classificar a ocorrência;
- ⚠️ Definir um nível de prioridade;
- 📌 Extrair informações relevantes;
- 🏢 Sugerir o setor responsável;
- 📍 Associar a ocorrência à sua localização;
- 🗺️ Organizar as ocorrências em um mapa;
- 📊 Gerar indicadores para acompanhamento.

## 💡 Problema

Ao identificar um problema urbano, o cidadão nem sempre sabe para qual órgão ou setor deve enviar a solicitação, qual é a prioridade da ocorrência, como descrevê-la de forma estruturada ou se outras pessoas já relataram algo semelhante. Além disso, relatos em linguagem natural não seguem um padrão, o que dificulta sua classificação, priorização e encaminhamento.

---

## 🏗️ Arquitetura inicial

O projeto segue uma arquitetura **cliente-servidor em camadas**, dividida em três partes:

| Parte | Pasta | Tecnologia | Situação atual |
|---|---|---|---|
| **Frontend** | `frontend/` | React 19 + Vite + React Router + Leaflet | Telas conectadas à API: cadastro com busca de endereço, consulta, mapa da Grande Vitória/ES e painel |
| **Backend (API)** | `backend/` | Python + FastAPI + Pydantic | API REST funcional, com **armazenamento em memória** |
| **IA** | `ia/` | Python + API Groq (modelo `openai/gpt-oss-120b`) | Classifica automaticamente os relatos cadastrados (chamada pelo backend) |

> ⚠️ O frontend consome a API para cadastrar e listar relatos. O cadastro localiza endereços com Geoapify; a busca exige `GEOAPIFY_API_KEY` no backend. Ao cadastrar um relato, o backend chama a IA em segundo plano e grava a classificação.

### Diagrama — estado atual

```mermaid
flowchart LR
    U[👤 Usuário] --> FE["Frontend React<br/>(cadastro e consulta)"]
    API["Backend FastAPI<br/>rotas /relatos"] --> MEM[("Repositório<br/>em memória")]
    IA --> GROQ["API Groq<br/>gpt-oss-120b"]
    FE -->|"cadastro, endereço e consulta"| API
    API --> GEO["Geoapify<br/>geocodificação"]
    API -->|"classificação em segundo plano"| IA["ia/UrbanIA.py"]
```

### Fluxo de integração

Ao receber um relato, o backend responde na hora e agenda a classificação pela IA em segundo plano (`app/classificador.py`). O frontend consulta a lista até o relato aparecer classificado. A rota `PUT /relatos/{id}/classificacao` continua disponível para classificações externas, como o script `ia/integrar_backend.py`.

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as Backend (FastAPI)
    participant IA as ia/UrbanIA.py
    participant G as Groq (LLM)
    FE->>API: POST /relatos (texto + localização)
    API-->>FE: 201 · status "Recebido"
    API->>IA: classificar_relato(texto) em segundo plano
    IA->>G: Solicita classificação do texto
    G-->>IA: categoria, prioridade, setor, risco
    IA-->>API: classificação gravada · status "Classificado"
    FE->>API: GET /relatos (a cada 3 s, por até 1 min)
    API-->>FE: Relatos com classificação
```

### Backend (`backend/`)

| Arquivo | Responsabilidade |
|---|---|
| `app/main.py` | Cria a aplicação FastAPI, configura o CORS e define as rotas |
| `app/geocodificacao.py` | Consulta a API Geoapify para converter endereço em coordenadas |
| `app/repositorio.py` | Armazena os relatos em memória (dicionário protegido por `Lock`) |
| `app/schemas/relatos.py` | Modelos `Localizacao`, `RelatoCriar`, `RelatoResposta`, `RelatosLista` e enum `StatusRelato` |
| `app/schemas/classificacao.py` | Modelo `ClassificacaoIA` e enums `Categoria` e `Prioridade` |
| `CONTRATO_API.md` | Contrato detalhado da API e da classificação |

**Rotas disponíveis:**

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| `GET` | `/` | Verifica se a API está online | 200 |
| `POST` | `/relatos` | Registra um relato | 201, 422 |
| `POST` | `/localizacoes/buscar` | Busca endereço e retorna opções com coordenadas | 200, 422, 503 |
| `GET` | `/relatos` | Lista os relatos em ordem de cadastro | 200 |
| `GET` | `/relatos/{id}` | Busca um relato pelo UUID | 200, 404, 422 |
| `PUT` | `/relatos/{id}/classificacao` | Registra ou substitui a classificação | 200, 404, 422 |

### Modelo de dados

```mermaid
erDiagram
    RELATO ||--|| LOCALIZACAO : possui
    RELATO ||--o| CLASSIFICACAO : "pode ter"
    RELATO {
        UUID id
        string texto "10 a 5000 caracteres"
        enum status "Recebido | Classificado | Em andamento | Resolvido"
        datetime criado_em "UTC, ISO 8601"
    }
    LOCALIZACAO {
        float latitude "-90 a 90"
        float longitude "-180 a 180"
    }
    CLASSIFICACAO {
        enum categoria
        enum prioridade "Alta | Média | Baixa"
        string setor "1 a 150 caracteres"
        string risco_associado "1 a 1000 caracteres"
        list informacoes_relevantes "até 20 itens"
    }
```

**Categorias:** Infraestrutura, Iluminação, Limpeza Urbana, Trânsito, Segurança e Meio Ambiente.

**Ciclo de status:** o relato é criado como `Recebido` e passa a `Classificado` quando recebe uma classificação. Os status `Em andamento` e `Resolvido` já existem no modelo, mas ainda não há rota para aplicá-los.

### Frontend (`frontend/`)

| Pasta/arquivo | Responsabilidade |
|---|---|
| `src/App.jsx` | Definição das rotas |
| `src/pages/` | Telas da aplicação |
| `src/components/` | Componentes compartilhados (layout, cartões, ícones, selos de prioridade) |
| `src/context/` e `src/hooks/` | Estado dos relatos durante a sessão (`ReportsProvider`, `useReports`) |
| `src/data/` | Categorias e relatos de exemplo |
| `src/utils/` | Funções de formatação e busca |

**Telas:**

| Rota | Tela | Função |
|---|---|---|
| `/` | Registrar relato | Formulário de descrição e endereço; usuário escolhe um resultado geocodificado |
| `/relatos` | Ocorrências | Lista com busca textual e filtros por categoria e prioridade |
| `/relatos/:reportId` | Detalhe do relato | Dados do relato e resultado da análise |
| `/mapa` | Mapa | Mapa da Grande Vitória/ES (Leaflet + OpenStreetMap) com os relatos na cor da prioridade |
| `/painel` | Painel | Indicadores por categoria e prioridade |
| `*` | Página não encontrada | Rota inexistente |

```mermaid
flowchart TD
    A[Registrar relato /] -->|Enviar formulário válido| D[Detalhe do relato]
    A -->|Explorar exemplos| B[Ocorrências /relatos]
    B -->|Selecionar relato| D
    C[Mapa /mapa] -->|Clicar em marcador| D
    E[Painel /painel] -->|Consultar ocorrências| B
    N[Menu principal] --> A & B & C & E
```

> Os relatos ficam na memória do backend e são removidos quando o servidor reinicia.

### IA (`ia/`)

O módulo `ia/UrbanIA.py` classifica o relato em categoria, prioridade, setor e risco usando o modelo `openai/gpt-oss-120b` pela API Groq. O backend o chama em segundo plano a cada relato cadastrado (desative com `AUTO_CLASSIFICAR=false`). A chave é lida de `GROQ_API_KEY`, no arquivo `ia/.env`, que não é versionado. Detalhes em [`ia/README.md`](ia/README.md).

---

## 🧰 Tecnologias

| Tecnologia | Finalidade |
|---|---|
| Python, FastAPI, Pydantic, Uvicorn | API REST, validação de dados e servidor |
| pytest, httpx, pytest-cov | Testes automatizados, cobertura e eval da IA |
| React, React Router, Vite, ESLint | Interface web, navegação, build e lint |
| Groq API (SDK `openai`/`groq`) | Acesso ao modelo de linguagem |
| Jira | Organização das Sprints |

---

## ▶️ Como executar

Consulte também [`README_API_KEYS.md`](README_API_KEYS.md) para configurar as
chaves localmente e no deploy sem publicá-las.

### Pré-requisitos

- Python 3 e `pip`
- Node.js e `npm` (frontend validado com Node.js 24.19.0)

### Backend

A partir da pasta `backend`:

```bash
python -m venv venv

# Windows (PowerShell)
.\venv\Scripts\Activate.ps1
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

No Windows/PowerShell, mantenha um terminal na pasta `backend` para a API.
Não execute `python -m uvicorn app.main:app` dentro de `frontend`: o módulo
`app` pertence ao backend. O frontend usa outro terminal, na pasta `frontend`,
com `npm run dev`.

- API: http://127.0.0.1:8000
- Documentação interativa: http://127.0.0.1:8000/docs

Por padrão, o CORS libera `http://localhost:5173` e `http://127.0.0.1:5173`. Para liberar outras origens, defina a variável `CORS_ORIGINS` com as URLs separadas por vírgula.

Para manter as chaves entre sessões, copie `backend/.env.example` para
`backend/.env` e preencha os valores nesse arquivo. O backend carrega esse
arquivo ao iniciar. Ele é ignorado pelo Git; nunca publique suas chaves. Se
preferir usar uma variável temporária no PowerShell, escreva
`$env:GEOAPIFY_API_KEY = "sua_chave"` no mesmo terminal em que iniciará a API;
ela dura apenas até fechar aquele terminal.

> Os dados ficam em memória e são perdidos sempre que o servidor reinicia.

### Frontend

A partir da pasta `frontend`:

```bash
npm install
npm run dev
```

Outros scripts: `npm run build`, `npm run preview` e `npm run lint`.

### Publicar na nuvem (Render + PostgreSQL)

O arquivo [`render.yaml`](render.yaml) descreve a API FastAPI e o frontend
estático como serviços gratuitos no Render. Para publicar:

1. Envie este repositório para o GitHub e, no Render, escolha **New → Blueprint**
   e conecte o repositório.
2. Crie um projeto PostgreSQL no Supabase e copie a URL de conexão do modo
   **Session pooler** (IPv4), que usa a porta 5432. No SQL Editor do Supabase,
   execute primeiro [`SCRIPT_BANCO.SQL`](SCRIPT_BANCO.SQL) e depois
   [`migracoes/001_relato_atribuicao.sql`](migracoes/001_relato_atribuicao.sql).
3. Na criação do Blueprint, informe `DATABASE_URL`, `GEOAPIFY_API_KEY` e
   `GROQ_API_KEY` quando o Render solicitar. `CLASSIFICACAO_API_KEY` é gerada
   pelo próprio Render. Não coloque chaves no frontend nem no GitHub.
4. Aguarde os dois serviços ficarem disponíveis. O Blueprint configura a URL da
   API no build do frontend e libera CORS para a origem do frontend.
5. Abra a URL pública do frontend e envie um relato de teste.

O plano gratuito do Render suspende serviços web após 15 minutos sem tráfego;
a primeira chamada depois disso pode levar cerca de um minuto. O Supabase Free
pode pausar projetos após uma semana de pouca atividade. A API precisa de
PostgreSQL: sem `DATABASE_URL`, seus relatos ficam apenas na memória. A chave
`CLASSIFICACAO_API_KEY` protege a rota de classificação manual; a classificação
automática feita pelo backend continua funcionando sem expor essa chave ao
navegador.

### Testes

A partir da raiz do projeto, com o ambiente virtual do backend ativo:

```bash
pip install -r backend/requirements-dev.txt
python -B -m pytest -q                 # suíte completa
python tests/registrar_resultados.py   # roda e salva resumo, cobertura e JUnit em tests/resultados/
```

Os testes não precisam de banco de dados nem de chave do Groq: o Groq e o
Geoapify são simulados. Detalhes em [`tests/README.md`](tests/README.md).

### Avaliação da IA (eval)

Com `GROQ_API_KEY` em `ia/.env`:

```bash
python eval/rodar_eval.py --modo groq
```

Classifica 40 relatos rotulados, compara categoria e prioridade com o
gabarito e salva o relatório com acurácia, F1, matrizes de confusão e casos
divergentes em `eval/resultados/`. Detalhes em [`eval/README.md`](eval/README.md).

### Script de IA

Crie um arquivo `.env` com `GROQ_API_KEY=<sua chave>` e execute o script com Python. O script também depende do pacote `python-dotenv`, que ainda não está listado no `requirements.txt`.

---

## 📁 Estrutura do repositório

```text
radar-urbano-ia/
├── backend/          → API FastAPI (app/, schemas, contrato, requirements)
├── frontend/         → Interface React + Vite
├── ia/               → Experimentos de integração com o LLM
├── tests/            → Testes automatizados (pytest) e registro dos resultados
├── eval/             → Avaliação da IA: dataset rotulado, métricas e relatórios
├── docs/             → Documentação e planejamento das Sprints
├── pytest.ini        → Configuração do pytest
└── .coveragerc       → Configuração da cobertura de código
```

---

## 🚧 Limitações da versão inicial e próximos passos

- [x] Integrar o frontend com a API (cadastro e listagem de relatos).
- [x] Buscar endereços e confirmar uma opção antes do cadastro (requer `GEOAPIFY_API_KEY`).
- [x] Classificar automaticamente os relatos via IA ao cadastrá-los.
- [x] Implementar persistência em PostgreSQL (o banco precisa ser provisionado na nuvem).
- [x] Proteger a rota de classificação manual com chave de serviço.
- [ ] Publicar os serviços e configurar as chaves no Render/Supabase.
- [ ] Implementar a atualização dos status `Em andamento` e `Resolvido`.
- [x] Substituir o mapa ilustrativo por um mapa real da região abrangida (Grande Vitória/ES).

O planejamento das Sprints até a entrega da C2 (30/10/2026) está em `docs/Sprints/`.

---

<p align="center"><b>Radar Urbano IA</b> · Projeto Integrador IV · FAESA</p>
