# Best Practices — React

## 1. Calcular no render antes de guardar em estado

**Porquê funciona**: qualquer valor derivável de props/estado existente, calculado diretamente no
corpo do componente, nunca fica dessincronizado e não custa um re-render extra de efeito.

**Quando flexibilizar**: quando o cálculo é comprovadamente caro (medido) e o componente
re-renderiza com frequência por outros motivos — nesse caso, `useMemo` em torno do cálculo, ainda
sem introduzir `useState`/`useEffect`.

## 2. `useEffect` só para sincronização com sistema externo real

**Porquê funciona**: mantém o modelo mental do componente simples — o corpo do componente descreve
"como renderizar dado atual", o efeito descreve "como manter sincronizado com o mundo fora do
React" (socket, DOM, timer). Misturar os dois papéis é a origem mais comum de bug sutil de efeito.

**Quando flexibilizar**: nunca para o papel do efeito em si — mas o limiar do que conta como
"sistema externo" pode incluir bibliotecas de terceiros que não seguem o modelo React (ex: uma
integração de mapa ou 3D imperativa).

## 3. Medir com Profiler antes de memoizar

**Porquė funciona**: memoização tem custo (guardar valor anterior, comparar dependências) — sem
medição, é impossível saber se o custo evitado supera o custo introduzido. Medir primeiro evita
otimizar o componente errado.

**Quando flexibilizar**: para uma função passada como prop para um componente já envolvido em
`React.memo`, `useCallback` é necessário por construção (para a comparação do memo funcionar) —
aqui a memoização é estrutural, não especulativa.

## 4. zustand para estado de alta frequência/muitos consumidores distantes

**Porquê funciona**: seletores granulares evitam que todo consumidor re-renderize a cada mudança —
essencial para estado como volume de áudio ou status de conexão, lido por componentes em partes
diferentes da árvore.

**Quando flexibilizar**: para valor estável e de baixa frequência de mudança lido amplamente (tema,
sessão), Context é mais simples e não exige a dependência extra de uma lib de estado.

## 5. Extrair hook customizado na segunda repetição, não na primeira

**Porquê funciona**: extrair cedo demais (na primeira ocorrência) pode gerar uma abstração errada,
moldada por um único caso de uso; esperar a segunda repetição real revela o contrato correto do
hook.

**Quando flexibilizar**: quando a lógica é comprovadamente genérica desde o início (ex: um wrapper
fino sobre uma API de navegador bem conhecida) — extrair direto é razoável.

## 6. Nomear hook customizado pelo que ele expõe, não pelo que faz por dentro

**Porquê funciona**: `useDashboardData` comunica o contrato (retorna dado de dashboard) sem exigir
que o consumidor saiba se por dentro é socket ou fetch — troca de transporte não quebra o nome nem
o uso.

**Quando flexibilizar**: nunca — é convenção de legibilidade sem custo de flexibilizar.

## 7. Sempre retornar cleanup de efeito que assina algo externo

**Porquê funciona**: React chama a função de cleanup antes de reexecutar o efeito e ao desmontar o
componente — sem ela, listeners/assinaturas se acumulam silenciosamente.

**Quando flexibilizar**: nunca, para qualquer `addEventListener`, `socket.on`, `setInterval` ou
subscription equivalente.

## 8. Nunca silenciar `exhaustive-deps` sem comentário

**Porquê funciona**: a regra existe para pegar bugs reais de efeito que não reage a uma mudança
relevante — silenciar sem entender o motivo esconde esse bug em vez de resolvê-lo.

**Quando flexibilizar**: quando o valor é comprovadamente estável durante a vida do componente
(ex: uma função vinda de um módulo, não recriada a cada render) — documentar isso no comentário ao
lado do disable.

## 9. Testar o que o usuário vê, não o estado interno

**Porquê funciona**: testes acoplados a implementação quebram a cada refatoração legítima; testes
de comportamento observável (React Testing Library, queries por papel/texto) sobrevivem a mudanças
internas e continuam validando o que importa — a experiência real.

**Quando flexibilizar**: para um hook customizado isolado sem UI, testar o retorno do hook
diretamente (`renderHook`) é apropriado — não há "o que o usuário vê" nesse nível.

## 10. Stores `zustand` pequenos e focados por domínio

**Porquê funciona**: facilita rastrear origem de mudança e evita que um componente dependa
acidentalmente de um campo de domínio não relacionado só por estar no mesmo store — convenção já
adotada pelo projeto (ver [[../../context/stack]]).

**Quando flexibilizar**: quando dois domínios têm de fato uma relação forte e sempre mudam juntos
(raro) — nesse caso um store combinado pode ser mais simples que sincronizar dois stores
separados.

## 11. Preferir `key` para reset de estado a sincronizar via efeito

**Porquê funciona**: quando um componente deveria "reiniciar" ao mudar de identidade (ex: trocar de
conversa no chat), mudar a `key` força remontagem limpa — mais simples e menos propenso a bug que
um `useEffect` tentando resetar manualmente cada pedaço de estado.

**Quando flexibilizar**: quando só uma parte pequena do estado precisa resetar, não o componente
inteiro — nesse caso, resetar o campo específico no event handler que causa a mudança de contexto é
mais direcionado que remontar tudo.
