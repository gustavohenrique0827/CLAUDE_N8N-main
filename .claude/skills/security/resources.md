# Resources — Security

## Referências internas

- `[[../../context/decisions]]` — D3 (isolamento Axis vs. cliente), D4 (filtro hardcoded), D10
  (sem broadcast não autorizado).
- `[[../../context/architecture]]` — credenciais reais da instância N8N e qual projeto cada uma
  aponta.
- `[[../../context/coding-standards]]` — regras de segredo/validação já aplicadas ao
  `jarvis-os/`.
- `[[../../checklists/security]]` — checklist operacional rápido, com nomes/IDs reais deste
  projeto, para usar no momento da revisão.
- `[[../database/SKILL]]` — dono da sintaxe/cobertura de RLS; Security define o modelo de ameaça
  que a policy precisa resistir.
- `[[../devops/SKILL]]` — dono da automação de CI/CD (scanner de segredo/dependência), hoje uma
  lacuna real neste projeto.
- `[[../code-review/SKILL]]` — inclui seção de segurança no checklist de revisão de PR.
- `[[../qa/SKILL]]` — estratégia de teste, incluindo teste de segurança automatizado ainda
  ausente no `jarvis-os/`.

## Skills globais N8N relevantes

- `n8n-mcp-tools-expert` — antes de qualquer operação MCP que crie/edite credencial.
- `n8n-error-handling` — tratamento de erro sem vazar dado sensível na resposta.

## Ferramentas MCP

- `n8n_audit_instance` — auditoria de segurança da instância (credenciais, permissões).
- `n8n_manage_credentials` — gestão de credenciais via MCP.
- `n8n_list_executions` / `get_execution` — verificação pós-deploy de vazamento em erro.

## Leitura de referência

- OWASP Top 10 (owasp.org) — mapear cada categoria ao stack real (N8N + Node/Express + React),
  nunca aplicar a lista genérica sem tradução ao contexto.
- OWASP ASVS — nível 1 como piso mínimo razoável para um sistema single-user como o `jarvis-os/`.
- Documentação de Row Level Security do Supabase/PostgreSQL — para a fronteira compartilhada com
  `[[../database/SKILL]]`.
