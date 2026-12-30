# Decisões — Log de decisões arquiteturais e de processo

Formato curto por decisão: contexto → decisão → porquê. Decisões maiores e reversíveis merecem
um ADR completo em `templates/adr.md` quando chegar a hora — este arquivo é o registro vivo e
resumido, consultado antes de repetir uma discussão já resolvida.

## D1 — Sub-workflow por agente, não workflow único (2026, arquitetura JARVIS)

**Contexto**: pedido de "consolidar os 24 workflows em um só" para simplificar.
**Decisão**: mantido o padrão um-workflow-por-agente (`Execute Workflow Trigger → AI Agent → Set
Return`), chamado via `toolWorkflow`. O pedido de consolidação foi resolvido como rebranding
apenas, sem mudança estrutural.
**Porquê**: N8N não permite que um nó Agent chame outro nó Agent como ferramenta dentro do mesmo
canvas (saída de Agent é `main`, não `ai_tool`). É a única forma de multi-agente dinâmico no N8N
hoje. Ver [[architecture]].

## D2 — WAHA em vez de Evolution API para WhatsApp (2026-07-29)

**Contexto**: workflow de briefing diário originalmente usava Evolution API.
**Decisão**: reconstruído para o formato REST do WAHA; credencial Evolution (`5bxDG5dRAdFN2fV4`)
permanece na instância mas não é mais referenciada.
**Porquê**: Gustavo usa WAHA como plataforma de WhatsApp real, não Evolution API.

## D3 — Axis/Pluppex como fonte de dado próprio da G-TECH (2026-07-29)

**Contexto**: 4 projetos Supabase existem na conta N8N; nenhum é obviamente "o da G-TECH" sem
confirmação.
**Decisão**: Axis/Pluppex (`snwkzvgompfgqoqbpihe`) confirmado como single-tenant da G-TECH
(`PLUPPEX DIGITAL MACHINES LTDA`), seguro para tratar como dado próprio. Target-Agrotech-CRM é
do cliente e nunca deve ser reutilizado para dado interno.
**Porquê**: misturar dado de cliente com dado interno seria uma falha de isolamento grave.
Confirmado explicitamente por Gustavo antes de qualquer escrita. Ver [[architecture]] e
[[business]].

## D4 — Filtro de tenant sempre hardcoded, nunca `$fromAI` (2026-07-29)

**Contexto**: nós `supabaseTool` sobre o Axis precisam restringir por `tenant_id`.
**Decisão**: filtro `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4` fixo no nó, não
controlável pelo modelo.
**Porquê**: um limite de segurança/isolamento não pode depender de o modelo "decidir" respeitá-lo.

## D5 — Redis pub/sub como event bus do JARVIS OS V3 (2026-07-30, ainda não implementado)

**Contexto**: V3 exige que "nenhum agente conversa diretamente chamando outro workflow".
**Decisão**: barramento de eventos será Redis pub/sub (credencial já existe, sem uso até então) —
não fila em tabela Supabase, não chamada direta `toolWorkflow`.
**Porquê**: decisão já tomada com Gustavo; ainda precisa de design próprio (canais, formato de
mensagem, publishers/subscribers) antes de qualquer especialista novo ser construído sobre ela.
Ver [[roadmap]] e [[vision]].

## D6 — Pilotar um departamento (CMO) antes de replicar o V3 (2026-07-30, ainda não implementado)

**Contexto**: spec V3 implica 100+ agentes novos em 9 departamentos.
**Decisão**: construir CMO AI ponta a ponta primeiro (especialistas + event bus + memória) antes
de replicar para os outros 8 diretores.
**Porquê**: CMO é o departamento mais detalhado no spec recebido; validar o padrão em um só lugar
antes de multiplicar o custo de manutenção por 9.

## D7 — Não construir os 100+ especialistas nomeados como stubs (decisão permanente)

**Contexto**: spec original nomeia dezenas de bots adicionais (Pesquisa Financeira, Concorrentes,
Licitações, LinkedIn, Mercado, etc.).
**Decisão**: só construir um especialista novo quando ele tiver capacidade distintiva real
(ferramenta real, dado real) — nunca um prompt vazio disfarçado de agente.
**Porquê**: workflows duplicados sem ferramenta real não agregam valor e aumentam superfície de
manutenção sem benefício. Ver a "Deliberate scope decision" em [[architecture]].

