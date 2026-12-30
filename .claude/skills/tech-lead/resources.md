# Resources — Tech Lead

## Referências internas da biblioteca
- `[[../../context/architecture.md]]` — padrões já estabelecidos que toda mudança nova precisa
  respeitar (sub-workflow-por-agente, `DataState<T>`, fronteiras Camada 1/Camada 2).
- `[[../../context/decisions.md]]` — decisões já tomadas (D1-D10); base para não reabrir debate
  resolvido e para checar consistência.
- `[[../../context/roadmap.md]]` — módulos planejados, usado ao quebrar spec grande em lotes.
- `[[../../context/project.md]]` — a regra de ouro do projeto sobre "prompt dumps" e confirmação
  de escopo.
- `[[../../CLAUDE.md]]` (raiz da biblioteca `.claude/`) — seção "Como lidar com projetos grandes",
  processo de referência para quebra em lotes.
- `[[../software-architect/SKILL]]` — decide mudança estrutural nova; Tech Lead garante aplicação
  consistente da decisão já tomada.
- `[[../code-review/SKILL]]` — revisão de PR isolado; Tech Lead cobre a camada acima, entre PRs e
  entre partes do sistema.
- `[[../backend/SKILL]]`, `[[../frontend/SKILL]]`, `[[../react/SKILL]]`, `[[../database/SKILL]]` —
  skills de implementação que Tech Lead coordena, sem substituir.

## Skills globais N8N relevantes (`~/.claude/skills/`)
- `n8n-workflow-patterns` — referência de padrão para auditar consistência de workflow novo.
- `n8n-mcp-tools-expert` — consultar ao usar `n8n_list_workflows`/`n8n_get_workflow` para auditoria
  do estado real da instância.

## Ferramentas e técnicas
- Lista viva de dívida técnica (pode viver em `context/roadmap.md` ou um arquivo dedicado) com
  risco nomeado e critério de resgate por item.
- Plano de lotes com critério de fase explícito — ver `~/.claude/plans/enumerated-forging-beaver.md`
  como referência do processo usado para construir esta própria biblioteca de skills.
- Build de monorepo (`npm run build` na raiz de `jarvis-os/`) como verificação objetiva de que
  contrato mudou e todos os consumidores acompanharam.

## Leitura de referência
- "The Manager's Path" (Camille Fournier) — papel de tech lead como ponte entre execução e
  liderança técnica.
- "Accelerate" (Forsgren, Humble, Kim) — métricas de saúde de entrega aplicáveis mesmo em escala
  de um mantenedor solo (lead time, taxa de falha de mudança).
