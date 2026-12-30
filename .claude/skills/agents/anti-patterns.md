# Anti-padrões — Agents

Cada item: nome, sintoma, problema, correção. Ver [[SKILL.md]] para o resumo e
[[best-practices.md]] para o contraponto positivo.

## 1. Tool bloat — ferramenta sem capacidade distintiva

**Sintoma**: um agente ganha uma ferramenta nova (HTTP genérico, consulta externa) para uma tarefa
que o modelo já resolveria sozinho com o prompt e contexto disponíveis.

**Problema**: adiciona latência, ponto de falha externo e superfície de manutenção sem ganho real
— viola o teste de capacidade distintiva (D7) a nível de ferramenta individual, não só de agente
inteiro.

**Correção**: antes de criar qualquer ferramenta, perguntar "o modelo já resolveria isso sozinho?"
— se sim, ajustar prompt em vez de adicionar ferramenta (ver exemplo 2 em [[examples.md]]).

## 2. Construir RAG sobre corpus vazio

**Sintoma**: pipeline de chunking/embedding/busca semântica desenhado ou implementado para o
Knowledge Engine (ou qualquer outro módulo) antes de existir documento real indexável.

**Problema**: RAG sem corpus real produz respostas vazias ou, pior, uma falsa sensação de
capacidade funcional — o oposto do princípio de honestidade de estado (D8) aplicado a agentes.

**Correção**: sempre verificar existência de corpus real antes de recomendar construção; se não
existir, comunicar a limitação explicitamente (ver exemplo 3 em [[examples.md]]).

## 3. Confundir MCP com tool-calling interno do Agent

**Sintoma**: proposta de conectar uma ferramenta `n8n-mcp__*` diretamente a um nó AI Agent dentro
de um workflow do G-TECH AI OS.

**Problema**: mistura duas camadas completamente diferentes — MCP é o protocolo que Claude usa
para *operar* a instância N8N; ferramentas de Agent são o que um workflow *já implantado* usa
durante sua própria execução. A confusão gera design tecnicamente inviável.

**Correção**: sempre esclarecer qual das duas camadas o pedido realmente precisa antes de desenhar
(ver exemplo 5 em [[examples.md]]).

## 4. Filtro de segurança controlável pelo modelo

**Sintoma**: uma ferramenta desenhada permite que o parâmetro de `tenant_id` (ou qualquer outro
limite de segurança/isolamento) seja preenchido via `$fromAI` ou qualquer valor que o modelo
decide.

**Problema**: um limite de segurança que depende do modelo "decidir" respeitá-lo não é um limite
de segurança real (D4) — é uma sugestão que pode ser contornada por prompt injection ou erro de
raciocínio do modelo.

**Correção**: todo filtro de tenant/segurança é decidido como hardcoded no nó desde a fase de
design, nunca configurável pelo modelo.

## 5. Construir especialista nomeado sem capacidade real

**Sintoma**: um agente novo é construído só porque está nomeado explicitamente no spec do
usuário (ex: "Robô Pesquisa de Licitações"), sem ferramenta ou dado real por trás.

**Problema**: viola D7 diretamente — mais de 100 especialistas assim já foram deliberadamente não
construídos por esse motivo; replicar o padrão aumenta superfície de manutenção sem benefício.

**Correção**: aplicar o teste de capacidade distintiva antes de aceitar construir qualquer
especialista nomeado em um spec (ver exemplo 6 em [[examples.md]]).

## 6. Pular a hierarquia obrigatória

**Sintoma**: um agente novo é wired direto no JARVIS CORE ou direto em um Diretor quando, pela
natureza da tarefa, deveria passar por uma Gerência intermediária (ou vice-versa).

**Problema**: quebra a estrutura de hierarquia real (Diretoria Executiva vs. Gerências) descrita
em [[../../context/architecture.md]], dificultando entender a organização do sistema e replicar o
padrão para o V3.

