# Exemplos comentados — Negotiation + Pricing + Proposal

Cada caso explica o porquê da decisão. Casos 1, 2 e 5 usam comparação lado a lado (ruim vs. boa).

## 1. Precificação por hora vs. precificação por valor evitado

**Contexto**: projeto de automação de conciliação financeira para um cliente que hoje perde ~R$ 25
mil/mês em erro de lançamento manual.

**Ruim**: proposta calcula "40 horas de desenvolvimento × R$ 150/hora = R$ 6.000". O cliente
compara com uma cotação de freelancer que promete o mesmo por R$ 3.500 e a G-TECH perde a
negociação discutindo hora, não resultado.

**Boa**: proposta ancorada no custo do problema não resolvido (R$ 25 mil/mês × 12 meses = R$ 300
mil/ano de exposição), com pacote de implementação em R$ 18.000 + manutenção mensal — uma fração
pequena do valor evitado. A conversa de preço vira "isso paga em menos de um mês", não "sua hora é
cara".

**Porquê**: cobrar por hora ensina o comprador a negociar sua hora; cobrar por valor evitado muda a
pergunta do comprador de "quanto custa" para "quanto eu deixo de perder". Ver [[SKILL]], princípio
central, e [[best-practices]], item 1.

## 2. Proposta única (pegar ou largar) vs. estrutura de três pacotes

**Contexto**: cliente pede automação de atendimento via WhatsApp para redução de tempo de
resposta.

**Ruim**: proposta com um único escopo e um único preço. O cliente que acha caro não tem para onde
negociar exceto pedir desconto direto no número apresentado — o vendedor cede, e a margem cai sem
critério.

**Boa**: três pacotes — Essencial (resposta automática + roteamento simples), Avançado (+
qualificação por IA e integração com Axis), Enterprise (+ relatório executivo e SLA monitorado).
O pacote Avançado é apresentado primeiro e recomendado; Enterprise ancora o teto de valor,
Essencial existe para quem realmente só precisa do básico.

**Porquê**: tiering transforma a objeção de preço em escolha de nível — o comprador negocia "qual
pacote", não "se compra". Ver [[best-practices]], item 3.

## 3. Automação de rascunho de proposta no Axis mantendo humano na aprovação

**Contexto**: fluxo N8N que, ao receber confirmação de diagnóstico do vendedor (via formulário
interno ou mensagem estruturada), monta automaticamente um rascunho de proposta.

**Desenho**: Trigger (formulário/webhook interno) → nó Code monta o pacote sugerido com base em
regras de porte/orçamento declarado → grava em `proposals` (Axis) com status `rascunho` e
`tenant_id` fixo no nó → notifica o vendedor responsável via WAHA com link/resumo para revisão →
só após aprovação explícita do vendedor o status muda para `enviado` e a automação dispara o envio
ao cliente.

**Porquê**: a automação acelera a parte mecânica (montar estrutura, popular dado) sem tirar do
humano a decisão que compromete receita (número final, desconto). Ver [[SKILL]], "Responsabilidades",
e a regra geral de checkpoint humano em decisão de alto custo de erro (mesmo princípio aplicado em
[[../crm/anti-patterns]], item 5).

## 4. Teto de desconto sem governança

**Contexto**: vendedor em negociação avançada, cliente pede 20% de desconto para fechar "ainda essa
semana".

**Desenho correto**: teto de desconto pré-definido (ex: até 10% aprovação do próprio vendedor, até
20% exige aprovação de Gustavo, acima disso é exceção registrada). O vendedor responde que precisa
confirmar internamente antes de comprometer o número — não promete o desconto na hora para não
perder o momentum.

**Porquê**: desconto concedido sob pressão de tempo sem checar teto de governança é a forma mais
comum de erosão de margem silenciosa — cada vendedor "resolve" a negociação individualmente e a
empresa perde previsibilidade de margem agregada (métrica que pertence a [[../cfo/SKILL]], mas cuja
causa raiz nasce aqui). Ver [[anti-patterns]], item 3.

## 5. Proposta reaproveitada de outro cliente vs. proposta ancorada no diagnóstico real

**Contexto**: segundo cliente do mesmo setor (agronegócio) pede automação parecida com a de um
cliente anterior.

**Ruim**: copiar a proposta anterior, trocar nome do cliente e valor de logotipo — o diagnóstico
específico deste cliente (que pode ter dor diferente, mesmo no mesmo setor) nunca é revisitado.

**Boa**: usar a proposta anterior como referência de estrutura e pacote, mas recalcular valor
percebido com o diagnóstico real deste cliente (dor declarada, impacto estimado, orçamento) antes
de fechar o número.

**Porquê**: dois clientes do mesmo setor raramente têm o mesmo impacto financeiro do mesmo
problema — tratar como intercambiável é precificar por template, o mesmo erro de fundo do
anti-padrão "funil copiado de template genérico" em [[../crm/anti-patterns]], item 9, aplicado a
pricing.

## 6. Objeção de preço vs. objeção de valor não estabelecido

**Contexto**: cliente responde à proposta com "está caro".

**O que esta skill exige**: antes de mexer no número, checar se o valor da solução foi de fato
estabelecido durante o diagnóstico ([[../sales-consultative/SKILL]]) — "caro" muitas vezes é sinal
de que o cliente não enxergou o impacto quantificado, não que o preço em si é desproporcional. Se o
valor não foi estabelecido, a resposta correta é voltar ao diagnóstico, não conceder desconto.

**Porquê**: conceder desconto para uma objeção que na verdade é de valor não resolve o problema
real e ainda ensina o cliente a associar objeção com desconto automático em negociações futuras.
Ver [[../sales-consultative/SKILL]], processo de pensamento, item 3.
