# Standard — Orçamento de Performance

Fonte única de verdade sobre limites de performance neste projeto.
`[[../skills/performance/SKILL]]` referencia este documento.

## `jarvis-os/` frontend

- Sem frame drop perceptível (manter 60fps) na interação principal com a esfera R3F, medido em
  dispositivo de gama média — não só na máquina de desenvolvimento.
- Tempo até interativo (TTI) da aplicação dentro de um limiar aceitável para uma ferramenta
  interna de uso diário — não é um site público otimizado para SEO/Core Web Vitals de terceiro,
  mas ainda assim não pode ser lento a ponto de atrapalhar o uso.
- Bundle JS monitorado — dependência nova (especialmente de animação/3D) avaliada quanto ao
  impacto de tamanho antes de adicionar.

## `jarvis-os/` backend

- Latência de resposta do relay para o webhook do N8N dentro do tolerável para chat síncrono.
- Rate limiting (`express-rate-limit`, já presente no stack) configurado para não permitir abuso
  sem bloquear uso legítimo.

## Workflows N8N

- Nó de IA com timeout configurado — nunca deixar um agente rodar indefinidamente sem limite.
- Uso de `batchSize`/processamento em lote para operações sobre múltiplos itens, evitando
  execução item a item desnecessária (ver skill global `n8n-workflow-patterns`).

## Banco de dados

- Query crítica validada com `EXPLAIN ANALYZE` dentro de um orçamento de tempo definido antes de
  ir para produção — ver `[[../skills/database/SKILL]]`.

## O que não é negociável

Nenhuma feature nova é aceita como "pronta" se degrada uma métrica de performance já validada
anteriormente, sem justificativa explícita e aceita.
