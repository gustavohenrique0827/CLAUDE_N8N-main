# Recursos — Agents

Ferramentas, skills e referências usadas na prática desta skill. Ver [[SKILL.md]] para quando
aplicar cada uma.

## Skills globais N8N (autoridade em configuração técnica — entrar depois da decisão de design)

- **`n8n-agents`** — autoridade em configuração do nó AI Agent: slots de model/memory/tools/
  outputParser, `$fromAI`, RAG técnico, human-in-the-loop. Esta skill (`agents`, local) decide o
  quê; `n8n-agents` decide como configurar.
- **`n8n-code-tool`** — para implementar a ferramenta de código que um agente chama, depois de
  esta skill decidir que uma ferramenta de código é a capacidade certa.
- **`n8n-subworkflows`** — para o esqueleto de sub-workflow-por-agente (Execute Workflow Trigger,
  inputs tipados, `waitForSubWorkflow`) que implementa a posição hierárquica decidida aqui.
- **`n8n-expression-syntax`** — para `$fromAI()` e referências corretas entre nós ao configurar a
  ferramenta decidida.
- **`n8n-mcp-tools-expert`** — consulta obrigatória antes de qualquer chamada MCP usada para
  inspecionar agentes existentes (`n8n_get_workflow`) durante a fase de design.

## Ferramentas MCP N8N (`n8n-mcp`) relevantes à fase de design

- `n8n_list_workflows` — mapear agentes/Gerências existentes antes de propor um novo, evitando
  duplicação.
- `n8n_get_workflow` — inspecionar a estrutura e ferramentas de um agente existente antes de
  decidir se uma capacidade nova deveria ser uma ferramenta nele ou um agente separado.
- `search_nodes` / `get_node` — usados por `n8n-agents` na implementação; relevantes aqui apenas
  para confirmar que uma capacidade desejada (ex: um nó de busca específico) existe no ecossistema
  N8N antes de comprometer o design a ela.

## Skills locais complementares

- **`automation`** — lidera o desenho do workflow ao redor do agente (trigger, tratamento de
  erro, idempotência); `agents` contribui a decisão de capacidade do agente dentro dele.
- **`documentation`** — para registrar decisão de design não óbvia em `context/decisions.md` no
  formato correto.
- **`debugging`** — quando um agente "erra" de forma consistente, a investigação de causa raiz
  (contrato quebrado, dado ausente, alucinação compensatória) é conduzida por essa skill; `agents`
  reentra se a causa raiz for, na verdade, um erro de design (capacidade que faltava desde o
  início).
- **`software-architect`** — para decisões estruturais maiores que envolvem múltiplos agentes ou
  mudança na hierarquia (ex: revisitar o padrão sub-workflow-por-agente), que ultrapassam o escopo
  de design de um agente individual.
- **`refactoring`** — se um agente existente precisa ser reorganizado (dividir responsabilidades
  acumuladas) sem mudar comportamento observável.

## Contexto do projeto (sempre a fonte de verdade primária)

- [[../../context/architecture.md]] — hierarquia real, IDs de workflow, quais agentes têm
  capacidade externa real hoje (bots de pesquisa), estado do Knowledge Engine.
- [[../../context/roadmap.md]] — módulos bloqueados (Memory System, Knowledge Engine, CRM
  Intelligence) e o motivo exato do bloqueio — insumo direto do teste de viabilidade de RAG/memória.
- [[../../context/decisions.md]] — D1 (sub-workflow por agente), D3 (isolamento Axis vs. cliente),
  D4 (filtro de tenant hardcoded), D6 (piloto CMO), D7 (não construir stub), D9 (confirmar escopo).
- [[../../context/vision.md]] — escala esperada do V3, usada como filtro de sanidade ("isso ainda
  faz sentido em 20 agentes?") sem licenciar construção antecipada.

## Referências externas (conceitos gerais de agentes/RAG/MCP)

- Fundamentos de RAG (retrieval-augmented generation): chunking, embeddings, busca vetorial,
  geração aumentada — aplicáveis ao Knowledge Engine no dia em que houver corpus real; a teoria é
  reutilizável hoje, a implementação depende do bloqueio de dado ser resolvido.
- Especificação do Model Context Protocol (MCP) — modelo cliente-servidor, primitivas de
  tools/resources; base conceitual para entender por que `n8n-mcp` é uma ferramenta de Claude
  sobre o N8N, não uma ferramenta interna de um Agent N8N.
- Memória de agente (curto prazo via buffer de janela vs. longo prazo via armazenamento
  persistente com recuperação semântica) — categorias conceituais aplicadas ao estado atual (só
  curto prazo) e ao roadmap (longo prazo bloqueado) deste projeto.
