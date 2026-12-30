# Template: Spec de Feature

Use ao capturar uma feature nova antes de construir — como saída do passo 1-2 de
`workflows/new-feature.md` (reler o pedido, verificar o que já existe). Preencher e confirmar com
o usuário antes de entrar em `EnterPlanMode`, especialmente se a feature tocar um módulo de
`context/roadmap.md`.

```markdown
# Feature: {{nome_curto_descritivo}}

## Pedido original
{{cole aqui o pedido do usuário, sem reinterpretar ainda}}

## Interpretação (o que está sendo construído de fato)
{{1-3 frases isolando o pedido real do que parece implícito}}

## Camada
- [ ] N8N (`{{qual agente/workflow}}`)
- [ ] `jarvis-os/` (`{{frontend | backend | ambos}}`)
- [ ] Ambas

## Já existe algo parecido?
{{resultado de n8n_list_workflows / busca em jarvis-os/ — nome + ID se encontrado, ou "nada
equivalente encontrado"}}

## É um módulo do roadmap?
{{se sim: qual bloqueio está registrado em context/roadmap.md, e se já foi confirmado com o
usuário — se não confirmado, pare e siga workflows/new-module.md}}

## Escopo desta entrega
- Dentro do escopo: {{lista}}
- Fora do escopo (fica para depois): {{lista}}

## Skills líderes
{{1 skill líder + no máximo 2-3 contribuintes, ex: [[../skills/react/SKILL]] lidera,
[[../skills/ui-design/SKILL]] contribui}}

## Critério de pronto
{{o que precisa ser verdade para considerar esta feature concluída — específico, verificável}}

## Riscos/decisões em aberto
{{qualquer trade-off que precisa de confirmação do usuário antes de codar}}
```
