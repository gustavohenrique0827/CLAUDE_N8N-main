# Anti-padrões — Negotiation + Pricing + Proposal

Cada item: nome, sintoma, problema, correção. Ordenados por gravidade (mais críticos primeiro).

## 1. Precificação por custo+margem disfarçada de valor

**Sintoma**: proposta calcula preço como "horas estimadas × taxa horária + margem", mesmo quando
apresentada com linguagem de "investimento".

**Problema**: ignora o valor real entregue ao cliente; em projetos onde o impacto evitado é
grande, subprecifica sistematicamente e ensina o mercado a comparar por hora.

**Correção**: ancorar no custo do problema não resolvido para o cliente (ver [[SKILL]], princípio
central, e [[examples]], caso 1).

## 2. Desconto concedido sob pressão de tempo sem checar teto de governança

**Sintoma**: vendedor cede a "só fecho com 20% off hoje" sem consultar teto pré-definido.

**Problema**: erosão de margem silenciosa e imprevisível — cada negociação individual "resolve"
seu próprio desconto sem visibilidade agregada.

**Correção**: teto de desconto conhecido antes da negociação; qualquer valor acima exige aprovação
explícita registrada. Ver [[examples]], caso 4.

## 3. Automação que gera e envia proposta sem revisão humana

**Sintoma**: fluxo N8N monta o rascunho de proposta e já dispara o envio ao cliente sem checkpoint
de aprovação.

**Problema**: documento com compromisso financeiro sai sem revisão — erro de cálculo, escopo
errado ou desconto indevido só é descoberto depois do cliente já ter recebido.

**Correção**: automação para no status `rascunho`; mudança para `enviado` exige aprovação humana
explícita. Ver [[examples]], caso 3.

## 4. Proposta única sem estrutura de pacotes (pegar ou largar)

**Sintoma**: um único escopo, um único preço, sem alternativa de nível.

**Problema**: qualquer objeção de preço só pode ser resolvida por desconto direto no número
apresentado, porque não há "degrau" abaixo para oferecer.

**Correção**: estruturar no mínimo duas opções de pacote com escopo diferenciado real. Ver
[[examples]], caso 2.

## 5. Reaproveitar proposta de outro cliente sem recalcular valor

**Sintoma**: proposta anterior copiada, nome do cliente trocado, número mantido ou ajustado
"no olho".

**Problema**: dois clientes raramente têm o mesmo impacto financeiro do mesmo problema — tratar
como intercambiável é precificar por template, não por diagnóstico real.

**Correção**: usar proposta anterior como referência estrutural, recalcular valor com o diagnóstico
específico do cliente atual. Ver [[examples]], caso 5.

## 6. Tratar objeção de preço como se fosse sempre objeção de desconto

**Sintoma**: toda vez que o cliente diz "está caro", a resposta padrão é oferecer desconto.

**Problema**: frequentemente "caro" é sinal de valor não estabelecido, não de preço desproporcional
— conceder desconto não resolve a causa raiz e ensina o cliente a associar objeção com desconto
automático.

**Correção**: triar a objeção antes de reagir — se for valor não estabelecido, voltar ao
diagnóstico ([[../sales-consultative/SKILL]]); só tratar como negociação de termo se o valor já
estiver confirmado. Ver [[examples]], caso 6.

## 7. Ancoragem invertida (mostrar o pacote mais barato primeiro)

**Sintoma**: apresentação começa pelo pacote de menor valor "para não assustar o cliente".

**Problema**: a primeira referência numérica vista pelo comprador vira a âncora mental de todo o
resto da negociação — começar pelo menor valor ancora baixo e empurra toda a conversa para baixo.

**Correção**: apresentar o pacote mais completo (ou o custo do problema não resolvido) primeiro,
depois descer para as opções menores.

## 8. Nome de pacote genérico sem comunicar nível de valor

**Sintoma**: pacotes nomeados "Plano 1", "Plano 2", "Plano 3" ou "Básico"/"Completo" sem
diferenciação clara de proposta de valor.

**Problema**: comprador não entende rapidamente a diferença real entre os níveis, decisão fica mais
lenta e mais sujeita a "vou pensar".

**Correção**: nomear pacotes pela transformação que entregam (ex: `Essencial`, `Avançado`,
`Enterprise`), cada um com escopo claramente diferenciado.

## 9. Documento de proposta sem prazo de validade

**Sintoma**: proposta enviada sem data limite para aceite.

**Problema**: negociação se arrasta indefinidamente, cliente usa a proposta parada como âncora para
pedir desconto meses depois, sem urgência real do lado do vendedor.

**Correção**: toda proposta tem prazo de validade explícito e follow-up agendado antes desse prazo
vencer.

## 10. Concessão de prazo de pagamento tratada como "grátis"

**Sintoma**: vendedor estende prazo de pagamento (30 para 90 dias, por exemplo) sem considerar isso
como uma forma de desconto financeiro.

**Problema**: prazo estendido tem custo real (custo de capital, risco de inadimplência) que não
aparece no número da proposta, mas afeta a margem efetiva do negócio.

**Correção**: tratar concessão de prazo com o mesmo rigor de governança de desconto de valor — sob
o mesmo teto de aprovação.

## 11. Proposta que não nomeia o problema do cliente na linguagem dele

**Sintoma**: abertura da proposta descreve a solução técnica da G-TECH antes de nomear o problema
do cliente com as palavras que ele mesmo usou.

**Problema**: proposta lida como "genérica de fornecedor" em vez de "escrita para mim" — reduz
taxa de leitura completa e de conversão.

**Correção**: abrir com o problema nomeado no vocabulário do cliente, herdado do diagnóstico
([[../sales-consultative/SKILL]]), antes de qualquer menção à solução.

## 12. Registrar proposta perdida sem motivo

**Sintoma**: status `recusada`/`perdida` em `proposals` sem campo de motivo preenchido.

**Problema**: impossibilita qualquer aprendizado agregado sobre por que propostas são perdidas
(preço, timing, concorrência, falta de autoridade do interlocutor) — cada perda vira ruído
isolado.

**Correção**: motivo de perda obrigatório ao atualizar status para recusada/expirada.
