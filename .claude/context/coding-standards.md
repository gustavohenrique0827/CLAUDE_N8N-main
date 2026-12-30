# Padrões de Código

Complementa [[../standards/naming-conventions]], [[../standards/testing-standards]] e
[[../standards/documentation-standards]] — este arquivo é o que é **específico deste projeto**;
os arquivos em `standards/` são as regras cross-cutting reutilizáveis por qualquer skill.

## N8N (workflows)

- **Nomenclatura de workflow**: prefixo `[G-TECH AI OS] Nome Descritivo`, distinto de
  automações de cliente (ex: `[Target AgroTech] Agente Liane`). Nunca remover ou alterar esse
  prefixo em workflows existentes sem pedido explícito.
- **Padrão de agente**: todo especialista novo segue exatamente o padrão descrito em
  [[architecture]] — `Execute Workflow Trigger (Define Below) → AI Agent → Set "Return"`. Não
  criar variações desse esqueleto sem justificativa forte documentada.
- **Ativação**: workflows novos do G-TECH AI OS nascem **inativos**. Ativação é decisão explícita
  do usuário — nunca ativar automaticamente ao final de uma criação/edição.
- **Credenciais**: nunca inserir API keys diretamente em nós. Sempre usar o sistema de
  credenciais nativo do N8N, e nunca expor o conteúdo de uma credencial em resposta, log ou
  workflow exportado.
- **Filtros de tenant/segurança**: quando um nó de dado tiver um filtro de segurança (ex:
  `tenant_id` no Axis), o filtro é **sempre hardcoded no nó**, nunca `$fromAI` ou qualquer valor
  controlável pelo modelo.
- **Antes de qualquer chamada MCP**: consultar a skill `n8n-mcp-tools-expert` (regra do
  `CLAUDE.md` do projeto, não apenas sugestão).

## TypeScript (`jarvis-os/`)

- **Strict mode** habilitado nos três workspaces (`packages/shared`, `backend`, `frontend`) —
  não desabilitar `strict` ou adicionar `any` para contornar erro de tipo; resolver o tipo
  corretamente ou usar `unknown` com narrowing.
- **Validação de fronteira**: toda entrada externa (body de requisição HTTP, payload de socket,
  resposta de API externa) passa por `zod` antes de ser tratada como confiável. Não confiar em
  tipagem TS sozinha para dado que cruza uma fronteira de rede.
- **`DataState<T>`** (`live | stale | error | unavailable`) é o único formato permitido para
  qualquer valor exibido no dashboard que venha de uma fonte externa (N8N, Axis, WAHA). Não criar
  um caminho de código alternativo que permita um número aparecer sem passar por esse tipo —
  essa é a regra estrutural mais importante do `jarvis-os/`, verificada com smoke test.
- **Segredos**: só existem em `backend/.env` — nunca em código, nunca em resposta HTTP para o
  frontend, nunca logados via `pino`.
- **Build order**: `packages/shared` sempre builda antes de `backend`/`frontend` (eles consomem
  os tipos gerados). Scripts da raiz já respeitam essa ordem — não pular etapas manualmente.
- **Logging**: `pino`/`pino-http`, estruturado, nunca `console.log` em código de produção do
  backend.

## Geral (aplica-se a ambas as camadas)

- Nenhuma automação envia mensagem, cobrança ou ação irreversível sem confirmação do usuário
  quando o fluxo tiver esse potencial.
- Nenhuma feature nova é construída "porque o spec eventual pede" sem confirmação — ver
  [[roadmap]] e [[decisions]].
- Simplicidade antes de generalização: um fluxo linear e legível vale mais que uma abstração
  antecipada para um caso hipotético.
