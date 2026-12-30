# Recursos — Refactoring

Ferramentas, comandos, skills e referências usadas na prática desta skill. Ver [[SKILL.md]] para
quando aplicar cada uma.

## Skills globais N8N (sempre consultar antes de qualquer chamada MCP)

- **`n8n-mcp-tools-expert`** — consulta obrigatória antes de qualquer chamada MCP, conforme
  `CLAUDE.md` raiz do projeto. Evita erro de formato de parâmetro em qualquer refactor que toque
  workflow via MCP.
- **`n8n-validation-expert`** — interpretar erros/avisos de `n8n_validate_workflow` após um
  refactor; sabe distinguir aviso real de falso-positivo conhecido.
- **`n8n-subworkflows`** — referência obrigatória ao extrair lógica repetida entre workflows em
  um sub-workflow reutilizável (ver exemplo 1 em [[examples.md]]).
- **`n8n-workflow-patterns`** — padrões arquiteturais de referência para garantir que uma
  reorganização não se afaste de um padrão já estabelecido no projeto.
- **`n8n-code-javascript`** / **`n8n-code-python`** — sintaxe e boas práticas para dividir/mover
  lógica dentro de Code nodes sem introduzir regressão de comportamento (`$input`, `$json`,
  modos de execução).
- **`n8n-expression-syntax`** — validar que expressões `{{ }}` continuam corretas após mover
  campos entre nós.

## Ferramentas MCP N8N (`n8n-mcp`) relevantes

- `n8n_list_workflows` — mapear consumidores de um workflow antes de alterar seu contrato.
- `n8n_get_workflow` — obter definição completa antes de editar.
- `get_execution` / `n8n_executions` — capturar baseline de comportamento real.
- `n8n_test_workflow` — disparar execução de teste controlada quando não há execução real
  recente cobrindo o cenário necessário.
- `n8n_validate_workflow` — validação estrutural pós-refactor.
- `n8n_update_partial_workflow` — preferível a `n8n_update_full_workflow` para mudanças
  cirúrgicas (reduz risco de alterar algo não pretendido em um refactor de escopo pequeno).
- `n8n_workflow_versions` — se disponível, consultar histórico de versões para entender o estado
  anterior de um workflow antes de uma refatoração sobre ele.

## Comandos `jarvis-os/`

- `npm run build` (raiz) — builda `packages/shared` → `backend` → `frontend`, nessa ordem;
  primeiro sinal de regressão de tipo.
- `npm run typecheck` — validação de tipo sem build completo, mais rápido para iteração durante
  passos pequenos de refactor.
- `npm run dev:backend` / `npm run dev:frontend` — para verificação funcional manual durante um
  refactor de componente ou rota.

## Skills locais complementares

- **`software-architect`** — para refactors que na verdade são decisões estruturais (mudança no
  esqueleto de sub-workflow, revisão do padrão `DataState<T>`), esta skill assume a liderança em
  vez de `refactoring`.
- **`debugging`** — se durante um refactor uma regressão real é encontrada, a investigação da
  causa raiz passa a ser conduzida por essa skill antes de retomar o refactor.
- **`documentation`** — para registrar decisões reveladas durante o processo em
  `context/decisions.md` com o formato correto (contexto → decisão → porquê).
- **`code-review`** — para uma segunda revisão independente de um refactor de risco maior antes
  de reativar um workflow de produção.

## Contexto do projeto (sempre a fonte de verdade primária)

- [[../../context/architecture.md]] — esqueleto arquitetural obrigatório, hierarquia de
  workflows, IDs.
- [[../../context/decisions.md]] — decisões já tomadas (D1 a D10); consultar antes de propor
  qualquer mudança estrutural para não reabrir uma discussão já resolvida.
- [[../../context/coding-standards.md]] — regras de nomenclatura, ativação, credenciais, `strict`
  mode, `DataState<T>`.
- [[../../context/stack.md]] — versões de dependência, scripts, limitações técnicas conhecidas.

## Referências externas (conceitos gerais de refatoração)

- Martin Fowler, *Refactoring: Improving the Design of Existing Code* — catálogo de técnicas de
  refatoração nomeadas (Extract Function, Rename, Inline, etc.) aplicável tanto a Code nodes
  quanto a TypeScript.
- Padrão "Strangler Fig" — introduzir a nova estrutura em paralelo à antiga, validar, só então
  remover a antiga; base conceitual do exemplo 1 em [[examples.md]].
- Documentação oficial N8N sobre `Execute Workflow`/sub-workflows — referência de comportamento
  de execução (`mode: each` vs `all`, `waitForSubWorkflow`) relevante ao mover lógica entre
  workflows sem mudar comportamento.
