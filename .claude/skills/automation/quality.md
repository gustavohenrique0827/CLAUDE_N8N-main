# Quality — Automation & N8N (Estratégico)

## Critérios mensuráveis
- Reexecução do mesmo input não produz efeito colateral duplicado (idempotência testada).
- 100% dos workflows de produção com tratamento de erro explícito (retry/fallback/alerta).
- Zero filtro de segurança controlável por `$fromAI`.
- Workflow ativado apenas após validação (`n8n_validate_workflow`) e teste com dado real.

## Sinais de excelência
- A automação reduz erro manual mensurável, não apenas "parece mais rápida".
- Falha de um workflow gera alerta acionável, não silêncio.
- Um novo membro do time entende o processo automatizado lendo o workflow, sem precisar
  perguntar.

## O que NÃO é excelência
- Automação construída "porque dava para automatizar", sem avaliar custo/benefício real.
- Workflow ativado em produção sem teste ponta a ponta com dado real.
