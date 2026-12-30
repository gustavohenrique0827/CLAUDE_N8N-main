# Exemplos — Agents

Casos comentados com o porquê da decisão de design, não a configuração de nó (isso é
`n8n-agents`, skill global). Ver [[SKILL.md]] para o processo geral.

## 1. Bots de Pesquisa Comercial e Tecnológica — capacidade distintiva real (bom)

**Situação**: Robô Pesquisa Comercial (`VHe4Swysl8a1pCdk`, wired à CCO AI e à Gerência Comercial) e
Robô Pesquisa Tecnológica (`2KLQITK4bv6Xr8x9`, wired à CTO AI) são, hoje, "os únicos agentes com
capacidade externa real" do G-TECH AI OS (ver [[../../context/architecture.md]]).

**Por que passam o teste de capacidade distintiva**: usam `builtInTools.webSearch` da OpenAI
Responses API — uma capacidade que o modelo genuinamente não tem sozinho (conhecimento sobre
eventos/preços/concorrentes atuais). Sem essa ferramenta, qualquer resposta sobre "o que há de
novo no mercado hoje" seria alucinação por definição.

**Decisão de design que precedeu a implementação**: antes de configurar o nó (`n8n-agents`), a
decisão foi "este agente precisa de busca web real, não apenas um prompt melhor" — e essa decisão
é o que justifica a existência do agente, não o contrário.

## 2. Ferramenta HTTP genérica desnecessária (ruim vs. bom)

**Situação**: pedido para dar a um agente de Gerência a capacidade de "explicar o que é um
funil de vendas" usando uma ferramenta HTTP que consulta uma API de definições externas.

### Versão ruim

A ferramenta é criada e conectada ao agente. O agente passa a fazer uma chamada de rede para
responder algo que já está no conhecimento geral do modelo, sem nenhuma vantagem real — só custo
de latência, um ponto de falha externo a mais, e uma ferramenta que aparece na lista de tools do
Agent sem nunca agregar informação que o modelo não tivesse.

**Por que é ruim**: falha o teste de capacidade distintiva (D7 aplicado a nível de ferramenta, não
só de agente inteiro) — o modelo já sabia responder isso sozinho.

### Versão boa

Nenhuma ferramenta nova é criada. O prompt do agente é ajustado (se necessário) para responder com
mais precisão sobre conceitos gerais de domínio, e a ferramenta HTTP é reservada para quando o
pedido for, de fato, sobre dado específico e mutável (ex: "qual o funil de vendas *deste* cliente
no Axis" — aí sim uma ferramenta `supabaseTool` real é justificada).

**Lição geral**: o teste de capacidade distintiva se aplica tanto a "este agente deveria existir"
quanto a "esta ferramenta específica deveria existir dentro de um agente que já existe".

## 3. RAG do Knowledge Engine sobre corpus vazio (ruim, contexto real do projeto)

**Situação real documentada**: o workflow Knowledge Engine (`dVLtsV7CfYh6CetG`), wired ao CIO AI,
existe no canvas mas é descrito em [[../../context/architecture.md]] como "stub honesto: nenhum
documento indexado ainda".

**Por que seria erro recomendar construir o pipeline de RAG completo agora**: RAG depende
fundamentalmente de um corpus real para ter qualquer valor — chunking, embeddings e busca
semântica sobre zero documentos produzem, na melhor das hipóteses, respostas vazias, e na pior,
um sistema que parece funcionar mas nunca recupera nada relevante porque nunca houve conteúdo para
indexar.

**Decisão correta**: `context/roadmap.md` já registra esse bloqueio explicitamente ("precisa de
corpus real de documentos para não ser inútil"). A ação desta skill, se pedida para "implementar o
RAG do Knowledge Engine", é confirmar com o usuário qual corpus real vai alimentar o sistema antes
de desenhar qualquer pipeline — nunca simular a capacidade com documentos de exemplo apresentados
como se fossem reais.

## 4. Memória de curto prazo como padrão, longo prazo como decisão pendente (bom)

**Situação**: todo agente do G-TECH AI OS hoje opera com memória de curto prazo (buffer de janela
por sessão de conversa) — não há memória de longo prazo entre sessões distintas.

**Decisão de design**: manter esse padrão até o JARVIS Memory System (roadmap,
[[../../context/roadmap.md]]) ser desbloqueado — o bloqueio real não é técnico, é de decisão:
"qual projeto Supabase usar (4 existem na conta; Target-Agrotech-CRM é do cliente e não pode ser
reutilizado)". Construir uma tabela de memória de longo prazo em qualquer projeto Supabase sem
essa confirmação arrisca exatamente o erro que D3 existe para prevenir — misturar dado de cliente
com dado interno da G-TECH.

**Por que é o exemplo certo**: a ausência de memória de longo prazo não é uma lacuna técnica a
"corrigir" silenciosamente — é uma decisão pendente que exige confirmação explícita antes de
qualquer implementação, seguindo D9.

## 5. MCP (`n8n-mcp`) confundido com ferramenta de Agent (ruim vs. bom)

**Situação**: pedido ambíguo — "faça o CMO AI usar o `n8n-mcp` para consultar os workflows
existentes antes de responder".

### Interpretação errada

Tentar conectar uma ferramenta `n8n-mcp__list_workflows` diretamente ao nó AI Agent do CMO dentro
do N8N, como se fosse uma tool comum.

**Por que é errado**: `n8n-mcp` é o protocolo que conecta **Claude Code** (quem constrói/opera o
N8N) à API do N8N — não é uma ferramenta disponível para um Agent rodando dentro de um workflow
N8N. Um Agent do G-TECH AI OS usa ferramentas do próprio ecossistema N8N (`supabaseTool`,
`toolWorkflow`, `httpRequestTool`, Code Tools) — nunca as tools MCP que Claude usa para operar a
instância.

### Interpretação correta

O pedido provavelmente queria dizer "o CMO deveria conseguir consultar dados reais de marketing
armazenados no Axis" — nesse caso, a ferramenta correta é um nó `supabaseTool` apontando para a
tabela `marketing_campaigns` do Axis (mesma credencial "Supabase account 2", mesmo filtro de
tenant hardcoded, D4), não qualquer coisa relacionada ao MCP.

**Lição geral**: sempre esclarecer, antes de desenhar, se o pedido é sobre "o que Claude faz para
gerenciar o N8N" (MCP) ou "o que um agente já implantado faz durante sua própria execução"
(ferramentas internas do N8N) — são camadas completamente diferentes.

## 6. Novo especialista nomeado no spec, sem capacidade real (ruim, D7 aplicado)

**Situação**: spec do usuário nomeia um "Robô Pesquisa de Licitações" como parte da visão do CCO.

**Por que não construir imediatamente**: sem uma fonte real de dado (API de licitações, scraping
autorizado, ou qualquer capacidade distintiva concreta), esse agente seria um prompt genérico
fingindo pesquisar algo que não pesquisa de verdade — exatamente o padrão que D7 já decidiu não
replicar (ver "Decisão deliberada de escopo" em [[../../context/architecture.md]]).

**Ação correta**: capturar como item de roadmap potencial, perguntar ao usuário qual seria a fonte
de dado real antes de considerar construção — seguindo o mesmo processo já usado para os bots de
Pesquisa Comercial/Tecnológica, que só foram construídos porque tinham `builtInTools.webSearch`
real disponível sem credencial extra.
