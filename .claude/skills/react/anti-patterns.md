# Anti-padrões — React

## 1. `useEffect` para derivar estado calculável no render

**Sintoma**: `useState` + `useEffect` que recalcula um valor toda vez que uma prop/estado dependente
muda, quando o valor poderia ser uma expressão direta no corpo do componente.

**Problema**: introduz um re-render extra (o efeito roda depois do commit), uma fonte de verdade
duplicada, e um array de dependências a mais para manter correto.

**Correção**: calcular o valor diretamente no render; usar `useMemo` apenas se a computação for
comprovadamente cara (medida via Profiler).

## 2. Cadeia de efeitos reagindo uns aos outros

**Sintoma**: `useEffect` A muda um estado que dispara `useEffect` B, que muda outro estado que
dispara `useEffect` C.

**Problema**: o fluxo de dados fica implícito e difícil de rastrear — depurar exige seguir uma
cadeia de efeitos em vez de ler uma sequência lógica única; também multiplica re-renders.

**Correção**: consolidar em um único efeito quando a lógica pertence junto, ou mover parte do
fluxo para o event handler que originou a primeira mudança.

## 3. Memoização especulativa sem medição

**Sintoma**: `useMemo`/`useCallback`/`React.memo` aplicados por hábito em componentes que nunca
apareceram como custosos no Profiler.

**Problema**: memoização tem custo próprio (armazenar e comparar dependências) — aplicada sem
necessidade, adiciona complexidade de leitura sem ganho de performance real, e pode até piorar em
casos onde a comparação é mais cara que o re-render evitado.

**Correção**: medir primeiro com o Profiler; memoizar só o que a medição confirma como custoso, com
o motivo documentado.

## 4. Context para estado de alta frequência

**Sintoma**: usar `createContext`/`useContext` para um valor que muda muitas vezes por segundo
(volume de áudio, posição, progresso de animação).

**Problema**: Context não tem seleção parcial nativa — todo componente que consome o Context
(mesmo que só use um campo) re-renderiza a cada mudança, incluindo componentes caros como a esfera
3D.

**Correção**: usar zustand com seletor granular para qualquer estado de alta frequência —
componentes só re-renderizam quando o slice específico que leem muda.

## 5. Hook customizado duplicado

**Sintoma**: a mesma lógica de assinatura de socket/efeito aparece copiada em 2+ componentes com
pequenas variações.

**Problema**: uma correção de bug (ex: cleanup incorreto) precisa ser replicada manualmente em
todos os lugares — fácil esquecer uma cópia.

**Correção**: extrair para um hook customizado nomeado pelo que expõe, usado por todos os
componentes que precisam da mesma sincronização.

## 6. Dependência de efeito silenciada sem justificativa

**Sintoma**: `// eslint-disable-next-line react-hooks/exhaustive-deps` sem comentário explicando
por que a omissão é segura.

**Problema**: esconde um bug latente real na maioria dos casos — o efeito não reage a uma mudança
que deveria, e a próxima pessoa não tem como saber se foi intencional ou esquecimento.

**Correção**: incluir a dependência real sempre que possível; quando a omissão for de fato segura
(valor comprovadamente constante), documentar o porquê explicitamente.

## 7. Teste acoplado a detalhe de implementação

**Sintoma**: teste que verifica nome de variável de estado interna, número de vezes que um efeito
rodou, ou estrutura interna do componente.

**Problema**: quebra a cada refatoração interna que não muda o comportamento real — o teste passa
a ser um obstáculo à melhoria de código em vez de uma rede de segurança.

**Correção**: testar comportamento observável pelo usuário (o que aparece na tela, o que um clique
produz), usando queries por papel/texto (React Testing Library), não acesso a estado interno.

## 8. `useState` inicializado com valor de prop sem sincronização deliberada

**Sintoma**: `const [value, setValue] = useState(props.initialValue)`, esperando que `value`
acompanhe `props.initialValue` quando ela mudar — mas `useState` só usa o valor inicial na
primeira renderização.

**Problema**: se a prop mudar depois, `value` fica "preso" no valor antigo, causando bug sutil de
dessincronia entre pai e filho.

**Correção**: se o componente deveria de fato acompanhar a prop, calcular direto da prop (sem
estado próprio) ou usar a técnica de "key reset" (mudar a `key` do componente para forçar
remontagem quando a identidade do dado muda) — nunca depender de sincronização implícita via efeito
sem necessidade real.

## 9. Store `zustand` monolítico

**Sintoma**: um único store cobrindo chat, dashboard e voz, todos misturados.

**Problema**: qualquer componente pode escrever em qualquer parte do store, dificultando rastrear
origem de mudança quando a base crescer; também aumenta a chance de re-render desnecessário se
seletores não forem granulares.

**Correção**: stores pequenos e focados por domínio, como já é a convenção do projeto (ver
[[../../context/stack]]).

## 10. `useEffect` sem cleanup em assinatura

**Sintoma**: `useEffect(() => { socket.on('event', handler); }, [])` sem retornar a função de
remoção do listener.

**Problema**: ao desmontar o componente (ou remontar via `key`), o listener antigo continua ativo,
causando vazamento de memória e comportamento duplicado (handler chamado duas vezes) em
remontagens.

**Correção**: sempre retornar a função de cleanup (`return () => socket.off('event', handler)`)
para todo efeito que assina algo externo.