## D8 — `DataState<T>` como único formato de dado exibido no dashboard (2026-07-29/30)

**Contexto**: risco de o dashboard do `jarvis-os/` exibir número fabricado quando uma fonte
externa falha ou não está conectada.
**Decisão**: todo valor externo é tipado `live | stale | error | unavailable`; verificado por
smoke test que upstreams inacessíveis produzem `error`, nunca dado falso.
**Porquê**: honestidade de estado é princípio de produto não negociável — ver [[product]].

## D9 — Confirmar antes de construir módulos de spec dump (política permanente)

**Contexto**: Gustavo envia specs completas de módulos futuros ("PROMPT MASTER") como descrição
de visão, não necessariamente como pedido de construção imediata.
**Decisão**: capturar como roadmap; confirmar escopo e fonte de dado antes de implementar
qualquer módulo novo listado em [[roadmap]].
**Porquê**: registrado na memória `feedback-confirm-before-consolidation` — evita conflito de
arquitetura por complacência silenciosa com um dump de spec.

## D10 — Sem broadcast não autorizado em workflows de mensageria (política permanente)

**Contexto**: workflows de WhatsApp/e-mail têm potencial de enviar mensagem em massa.
**Decisão**: qualquer automação de mensageria só envia para o número/conta do próprio Gustavo,
nunca em broadcast, salvo autorização explícita e específica.
**Porquê**: registrado na memória `feedback-no-broadcast-without-authorization` — ação
irreversível de alto risco de reputação se disparada por engano.

## D11 — Conflitos estruturais da spec "Aurora AI OS 2.0" sinalizados, não resolvidos (2026-08-16)

