# Standard — Testes

Fonte única de verdade sobre estratégia de teste neste projeto. Skills como `[[../skills/qa/SKILL]]`
referenciam este documento em vez de redefinir a regra.

## Estado real do projeto

`jarvis-os/` (monorepo TS) **não tem suite de teste automatizada hoje** — é uma lacuna real, não
uma omissão de documentação. Workflows N8N são validados via `n8n_validate_workflow`/
`n8n_test_workflow` do MCP (ver skill global `n8n-validation-expert`), não por suite de teste
tradicional.

## Regra para código novo em `jarvis-os/`

- Lógica de negócio isolada em função pura testável (não presa a `Express`/`Socket.io`/React
  diretamente) para permitir teste unitário futuro sem reescrever a lógica.
- Toda função que trata dado externo (payload de webhook, resposta de API) deve ter validação
  `zod` — que funciona como uma forma de teste de contrato em tempo de execução.
- Ao adicionar a primeira suite de teste automatizada, priorizar: (1) validação de schema Zod,
  (2) lógica de `DataState<T>` (garantir que upstream inacessível produz `error`, nunca dado
  fabricado — já validado manualmente uma vez, mas não automatizado), (3) rotas de autenticação.

## Regra para workflow N8N

- Validar com `n8n_validate_workflow` (profile completo) antes de qualquer ativação.
- Testar com dado de entrada real via `n8n_test_workflow` antes de considerar pronto.
- Nunca ativar um workflow em produção sem ao menos um teste manual ponta a ponta.

## Pirâmide de teste (referência para quando a suite automatizada existir)

Unitário (lógica isolada) > Integração (módulo com dependência real controlada) > E2E
(fluxo completo). Não investir em E2E antes de ter cobertura unitária básica da lógica crítica.

## O que não é negociável

- Nenhum código novo que trata dado sensível (financeiro, tenant) é considerado "pronto" sem
  verificação manual explícita do comportamento, mesmo sem suite automatizada.
