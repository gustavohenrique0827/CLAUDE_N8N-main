# Recursos — CRM

Ferramentas, integrações comuns e referências externas relevantes para modelagem e automação de
CRM neste projeto.

## Ferramentas internas do projeto

- **N8N MCP** (`n8n-mcp`) — criação, atualização, ativação e validação de workflows. Consultar
  sempre `n8n-mcp-tools-expert` antes de usar. Ver [[../../context/architecture.md]] para a
  instância (`https://automacao-target-n8n.vr4mar.easypanel.host`).
- **Supabase (Axis/Pluppex)** — projeto `snwkzvgompfgqoqbpihe`, tabelas `leads`, `clientes`,
  `crm_funis`, `crm_pipeline_stages`. Credencial N8N `Supabase account 2`
  (`LlnyeTaPkOeKrk1N`). Nunca confundir com `Supabase account` (`mtsBMHFu2WxeGRXL`), que aponta
  para projeto de cliente.
- **WAHA (WhatsApp)** — canal de notificação padrão validado em produção pelo
  `Autonomous Daily Briefing`. Credencial `WAHA API Key` (`tzcXTWcCFpiiCWE0`,
  `httpHeaderAuth`, header `X-Api-Key`). URL: `https://automacao-target-waha.vr4mar.easypanel.host`.
- **OpenAI** (credencial `HfugilsRXkyxH321`) — para scoring/qualificação assistida por IA quando o
  critério não é puramente estruturado (ex: interpretar texto livre de formulário).

## Skills globais `n8n-*` a combinar sempre que a entrega tocar N8N diretamente

- `n8n-mcp-tools-expert` — antes de qualquer chamada MCP.
- `n8n-workflow-patterns` — padrão de webhook → processo → resposta para captura de lead.
- `n8n-node-configuration` — campos obrigatórios do nó Supabase/Postgres/HTTP Request.
- `n8n-expression-syntax` — mapeamento `{{ }}` entre nós do funil.
- `n8n-agents` — se o scoring ou qualificação usar um AI Agent.
- `n8n-error-handling` — caminho de erro em nó de captura/notificação.
- `n8n-subworkflows` — para centralizar a regra de scoring como sub-workflow reutilizável.
- `n8n-validation-expert` — para interpretar erros de `validate_workflow`.

## Skills locais complementares

- `database` — modelagem de schema, RLS, migrations no Supabase, quando a pergunta é puramente
  estrutural.
- `sales-consultative` / `sdr` — técnica de venda e prospecção, fora do escopo de modelagem de
  funil desta skill.
- `customer-success` — retenção/expansão pós-fechamento, fora do escopo de funil de aquisição.
- `analytics` — métricas agregadas de funil (taxa de conversão por estágio, tempo médio de ciclo)
  quando o pedido é sobre relatório, não sobre desenho de processo.
- `automation` — automação de processo mais ampla, quando o pedido não é especificamente sobre
  funil/pipeline de vendas.

## Referências externas de mercado (conceitos, não ferramentas específicas)

- Metodologias de qualificação de lead consagradas (BANT — Budget, Authority, Need, Timeline;
  MEDDIC para venda B2B complexa) como ponto de partida para desenhar critério de scoring, sempre
  adaptadas ao ciclo de vendas real do negócio — nunca aplicadas cruamente sem entrevista (ver
  [[anti-patterns]], item 9).
- Conceito de "lead scoring preditivo calibrado por histórico" — a prática de validar peso de
  critério contra taxa de conversão real, central em [[quality]], item 2.

## Tabelas Axis relevantes (para referência rápida, detalhe completo em `context/architecture.md`)

| Tabela | Uso nesta skill |
|---|---|
| `leads` | Registro de lead, estágio atual, scoring |
| `clientes` | Lead convertido em cliente |
| `crm_funis` | Definição do(s) funil(is) ativo(s) |
| `crm_pipeline_stages` | Estágios de cada funil, com ordem e critério |
| `tasks` | Tarefas de confirmação humana (ex: confirmar fechamento sinalizado por IA) |
| `finance_entries` | Dado real de fechamento, usado para calibrar scoring |

Todas as consultas via nó `supabaseTool` sobre Axis seguem o padrão do projeto: `getAll`,
`limit 20`, `orderBy created_at.desc`, filtro `tenant_id` fixo no nó.
