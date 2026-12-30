# Checklist — Code Review (detalhado, por fase)

## Fase 1 — Antes de ler o diff

- [ ] Entendi qual problema real a mudança resolve, reler o pedido original se necessário.
- [ ] Sei se o artefato é código TypeScript (`jarvis-os/`) ou workflow N8N — os critérios
  divergem em parte.
- [ ] Chequei `context/decisions.md` para saber se existe uma decisão relevante já registrada.

## Fase 2 — Primeira leitura (sem comentar)

- [ ] Li o diff/workflow inteiro uma vez, sem comentar linha a linha, para entender a forma geral
  da mudança.
- [ ] Identifiquei se o diff faz uma coisa só ou mistura escopos (refactor + feature, por exemplo).

## Fase 3 — Segunda leitura (classificando achados)

- [ ] Todo achado de segurança (segredo exposto, filtro de isolamento controlável, ausência de
  validação de fronteira) marcado como bloqueio, nunca sugestão.
- [ ] Todo achado de estilo/preferência marcado explicitamente como sugestão opcional.
- [ ] Nenhum comentário aponta "o quê" sem sugerir "como corrigir", salvo quando a correção é
  trivial e óbvia.

## Fase 4 — TypeScript (`jarvis-os/`)

- [ ] `strict` mode mantido, nenhum `any` novo para contornar erro de tipo.
- [ ] Entrada externa (body HTTP, payload de socket) validada por `zod`.
- [ ] Nenhum valor de dashboard escapa de `DataState<T>`.
- [ ] Nenhum segredo hardcoded, logado ou retornado ao frontend.
- [ ] Build order (`shared`→`backend`/`frontend`) respeitada.
- [ ] Logging via `pino`, nenhum `console.log` novo em produção.

## Fase 5 — N8N (workflows)

- [ ] Nome do workflow segue o padrão `[G-TECH AI OS] ...` ou prefixo de cliente correto.
- [ ] Agente novo segue exatamente `Execute Workflow Trigger → AI Agent → Set Return`.
- [ ] Nenhuma credencial hardcoded em nó — sistema de credenciais nativo usado.
- [ ] Filtro de `tenant_id` hardcoded, nunca `$fromAI`.
- [ ] `n8n_validate_workflow` rodado sem erro antes da aprovação.
- [ ] Workflow permanece inativo até confirmação explícita do usuário para ativar.

## Fase 6 — Verificação cruzada

- [ ] Item de teste confirmado — existe evidência de que o caminho de erro foi exercitado (ver
  [[../qa/checklist]]).
- [ ] Se a mudança altera infraestrutura/deploy, `[[../devops/SKILL]]` foi consultado.
- [ ] Se é refatoração, confirmado que nenhum comportamento observável mudou sem esse ser o
  objetivo explícito ([[../refactoring/anti-patterns]]).

## Fase 7 — Fechamento

- [ ] Decisão final registrada de forma explícita: aprovado / aprovado com ressalva nomeada /
  bloqueado com lista do que falta.
- [ ] `context/decisions.md`/`context/roadmap.md` atualizados se aplicável.
- [ ] Se bloqueado, a lista de correções necessárias é específica e acionável, não genérica.
