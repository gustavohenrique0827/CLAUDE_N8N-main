# Guia — Setup de Ambiente Local (`jarvis-os/`)

Baseado no `jarvis-os/README.md` real deste projeto.

## Pré-requisitos

- Node.js 20+
- Docker (opcional — só necessário para testar o build de produção via Dockerfile)

## Passo a passo

```bash
cd jarvis-os
cp .env.example backend/.env
# preencher backend/.env com valores reais — ver [[../context/stack.md]] para o que cada
# variável faz (N8N_CHAT_WEBHOOK_URL, AXIS_SUPABASE_URL, WAHA_URL, etc.)

npm install

# packages/shared precisa ser buildado ANTES de backend/frontend consumirem seus tipos
npm run build --workspace=packages/shared

npm run dev:backend    # terminal 1 — http://localhost:3001
npm run dev:frontend   # terminal 2 — http://localhost:5173 (proxy já configurado para o backend)
```

## Erros comuns

- **Tipo não encontrado vindo de `@jarvis/shared`**: esqueceu de rodar
  `npm run build --workspace=packages/shared` antes de iniciar backend/frontend.
- **Backend não responde**: `.env` incompleto — conferir que `N8N_CHAT_WEBHOOK_URL` aponta para
  um workflow **ativo** (o `[G-TECH AI OS] JARVIS CORE` nasce inativo por padrão).
- **Dashboard mostrando "não conectado" em tudo**: esperado até preencher as credenciais reais
  (N8N API key, Axis Supabase anon key, WAHA API key) — não é bug, é o comportamento correto de
  `DataState<T>` (ver `[[../context/design-system.md]]`).

## Build completo (equivalente ao que o Docker roda)

```bash
npm run build   # builda shared → backend → frontend, nessa ordem
```

## Nunca

- Commitar `backend/.env` com valores reais.
- Rodar `docker compose build` sem verificar que os workspaces buildam localmente primeiro (mais
  rápido para debugar erro de tipo).
