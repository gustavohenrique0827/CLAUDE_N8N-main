# Exemplos comentados — Product

Casos reais deste projeto (ou modelados diretamente sobre ele), com o porquê da decisão — não
apenas o quê foi decidido. Ver [[SKILL]] para o resumo e os critérios que geram estas decisões.

## 1. Spec do JARVIS OS V3 — capturar visão sem construir

**Situação**: Gustavo enviou, em 2026-07-30, um prompt dump completo descrevendo o JARVIS como uma
"empresa autônoma digital" — cada diretor virando um departamento completo (gerências, agentes
especialistas, barramento de eventos, memória própria, comportamento proativo). Spec detalhada,
com um bloco de especificação técnica para o departamento de CMO incluindo ~20 especialistas
nomeados.

**Porquê isso é um caso de produto, não de arquitetura**: a primeira decisão não é "como
construímos o barramento de eventos" (isso vem depois, e é `software-architect`) — é "isso é
pedido para eu começar a construir agora, ou é a visão de destino que orienta decisões futuras?".

**O que foi feito**: registrado integralmente em `context/vision.md` (o "north star") e
`context/roadmap.md` (o item "JARVIS OS V3", com status explícito "spec recebida, NÃO iniciado").
Nenhum workflow novo foi criado a partir dessa conversa. A única decisão de produto tomada foi de
sequenciamento: pilotar um departamento (CMO, o mais detalhado no spec) antes de replicar para os
outros 8 — decisão registrada em `context/decisions.md` D6, negociada explicitamente com Gustavo,
não assumida.

**O que teria sido o erro**: começar a desenhar o barramento de eventos Redis ou criar os
primeiros dos ~20 especialistas de CMO citados no spec, na mesma sessão em que a spec foi recebida.
Isso teria produzido trabalho não confirmado sobre uma arquitetura (Redis pub/sub) que ainda
precisa de design próprio, e teria comprometido Gustavo com um volume de escopo (100+ agentes)
muito além do que qualquer sequência de sprints de um mantenedor único sustenta.

## 2. Ruim vs. bom — dashboard financeiro com dado ausente

**Pedido**: "Quero ver o pipeline financeiro no dashboard."

**Abordagem ruim**: implementar o card com dados de exemplo plausíveis ("R$ 45.000 em aberto") só
para "mostrar como vai ficar", com a intenção de trocar por dado real depois. Parece produtivo no
curto prazo — o card "funciona" na demo.

**Por que é ruim**: viola diretamente o princípio de produto não negociável deste projeto
(honestidade de estado sobre completude aparente, ver [[../../context/product]]). Um card com
número fabricado, mesmo que rotulado internamente como "placeholder", é indistinguível de dado
real para quem olha o dashboard — e o dashboard existe justamente para Gustavo confiar no que vê
sem checar a fonte manualmente.

**Abordagem boa, de fato aplicada no projeto**: verificar primeiro qual é o estado real da fonte
(`finance_entries` no Axis tem dado real de produção, ver [[../../context/architecture]]) e
implementar exatamente os 4 estados de `DataState<T>` — se o dado existir, mostra `live`; se a
busca falhar, mostra `error` visível; se a fonte não estiver configurada para aquele agregado
específico, mostra `unavailable` explícito, nunca um número zerado silencioso. O requisito de
produto certo não é "mostrar o pipeline financeiro" — é "mostrar o estado real da fonte de pipeline
financeiro, seja qual for esse estado".

## 3. Ruim vs. bom — priorizar Memory System

**Pedido**: "Quero que o JARVIS tenha memória de longo prazo, com 6 categorias e busca semântica."

**Abordagem ruim**: tratar isso como uma única tarefa binária — "construído" ou "não construído" —
e agendar um sprint inteiro para entregar as 6 categorias de uma vez, incluindo infraestrutura
pgvector, antes de qualquer confirmação sobre qual projeto Supabase usar.

