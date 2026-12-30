# Critérios de Qualidade Mensuráveis — Backend

## Fronteira de segredo (limiares não negociáveis)

- **Zero** ocorrências de segredo (`JARVIS_AUTH_TOKEN`, `N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`,
  `WAHA_API_KEY`, `JARVIS_SESSION_SECRET`) em resposta HTTP, log `pino`, ou erro serializado —
  auditável por grep sobre o código e sobre uma amostra de log real.
- **100%** das chamadas `axios` a upstream externo capturam erro extraindo apenas
  `message`/status, nunca o objeto de erro completo.

## `DataState<T>` (regra estrutural do projeto)

| Sinal | Funciona | Excelente |
|---|---|---|
| Cobertura | Maioria dos valores de dashboard usa `DataState<T>` | 100% dos valores de fonte externa usam `DataState<T>`, sem exceção |
| Teste de falha | Assumido que funciona | Smoke test real com upstream inacessível confirma `status: "error"`/`"unavailable"` |
| Distinção `stale` vs `error` | Não diferenciado | Cache expirado produz `stale` com timestamp; falha de busca produz `error` — nunca confundidos |

## Validação de fronteira

- **100%** das rotas e eventos de socket que recebem entrada externa validam com `zod` antes do
  primeiro uso do dado.
- **Zero** tipos duplicados manualmente entre `backend` e `packages/shared` — todo tipo de contrato
  é importado, nunca redefinido.

## Latência percebida (não throughput)

| Sinal | Funciona | Excelente |
|---|---|---|
| Relay do chat | Resposta chega, sem medição | p95 da latência relay medido e dentro do aceitável percebido por um único usuário |
| Timeout de upstream | Sem timeout, requisição pode pendurar | Timeout explícito configurado por upstream, com `DataState` de erro em caso de estouro |

## Segurança de sessão

- Cookie de sessão é **sempre** httpOnly e assinado (HMAC via `JARVIS_SESSION_SECRET`) — zero
  exceção, mesmo em ambiente de desenvolvimento.
- **Zero** introdução de RBAC/multi-usuário sem confirmação explícita registrada em
  `context/decisions.md`.

## Rate limiting proporcional

| Classe de rota | Sinal esperado |
|---|---|
| Leitura (dashboard, status) | Limite permissivo, não bloqueia uso normal de um único usuário |
| Efeito colateral real (mensageria, ação irreversível) | Limite mais restritivo **e** trava estrutural (IF explícito) contra broadcast/uso indevido |

## Sinais de alerta objetivos (quando reabrir a análise)

- Qualquer `catch` que não distingue a origem do erro (N8N vs. Axis vs. WAHA) quando o frontend
  precisa reagir diferente a cada uma.
- Um endpoint novo sem entrada correspondente em `packages/shared` — sinal de contrato não
  documentado ou duplicado localmente.
- Tempo entre alteração de `packages/shared` e rebuild de `backend`/`frontend` maior que a duração
  da própria mudança — sinal de que a ordem de build não foi respeitada.
- Qualquer lógica condicional no backend que decida "o que o Agent deveria ter respondido" — sinal
  de acoplamento invisível entre camadas (ver [[anti-patterns]], item 1).

## Como medir "relay puro"

Para qualquer handler que toque o webhook do JARVIS CORE: comparar o payload recebido do frontend
com o payload enviado ao N8N. Divergência que não seja apenas metadado de transporte (sessionId,
timestamp) é sinal de que o backend introduziu decisão — o diff esperado é próximo de zero em
conteúdo semântico.
