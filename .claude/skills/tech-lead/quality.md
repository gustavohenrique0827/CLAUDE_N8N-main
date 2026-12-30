# Critérios de Qualidade Mensuráveis — Tech Lead

## Consistência entre camadas

| Sinal | Funciona | Excelente |
|---|---|---|
| Padrão de erro/`DataState<T>` | Aplicado na maioria das rotas/componentes novos | 100% de aderência, divergência sempre justificada e registrada |
| Propagação de contrato | Consumidores atualizados na maioria das vezes | 100% dos consumidores de um contrato mudado (`packages/shared`) atualizados e validados na mesma entrega |
| Esqueleto de workflow N8N | Novo agente segue o padrão na maioria dos casos | 100% de aderência ao esqueleto `Execute Workflow Trigger → Agent → Set Return`, sem variação não documentada |

## Dívida técnica

- **100%** dos workarounds temporários identificados (TODO, FIXME, comentário de "resolver
  depois") registrados em uma lista rastreável com risco nomeado — zero dívida existindo apenas
  como comentário de código sem registro.
- Cada item de dívida tem critério objetivo de quando resgatar (ex: "resgatar antes de expor essa
  rota a mais de um tipo de cliente"), não apenas "resolver quando der tempo".

## Comunicação bidirecional

| Sinal | Funciona | Excelente |
|---|---|---|
| Tradução técnica → negócio | Ocorre na maioria dos relatórios relevantes | 100% dos relatórios técnicos com implicação de negócio incluem tradução de impacto percebido |
| Trade-off de prazo | Nomeado na maioria das vezes | 100% dos trade-offs de prazo nomeados explicitamente antes de aceitos — zero sacrifício silencioso |

## Spec grande / prompt dump

- **100%** das specs grandes recebidas resultam em um plano de lotes explícito antes de qualquer
  construção — zero implementação direta a partir da primeira leitura de uma spec extensa.
- Critério de fase comunicado antes de iniciar, sem exigir aprovação a cada lote salvo pedido
  explícito do usuário.

## Sinais de alerta objetivos (quando reabrir a análise)

- Duas partes do sistema resolvendo o mesmo tipo de problema (erro, validação, nomenclatura) de
  forma visivelmente diferente — sinal de auditoria de consistência atrasada.
- Um TODO/FIXME com mais de um ciclo de entrega de idade sem estar em nenhuma lista de dívida
  rastreável — sinal de dívida invisível se acumulando.
- Um relatório técnico para Gustavo que precisou de esclarecimento adicional para ele entender o
  impacto real — sinal de tradução insuficiente.
- Qualquer entrega que "cortou canto" sob prazo sem esse corte ter sido comunicado antes do fato.

## Como medir "nenhuma surpresa depois"

Critério prático: para qualquer mudança multi-camada, perguntar "se eu olhasse este sistema daqui
a um mês sem contexto tácito, encontraria alguma parte que ainda espera o comportamento antigo?"
Se a resposta é sim, a coordenação não está completa — o critério de "pronto" para Tech Lead exige
que todas as partes dependentes estejam de fato alinhadas, não apenas a parte que motivou a
mudança.
