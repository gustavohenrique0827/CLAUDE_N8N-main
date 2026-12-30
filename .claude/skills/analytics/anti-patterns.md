# Anti-Patterns — Analytics & Business Intelligence

1. **Fabricar métrica quando a fonte não está conectada.** Sintoma: número "estimado" apresentado
   como real. Correção: declarar "não disponível" — princípio central deste projeto (ver
   `[[../../context/product.md]]`).
2. **Métrica de vaidade como indicador de sucesso.** Correção: ligar toda métrica reportada a um
   resultado de negócio real.
3. **Dashboard com número zerado indistinguível de "sem dado".** Correção: usar um estado
   explícito de "não conectado" (padrão `DataState<T>`, ver `[[../../context/design-system.md]]`),
   nunca zero silencioso.
4. **Analisar sem baseline/comparação.** Sintoma: "vendas subiram" sem dizer em relação a quê.
5. **Ignorar outlier sem investigar.** Sintoma: média distorcida por um evento pontual.
6. **P-hacking / garimpar dado até achar correlação.** Correção: definir hipótese antes de olhar
   o dado.
7. **Reportar dado de cliente misturado com dado interno** — quebra de isolamento (ver
   `[[../../context/decisions.md]]`, decisão D3) além de risco de compliance.
8. **Dashboard bonito sem utilidade de decisão.** Correção: cada painel deve responder a uma
   pergunta de decisão real, não existir só por existir.
