# Resources — QA

## Referências internas

- `[[../../context/decisions]]` — D8 (`DataState<T>` honesto), D10 (sem broadcast em teste de
  mensageria).
- `[[../../context/stack]]` — estado real do `jarvis-os/` (sem suite automatizada hoje, build/
  typecheck como validação existente).
- `[[../../checklists/deploy]]` — inclui os passos de teste pré-deploy e o smoke test pós-deploy.
- `[[../devops/SKILL]]` — dono de onde/quando o teste rodaria automaticamente (pipeline hoje
  inexistente).
- `[[../security/SKILL]]` — dono do teste adversarial ativo (tentar burlar controle); QA garante
  o comportamento funcional correto na mesma fronteira de erro.
- `[[../accessibility/SKILL]]` — critérios detalhados de acessibilidade verificados no roteiro de
  QA manual.
- `[[../code-review/SKILL]]` — inclui item de teste no checklist de revisão de PR.

## Skills globais N8N relevantes

- `n8n-validation-expert` — interpretar erros/warnings de `validate_workflow`, distinguir falso
  positivo de problema real.
- `n8n-error-handling` — desenhar e testar caminhos de erro de workflow.
- `n8n-mcp-tools-expert` — antes de qualquer chamada MCP de teste/execução.

## Ferramentas MCP

- `n8n_validate_workflow` / `validate_workflow` — gate estrutural.
- `n8n_test_workflow` — execução de teste controlada.
- `n8n_executions` / `get_execution` — inspeção de execução real para diagnóstico.
- `n8n_workflow_versions` — comparar versões ao investigar regressão.

## Ferramentas de stack (quando a suite automatizada existir)

- Vitest/Jest para teste unitário TypeScript (`packages/shared`, `backend`, `frontend`).
- `tsc --noEmit` como gate de typecheck rápido, independente de build completo.

## Leitura de referência

- "Pirâmide de testes" (Mike Cohn) — proporção entre unitário/integração/e2e.
- Documentação de teste do `@n8n/n8n-nodes-langchain` — comportamento esperado de Agent/Memory em
  cenário de teste controlado.
