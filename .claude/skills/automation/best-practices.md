# Best Practices — Automation & N8N (Estratégico)

1. **Mapear o processo manual antes do workflow.**
2. **Garantir idempotência desde o desenho inicial.**
3. **Tratamento de erro explícito, nunca implícito** — ver skill global `n8n-error-handling`.
4. **Workflow nasce inativo** — ativação é decisão separada e explícita.
5. **Filtro de segurança sempre hardcoded no nó.**
6. **Avaliar `batchSize`/lote para volume alto** em vez de item a item.
7. **Decisão de arquitetura justificada por restrição real**, documentada em
   `[[../../context/decisions.md]]` quando estrutural.
8. **Automação só reporta o que é real** — nunca fabricar evento/alerta/dado.
9. **Monitorar execuções reais** após ativação, não assumir que "funcionou uma vez, sempre vai
   funcionar".
10. **Consultar skill global relevante** (`n8n-workflow-patterns`, `n8n-subworkflows`) antes de
    desenhar um padrão novo do zero.
