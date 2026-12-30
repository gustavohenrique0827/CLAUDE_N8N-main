# Template: Workflow N8N (Sub-workflow-por-Agente)

Use ao criar qualquer agente novo do G-TECH AI OS, seguindo `workflows/new-automation.md`. Este é
o esqueleto obrigatório (D1, `context/decisions.md`) — não criar variação sem justificativa forte
documentada.

```markdown
# Workflow N8N: [G-TECH AI OS] {{Nome do Agente}}

## Canvas (3 nós mínimos)

1. **Execute Workflow Trigger** (modo "Define Below")
   - Campos de entrada:
     - `pergunta` (string) — a pergunta/tarefa recebida do workflow pai
     - `contexto` (string, opcional) — contexto adicional passado pelo pai

2. **AI Agent** (`@n8n/n8n-nodes-langchain.agent`)
   - Model: credencial OpenAI `HfugilsRXkyxH321`
   - System Prompt: ver `templates/prompt.md`
   - Memory: {{Window Buffer Memory se precisa de contexto de conversa | nenhuma se stateless}}
   - Tools (entrada `ai_tool`): {{lista de sub-nós conectados — supabaseTool, toolWorkflow, HTTP
     Request, busca web, etc.}}
   - Output Parser: {{se a resposta precisa de estrutura, caso contrário texto livre}}

3. **Set "Return"**
   - `resposta` = `{{ $json.output }}`

## Wiring no pai

No workflow pai ({{ID do pai}}), adicionar nó `@n8n/n8n-nodes-langchain.toolWorkflow`:
- `workflowId`: {{ID deste sub-workflow, preenchido após criação}}
- Nome da ferramenta: {{claro o suficiente para o modelo pai saber quando chamar}}
- Descrição da ferramenta: {{o que ela faz, em que situação o pai deve usá-la}}
- Campos preenchidos via `$fromAI('pergunta')` / `$fromAI('contexto')`
- Conectado à entrada `ai_tool` do `AI Agent` do pai

## Metadados
- **Nome do workflow**: `[G-TECH AI OS] {{Nome do Agente}}`
- **Estado ao nascer**: inativo (ativação é decisão explícita do usuário)
- **Credenciais usadas**: {{lista — confirmar que são as corretas, ex: "Supabase account 2" para
  Axis, nunca "Supabase account"}}
- **Filtro de segurança**: se toca Axis, `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`
  hardcoded no nó `supabaseTool`, nunca `$fromAI` (D4)

## Validação antes de reportar
- [ ] `n8n_validate_workflow` sem erros
- [ ] `n8n_test_workflow`/execução manual com entrada mínima
- [ ] Pai atualizado e validado com o novo `toolWorkflow` wired
```
