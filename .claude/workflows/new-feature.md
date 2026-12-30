# Workflow: Nova Feature

## Quando usar

Uma funcionalidade nova e coesa está sendo adicionada — em `jarvis-os/` (tela, painel, fluxo de
interação), no N8N (novo agente, nova ferramenta em um agente existente), ou nas duas camadas ao
mesmo tempo (ex: um novo painel de diretor que consome um novo agente). Não use este workflow
para corrigir um comportamento quebrado (ver `bug-fix.md`) nem para melhorar código existente sem
mudar comportamento (ver `refactoring.md`).

## Pré-requisitos

- O pedido não é um "prompt dump" de spec de módulo futuro (ver `context/roadmap.md`) sendo
  tratado como pedido de construção imediata. Se vier um bloco "PROMPT MASTER" ou uma descrição
  de estado-alvo idealizado, pare e confirme escopo antes de continuar — regra de ouro do
  projeto (`context/project.md`), reforçada pela memória `feedback-confirm-before-consolidation`.
- Você já leu `context/project.md`, `context/architecture.md` e o `context/stack.md` da camada
  que a feature toca.
- Você sabe em qual camada a feature vive: N8N (inteligência), `jarvis-os/` (interface), ou
  ambas. Isso determina todo o resto do passo a passo.
- Se a feature envolve um módulo listado em `context/roadmap.md` como "planejado, spec recebida,
  não construído" (Memory System, CRM Intelligence, etc.), pare — use `new-module.md`, que trata
  do bloqueio de escopo específico desses módulos.

## Passo a passo

1. **Reler o pedido, não a primeira interpretação.** Releia o pedido do Gustavo isolando o que
   ele realmente quer versus o que parece implícito. Specs grandes em prompt dump quase sempre
   descrevem mais do que deveria ser construído nesta entrega.
2. **Verificar o que já existe.** Busque no N8N (`n8n_list_workflows` via MCP, consultando antes
   a skill `n8n-mcp-tools-expert`) se já existe um workflow equivalente, e em `jarvis-os/` se já
   existe um componente/rota equivalente. Nunca duplique — se existe algo parecido, esta tarefa
   pode ser uma extensão dele, não uma feature nova.
3. **Classificar a camada:**
   - **Só N8N** (novo agente, nova ferramenta): siga `new-automation.md` a partir daqui — ele
     cobre o padrão sub-workflow-por-agente em detalhe.
   - **Só `jarvis-os/`** (tela, painel, ajuste de UX): siga `new-screen.md` ou os templates
     `component.md`/`hook.md` conforme o tamanho.
   - **As duas** (ex: nova tela que expõe um agente novo): construa o lado N8N primeiro e valide
     isoladamente (execução manual via MCP) antes de conectar o frontend — assim um erro de
     integração não mistura duas fontes de bug.
4. **Planejar antes de codar.** Para qualquer feature não trivial, use o fluxo de planejamento do
   Claude Code (`EnterPlanMode`) — ver `planning.md`. Descreva a menor mudança correta: não
   adicione abstração para um caso hipotético (`context/coding-standards.md`).
5. **Selecionar as skills líderes.** Uma skill lidera a implementação, no máximo 2-3 contribuem.
   Exemplos reais deste projeto:
   - Feature de agente N8N → `[[../skills/automation/SKILL]]` lidera, `[[../skills/agents/SKILL]]`
     contribui se envolver RAG/memória/tool-calling, mais as skills globais `n8n-workflow-patterns`
     e `n8n-agents`.
   - Feature de tela nova → `[[../skills/react/SKILL]]` lidera, `[[../skills/ui-design/SKILL]]`
     contribui a estrutura visual, `[[../skills/accessibility/SKILL]]` contribui requisitos
     não negociáveis.
   - Feature de API nova no backend → `[[../skills/backend/SKILL]]` lidera.
6. **Construir respeitando as regras estruturais do projeto:**
   - `jarvis-os/`: todo valor de fonte externa passa por `DataState<T>` — nunca um número
     fabricado no caminho feliz nem no de erro.
   - N8N: todo agente novo segue `Execute Workflow Trigger → AI Agent → Set "Return"`; nasce
     **inativo**; filtros de segurança (`tenant_id`) são hardcoded, nunca `$fromAI`.
7. **Validar.** N8N: `n8n_validate_workflow` + execução manual controlada (nunca ativar sozinho).
   `jarvis-os/`: `npm run build` respeitando a ordem `shared → backend → frontend`, e checar que
   nenhum segredo vaza para o bundle do frontend.
8. **Documentar.** Se a feature envolveu uma decisão arquitetural nova (ex: escolher onde uma
   ferramenta nova mora), registre em `context/decisions.md`. Se ela conclui ou desbloqueia algo
   do roadmap, atualize `context/roadmap.md`.
9. **Reportar ao usuário** o que foi criado, IDs de workflow envolvidos (se houver), e o estado
   real (funcional vs. precisa de ativação/deploy manual).

## Skills envolvidas

- `[[../skills/software-architect/SKILL]]` — se a feature introduzir uma decisão estrutural nova.
- `[[../skills/automation/SKILL]]` e `[[../skills/agents/SKILL]]` — features do lado N8N.
- `[[../skills/react/SKILL]]`, `[[../skills/frontend/SKILL]]`, `[[../skills/ui-design/SKILL]]` —
  features do lado `jarvis-os/`.
- `[[../skills/backend/SKILL]]` — nova rota/serviço no backend Express.
- `[[../skills/database/SKILL]]` — se a feature tocar o Axis (ver `new-database.md`).
- `[[../skills/accessibility/SKILL]]`, `[[../skills/qa/SKILL]]` — critérios de qualidade
  transversais antes de considerar pronto.
- Skills globais `n8n-workflow-patterns`, `n8n-agents`, `n8n-mcp-tools-expert` — sempre que a
  feature tocar N8N diretamente.

## Critérios de conclusão

- A feature resolve o problema real pedido, não uma versão simplificada ou uma versão maior do
  que foi pedido.
- Não contradiz nada em `context/decisions.md` sem justificativa registrada.
- Lado N8N: workflow validado, nomeado com o prefixo correto (`[G-TECH AI OS] ...`), inativo até
  decisão explícita de ativação, ID reportado ao usuário.
- Lado `jarvis-os/`: build e typecheck limpos nos três workspaces, nenhum valor fabricado
  contornando `DataState<T>`.
- `context/decisions.md` e/ou `context/roadmap.md` atualizados se aplicável.

## Armadilhas comuns

- Tratar um prompt dump de visão como pedido de construção total — a armadilha mais comum e mais
  cara deste projeto especificamente (ver `feedback-confirm-before-consolidation`).
- Tentar "simplificar" o padrão sub-workflow-por-agente em uma feature de agente novo — já foi
  tentado e revertido (`D1` em `context/decisions.md`); não é uma sugestão de otimização válida
  aqui.
- Esquecer que workflows N8N novos nascem inativos — ativar automaticamente ao terminar é uma
  violação direta de `context/coding-standards.md`.
- Adicionar um caminho de dado no dashboard que não passa por `DataState<T>` "só para essa tela
  específica" — é exatamente o tipo de exceção que a regra existe para proibir.
- Misturar dado de cliente (Target-Agrotech-CRM) com dado interno da G-TECH (Axis) ao criar uma
  feature que parece genérica de CRM — sempre confirmar qual projeto Supabase é a fonte antes de
  escrever a primeira linha.
