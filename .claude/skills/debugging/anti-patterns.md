# Anti-padrões — Debugging

Cada item: nome, sintoma que denuncia, por que é problema, correção. Ver [[SKILL.md]] para o
resumo e [[best-practices.md]] para o contraponto positivo.

## 1. Correção antes de reprodução

**Sintoma**: uma mudança é aplicada com base no relato do usuário, sem nunca ter reproduzido o
comportamento de forma controlada.

**Por que é problema**: sem reprodução, não há como saber se a "correção" resolveu algo ou se o
sintoma original nem estava relacionado à mudança aplicada — o bug pode voltar, ou pode nunca ter
sido o que se pensava.

**Correção**: sempre reproduzir de forma determinística primeiro (execução real N8N ou cenário
isolado TS), mesmo que isso pareça atrasar a correção.

## 2. Mudar várias coisas ao mesmo tempo

**Sintoma**: duas ou três alterações diferentes aplicadas juntas, seguidas de "agora funcionou".

**Por que é problema**: impossível saber qual das mudanças resolveu o problema (ou se foi a
combinação, ou se foi coincidência de outro fator). A próxima vez que o sintoma aparecer, não há
conhecimento acumulado sobre a causa real.

**Correção**: uma hipótese testada por vez, revertendo antes de testar a próxima se a primeira
for refutada.

## 3. Tratar stub honesto como bug

**Sintoma**: um agente da camada de Inteligência de Dados (CRM, Marketing, Financial, Product,
Knowledge Engine) responde de forma genérica ou diz que não tem o dado, e isso é reportado/tratado
como defeito a corrigir.

**Por que é problema**: viola o princípio de honestidade de estado (D8,
[[../../context/decisions.md]]) e a decisão deliberada de não fabricar capacidade
(D7) — "consertar" isso normalmente significa inventar dado ou fingir uma capacidade que ainda não
existe, o pior tipo de correção possível neste projeto.

**Correção**: checar [[../../context/roadmap.md]] antes de investigar como bug; se for limitação
de dado real ainda não conectado, comunicar como tal.

## 4. Corrigir o sintoma, não a causa

**Sintoma**: um valor `undefined`/`null` inesperado é "resolvido" com um valor default, um
`?.`/`|| ""` adicionado no ponto onde o sintoma aparece, sem investigar por que o valor chega
vazio.

**Por que é problema**: a causa raiz continua lá — na próxima vez que o dado ausente importar de
verdade (ex: um campo que devia ter conteúdo mas silenciosamente virou string vazia), o sintoma
reaparece em outro lugar, mais difícil de rastrear porque agora está "mascarado".

**Correção**: sempre rastrear a origem do valor ausente até o produtor real antes de decidir a
correção (ver exemplo 2 em [[examples.md]]).

## 5. Misturar debugging com refatoração

**Sintoma**: durante a investigação, o Code node ou componente é reescrito "já que estou aqui
mesmo", junto com a correção do bug.

**Por que é problema**: torna impossível isolar se uma regressão nova veio da correção do bug ou
da reorganização — mistura dois tipos de risco que deveriam ser avaliados separadamente (mesmo
anti-padrão 1 de [[../refactoring/anti-patterns.md]], aplicado ao contexto de debugging).

**Correção**: aplicar só a correção mínima; se a reorganização for genuinamente necessária, ela
vira uma tarefa `refactoring` separada, depois, com sua própria baseline.

## 6. Confiar em leitura de código como evidência

**Sintoma**: a conclusão da investigação é "eu li o código/canvas e o problema deve ser aqui",
sem nunca ter capturado uma execução real ou log correspondente.

**Por que é problema**: leitura estática não captura o estado real de dado em runtime (valor
específico que chegou, ordem de execução real, race condition) — é a causa mais comum de
diagnóstico errado.

**Correção**: sempre exigir uma peça de evidência de execução real antes de considerar uma
hipótese confirmada.

## 7. Fechar sem checar regressão adjacente

**Sintoma**: o cenário original reportado passa a funcionar, e a investigação é encerrada sem
checar se outros caminhos que passam pelo mesmo nó/função/componente continuam corretos.

**Por que é problema**: uma correção pontual pode resolver o caso reportado e quebrar um caso
vizinho que ninguém testou — comum quando a correção adiciona uma condição que só cobre o
cenário exato investigado.

**Correção**: sempre reexecutar pelo menos um cenário adjacente conhecido, além do original.

## 8. Instrumentação de debug esquecida em produção

**Sintoma**: `console.log`, nó de debug temporário, ou logging verboso adicionado durante a
investigação permanece após a correção ser aplicada.

**Por que é problema**: viola o padrão de logging estruturado (`pino`, nunca `console.log`) de
`context/stack.md`, e pode vazar dado sensível (payload de webhook, resposta de Agent) em log de
produção sem intenção.

**Correção**: checklist final da investigação inclui remover toda instrumentação temporária antes
de reportar como resolvido.

## 9. Escalar direto para hipóteses complexas

**Sintoma**: a primeira hipótese testada já é "condição de corrida" ou "cache desatualizado" sem
descartar antes causas simples (dado ausente, nome de campo errado, credencial trocada).

**Por que é problema**: hipóteses complexas são mais caras de testar e mais fáceis de confirmar
por engano (viés de confirmação); a maioria dos bugs neste projeto, em ambos os stacks, tem causa
simples.

**Correção**: sempre começar pela hipótese mais simples e barata de testar, escalando só quando
ela for refutada com evidência.

## 10. Ignorar a diferença entre camada N8N e camada `jarvis-os/`

**Sintoma**: um sintoma visível no dashboard é "corrigido" ajustando algo no backend/frontend
quando a causa real está no workflow N8N que alimenta aquele dado (ou vice-versa).

**Por que é problema**: cria uma correção que compensa o sintoma na camada errada, deixando a
causa real intacta — na próxima mudança em qualquer das duas camadas, o sintoma original pode
reaparecer de forma diferente e mais confusa de rastrear.

**Correção**: sempre rastrear a cadeia completa (N8N → webhook → backend → frontend) até
localizar em qual camada o dado diverge pela primeira vez, e corrigir ali.

## 11. Não verificar se o problema já é conhecido em `context/decisions.md`

**Sintoma**: tempo gasto reinvestigando uma causa que já foi documentada anteriormente (ex: por
que um campo tem um nome específico, por que um `if` aparentemente redundante existe).

**Por que é problema**: desperdiça esforço e corre o risco de "corrigir" algo que era, na
verdade, intencional e documentado.

**Correção**: checar `context/decisions.md` antes de investigar a fundo um comportamento que
parece estranho à primeira vista.
