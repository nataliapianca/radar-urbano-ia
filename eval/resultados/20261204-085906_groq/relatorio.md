# Relatório de avaliação da IA — Radar Urbano IA

- **Data:** 2026-12-04T08:50:27
- **Modo:** groq · **Rótulo:** prompt v2.0
- **Modelo:** openai/gpt-oss-120b
- **Prompt:** v2.0 · SHA-256 `d66d28798c227600aba628ce5a68d53f1d22f5b5265e6f6821f318de0916cb23`
- **Dataset:** `eval/dataset/relatos_eval.json` (versão 1.0, 40 relatos)

## Resumo

| Métrica | Resultado |
|---|---:|
| Acurácia de categoria | 87.5% (35/40) |
| Acurácia de prioridade | 77.5% (31/40) |
| Acerto de categoria **e** prioridade | 65.0% (26/40) |
| F1 macro — categoria | 86.8% |
| F1 macro — prioridade | 77.9% |
| Revocação de prioridade Alta | 69.2% (9/13) |
| Erros críticos (Alta classificada como Baixa) | 0 |
| Respostas aceitas pelo backend (contrato) | 100.0% |
| Falhas da IA (erro/timeout/formato) | 0 (0.0%) |
| Latência média / p95 | 5.54s / 10.08s |
| Chamadas estimadas | 40 |
| Tokens de entrada/saída reportados pelo provedor | 34531 / 22978 |
| Tokens de entrada estimados (sem telemetria do provedor) | 0 |

## Por dificuldade do caso

| Dificuldade | Casos | Acurácia categoria | Acurácia prioridade |
|---|---:|---:|---:|
| ambígua | 13 | 76.9% | 84.6% |
| clara | 27 | 92.6% | 74.1% |

## Categoria

### Métricas por classe

| Classe | Precisão | Revocação | F1 | Casos |
|---|---:|---:|---:|---:|
| Infraestrutura | 100.0% | 71.4% | 83.3% | 7 |
| Iluminação | 87.5% | 100.0% | 93.3% | 7 |
| Limpeza Urbana | 77.8% | 100.0% | 87.5% | 7 |
| Trânsito | 87.5% | 100.0% | 93.3% | 7 |
| Segurança | 83.3% | 83.3% | 83.3% | 6 |
| Meio Ambiente | 100.0% | 66.7% | 80.0% | 6 |

### Matriz de confusão

| Esperado \ Previsto | Infraestrutura | Iluminação | Limpeza Urbana | Trânsito | Segurança | Meio Ambiente |
|---|---:|---:|---:|---:|---:|---:|
| Infraestrutura | **5** | 0 | 1 | 1 | 0 | 0 |
| Iluminação | 0 | **7** | 0 | 0 | 0 | 0 |
| Limpeza Urbana | 0 | 0 | **7** | 0 | 0 | 0 |
| Trânsito | 0 | 0 | 0 | **7** | 0 | 0 |
| Segurança | 0 | 1 | 0 | 0 | **5** | 0 |
| Meio Ambiente | 0 | 0 | 1 | 0 | 1 | **4** |

## Prioridade

### Métricas por classe

| Classe | Precisão | Revocação | F1 | Casos |
|---|---:|---:|---:|---:|
| Alta | 100.0% | 69.2% | 81.8% | 13 |
| Média | 60.9% | 100.0% | 75.7% | 14 |
| Baixa | 100.0% | 61.5% | 76.2% | 13 |

### Matriz de confusão

| Esperado \ Previsto | Alta | Média | Baixa |
|---|---:|---:|---:|
| Alta | **9** | 4 | 0 |
| Média | 0 | **14** | 0 |
| Baixa | 0 | 5 | **8** |

### Direção dos erros de prioridade

- Subestimadas (IA deu prioridade menor que a esperada): **4**
- Superestimadas (IA deu prioridade maior que a esperada): **5**
- Distância média entre níveis (0 = perfeito, 2 = pior): **0.23**

## Casos divergentes

| ID | Relato | Categoria (esperada → IA) | Prioridade (esperada → IA) | Obs. |
|---|---|---|---|---|
| IL06 | A luminária da quadra do bairro fica piscando de vez em quando à noite, na Rua das Palm... | Iluminação → Iluminação | Baixa → Média ❌ |  |
| IN01 | Buraco de quase 1 metro de largura no meio da Avenida Fernando Ferrari, em frente à UFE... | Infraestrutura → Trânsito ❌ | Alta → Alta |  |
| IN04 | O bueiro da Rua Moacir Avidos está entupido e a rua alaga toda vez que chove forte. Já ... | Infraestrutura → Limpeza Urbana ❌ | Média → Média | ambígua |
| IN06 | O banco da praça de Itapuã, em Vila Velha, está com uma ripa de madeira solta. Faz umas... | Infraestrutura → Infraestrutura | Baixa → Média ❌ |  |
| TR02 | Carro quebrado parado sem nenhuma sinalização logo depois da curva da Terceira Ponte, s... | Trânsito → Trânsito | Alta → Média ❌ |  |
| TR05 | A faixa de pedestre da Rua Constante Sodré, na Praia do Canto, está bem apagada. A pint... | Trânsito → Trânsito | Baixa → Média ❌ |  |
| TR06 | Carros estacionam em fila dupla na porta da padaria da Rua Hugo Musso todo fim de tarde... | Trânsito → Trânsito | Baixa → Média ❌ |  |
| LI02 | Entulho e restos de obra jogados ocupando metade da pista da Rodovia do Sol, em Vila Ve... | Limpeza Urbana → Limpeza Urbana | Alta → Média ❌ | ambígua |
| SE03 | O ponto de ônibus da Avenida Leitão da Silva fica sem iluminação e muito deserto à noit... | Segurança → Iluminação ❌ | Média → Média | ambígua |
| SE06 | Imóvel abandonado na Rua Graciano Neves com a porta aberta. Os moradores temem que vire... | Segurança → Segurança | Baixa → Média ❌ | ambígua |
| MA02 | Óleo está escorrendo de uma oficina direto para o córrego que passa atrás da Avenida Má... | Meio Ambiente → Meio Ambiente | Alta → Média ❌ |  |
| MA04 | Queimada de lixo e mato no terreno baldio ao lado do condomínio na Rua Cinco, em Laranj... | Meio Ambiente → Limpeza Urbana ❌ | Média → Média |  |
| MA06 | Um bar na Rua Joaquim Lírio coloca som muito alto até meia-noite todos os fins de seman... | Meio Ambiente → Segurança ❌ | Baixa → Baixa | ambígua |
| EX01 | mano tem um buracão na frente da minha casa na rua jacarandá em serra sede, os carro tã... | Infraestrutura → Infraestrutura | Alta → Média ❌ |  |

---
Gerado por `eval/rodar_eval.py`. Detalhes de cada caso em `casos.csv` e `resultado.json`.
