# Checklist — Security (processo, por fase)

Este checklist é o processo de entrega de uma mudança de segurança, fase a fase. Para a lista
operacional rápida específica deste projeto (credenciais nomeadas, IDs, números reais), usar
[[../../checklists/security]] no momento da revisão final.

## Fase 1 — Modelagem de ameaça

- [ ] Identifiquei o ativo protegido (segredo, dado de tenant, ação irreversível) antes de desenhar
  o controle.
- [ ] Identifiquei o atacante mais provável para esta superfície (usuário curioso, agente de IA
  induzido por prompt injection, chamada direta à API ignorando o frontend).
- [ ] Considerei o caminho de ataque mais fácil, não só o mais sofisticado.
- [ ] Confirmei se o dado envolvido é de cliente ou interno (D3) antes de desenhar qualquer acesso.

## Fase 2 — Inventário de segredos e credenciais

- [ ] Listei todo segredo tocado pela mudança (API key, token, connection string).
- [ ] Confirmei que cada um vive no sistema de credenciais N8N ou em `.env` do backend — nenhum em
  código, prompt de nó, ou comentário.
- [ ] Para credencial N8N reutilizada, confirmei explicitamente qual projeto/instância ela aponta
  (nunca assumir pelo nome).

## Fase 3 — Desenho do controle

- [ ] Todo limite de isolamento (tenant, cliente vs. interno) é hardcoded no nó/query, nunca
  `$fromAI` ou equivalente controlável pelo modelo.
- [ ] Toda verificação de autenticação/autorização acontece no servidor (middleware/nó), nunca só
  na UI.
- [ ] Toda ação irreversível (mensageria, cobrança, ativação de workflow) tem passo de confirmação
  humana explícita desenhado antes da implementação, não adicionado depois.
- [ ] Rate limiting desenhado para toda rota pública nova.

## Fase 4 — Implementação

- [ ] Validação de entrada (`zod` ou equivalente) implementada em toda fronteira de rede tocada.
- [ ] Logging não registra segredo, token, cookie ou corpo bruto de requisição autenticada.
- [ ] Mensagens de erro voltadas ao usuário final não vazam detalhe interno (nome de tabela,
  tenant, stack trace).

## Fase 5 — Teste ativo do bloqueio

- [ ] Tentei o acesso indevido (tenant errado, sem sessão, sem token) e confirmei que falha —
  não apenas li a configuração do controle.
- [ ] Testei o caminho de contornar a UI e chamar a API/webhook diretamente.
- [ ] Para mensageria, testei apenas contra o número/conta do próprio Gustavo, nunca contra
  destinatário real de terceiro.

## Fase 6 — Revisão e auditoria

- [ ] Revisão cruzada feita com [[../code-review/SKILL]] antes de considerar pronto.
- [ ] `n8n_audit_instance` rodado após a mudança, achados lidos e tratados (ou explicitamente
  aceitos com justificativa).
- [ ] Mudança registrada em `context/decisions.md` se envolve uma escolha de segurança nova ou
  reversão de uma anterior.

## Fase 7 — Pós-deploy

- [ ] `list_executions`/logs verificados nos primeiros ciclos para confirmar ausência de erro
  vazando dado sensível.
- [ ] Nenhuma credencial nova ficou "solta" sem uso claro após a mudança.
