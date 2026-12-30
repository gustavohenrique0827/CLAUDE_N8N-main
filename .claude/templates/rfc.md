# Template: RFC (Proposta de Mudança Estrutural)

Use para uma mudança grande **ainda em aberto** — não decidida — que precisa ser apresentada ao
usuário antes de virar decisão, seguindo `workflows/architecture.md` e a regra de ouro do projeto
de nunca tratar um prompt dump como aprovação implícita. Diferente do ADR (que registra o que já
foi decidido), a RFC existe para propor e comparar. Exemplo real de escopo deste tamanho: o
barramento de eventos Redis pub/sub do JARVIS OS V3 (D5, ainda sem design de canais/formato de
mensagem).

```markdown
# RFC: {{título da proposta}}

**Autor/proponente**: {{Claude, a pedido de Gustavo | Gustavo}}
**Data**: {{AAAA-MM-DD}}
**Status**: em aberto — aguardando decisão

## Resumo

{{2-3 frases — o que está sendo proposto e por quê, sem detalhe de implementação ainda}}

## Motivação

{{o problema real que esta mudança resolveria. Referenciar `context/roadmap.md` se for um
bloqueio de módulo planejado, ou `context/vision.md` se for parte da visão "Autonomous Company".}}

## Proposta detalhada

{{descrição da mudança em nível de arquitetura — componentes novos, fluxo de dado, quem
publica/consome, com diagrama/fluxo textual se ajudar}}

## Alternativas consideradas

1. **{{alternativa A}}** — {{por que foi ou não descartada}}
2. **{{alternativa B}}** — {{...}}

## Impacto no que já existe

- Workflows/módulos afetados: {{lista}}
- Skills/áreas envolvidas: {{lista com `[[../skills/<nome>/SKILL]]`}}
- Decisões já registradas que esta proposta tensiona ou depende (`context/decisions.md`):
  {{ex: "depende de D5 (Redis pub/sub) já decidido mas sem design"}}
- Dado necessário que ainda não existe/não está conectado: {{lista — mesma lógica de bloqueio de
  `context/roadmap.md`}}

## Perguntas em aberto para o usuário

- {{pergunta 1 — algo que só Gustavo pode decidir, ex: escopo, prioridade, tolerância a risco}}
- {{pergunta 2}}

## Próximo passo se aprovado

{{vira um ADR em `templates/adr.md` e entra no roadmap; quebra em lotes verificáveis seguindo
`.claude/CLAUDE.md` "Como lidar com projetos grandes" — não uma reescrita de uma vez só}}
```
