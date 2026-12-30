# Guia — Claude Code neste projeto

## Como este projeto usa Claude Code

O Claude Code opera neste repositório com três camadas de conhecimento:

1. **`CLAUDE.md` da raiz do repositório** — regras específicas de N8N/JARVIS (URL da instância,
   diretrizes de segurança, quando não executar fluxo automaticamente).
2. **`.claude/CLAUDE.md`** (este pacote) — como usar a biblioteca de skills, contexto, workflows.
3. **Skills globais `~/.claude/skills/`** — 14 skills especializadas em N8N
   (`n8n-mcp-tools-expert`, `n8n-agents`, `n8n-workflow-patterns`, etc.), instaladas uma vez para
   qualquer projeto que use N8N.

## MCP configurado

`n8n-mcp` conecta Claude à API da instância N8N (`.mcp.json`/`mcp.json` na raiz — ver
`[[mcp-server-configuration]]`). Ferramentas disponíveis: `n8n_list_workflows`,
`n8n_create_workflow`, `n8n_update_partial_workflow`, `n8n_validate_workflow`, `n8n_executions`,
entre outras.

## Ordem de consulta recomendada para qualquer tarefa

1. `.claude/context/` — entender o estado real do projeto antes de agir.
2. Skill local relevante em `.claude/skills/<nome>/` — abordagem e critério de qualidade.
3. Skill global `n8n-*` — se a tarefa envolver criar/editar workflow, node ou expressão N8N.
4. `.claude/workflows/<processo>.md` — passo a passo do tipo de tarefa (nova feature, bug fix,
   etc.).

## Hooks automáticos

Hooks em `~/.claude/settings.json` disparam skills N8N automaticamente antes/depois de operações
MCP (criar workflow, validar, etc.) — não é necessário invocá-las manualmente na maioria dos
casos, mas é bom saber que existem para entender por que uma skill "aparece" no meio de uma tarefa.

## Boas práticas específicas deste projeto

- Sempre verificar workflows existentes (`n8n_list_workflows`) antes de criar um novo, para evitar
  duplicata.
- Nunca ativar um workflow do G-TECH AI OS automaticamente — ativação é decisão do usuário.
- Nunca incluir a API key do N8N em resposta, log ou arquivo de exemplo.
