# Recursos — Performance

Ferramentas, comandos, bibliotecas, MCPs e referências relevantes para trabalho de performance
neste projeto.

## Skills globais N8N (`~/.claude/skills/`) a combinar sempre que a otimização toca N8N

- `n8n-mcp-tools-expert` — consultar **antes** de qualquer chamada MCP (regra do
  `CLAUDE.md` raiz do projeto, não apenas sugestão).
- `n8n-workflow-patterns` — padrões de fan-out, batching, `batchSize`, otimização de nós — a
  autoridade em "como paralelizar/batchear corretamente" no N8N.
- `n8n-code-javascript` — modos "Run Once for Each Item" vs. "Run Once for All Items",
  `pairedItem`, performance de nós Code.
- `n8n-validation-expert` — interpretar warnings de validação após uma mudança de otimização.
- `n8n-agents` — desenho de tools/memória do Agent; relevante ao avaliar custo de token e
  latência de tool-calling.
- `n8n-expression-syntax` — seção sobre se expressões complexas custam performance.

## Ferramentas MCP `n8n-mcp` úteis para profiling

- `n8n_list_workflows` / `n8n_get_workflow` — inspecionar estrutura antes de otimizar.
- `n8n_executions` / `get_execution` — tempo de execução e por nó, base do profiling de
  workflow.
- `n8n_validate_workflow` / `validate_workflow` — garantir que a otimização não quebrou a
  configuração do nó.
- `n8n_test_workflow` — validar comportamento após a mudança sem afetar produção
  indevidamente.

Sempre consultar `n8n-mcp-tools-expert` para o formato correto de parâmetros antes de chamar
qualquer uma dessas.

## Ferramentas de profiling — frontend (`jarvis-os/frontend`)

- Chrome DevTools → aba **Performance**: gravação de interação real, identifica frames longos,
  scripting vs. rendering vs. painting.
- **Lighthouse** (integrado ao DevTools ou CLI `npx lighthouse <url>`): Core Web Vitals, LCP,
  INP, CLS, oportunidades de otimização.
- React DevTools → aba **Profiler**: identifica re-renders desnecessários em componentes React.
- `@react-three/fiber`/`drei` — usar `<Perf />` (r3f-perf) ou o próprio DevTools para medir FPS
  da cena 3D durante desenvolvimento (avaliar adicionar como dependência de dev se necessário).

## Ferramentas de profiling — backend (`jarvis-os/backend`)

- `pino`/`pino-http` — latência de requisição já vem estruturada nos logs; usar para medir
  overhead de relay sem instrumentação adicional.
- `console.time`/`console.timeEnd` — apenas em ambiente de desenvolvimento, nunca em produção
  (ver [[../../context/coding-standards]], `pino` é o logger de produção, não `console.log`).
- Node `--prof`/`--inspect` (Chrome DevTools remoto) para profiling de CPU do processo, se um
  gargalo de processamento local for suspeitado.

## Ferramentas de profiling — banco (Axis/Supabase, Postgres)

- `EXPLAIN ANALYZE` diretamente via SQL — a ferramenta definitiva para validar uso de índice e
  custo real de uma query.
- Painel do Supabase (Database → Query Performance) para identificar queries lentas
  recorrentes, se acesso ao projeto Axis estiver disponível.
- Consultar skill `database` para modelagem/índices — `performance` foca em medir e decidir se
  vale otimizar, `database` foca em como estruturar a mudança corretamente.

## Bibliotecas relevantes do stack (ver [[../../context/stack]] para a lista completa)

- `zustand` (frontend) — estado global leve; evitar re-renders amplos é responsabilidade de
  como os stores são fatiados/selecionados.
- `axios` (backend) — cliente HTTP para o relay ao N8N; timeout e retry configuráveis afetam
  percepção de latência.
- `express-rate-limit` — já presente no stack; relevante tanto para segurança quanto para
  proteger o backend de sobrecarga.

## Referências externas

- web.dev/vitals — definição oficial e thresholds de Core Web Vitals (usar como referência,
  validar os budgets de [[quality]] contra a versão mais recente ao revisar).
- Postgres `EXPLAIN` documentation — leitura de planos de execução.
- Documentação oficial N8N sobre `Split In Batches` e execução de sub-workflows — para desenho
  correto de paralelismo/batching.

## Quando pedir apoio de outra skill

- Gargalo é em query mal modelada (não só falta de índice) → `database`.
- Lentidão percebida é falta de feedback visual (loading state), não lentidão real →
  `ui-design`/`frontend`.
- Otimização de custo de infraestrutura (CPU/memória do EasyPanel) além do que o código
  permite → `devops`.
- Dúvida sobre se uma mudança quebrou algo → `qa` para desenhar a validação.
