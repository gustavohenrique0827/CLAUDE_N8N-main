# Boas práticas — Performance

Práticas consagradas do domínio, com a justificativa de por que valem a pena neste projeto.

## 1. Sempre medir com a mesma metodologia antes e depois

**Justificativa**: comparação só é válida se o método de medição é idêntico dos dois lados
(mesma ferramenta, mesmas condições de rede, mesmo volume de dado). Trocar de método no meio
invalida a comparação.

## 2. Definir budgets de performance antes de construir, não depois de perceber lentidão

**Justificativa**: um budget conhecido de antemão (ex: "resposta do JARVIS CORE < 5s até o
primeiro token") vira critério de design desde o início — evita decisões que criam dívida de
performance difícil de reverter depois. Ver [[quality]] para os budgets definidos deste
projeto.

## 3. Seguir o padrão já estabelecido de `getAll`/`limit`/`orderBy` em nós de dado

**Justificativa**: os 8 nós `supabaseTool` existentes já resolveram o trade-off certo entre
contexto suficiente para o agente e payload controlado — replicar esse padrão em qualquer nó de
dado novo evita reabrir uma decisão já validada (ver [[../../context/architecture]]).

## 4. Tratar latência de LLM como o maior custo por padrão

**Justificativa**: em um sistema onde cada resposta de agente passa por pelo menos uma chamada
a modelo (frequentemente várias, em fan-out), a chamada ao LLM tipicamente domina o tempo total
— otimizações de infraestrutura em volta dela têm teto de ganho baixo até que o padrão de uso do
modelo (tamanho de prompt, número de chamadas) seja revisado primeiro.

## 5. Preferir "Run Once for All Items" em nós Code sem dependência entre itens

**Justificativa**: reduz overhead de inicialização por item; ver exemplo 5 em [[examples]] e
consultar `n8n-code-javascript` para o padrão correto.

## 6. Lazy-load de assets pesados que não bloqueiam a função core do produto

**Justificativa**: a esfera 3D é importante para a experiência do JARVIS, mas a função core é o
chat — separar o carregamento das duas evita que uma trave a outra. Aplica-se a qualquer asset
visual pesado futuro (novas cenas, texturas, modelos 3D).

## 7. Validar índices com `EXPLAIN ANALYZE`, nunca por suposição

**Justificativa**: o planner do Postgres/Supabase pode ignorar um índice por seletividade baixa
ou estatísticas desatualizadas — só a validação real confirma o ganho.

## 8. Registrar toda decisão de performance com trade-off arquitetural em `context/decisions.md`

**Justificativa**: decisões como "processar fan-out em paralelo" ou "adicionar cache com TTL X"
afetam como o sistema deve ser entendido no futuro — documentar evita reabrir a mesma discussão
(ver `.claude/CLAUDE.md`, "Como documentar").

## 9. Logging estruturado com nível apropriado por ambiente

**Justificativa**: `pino`/`pino-http` já é a escolha do stack — usar níveis (`debug`/`info`/
`warn`/`error`) corretamente é performance (menos I/O em produção) e segurança (menos superfície
de vazamento) ao mesmo tempo.

## 10. Isolar o segmento de tempo de espera de rede/LLM do tempo de processamento próprio

**Justificativa**: sem essa separação, é impossível saber se uma otimização de código teve
qualquer chance de mover o número total — se 90% do tempo é espera de API externa, otimizar
código local tem teto de 10% de ganho possível.

## 11. Preferir a menor mudança que resolve a causa raiz identificada

**Justificativa**: mudanças amplas ("vamos reescrever esse workflow inteiro") introduzem risco
de regressão funcional desproporcional ao ganho de performance na maioria dos casos — mudanças
cirúrgicas são mais fáceis de validar e reverter.

## 12. Tratar budget de performance como parte do contrato de uma feature, não um extra

**Justificativa**: uma feature que "funciona mas é lenta o suficiente para incomodar" não está
de fato pronta — especialmente em um sistema de uso diário como o JARVIS, onde a percepção de
lentidão acumulada degrada a confiança no produto mais do que um bug ocasional.
