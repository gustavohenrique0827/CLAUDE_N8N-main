# Best Practices — Debugging

Práticas consagradas, cada uma com a justificativa aplicada a este projeto. Ver
[[anti-patterns.md]] para o contraponto negativo e [[examples.md]] para casos completos.

## 1. Reproduzir antes de teorizar

Nunca formular hipótese de causa sem antes reproduzir o sintoma de forma controlada.
**Justificativa**: sem reprodução, cada "correção" é uma aposta não verificável — em um projeto
sem suite de testes automatizada, a reprodução manual é a única forma real de saber se algo foi
resolvido.

## 2. Checar se é limitação honesta antes de investigar como bug

Antes de tratar uma resposta vaga/genérica de agente como defeito, verificar
[[../../context/roadmap.md]] e a "Decisão deliberada de escopo" em
[[../../context/architecture.md]]. **Justificativa**: boa parte do que parece "bug" na camada de
Inteligência de Dados é, na verdade, o sistema sendo honesto sobre dado ainda não conectado (D8) —
tratar isso como bug leva a "correções" que fabricam dado, o erro mais grave possível aqui.

## 3. Coletar evidência de execução real sempre

N8N: `get_execution` nó a nó. TS: log estruturado (`pino`) ou stack trace completo.
**Justificativa**: leitura estática de código/canvas não revela o estado real em runtime — é
sistematicamente a fonte mais comum de diagnóstico errado.

## 4. Uma hipótese, uma variável, por vez

Cada teste de hipótese muda exatamente uma coisa. **Justificativa**: é a única forma de atribuir
causalidade com confiança — mudar duas coisas e observar melhora não diz qual delas (ou se ambas)
foi responsável.

## 5. Simples antes de complexo

Testar primeiro dado ausente, nome de campo errado, credencial trocada — só depois escalar para
condição de corrida, cache, ordem de execução. **Justificativa**: a maioria dos bugs reais neste
projeto tem causa simples; hipóteses complexas são mais caras de testar e mais fáceis de
"confirmar" por viés de confirmação.

## 6. Isolar na menor unidade possível

A causa raiz deve ser atribuível a um nó específico, uma função específica — nunca "algo no
workflow" ou "algo no arquivo". **Justificativa**: uma causa isolada na unidade certa produz uma
correção pontual e verificável; uma causa vaga produz uma correção também vaga, difícil de
validar.

## 7. Distinguir sintoma de causa

Um valor `undefined` no consumidor é onde o sintoma aparece; o nome de campo divergente no
produtor é a causa. **Justificativa**: corrigir onde o sintoma aparece (com default, `?.`, etc.)
sem corrigir a origem deixa a causa real ativa, pronta para reaparecer de outra forma.

## 8. Correção mínima, sempre separada de refatoração

Aplicar só a mudança que resolve a causa raiz identificada; qualquer reorganização adicional vira
tarefa `refactoring` separada. **Justificativa**: mistura de tipos de risco (correção de bug +
reorganização estrutural) torna impossível isolar o que causou uma regressão nova, se houver uma.

## 9. Verificar regressão em cenários adjacentes

Depois de confirmar que o cenário original está resolvido, testar pelo menos um caminho vizinho
que passa pelo mesmo componente. **Justificativa**: correções pontuais frequentemente resolvem o
caso relatado e quebram um caso vizinho não testado — comum quando a correção adiciona uma
condição estreita demais.

## 10. Remover instrumentação de debug antes de reportar como resolvido

Todo `console.log`, nó de debug temporário ou log verboso adicionado durante a investigação é
removido ao final. **Justificativa**: consistente com o padrão de logging estruturado
(`pino`, nunca `console.log`) de `context/stack.md`, e evita vazamento acidental de dado sensível
em produção.

## 11. Consultar `context/decisions.md` antes de reinvestigar algo "estranho"

Se um comportamento parece incorreto à primeira vista, checar se já foi documentado como
intencional. **Justificativa**: evita retrabalho e evita "corrigir" algo que existe por uma razão
não óbvia já registrada (ex: um `if` de guarda que trata um edge case real).

## 12. Reportar com evidência, sempre

O relato final inclui sintoma, causa raiz, evidência que a comprova, e a correção aplicada — nunca
apenas "corrigido". **Justificativa**: mesmo princípio de honestidade de estado que rege
`DataState<T>` (D8) — uma afirmação de correção sem evidência é o mesmo tipo de risco que um
número fabricado no dashboard.
