# Workflow: Refatoração

## Quando usar

Código ou estrutura de workflow existente precisa melhorar (legibilidade, duplicação, organização,
performance) sem mudar o comportamento observável. Se a mudança altera o que o usuário vê, recebe
ou o agente responde, isto não é uma refatoração — é `new-feature.md` ou `bug-fix.md`, e deve ser
comunicado como tal.

## Pré-requisitos

- Você leu `[[../skills/refactoring/SKILL]]` e, especificamente,
  `[[../skills/refactoring/anti-patterns.md]]` — regra fixa do projeto
  (`.claude/CLAUDE.md`, "Como executar refatorações"): nenhuma refatoração muda comportamento
  observável sem que isso seja o objetivo explícito e comunicado da tarefa.
- A refatoração tem um motivo concreto (duplicação real encontrada, complexidade que já causou um
  bug, performance medida) — não "parece mais limpo assim". Refatoração especulativa sem gatilho
  real não é prioridade neste projeto.
- Se a refatoração é grande (toca múltiplos workflows ou múltiplos módulos de `jarvis-os/`), ela
  foi planejada com `EnterPlanMode` antes de começar (`planning.md`).

## Passo a passo

1. **Definir o "antes" com precisão.** Antes de mudar qualquer coisa, capture o comportamento
   atual de forma verificável: para N8N, uma execução de referência (`n8n_get_execution`) com
   entrada/saída conhecida; para `jarvis-os/`, o resultado atual de build/typecheck e o
   comportamento visível em tela.
2. **Escopar a menor mudança correta.** Regra do projeto: não adicionar abstração para um caso
   hipotético. Se a duplicação encontrada é entre 2 agentes N8N muito parecidos, considere
   primeiro se ela deveria virar um sub-workflow compartilhado (ver `[[../skills/n8n-subworkflows]]`
   via skill global `n8n-subworkflows`) antes de qualquer outra abstração.
3. **Refatoração de workflow N8N**: nunca mude o formato de entrada/saída do
   `Execute Workflow Trigger` de um sub-workflow que já é consumido por um `toolWorkflow` em um
   pai sem atualizar o pai na mesma entrega — um contrato quebrado silenciosamente é o erro mais
   caro nesse padrão. Prefira extrair lógica repetida (ex: um passo de formatação usado por vários
   agentes) para um sub-workflow novo, seguindo o padrão descrito em `[[../skills/automation/SKILL]]`
   e a skill global `n8n-subworkflows`.
4. **Refatoração em `jarvis-os/`**: nunca remova ou contorne a tipagem `DataState<T>` durante uma
   limpeza — se a refatoração está mexendo perto dela, é ainda mais importante confirmar que ela
   continua sendo o único caminho de dado externo até a tela. Rode `npm run build` respeitando a
   ordem `shared → backend → frontend` a cada mudança relevante, não só no final.
5. **Fazer a mudança em passos pequenos e verificáveis**, cada um mantendo o sistema em estado
   funcional — nunca deixar o projeto quebrado "no meio" de uma refatoração longa.
6. **Comparar com o "antes".** N8N: rode a mesma execução de referência do passo 1 e confirme
   saída idêntica. `jarvis-os/`: confirme que build/typecheck seguem limpos e que o comportamento
   em tela não mudou.
7. **Se durante a refatoração você perceber que uma mudança de comportamento seria desejável**,
   pare e comunique isso separadamente ao usuário como uma proposta de feature — não a inclua na
   mesma entrega.
8. **Documentar só se a refatoração mudou uma decisão estrutural** (ex: mover lógica para um novo
   sub-workflow compartilhado é uma mudança de arquitetura pequena, mas real) — registrar em
   `context/decisions.md`.

## Skills envolvidas

- `[[../skills/refactoring/SKILL]]` — lidera sempre; consultar
  `[[../skills/refactoring/checklist.md]]` e `[[../skills/refactoring/anti-patterns.md]]` como
  guardrail obrigatório, não opcional.
- `[[../skills/software-architect/SKILL]]` — se a refatoração envolve extrair um sub-workflow ou
  reorganizar módulos do `jarvis-os/`.
- `[[../skills/performance/SKILL]]` — se o gatilho da refatoração é performance medida.
- `[[../skills/code-review/SKILL]]` — critério de revisão do resultado final.
- Skill global `n8n-subworkflows` — qualquer extração de lógica repetida entre workflows N8N.

## Critérios de conclusão

- O comportamento observável (execução N8N de referência, build/UI de `jarvis-os/`) é idêntico ao
  antes da mudança — comparação feita, não assumida.
- A motivação concreta da refatoração (duplicação, bug recorrente, performance) está resolvida e
  mensurável, não apenas "parece melhor".
- Nenhum contrato de sub-workflow (`Execute Workflow Trigger` inputs) quebrou sem atualização
  coordenada do(s) workflow(s) pai.
- `DataState<T>` continua sendo o único caminho de dado externo exibido em `jarvis-os/`.
- Se a refatoração revelou uma feature desejável, ela foi comunicada separadamente, não embutida.

## Armadilhas comuns

- "Aproveitar" uma refatoração para corrigir um bug encontrado no caminho sem avisar — quebra a
  garantia de comportamento idêntico que define uma refatoração.
- Extrair um sub-workflow compartilhado e esquecer de atualizar todos os `toolWorkflow` que
  apontam para os workflows originais.
- Refatorar um agente da Diretoria Executiva sem verificar se ele tem Gerências filhas
  (`context/architecture.md`) que dependem do formato atual da resposta.
- Tratar uma mudança de prompt de um agente como "refatoração" — mudar como um agente raciocina
  ou responde é mudança de comportamento, não refatoração, mesmo que o código do nó pareça só
  reorganizado.
- Rodar a limpeza em `jarvis-os/` sem respeitar a ordem de build `shared → backend → frontend`,
  produzindo erros de tipo que não são causados pela refatoração em si.
