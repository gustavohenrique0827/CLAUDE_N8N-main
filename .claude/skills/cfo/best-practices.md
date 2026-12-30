# Best Practices — CFO Advisor

1. **Ler o dado financeiro real antes de opinar** — neste projeto, `finance_entries` no Axis já
   tem dado real de produção (ver `[[../../context/business.md]]`); usar como fonte primária.
2. **Separar métrica de caixa de métrica de receita** em toda análise e relatório.
3. **Unit economics antes de escala** — entender custo e margem por unidade de venda antes de
   investir em crescer volume.
4. **Cenário base + pessimista + otimista** em qualquer projeção relevante, nunca um número
   único apresentado como certeza.
5. **Revisão de orçamento em cadência definida** (mensal/trimestral), não apenas anual.
6. **Alocação de capital com critério de retorno explícito e prazo de reavaliação.**
7. **Transparência sobre o que não está instrumentado** — se uma métrica financeira não tem fonte
   real conectada, declarar isso em vez de estimar (mesmo princípio `DataState<T>` do
   `jarvis-os/`, ver `[[../../context/design-system.md]]`).
8. **Separar rigorosamente dado financeiro de cliente do dado financeiro interno** — nunca
   misturar em relatório ou decisão.
9. **Precificação como decisão estratégica, não só contábil** — coordenar com
   `[[../negotiation-pricing/SKILL]]` e `[[../cmo/SKILL]]`.
10. **Registrar toda decisão financeira estrutural** (mudança de política de preço, corte de
    custo relevante) no mesmo espírito de `[[../../context/decisions.md]]`.
