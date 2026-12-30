# Template: ADR (Architecture Decision Record)

Use para uma decisão arquitetural grande e reversível o suficiente para merecer registro completo,
seguindo `workflows/architecture.md`. Formato espelha `context/decisions.md` (contexto → decisão →
porquê) — a entrada em `decisions.md` deve ficar curta e referenciar este ADR completo quando ele
existir. Exemplo real deste tamanho de decisão: D1 (sub-workflow por agente) ou D5 (Redis pub/sub
como event bus do V3).

```markdown
# ADR-{{numero}}: {{título curto da decisão}}

**Data**: {{AAAA-MM-DD}}
**Status**: {{proposto | aceito | substituído por ADR-XXX}}

## Contexto

{{Qual situação forçou esta decisão a ser tomada agora? Qual pedido, problema ou tensão entre
skills/áreas trouxe isto à tona? Ex: "pedido de consolidar 24 workflows em um só" (D1) ou "4
projetos Supabase existem na conta, nenhum obviamente 'da G-TECH'" (D3).}}

## Opções consideradas

1. **{{opção A}}** — {{prós/contras}}
2. **{{opção B}}** — {{prós/contras}}

## Decisão

{{o que foi decidido, em uma frase direta e verificável}}

## Porquê

{{a razão técnica ou de negócio concreta — não "parece melhor", mas o motivo estrutural real. Ex:
"N8N não permite que um nó Agent chame outro Agent como ferramenta — sub-workflow é a única forma
de multi-agente dinâmico hoje" (D1).}}

## Consequências

- **Positivas**: {{o que fica mais simples/seguro/correto}}
- **Negativas/custos aceitos**: {{o que fica mais verboso/lento/limitado como troca consciente}}
- **Raio de impacto**: {{quais workflows/módulos existentes esta decisão afeta retroativamente}}

## Revisão futura

{{sob que condição esta decisão deveria ser reaberta — ex: "revisitar se o N8N passar a suportar
Agent-como-ferramenta nativamente"}}

## Referências

{{link para `context/decisions.md` (entrada curta correspondente) e skill relevante, ex:
`[[../skills/software-architect/SKILL]]`}}
```
