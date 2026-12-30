# Anti-padrões — Performance

Cada entrada: nome, sintoma que denuncia, por que é um problema, e a correção.

## 1. Otimização por intuição ("acho que é isso")

**Sintoma**: uma mudança de código é feita para "melhorar performance" sem nenhum número antes
ou depois, geralmente acompanhada de "isso deve ajudar".

**Por que é problema**: sem baseline, é impossível saber se a mudança ajudou, não teve efeito,
ou piorou — e frequentemente o gargalo real estava em outro lugar completamente.

**Correção**: sempre medir antes com a ferramenta correta (ver [[resources]]), formular uma
hipótese específica, aplicar, medir de novo com o mesmo método.

## 2. Otimizar o código mais fácil de entender, não o gargalo real

**Sintoma**: tempo é gasto reescrevendo um nó Code "confuso" que representa 2% do tempo total de
execução do workflow, enquanto a chamada ao LLM (80% do tempo) é ignorada.

**Por que é problema**: sensação de progresso sem impacto real — a Lei de Amdahl garante que
otimizar um trecho pequeno do tempo total tem teto baixo de ganho possível.

**Correção**: sempre priorizar pelo profiling — o segmento que consome a maior fatia do tempo
total é o primeiro candidato, independentemente de qual é mais fácil de mexer.

## 3. Cache sem estratégia de invalidação

**Sintoma**: um resultado (ex: resposta de um `supabaseTool` ou de uma chamada a um diretor) é
guardado em memória/variável para "evitar recomputar", sem nenhuma regra de quando esse valor
deixa de ser válido.

**Por que é problema**: dado de negócio real (financeiro, projetos, leads) fica obsoleto e é
servido como se fosse atual — no contexto deste projeto isso é particularmente grave porque
contraria diretamente o princípio `DataState<T>` do `jarvis-os/` (nunca exibir número fabricado
ou obsoleto disfarçado de atual — ver [[../../context/architecture]], D8 em
`context/decisions.md`).

**Correção**: todo cache tem TTL explícito ou gatilho de invalidação claro, documentado junto ao
código que o implementa. Se não há uma resposta clara para "quando esse cache expira", não
implementar cache.

## 4. Processar item a item em nós N8N quando a operação é vetorizável

**Sintoma**: nó Code em "Run Once for Each Item" fazendo transformação pura sem dependência
entre itens.

**Por que é problema**: overhead de inicialização por item se multiplica sem necessidade —
ver exemplo 5 em [[examples]].

**Correção**: usar "Run Once for All Items" com um loop interno, preservando `pairedItem`
corretamente (consultar `n8n-code-javascript`).

## 5. Ignorar custo de token de LLM como dimensão de performance

**Sintoma**: prompts de agentes crescem ao longo do tempo (mais contexto, mais exemplos, mais
instruções) sem nunca serem revisados para poda.

**Por que é problema**: cada token adicional é pago em toda chamada — tempo de resposta e custo
monetário crescem proporcionalmente ao tamanho do prompt, não à complexidade da pergunta do
usuário.

**Correção**: revisar periodicamente o tamanho de system prompts de agentes; mover conhecimento
estático para ferramentas consultadas sob demanda (RAG, tool-calling) em vez de embutir tudo no
prompt.

## 6. Paralelismo sem entender contenção downstream

**Sintoma**: várias chamadas a `supabaseTool`/OpenAI disparadas "em paralelo" para "ser mais
rápido", sem considerar rate limit da API ou pool de conexões do banco.

**Por que é problema**: paralelismo mal desenhado pode gerar erros 429 (rate limit) ou esgotar
conexões, transformando um ganho teórico de latência em falhas reais — pior que a versão
sequencial.

**Correção**: verificar limites de rate/conexão antes de paralelizar; usar batching com
`batchSize` controlado em vez de paralelismo irrestrito (ver `n8n-workflow-patterns`).

## 7. Medir em ambiente não representativo

**Sintoma**: medir o tempo de um workflow com `execute_workflow` manual, uma única vez, no
horário de menor uso, e generalizar o número para "produção".

**Por que é problema**: latência de LLM e de rede variam; uma medição única não representa o
comportamento típico nem o pior caso.

**Correção**: medir múltiplas execuções (mínimo 3-5) e reportar mediana ou faixa, não um único
número isolado.

## 8. Adicionar índice sem medir o ganho real

**Sintoma**: criar índice em uma coluna do Axis "porque parece que ajuda", sem rodar `EXPLAIN
ANALYZE` antes e depois.

**Por que é problema**: índices têm custo de escrita e espaço; um índice que não é usado pelo
planner (por seletividade baixa, por exemplo) é custo puro sem benefício.

**Correção**: sempre validar com `EXPLAIN ANALYZE` que o índice é de fato utilizado e reduz
custo de leitura antes de considerar a mudança concluída.

## 9. Bloquear o carregamento principal por um efeito visual secundário

**Sintoma**: a cena 3D R3F ou qualquer asset pesado carrega de forma síncrona e bloqueia a
interface funcional (chat) do `jarvis-os/`.

**Por que é problema**: a função core do produto (conversar com o JARVIS) fica refém de um
efeito visual — prejudica LCP/INP sem necessidade.

**Correção**: `React.lazy`/`Suspense`, carregamento assíncrono de assets pesados, fallback leve.

## 10. Logging verboso em produção como custo de performance esquecido

**Sintoma**: `pino` configurado em nível `debug` ou `info` logando payloads completos em
produção.

**Por que é problema**: I/O de log tem custo real por requisição, some com throughput sob carga,
e pode vazar dado sensível (contraria [[../../context/coding-standards]]).

**Correção**: nível de log apropriado por ambiente, payloads completos só em `debug`
(desligado em produção), metadados (tamanho, latência, status) em `info`.

## 11. Reportar "mais rápido" sem contexto de variação

**Sintoma**: "reduzi de 5s para 3s" reportado como conclusão definitiva após uma única execução
de cada lado.

**Por que é problema**: variação natural de latência de rede/LLM pode explicar sozinha uma
diferença de 2s sem que a mudança tenha efeito real.

**Correção**: múltiplas medições, reportar faixa ou mediana, e se possível o desvio.

## 12. Otimização prematura em código sem uso real

**Sintoma**: adicionar cache, memoização ou paralelismo em uma feature recém-criada, ainda sem
volume de uso real (lembrando que este projeto tem um único usuário — Gustavo).

**Por que é problema**: complexidade adicionada sem problema real a resolver — viola
"simplicidade antes de generalização" (ver [[../../context/coding-standards]]).

**Correção**: só otimizar quando há medição real de que o custo atual é um problema; até lá,
manter simples.
