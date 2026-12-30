# Template: Pull Request

Use quando `jarvis-os/` (ou o restante do repositório) tiver controle de versão Git inicializado e
um PR fizer sentido como unidade de revisão. **Nota importante**: hoje este repositório não tem
git inicializado na raiz (`context/stack.md`) — confirme com o usuário antes de assumir que existe
um fluxo de PR real; até lá, use este template apenas como estrutura de comunicação da mudança.

```markdown
## O que muda

{{1-3 frases — o quê, não o porquê extenso (isso vai na próxima seção)}}

## Por quê

{{o problema real que motivou a mudança — feature pedida, bug, decisão arquitetural}}

## Camada afetada
- [ ] N8N (workflow(s): {{nome + ID}})
- [ ] `jarvis-os/backend`
- [ ] `jarvis-os/frontend`
- [ ] `packages/shared`
- [ ] Documentação (`context/`, `.claude/`)

## Como testar
1. {{passo}}
2. {{passo}}

## Checklist
- [ ] `npm run build` limpo (ordem `shared → backend → frontend`), se tocou `jarvis-os/`
- [ ] Workflow(s) N8N validados (`n8n_validate_workflow`) e testados, se tocou N8N
- [ ] Nenhum segredo exposto (código, log, bundle do frontend)
- [ ] `tenant_id` continua hardcoded onde já era (D4), se tocou Axis
- [ ] `DataState<T>` continua sendo o único caminho de dado externo no dashboard, se tocou UI
- [ ] `context/decisions.md`/`context/roadmap.md` atualizados, se aplicável
- [ ] Workflow(s) N8N novos nascem inativos; nenhuma ativação automática

## Riscos conhecidos
{{qualquer limitação ou trade-off que o revisor deveria saber}}
```
