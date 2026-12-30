# Checklist — Code Review

Use antes de aprovar qualquer alteração em `jarvis-os/` (TypeScript) ou em um workflow N8N do
G-TECH AI OS. Complementa [[../skills/code-review/SKILL]] e [[../skills/tech-lead/SKILL]]; a
regra definitiva de cada item vive em `standards/`, este arquivo é a lista de verificação rápida
no momento da revisão.

## Antes de revisar

- [ ] Entendi qual problema real a mudança resolve (não a primeira leitura do diff)
- [ ] Chequei `context/decisions.md` — a mudança contradiz alguma decisão registrada sem justificativa?
- [ ] Sei se a mudança toca `jarvis-os/` (código) ou N8N (workflow) — os critérios diferem
- [ ] Se for refatoração, confirmei que nenhum comportamento observável muda sem esse ser o objetivo explícito (ver [[../skills/refactoring/anti-patterns]])

## Escopo e tamanho

- [ ] O diff faz uma coisa só, não mistura refactor com feature nova
- [ ] Nenhuma abstração nova foi adicionada para um caso hipotético ainda não pedido
- [ ] Arquivos/funções não relacionados à mudança não foram tocados sem necessidade

## TypeScript (`jarvis-os/`)

- [ ] `strict` mode continua habilitado — nenhum `any` introduzido para contornar erro de tipo
- [ ] Toda entrada externa (body HTTP, payload de socket, resposta de API) passa por `zod` antes de ser tratada como confiável
- [ ] Nenhum valor de dashboard escapa do tipo `DataState<T>` (`live | stale | error | unavailable`) — ver `standards/security-standards.md` e `context/design-system.md`
- [ ] Nenhum segredo (`N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`, `WAHA_API_KEY`, `JARVIS_SESSION_SECRET`) aparece hardcoded, logado via `pino`, ou retornado ao frontend
- [ ] Build order respeitado: mudança em `packages/shared` não quebra `backend`/`frontend` sem rebuild
- [ ] Logging usa `pino`/`pino-http` — nenhum `console.log` novo em código de produção do backend
- [ ] Nomes de arquivo/variável seguem `standards/naming-conventions.md`

## N8N (workflows)

- [ ] Nome do workflow segue `[G-TECH AI OS] Nome Descritivo` (ou prefixo de cliente correto, ex: `[Target AgroTech] ...`)
- [ ] Se é um agente novo, segue exatamente `Execute Workflow Trigger (Define Below) → AI Agent → Set "Return"` — nenhuma variação sem justificativa documentada
- [ ] Nenhuma API key ou credencial está hardcoded em nó — usa o sistema de credenciais nativo do N8N
- [ ] Filtro de `tenant_id` (Axis) está hardcoded no nó `supabaseTool`, nunca em `$fromAI` — ver `context/decisions.md` D4
- [ ] Nenhum dado de cliente (ex: `Target-Agrotech-CRM`) foi misturado com dado interno (Axis/Pluppex)
- [ ] Workflow novo nasce inativo — não foi ativado automaticamente pela mudança
- [ ] Nós críticos (webhook, chamada externa) têm tratamento de erro — ver [[../skills/security/SKILL]] e checklist `n8n-error-handling`
- [ ] Expressões `{{ }}` foram validadas (sem referência quebrada a `$json`/`$node`)

## Segurança

- [ ] Nenhuma API key, token ou segredo aparece no diff, no PR, ou em qualquer log
- [ ] Isolamento de tenant não depende de decisão do modelo de IA em nenhum ponto novo
- [ ] Nenhuma automação de mensageria (WhatsApp/e-mail) foi alterada para enviar em broadcast sem autorização explícita registrada

## Testes e validação

- [ ] Build/typecheck local passou nos três workspaces afetados (`packages/shared`, `backend`, `frontend`)
- [ ] Se workflow N8N, foi validado via `n8n_validate_workflow` (ou `validate_workflow`) antes de considerar pronto
- [ ] Caminhos de erro foram exercitados manualmente (não só o caminho feliz)
- [ ] Se a mudança altera dado exibido no dashboard, os 4 estados de `DataState<T>` foram verificados, não só `live`

## Documentação e rastreabilidade

- [ ] `context/decisions.md` foi atualizado se a mudança envolve uma escolha arquitetural nova
- [ ] `context/roadmap.md` foi atualizado se a mudança conclui ou desbloqueia um item do roadmap
- [ ] Comentários no código explicam o "porquê", não repetem o nome da função/variável
- [ ] ID do workflow (N8N) foi anotado no PR/relato para localização rápida

## Antes de aprovar

- [ ] A mudança resolve o problema real, não uma versão simplificada dele
- [ ] Não introduz superficialidade — nenhuma seção poderia ser copiada para qualquer outro projeto sem alteração
- [ ] Se a mudança tem potencial de ação irreversível (mensageria, cobrança, ativação de workflow), há confirmação explícita do usuário registrada
