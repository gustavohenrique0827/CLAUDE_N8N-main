# Workflow: Deploy

## Quando usar

Um workflow N8N do G-TECH AI OS precisa ser ativado em produção, ou o `jarvis-os/` precisa ser
publicado/atualizado na EasyPanel. Este projeto **não tem CI/CD** — todo deploy é manual, decidido
explicitamente pelo usuário, e checado à mão. Não use isto para desenvolvimento local
(`npm run dev:*`) nem para uma correção urgente em produção já ativa (`hotfix.md`).

## Pré-requisitos

- O usuário confirmou explicitamente que este é o momento de ativar/publicar — nunca uma decisão
  tomada silenciosamente ao final de uma criação/edição.
- Você leu `checklists/deploy.md` (checklist operacional item a item) — este workflow descreve o
  processo; o checklist é o que você percorre de fato antes de marcar como concluído.
- Para `jarvis-os/`: você leu `jarvis-os/DEPLOY_EASYPANEL.md`, o guia real e específico deste
  projeto para publicar na mesma EasyPanel que já hospeda N8N e WAHA.

## Passo a passo

### Deploy de workflow N8N

1. **Validar antes de tocar em ativação**: `n8n_validate_workflow` sem erros pendentes; se for
   atualização de um workflow já ativo (ex: `Autonomous Daily Briefing`, `PHNFgO6z3ZaG7fBs`),
   desative antes de editar (`context/coding-standards.md`).
2. **Testar isoladamente**: `n8n_test_workflow`/execução manual com entrada mínima conhecida.
3. **Confirmar wiring de hierarquia** (`context/architecture.md`): se é um agente novo, o pai
   correto já foi atualizado e validado também.
4. **Confirmar credenciais e filtro de tenant**: "Supabase account 2" (Axis) usada corretamente
   onde aplicável, `tenant_id` hardcoded, nunca `$fromAI` (D4).
5. **Ativar (`activate_workflow`) só após confirmação explícita do usuário** — nunca como último
   passo automático de uma criação.
6. **Reportar o ID do workflow** e o estado (ativo/inativo) ao usuário.

### Deploy do `jarvis-os/` (EasyPanel)

1. **Gerar segredos** (se ainda não existem): `JARVIS_AUTH_TOKEN`, `JARVIS_SESSION_SECRET` via
   `openssl rand -hex` (ver `jarvis-os/DEPLOY_EASYPANEL.md` seção 1) — nunca reaproveitar segredo de
   outro ambiente.
2. **Ativar `[G-TECH AI OS] JARVIS CORE` (`YHjULZeySJTpCXHO`) no N8N** — o webhook de chat só
   responde com o workflow ativo; sem isso o app não funciona mesmo publicado.
3. **Criar a API Key do N8N** (Settings → API) se ainda não existir uma dedicada ao dashboard de
   leitura do `jarvis-os/`.
4. **Publicar o app na EasyPanel**: via Git (repositório apontando para `jarvis-os/`) ou via
   `docker-compose.yml` direto — este diretório ainda não tem git inicializado na raiz do
   repositório (`context/stack.md`), então confirme com o usuário o caminho de publicação antes de
   assumir Git.
5. **Preencher as variáveis de ambiente do serviço `backend`** na EasyPanel com todos os valores
   reais de `.env.example` — nunca como arquivo, como variáveis de ambiente do painel. O serviço
   `frontend` não precisa de nenhuma (só serve estático + proxy nginx).
6. **Configurar domínio** seguindo o padrão `<nome>.vr4mar.easypanel.host`, apontando para o
   serviço `frontend`.
7. **Rodar o checklist pós-deploy completo de `jarvis-os/DEPLOY_EASYPANEL.md` seção 7** — health
   check, login, chat respondendo, dashboard com dado real, painel WAHA, voz, e confirmação de que
   nenhuma chave aparece no bundle JS do frontend.
8. **Se algo falhar**, seguir a seção 8 do mesmo guia (chat 502 → workflow inativo ou URL de
   webhook errada; dashboard "não conectado" em tudo → checar as 3 credenciais uma por uma; voz
   não funciona → confirmar Chrome/Edge + HTTPS).

## Skills envolvidas

- `[[../skills/devops/SKILL]]` — lidera o deploy de `jarvis-os/`.
- `[[../skills/automation/SKILL]]` — lidera a ativação de workflow N8N.
- `[[../skills/security/SKILL]]` — geração/armazenamento de segredos, confirmação de que nada vaza
  ao bundle.
- `[[../skills/qa/SKILL]]` — execução do checklist pós-deploy como smoke test estruturado.
- Skills globais `n8n-mcp-tools-expert`, `n8n-validation-expert`.

## Critérios de conclusão

- Todos os itens de `checklists/deploy.md` marcados.
- Workflow(s) N8N envolvidos validados, testados, e no estado de ativação decidido explicitamente
  pelo usuário (nunca assumido).
- `jarvis-os/DEPLOY_EASYPANEL.md` seguido sem pular etapa, smoke test pós-deploy confirmado.
- Nenhum segredo aparece em log, resposta HTTP, ou bundle do frontend.
- IDs de workflow e/ou URL do app reportados ao usuário.

## Armadilhas comuns

- Editar um workflow já ativo em produção sem desativar antes — regra fixa violada com frequência
  sob pressão de tempo.
- Publicar o `jarvis-os/` com `[G-TECH AI OS] JARVIS CORE` ainda inativo — o app sobe mas o chat
  nunca responde, parecendo um bug de deploy quando é apenas um passo pulado.
- Esquecer que este repositório não tem git inicializado na raiz — assumir um fluxo de deploy via
  Git sem antes confirmar isso com o usuário.
- Colar as variáveis de `.env` como arquivo em vez de variáveis de ambiente nativas da EasyPanel —
  não é o padrão da plataforma e pode não ser lido pelo container.
- Considerar o deploy "concluído" sem rodar o smoke test pós-deploy completo (todos os 4 estados
  de `DataState<T>` testados, não só o caminho feliz).
