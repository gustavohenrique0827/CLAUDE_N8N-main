# Fluxo de trabalho ponta a ponta — Negotiation + Pricing + Proposal

Passo a passo detalhado, do diagnóstico herdado até a proposta fechada e registrada.

## Passo 1 — Confirmar que o diagnóstico está completo

Antes de calcular qualquer preço, confirme que dor, impacto quantificado (mesmo estimado),
orçamento aproximado, urgência real e autoridade de decisão já foram levantados em
[[../sales-consultative/SKILL]]. Se algum destes falta, não prossiga — volte para a etapa de
descoberta. Precificar sobre suposição é o erro mais caro desta skill.

## Passo 2 — Calcular valor percebido

Traduza o impacto do problema para o vocabulário do cliente: quanto ele perde/deixa de ganhar por
mês/ano por não resolver isso. Use dado real do cliente quando disponível; quando não houver,
rotule explicitamente como estimativa conservadora. Nunca apresente estimativa como se fosse
medição.

## Passo 3 — Definir a âncora de apresentação

Decida o que será mostrado primeiro: o pacote mais completo, ou o custo do problema não resolvido.
A primeira referência numérica que o comprador vê ancora toda a negociação — nunca abrir pela
opção mais barata.

## Passo 4 — Estruturar os pacotes

Defina no mínimo duas opções (idealmente três) com escopo real diferenciado — nunca apenas preço
diferente para o mesmo escopo. Nomeie por nível de transformação entregue (ver
[[best-practices]], item 8), não por numeração genérica. Identifique explicitamente o pacote
recomendado.

## Passo 5 — Redigir a proposta

Siga a anatomia: problema nomeado na linguagem do cliente → solução mapeada ponto a ponto ao
problema → prova (case, referência, dado) → investimento por pacote com condição de pagamento →
próximos passos objetivos e prazo de validade. Revise com um segundo par de olhos quando o ticket
for de alto valor.

## Passo 6 — Gerar o rascunho via automação (quando aplicável)

Se o fluxo estiver automatizado no N8N: Trigger → nó Code monta pacote sugerido com base em regra
de porte/orçamento declarado → grava em `proposals` (Axis) com status `rascunho` e `tenant_id`
fixo no nó (nunca `$fromAI`, D4 em [[../../context/decisions]]) → notifica o vendedor responsável
via WAHA para revisão. Consulte `n8n-mcp-tools-expert` antes de qualquer chamada MCP e
`n8n-error-handling` para o caminho de erro de gravação.

## Passo 7 — Revisão humana obrigatória

Nenhuma proposta muda de status `rascunho` para `enviado` sem aprovação humana explícita do
número final e de qualquer desconto embutido. Documento com compromisso financeiro nunca sai
automaticamente.

## Passo 8 — Enviar e registrar

Envie pelo canal confirmado com o cliente (nunca broadcast, D10 em [[../../context/decisions]]).
Atualize o status em `proposals` para `enviado`, com data e canal registrados.

## Passo 9 — Acompanhar e tratar objeção

Se o cliente não responder dentro do prazo esperado, execute o follow-up agendado. Se a resposta
for objeção de preço, triar: objeção de valor não estabelecido retorna a
[[../sales-consultative/SKILL]]; objeção de termo/desconto é tratada aqui, respeitando o teto de
governança definido antes da negociação.

## Passo 10 — Fechar e registrar aprendizado

Ao fechar (aceita/recusada/expirada), atualize `proposals` com o status final e, se recusada, o
motivo. Registre qualquer concessão fora do padrão como exceção rastreável. Se a decisão for
recorrente (novo tier padrão, novo teto de desconto), documente em `context/decisions.md`.
