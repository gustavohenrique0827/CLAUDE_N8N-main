# Best Practices — Frontend

## 1. Um dono único por pedaço de estado

**Porquê funciona**: elimina uma classe inteira de bug de dessincronia — se só existe um lugar de
verdade, não há como dois componentes discordarem sobre o mesmo dado.

**Quando flexibilizar**: estado efêmero e puramente visual de um único componente (ex: "está com
hover") não precisa de store — local (`useState`) é apropriado e mais simples.

## 2. `DataState<T>` desde o primeiro commit do componente, não como retrofit

**Porquê funciona**: retrofitar honestidade de estado em um componente que já assume dado sempre
disponível costuma exigir reescrever a lógica de renderização inteira — desenhar com os 4 estados
desde o início é mais barato que corrigir depois.

**Quando flexibilizar**: dado puramente local e determinístico (ex: um contador de caracteres do
próprio input) não precisa de `DataState<T>` — é dado que nunca "falha ao buscar".

## 3. Árvore de componente por domínio de dado, não por proximidade visual

**Porquê funciona**: dois elementos que ficam lado a lado na tela podem pertencer a domínios de
dado completamente diferentes — agrupar por domínio facilita testar, mover e evoluir cada parte
independentemente.

**Quando flexibilizar**: quando o agrupamento visual e o de domínio coincidem genuinamente (ex: um
card que sempre mostra métricas do mesmo domínio), um componente único é simplicidade real, não
atalho.

## 4. Props primitivas para componentes caros de renderizar

**Porquê funciona**: passar valores primitivos específicos (não um objeto amplo) para um
componente como a esfera 3D garante que ele só re-renderiza quando esses valores mudam de fato —
essencial quando o componente usa WebGL/R3F e o custo de re-render é alto.

**Quando flexibilizar**: para componentes baratos de renderizar (um texto simples), a diferença de
performance é irrelevante — não vale a rigidez extra de decompor props sem necessidade.

## 5. Fallback manual sempre visível para capacidade de navegador inconsistente

**Porquê funciona**: STT e wake-word têm suporte real desigual entre navegadores (ver
[[../../context/stack]]) — tratar voz como aprimoramento opcional, nunca como único caminho, evita
que parte dos usuários fique bloqueada.

**Quando flexibilizar**: nunca, neste projeto — é regra do design system, não preferência de
estilo.

## 6. Importar tipo de `packages/shared`, nunca duplicar localmente

**Porquê funciona**: garante que o `tsc` acuse imediatamente quando o contrato muda, em vez de o
frontend compilar silenciosamente contra uma cópia desatualizada.

**Quando flexibilizar**: nunca para tipo de contrato entre backend e frontend — é o propósito
exato de `packages/shared` existir.

## 7. Construir sob medida (Tailwind + Framer Motion + R3F) em vez de UI kit genérico

**Porquê funciona**: a identidade visual do projeto ("painel de comando de IA") depende de controle
fino sobre estética que kits genéricos (Material UI, Ant Design) não oferecem sem sobrescrever a
maior parte do estilo padrão — mais trabalho no fim do que construir direto.

**Quando flexibilizar**: nunca, dentro deste projeto — é decisão de design system explícita (ver
[[../../context/design-system]]).

## 8. Validar performance estrutural antes de otimizar hook

**Porquê funciona**: um componente pai grande demais re-renderizando toda a árvore é um problema
de estrutura — nenhuma quantidade de `useMemo` no filho resolve a causa raiz. Profilar primeiro
evita otimizar o sintoma errado.

**Quando flexibilizar**: quando o profiling já confirma que a estrutura está correta e o custo real
está dentro de um componente específico — nesse ponto a otimização é mesmo de hook, e o caso passa
para [[../react/SKILL]].

## 9. Rotas e telas só para escopo confirmado

**Porquê funciona**: specs grandes do usuário descrevem visão, não pedido de construção imediata —
estruturar componentes antecipadamente para um módulo não confirmado arrisca trabalho descartado
(ver [[../../context/project]]).

**Quando flexibilizar**: quando o próprio usuário já confirmou explicitamente que aquele módulo
específico deve ser construído agora.

## 10. Elemento semântico nativo antes de `div` genérica com ARIA

**Porquê funciona**: um `<button>` já é focável, anunciável e operável por teclado sem esforço
extra — recriar esse comportamento com `<div role="button">` exige replicar manualmente
comportamento que o navegador já dá de graça, e é fácil esquecer um caso (Enter vs. Space, foco
visível).

**Quando flexibilizar**: quando nenhum elemento nativo cobre o padrão de interação necessário (ex:
um controle 3D customizado) — nesse caso, ARIA explícito e testado é a alternativa correta, não a
omissão.