**Correção**: sempre confirmar a posição hierárquica correta antes de conectar um agente novo,
usando a lista completa de IDs/hierarquia como referência.

## 7. Misturar dado de cliente com dado interno

**Sintoma**: um agente novo recebe acesso a uma tabela ou projeto Supabase de cliente
(Target-Agrotech-CRM) para responder sobre operação interna da G-TECH, ou vice-versa.

**Problema**: viola D3 — isolamento entre dado de cliente e dado interno é uma regra de segurança
grave, confirmada explicitamente por Gustavo antes de qualquer escrita.

**Correção**: toda ferramenta de dado é verificada contra qual projeto/credencial ela aponta antes
de conectar a um agente — "Supabase account 2" (Axis) nunca confundida com "Supabase account"
(outro projeto).

## 8. Memória de longo prazo implementada sem confirmação de conta

**Sintoma**: uma tabela de memória persistente (pgvector, categorias de memória) é criada em
algum projeto Supabase disponível na conta, para "resolver" a falta de memória de longo prazo.

**Problema**: o bloqueio real do JARVIS Memory System não é técnico, é de decisão — qual dos 4
projetos Supabase usar sem misturar dado de cliente com dado interno (ver
[[../../context/roadmap.md]]). Criar a tabela sem essa confirmação arrisca exatamente esse erro.

**Correção**: qualquer implementação de memória de longo prazo espera confirmação explícita de
conta/projeto antes de criar qualquer tabela.

## 9. Prompt inchado para compensar ferramenta/dado ausente

**Sintoma**: o system prompt de um agente é expandido com instruções elaboradas tentando fazer o
modelo "parecer" ter acesso a um dado ou capacidade que na verdade não tem.

**Problema**: aumenta o risco de alucinação convincente em vez de reduzir — o modelo, instruído a
"parecer" capaz, tende a inventar detalhes plausíveis quando não tem o dado real.

**Correção**: se a capacidade não existe, o prompt correto instrui o agente a declarar isso
honestamente, nunca a compensar com verbosidade ou floreio.

## 10. Construir peças do V3 antes de confirmar escopo

**Sintoma**: um componente do JARVIS OS V3 (event bus Redis, memória por agente, estrutura de
departamento completo) é implementado isoladamente porque "estava no spec".

**Problema**: contradiz D6 (pilotar CMO primeiro, ponta a ponta) e D9 (confirmar escopo antes de
construir módulo do roadmap) — peças soltas do V3 sem o design completo do event bus criam
integração incompleta e retrabalho.

**Correção**: qualquer trabalho no V3 confirma primeiro se o piloto CMO e o design do event bus já
foram aprovados para aquela peça específica.

## 11. Ignorar `n8n-agents` na hora de implementar

**Sintoma**: depois de decidir o design (esta skill), a implementação técnica do nó AI Agent é
feita sem consultar a skill global `n8n-agents`, resultando em configuração incorreta de slot ou
memória.

**Problema**: `agents` decide o quê; `n8n-agents` é a autoridade em como configurar — pular essa
segunda etapa reintroduz exatamente os erros de sintaxe/parâmetro que a skill global existe para
prevenir.

**Correção**: toda decisão de design desta skill é entregue explicitamente para `n8n-agents`
assumir a configuração técnica, nunca implementada "de memória".

## 12. Superengenharia de hierarquia para escala hipotética

**Sintoma**: um agente simples de hoje recebe uma estrutura de sub-agentes e memória complexa
"pensando no V3", sem necessidade real atual.

**Problema**: viola KISS e a regra de simplicidade de `context/coding-standards.md` — abstração
antecipada para um caso hipotético que ainda depende de decisões não tomadas (event bus, memória
por agente).

**Correção**: desenhar para a necessidade real de hoje; a pergunta "isso ainda faz sentido em
escala?" (ver [[../../context/vision.md]]) é um filtro de sanidade, não licença para construir a
estrutura do V3 antecipadamente.
