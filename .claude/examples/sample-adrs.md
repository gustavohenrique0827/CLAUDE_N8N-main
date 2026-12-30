# Examples — ADRs de Exemplo

Formato de `[[../templates/adr]]`, ilustrado com decisões reais já registradas em
`[[../context/decisions.md]]`.

## ADR-001: Sub-workflow por agente em vez de workflow único

**Status**: aceita

**Contexto**: pedido de consolidar os 24 workflows do G-TECH AI OS em um só, para simplificar
manutenção.

**Decisão**: manter o padrão um-workflow-por-agente, chamado via `toolWorkflow`. O pedido de
consolidação foi implementado como rebranding apenas, sem mudança estrutural.

**Porquê**: o N8N não permite que um nó Agent chame outro nó Agent como ferramenta dentro do
mesmo canvas (saída de Agent é `main`, não `ai_tool`). Sub-workflow por agente é a única forma
de multi-agente dinâmico hoje.

**Consequências**: mais workflows para navegar na UI do N8N, mas cada agente é testável e
ativável isoladamente; escala para novos departamentos sem redesenho.

## ADR-002: Redis pub/sub como barramento de eventos do JARVIS OS V3

**Status**: aceita, implementação pendente

**Contexto**: a visão "Autonomous Company" exige que "nenhum agente conversa diretamente chamando
outro workflow" — o padrão atual de chamada direta não escala para esse modelo.

**Decisão**: usar Redis pub/sub (credencial já existe na instância, sem uso até a decisão).

**Porquê**: decisão já tomada com o usuário; ainda precisa de design de canais e formato de
mensagem antes de qualquer especialista novo ser construído sobre ela.

**Consequências**: mudança real de arquitetura sobre o padrão `Agent → toolWorkflow → Agent`
usado em todo o resto do sistema — não deve ser aplicada parcialmente sem o design completo.
