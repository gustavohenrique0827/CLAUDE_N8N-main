# Standard — Convenções de Nomenclatura

Fonte única da verdade para nomes de workflow, arquivo, variável e credencial neste projeto.
Skills e checklists referenciam este arquivo (`[[../standards/naming-conventions]]`) em vez de
duplicar a regra.

## Workflows N8N

- **G-TECH AI OS**: `[G-TECH AI OS] Nome Descritivo` — ex: `[G-TECH AI OS] JARVIS CORE`,
  `[G-TECH AI OS] CTO AI`, `[G-TECH AI OS] Autonomous Daily Briefing`. O prefixo nunca é removido
  ou alterado em workflow existente sem pedido explícito do usuário.
- **Automação de cliente**: `[Nome do Cliente] Nome Descritivo` — ex: `[Target AgroTech] Agente
  Liane`. Nunca reutilizar o prefixo `[G-TECH AI OS]` para automação de cliente, e vice-versa —
  isso é o mesmo princípio de isolamento de tenant aplicado ao nome do workflow.
- **Especialistas/agentes**: nome descreve o papel, não a tecnologia — `CTO AI`, `Gerência
  Comercial`, `Robô Pesquisa Tecnológica`, nunca `Agent 1` ou `Workflow Teste`.
- Nomes de nó dentro de um workflow descrevem a ação em português claro (`Set "Return"`, `AI
  Agent`, `Execute Workflow Trigger`) — evitar o nome padrão genérico do N8N quando o canvas tem
  mais de 3-4 nós.

## Arquivos e pastas TypeScript (`jarvis-os/`)

- **Componentes React**: `PascalCase.tsx` — ex: `ChatPanel.tsx`, `HologramSphere.tsx`.
- **Hooks**: `useNomeDoHook.ts` — ex: `useVoiceInput.ts`, `useDataState.ts`.
- **Stores Zustand**: `nomeStore.ts`, focado por domínio — ex: `chatStore.ts`, `dashboardStore.ts`,
  `voiceStore.ts`. Nunca um `store.ts` global monolítico.
- **Rotas/serviços do backend**: `camelCase.ts` — ex: `chatRoute.ts`, `axisService.ts`,
  `wahaClient.ts`.
- **Tipos compartilhados** (`packages/shared`): `camelCase.ts` por domínio de tipo — ex:
  `chatEvents.ts`, `dataState.ts`.
- Pastas em `kebab-case` quando agrupam por feature (`src/features/dashboard/`), `camelCase`/
  `PascalCase` apenas no nome do arquivo final, nunca na pasta.

## Variáveis, funções, tipos

- **Variáveis e funções**: `camelCase` — ex: `getAxisLeads`, `sessionToken`.
- **Tipos e interfaces**: `PascalCase`, sem prefixo `I` — ex: `DataState<T>`, `ChatMessage`, nunca
  `IChatMessage`.
- **Enums/uniões literais de estado**: `camelCase` nos valores — `"live" | "stale" | "error" |
  "unavailable"`, exatamente essas quatro strings, nunca variação (`"loading"`, `"failed"`).
- **Constantes de configuração**: `SCREAMING_SNAKE_CASE` — ex: `MAX_MEMORY_WINDOW`,
  `DEFAULT_SUPABASE_LIMIT`.

## Variáveis de ambiente

- `SCREAMING_SNAKE_CASE`, prefixadas por domínio quando aplicável: `JARVIS_AUTH_TOKEN`,
  `JARVIS_SESSION_SECRET`, `JARVIS_STREAMING_ENABLED`, `N8N_CHAT_WEBHOOK_URL`, `N8N_API_URL`,
  `N8N_API_KEY`, `AXIS_SUPABASE_URL`, `AXIS_SUPABASE_ANON_KEY`, `AXIS_TENANT_ID`, `WAHA_URL`,
  `WAHA_API_KEY`, `WAHA_SESSION`.
- `jarvis-os/.env.example` é a lista definitiva — nenhuma variável nova entra em uso sem ser
  adicionada lá primeiro, documentada.
- Nunca usar prefixo `VITE_` para uma variável que contém segredo — qualquer `VITE_*` é embutida
  no bundle do frontend e vai para o navegador.

## Credenciais N8N (nomes já fixados na instância — não renomear)

- `Supabase account 2` (`LlnyeTaPkOeKrk1N`) → Axis/Pluppex, dado interno da G-TECH.
- `Supabase account` (`mtsBMHFu2WxeGRXL`) → projeto de cliente (Target-Agrotech-CRM), nunca usar
  para dado interno.
- `WAHA API Key` (`tzcXTWcCFpiiCWE0`), `Evolution API` (`5bxDG5dRAdFN2fV4`, descontinuada).

## Pastas da biblioteca `.claude/`

- Nomes de pasta fixos e já estabelecidos: `context/`, `skills/`, `standards/`, `templates/`,
  `workflows/`, `checklists/`, `playbooks/`, `guides/`, `examples/` — nunca inventar variação
  (`checklist/` singular, `guide/` singular).
- Dentro de `skills/<nome>/`, os 8 arquivos têm nome fixo (`SKILL.md`, `examples.md`,
  `checklist.md`, `anti-patterns.md`, `best-practices.md`, `quality.md`, `workflow.md`,
  `resources.md`) — nunca renomear ou sufixar.
