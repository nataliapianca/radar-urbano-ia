# Radar Urbano IA - Frontend

Interface web do Radar Urbano IA. As telas estão conectadas à API do backend (FastAPI): os relatos são enviados e consultados no servidor, sem dados de demonstração.

## Tecnologias

React, JavaScript/JSX, React Router, Leaflet (mapa, com OpenStreetMap), Vite, CSS e ESLint. Ambiente de desenvolvimento: Node.js e npm, validado com Node.js 24.19.0.

## Organização do código

Dentro de `frontend`:

- `src/App.jsx`: rotas da aplicação.
- `src/pages/`: telas.
- `src/components/`: componentes compartilhados.
- `src/context/` e `src/hooks/`: estado dos relatos (`ReportsProvider`, `useReports`), carregado da API, e o título da aba de cada tela (`useDocumentTitle`).
- `src/services/api.js`: cliente HTTP da API e conversão dos campos da API para o formato das telas.
- `src/data/`: categorias e prioridades.
- `src/config/region.js`: região de estudo (nome, centro, zoom e limites) e camada de mapa. Para trocar de região, altere só este arquivo.
- `src/utils/`: funções de apoio (datas, identificação, coordenadas e busca).
- `src/App.css` e `src/index.css`: estilos.

## Integração com a API

O frontend usa duas rotas, descritas em `backend/CONTRATO_API.md`:

| Ação na tela | Rota |
|---|---|
| Carregar as ocorrências (todas as telas) | `GET /relatos` |
| Enviar um relato | `POST /relatos` |

O detalhe de um relato é localizado na lista já carregada.

A API usa nomes de campo em português, e as telas usam nomes em inglês. A conversão fica em um único lugar, a função `fromApi` de `src/services/api.js`:

| API | Telas |
|---|---|
| `texto` | `description` |
| `localizacao.latitude` / `longitude` | `location.latitude` / `longitude` |
| `criado_em` | `createdAt` |
| `status` | `status` |
| `classificacao.categoria` | `analysis.category` |
| `classificacao.prioridade` | `analysis.priority` |
| `classificacao.risco_associado` | `analysis.risk` |
| `classificacao.setor` | `analysis.suggestedSector` |
| `classificacao.informacoes_relevantes` | `analysis.details` |

Quando o relato ainda não foi classificado, `classificacao` é `null` e `analysis` fica `null`. As telas mostram "Sem análise".

### Endereço da API

O endereço é lido da variável `VITE_API_URL` (padrão `http://127.0.0.1:8000`). Para mudar, copie `.env.example` para `.env` e edite o valor. O backend libera por padrão o CORS de `http://localhost:5173` e `http://127.0.0.1:5173`.


### Modo de demonstração

O botão **Usar exemplo** do formulário só aparece com `VITE_MODO_DEMO=true` no arquivo `.env` (copie de `.env.example`). Use na apresentação e nos testes; na versão publicada, deixe `false`. Depois de mudar o `.env`, reinicie o `npm run dev`.
## Execução

É preciso executar o backend e o frontend, cada um em um terminal.

**Backend** (a partir da pasta `backend`, com o ambiente virtual criado e as dependências instaladas conforme o README da raiz):

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

