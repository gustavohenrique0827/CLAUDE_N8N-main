# Recursos — CTO Advisor

## Internos do projeto
- [[../../context/decisions]] — log de decisões arquiteturais (D1-D10), consultar antes de
  qualquer parecer técnico novo.
- [[../../context/architecture]] — estado real construído, hierarquia de workflows e IDs.
- [[../../context/roadmap]] — módulos planejados e seus bloqueios reais.
- `templates/adr.md` — modelo de ADR completo para decisão estrutural maior que merece registro
  formal além da linha curta de `decisions.md`.
- `checklists/` — checklists de categoria para revisão cruzada com outras skills técnicas.

## Ferramentas MCP (via `n8n-mcp`)
- `n8n_audit_instance` — auditoria de segurança/configuração pós-mudança estrutural.
- `n8n_list_workflows` / `n8n_get_workflow` — mapear estado real antes de aprovar mudança.
- `list_executions` / `get_execution` — checar comportamento real pós-implementação.
- Consultar sempre a skill global `n8n-mcp-tools-expert` antes de qualquer chamada MCP.

## Skills relacionadas nesta biblioteca
- [[../software-architect/SKILL]] — desenho detalhado da arquitetura aprovada aqui.
- [[../cfo/SKILL]] — viabilidade financeira da mudança (CTO decide risco técnico; CFO decide se
  cabe no caixa).
- [[../devops/SKILL]] — execução operacional de deploy/infra da mudança aprovada.
- [[../database/SKILL]] — schema e RLS quando a mudança envolve dado.
- [[../security/SKILL]] — quando o trade-off técnico toca superfície de segurança específica.

## Referências externas de framework de decisão
- Technical Debt Quadrant (Martin Fowler) — vocabulário para classificar dívida técnica
  deliberada vs. inadvertida, prudente vs. imprudente.
- ADR — Architecture Decision Records (Michael Nygard) — formato de registro de decisão que
  inspira `templates/adr.md`.
- Accelerate (Forsgren, Humble, Kim) — métricas DORA como referência de saúde de entrega
  contínua, aplicável em escala reduzida a um mantenedor solo.
- Team Topologies (Skelton, Pais) — vocabulário de bounded context organizacional, útil para
  pensar a hierarquia Diretoria/Gerência do JARVIS mesmo sem múltiplos times humanos.
