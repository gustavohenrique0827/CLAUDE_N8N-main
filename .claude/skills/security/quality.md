# Quality — Security

## Critérios mensuráveis

- 100% dos segredos usados por workflows N8N vivem no sistema de credenciais nativo — zero
  ocorrência de API key/token em campo de nó, expressão ou comentário (verificável por inspeção
  de export de workflow).
- 100% dos nós com filtro de isolamento (`tenant_id`) usam valor hardcoded — zero ocorrência de
  `$fromAI` ou equivalente controlando esse valor.
- 100% das rotas HTTP sensíveis do backend revalidam sessão no servidor, independente de checagem
  de UI.
- 100% das rotas públicas novas têm rate limiting configurado antes de deploy.
- 100% das ações irreversíveis (mensageria, cobrança, ativação de workflow em produção) passam por
  confirmação humana explícita registrada.
- Zero achado de `n8n_audit_instance` sem tratamento ou justificativa explícita registrada.
- Todo controle de isolamento novo tem teste ativo de bloqueio documentado (tentativa de acesso
  indevido → falha confirmada), não apenas configuração revisada visualmente.

## Sinais de excelência

- Uma auditoria de segurança de terceiro encontraria os mesmos problemas que a própria revisão
  interna já havia identificado e tratado — nada "surpreende" de fora.
- Um incidente de credencial exposta é resolvido por rotação em minutos via N8N, não por uma
  investigação de onde mais o valor foi copiado.
- Ninguém no time consegue lembrar da última vez que um dado de cliente apareceu em contexto
  interno da G-TECH, porque a separação é estrutural, não disciplinar.

## O que NÃO é excelência

- Um controle de segurança que "deveria" funcionar mas nunca foi testado tentando burlá-lo.
- Segredo redigido do log de produção mas ainda presente no log de desenvolvimento/staging.
- Confirmação de ação irreversível reduzida a um clique automático sem leitura real do que está
  sendo confirmado.
- Auditoria (`n8n_audit_instance`) rodada mas cujos achados nunca são revisitados.
