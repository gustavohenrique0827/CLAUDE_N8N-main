# Fluxo de trabalho detalhado — Refactoring

Passo a passo ponta a ponta, com pontos de decisão explícitos. Ver [[SKILL.md]] para o resumo e
[[checklist.md]] para a versão em formato de itens marcáveis.

## Passo 0 — Refactor ou reescrita?

Antes de entrar no fluxo de refatoração, decida:

- **Refactor** (esta skill): a estrutura atual é fundamentalmente sólida, só precisa de
  reorganização, extração ou simplificação local.
- **Reescrita**: a estrutura atual está fundamentalmente errada ou irrecuperável — nesse caso,
  trate como desenvolvimento novo (outra skill lidera, ex: `software-architect` para redesenho),
  não como refactor. Forçar uma reescrita grande pelo processo de refactor (passos pequenos,
  baseline byte-a-byte) desperdiça esforço porque o comportamento *deveria* mudar.

**Ponto de decisão**: se você não consegue prever, sem testar, se o comportamento final vai ser
idêntico ao original, provavelmente não é refactor puro — pare e reclassifique com o usuário.

## Passo 1 — Confirmar escopo como refatoração pura

Reler o pedido do usuário literalmente. Se há qualquer ambiguidade sobre se comportamento deve
mudar, perguntar antes de agir — nunca assumir a interpretação mais conveniente.

## Passo 2 — Mapear consumidores e dependências

- N8N: usar `n8n_list_workflows` e inspecionar quais workflows têm nó `toolWorkflow`/
  `Execute Workflow` apontando para o ID do workflow-alvo. Um sub-workflow de Gerência pode ser
  consumido por mais de um diretor.
- TS: buscar todo `import` do módulo/tipo/hook alvo no monorepo; verificar se o campo alterado
  aparece em `packages/shared` (contrato compartilhado) — se sim, o raio de impacto inclui
  `backend` e `frontend` simultaneamente.

**Ponto de decisão**: se o mapeamento revela consumidores inesperados, o escopo do refactor pode
precisar crescer (para cobrir todos) ou encolher (para não tocar o campo compartilhado) — decidir
antes de prosseguir, não no meio.

## Passo 3 — Capturar baseline

- N8N: `n8n_executions` para achar execuções reais recentes, `get_execution` para capturar o
  `$json` de saída exato de cada nó relevante. Se não há execução real recente cobrindo o
  cenário necessário, disparar uma execução de teste deliberada (`n8n_test_workflow` ou execução
  manual) com input representativo.
- TS: rodar `npm run build && npm run typecheck` e confirmar limpo antes da mudança (para não
  confundir erro pré-existente com regressão nova); capturar resposta de endpoint ou
  comportamento de componente manualmente se não há teste automatizado.

## Passo 4 — Desativar se for workflow ativo em produção

Verificar o status de ativação atual. Se `active: true`, desativar antes de qualquer edição
estrutural, conforme `context/coding-standards.md`. Registrar mentalmente (ou em nota temporária)
que o estado original era "ativo" para restaurar depois.

## Passo 5 — Planejar a sequência de passos pequenos

Quebrar a mudança total em passos, cada um:
- Descritível em uma frase.
- Independentemente reversível.
- Preservando o esqueleto arquitetural obrigatório em todo momento intermediário (nunca há um
  estado onde o sub-workflow fica sem `Set "Return"`, por exemplo, mesmo temporariamente).

**Ponto de decisão**: se um passo não pode ser descrito em uma frase, ele é grande demais — divida
mais.

## Passo 6 — Aplicar e validar incrementalmente

Para cada passo:
1. Aplicar a mudança.
2. Validar contra a baseline relevante àquele passo (não precisa ser a baseline completa a cada
   vez, mas o comportamento afetado por aquele passo específico).
3. Só prosseguir para o próximo passo se a validação passar.

**Ponto de decisão**: se um passo falha a validação, não empilhar tentativas de correção sobre o
mesmo passo indefinidamente — reverter o passo e reavaliar a abordagem.

## Passo 7 — Validação completa final

- N8N: `n8n_validate_workflow` no(s) workflow(s) alterado(s); revisar avisos com
  `n8n-validation-expert`.
- TS: `npm run build && npm run typecheck` nos três workspaces, respeitando a ordem de build
  (`packages/shared` → `backend` → `frontend`).
- Reexecutar toda a baseline capturada no Passo 3 e comparar campo a campo com o resultado atual.

## Passo 8 — Reativar e confirmar em produção

Se o workflow foi desativado no Passo 4, reativá-lo agora. Observar (ou disparar) uma execução
real de confirmação pós-reativação.

## Passo 9 — Documentar decisões reveladas

Se o processo revelou uma restrição não óbvia (por que algo não podia ser dividido, por que um
`if` aparentemente redundante era necessário), registrar em `context/decisions.md` — segue a
regra de "Como documentar" do `CLAUDE.md` da biblioteca.

## Passo 10 — Reportar ao usuário

Reportar: o que mudou estruturalmente, o(s) ID(s) de workflow ou caminho(s) de arquivo afetados,
e a evidência concreta (não afirmação) de que o comportamento observável não mudou. Se algo fora
de escopo foi descoberto durante o processo (outra dívida técnica semelhante em outro lugar),
sinalizar explicitamente sem resolver sem pedido.
