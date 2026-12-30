# Arquitetura — Estado real construído

Este documento descreve o que está **de fato implantado** hoje. Para o que está planejado mas
não construído, ver [[roadmap]]. Para o raciocínio por trás das decisões, ver [[decisions]].

## Camada 1 — Inteligência (N8N)

Instância: `https://automacao-target-n8n.vr4mar.easypanel.host`. Hospeda tanto automações de
clientes (ex: "[Target AgroTech] Agente Liane") quanto o G-TECH AI OS, prefixado
`[G-TECH AI OS] ...`. **Todos os workflows do G-TECH AI OS ficam inativos por padrão** — ativar é
decisão explícita do usuário, nunca automática.

### Padrão arquitetural obrigatório (não é opcional)

Cada agente especialista é o seu próprio workflow N8N:

```
Execute Workflow Trigger (Define Below; campos: pergunta, contexto)
        → AI Agent
        → Set "Return" (resposta = $json.output)
```

O workflow pai chama o filho por um nó `@n8n/n8n-nodes-langchain.toolWorkflow` conectado à
entrada `ai_tool` do Agent pai, com `$fromAI()` preenchendo `pergunta`/`contexto`.

**Por que é assim e não de outro jeito**: o N8N não tem como um nó Agent chamar outro nó Agent
como ferramenta dentro do mesmo canvas — a saída de um Agent é `main`, não `ai_tool`. Sub-workflow
por agente é a única forma de conseguir tool-calling multi-agente dinâmico no N8N hoje. Uma
solicitação anterior de "consolidar os 24 workflows em um só" foi resolvida como rebranding
apenas (sem mudança estrutural) por esse exato motivo.

### Ponto de entrada

