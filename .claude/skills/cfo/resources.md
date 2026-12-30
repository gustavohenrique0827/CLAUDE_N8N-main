# Resources — CFO Advisor

## Referências internas
- `[[../../context/architecture.md]]` — schema real do Axis (`finance_entries`, `contracts`,
  `proposals`) e a credencial que o acessa.
- `[[../../context/business.md]]` — separação entre dado de cliente e dado interno.
- `[[../../context/roadmap.md]]` — bloqueio real do "JARVIS Financial Intelligence System"
  (falta de dado financeiro totalmente conectado a um agente de análise).
- `[[../negotiation-pricing/SKILL]]` — precificação tática que este advisor avalia
  estrategicamente.
- `[[../legal/SKILL]]` — implicação jurídica de contrato/proposta.

## Frameworks
- Unit economics (CAC, LTV, margem de contribuição).
- Análise de cenário (base/pessimista/otimista) para projeção.
- DRE (Demonstrativo de Resultado) e fluxo de caixa como estruturas básicas de leitura financeira.

## Ferramentas
- Consulta direta a `finance_entries` via Supabase (Axis) como fonte primária real deste
  projeto.

## Leitura de referência
- "Financial Intelligence" (Karen Berman & Joe Knight) — leitura de demonstrativo financeiro para
  não-contadores.
