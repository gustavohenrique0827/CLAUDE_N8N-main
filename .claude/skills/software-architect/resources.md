# Resources — Software Architect

## Referências internas da biblioteca
- `[[../../context/architecture.md]]` — arquitetura real já construída do JARVIS.
- `[[../../context/decisions.md]]` — decisões arquiteturais já tomadas (não repetir discussão).
- `[[../../templates/adr]]` — template de Architecture Decision Record.
- `[[../../templates/rfc]]` — template de RFC para mudanças maiores que merecem discussão prévia.
- `[[../tech-lead/SKILL]]` — lente de coordenação técnica complementar.
- `[[../database/SKILL]]`, `[[../security/SKILL]]`, `[[../devops/SKILL]]` — especialistas que um
  arquiteto consulta para validar uma decisão antes de fechá-la.

## Skills globais N8N relevantes (`~/.claude/skills/`)
- `n8n-workflow-patterns` — padrões arquiteturais de workflow já testados.
- `n8n-subworkflows` — a base técnica do padrão sub-workflow-por-agente usado no JARVIS.
- `n8n-mcp-tools-expert` — consultar antes de qualquer operação MCP que implemente a decisão.

## Ferramentas e técnicas
- C4 Model (Context, Container, Component, Code) para diagramar arquitetura em níveis.
- ADR (Architecture Decision Record) como formato de registro de decisão.
- Diagramas de sequência para fluxos multi-agente (ex: JARVIS CORE → toolWorkflow → agente
  filho).

## Leitura de referência
- "Fundamentals of Software Architecture" (Richards & Ford) — trade-off analysis.
- "Clean Architecture" (Robert C. Martin) — fronteiras de dependência.
- Documentação oficial do N8N sobre `toolWorkflow` e limites de nós `agent`.
