# Recursos — Documentation

Ferramentas, arquivos-modelo e referências usadas na prática desta skill. Ver [[SKILL.md]] para
quando aplicar cada um.

## Arquivos-modelo e padrões da biblioteca

- **`templates/adr.md`** — modelo de ADR completo para decisões grandes e reversíveis; referenciado
  em `CLAUDE.md` da biblioteca como o formato a usar quando uma linha de `context/decisions.md`
  não é suficiente (ver Passo 3 de [[workflow.md]]).
- **`standards/documentation-standards.md`** — regras cross-cutting de comentário e estilo de
  documentação, referenciadas em vez de duplicadas por esta skill.
- **`standards/naming-conventions.md`** — convenções de nomenclatura aplicáveis a nome de arquivo,
  variável e nó, complementares à terminologia fixa de domínio.
- **`context/decisions.md`** — o próprio formato-padrão contexto→decisão→porquê usado como
  referência real (D1-D10) para toda decisão nova.
- **`context/roadmap.md`** — modelo de como rotular explicitamente o que é planejado vs. o que é
  real, incluindo o bloqueio nomeado de cada item.

## Skills globais N8N (para documentação de workflow)

- **`n8n-mcp-tools-expert`** — antes de qualquer chamada MCP usada para inspecionar um workflow
  como parte de uma tarefa de documentação (ex: conferir nomes de nó atuais antes de propor
  renomeação).
- **`n8n-workflow-patterns`** — para entender o padrão arquitetural sendo documentado antes de
  escrever sobre ele (evita descrever incorretamente uma estrutura de workflow).
- **`n8n-subworkflows`** — referência ao documentar o contrato de um sub-workflow (campos de
  entrada/saída), relevante para decidir o que vale a pena registrar como comentário/nota no
  canvas.

## Ferramentas MCP N8N (`n8n-mcp`) relevantes

- `n8n_get_workflow` — obter a estrutura completa de um workflow antes de documentar seu
  comportamento ou propor renomeação de nós.
- `n8n_list_workflows` — mapear todos os workflows do G-TECH AI OS antes de atualizar uma seção de
  `context/architecture.md` que lista hierarquia/IDs.

## Skills locais complementares

- **`refactoring`** — quando a tarefa de documentação revela que um nome de nó/variável está
  desatualizado em relação ao que o código faz hoje, a correção do nome em si pode virar tarefa
  `refactoring` (mudança estrutural), com a atualização de comentário como parte dela.
- **`debugging`** — toda causa raiz não óbvia encontrada em uma investigação vira entrada de
  `context/decisions.md`, escrita seguindo esta skill.
- **`agents`** — para documentar decisões de design de agente (memória, ferramentas, RAG) com a
  terminologia e fundamentos corretos antes de registrar em `context/decisions.md`.
- **`automation`** — para documentar uma decisão de arquitetura de automação (ex: por que um
  workflow foi estruturado de determinada forma), aplicando o mesmo formato contexto→decisão→
  porquê.
- **`software-architect`** — decisões estruturais grandes lideradas por essa skill terminam, na
  prática, como entrega desta skill (`documentation`) no formato de ADR ou entrada de decisão.

## Contexto do projeto (sempre a fonte de verdade primária)

- [[../../context/architecture.md]] — terminologia de domínio fixa, estado real implantado.
- [[../../context/decisions.md]] — formato e exemplos reais de decisão bem documentada.
- [[../../context/roadmap.md]] — modelo de rotulagem explícita planejado vs. real.
- [[../../context/project.md]] — "Regra de ouro deste projeto" (specs em prompt dump são roadmap,
  não pedido de construção imediata) — relevante para nunca documentar um dump de spec como
  entrega concluída.
- [[../../CLAUDE.md]] (biblioteca `.claude/`) — anatomia obrigatória de 8 arquivos por skill e
  regra de não-duplicação, a autoridade máxima sobre como esta própria skill deve se comportar.

## Referências externas (conceitos gerais)

- Formato ADR (Architecture Decision Record), popularizado por Michael Nygard — base conceitual do
  `templates/adr.md` desta biblioteca.
- Princípio "documentação como código" (docs versionadas junto do código que descrevem, revisadas
  no mesmo processo) — base conceitual de "atualizar no mesmo lote da mudança" (Passo 4 de
  [[workflow.md]]).
