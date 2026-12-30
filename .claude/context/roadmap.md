# Roadmap

Gustavo constrói o JARVIS incrementalmente rumo a uma visão "100%" (ver [[vision]]) e planeja uma
interface completa para ela — a interface já começou (`jarvis-os/`, ver [[architecture]] e
[[stack]]). Ele envia specs completas de módulo em prompt dumps grandes (prosa + bloco "PROMPT
MASTER"). **Isso é para ser capturado como roadmap, não construído imediatamente** — confirmar
escopo com ele antes de iniciar qualquer item desta lista. Ver `feedback-confirm-before-consolidation`
na memória e [[decisions]].

## Já construído (2026-07-29 a 2026-07-30)

- `[G-TECH AI OS] JARVIS CORE` — orquestrador, persona dupla (empresarial+pessoal), comandos
  diretos e fan-out.
- 10 agentes da Diretoria Executiva + 11 Gerências táticas.
- 2 bots de pesquisa autônoma com busca web real (Comercial, Tecnológica).
- Camada de inteligência de dados (CRM, Marketing, Financial, Product Intelligence + Knowledge
  Engine stub) conectada ao Axis via 8 nós `supabaseTool`.
- Briefing diário autônomo via WAHA, ativo, rodando 8h todo dia.
- `jarvis-os/` — interface web completa (esfera 3D, voz, chat, dashboard `DataState<T>`,
  painéis por diretor), build/typecheck limpos localmente, deploy pendente.

## Módulos planejados, spec recebida, NÃO construídos

Cada um destes está bloqueado por uma decisão ou infraestrutura real ausente — não são apenas
"próximos na fila":

- **JARVIS Memory System** — memória de longo prazo via Supabase + pgvector, 6 categorias
  (pessoal, empresa, projeto, decisão, operacional, conhecimento), busca semântica. **Bloqueio**:
  qual projeto Supabase usar (4 existem na conta; Target-Agrotech-CRM é do cliente e não pode ser
  reutilizado) — precisa confirmação antes de criar qualquer tabela, para não misturar memória
  interna da G-TECH com dado de cliente.
- **JARVIS CRM & Customer Intelligence System** — inteligência de relacionamento (lead score,
  next-best-action, churn risk, análise de pipeline) sobre os clientes da própria G-TECH.
  **Bloqueio**: precisa de fonte de dado real de cliente próprio antes de ir além de conversa.
- **JARVIS Autonomous Agent System** — monitoramento 24/7, briefing diário, alertas proativos.
  **Bloqueio**: precisa de feeds reais para monitorar (mercado/clientes/projetos) — sem isso
  "monitoramento" não tem o que reportar de verdade.
- **JARVIS Knowledge Engine** — RAG sobre documentos/contratos/código/projetos da G-TECH.
  **Bloqueio**: precisa de corpus real de documentos para não ser inútil.
- **JARVIS Marketing Intelligence System (CMO Digital)** — inteligência de marca/mercado,
  motores de conteúdo/campanha/aquisição. **Bloqueio**: precisa de dado real de marketing (contas
  de Ads, Analytics) para não fabricar métrica.
- **JARVIS Financial Intelligence System** — fluxo de caixa, margens, precificação, análise de
  viabilidade. **Bloqueio**: dado financeiro real ainda não conectado.
- **JARVIS Product Intelligence System (CPO Digital)** — roadmap/priorização para Chamaí, G-TECH
  ERP e outros produtos SaaS.
- **Aspiracional/bloqueado por infraestrutura**, sinalizado explicitamente como não construível
  ainda: Voice System (sem pipeline de telefonia/TTS), Vision System (sem pipeline de imagem),
  Digital Twin (conceito vago demais para implementar), Security System (além do que N8N/Supabase
  já oferecem nativamente).

## Aurora AI OS — "Autonomous Company", primeira onda (spec recebida 2026-07-30, NÃO iniciado)

Ver [[vision]] para a descrição completa da visão. Decisões já tomadas com Gustavo, ainda não
implementadas:

- **Escopo**: pilotar UM departamento primeiro — CMO AI, por ser o mais detalhado no spec —
  construído ponta a ponta (especialistas + barramento de eventos + memória) antes de replicar
  para os outros 8 diretores. Não tentar os 9 de uma vez.
- **Barramento de eventos**: Redis pub/sub (credencial Redis já existe na instância, sem uso até
  agora) — não fila Supabase, não chamada direta `toolWorkflow` atual. É mudança real de
  arquitetura sobre o padrão descrito em [[architecture]]; precisa de design próprio (quais
  canais, formato de mensagem, quem publica vs. assina) antes de construir especialistas em cima.
- **Memória de longo prazo por agente** (individual/episódica/permanente) depende da conta
  Supabase do JARVIS Memory System, ainda não resolvida — o piloto CMO provavelmente começa só
  com memória de curto prazo, como todo agente hoje, a menos que Gustavo provisione essa conta
  antes.

**Bloqueio registrado em 2026-07-30**: o servidor MCP `n8n-mcp` desconectou no meio de uma
sessão — nenhuma ferramenta `n8n-mcp__*` ficou disponível até reconectar. Verificar no início de
cada sessão nova que a conexão está de volta antes de qualquer operação n8n desta visão.

## Aurora AI OS, segunda onda — 78 seções (spec recebida 2026-08-16, NÃO iniciada)

Ver [[vision]] para a descrição completa. **Nada abaixo foi confirmado para construção** —
capturado por política D9. Agrupado por bloqueio real, não por número de seção:

- **Sem bloqueio técnico, extensão natural do que já existe em `jarvis-os/`**: Aurora Orb
  (já existe), Spatial Interface/janelas espaciais (parcialmente construído — Lote 8 do gesture
  engine), Gesture Engine (construído — Lotes 1-9 do gesture engine, ver plano
  `declarative-crafting-meerkat`), Voice-first/wake word (voz já existe), Daily Briefing
  (já existe e já expandido — ver [[architecture]]). Modos da Aurora (seção 57): Cinematic Mode
  já existe do gesture engine; Private Mode já existe como Privacy Mode (câmera+mic+gestos);
  **entregue 2026-08-16** — Work/Sales/Developer já existiam como Executivo/Comercial/Técnico em
  "# MODOS DE RESPOSTA" do prompt de Aurora, expandidos agora com Foco, Reunião, Apresentação e
  Análise (mesmo mecanismo: comando de voz/texto muda o que ela prioriza mostrar pro resto da
  conversa). Escopo deliberadamente honesto: só afeta estilo de resposta, não interface/
  notificações/ferramentas — a parte de "cada modo altera interface, agentes, notificações,
  atalhos" da seção 57 original não é real hoje e o próprio prompt agora diz isso explicitamente
  se Gustavo perguntar.
- **Bloqueado por arquitetura atual (precisa decisão explícita antes de começar)**: Multi-tenant
  (seção 63) — contradiz [[project]] e [[decisions]] D11. Product Mode assume um pivô de auth que
  não foi pedido.
- **Bloqueado por stack (SPA de navegador, sem Electron)**: Computer Control (13), App Launcher
  (14), Web Control além do já existente Screen Awareness (15-17 parcial), Robotics Lab (35),
  Hardware Lab (36) — mesma parede da Seção 61 "Desktop Overlay" do gesture engine.
- **Bloqueado por fonte de dado real** (mesmo padrão dos módulos da primeira onda acima):
  Financial Assistant (39), Sales Intelligence (40) — já parcialmente cobertos por CRM/Financial
  Intelligence existentes, mas precisam de mais dado real do Axis para ir além. Data
  Intelligence/Excel Analyst (24-25) — plausível de construir cedo, não depende de dado
  proprietário, só de o usuário trazer a planilha.
- **Grande escopo novo, precisa de design próprio antes de qualquer linha de código**: Software
  Factory/App Builder (31-32), Plugin System/Agent Marketplace (45-46), Automation Builder falado
  (50), Permission/Approval/Audit (48-49/67-68) — tocam segurança e execução automática, mesmo
  território sensível do D10 (sem broadcast não autorizado).

## Piloto entregue: Comando Universal — Preparação de Reunião (2026-08-16)

**Entregue** (era candidato, depois confirmado com Gustavo, agora implementado — aguardando
teste ao vivo dele): playbook "PREPARAÇÃO DE REUNIÃO" adicionado ao `systemMessage` do agente
Aurora em `[G-TECH AI OS] AURORA CORE` (`YHjULZeySJTpCXHO`), via `patchNodeField`. Não exigiu
nenhum node novo — reaproveita ferramentas já conectadas (Consultar_CCO_AI/CFO_AI/CMO_AI,
Buscar_Contato_WhatsApp, Ver_Conversas_WhatsApp, Ler_Conversa_WhatsApp), já que a espinha dorsal
de orquestração multi-diretor + WhatsApp já existia. Ver [[vision]] para o raciocínio completo.

**Investigação real feita antes de construir** (não presumido): Google Calendar não está
conectado (nem MCP nem Skill n8n — o próprio prompt de Aurora já declarava isso honestamente em
"Skills futuras"); a tabela `proposals` do Axis está vazia (0 linhas, confirmado por consulta
direta — ver [[architecture]]), então o playbook não tenta buscar proposta nenhuma, só é
explícito sobre a ausência dela. `leads` (38 linhas) e `clientes` (1 linha) são reais, então a
parte de identificar o contato via CCO AI/CRM Customer Intelligence usa dado de verdade.

**Falta**: teste ao vivo do Gustavo na interface (`jarvis-os`) pedindo pra Aurora preparar uma
reunião com um lead/cliente real, confirmando que ela segue a sequência (CCO → WhatsApp → CFO/CMO
→ briefing) e é honesta sobre calendário/proposta ausentes.

## Como usar este roadmap

Ao ser pedido para construir um dos módulos "planejados" acima, **confirme escopo e fonte de
dado com Gustavo primeiro** em vez de assumir — os prompts dele descrevem um estado-alvo
idealizado, não necessariamente "construir isso hoje". Reutilize o padrão de divulgação honesta
já usado nos agentes existentes: declare claramente o que é real vs. planejado, nunca fabrique.
