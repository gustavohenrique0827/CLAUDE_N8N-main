# Workflow: Planejamento

## Quando usar

Qualquer tarefa não-trivial antes de agir: múltiplos arquivos ou workflows envolvidos, decisão
arquitetural real, ambiguidade genuína no pedido, ou um prompt dump de spec de módulo futuro
chegando como se fosse pedido de construção imediata. Este workflow é referenciado por quase todos
os outros (`new-feature.md` passo 4, `refactoring.md` pré-requisitos, `new-module.md`) — é o
processo comum antes de qualquer um deles começar a produzir artefato de fato.

## Pré-requisitos

- Você releu o pedido do usuário isolando o que ele realmente quer da primeira interpretação
  aparente — a maioria dos prompt dumps deste projeto descreve mais do que deveria ser construído
  nesta entrega (`context/project.md`, regra de ouro).
- Você sabe se a tarefa é código/workflow (planejamento técnico) ou uma spec de negócio grande
  (planejamento de escopo) — os dois merecem plano explícito, mas o conteúdo do plano é diferente.

## Passo a passo

1. **Reler antes de planejar.** Separe: o que foi pedido de fato vs. o que parece implícito no
   tom/tamanho do pedido. Um bloco "PROMPT MASTER" quase sempre é visão, não ordem de serviço
   imediata.
2. **Verificar o que já existe** antes de desenhar qualquer coisa nova — `context/`, `n8n_list_workflows`,
   código de `jarvis-os/`. Planejar em cima de uma suposição de que algo não existe ainda é a causa
   mais comum de retrabalho.
3. **Classificar a tarefa**: uma feature (`new-feature.md` e derivados), uma correção
   (`bug-fix.md`/`hotfix.md`), uma melhoria estrutural sem mudança de comportamento
   (`refactoring.md`), um módulo de roadmap precisando de confirmação de escopo (`new-module.md`),
   ou uma decisão arquitetural (`architecture.md`). A classificação certa já elimina metade das
   perguntas de "como fazer".
4. **Usar `EnterPlanMode`** (fluxo de planejamento do Claude Code) para qualquer tarefa que
   envolva múltiplos arquivos, decisão estrutural, ou ambiguidade real — não apenas para código;
   specs de negócio grandes também merecem um plano explícito antes de qualquer criação/edição
   (`.claude/CLAUDE.md`, "Como planejar").
5. **Descrever a menor mudança correta** no plano — não adicionar abstração para um caso
   hipotético (`context/coding-standards.md`, "Simplicidade antes de generalização"). Um plano que
   já inclui generalização especulativa está superdimensionado.
6. **Selecionar as skills líderes** antes de começar a execução — no máximo 3-4 skills por
   entrega pequena; mais que isso é sinal de que a tarefa deveria ser quebrada
   (`.claude/CLAUDE.md`, "Como combinar skills").
7. **Se a tarefa é grande demais para uma entrega única com qualidade**, quebrar em lotes com
   critério de agrupamento explícito, avisar o usuário do critério de fase antes de começar, e
   reportar progresso por lote sem pedir aprovação a cada um (a menos que pedido) —
   `.claude/CLAUDE.md`, "Como lidar com projetos grandes", com o plano salvo em
   `~/.claude/plans/enumerated-forging-beaver.md` como referência de processo já usado.
8. **Se durante o planejamento você identificar um conflito com uma decisão já registrada**
   (`context/decisions.md`), sinalizar o conflito ao usuário em vez de silenciosamente contornar —
   ver `workflows/architecture.md` e a memória `feedback-confirm-before-consolidation`.
9. **Confirmar o plano com o usuário** antes de executar quando a ambiguidade real não foi
   resolvida pela releitura do pedido — planejar não substitui perguntar quando a pergunta é
   necessária.

## Skills envolvidas

- `[[../skills/product/SKILL]]` — priorização e escopo, especialmente para specs de negócio
  grandes.
- `[[../skills/software-architect/SKILL]]` — se o plano envolve decisão estrutural.
- `[[../skills/tech-lead/SKILL]]` — coordenação quando o plano toca múltiplas frentes (N8N +
  `jarvis-os/`).

## Critérios de conclusão

- O pedido foi reinterpretado corretamente (releitura feita, não a primeira leitura assumida).
- O que já existe foi verificado antes de propor algo novo.
- A tarefa foi classificada no workflow correto.
- Para tarefas não-triviais, um plano via `EnterPlanMode` existe e foi comunicado antes da
  execução.
- Nenhuma abstração especulativa foi incluída "para o futuro".

## Armadilhas comuns

- Pular o planejamento "porque a tarefa parece simples" e descobrir no meio da execução que ela
  tocava uma decisão arquitetural registrada.
- Tratar um prompt dump de visão como plano de execução imediata sem confirmar escopo — a
  armadilha mais cara e mais repetida deste projeto especificamente.
- Planejar uma solução completa para um módulo do roadmap "planejado, não construído" sem passar
  por `new-module.md` primeiro.
- Superdimensionar o plano com generalização para casos hipotéticos que ninguém pediu.
- Executar em lotes sem avisar o critério de fase ao usuário, fazendo o progresso parecer
  desorganizado mesmo quando não é.
