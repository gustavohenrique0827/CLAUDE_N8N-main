# Workflow — Analytics & Business Intelligence

## 1. Definir a pergunta de decisão
Nenhuma análise começa por "que dado temos" — começa por "que decisão isso deveria informar".

## 2. Mapear fonte de dado real
Confirmar se existe fonte conectada (ex: Axis/Supabase, N8N REST API) ou se há lacuna real — ver
`[[../../context/architecture.md]]` e `[[../../context/roadmap.md]]`.

## 3. Definir métrica e baseline antes de olhar o resultado
Evita viés de confirmação.

## 4. Extrair e limpar o dado
Tratar outlier, documentar exclusões.

## 5. Analisar contra a métrica norte e guardrails
Nunca isolado — sempre em relação a meta/período anterior.

## 6. Visualizar com honestidade de estado
Aplicar `DataState<T>` (ou equivalente) para qualquer valor de fonte externa — nunca esconder
"não conectado" atrás de um zero.

## 7. Reportar com nível de confiança explícito
Declarar tamanho de amostra e limitação, se houver.

## 8. Reavaliar periodicamente
Métrica e dashboard revisados em cadência definida, não estáticos.
