# Anti-Patterns — Automation & N8N (Estratégico)

1. **Automatizar antes de mapear o processo manual.** Correção: entender o processo real primeiro.
2. **Workflow não idempotente.** Sintoma: reexecução duplica mensagem/registro. Correção:
   verificar estado antes de agir.
3. **Ausência de tratamento de erro.** Sintoma: falha silenciosa sem alerta. Correção: ver skill
   global `n8n-error-handling`.
4. **Ativar workflow automaticamente após criação.** Correção: nascer inativo, ativação é decisão
   explícita do usuário.
5. **Filtro de segurança controlável por `$fromAI`.** Correção: hardcoded — ver decisão D4.
6. **Automatizar processo de baixa frequência e baixo custo de erro** — investimento não se paga.
7. **Ignorar volume esperado** — processamento item a item quando `batchSize` resolveria melhor.
8. **Consolidar lógica de múltiplos agentes em um workflow monolítico** por conveniência, quebrando
   o padrão sub-workflow-por-agente sem justificativa técnica real.
