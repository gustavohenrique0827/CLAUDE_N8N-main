# Best Practices — Analytics & Business Intelligence

1. **Definir a pergunta de decisão antes de construir o dashboard** — todo painel existe para
   responder algo específico.
2. **Tipar todo dado externo com estado explícito** (`live/stale/error/unavailable`) em vez de só
   número — replicar o padrão `DataState<T>` do `jarvis-os/` em qualquer novo painel de negócio.
3. **Comparar sempre contra baseline** (período anterior, meta, benchmark) — número isolado não
   informa direção.
4. **Auditar outlier antes de reportar tendência.**
5. **Declarar lacuna de instrumentação explicitamente**, nunca preencher com estimativa
   apresentada como real.
6. **Separar dado de cliente de dado interno** em qualquer relatório ou pipeline de BI.
7. **Versionar definição de métrica** — se "taxa de conversão" muda de fórmula, registrar quando e
   por quê, para não comparar maçã com laranja entre períodos.
8. **Automatizar coleta, não colher manualmente quando há fonte real disponível** — reduz erro
   humano e atraso de relatório.
9. **Revisar métrica norte periodicamente** — uma métrica que parou de refletir o objetivo do
   negócio deve ser trocada, não mantida por inércia.
10. **Nível de confiança explícito** em qualquer conclusão baseada em amostra pequena.
