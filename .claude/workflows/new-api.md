# Workflow: Nova Rota/API

## Quando usar

Uma rota nova precisa ser adicionada ao backend Express de `jarvis-os/` (`@jarvis/backend`) — por
exemplo, um novo endpoint de dashboard, um novo relay para um webhook do N8N, ou uma nova consulta
ao Axis exposta ao frontend. Não use este workflow para criar uma ferramenta HTTP dentro de um
agente N8N (isso é `new-integration.md` ou `new-automation.md`).

## Pré-requisitos

- Você entende a regra estrutural do backend: ele é **relay puro** para o N8N — nunca executa
  lógica de IA por conta própria (`context/architecture.md`). Se a rota nova parece precisar
  "decidir" algo com uma LLM, essa decisão pertence a um agente N8N, não ao backend.
  Nunca "raciocinar em nome do JARVIS" duplicando prompt/lógica no Express.
- Você sabe se a rota expõe dado de fonte externa (N8N, Axis, WAHA) — se sim, ela precisa retornar
  o formato `DataState<T>`, não o dado cru.
- Você confirmou que segredos (N8N API key, Axis anon key, WAHA API key) já existem em
  `backend/.env` — nunca crie uma rota que exija um novo segredo sem antes confirmar com o usuário
  onde ele será armazenado.

## Passo a passo

1. **Definir o contrato da rota primeiro**: método, path, shape de entrada e saída. Se a rota é
   consumida pelo frontend, o contrato de tipos vive em `packages/shared` — adicione/edite lá
   antes de implementar a rota, para que backend e frontend compartilhem a mesma fonte de verdade.
2. **Validar toda entrada externa com `zod`** antes de tratá-la como confiável — body de
   requisição, query params, tudo que cruza a fronteira de rede. Nunca confiar só na tipagem TS
   para dado que vem de fora (`context/coding-standards.md`).
3. **Decidir a natureza da rota:**
   - **Relay para o webhook do JARVIS CORE** (chat): a rota só encaminha a requisição para
     `N8N_CHAT_WEBHOOK_URL` e repassa a resposta — nenhuma transformação de conteúdo, só
     tratamento de erro/timeout.
   - **Leitura de dado do N8N** (contagem de workflows, status): usa a N8N API
     (`N8N_API_URL`/`N8N_API_KEY`) só para leitura — nunca para criar/ativar workflows a partir do
     backend do `jarvis-os/` (essa responsabilidade é do Claude Code operando o MCP, não do
     produto rodando em produção).
   - **Leitura de dado do Axis**: usa `AXIS_SUPABASE_URL`/`AXIS_SUPABASE_ANON_KEY` com o
     `AXIS_TENANT_ID` sempre aplicado — mesma regra de isolamento de tenant do lado N8N (D4), só
     que aplicada no backend em vez de num nó `supabaseTool`.
4. **Envelopar toda saída de fonte externa em `DataState<T>`**: `live` quando a chamada teve
   sucesso e o dado é fresco, `stale` se for cache aceitável, `error` se a chamada falhou,
   `unavailable` se a integração nem está configurada. Nunca um branch de código que devolve um
   número sem passar por esse tipo — é a regra estrutural mais importante do `jarvis-os/`,
   verificada por smoke test.
5. **Tratar erro e timeout explicitamente** — uma chamada ao N8N ou ao Axis que falha deve virar
   `DataState` de `error`, nunca uma exceção não tratada que derruba o processo Express nem um
   `catch` silencioso que esconde a falha.
6. **Logar com `pino`/`pino-http`**, nunca `console.log`. Nunca logar o valor de um segredo (API
   key, token) mesmo em nível debug.
7. **Se a rota expõe algo sensível** (dado financeiro do Axis, controle de qualquer workflow),
   confirme que ela está atrás do middleware de autenticação por `JARVIS_AUTH_TOKEN`/cookie de
   sessão — não há RBAC neste projeto (usuário único), mas toda rota autenticável deve estar
   protegida, não pública por padrão.
8. **Testar localmente** (`npm run dev:backend`) com as três integrações reais configuradas e, se
   possível, com pelo menos uma delas propositalmente indisponível — confirme que o
   `DataState` correto (`error`/`unavailable`) aparece em vez de a rota quebrar.
9. **Rodar o build completo** (`npm run build`, ordem `shared → backend → frontend`) antes de
   considerar pronto.

## Skills envolvidas

- `[[../skills/backend/SKILL]]` — lidera qualquer rota nova.
- `[[../skills/security/SKILL]]` — autenticação, validação de fronteira, não vazamento de segredo.
- `[[../skills/database/SKILL]]` — se a rota consulta o Axis diretamente.
- `[[../skills/qa/SKILL]]` — caso de teste do caminho de erro (upstream indisponível), não só do
  caminho feliz.
- `[[../skills/performance/SKILL]]` — se a rota alimenta um painel com polling frequente.

## Critérios de conclusão

- Contrato de tipos em `packages/shared` reflete exatamente o shape real da rota.
- Toda entrada valida via `zod`; toda saída de fonte externa é `DataState<T>`.
- Testado com upstream indisponível de propósito e confirmado que produz `error`/`unavailable`,
  nunca dado fabricado.
- `npm run build` limpo nos três workspaces.
- Nenhum segredo aparece em resposta HTTP, log, ou no bundle do frontend.

## Armadilhas comuns

- Backend "ajudando" a formatar ou resumir a resposta do JARVIS CORE — isso é lógica de IA fora
  do N8N, proibido pela arquitetura do projeto.
- Retornar o dado cru do N8N/Axis em vez de envelopar em `DataState<T>` "porque essa tela é
  simples" — a regra não tem exceção por tamanho de tela.
- Criar uma rota que grava no Axis sem confirmar antes se a ação é reversível — o projeto exige
  confirmação do usuário para qualquer ação irreversível.
- Usar a credencial/URL errada do Supabase (Axis vs. Target-Agrotech-CRM) — no backend isso seria
  configurado via `AXIS_SUPABASE_URL`, mas vale checar o valor real em `.env`, não assumir.
- Esquecer que o frontend só fala com o próprio backend (mesma origem) — uma rota nova nunca deve
  assumir que o navegador vai chamar o N8N ou o Axis diretamente.
