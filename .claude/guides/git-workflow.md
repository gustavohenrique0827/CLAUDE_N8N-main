# Guia — Git Workflow

## Estado real deste projeto

**Não há repositório git inicializado** na raiz de `CLAUDE_N8N` no momento em que este guia foi
escrito (ver `[[../context/stack.md]]`). Antes de qualquer comando destrutivo ou de inicialização,
confirmar com o usuário — nunca assumir que "inicializar git" é um pedido implícito.

## Como inicializar (quando solicitado explicitamente)

```bash
git init
# criar .gitignore cobrindo: node_modules/, jarvis-os/backend/.env, dist/, build/,
# qualquer arquivo com segredo real (mcp.json com API key, se aplicável)
git add <arquivos específicos, nunca -A às cegas>
git commit -m "Initial commit"
```

**Nunca** adicionar `mcp.json`/mcp.json com API key real, ou `backend/.env` preenchido, ao
primeiro commit — verificar `git status` antes de qualquer `git add` amplo.

## Convenção de commit (para quando o git existir)

Mensagens curtas, no imperativo, focadas no "porquê" — seguir `[[../standards/git-commit-standards]]`
para a regra completa.

## Convenção de branch (para quando o git existir)

- `main` como branch estável.
- Branch de feature nomeada por escopo (`feature/nome-descritivo`), nunca por data ou iniciais.
- Merge só depois de validar build/typecheck do `jarvis-os/` (quando aplicável) ou validação do
  workflow N8N (`n8n_validate_workflow`).

## Pull Request

Usar `[[../templates/pull-request]]` como estrutura padrão assim que o fluxo de PR existir.

## O que nunca commitar

- `backend/.env` preenchido.
- Qualquer API key (N8N, Supabase, WAHA, OpenAI) em texto plano.
- `node_modules/`, `dist/`, `build/`.