**Por que é ruim**: ignora um bloqueio real e nomeado — existem 4 projetos Supabase na conta, e
misturar memória interna da G-TECH com dado de um projeto de cliente (ex: Target-Agrotech-CRM)
seria uma falha de isolamento grave (ver [[../../context/decisions]] D3). Construir em cima de uma
decisão de infraestrutura não confirmada é a garantia de retrabalho.

**Abordagem boa**: registrar o item em `context/roadmap.md` com o bloqueio explícito ("qual
projeto Supabase usar — precisa confirmação antes de criar qualquer tabela"), e — se Gustavo
confirmar que quer avançar — propor o menor recorte validável: memória de curto prazo já
disponível hoje via `memoryBufferWindow` como baseline, e uma única categoria (ex: operacional)
como primeira fatia de memória persistente, em vez das 6 categorias simultâneas do spec completo.

## 4. Aplicando RICE ao roadmap real de módulos "planejados, não construídos"

**Situação**: seis módulos aparecem em `context/roadmap.md` como "spec recebida, não construídos"
— Memory System, CRM & Customer Intelligence, Autonomous Agent System, Knowledge Engine, Marketing
Intelligence, Financial Intelligence, Product Intelligence.

**Porquê usar RICE aqui em vez de intuição**: com um único mantenedor e seis módulos competindo
por atenção, decidir por "o que parece mais legal construir agora" tende a favorecer o módulo mais
vistoso (ex: voz, briefing proativo) sobre o módulo que desbloqueia mais valor real.

**Aplicação**: Reach (quantas interações de Gustavo o módulo toca por semana) e Impact (o quanto
ele muda uma decisão real da G-TECH) tendem a favorecer Financial Intelligence e Product
Intelligence, porque `finance_entries` e `dev_sprint_tasks` já têm dado real de produção.
Confidence é baixa para Autonomous Agent System e Marketing Intelligence — nenhum dos dois tem
fonte de dado real conectada, então qualquer estimativa de valor é especulativa. Effort é alto para
Knowledge Engine (precisa de corpus real de documentos primeiro, um pré-requisito fora do controle
do roadmap). O resultado prático dessa análise é o motivo pelo qual o roadmap deste projeto já
prioriza inteligência interna (financeiro, produto, CRM próprio) sobre sistemas voltados para fora
— ver [[../../context/business]], "fase atual do negócio".

## 5. Definição de "pronto" para uma feature que tem componente visual e de dado

**Pedido**: "Adicionar um card de status de sessão do WAHA no dashboard."

**Abordagem incompleta**: considerar "pronto" quando o card aparece na tela e mostra
"conectado"/"desconectado".

**Definição de pronto correta, aplicada no projeto**: o card está pronto quando implementa os
4 estados de `DataState<T>` (`live`, `stale`, `error`, `unavailable`), foi validado com um smoke
test que simula a fonte inacessível (confirma que produz `error`, nunca dado falso — ver
[[../../context/architecture]]), tem um requisito de acessibilidade explícito (o estado não pode
depender só de cor), e — porque toca WAHA, que pode disparar mensagem — não ativa nenhum envio
real como efeito colateral da leitura de status.

## 6. Quando um pedido de feature é, na verdade, dois itens de roadmap

**Pedido**: "Quero que o CRM Intelligence já faça lead score e me avise proativamente de churn
risk."

**Por que separar**: lead score sobre dado do Axis é uma extensão relativamente contida do módulo
CRM & Customer Intelligence já mapeado no roadmap. Alerta proativo de churn risk depende do
Autonomous Agent System (monitoramento contínuo, feeds reais) — um módulo diferente, com bloqueio
diferente (falta de feeds reais para monitorar, não falta de dado de cliente). Tratar como um único
item de roadmap esconde que os dois têm bloqueios independentes e podem progredir em velocidades
diferentes — um pode estar desbloqueado antes do outro.
