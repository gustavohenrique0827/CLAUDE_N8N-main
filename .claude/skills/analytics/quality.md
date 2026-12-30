# Quality — Analytics & Business Intelligence

## Critérios mensuráveis
- 100% dos números reportados rastreáveis a uma fonte real de dado — zero estimativa
  apresentada como fato.
- Toda métrica de dashboard comparada contra baseline ou meta, nunca isolada.
- Latência entre evento real e disponibilidade no relatório dentro de um SLA definido (ex:
  diário, não semanal, quando a decisão exige isso).
- Cobertura de estado (`live/stale/error/unavailable`) em 100% dos painéis que consomem fonte
  externa.

## Sinais de excelência
- Um relatório sobrevive à pergunta "de onde veio esse número" com resposta imediata e
  verificável.
- Métrica norte estável o suficiente para decisão, mas revisada quando deixa de refletir o
  negócio.
- Dashboard usado ativamente para decisão, não só consultado esporadicamente.

## O que NÃO é excelência
- Relatório visualmente rico mas sem ligação clara a uma decisão real.
- Extrapolação de tendência a partir de amostra insuficiente sem declarar a limitação.