A API fica em [http://127.0.0.1:8000](http://127.0.0.1:8000) e a documentação interativa em [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

**Frontend** (a partir da pasta `frontend`):

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço Local exibido pelo Vite, normalmente [http://localhost:5173](http://localhost:5173). Para encerrar, use **Ctrl+C**. No macOS/Linux, utilize `npm` no lugar de `npm.cmd`.

Outros scripts: `npm.cmd run lint` e `npm.cmd run build`.

## Telas disponíveis

Use o menu para navegar:

- **Registrar relato** (`/`): formulário com a descrição (10 a 5000 caracteres) e o endereço do problema. O botão **Buscar endereço** (ou Enter no campo) consulta o endereço e mostra até três opções; é preciso escolher uma antes de enviar. Com `VITE_MODO_DEMO=true`, aparece o botão **Usar exemplo**, que preenche um relato de teste com local já confirmado. Após o envio, abre o detalhe do relato criado.
- **Ocorrências** (`/relatos`): lista dos relatos com busca por descrição, endereço ou identificação, filtros por categoria e prioridade e ordenação (mais recentes, maior prioridade ou mais antigos). Cada card mostra a situação do relato.
- **Detalhes** (`/relatos/:reportId`): botão **Ver relato** na lista. Mostra a descrição, o endereço, um minimapa do local, a data, a situação do relato e, quando existir, o resultado da análise.
- **Mapa** (`/mapa`): mapa real (Leaflet + OpenStreetMap) centrado na região abrangida pelo projeto, a **Grande Vitória/ES** (Vitória, Vila Velha, Serra, Cariacica, Viana, Guarapari e Fundão), com um marcador por relato na cor da prioridade (cinza = sem análise). Clicar no marcador abre um resumo com link para o relato; na lista ao lado, **Localizar no mapa** centraliza o relato. Relatos fora da Grande Vitória são contados no topo do mapa.
- **Painel** (`/painel`): indicadores dos relatos carregados: total, prioridade alta, categorias, distribuição por prioridade, relatos por município da Grande Vitória e por situação.

As telas que dependem da API mostram um aviso de carregamento e, se o serviço estiver indisponível, uma mensagem com o botão **Tentar novamente**.

## Publicação

1. Defina as variáveis no serviço de deploy **antes do build**, porque o Vite as incorpora ao código gerado:
   - `VITE_API_URL`: URL pública da API.
   - `VITE_MODO_DEMO`: `false` (ou não defina) na versão publicada.
2. Na pasta `frontend`, rode `npm ci` e depois `npm run build`.
3. Publique o conteúdo da pasta `frontend/dist`.
4. Configure o serviço para responder qualquer rota com o `index.html`. As telas usam rotas do navegador (`/relatos`, `/mapa`, `/painel`); sem esse redirecionamento, abrir ou recarregar uma delas diretamente retorna erro 404.
5. A URL pública do frontend precisa estar liberada em `CORS_ORIGINS` no backend.

## Classificação pela IA

Ao cadastrar um relato, o backend pede a classificação à IA em segundo plano. O frontend consulta a lista a cada 3 segundos, por até 1 minuto, até o relato aparecer classificado.

Enquanto não há classificação, o relato aparece como **Em análise**. Se ela não chegar em 45 segundos, as telas passam a mostrar **Análise não concluída**, informando que o relato foi registrado e continua disponível para a equipe. O backend não informa quando a IA falha, por isso esse prazo é definido no frontend (`analysisState`, em `src/utils/formatters.js`).

Sem a chave do Groq (`GROQ_API_KEY` em `ia/.env`), o relato continua como `Recebido`, sem análise. Nesse caso, dá para classificá-lo manualmente em `PUT /relatos/{relato_id}/classificacao` na documentação da API (http://127.0.0.1:8000/docs).

No detalhe, a sugestão de setor inclui telefones institucionais contextuais e uma lista expansível de canais oficiais do ES em `src/data/officialContacts.js`. Os contatos têm fontes oficiais e data de conferência; eles são informativos e não encaminham a ocorrência. Revise os telefones antes de cada publicação. O IOPES foi extinto e sucedido pelo DER-ES, então o diretório usa os canais atuais do DER-ES.

## Limitações

- A busca de endereços depende da chave `GEOAPIFY_API_KEY` no backend.
- O backend ainda não usa banco de dados: guarda os relatos em memória, e reiniciar o servidor apaga todos eles.
- As imagens do mapa vêm dos servidores do OpenStreetMap, adequados a desenvolvimento e demonstração; em produção, troque por um provedor de mapas em `src/config/region.js`.
- O município do painel é identificado pelo texto do endereço confirmado; relatos sem endereço reconhecido aparecem como "Endereço não identificado".
- Ainda não há autenticação, envio de fotos nem atualização da situação do relato (`Em andamento` e `Resolvido`).
