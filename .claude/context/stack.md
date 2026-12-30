# Stack Técnico

## Camada N8N (inteligência)

- **Runtime**: N8N self-hosted na EasyPanel (`automacao-target-n8n.vr4mar.easypanel.host`).
- **Nós de IA**: `@n8n/n8n-nodes-langchain.*` — `agent`, `toolWorkflow`, `lmChatOpenAi`,
  `memoryBufferWindow`, `supabaseTool`, etc. Ver skill [[agents]] (N8N AI Agent, RAG, memória,
  MCP) e [[automation]] (N8N/workflow) para padrões de configuração.
- **Modelo de linguagem**: OpenAI, via credencial `HfugilsRXkyxH321`. Bots de pesquisa usam a
  OpenAI Responses API com `builtInTools.webSearch` — não precisam de credencial adicional de
  busca.
- **Banco relacional**: Postgres (credencial `QUZSo6LxmbqeVONr`) e múltiplos projetos Supabase —
  ver [[architecture]] para qual projeto é qual (Axis/Pluppex é o único confirmado como dado
  próprio da G-TECH; os demais são de clientes ou não confirmados).
- **Cache / event bus futuro**: Redis (credencial `c0CSFCPnZVIdbZXz`), hoje sem uso — reservado
  para o barramento pub/sub do JARVIS OS V3 (ver [[roadmap]]).
- **WhatsApp**: WAHA (`automacao-target-waha.vr4mar.easypanel.host`, credencial `httpHeaderAuth`
  "WAHA API Key" `tzcXTWcCFpiiCWE0`). Evolution API (`5bxDG5dRAdFN2fV4`) existe na instância mas
  está descontinuada — não usar para novos workflows.
- **MCP**: `n8n-mcp` configurado em `.mcp.json` conecta Claude à API do N8N (list/create/update
  workflows, execuções, credenciais, auditoria). Sempre consultar a skill
  `n8n-mcp-tools-expert` antes de qualquer chamada MCP.

## Camada `jarvis-os/` (interface)

Monorepo `npm workspaces`: `packages/shared`, `backend`, `frontend`.

**`packages/shared`** — tipos TypeScript e contrato de eventos Socket.io compartilhados entre
backend e frontend (fonte única da verdade do formato de mensagem).

**`backend`** (`@jarvis/backend`, CommonJS, TS 5.5):
`express` 4, `socket.io` 4.8, `@supabase/supabase-js` 2.45, `axios`, `cookie-parser`, `cors`,
`dotenv`, `express-rate-limit`, `pino`/`pino-http` (logging estruturado), `zod` (validação de
schema). Dev: `tsx watch` para dev server, `tsc` para build, `typescript` 5.5.

**`frontend`** (`@jarvis/frontend`, ESM, TS 5.5):
`react`/`react-dom` 18.3, `vite` 5.4, `zustand` 4.5 (estado), `react-router-dom` 6,
`socket.io-client` 4.8, `tailwindcss` 3.4 + `@tailwindcss/typography`, `framer-motion` 11
(animação), `three` 0.169 + `@react-three/fiber` 8.17 + `@react-three/drei` +
`@react-three/postprocessing` (a esfera holográfica 3D), `react-markdown` + `remark-gfm` +
`rehype-highlight` (renderização do chat).

**Requisitos**: Node 20+. Docker opcional para testar build de produção (Dockerfiles espelham
`npm install` + `npm run build` por workspace).

**Scripts principais** (raiz do `jarvis-os/`): `npm run dev:backend` (porta 3001),
`npm run dev:frontend` (porta 5173, proxy configurado para o backend), `npm run build` (builda
`packages/shared` → `backend` → `frontend`, nessa ordem — `shared` precisa ser buildado antes
dos outros dois consumirem seus tipos).

## Variáveis de ambiente (`jarvis-os/.env.example` é a lista definitiva)

`JARVIS_AUTH_TOKEN`, `JARVIS_SESSION_SECRET`, `N8N_CHAT_WEBHOOK_URL`,
`JARVIS_STREAMING_ENABLED` (manter `false` até validar), `N8N_API_URL`/`N8N_API_KEY`,
`AXIS_SUPABASE_URL`/`AXIS_SUPABASE_ANON_KEY`/`AXIS_TENANT_ID`,
`WAHA_URL`/`WAHA_API_KEY`/`WAHA_SESSION`. Nenhuma chega ao navegador — frontend só fala com o
próprio backend, mesma origem (proxy nginx em produção).

## Deploy

`DEPLOY_EASYPANEL.md` em `jarvis-os/` descreve o passo a passo — Docker Compose na EasyPanel,
mesma plataforma que já hospeda N8N e WAHA.

## Limitações técnicas conhecidas (documentadas, não escondidas)

- **STT/voz**: Web Speech API — funciona bem em Chrome/Edge, sem suporte no Firefox,
  inconsistente no Safari.
- **Wake-word "Jarvis"**: melhor esforço, pode parar após silêncio, exige aba aberta e rede
  (reconhecimento do Chrome é via nuvem).
- **Streaming**: `responseMode: streaming` do N8N é historicamente inconsistente em nós LangChain
  community — modo padrão é não-streaming, streaming é opt-in com fallback automático.
- **Anexos**: apenas preview local nesta v1 — webhook do JARVIS CORE ainda não aceita binário.

## Sem controle de versão

Este projeto **não tem repositório git inicializado** no diretório raiz. Antes de qualquer
operação de commit/push, confirmar se o usuário quer inicializar git primeiro.
