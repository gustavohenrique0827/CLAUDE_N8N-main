# Resources — Automation & N8N (Estratégico)

## Referências internas
- `[[../../context/architecture.md]]` — padrão sub-workflow-por-agente real deste projeto.
- `[[../agents/SKILL]]` — design do agente de IA dentro do workflow.
- `[[../software-architect/SKILL]]` — decisão de arquitetura de automação maior.
- `[[../security/SKILL]]` — filtro de segurança hardcoded.

## Skills globais N8N relevantes
- `n8n-workflow-patterns` — padrões arquiteturais testados (webhook, polling, batch).
- `n8n-error-handling` — retry, fallback, Error Trigger.
- `n8n-subworkflows` — mecânica de `toolWorkflow` e sub-workflow.
- `n8n-validation-expert` — interpretação de erro de validação.
- `n8n-mcp-tools-expert` — antes de qualquer operação MCP.

## Ferramentas
- `n8n_validate_workflow`, `n8n_test_workflow`, `n8n_executions` (MCP) para o ciclo de
  validação/teste/monitoramento.

## Leitura de referência
- Documentação oficial do N8N sobre idempotência e tratamento de erro em produção.
