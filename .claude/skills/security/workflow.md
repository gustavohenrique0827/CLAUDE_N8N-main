# Workflow — Security

## 1. Identificar a superfície e o ativo protegido
Antes de qualquer controle, nomear o que está sendo protegido: um segredo, um limite de tenant,
uma ação irreversível. Sem isso, "revisar segurança" vira uma lista genérica sem alvo real.

## 2. Modelar a ameaça mínima
Quem tentaria burlar isto e como — usuário curioso, agente de IA induzido por prompt injection,
chamada direta à API ignorando o frontend. Ver "Processo de pensamento" em [[SKILL]].

## 3. Inventariar segredos e credenciais envolvidos
Confirmar explicitamente qual credencial N8N e qual projeto Supabase estão em jogo antes de
desenhar qualquer acesso — nunca assumir pelo nome (ver [[../../context/architecture]]).

## 4. Desenhar o controle
Autenticação/autorização no servidor; filtro de isolamento hardcoded; confirmação humana para
ação irreversível; rate limiting em rota pública. Ver "Padrões obrigatórios" em [[SKILL]].

## 5. Implementar com validação de fronteira
`zod` em toda entrada externa do backend; logging com redaction; mensagem de erro genérica ao
usuário final.

## 6. Testar o bloqueio ativamente
Tentar o acesso indevido (tenant errado, sem sessão) e confirmar falha — não apenas ler a
configuração. Ver [[checklist]], Fase 5.

## 7. Revisar cruzado
Passar pela seção de segurança de [[../code-review/SKILL]] antes de considerar pronto.

## 8. Auditar pós-deploy
Rodar `n8n_audit_instance`, ler achados, tratar ou justificar explicitamente. Verificar
`list_executions`/logs por vazamento de dado sensível em erro.

## 9. Documentar
Registrar em `context/decisions.md` se a mudança envolve escolha de segurança nova, e em
`context/architecture.md` se altera o estado real do sistema.
