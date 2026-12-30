# Anti-Patterns — CFO Advisor

1. **Decidir sobre fluxo de caixa com dado desatualizado.** Sintoma: decisão baseada em relatório
   de semanas atrás. Correção: usar a fonte real mais recente (`finance_entries` no Axis, ver
   `[[../../context/architecture.md]]`), nunca estimar quando o dado real está acessível.
2. **Confundir receita com caixa.** Sintoma: comemorar contrato assinado (`contracts`/`proposals`
   no Axis) como se fosse caixa disponível. Correção: sempre distinguir receita reconhecida de
   caixa recebido.
3. **Precificar por custo sem considerar valor percebido.** Correção: usar
   `[[../negotiation-pricing/SKILL]]` para calibrar preço por valor entregue, não só markup sobre
   custo.
4. **Aprovar investimento sem critério de retorno explícito.** Correção: todo investimento
   relevante tem uma métrica de retorno esperado e prazo de reavaliação definidos antes da
   aprovação.
5. **Ignorar risco de concentração** (um cliente representando parcela grande demais da receita)
   até que vire crise.
6. **Fabricar ou extrapolar número financeiro que não está no dado real.** Viola o princípio de
   honestidade de estado deste projeto (ver `[[../../context/product.md]]`) — se o dado não está
   disponível, dizer isso.
7. **Tratar orçamento anual como imutável** mesmo quando a realidade do negócio mudou
   significativamente no meio do período.
8. **Misturar dado financeiro de cliente com dado interno da empresa** — risco tanto financeiro
   quanto jurídico (ver `[[../legal/SKILL]]` e a separação Axis vs. Target-Agrotech-CRM em
   `[[../../context/decisions.md]]`, decisão D3).
