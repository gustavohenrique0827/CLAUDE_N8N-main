# Checklist — Automation & N8N (Estratégico)

## Antes de automatizar
- [ ] Frequência e custo do erro manual avaliados — vale a pena automatizar?
- [ ] Processo manual atual mapeado antes de desenhar o workflow.
- [ ] Decisão de arquitetura (ex: sub-workflow vs. workflow único) justificada por restrição
  real, não preferência.

## Durante o desenho
- [ ] Idempotência garantida — reexecução não duplica efeito colateral.
- [ ] Tratamento de erro explícito (retry, fallback, alerta) — ver skill global
  `n8n-error-handling`.
- [ ] Filtro de dado sensível hardcoded, nunca `$fromAI`.
- [ ] Volume esperado avaliado — `batchSize`/processamento em lote se necessário.

## Antes de ativar
- [ ] Validado com `n8n_validate_workflow`.
- [ ] Testado com dado real controlado, ponta a ponta.
- [ ] Workflow permanece inativo até confirmação explícita do usuário.

## Pós-ativação
- [ ] Execuções monitoradas nos primeiros dias.
- [ ] `[[../../context/architecture.md]]` atualizado com o novo workflow.
