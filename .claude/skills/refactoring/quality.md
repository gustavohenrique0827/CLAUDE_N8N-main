# Critérios de qualidade mensuráveis — Refactoring

Sinais objetivos que separam "refatoração feita" de "refatoração feita bem" neste projeto. Ver
[[SKILL.md]] para os critérios qualitativos e [[checklist.md]] para o processo que produz esses
sinais.

## Cobertura de verificação

- **Baseline mínima**: pelo menos 1 execução real (N8N) ou 1 verificação funcional (TS) por
  caminho de comportamento distinto tocado pela mudança (sucesso, erro, edge case conhecido).
  Zero é reprovado — refactor sem nenhuma baseline não é verificável.
- **Taxa de reexecução**: 100% da baseline capturada deve ser reexecutada e comparada ao final.
  Baseline capturada mas não reexecutada não conta como verificação.
- **Divergência aceitável entre baseline e resultado final**: zero em campos de contrato (nomes,
  tipos, formato). Diferenças cosméticas não observáveis externamente (ex: ordem interna de
  processamento que não afeta saída) são aceitáveis se documentadas.

## Tamanho e forma do diff

- **Diff por passo**: um passo de refactor idealmente altera um único nó/arquivo/responsabilidade.
  Mais de ~3 arquivos ou ~5 nós alterados em um único passo não revisado intermediariamente é
  sinal de que o passo deveria ter sido dividido (ver anti-padrão 2, big bang refactor).
- **Proporção reescrita vs. movida**: em uma extração (dividir função/Code node), a proporção de
  linhas *movidas sem alteração* deve ser dominante sobre linhas *reescritas*. Reescrita alta
  nesse tipo de refactor é sinal de risco (ver anti-padrão 8).
- **Ruído de diff**: mudanças de formatação/estilo não relacionadas ao objetivo do refactor não
  devem aparecer misturadas no mesmo diff — dificultam revisão e escondem a mudança real.

## Validação automatizada

- **N8N**: `n8n_validate_workflow` deve retornar zero erros. Avisos (warnings) são aceitáveis
  apenas quando confirmados como falso-positivo conhecido via `n8n-validation-expert` — nunca
  ignorados por padrão.
- **TypeScript**: `npm run build` e `npm run typecheck` devem retornar exit code 0 nos três
  workspaces afetados, sem supressão de erro via `@ts-ignore`/`any` introduzida pelo refactor.
- **Zero regressão de `strict` mode**: nenhuma flag de `tsconfig` relaxada como efeito do
  refactor, em nenhum dos três workspaces.

## Preservação de invariantes estruturais

- **Esqueleto de sub-workflow**: 100% dos workflows de agente envolvidos no refactor mantêm
  `Execute Workflow Trigger (Define Below) → AI Agent → Set "Return"` reconhecível — qualquer
  desvio é falha de qualidade automática, independente do resto.
- **`DataState<T>`**: zero novos caminhos de código no `frontend`/`backend` que exibam valor
  externo fora do tipo `live | stale | error | unavailable`.
- **Filtro de tenant**: 100% dos nós `supabaseTool` sobre Axis mantêm `tenant_id` hardcoded,
  nunca `$fromAI`, após qualquer refactor que toque esses nós.

## Estado de ativação e produção

- **Janela de indisponibilidade**: para workflow ativo editado, o tempo entre desativação e
  reativação deve ser o mínimo necessário para aplicar e validar a mudança — não deixado inativo
  "para revisar depois".
- **Confirmação pós-reativação**: 1 execução de confirmação observada em produção após reativar,
  antes de considerar a tarefa encerrada.

## Sinais de excelência (qualitativos, mas verificáveis)

- Quem revisa o diff entende em menos de 1 minuto que é reestruturação pura, sem precisar
  perguntar "isso muda alguma coisa?".
- Nenhuma pergunta de acompanhamento do tipo "isso ainda funciona igual?" é necessária — a
  evidência já responde.
- `context/decisions.md` foi atualizado sempre que o refactor revelou uma restrição não óbvia
  (proporção esperada: toda vez que um "por que isso é assim" surgir durante o processo).

## Sinal de que algo deu errado (red flags)

- Baseline foi capturada mas o relatório final não a referencia explicitamente.
- O diff contém a palavra "melhor"/"mais elegante" como única justificativa de uma mudança de
  lógica (não de estrutura).
- Um campo de contrato mudou de nome e apenas um lado (produtor OU consumidor) foi atualizado no
  mesmo commit/lote.
- Workflow ficou em estado de ativação diferente do original sem menção explícita no relatório
  final.
