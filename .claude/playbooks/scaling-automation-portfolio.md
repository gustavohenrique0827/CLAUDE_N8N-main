# Playbook — Escalar o Portfólio de Automações

## Cenário

Decidir o que automatizar em seguida — seja um novo módulo do JARVIS, seja um novo cliente de
automação. Combina `[[../skills/strategic-planning/SKILL]]`, `[[../skills/product/SKILL]]`,
`[[../skills/cto/SKILL]]`.

## Passo a passo

1. **Levantar candidatos** — módulos planejados em `[[../context/roadmap.md]]`, pedidos de
   cliente, dívida técnica acumulada.
2. **Confirmar escopo antes de assumir prioridade** — specs grandes (prompt dumps) são visão, não
   backlog confirmado (ver `[[../context/decisions.md]]`, decisão D9).
3. **Avaliar bloqueio real vs. falta de priorização** — um item do roadmap pode estar "não
   construído" por falta de dado/infraestrutura (bloqueio real) ou por não ter sido priorizado
   ainda — são situações diferentes, ver `[[../skills/product/best-practices]]`.
4. **Priorizar com critério explícito** — RICE/ICE (ver `[[../skills/product/SKILL]]`), nunca por
   quem pediu mais alto.
5. **Avaliar capacidade real de manutenção** — mais um agente/workflow é mais superfície para
   manter; considerar `[[../skills/cto/SKILL]]` para o trade-off de dívida técnica.
6. **Sequenciar, não paralelizar tudo** — caso real: pilotar um departamento (CMO) antes de
   replicar para os outros 8 no JARVIS OS V3 (ver `[[../context/roadmap.md]]`).
7. **Registrar a decisão de sequenciamento** — `[[../context/decisions.md]]` ou um ADR completo
   se for grande.

## Skills envolvidas
`[[../skills/strategic-planning/SKILL]]`, `[[../skills/product/SKILL]]`, `[[../skills/cto/SKILL]]`,
`[[../skills/analytics/SKILL]]` (para avaliar impacto real antes de decidir).
