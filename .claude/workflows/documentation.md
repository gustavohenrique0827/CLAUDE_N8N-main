# Workflow: Documentação

## Quando usar

Uma entrega técnica precisa de documentação nova ou atualizada — `context/decisions.md` depois de
uma decisão arquitetural, `context/roadmap.md` depois de concluir/desbloquear um item, um guia em
`guides/`, ou a própria biblioteca `.claude/` (skill, workflow, template, checklist) precisando de
ajuste. Não use isto para escrever um ADR completo (`templates/adr.md`) ou uma RFC
(`templates/rfc.md`) isoladamente — aqueles têm workflow próprio dentro de `architecture.md`
quando a decisão é grande o bastante para merecer o formato longo.

## Pré-requisitos

- Você sabe qual arquivo de `context/` é a fonte de verdade do assunto que está documentando —
  nunca duplicar informação que já existe em outro arquivo de contexto (`.claude/CLAUDE.md`,
  "Regra de não-duplicação").
- Se a documentação é sobre código (`jarvis-os/`), você já implementou e validou a mudança —
  documentação não antecede a entrega real neste projeto.
- Você conhece `standards/documentation-standards.md` — regras cross-cutting de estilo que se
  aplicam a qualquer texto técnico escrito aqui.

## Passo a passo

1. **Identificar o arquivo certo antes de criar um novo.** Pergunta central: essa informação é
   "verdade viva do projeto" (`context/`), regra cross-cutting reutilizável (`standards/`),
   processo ponta-a-ponta (`workflows/`), estrutura reutilizável (`templates/`), ou conhecimento
   especializado (`skills/`)? Cada tipo de conteúdo tem exatamente um lugar correto.
2. **Atualizar `context/decisions.md`** sempre que a entrega envolveu uma escolha arquitetural
   nova — formato curto: contexto → decisão → porquê, seguindo o padrão de D1-D10 já registrado
   lá. Se a decisão é grande e reversível, considere também um ADR completo
   (`templates/adr.md`) referenciado a partir da entrada curta.
3. **Atualizar `context/roadmap.md`** sempre que a entrega concluiu ou desbloqueou um item — mover
   da lista "planejado, não construído" para "já construído", ou atualizar o bloqueio registrado
   se ele foi parcialmente resolvido.
4. **Escrever comentário de código só quando ele explica o "porquê", nunca o "o quê"** — um
   comentário que só repete o nome da função é uma violação direta de
   `standards/documentation-standards.md`.
5. **Se a documentação é sobre a própria biblioteca `.claude/`** (nova skill, workflow, template,
   checklist): siga a anatomia fixa descrita em `.claude/CLAUDE.md` — não inventar variação de
   nome de arquivo, não misturar conteúdo de papéis diferentes (ex: colocar checklist dentro de
   `SKILL.md`).
6. **Referenciar em vez de copiar.** Se o conteúdo já existe em `context/` ou `standards/`, o novo
   texto usa `[[nome-do-arquivo]]` — nunca copia o parágrafo inteiro. Isso evita que uma mudança de
   stack exija editar múltiplos arquivos espalhados.
7. **Para guias de processo real do projeto** (ex: deploy, setup de ambiente): escrever em
   `guides/`, sempre específico ao projeto (comandos reais, URLs reais quando não sensíveis) — nunca
   um how-to genérico que serviria para qualquer projeto N8N.
8. **Revisar terminologia**: JARVIS, G-TECH AI OS, Axis, WAHA, Diretoria Executiva, Gerências —
   usados exatamente como em `context/architecture.md`, nunca um sinônimo novo.
9. **Nunca documentar um segredo real** (API key, token) mesmo como exemplo — use placeholder
   (`{{sua_api_key}}`) mesmo em documentação interna.

## Skills envolvidas

- `[[../skills/documentation/SKILL]]` — lidera sempre.
- `[[../skills/software-architect/SKILL]]` — se a documentação registra uma decisão estrutural.
- `[[../skills/product/SKILL]]` — se a documentação atualiza roadmap/prioridade.

## Critérios de conclusão

- A informação vive no arquivo certo (`context/`, `standards/`, `workflows/`, `templates/`,
  `skills/`), sem duplicação com outro arquivo existente.
- `context/decisions.md` e/ou `context/roadmap.md` atualizados se a entrega original os afetava.
- Nenhum segredo real aparece no texto, nem como exemplo.
- Terminologia consistente com `context/architecture.md`.
- Referências usam `[[...]]` em vez de cópia de conteúdo já existente em outro arquivo.

## Armadilhas comuns

- Criar um novo arquivo de contexto para algo que já cabe em um existente, fragmentando a "verdade
  viva" do projeto em lugares demais.
- Copiar um parágrafo inteiro de `context/architecture.md` para uma skill em vez de referenciá-lo —
  na próxima mudança de arquitetura, alguém vai esquecer de atualizar a cópia.
- Documentar um módulo do roadmap como "construído" quando na verdade só uma parte foi entregue —
  ver `new-module.md` para o cuidado de granularidade nesse caso.
- Inventar uma variação de nome de arquivo dentro de uma skill (`SKILL_v2.md`) em vez de seguir a
  anatomia fixa de 8 arquivos.
- Deixar um exemplo de credencial com formato realista demais (ex: parecendo uma API key válida) —
  mesmo fictício, prefira um placeholder óbvio.
