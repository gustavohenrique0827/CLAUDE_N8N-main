# Resources — Code Review

## Referências internas

- `[[../../checklists/code-review]]` — checklist operacional rápido deste projeto, com itens
  específicos de `jarvis-os/` e N8N.
- `[[../../context/decisions]]` — decisões registradas a checar antes de aprovar qualquer reversão
  silenciosa.
- `[[../../context/coding-standards]]` — regras específicas de TypeScript e N8N deste projeto.
- `[[../security/SKILL]]` — critério de bloqueio de segurança que a revisão aplica.
- `[[../qa/SKILL]]` — o que conta como evidência de teste suficiente antes da aprovação.
- `[[../devops/SKILL]]` — quando a mudança revisada toca infraestrutura/deploy.
- `[[../refactoring/anti-patterns]]` — critério específico quando o diff é refatoração.
- `[[../accessibility/SKILL]]` — critério detalhado quando o diff toca UI.

## Skills globais N8N relevantes

- `n8n-validation-expert` — interpretar erros/warnings de `validate_workflow` durante revisão.
- `n8n-mcp-tools-expert` — antes de qualquer chamada MCP usada para revisar (`get_workflow`,
  `n8n_workflow_versions`).

## Ferramentas MCP

- `n8n_get_workflow` — obter estrutura completa do workflow para revisão.
- `n8n_validate_workflow` / `validate_workflow` — gate estrutural obrigatório antes de aprovar.
- `n8n_workflow_versions` — comparar versão anterior vs. proposta.

## Leitura de referência

- "How to Do Code Reviews Like a Human" (Google Testing Blog) — tom construtivo, foco no código.
- Conventional Comments (conventionalcomments.org) — convenção leve para prefixar severidade de
  comentário (`praise:`, `suggestion:`, `issue:`), útil para tornar a classificação bloqueio vs.
  sugestão explícita por escrito.
