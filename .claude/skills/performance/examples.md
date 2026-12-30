# Exemplos — Performance

Casos comentados, com o porquê da decisão. Números são ilustrativos do tipo de raciocínio
esperado — ao aplicar de verdade, sempre medir no ambiente real antes de reportar.

## 1. Fan-out da Diretoria Executiva — chamadas sequenciais vs. paralelas

**Contexto**: quando Gustavo pede "reúna a diretoria" no `[G-TECH AI OS] JARVIS CORE`, o
orquestrador chama múltiplos workflows de diretor (`toolWorkflow`) para reunir opiniões.

**Ruim**: o Agent do JARVIS CORE, ao receber um pedido de fan-out, é deixado livre para chamar
as ferramentas de diretor uma de cada vez dentro do seu próprio raciocínio ReAct — o que o
LangChain Agent do N8N já faz sequencialmente por padrão. Para 5 diretores, com ~2-3s de latência
de LLM cada um, o tempo total sobe para 10-15s antes da primeira palavra de resposta.

**Por quê é ruim**: o usuário fica olhando para uma resposta "pensando..." por mais de 10
segundos sem necessidade — as chamadas aos diretores são independentes entre si (nenhuma
depende do resultado da outra), então rodar em série é desperdiçar tempo de parede sem ganho
algum.

**Bom**: reestruturar o fan-out para usar um nó `Split In Batches`/execução paralela explícita
no workflow pai antes de agregar as respostas em um nó de composição final, em vez de depender
do loop sequencial implícito do Agent. Medir antes (ex: 13s) e depois (ex: 5s) com
`n8n_executions`, documentar o ganho.

**Cuidado**: paralelismo real no N8N exige desenho explícito de nós — não é automático. Antes de
implementar, validar com a skill `n8n-workflow-patterns` (padrões de fan-out) e `n8n-agents`
(como o Agent chama múltiplas tools) para não quebrar o contrato `pergunta`/`contexto` de cada
sub-workflow.

## 2. Consulta ao Axis sem filtro server-side eficiente

**Ruim**: um nó `supabaseTool` novo criado com `getAll` sem `limit` e sem `orderBy`, deixando o
modelo decidir via `$fromAI` quantos itens buscar.

**Por quê é ruim**: viola dois princípios ao mesmo tempo — segurança (o padrão do projeto exige
filtro de tenant sempre hardcoded, nunca `$fromAI` — ver [[../../context/architecture]], D4 em
`context/decisions.md`) e performance (sem `limit`, uma tabela como `dev_sprint_tasks` pode
crescer e a resposta ao agente vira um payload grande, aumentando tokens de contexto e latência
do LLM proporcionalmente ao tamanho da tabela, não ao que é relevante).

**Bom**: seguir exatamente o padrão já estabelecido nos 8 nós `supabaseTool` existentes —
`getAll`, `limit 20`, `orderBy created_at.desc`, filtro `tenant_id` fixo no nó. Isso já é uma
decisão de performance tomada e documentada, não apenas de segurança — reforça o motivo dela.

## 3. Cena 3D (R3F) do `jarvis-os/` carregando texturas pesadas no mount

**Contexto**: a esfera holográfica usa `three`/`@react-three/fiber`/`drei`/`postprocessing`.

**Ruim**: importar todos os assets (texturas, shaders, geometrias complexas) de forma síncrona
no componente que monta a esfera, bloqueando o LCP da página de chat inteira até o WebGL estar
pronto.

**Por quê é ruim**: LCP (Largest Contentful Paint) é uma métrica de percepção de carregamento —
se a esfera 3D bloqueia o primeiro paint útil, o usuário percebe a aplicação inteira como lenta,
mesmo que o chat (a função principal) já estivesse pronto antes.

**Bom**: `React.lazy`/`Suspense` para o componente 3D, com um fallback leve (CSS) enquanto
carrega, e a interface de chat (texto, funcional) disponível imediatamente sem esperar o WebGL.
Isso separa "tempo até interativo para a função core" de "tempo até o efeito visual completo" —
são budgets diferentes.

## 4. Overhead de payload no relay do backend `jarvis-os/`

**Contexto**: o backend Node/Express/Socket.io é relay puro para o webhook do JARVIS CORE — não
deveria processar lógica de IA, mas pode introduzir overhead próprio.

**Ruim**: o backend loga o payload completo de cada requisição/resposta do N8N via `pino` em
nível `info` em produção, incluindo corpos grandes de resposta do Agent — gera I/O de disco
desnecessário por requisição e pode (por engano) logar dado sensível.

**Por quê é ruim**: logging estruturado é bom, mas logar payloads completos em `info` em
produção é custo de I/O real por request e risco de vazamento de dado — contraria também
[[../../context/coding-standards]] (segredos nunca logados via `pino`).

**Bom**: logar metadados (tamanho do payload, status, latência, correlação de request-id) em
`info`, e reservar o corpo completo para `debug` (desligado em produção) — ganho de performance
de I/O e de segurança ao mesmo tempo.

## 5. Nó Code do N8N processando item a item quando a operação é vetorizável

**Ruim**: um nó Code em modo "Run Once for Each Item" fazendo uma transformação simples de
string (ex: normalizar telefone) que não depende de estado entre itens.

**Por quê é ruim**: cada execução por item tem overhead de inicialização do runtime do nó Code;
para uma transformação pura sem dependência entre itens, isso multiplica overhead sem ganho.

**Bom**: usar modo "Run Once for All Items" e iterar sobre `$input.all()` dentro de um único
loop JavaScript — mesma lógica, uma única invocação do nó. Consultar `n8n-code-javascript` para
o padrão correto de `$input`/`pairedItem` nesse modo antes de migrar, para não quebrar o
rastreamento de item original.

## 6. Budget de token em prompt de agente

**Ruim**: system prompt de um especialista (ex: Gerência Financeira) reescrito para incluir o
schema completo de todas as tabelas do Axis "só para garantir que o agente saiba o que existe",
mesmo quando a pergunta do usuário só toca `finance_entries`.

**Por quê é ruim**: cada token extra no prompt é custo (dinheiro) e latência (tempo de
processamento do LLM) em toda chamada, não só nas que precisam do schema completo — o custo é
pago sempre, o benefício só às vezes.

**Bom**: manter o system prompt focado no papel do especialista e deixar que as ferramentas
(`supabaseTool`) exponham o schema relevante sob demanda via tool-calling, em vez de embutir
schema estático não usado na maioria das chamadas.
