# Examples — DevOps

## 1. Deploy "de cabeça" vs. seguindo o documento

**Ruim**: a pessoa que já fez deploy antes segue de memória, pula uma etapa (ex: esquece de
confirmar que `JARVIS_STREAMING_ENABLED=false`) porque "sempre foi assim". **Bom**: seguir
`DEPLOY_EASYPANEL.md` linha a linha mesmo na décima vez, e atualizar o documento imediatamente se
o processo real divergir dele. **Por quê importa**: sem CI/CD, o documento escrito é a única rede
de segurança contra esquecimento — tratá-lo como opcional é remover a única proteção que existe.

## 2. Kubernetes proposto sem gatilho real

**Ruim**: sugerir migrar para Kubernetes "porque é o padrão de mercado" ou "para preparar
escala futura", sem nenhum sinal real de que EasyPanel com Docker Compose não aguenta a carga
atual (um usuário, três workspaces pequenos). **Bom**: reconhecer explicitamente que Kubernetes é
uma opção documentada para o futuro (ver `context/stack.md` e a listagem oficial de skills deste
projeto), e que o gatilho seria necessidade real de múltiplos serviços escalando
independentemente ou alta disponibilidade — nenhum dos dois existe hoje.

## 3. Primeiro incremento de CI/CD, não o pipeline completo

Hoje: zero automação. **Ruim**: propor de saída um pipeline completo (build, teste, deploy
automático, múltiplos ambientes) — investimento grande, difícil de manter por um time pequeno, e
que tenta resolver problemas de teste (`[[../qa/SKILL]]`) e deploy ao mesmo tempo. **Bom**:
primeiro incremento é rodar `npm run build` (ordem `shared`→`backend`→`frontend`) automaticamente
a cada push — resolve a dor real e imediata de "ninguém valida antes do deploy manual", com o
menor esforço possível. Deploy automatizado e teste automatizado vêm depois, como incrementos
seguintes, não no mesmo passo.

## 4. Ausência de git — risco real, não hipotético

Este projeto não tem repositório git inicializado na raiz (`context/stack.md`). **Ruim**:
inicializar git silenciosamente "porque é óbvio que deveria ter" durante uma tarefa não
relacionada. **Bom**: sinalizar o risco (sem histórico de mudança, sem revert fácil, sem
colaboração seguraa) e confirmar explicitamente com o usuário antes de rodar `git init` — mesma
régua de D9 ([[../../context/decisions]]) aplicada a decisão de infraestrutura, não só de escopo
de produto.

## 5. Logging estruturado sem lugar central de consulta

O `backend` já usa `pino`/`pino-http` — a instrumentação existe. **Ruim**: tratar isso como
"observabilidade resolvida" sem garantir que alguém consegue consultar esse log quando um
incidente acontece em produção. **Bom**: confirmar explicitamente onde o log de produção fica
acessível (painel da EasyPanel, ou um destino centralizado se o volume justificar) antes de
declarar a observabilidade suficiente.

## 6. Rollback nunca testado até o incidente

**Ruim**: assumir que "dá para reverter" um deploy ruim porque a imagem anterior "deveria" estar
disponível na EasyPanel, sem nunca ter confirmado isso na prática. **Bom**: testar o processo de
rollback (reverter para a imagem/versão anterior) pelo menos uma vez fora de um incidente real,
documentando o passo a passo em `DEPLOY_EASYPANEL.md` — para que, quando o incidente acontecer, o
processo já seja conhecido, não improvisado sob pressão.