**Contexto**: prompt master de 78 seções (ver [[vision]]) inclui multi-tenant (seção 63) e
Computer Control/App Launcher/Robotics Lab/Hardware Lab (seções 13/14/35/36).
**Decisão**: sinalizado a Gustavo em vez de construído silenciosamente — multi-tenant contradiz
[[project]] ("não há multi-tenancy... não adicione complexidade multi-usuário sem pedido
explícito") e a auth de token único do `jarvis-os/`; as seções de controle de SO/hardware exigem
capacidade que a stack atual (SPA de navegador, sem Electron) não tem, mesma parede já
documentada para "Desktop Overlay" no gesture engine. **Ainda não resolvido** — aguardando
decisão explícita de Gustavo antes de qualquer implementação nessas seções específicas.
**Porquê**: D9 já cobre "confirmar antes de construir spec dump" em geral; isto registra os dois
conflitos *estruturais* concretos desta spec em particular, para não precisar re-descobri-los
numa sessão futura.

## D12 — "Aurora AI OS" é o nome oficial da visão-alvo, workflows n8n não renomeados (2026-08-16)

**Contexto**: pergunta direta a Gustavo sobre se "Aurora AI OS" substitui "JARVIS OS V3" como
nome da plataforma-alvo na documentação.
**Decisão**: sim — [[vision]] e [[roadmap]] usam "Aurora AI OS" como nome da visão-alvo daqui em
diante (as duas ondas de spec, 2026-07-30 e 2026-08-16, são a mesma visão sob esse nome). Escopo
explicitamente limitado a documentação/terminologia de visão: os workflows n8n já em produção
(`[G-TECH AI OS] JARVIS CORE` e demais) **não foram renomeados** — isso seria uma ação
operacional separada sobre infraestrutura real, não decidida aqui.
**Porquê**: evita terminologia inconsistente entre sessões futuras (ver regra de não-duplicar
sinônimos em `.claude/CLAUDE.md`), sem confundir "nome da visão" com "renomear sistema em
produção" — são decisões de risco muito diferentes.

## D13 — Júlia SDR da Pluppex é o template mestre de todas as Júlias (2026-10-07)

**Contexto**: o Agente de Implementação clona a Júlia `MICRLqDmuXmfWHJG` para cada cliente novo, e
as cópias existentes divergiam do mestre (versão antiga de 90 nós, texto da Pluppex embutido).
**Decisão**: o workflow `[Pluppex] Júlia - SDR v2 (Banco SPY)` é o mestre (~80% estrutural, ~20%
por cliente). Toda mudança estrutural pedida na Pluppex (velocidade, balões, notas, agenda,
organização de nós, camada de dados) é replicada nas demais Júlias SDR; o que é do cliente fica no
banco, não no workflow: `ai_agent_prompts` (agent_key `sdr`, linha `NOME COMERCIAL: <nome>` + seções
próprias: como explicar o produto, perguntas de descoberta, fechamento), catálogo `products`
(`tags` alimentam o casamento de produto de interesse), `colaboradores.phone` (equipe interna,
casada pelos últimos 8 dígitos), `whatsapp_instances` (sessão). No workflow só restam duas
constantes documentadas: `SESSOES_TESTE` em `Verificar Usuário Interno` e a sessão padrão do
disparo ativo (`SDR-IA`) em `Code - Preparar Disparo Ativo`.
**Escopo**: `[Target AgroTech] Júlia - SDR + Closer` (`yOoSENTaefl3NPxr`) NÃO entra (banco separado,
outra arquitetura). `[Negocio Fora da Curva] Júlia - SDR` (`HvDNbIH8eVGzbfK2`) já foi atualizada
e segue inativa até haver sessão WAHA e autorização para ativar.
**Porquê**: evita que clientes novos nasçam com um agente defasado ou com a identidade da Pluppex.

## D14 — Júlia ganha memória permanente de conversa e aprendizado diário (2026-10-07)

**Decisão (Gustavo)**: aprendizados aplicados automaticamente, valendo para a própria empresa **e** entre
empresas (só lições genéricas, sem nome/número/e-mail/link); conversas guardadas para sempre, por lead.
**Implementação**: tabela `julia_conversation_log` + nós de histórico/registro no mestre; workflow
`[G-TECH AI OS] Júlia - Aprendizado Diário` (`TPtmvmt8WYjUnADx`, 03:00 BRT) grava em `aurora_learnings`.
**Limites conhecidos**: leitura global sem ordenação; sem tela de revisão no SPY ainda. Ver memória
`gtech-julia-memory-and-daily-learning`.

## D15 — Padrão 80% fixo / 20% do cliente estendido a Radar, Closer e Agente Secreto (2026-10-07)

**Decisão (Gustavo)**: todos os agentes seguem 80% estrutura/prompt-base padrão e 20% editável pelo cliente
(Dados da Empresa, Produtos, tom/regras em `ai_agent_prompts`, base de conhecimento). Escopo desta rodada:
Radar, Closer AI e Agente Secreto + cópias da Negócio Fora da Curva; Aurora e diretores ficam para depois.
**Implementação**: helper `[G-TECH AI OS] Helper - Contexto da Empresa (SPY)` (`pCA6bQB2MTM3NdTX`) alimenta
os três; correções de `$json` e do `=` do systemMessage do Closer. Ver [[D13]].

## D16 — Agente de Implementação copia todo o modelo da pasta Pluppex (2026-10-08)

**Decisão (Gustavo)**: os workflows da pasta Pluppex são o padrão; cada cliente novo recebe uma cópia de todos.
**Implementação**: lista dinâmica por tag `padrao-cliente` (a API não lista pasta); cópias inativas, com webhooks
únicos por empresa, na pasta do cliente. Corrigido bug antigo: só o primeiro agente era copiado.
**Pendente por cliente (manual/futuro)**: sessão WAHA, credencial de webhook própria, `ai_agent_prompts`, perfil e produtos.

## D17 — Júlia orquestra o Closer; ferramentas toolWorkflow exigem schema (2026-10-08)

**Decisão (Gustavo)**: a Júlia detecta o gatilho de fechamento na conversa e consulta o Closer, que devolve a melhor
linha de resposta; ela reescreve e envia ao cliente. **Implementação**: tool `Consultar_Closer` + regra no prompt.
**Descoberta**: `toolWorkflow` com `schema: []` envia null ao sub-workflow quando usado por agente — as ferramentas de
agenda da Júlia estavam afetadas. Corrigido com schema preenchido e gatilhos tipados. Aurora/diretores a auditar.

## D18 — Prompts fixos (80%) de Closer, Radar e Agente Secreto + especificação dos 20% (2026-10-08)

Reescritos e organizados em seções os prompts fixos dos três agentes (apenas na pasta Pluppex; cópias de outros clientes só depois),
Agente Secreto passou a ler `ai_agent_prompts` (`agente_secreto`) e o Closer tem formato de resposta próprio para a vendedora.
A especificação do que é editável pelo cliente (20%) e onde mora está em [[agentes-80-20]].
