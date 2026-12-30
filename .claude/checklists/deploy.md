# Checklist — Deploy

Use antes de ativar um workflow do G-TECH AI OS em produção ou de fazer deploy do `jarvis-os/` na
EasyPanel. Este projeto **não tem CI/CD** — todo deploy é manual e checado à mão contra esta lista.
Complementa [[../skills/devops/SKILL]] e `guides/environment-setup.md`.

## Antes de qualquer deploy

- [ ] Confirmei explicitamente com o usuário que este é o momento de ativar/publicar (nunca automático)
- [ ] Se é um workflow em produção sendo atualizado, ele foi **desativado antes da edição**
- [ ] Verifiquei se a mudança contradiz `context/decisions.md` sem justificativa

## Deploy de workflow N8N

- [ ] Workflow validado via `n8n_validate_workflow` sem erros pendentes
- [ ] Nome segue o padrão `[G-TECH AI OS] ...` (ou prefixo de cliente correto)
- [ ] Se é um agente novo na hierarquia, está conectado ao pai correto (Diretoria → Gerência → especialista) — ver `context/architecture.md`
- [ ] Credenciais usadas são as corretas e já existentes na instância (nunca criar credencial nova sem necessidade) — conferir se é "Supabase account 2" (Axis) e não "Supabase account" (Target-Agrotech-CRM)
- [ ] Filtro de `tenant_id` hardcoded confirmado no nó, se aplicável
- [ ] Testado com `n8n_test_workflow` ou execução manual antes de ativar
- [ ] Se o workflow envia mensageria (WhatsApp/e-mail), testado apenas contra o número/conta do próprio Gustavo (5563981123932)
- [ ] Ativação (`activate_workflow`) é o último passo, feito apenas após confirmação do usuário
- [ ] ID do workflow reportado ao usuário ao final

## Deploy do `jarvis-os/`

- [ ] `npm run build` roda limpo na raiz (ordem `packages/shared` → `backend` → `frontend` respeitada)
- [ ] `.env` do backend preenchido com todos os valores reais: `JARVIS_AUTH_TOKEN`, `JARVIS_SESSION_SECRET`, `N8N_CHAT_WEBHOOK_URL`, `N8N_API_URL`/`N8N_API_KEY`, `AXIS_SUPABASE_URL`/`AXIS_SUPABASE_ANON_KEY`/`AXIS_TENANT_ID`, `WAHA_URL`/`WAHA_API_KEY`/`WAHA_SESSION`
- [ ] `JARVIS_STREAMING_ENABLED` mantido `false` até streaming ser validado explicitamente
- [ ] Nenhum segredo do `.env` aparece em código versionado ou log
- [ ] Workflow `[G-TECH AI OS] JARVIS CORE` (`YHjULZeySJTpCXHO`) está ativo no N8N antes do frontend tentar conversar com ele
- [ ] `DEPLOY_EASYPANEL.md` (em `jarvis-os/`) seguido passo a passo, sem pular etapa
- [ ] Docker build de cada workspace testado localmente antes do deploy remoto (Dockerfiles espelham `npm install` + `npm run build`)
- [ ] Proxy nginx configurado para que o frontend fale só com o próprio backend (mesma origem) em produção

## Pós-deploy — smoke test

- [ ] Health check do backend responde
- [ ] Chat consegue enviar uma mensagem simples ao JARVIS CORE e receber resposta
- [ ] Dashboard exibe corretamente os 4 estados de `DataState<T>` — testar propositalmente com uma fonte desconectada e confirmar que aparece `unavailable`/`error`, nunca dado fabricado
- [ ] Autenticação por token único (`JARVIS_AUTH_TOKEN` → cookie httpOnly assinado) funciona e nega acesso sem token
- [ ] WAHA (se aplicável) responde e a sessão (`Jarvis`) está conectada
- [ ] Nenhum erro inesperado nos logs `pino` do backend nos primeiros minutos

## Rollback

- [ ] Sei como desativar rapidamente o workflow N8N recém-ativado (`deactivate_workflow`) se algo falhar
- [ ] Sei qual foi a versão anterior do workflow (via `n8n_workflow_versions`) para reverter se necessário
- [ ] Para `jarvis-os/`, o deploy anterior (imagem/build) continua disponível para rollback rápido na EasyPanel

## Comunicação

- [ ] Usuário foi avisado do que foi ativado/deployado, com ID do workflow e/ou URL
- [ ] Qualquer limitação conhecida (STT no Firefox, streaming desabilitado, anexos apenas preview) foi comunicada, não escondida
- [ ] Próximos passos pendentes (se houver) estão anotados em `context/roadmap.md`
