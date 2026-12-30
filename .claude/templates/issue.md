# Template: Issue (Bug/Melhoria)

Use ao registrar um problema encontrado — em N8N ou `jarvis-os/` — antes de investigar
(`workflows/bug-fix.md`) ou corrigir com urgência (`workflows/hotfix.md`). Sem tracker formal
neste projeto (sem CI/CD, sem git inicializado na raiz) — este template serve para estruturar o
relato mesmo que fique só na conversa ou em um arquivo local.

```markdown
# Issue: {{título curto e específico}}

## Camada
- [ ] N8N — workflow: {{nome + ID, se conhecido}}
- [ ] `jarvis-os/backend`
- [ ] `jarvis-os/frontend`
- [ ] Integração entre camadas (webhook, credencial, `.env`)

## Severidade
- [ ] Crítico — produção afetada agora (usar `workflows/hotfix.md`)
- [ ] Alto — funcionalidade quebrada, sem afetar produção ativa
- [ ] Médio/Baixo — usar `workflows/bug-fix.md` no ritmo normal

## Comportamento esperado
{{o que deveria acontecer}}

## Comportamento observado
{{o que de fato acontece}}

## Evidência
{{ID de execução N8N (`n8n_get_execution`), log `pino`, print de tela, ou passo a passo de
reprodução — nunca "corrigir" um bug sem evidência concreta}}

## Passos para reproduzir
1. {{passo}}
2. {{passo}}

## Hipótese inicial de causa raiz
{{se já há uma suspeita — prompt mal escrito, ferramenta mal configurada, dado vazio no Axis,
credencial errada, expressão N8N incorreta}}

## Impacto em regras do projeto
- [ ] Envolve dado de tenant/cliente cruzado (D3/D4)?
- [ ] Envolve mensageria que pode ter disparado indevidamente (D10)?
- [ ] Workflow afetado estava ativo em produção?
```
