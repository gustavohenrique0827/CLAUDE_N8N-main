# Standard — Documentação

Fonte única de verdade sobre como documentar neste projeto. `[[../skills/documentation/SKILL]]`
referencia este documento em vez de redefinir a regra.

## Hierarquia de documentação deste projeto

1. `CLAUDE.md` (raiz do repositório) — regras do projeto N8N/JARVIS, não muda com frequência.
2. `.claude/context/*.md` — verdade viva do projeto (arquitetura, roadmap, decisões). Atualizado
   sempre que o estado real muda.
3. `.claude/skills/*/` — conhecimento de especialidade, estável.
4. Comentário em código — só quando o "porquê" não é óbvio pelo código em si.

## Regra de atualização

`context/architecture.md` é atualizado no mesmo commit/sessão em que uma mudança estrutural real
é implementada — nunca fica defasado por mais que o tempo de uma sessão de trabalho.
`context/roadmap.md` é atualizado sempre que um item planejado é construído, bloqueado, ou
desbloqueado.

## Comentário em código

Escrever comentário apenas quando o código não consegue explicar sozinho: uma restrição não
óbvia, um workaround de bug específico, uma decisão que parece errada mas não é. Nunca comentar
o óbvio ("incrementa contador"). Ver `[[../skills/documentation/anti-patterns]]`.

## ADR (Architecture Decision Record)

Toda decisão estrutural relevante vira uma entrada em `context/decisions.md` (formato curto) ou
um ADR completo (`[[../templates/adr]]`) quando a decisão for grande o suficiente para merecer
detalhe — contexto, decisão, porquê, sempre nessa ordem.

## Honestidade como padrão de documentação

Documentação de agente (system prompt) e de qualquer painel de dado sempre declara explicitamente
o que é real vs. planejado/não conectado — nunca documentação "aspiracional" apresentada como
estado atual.
