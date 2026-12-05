# Chaves de API — Radar Urbano IA

Este documento explica onde configurar as chaves usadas pelo projeto e como
evitar que elas sejam publicadas no Git ou enviadas ao navegador.

## Chaves usadas

| Variável | Serviço | Onde é usada |
|---|---|---|
| `GEOAPIFY_API_KEY` | Geoapify | Backend, para buscar endereços e coordenadas. |
| `GROQ_API_KEY` | Groq | Backend/IA, para classificar relatos com o modelo de linguagem. |
| `CLASSIFICACAO_API_KEY` | Chave interna do projeto | Protege a rota `PUT /relatos/{id}/classificacao` contra alterações sem autorização. |
| `DATABASE_URL` | PostgreSQL | Backend, para guardar os relatos no banco. Não é uma chave de API, mas também é um segredo. |

## Configuração local no Windows

1. Na raiz do projeto, abra `backend/.env.example` como referência.
2. Crie ou edite `backend/.env` e preencha as variáveis com os valores reais.
   Se o arquivo já existir, edite-o sem sobrescrevê-lo.
3. Salve o arquivo e inicie novamente o backend. As variáveis são carregadas
   quando a API inicia.

Exemplo de formato, usando valores fictícios:

```dotenv
GEOAPIFY_API_KEY=sua_chave_geoapify
GROQ_API_KEY=sua_chave_groq
CLASSIFICACAO_API_KEY=uma_chave_secreta_forte
DATABASE_URL=
AUTO_CLASSIFICAR=true
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

O `.gitignore` ignora arquivos `.env`. Portanto, `backend/.env` deve ficar
somente na sua máquina. O arquivo de exemplo não contém chaves reais e pode ser
versionado.

### Se usar `$env:` no PowerShell

Um comando como `$env:GEOAPIFY_API_KEY = "..."` vale somente para aquele
terminal. Ao fechar o terminal, a variável desaparece. Para persistir no
projeto, use `backend/.env`; para uma variável temporária, defina-a no mesmo
terminal em que inicia a API.

## Chaves no deploy

No Render, cadastre os valores secretos nas variáveis de ambiente do serviço
`radar-urbano-api`. O `render.yaml` solicita `GEOAPIFY_API_KEY`, `GROQ_API_KEY`
e `DATABASE_URL`, e gera `CLASSIFICACAO_API_KEY` automaticamente. Se o painel
pedir esses valores durante a criação do Blueprint, informe-os ali. Não os
coloque no código, no GitHub ou nas configurações de build do frontend.

O frontend recebe apenas `VITE_API_URL`, que é o endereço público da API e não
é segredo. Variáveis Vite com prefixo `VITE_` ficam disponíveis no navegador;
por isso, nunca use esse prefixo para uma chave privada.

## Proteção da rota de classificação

A API exige o cabeçalho `X-Classificacao-Key` em
`PUT /relatos/{id}/classificacao`. A chave é comparada no backend com
`CLASSIFICACAO_API_KEY`. Uma chave ausente ou incorreta recebe HTTP 401; se a
chave não estiver configurada no servidor, a rota responde HTTP 503.

O script `ia/integrar_backend.py` lê `CLASSIFICACAO_API_KEY` de
`backend/.env` e envia o cabeçalho. Não coloque essa chave no frontend: tudo que
é enviado ao navegador pode ser visto por quem usa o site. A classificação
automática roda dentro do backend e não precisa expor essa chave ao cidadão.

## Se uma chave for exposta

Se uma chave aparecer em uma conversa, captura de tela, commit ou repositório
público, considere-a comprometida. Revogue-a no painel do provedor, gere outra
e atualize `backend/.env` e as variáveis do serviço no Render. Reinicie ou faça
novo deploy da API para carregar o valor novo. Apagar a chave do arquivo depois
não desfaz a exposição anterior.

## Arquivos relacionados

- [`backend/.env.example`](backend/.env.example): modelo das variáveis locais.
- [`backend/CONTRATO_API.md`](backend/CONTRATO_API.md): execução local e contrato da API.
- [`render.yaml`](render.yaml): configuração dos serviços do Render.
- [`README.md`](README.md): instruções gerais de execução e publicação.
