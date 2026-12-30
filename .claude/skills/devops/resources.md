# Resources — DevOps

## Referências internas

- `[[../../context/stack]]` — estado real: sem CI/CD, sem git inicializado, deploy manual,
  variáveis de ambiente definitivas em `jarvis-os/.env.example`.
- `[[../../checklists/deploy]]` — checklist operacional completo de deploy (workflow N8N e
  `jarvis-os/`), incluindo smoke test e rollback.
- `jarvis-os/DEPLOY_EASYPANEL.md` — processo de deploy passo a passo, fonte única de verdade do
  processo real.
- `[[../security/SKILL]]` — fronteira compartilhada de gestão de segredo em ambiente de deploy.
- `[[../qa/SKILL]]` — o que validar antes/depois do deploy; DevOps decide onde essa validação
  rodaria automaticamente no futuro.
- `[[../code-review/SKILL]]` — revisão da mudança que está sendo deployada.

## Skills globais N8N relevantes

- `n8n-self-hosting` — provisionamento completo de um servidor N8N novo via Docker Compose/Caddy;
  usar quando a tarefa for instalar N8N do zero, não apenas operar o `jarvis-os/`.
- `n8n-mcp-tools-expert` — antes de qualquer operação MCP relacionada a versão/execução de
  workflow durante deploy.

## Ferramentas MCP

- `n8n_workflow_versions` — histórico de versão de workflow para rollback.
- `n8n_executions` / `get_execution` — diagnóstico pós-deploy.
- `n8n_audit_instance` — auditoria de configuração da instância após mudança estrutural.

## Ferramentas de stack

- Docker / Docker Compose — empacotamento e execução dos três workspaces.
- `pino`/`pino-http` — logging estruturado do backend.
- EasyPanel — plataforma de hospedagem (N8N, WAHA, `jarvis-os/`).

## Leitura de referência

- Documentação oficial do Docker Compose — multi-stage build para monorepos npm workspaces.
- "The Twelve-Factor App" — configuração via ambiente, logs como stream de evento, paridade
  dev/produção — aplicável mesmo sem pipeline formal.
