# Workflow: Novo Agente N8N (Automação)

## Quando usar

Um novo especialista de IA precisa existir como workflow N8N — um novo membro de Gerência, um
novo bot de pesquisa, ou uma nova ferramenta encaixada em um agente já existente. Este é o
workflow-mãe para qualquer coisa "só N8N" chamada a partir de `new-feature.md`. Não use isto para
uma rota HTTP no backend (`new-api.md`) nem para um agente que já existe e só precisa de correção
(`bug-fix.md`).

## Pré-requisitos

- Você leu `context/architecture.md` inteiro, especialmente "Padrão arquitetural obrigatório" e a
  Hierarquia (Diretoria → Gerências → especialistas → bots de pesquisa).
- Você sabe **onde na hierarquia** o novo agente entra: qual é o pai que vai chamá-lo via
  `toolWorkflow`. Um especialista nunca é wired direto no `JARVIS CORE` a menos que seja membro da
  Diretoria Executiva (D1).
- Você confirmou que o agente tem **capacidade distintiva real** — dado real ou ferramenta real —
  não é um prompt vazio disfarçado (D7, regra permanente). Se a única coisa que ele faria é
  "conversar", pare e questione se ele deveria existir.
- Se o agente aparece em `context/roadmap.md` como módulo "planejado, spec recebida, não
  construído", pare — vá para `new-module.md` primeiro.

## Passo a passo

1. **Verificar duplicata.** `n8n_list_workflows` (via MCP, consultando `n8n-mcp-tools-expert`
   antes) filtrando por `[G-TECH AI OS]` — confirme que não existe um agente equivalente antes de
   criar um novo.
2. **Definir o contrato do sub-workflow**: quais campos `Execute Workflow Trigger (Define Below)`
   recebe (tipicamente `pergunta`, `contexto`) e o que `Set "Return"` devolve (`resposta =
   $json.output`). Não inventar um esqueleto alternativo — D1 e `context/coding-standards.md`
   tratam isso como não-negociável.
3. **Montar o canvas**: `Execute Workflow Trigger → AI Agent → Set "Return"`. O `AI Agent` usa o
   modelo via credencial OpenAI `HfugilsRXkyxH321`. Consulte a skill global `n8n-agents` para a
   configuração do nó (model/memory/tools/outputParser) e `n8n-workflow-patterns` para o desenho
   geral.
4. **Escrever o system prompt** direto no campo do nó (nunca em arquivo externo desconectado do
   workflow) — use `templates/prompt.md` como ponto de partida, seção "ESTADO ATUAL" honesta sobre
   o que o agente realmente pode fazer hoje.
5. **Conectar ferramentas reais ao Agent** (entrada `ai_tool`):
   - Se a ferramenta é dado do Axis: nó `supabaseTool`, sempre `getAll`, `limit 20`,
     `orderBy created_at.desc`, filtro `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`
     **hardcoded, nunca `$fromAI`** (D4). Confirme que a credencial usada é "Supabase account 2"
     (`LlnyeTaPkOeKrk1N`) — nunca "Supabase account" (`mtsBMHFu2WxeGRXL`, provavelmente
     Target-Agrotech-CRM).
   - Se a ferramenta é busca web real: siga o padrão dos bots de pesquisa (OpenAI Responses API,
     `builtInTools.webSearch`, sem credencial extra) — não adicionar um provedor de busca
     diferente sem necessidade.
   - Se a ferramenta chama outro agente: `@n8n/n8n-nodes-langchain.toolWorkflow` apontando para o
     `workflowId` do sub-workflow filho, com `$fromAI()` preenchendo os campos de entrada dele —
     ver `[[../skills/n8n-subworkflows]]` (skill global `n8n-subworkflows`).
   - Se a ferramenta é uma API externa nova: pare aqui e siga `new-integration.md` para a parte de
     credencial/HTTP antes de voltar a conectar o nó.
6. **Wiring no pai correto.** Adicione o novo workflow como nó `toolWorkflow` no canvas do pai
   (Diretoria, Gerência ou especialista pai), conectado à entrada `ai_tool` do `AI Agent` do pai.
   Nunca conecte um especialista de Gerência direto no `JARVIS CORE`.
7. **Nomear** com o prefixo `[G-TECH AI OS] Nome Descritivo` (`context/coding-standards.md`).
8. **Validar**: `n8n_validate_workflow` no novo workflow e no pai atualizado (consultar
   `n8n-validation-expert` para interpretar avisos). Rodar execução manual/`n8n_test_workflow` com
   uma pergunta mínima antes de considerar funcional.
9. **Nascer inativo.** Não ative o workflow novo automaticamente — ativação é decisão explícita do
   usuário (`context/coding-standards.md`).
10. **Reportar**: ID do workflow criado, ID do pai atualizado, qual ferramenta real ele tem, e que
    está inativo aguardando decisão de ativação.

## Skills envolvidas

- `[[../skills/automation/SKILL]]` — lidera sempre.
- `[[../skills/agents/SKILL]]` — se envolve RAG, memória ou tool-calling mais elaborado.
- `[[../skills/database/SKILL]]` — se a ferramenta consulta o Axis.
- Skills globais `n8n-agents`, `n8n-workflow-patterns`, `n8n-subworkflows`,
  `n8n-mcp-tools-expert`, `n8n-validation-expert` — obrigatórias para qualquer criação de agente.
- `n8n-expression-syntax` — para configurar corretamente `$fromAI()` e mapeamento de campos.

## Critérios de conclusão

- Segue exatamente `Execute Workflow Trigger → AI Agent → Set "Return"`, sem variação de
  esqueleto.
- Wired no pai correto da hierarquia, nunca direto na Diretoria se for um especialista de
  Gerência.
- Toda ferramenta de dado do Axis tem `tenant_id` hardcoded, nunca `$fromAI`.
- Nome com prefixo `[G-TECH AI OS] ...`, validado sem erros, inativo.
- Tem capacidade distintiva real documentada no reporte final (não é um stub).

## Armadilhas comuns

- Tentar fazer um `AI Agent` chamar outro `AI Agent` diretamente como ferramenta — não existe no
  N8N hoje; é exatamente o motivo do padrão sub-workflow (D1).
- Esquecer de atualizar o pai depois de criar o filho — o especialista fica órfão, inacessível ao
  usuário.
- Usar a credencial Supabase errada (Target-Agrotech-CRM em vez de Axis) por confundir os nomes
  parecidos "Supabase account" / "Supabase account 2".
- Criar mais um bot de pesquisa "genérico" sem capacidade de busca real, duplicando os já
  existentes (Comercial, Tecnológica) sem necessidade (D7).
- Ativar o workflow ao terminar "para já deixar pronto" — viola a regra de ativação explícita.
