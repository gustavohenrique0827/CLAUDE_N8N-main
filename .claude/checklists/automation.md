# Checklist — Automação (N8N, fora do padrão de agente de IA)

Use ao criar ou editar um workflow N8N que não é um agente de IA — webhook de integração,
polling, automação agendada, fluxo de cliente. Para agentes de IA, use `checklists/ai.md`.
Complementa [[../skills/automation/SKILL]] e as skills globais `n8n-workflow-patterns`/
`n8n-error-handling`.

## Antes de criar

- [ ] Rodei `n8n_list_workflows` (ou equivalente) para confirmar que não existe automação equivalente antes de criar uma nova
- [ ] Identifiquei se é automação do G-TECH AI OS ou automação de cliente (ex: `[Target AgroTech]`) — o prefixo de nome muda
- [ ] Escolhi o padrão de workflow adequado (webhook→processo→resposta, polling, batch) consultando `n8n-workflow-patterns` antes de desenhar do zero
- [ ] Confirmei se a automação envolve mensageria/cobrança — se sim, checklist de segurança (`checklists/security.md`) se aplica junto

## Estrutura do fluxo

- [ ] Fluxo é linear e legível — nenhuma complexidade adicionada sem necessidade real
- [ ] Nome do workflow segue `[G-TECH AI OS] Nome Descritivo` ou o prefixo de cliente correto
- [ ] Nós nativos do N8N usados antes de recorrer a HTTP Request genérico, quando um nó nativo cobre o caso
- [ ] Sub-workflow (`Execute Workflow`) usado para lógica reutilizável entre automações, seguindo `n8n-subworkflows`

## Credenciais e segurança

- [ ] Nenhuma API key hardcoded em nó — sistema de credenciais nativo do N8N usado
- [ ] Credencial correta selecionada para o contexto (Axis vs cliente vs WAHA vs Evolution — Evolution está descontinuada, não usar em fluxo novo)
- [ ] Filtro de tenant/segurança hardcoded no nó quando aplicável, nunca `$fromAI`

## Tratamento de erro

- [ ] Nós críticos (webhook, chamada externa, envio de mensagem) têm saída de erro tratada, não deixam o fluxo falhar silenciosamente
- [ ] Retry (`retryOnFail`) configurado onde uma falha transitória é esperada (chamada de API externa)
- [ ] Erro exposto ao usuário final (resposta de webhook) não vaza detalhe interno sensível
- [ ] Se aplicável, um Error Trigger workflow captura falhas para visibilidade

## Mensageria — risco de ação irreversível

- [ ] Qualquer envio de WhatsApp/e-mail só vai para o número/conta do próprio Gustavo (`5563981123932`), nunca broadcast, salvo autorização explícita — ver D10
- [ ] Fluxo com potencial de cobrança tem confirmação explícita antes de qualquer execução real
- [ ] Testado primeiro contra número/conta de teste do próprio usuário antes de considerar produção

## Expressões e dados

- [ ] Expressões `{{ }}` foram validadas — sem referência quebrada a `$json`/`$node` — usando `n8n-expression-syntax` como referência
- [ ] `batchSize` de nós de loop/paginação é adequado ao volume real, não um valor padrão arbitrário
- [ ] Nós `supabaseTool`/HTTP Request usam `limit` explícito, nunca busca sem limite

## Validação e teste

- [ ] Workflow validado via `n8n_validate_workflow` sem erros pendentes
- [ ] Testado com `n8n_test_workflow` ou execução manual, incluindo pelo menos um caminho de erro
- [ ] `list_executions` checado após teste para confirmar que nenhum dado sensível vazou em erro exposto

## Produção e ativação

- [ ] Workflow nasce inativo — ativação é decisão explícita do usuário, comunicada e confirmada
- [ ] Se é atualização de workflow ativo, ele foi desativado antes da edição e reativado só após confirmar integridade
- [ ] ID do workflow reportado ao usuário ao final para localização rápida

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Confirmei que a automação não mistura dado de cliente com dado interno da G-TECH
- [ ] Qualquer limitação conhecida foi comunicada, não escondida
