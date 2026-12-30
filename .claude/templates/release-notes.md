# Template: Notas de Versão

Use ao final de um lote de entregas relevante (ex: um conjunto de agentes novos, uma versão
publicada do `jarvis-os/` na EasyPanel) para comunicar ao usuário o que mudou de forma agregada,
seguindo o mesmo princípio de honestidade de estado usado no resto do projeto (D8) — nunca listar
algo como "pronto" se só está parcialmente funcional.

```markdown
# G-TECH AI OS — {{data ou identificador do lote}}

## Novo
- {{Nome do agente/feature}} ({{ID do workflow, se N8N}}) — {{1 frase do que ele faz de fato,
  capacidade real, não aspiracional}}

## Corrigido
- {{bug corrigido}} — causa raiz: {{breve}}

## Mudado
- {{comportamento alterado, se houver — deixar claro que não é refatoração silenciosa}}

## Estado de ativação (N8N)
- Ativos: {{lista de workflows ativados nesta entrega, com confirmação do usuário registrada}}
- Inativos aguardando decisão: {{lista}}

## Estado de deploy (`jarvis-os/`)
{{deployado em produção / build local limpo, deploy pendente — nunca declarar "em produção" sem
ter passado pelo checklist de `checklists/deploy.md`}}

## Limitações conhecidas nesta versão
{{ex: STT sem suporte no Firefox, streaming desabilitado, anexos apenas preview — comunicado, não
escondido}}

## Pendências para o próximo lote
{{o que ficou fora do escopo desta entrega, referenciando context/roadmap.md se aplicável}}
```
