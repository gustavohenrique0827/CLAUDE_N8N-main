# Visão — Aurora AI OS ("Autonomous Company")

**Nome oficial confirmado com Gustavo em 2026-08-16**: a plataforma-alvo descrita neste arquivo
chama-se **Aurora AI OS** (substitui "JARVIS OS V3" como nome de visão daqui em diante). Isto é
especificamente sobre o nome da visão/roadmap — os workflows n8n já construídos continuam com
seus nomes reais de produção (`[G-TECH AI OS] JARVIS CORE` e os demais, ver [[architecture]]);
renomear infraestrutura já implantada é uma ação operacional separada, não feita nesta atualização
de documentação. "JARVIS" segue válido como codinome do sistema já construído; "Aurora" é a
persona (ver [[architecture]] sobre o rename JARVIS→Aurora) e agora também o nome da visão-alvo.

## North star

Gustavo descreve o destino final do JARVIS como uma **empresa autônoma digital**: cada diretor
executivo (CEO/CTO/CFO/CCO/COO/CMO/CPO/CIO/CHRO/Jurídico) deixa de ser um agente único e passa a
ser um **departamento completo** — diretor → gerências → agentes especialistas → ferramentas →
execução → memória → aprendizado — comunicando-se por um barramento de eventos, com objetivos e
KPIs permanentes por agente, e comportamento **proativo** (reage a "lead parado", "cliente
cancelou", "contrato venceu", "bug crítico") em vez de puramente reativo a comando.

Esse é o spec recebido em 2026-07-30 (então chamado "JARVIS OS V3"), ainda não iniciado. É a
visão de longo prazo — não o próximo sprint. Ver [[roadmap]] para o que está de fato confirmado
para construção agora, incluindo o piloto do Comando Universal (seção abaixo), que é o primeiro
recorte real confirmado desta visão.

## Por que isso importa para quem contribui aqui

Toda decisão de arquitetura tomada hoje (ver [[decisions]] e [[architecture]]) é avaliada também
pela pergunta "isso ainda faz sentido quando isso virar um departamento de 20 agentes?". Exemplos
concretos já resolvidos assim:

- O padrão **sub-workflow-por-agente** (não um workflow gigante) foi escolhido justamente porque
  é a única forma de ter tool-calling dinâmico multi-agente no N8N — e escala para departamentos
  maiores sem redesenho.
- O **barramento de eventos** planejado para a Aurora AI OS é **Redis pub/sub** (não fila em
  tabela Supabase, não chamadas diretas `toolWorkflow`) — decisão já tomada, ainda não
  implementada.
- A regra "**nenhum agente conversa diretamente chamando outro workflow**" substitui o padrão
  atual de chamada direta `Agent → toolWorkflow → Agent` — é uma mudança de arquitetura real, não
  incremental, e precisa de design próprio antes de qualquer agente novo ser construído sobre ela.

## Escala esperada

O spec completo implica **100+ agentes novos** distribuídos em 9 departamentos (exemplo:
CMO sozinho lista ~20 especialistas — copywriter, social media, tráfego pago, SEO, Ads por
plataforma, designer, editor de vídeo, motion, branding, growth, e-mail marketing, automação,
planejamento editorial, calendário). Construir isso tudo de uma vez não é o plano — ver a
próxima seção.

## Estratégia de execução da visão (decidida, não "em aberto")

**Pilotar UM departamento primeiro.** CMO AI foi escolhido (é o mais detalhado no spec recebido)
para construir ponta a ponta — especialistas + barramento de eventos + memória — antes de
replicar o padrão para os outros 8 diretores. Não tentar os 9 departamentos simultaneamente.
Isso é uma decisão de sequenciamento deliberada de Gustavo, registrada em [[roadmap]] e
[[decisions]].

## O que NÃO é a visão

- Não é "adicionar mais integrações genéricas". Cada especialista novo só é construído quando tem
  **capacidade distintiva real** (dado real, ferramenta real) — nunca um prompt vazio disfarçado
  de agente. Ver a "Deliberate scope decision" em [[architecture]]: 100+ especialistas nomeados no
  spec original foram explicitamente **não construídos** como stubs.
- Não é fabricar dados para parecer mais completo. O princípio "nunca dado fabricado" do
  `jarvis-os/` (tipo `DataState<T>`) é o mesmo princípio aplicado aos agentes: um agente honesto
  dizendo "ainda não tenho acesso a X" é sempre preferível a um agente que finge.

## A segunda onda da spec (recebida 2026-08-16, "PROMPT MASTER", NÃO iniciada)

Gustavo enviou um segundo "prompt master" de 78 seções propondo evoluir Aurora (a persona —
ver [[architecture]] sobre o rename JARVIS→Aurora) de assistente para um **AI Operating System**
pessoal/profissional completo: multimodal (voz/visão/gesto/tela), voice-first, orbe espacial
manipulável, computer control, app builder/software factory, robotics/hardware lab, BI
financeiro/vendas/marketing, automation builder falado, marketplace de agentes/plugins,
multi-tenant, auditoria/segurança, e um "comando universal" (`"Aurora, resolva isso"`) que
planeja→delega→executa→verifica→reporta. Referência de experiência explicitamente **não** é
copiar o JARVIS de ficção — é usar voz/visão/contexto/automação/holograma como inspiração de
interação, com identidade própria da Aurora.

**Sinal de prioridade que o próprio Gustavo deu** (não é ambíguo, vale registrar como decisão de
sequenciamento): o valor real não está nas 78 capacidades isoladas, está na **orquestração**. O
exemplo que ele deu — `"Aurora, amanhã tenho reunião com o Nicolas sobre o Airbnb, me prepara"`
disparando agenda→contato→histórico→proposta→CCO→CFO→CMO→briefing — é o que ele chama de mais
valioso comercialmente do que qualquer feature isolada. Isso aponta pra o Comando Universal
(seção 75) + orquestração multi-diretor como eixo central de qualquer piloto, não uma lista de
78 itens em paralelo.

**Relação com a primeira onda (acima)**: mesma visão de fundo (departamentos completos,
barramento de eventos, comportamento proativo), agora com uma camada de interface/interação muito
mais detalhada (orbe espacial, gestos, computer control) por cima. As duas ondas são a mesma
visão-alvo — **Aurora AI OS** — não specs conflitantes.

**Conflitos estruturais reais que a spec introduz** (não são detalhes — contradizem decisão já
tomada e registrada, ver [[decisions]] D11):

- **Seção 63 (multi-tenant)** contradiz diretamente [[project]] ("Não há multi-tenancy... não
  adicione complexidade multi-usuário sem pedido explícito") e a auth atual do `jarvis-os/`
  (token único compartilhado, sem sistema multi-usuário — ver [[architecture]]). É pivô de
  arquitetura, não incremento.
- **Seções 13/14/35/36 (Computer Control, App Launcher, Robotics Lab, Hardware Lab)** exigem
  acesso a nível de SO ou hardware físico — `jarvis-os/` é SPA de navegador (Vite/React), sem
  Electron, a mesma parede técnica já documentada e confirmada durante o Aurora Vision + Gesture
  Engine (ver plano `declarative-crafting-meerkat`, seção "Desktop Overlay"). Não são
  construíveis nesta stack sem uma decisão separada de portar pra um shell nativo.

Ver [[roadmap]] para como isso entra na lista de módulos "spec recebida, não construída".
