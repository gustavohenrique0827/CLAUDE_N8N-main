# Resources — Backend

## Referências internas da biblioteca
- `[[../../context/architecture.md]]` — fronteira Camada 1 (N8N) / Camada 2 (`jarvis-os/`), a
  regra de relay puro.
- `[[../../context/stack.md]]` — versões e dependências reais do backend (`express`, `socket.io`,
  `@supabase/supabase-js`, `zod`, `pino`, `express-rate-limit`).
- `[[../../context/decisions.md]]` — D4 (tenant hardcoded), D8 (`DataState<T>`), D10 (sem
  broadcast).
- `[[../../context/coding-standards.md]]` — regras específicas do projeto para TypeScript e
  segredos.
- `[[../frontend/SKILL]]`, `[[../react/SKILL]]` — consumo do contrato pelo lado cliente.
- `[[../database/SKILL]]` — schema/RLS do Axis que o backend consome via `@supabase/supabase-js`.
- `[[../security/SKILL]]` — modelo de ameaça amplo além da fronteira HTTP/API.
- `[[../software-architect/SKILL]]` — decisão estrutural quando a mudança ultrapassa uma rota.

## Skills globais N8N relevantes (`~/.claude/skills/`)
- `n8n-error-handling` — formato de erro do lado N8N que o backend precisa mapear ao relay.
- `n8n-mcp-tools-expert` — consultar antes de qualquer chamada ao webhook/API do N8N a partir do
  backend em ambiente de teste.

## Ferramentas e bibliotecas do projeto
- `express` 4 — roteamento HTTP.
- `socket.io` 4.8 — eventos em tempo real com o frontend.
- `@supabase/supabase-js` 2.45 — cliente Axis (sempre com `tenant_id` hardcoded na query, nunca
  vindo de input do usuário).
- `axios` — cliente HTTP para N8N/WAHA; cuidado com objeto de erro completo (ver
  [[anti-patterns]], item 2).
- `zod` — validação de toda fronteira externa.
- `pino`/`pino-http` — logging estruturado.
- `express-rate-limit` — limite de requisição por rota.
- `cookie-parser` — leitura do cookie de sessão assinado.
- `dotenv` — carregamento de `.env` (nunca versionado, nunca exposto ao frontend).

## Leitura de referência
- Documentação oficial do Express sobre error-handling middleware.
- Documentação do `zod` sobre `z.infer` e schemas compostos (`.pick`, `.extend`).
- Documentação do `pino` sobre redaction de campos sensíveis em log.
