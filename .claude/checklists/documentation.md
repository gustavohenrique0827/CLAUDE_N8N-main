# Checklist — Documentação

Use ao escrever ou atualizar qualquer documentação desta biblioteca (`context/`, `skills/`,
`standards/`, `guides/`, `playbooks/`, `examples/`) ou documentação de código em `jarvis-os/`.
Complementa [[../skills/documentation/SKILL]]; a regra definitiva vive em
`standards/documentation-standards.md`.

## Antes de escrever

- [ ] Verifiquei se a informação já existe em `context/` ou `standards/` antes de escrever de novo — se existe, referencio (`[[nome-do-arquivo]]`), nunca copio
- [ ] Identifiquei o papel exato do arquivo que vou editar (ex: dentro de uma skill, `SKILL.md` não é `examples.md` nem `checklist.md`) — não misturar conteúdo entre papéis fixos
- [ ] Confirmei que o conteúdo é específico deste projeto (JARVIS/G-TECH AI OS), não um texto genérico que serviria para qualquer projeto

## Precisão e veracidade

- [ ] Nenhum ID de workflow, credencial ou detalhe técnico foi inventado — copiado exatamente de `context/architecture.md` ou verificado via MCP
- [ ] Nenhuma capacidade ainda não construída (módulos do roadmap) é descrita como se já existisse
- [ ] Terminologia do projeto (JARVIS, G-TECH AI OS, Axis, WAHA, Diretoria Executiva, Gerências) usada exatamente como em `context/architecture.md`, sem sinônimos inventados
- [ ] Nenhum segredo real (API key, token) aparece, mesmo como exemplo — placeholder claramente marcado (ex: `SUA_API_KEY_AQUI`)

## Estrutura e formato

- [ ] Markdown limpo — cabeçalhos hierárquicos corretos, listas consistentes, sem HTML desnecessário
- [ ] Referências cruzadas usam o formato `[[nome-do-arquivo]]` (dentro de `context/`) ou `[[../skills/<nome>/SKILL]]` (para uma skill), nunca link relativo cru inconsistente
- [ ] Checklists usam `- [ ] item` — nunca uma variação de sintaxe
- [ ] Arquivo novo segue a nomenclatura já padronizada da pasta (ex: nunca `SKILL_ai.md`, sempre `SKILL.md` dentro da pasta certa)

## Comentários de código (`jarvis-os/`)

- [ ] Comentário explica o "porquê" de uma decisão não óbvia, nunca repete o nome da função/variável
- [ ] Nenhum comentário ficou desatualizado em relação ao código real após a mudança
- [ ] Funções públicas/exportadas de `packages/shared` têm intenção documentada quando o nome sozinho não basta

## Rastreabilidade arquitetural

- [ ] `context/decisions.md` foi atualizado se a mudança documentada envolve uma escolha arquitetural nova
- [ ] `context/roadmap.md` foi atualizado se a mudança conclui ou desbloqueia um item do roadmap
- [ ] Nova decisão registrada segue o formato curto: contexto → decisão → porquê

## Skills (quando o trabalho toca `skills/<nome>/`)

- [ ] Os 8 arquivos fixos (`SKILL.md`, `examples.md`, `checklist.md`, `anti-patterns.md`, `best-practices.md`, `quality.md`, `workflow.md`, `resources.md`) mantêm seu papel — nenhum conteúdo de `examples.md` foi parar em `SKILL.md`
- [ ] Nenhuma skill nova foi criada sem antes verificar que uma equivalente não existe nas 52 já catalogadas em `CLAUDE.md`

## Completude sem enchimento

- [ ] Cada seção tem substância real — nenhuma seção poderia ser copiada para qualquer outro projeto sem alteração
- [ ] Nenhum item genérico ("siga boas práticas", "documente adequadamente") sem a regra específica por trás
- [ ] Extensão do documento é proporcional ao que precisa ser dito — completude não significa volume

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Reli o documento do zero como se fosse a primeira vez, verificando se faz sentido sem contexto adicional da conversa
- [ ] Se algo ficou incerto ou incompleto, isso foi sinalizado explicitamente, não omitido
