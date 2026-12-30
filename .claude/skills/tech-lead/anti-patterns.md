# Anti-padrões — Tech Lead

## 1. Inconsistência de padrão entre camadas não detectada

**Sintoma**: uma rota nova, um workflow novo, ou um componente novo resolve um problema já
resolvido em outro lugar do sistema de uma forma diferente (ex: formato de erro, nomenclatura,
tratamento de `DataState<T>`).

**Problema**: cada inconsistência nova aumenta o custo cognitivo de manter o sistema — quem mexe
depois precisa lembrar de múltiplas convenções para o mesmo tipo de problema.

**Correção**: comparar toda mudança nova contra o padrão já registrado antes de aprovar; se a
divergência for intencional, documentar o porquê.

## 2. Dívida técnica acumulada sem registro

**Sintoma**: workarounds temporários (`// TODO`, `// FIXME`, "resolver depois") existem apenas
como comentário de código, nunca em uma lista rastreável com risco e prioridade.

**Problema**: dívida invisível nunca compete de forma justa por prioridade contra trabalho novo —
só é lembrada quando já causou um problema real em produção.

**Correção**: todo item de dívida identificado vira uma entrada rastreável com risco nomeado e
critério de quando resgatar.

## 3. Comunicação técnica cheia de jargão não traduzido

**Sintoma**: reportar a Gustavo em termos de implementação ("adicionamos um índice composto",
"migramos para `DataState<T>`") sem traduzir para impacto percebido.

**Problema**: decisão de negócio informada exige entender o impacto real, não a mecânica —
comunicação não traduzida obriga Gustavo a confiar cegamente ou pedir esclarecimento toda vez.

**Correção**: toda comunicação técnica relevante para decisão de negócio é acompanhada de uma
tradução de impacto (ver [[examples]], item 6).

## 4. Aceitar prazo apertado sem nomear o sacrifício

**Sintoma**: concordar com "preciso disso até X" e silenciosamente cortar teste, tratamento de
erro, ou documentação para caber no prazo, sem mencionar o corte.

**Problema**: o trade-off existe de qualquer forma — a diferença entre nomeá-lo e escondê-lo é se
Gustavo decide com informação completa ou descobre o risco na pior hora possível (ex: durante uma
demonstração a cliente).

**Correção**: nomear explicitamente o que será sacrificado antes de aceitar o prazo, deixando a
decisão explícita com quem tem autoridade de negócio para tomá-la.

## 5. Tratar spec grande como pedido de construção imediata

**Sintoma**: receber um "prompt dump" descrevendo um módulo/departamento inteiro e começar a
implementar item por item na ordem em que apareceram no texto.

**Problema**: viola a regra de ouro do projeto — specs grandes descrevem visão, não pedido de
construção imediata (ver [[../../context/project]]); implementar sem quebrar em lotes arrisca
trabalho não solicitado ou descartado.

**Correção**: sempre propor um plano de lotes com critério de fase explícito antes de qualquer
construção, seguindo o precedente de D6 ([[../../context/decisions]]).

## 6. Mudança de contrato propagada para só um consumidor

**Sintoma**: `packages/shared` ganha um campo/tipo novo para suportar uma mudança de backend, mas o
frontend correspondente não é atualizado na mesma entrega.

**Problema**: a funcionalidade fica "meio pronta" — compila, mas não está de fato disponível ponta
a ponta; fácil de esquecer que falta a outra metade.

**Correção**: toda mudança de contrato é revisada quanto a todos os consumidores afetados antes de
ser considerada completa, não apenas quanto a compilar sem erro.

## 7. Revisar código isoladamente sem olhar impacto entre camadas

**Sintoma**: aprovar uma mudança de backend olhando só se o handler em si está correto, sem
verificar se o frontend que o consome precisa de ajuste correspondente.

**Problema**: a revisão de camada única não pega o tipo de problema que só aparece na interação
entre camadas — exatamente o que a função de Tech Lead existe para cobrir.

**Correção**: para qualquer mudança que toque um contrato compartilhado, revisar explicitamente o
impacto em cada camada consumidora antes de aprovar.

## 8. Confundir urgência de negócio com desculpa para pular disciplina de segurança

**Sintoma**: sob pressão de prazo, relaxar uma regra não negociável (segredo no backend, tenant
hardcoded, trava de broadcast) "só desta vez, para entregar rápido".

**Problema**: as regras de segurança deste projeto são não negociáveis mesmo sob prazo — o custo de
um vazamento real supera qualquer economia de tempo.

**Correção**: nomear a pressão de prazo e negociar o que mais pode ser sacrificado (escopo, polish
visual, feature secundária) antes de tocar em qualquer disciplina de segurança.

## 9. Auditoria de consistência feita só uma vez, nunca revisitada

**Sintoma**: revisar padrões e dívida técnica em uma entrega grande, mas nunca voltar a checar
conforme o sistema evolui.

**Problema**: consistência decai naturalmente conforme o sistema cresce — sem auditoria periódica,
inconsistências novas se acumulam despercebidas até formarem um problema maior.

**Correção**: tratar a auditoria de consistência como parte recorrente do fluxo de trabalho, não
como evento único.
