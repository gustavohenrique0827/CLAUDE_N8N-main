# Anti-padrões — Software Architect

Cada anti-padrão abaixo já teve (ou tem risco real de ter) uma manifestação concreta neste
projeto. Nome, sintoma, por que é problema, correção.

## 1. Arquitetura astronauta (over-engineering antecipado)

**Sintoma**: introduzir uma peça estrutural (event bus, camada de abstração, serviço novo) para um
caso de uso do roadmap que ainda não foi confirmado, "já que estamos mexendo por aqui".

**Por que é problema**: complexidade tem custo permanente de manutenção mesmo sem uso — um
mantenedor solo (Gustavo) herda a carga de entender uma peça que não resolve nada hoje. É também
uma violação direta da regra de ouro do projeto: specs grandes descrevem visão, não pedido de
construção imediata (ver [[../../context/project]]).

**Correção**: usar Redis (`c0CSFCPnZVIdbZXz`) e o barramento pub/sub do V3 apenas quando a
necessidade de comunicação assíncrona entre agentes for real e confirmada, não porque a credencial
já existe na instância.

## 2. Decisão silenciosa que contraria `context/decisions.md`

**Sintoma**: implementar uma mudança estrutural que reverte ou ignora uma decisão já registrada,
sem mencionar o conflito.

**Por que é problema**: decisões documentadas existem para não serem redebatidas do zero a cada
sessão; ignorá-las silenciosamente destrói a confiança na documentação e pode reintroduzir um
problema já resolvido (ex: reabrir a discussão de "consolidar workflows" fisicamente).

**Correção**: sempre checar `context/decisions.md` antes de decisão estrutural nova; se houver
conflito real, apresentá-lo explicitamente ao usuário em vez de decidir por conta própria (ver
`~/.claude/CLAUDE.md`, "Como resolver conflitos entre skills").

## 3. Big-bang rewrite sem necessidade

**Sintoma**: propor reescrever uma camada inteira (ex: "vamos refazer o backend do jarvis-os do
zero em outro framework") para resolver um problema pontual e localizado.

**Por que é problema**: o `jarvis-os/` já builda e type-checka limpo localmente (ver
[[../../context/architecture]]); uma reescrita ampla arrisca semanas de trabalho para resolver o
que um ajuste pontual resolveria em horas, além de introduzir regressões em uma superfície que
hoje está estável.

**Correção**: isolar o problema real primeiro; preferir mudança incremental e reversível; reservar
reescrita ampla para quando o problema for estrutural e comprovadamente não resolvível
incrementalmente.

## 4. Ignorar restrição real de plataforma

**Sintoma**: desenhar um fluxo assumindo uma capacidade que a plataforma não tem (ex: assumir que
um nó Agent pode alimentar diretamente a entrada `ai_tool` de outro Agent, ou que
`responseMode: streaming` é estável em produção).

**Por que é problema**: o design fica tecnicamente inviável e só se descobre isso na
implementação, depois de já ter sido comunicado ao usuário como plano — custo de retrabalho e de
confiança.

**Correção**: validar restrições de plataforma na fase de análise, consultando
`context/stack.md`, a documentação real do nó (`get_node`) e, quando aplicável, as skills globais
`n8n-*` antes de fechar o desenho.

## 5. Documentar a decisão depois, de memória

**Sintoma**: escrever o ADR semanas após a decisão já ter sido implementada, reconstruindo o
racional de memória.

**Por que é problema**: o racional reconstruído tende a racionalizar a decisão já tomada em vez de
documentar o processo real de trade-off — o ADR perde valor como ferramenta de auditoria e
aprendizado futuro.

**Correção**: ADR é parte do fluxo de decisão, não um artefato pós-hoc — escrito no momento da
decisão, mesmo que de forma condensada, antes da implementação começar.

## 6. Acoplamento invisível entre camadas

**Sintoma**: o backend do `jarvis-os/` começa a tomar uma decisão de negócio/IA "só desta vez" (ex:
decidir localmente que uma mensagem deve ser reformulada antes de repassar ao N8N) em vez de ser
puro relay.

**Por que é problema**: quebra a fronteira mais importante do projeto (inteligência no N8N,
interface no `jarvis-os/`) de forma sutil — o comportamento do sistema passa a depender de lógica
espalhada em dois lugares, dificultando debugar "por que o JARVIS respondeu isso" (ver
[[../../context/architecture]], Camada 2).

**Correção**: qualquer lógica de decisão, mesmo pequena, migra para o N8N; o backend só valida,
roteia e retransmite.

## 7. Duplicar estrutura em vez de reusar/estender

**Sintoma**: criar um workflow N8N novo quase idêntico a um existente (ex: um segundo "Robô
Pesquisa Comercial" com pequena variação) em vez de estender o existente ou generalizar a entrada.

**Por que é problema**: mais de 100 especialistas nomeados no spec original e a maioria dos bots
autônomos adicionais foram deliberadamente **não construídos** por esse motivo — workflows
duplicados sem capacidade real distintiva não agregam valor, apenas superfície de manutenção (ver
[[../../context/architecture]], "Decisão deliberada de escopo").

**Correção**: só criar um novo especialista quando ele tiver capacidade distintiva real (ex: acesso
a uma fonte de dado ou ferramenta que nenhum agente existente tem).

## 8. Confundir dado de cliente com dado interno

**Sintoma**: reusar a credencial `mtsBMHFu2WxeGRXL` ("Supabase account", projeto de cliente,
provavelmente Target-Agrotech-CRM) em um fluxo que deveria consultar dado interno da G-TECH
(Axis/Pluppex, credencial `LlnyeTaPkOeKrk1N`).

**Por que é problema**: mistura dado de cliente com dado interno — risco de vazamento de dado
entre tenants completamente diferentes, e viola regra explícita do projeto (ver
`~/.claude/CLAUDE.md`, "Regras obrigatórias").

**Correção**: sempre confirmar qual credencial Supabase é qual antes de qualquer nó
`supabaseTool` novo — a distinção está documentada em [[../../context/architecture]] e não deve
ser assumida por nome parecido.

## 9. Ativar automaticamente o que deveria ser decisão do usuário

**Sintoma**: ativar um workflow do G-TECH AI OS recém-criado/editado como parte natural do fluxo
de entrega ("terminei de criar, então ativei").

**Por que é problema**: todo workflow do G-TECH AI OS nasce inativo por padrão — ativação é
decisão de negócio explícita do usuário, especialmente quando o workflow envolve mensageria ou
ação irreversível (ver [[../../context/coding-standards]]).

**Correção**: entregar o workflow inativo, reportar claramente que está pronto e aguardando
ativação explícita.

## 10. Generalizar a partir de um único caso

**Sintoma**: após implementar um padrão (ex: `DataState<T>` no dashboard), propor generalizá-lo
imediatamente para toda e qualquer estrutura de dado no `jarvis-os/`, incluindo dados que nunca
vêm de fonte externa.

**Por que é problema**: a regra `DataState<T>` existe para uma classe específica de risco (número
fabricado exibido como se fosse real, vindo de fonte externa) — aplicá-la a dado puramente local
e determinístico adiciona indireção sem benefício.

**Correção**: aplicar o padrão ao problema que ele resolve (dado de fonte externa), não a todo
dado por analogia superficial.
