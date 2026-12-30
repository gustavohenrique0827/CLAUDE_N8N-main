# Examples — Analytics & Business Intelligence

## 1. Dashboard `jarvis-os/` como estudo de caso de honestidade de dado
O dashboard operacional exibe contagem de workflows ativos, KPIs do Axis e status do WAHA — cada
valor tipado `DataState<T>` (`live/stale/error/unavailable`). **Por quê é bom exemplo**: nenhum
painel pode renderizar número fabricado; fonte não conectada aparece como "não conectado", nunca
como zero silencioso. Ver `[[../../context/design-system.md]]`.

## 2. Ruim vs. bom — relatório de marketing sem dado conectado
**Ruim**: "Estimamos ROAS de 3.2x com base em benchmarks do setor" quando nenhuma conta de Ads
está de fato conectada a um agente. **Bom**: "Marketing Intelligence ainda não tem fonte de dado
real de Ads conectada — ver `[[../../context/roadmap.md]]`; não é possível reportar ROAS real
hoje." A honestidade evita decisão de orçamento baseada em número inventado.

## 3. Métrica norte vs. métrica de vaidade
**Ruim**: reportar "número de mensagens processadas pelo JARVIS" como sucesso sem saber se
resolveram o problema do usuário. **Bom**: medir se o usuário obteve a resposta que precisava
(taxa de resolução em uma interação, não volume bruto).

## 4. Leitura de dado financeiro real (`finance_entries`)
Como este projeto já tem dado real de produção em `finance_entries` no Axis, um analista deve
tratá-lo com o mesmo rigor de qualquer BI corporativo — segmentar por período, categoria,
verificar outlier antes de reportar tendência.

## 5. Instrumentação ausente declarada, não inventada
O próprio JARVIS não tem hoje analytics de uso instrumentado (ver `[[../../context/product.md]]`).
Ao ser perguntado "quantas interações o JARVIS teve essa semana", a resposta correta é "não há
instrumentação para isso ainda", nunca um número estimado.
