# Contrato da API e da classificação

## Execução local

No PowerShell, copie `backend/.env.example` para `backend/.env` e preencha as
chaves necessárias. Esse arquivo local não é versionado e persiste ao fechar o
terminal. Em seguida, a partir da pasta `backend`:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Se preferir variável temporária no PowerShell, ela precisa ser definida no
mesmo terminal que inicia a API e se perde ao fechar esse terminal:

```powershell
$env:GEOAPIFY_API_KEY = "SUA_CHAVE"
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Sem a chave, cadastro e consulta de relatos continuam funcionando; a rota de
busca de endereços responde HTTP 503 com uma mensagem de configuração.

Documentação interativa: http://127.0.0.1:8000/docs.
Os dados são armazenados em memória e desaparecem ao reiniciar, inclusive
quando o reload recarrega os arquivos. Use apenas um processo do servidor.
Esta implementação é destinada ao desenvolvimento local.

## Registro e consulta

`POST /relatos` recebe:

```json
{
  "texto": "Há um poste apagado na rua há três dias.",
  "localizacao": {
    "latitude": -20.3155,
    "longitude": -40.3128,
    "endereco": "Endereço confirmado pelo usuário",
    "atribuicao": "Atribuição da fonte retornada pelo geocodificador"
  }
}
```

Retorna HTTP 201 com `id` (UUID), `texto`, `localizacao`, `status` (`Recebido`),
`criado_em` (data e hora UTC em ISO 8601) e `classificacao` (`null`).
O texto é limitado a 10–5000 caracteres após remoção dos espaços das extremidades.
Latitude: -90 a 90. Longitude: -180 a 180. Campos adicionais são rejeitados.

`GET /relatos` retorna `{"relatos": [...]}`, em ordem de cadastro.
`GET /relatos/{id}` retorna um relato individual.
`localizacao.endereco` e `localizacao.atribuicao` são opcionais no cadastro e
guardam o endereço confirmado e a atribuição da fonte, quando houver.

## Busca de endereço e coordenadas

`POST /localizacoes/buscar` recebe o endereço digitado e retorna até três
opções para a pessoa confirmar:

```json
{"endereco": "Rua Exemplo, 123, Centro, Vitória, ES"}
```

Cada opção contém o endereço formatado, latitude e longitude. A busca usa o
Geoapify Forward Geocoding API, restringindo os resultados à Grande Vitória (ES). O
frontend não recebe a chave: a chamada externa é feita pelo backend. A pessoa
precisa selecionar um resultado antes de enviar o relato.
Crie a chave em https://myprojects.geoapify.com/ e mantenha-a apenas na
variável `GEOAPIFY_API_KEY` do backend. O formulário exibe as atribuições
Geoapify e OpenStreetMap exigidas para o uso do plano gratuito junto das opções
de endereço encontradas, e o rodapé do site também as exibe.

## Integração com a Frente 3

O backend classifica relatos automaticamente em segundo plano. Uma integração
externa também pode enviar ou substituir o resultado por
`PUT /relatos/{id}/classificacao`:

```json
{
  "categoria": "Iluminação",
  "prioridade": "Média",
  "setor": "Iluminação Pública",
  "risco_associado": "Baixa visibilidade durante a noite.",
  "informacoes_relevantes": ["Poste apagado", "Problema há três dias"]
}
```

Categorias: Infraestrutura, Iluminação, Limpeza Urbana, Trânsito, Segurança,
Meio Ambiente. Prioridades: Alta, Média, Baixa. Os valores devem corresponder
exatamente, incluindo acentos. A prioridade do exemplo é ilustrativa;
as regras de priorização pertencem à Frente 3.

`setor`: 1–150 caracteres. `risco_associado`: 1–1000 caracteres.
`informacoes_relevantes`: opcional, no máximo 20 textos; padrão `[]`.
Todos os demais campos da classificação são obrigatórios.

A rota retorna HTTP 200 com o relato atualizado e muda `Recebido` para
`Classificado`. Reenviar substitui a classificação anterior. Não há rota
de atualização dos demais status nesta entrega.
O contrato está proposto para alinhamento com a Frente 3.

Essa rota exige o cabeçalho `X-Classificacao-Key`, comparado com a variável
secreta `CLASSIFICACAO_API_KEY` configurada no backend. Sem configuração, a rota
responde 503; sem chave válida, responde 401. O script
`ia/integrar_backend.py` lê essa chave de `backend/.env`. Não coloque essa
credencial no frontend: qualquer segredo enviado ao navegador fica visível às
pessoas que usam o site. A classificação automática roda dentro do backend e
não usa essa rota protegida.

## Erros e frontend

HTTP 422: dados inválidos ou identificador fora do formato UUID.
HTTP 404: relato não encontrado (`{"detail": "Relato não encontrado"}`).
HTTP 401: cabeçalho `X-Classificacao-Key` ausente ou inválido.
HTTP 503: `CLASSIFICACAO_API_KEY` não configurada no backend.
Uma classificação inválida não altera o relato existente.

CORS permite `http://localhost:5173` e `http://127.0.0.1:5173` por padrão.
Para outra origem, defina `CORS_ORIGINS` com URLs separadas por vírgulas.

## Testes

A partir da raiz do projeto:

```powershell
.\backend\venv\Scripts\python.exe -m pip install -r backend\requirements-dev.txt
.\backend\venv\Scripts\python.exe -B -m pytest -q
```

Os testes não precisam de banco nem de chave do Groq.