`[G-TECH AI OS] AURORA CORE` — `YHjULZeySJTpCXHO` — orquestrador acionado por chat, nó do agente
chamado "Aurora" (renomeado em produção desde a versão anterior deste documento, que ainda dizia
"JARVIS CORE"). Gustavo só conversa diretamente com este workflow. Modo duplo
(empresarial/pessoal), trata Gustavo como "Senhor Gustavo". Suporta handoff direto ("fale com o
CTO"), fan-out ("reúna a diretoria"), e desde 2026-08-16 um playbook especializado de
"Preparação de Reunião" (ver [[roadmap]], piloto do Comando Universal da visão Aurora AI OS) que
encadeia CCO/CFO/CMO + WhatsApp + Axis para montar um briefing real antes de um encontro.

### Hierarquia

**Diretoria Executiva** (wired como tools direto no JARVIS CORE): CEO AI `TEcQ46ziFk1g0ZsW`,
CTO AI `92apSDegRTjIlh2x`, CFO AI `Q5ch3ea4kkENEUo2`, CCO AI `stSQ8MNPKFay5vcL`,
COO AI `l4rnDAI1P7qustBj`, CMO AI `7GhnI2GK06gyWqdt`, CPO AI `dZr7LYU7CvCFIDRF`,
CIO AI `Z3xQFzxeNwmBuaKb`, CHRO AI `lWr0qHUeFZ4oAFzN`, General Counsel AI `GohGPWCmzbeMwo5L`.

**Gerências** (wired no diretor pai, nunca direto no JARVIS): Comercial `6E9sNWQauFkSnHYF` +
Customer Success `jINtHmbJmyrWlO9o` → CCO; Financeira `dKKqBO6QsI9IxOQt` → CFO;
Marketing `lNw04Y6uwuHYISLR` → CMO; Produto `LpFDlodUfrkYGZys` → CPO;
Tecnologia `HV5UHbUrURd040O7` + IA `zKpqY7i8F5WczTLF` → CTO;
Projetos `q7mCVOv8wnNraQoF` + Operações `NOpk4YgFxDpIZ4pi` → COO;
RH `PWfeeLlI3vXN9e7G` → CHRO; Jurídica `DBWRuco72opYJQEj` → General Counsel.

**Bots de pesquisa autônoma** (únicos agentes com capacidade externa real hoje — OpenAI
Responses API `builtInTools.webSearch`, sem credencial extra): Robô Pesquisa Comercial
`VHe4Swysl8a1pCdk` → CCO AI + Gerência Comercial; Robô Pesquisa Tecnológica `2KLQITK4bv6Xr8x9` →
CTO AI.

**Camada de inteligência de dados** (wired no diretor pai): CRM & Customer Intelligence
`5MlfthZSTpkhLii0` → CCO; Marketing Intelligence `9jUXBur2WHkxMJST` → CMO; Financial
Intelligence `NcjixPCsJp1KbVJb` → CFO; Product Intelligence `O9EdFsi2TFOmVpm3` → CPO;
Knowledge Engine `dVLtsV7CfYh6CetG` → CIO (stub honesto: nenhum documento indexado ainda).

### Fonte de dados real: Axis (Supabase)

O CRM/ERP próprio da G-TECH vive no projeto Supabase **Axis/Pluppex**
(`snwkzvgompfgqoqbpihe`), single-tenant confirmado (tenant único `PLUPPEX DIGITAL MACHINES
LTDA`, `tenant_id 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`). Tabelas relevantes com RLS habilitado:
`leads`, `clientes`, `crm_funis`/`crm_pipeline_stages`, `contracts`, `proposals`, `products`,
`finance_entries`, `dev_projects`/`dev_issues`/`dev_sprint_tasks`, `marketing_campaigns`,
`tasks`, `colaboradores`, módulo educação (`students`/`turmas`/`certificates`), `tenants`. Dados
reais hoje existem em `finance_entries` e `dev_sprint_tasks`; o resto do schema existe mas está
vazio.

Credencial N8N: **"Supabase account 2"** (`LlnyeTaPkOeKrk1N`, `supabaseApi`), confirmada por
Gustavo como apontando para o projeto Axis. 8 nós `supabaseTool` (um por tabela relevante),
sempre `getAll`, `limit 20`, `orderBy created_at.desc`, com filtro **server-side fixo**
`tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4` — nunca `$fromAI`. O limite de tenant não
pode ser controlado pelo modelo.

**Contagem real de linhas** (consulta direta ao projeto Axis, 2026-08-16 — substitui a nota
anterior "só finance_entries e dev_sprint_tasks têm dado real"): `leads` = 38, `clientes` = 1,
`finance_entries` = 22, `dev_sprint_tasks` = 80. **Ainda vazias**: `proposals` = 0, `contracts` =
0, `tasks` = 0. Isso é relevante para qualquer piloto que dependa de "buscar uma proposta" — não
há dado real por trás disso hoje.

**Nunca confundir** com a credencial N8N "Supabase account" (`mtsBMHFu2WxeGRXL`), que aponta
para outro projeto (provavelmente Target-Agrotech-CRM, usado pelo workflow SDR do cliente).

### Outras credenciais na instância

OpenAI `HfugilsRXkyxH321`, Postgres `QUZSo6LxmbqeVONr`, Redis `c0CSFCPnZVIdbZXz` (ainda não
usado — reservado para o event bus do V3, ver [[roadmap]]), Evolution API `5bxDG5dRAdFN2fV4`
(descontinuado, substituído por WAHA), WAHA API Key `tzcXTWcCFpiiCWE0` (`httpHeaderAuth`, header
`X-Api-Key`), Spotify account (Gustavo) `h4FXt2XROnv3hOuc` (`spotifyOAuth2Api`, criada
2026-08-16 — Client ID/Secret reais, mas o OAuth "Connect my account" ainda depende de Gustavo
clicar na UI do n8n; sem isso os tools de Spotify existem mas toda chamada falha por
autenticação).

### Spotify (reprodução real, 2026-08-16)

6 nodes `n8n-nodes-base.spotifyTool` conectados como `ai_tool` direto no Agent `Aurora`, mesmo
padrão de granularidade do WhatsApp/Axis (uma ferramenta = uma ação): `Buscar_Playlist_Spotify`
(playlist/search, resolve nome→ID), `Tocar_Playlist_Spotify` (player/startMusic),
`Pausar_Musica_Spotify`, `Retomar_Musica_Spotify`, `Pular_Musica_Spotify` (player/nextSong),
`Tocando_Agora_Spotify` (player/currentlyPlaying). Todos usam a credencial acima. Documentado no
systemMessage da Aurora em `# SPOTIFY (REPRODUÇÃO)` — playback não exige confirmação prévia
(ação privada, reversível), diferente do padrão ALTO risco do WhatsApp/Axis.

### Google Calendar (agenda real, 2026-08-16)

Credencial `googleCalendarOAuth2Api` "Google Calendar account (Gustavo)" (`FTa5PLtT4DK7d96p`) —
Client ID/Secret reais de um projeto Google Cloud criado por Gustavo nesta mesma sessão; OAuth
"Connect my account" ainda pendente dele na UI do n8n. 5 nodes `n8n-nodes-base.googleCalendarTool`
conectados como `ai_tool` no Agent `Aurora`, calendário fixo em `primary` (única agenda de
Gustavo): `Ver_Agenda_Google` (event/getAll) e `Checar_Disponibilidade_Google`
(calendar/availability) são leitura, sem confirmação prévia; `Criar_Evento_Google`
(event/create), `Editar_Evento_Google` (event/update) e `Apagar_Evento_Google` (event/delete)
são escrita real, classificadas ALTO risco no systemMessage — exigem confirmação explícita antes
de chamar, mesmo padrão do WhatsApp/Axis (ver `# GOOGLE CALENDAR (AGENDA)` no prompt da Aurora).

**Pegadinha real encontrada ao publicar**: o campo `calendar` (resourceLocator) validou limpo em
`validate_node`/`validate_workflow`, mas a checagem real de `activateWorkflow` rejeitou
`{mode: "id", value: "primary"}` como "Missing or invalid required parameters: calendar" — só
publicou depois de trocar para `{mode: "list", value: "primary", cachedResultName: "primary"}`.
Ou seja, `validate_workflow` não pega tudo que a ativação real do n8n exige para campos
`resourceLocator` — vale testar a ativação, não só a validação, ao usar esse tipo de campo.

### Briefing diário autônomo

`[G-TECH AI OS] Autonomous Daily Briefing` (`PHNFgO6z3ZaG7fBs`) — **ativo**, roda todo dia às
8h. Schedule Trigger → Agent compõe check-in honesto (sem inventar "eventos/alertas" que não
existem) → HTTP Request POST para `{WAHA_URL}/api/sendText`. Config real preenchida:
`waha_url = https://automacao-target-waha.vr4mar.easypanel.host`, `waha_session = Jarvis`,
telefone `5563981123932` (número do próprio Gustavo).

## Camada 2 — Interface (`jarvis-os/`)

```
Navegador (React/Vite/R3F) ⇄ WebSocket/REST ⇄ Backend (Node/Express/Socket.io) ⇄ N8N / Axis / WAHA
```

Localização: `jarvis-os/` dentro deste repositório (`CLAUDE_N8N/jarvis-os/`), monorepo npm
workspaces (`packages/shared`, `backend`, `frontend`). Ver [[stack]] para as tecnologias
específicas. Toda a inteligência continua no N8N — o backend é relay puro para o webhook do
JARVIS CORE, **nunca** executa lógica de IA por conta própria. Único lugar que guarda segredos
é o `backend` (nunca chegam ao navegador).

**Regra estrutural aplicada em código, não só convenção**: todo valor exibido no dashboard é
tipado `DataState<T>` (`live | stale | error | unavailable`) — não existe caminho de código que
renderize um número fabricado. Validado em smoke test local (upstreams falsos e inacessíveis
corretamente produziram `status:"error", data:null`).

Autenticação: token único compartilhado (`JARVIS_AUTH_TOKEN`) → cookie de sessão httpOnly
assinado (HMAC via `JARVIS_SESSION_SECRET`). Sem sistema multi-usuário.

Estado de build: `packages/shared`, `backend` e `frontend` compilam e type-check sem erros
localmente. Ainda não deployado — falta preencher `.env` com valores reais restantes (N8N API
key, Axis Supabase anon key, WAHA API key), ativar `[G-TECH AI OS] JARVIS CORE` no N8N, e seguir
`DEPLOY_EASYPANEL.md`.

## Arquitetura planejada, não construída

O barramento de eventos Redis pub/sub e a estrutura departamento completo (diretor → gerências →
especialistas → memória própria) do JARVIS OS V3 são mudança estrutural real sobre o padrão
atual — ver [[roadmap]] e [[vision]]. Não implemente nada dessa camada sem confirmar escopo com
o usuário primeiro.

## Decisão deliberada de escopo

Mais de 100 especialistas nomeados no spec original e a maioria dos bots autônomos adicionais
(Pesquisa Financeira, Concorrentes, Licitações, LinkedIn, Mercado) foram **explicitamente não
construídos** como stubs — workflows duplicados sem ferramenta real não agregam valor. Construir
um novo especialista apenas quando ele tiver capacidade distintiva real, seguindo o padrão dos
bots de Pesquisa Comercial/Tecnológica (busca web real) como referência.
