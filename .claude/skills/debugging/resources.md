# Recursos — Debugging

Ferramentas, comandos, skills e referências usadas na prática desta skill. Ver [[SKILL.md]] para
quando aplicar cada uma.

## Skills globais N8N (autoridade em sintaxe/configuração — consultar sempre antes de corrigir)

- **`n8n-mcp-tools-expert`** — consulta obrigatória antes de qualquer chamada MCP usada para
  investigar (regra do `CLAUDE.md` raiz do projeto).
- **`n8n-validation-expert`** — interpretar erros/avisos de `n8n_validate_workflow`; distingue
  aviso real de falso-positivo conhecido, evitando que uma investigação persiga um "erro" que na
  verdade é ruído de validação.
- **`n8n-expression-syntax`** — quando o sintoma é uma expressão `{{ }}` que avalia errado; sabe
  os erros comuns de referência a `$json`/`$node`/`$input`.
- **`n8n-error-handling`** — quando a causa raiz aponta para ausência de tratamento de erro (ver
  exemplo 5 em [[examples.md]]) — a correção passa a ser conduzida por essa skill.
- **`n8n-code-javascript`** / **`n8n-code-python`** — sintaxe e comportamento de execução de Code
  nodes, essencial para investigar bugs de ordem de execução ou modo "Run Once for All Items"
  (ver exemplo 6 em [[examples.md]]).
- **`n8n-subworkflows`** — comportamento de `Execute Workflow`/`toolWorkflow`, relevante para
  investigar contrato quebrado entre workflow pai e filho.
- **`n8n-agents`** — comportamento do nó AI Agent, memória e tool-calling, relevante quando o
  sintoma é um Agent "ignorando" uma ferramenta ou memória.

## Ferramentas MCP N8N (`n8n-mcp`) relevantes

- `n8n_executions` — localizar execuções reais recentes de um workflow para reprodução.
- `get_execution` — capturar o `$json` exato produzido por cada nó de uma execução específica;
  principal fonte de evidência primária em N8N.
- `n8n_test_workflow` — disparar execução de teste controlada quando não há execução real
  recente cobrindo o cenário do sintoma.
- `n8n_get_workflow` — obter a definição completa do workflow para mapear a cadeia de nós
  envolvida no sintoma.
- `n8n_validate_workflow` — validação estrutural após aplicar a correção.
- `n8n_list_workflows` — checar se a mesma causa raiz (mesmo padrão de nó/contrato) existe em
  outros workflows do G-TECH AI OS.

## Comandos `jarvis-os/`

- `npm run build` (raiz) — primeiro sinal de erro de tipo/compilação em qualquer workspace.
- `npm run typecheck` — mais rápido para iteração durante o teste de hipóteses em TS.
- `npm run dev:backend` / `npm run dev:frontend` — reprodução manual de rota/componente com log
  estruturado (`pino`) visível em tempo real.

## Skills locais complementares

- **`refactoring`** — se a correção da causa raiz exigir reorganização estrutural além do mínimo
  necessário, essa reorganização vira uma tarefa `refactoring` separada, com sua própria
  baseline — nunca aplicada no mesmo lote da correção de bug.
- **`software-architect`** — se a investigação revelar que a causa raiz é uma limitação
  arquitetural real (não um bug pontual), a decisão sobre o que fazer passa para essa skill.
- **`documentation`** — para registrar a causa raiz revelada em `context/decisions.md` no formato
  correto.
- **`performance`** — se o sintoma inicial parecia bug (lentidão anormal) mas a causa raiz é
  volume/eficiência, não correção, a otimização segue com essa skill.
- **`agents`** — quando o sintoma envolve decisão de design do agente (memória insuficiente,
  ferramenta certa não disponível) em vez de um bug técnico pontual.

## Contexto do projeto (sempre a fonte de verdade primária)

- [[../../context/architecture.md]] — hierarquia real, IDs de workflow, o que é stub deliberado.
- [[../../context/roadmap.md]] — módulos bloqueados, para distinguir bug de limitação honesta.
- [[../../context/decisions.md]] — decisões já tomadas (D1-D10); consultar antes de investigar um
  comportamento que "parece estranho" mas pode já estar documentado como intencional.
- [[../../context/coding-standards.md]] — ciclo desativar/editar/validar/reativar, regras de
  `strict` mode e `DataState<T>`.
- [[../../context/stack.md]] — versões, scripts, limitações técnicas conhecidas (útil para
  descartar hipóteses de bug em comportamento que é, na verdade, limitação documentada, ex: STT
  inconsistente no Safari).

## Referências externas (conceitos gerais de investigação)

- Método científico aplicado a debugging: hipótese falseável → teste isolado → confirmação ou
  refutação — base do processo desta skill, sem ferramenta específica associada.
- Busca binária como estratégia de isolamento: dividir a cadeia de nós/funções ao meio a cada
  teste para localizar o ponto de divergência mais rápido que testar nó a nó sequencialmente.
