# Standard — Design de API e Contratos de Integração

Fonte única da verdade para o contrato HTTP/Socket.io de `jarvis-os/backend` e para o contrato de
webhook/`toolWorkflow` do lado N8N. Referenciado por [[../skills/backend/SKILL]] e
`checklists/backend.md`.

## Papel do backend na API

O backend **nunca** implementa lógica de IA — toda rota de chat é relay puro para o webhook do
`[G-TECH AI OS] JARVIS CORE` (`N8N_CHAT_WEBHOOK_URL`). Uma rota nova só existe para: (1)
autenticação/sessão, (2) relay de chat/voz, (3) leitura de estado de dashboard já processado, (4)
health check. Qualquer necessidade de "decisão" pertence ao N8N, não a uma rota nova.

## Convenções REST

- Recursos em `kebab-case`, plural quando fizer sentido: `/api/dashboard-state`,
  `/api/session`, `/api/health`.
- Verbos HTTP semânticos: `GET` para leitura sem efeito colateral, `POST` para ação (enviar
  mensagem, criar sessão) — nunca `GET` que dispara efeito colateral (ex: nunca `GET
  /api/send-message`).
- Toda resposta de erro segue o formato `{ error: string, code?: string }` — nunca vaza stack
  trace ou detalhe de implementação interna ao cliente.
- Status HTTP correto: `401` sessão ausente/inválida, `403` autenticado mas sem permissão (hoje
  não aplicável — sessão única), `422`/`400` payload inválido (falha de `zod`), `502`/`504` quando
  o upstream (N8N/Axis/WAHA) falha ou expira.

## Autenticação

- Único modelo suportado: `JARVIS_AUTH_TOKEN` validado no login → cookie de sessão httpOnly
  assinado via HMAC (`JARVIS_SESSION_SECRET`). Nenhuma rota nova introduz um segundo mecanismo de
  auth (JWT customizado, OAuth) sem decisão explícita registrada em `context/decisions.md`.
- Cookie nunca é lido/exposto por JavaScript do cliente (httpOnly) — qualquer necessidade de saber
  "estou autenticado" no frontend passa por uma rota `GET /api/session` que retorna um booleano,
  nunca o token.

## Contrato Socket.io

- Nome de evento em `camelCase`, verbo primeiro quando é ação (`sendMessage`, `startVoiceInput`),
  substantivo quando é notificação de estado (`dashboardUpdate`, `agentTyping`).
- Payload de cada evento é tipado em `packages/shared` — o tipo ali é a fonte única, backend e
  frontend nunca divergem de formato.
- Nenhum evento emitido em loop/tick sem necessidade — ver `checklists/performance.md`.

## `DataState<T>` como contrato de resposta

Toda rota ou evento que entrega dado originado de uma fonte externa (N8N, Axis, WAHA) retorna o
envelope:

```ts
type DataState<T> =
  | { status: "live"; data: T; fetchedAt: string }
  | { status: "stale"; data: T; fetchedAt: string }
  | { status: "error"; data: null; message: string }
  | { status: "unavailable"; data: null };
```

Nenhuma rota retorna `T` "cru" — mesmo uma rota de sucesso garantido embrulha no envelope para
manter o frontend consistente. Este é o mesmo tipo normativo de `context/design-system.md`.

## Validação de entrada (`zod`)

- Todo `body`/`query`/payload de socket é validado por um schema `zod` antes de tocar qualquer
  lógica de negócio.
- Schema de validação vive perto da rota (ou em `packages/shared` se compartilhado com o
  frontend para validação otimista) — nunca duplicado manualmente em dois lugares.
- Falha de validação retorna `400`/`422` com mensagem clara do campo que falhou, nunca um erro
  genérico "bad request".

## Webhook do JARVIS CORE (lado N8N)

- O `Execute Workflow Trigger` de cada agente usa "Define Below" com campos nomeados
  explicitamente (`pergunta`, `contexto`) — nunca "Accept all" implícito, para manter o contrato
  de sub-workflow explícito e auditável.
- Resposta do agente sempre passa por um nó `Set "Return"` com o formato `{ resposta:
  $json.output }` — o backend depende desse formato fixo para repassar ao frontend.
- Payload recebido pelo webhook do JARVIS CORE é validado antes de processar (checklist de
  segurança).

## Versionamento de contrato

- Mudança de formato de payload em `packages/shared` é uma mudança que quebra compatibilidade
  entre backend/frontend — sempre buildar `shared` primeiro e os dois consumidores depois, nunca
  shipar um lado sem o outro.
- Não há versionamento de API externa (`/api/v1/...`) hoje — API é de uso interno, único cliente
  (o próprio frontend). Introduzir versionamento apenas se um segundo cliente da API surgir.
