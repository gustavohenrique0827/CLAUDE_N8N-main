# Standard — Git e Commits

Este projeto **não tem repositório git inicializado** hoje (ver `context/stack.md`, "Sem controle
de versão"). Este documento define (1) como proceder enquanto não há git, e (2) a convenção a
adotar no dia em que for inicializado — para não improvisar um padrão inconsistente quando isso
acontecer.

## Estado atual — sem git

- Nenhuma operação de commit/push é possível ou deve ser simulada hoje.
- Antes de qualquer sugestão de "vamos commitar isso", confirmar explicitamente com o usuário se
  ele quer inicializar um repositório git primeiro — não é uma decisão a tomar silenciosamente.
- Enquanto não há git, versionamento de decisão vive em `context/decisions.md` (log vivo) —
  qualquer mudança estrutural relevante é registrada lá, não assumida como "vai estar no commit".

## Quando o usuário decidir inicializar git

### Setup inicial

1. `git init` na raiz de `CLAUDE_N8N/`.
2. Criar `.gitignore` cobrindo, no mínimo: `node_modules/`, `jarvis-os/**/dist/`,
   `jarvis-os/**/.env`, `jarvis-os/**/*.local`, `.DS_Store`. O `.env` do backend contém segredos
   reais (`N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`, `WAHA_API_KEY`) e **nunca** pode ser
   versionado.
- [ ] Confirmar que nenhum arquivo já presente no diretório (ex: `.env` preenchido) seria
  capturado pelo primeiro `git add` antes do `.gitignore` existir.
- [ ] `mcp.json`/`.mcp.json` (credencial N8N) entram no `.gitignore` também, salvo se o usuário
  confirmar explicitamente que quer versionar a configuração sem a API key real.

### Convenção de mensagem de commit (a adotar a partir da inicialização)

Formato: `tipo: descrição curta no imperativo`, corpo opcional explicando o "porquê".

Tipos:
- `feat` — nova capacidade (novo agente N8N, nova tela, novo endpoint)
- `fix` — correção de comportamento incorreto
- `refactor` — mudança estrutural sem alterar comportamento observável (ver
  `[[../skills/refactoring/anti-patterns]]`)
- `docs` — mudança em `.claude/`, `context/`, `README`, comentários
- `chore` — dependência, configuração, tarefa de manutenção sem impacto funcional
- `n8n` — mudança de workflow exportado/documentado (quando workflows passarem a ser versionados
  como JSON no repositório, se essa decisão for tomada)

Exemplos:
```
feat: adicionar Gerência de Produto como ferramenta do CPO AI
fix: corrigir filtro de tenant_id ausente no node supabaseTool de leads
docs: registrar decisão D11 sobre event bus Redis em context/decisions.md
```

### Regras fixas (herdadas da política geral do Claude Code neste projeto)

- Nunca commit automático sem pedido explícito do usuário.
- Sempre criar um commit novo em vez de `--amend`, salvo pedido explícito.
- Nunca `--no-verify`, `--no-gpg-sign`, force push para branch principal sem pedido explícito e
  aviso claro do risco.
- Nunca `git add -A`/`git add .` — adicionar arquivos por nome para evitar capturar `.env` ou
  segredo por engano.
- Mensagens de commit descrevem o "porquê" da mudança, não só o "o quê" — o diff já mostra o quê.

## Branches (quando aplicável)

- `main` como branch principal única enquanto o projeto for de um usuário só sem equipe.
- Se e quando houver colaboração, branch por feature nomeada `feat/nome-curto` ou
  `fix/nome-curto` — decisão a formalizar aqui quando o caso surgir, não antes.

## Workflows N8N e versionamento

- Workflows N8N hoje vivem apenas na instância (não como arquivo JSON no repositório). Se essa
  decisão mudar (exportar workflows para versionamento em git), registrar a decisão em
  `context/decisions.md` antes de adotar, e nunca incluir credencial resolvida no JSON exportado.
