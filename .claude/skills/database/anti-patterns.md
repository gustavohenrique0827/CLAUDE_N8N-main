# Anti-Patterns — Database (PostgreSQL / Supabase / Redis)

1. **Filtro de tenant controlável pelo modelo (`$fromAI`).** Sintoma: risco de vazamento de dado
   entre tenants. Correção: hardcoded no nó — ver decisão D4 em `[[../../context/decisions.md]]`.
2. **Confiar só em RLS sem filtro explícito na aplicação.** Correção: defesa em profundidade —
   RLS + filtro explícito.
3. **Escrever no projeto Supabase errado** por não confirmar qual credencial aponta para qual
   projeto. Correção: sempre verificar explicitamente (ver `[[../../context/architecture.md]]`).
4. **Tabela sem índice em coluna de filtro frequente.** Sintoma: query lenta que piora com
   crescimento de dado.
5. **Migration não reversível aplicada direto em produção** sem plano de rollback.
6. **N+1 query** — buscar em loop em vez de join/batch.
7. **Usar Redis como cache ad hoc antes do design do event bus estar definido** — cria débito de
   arquitetura no contexto do JARVIS OS V3 (ver `[[../../context/roadmap.md]]`).
8. **Misturar dado de cliente com dado interno da empresa** no mesmo projeto/schema sem
   isolamento — ver `[[../../context/decisions.md]]`, decisão D3.
9. **Normalização excessiva para caso de uso que não precisa** — complexidade de join sem
   benefício real.
10. **Ausência de estratégia de particionamento** quando uma tabela cresce sem limite conhecido.
