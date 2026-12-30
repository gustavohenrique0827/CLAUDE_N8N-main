# Checklist — DevOps (detalhado, por fase)

## Fase 1 — Antes de propor qualquer mudança de infraestrutura

- [ ] Confirmei o estado real hoje: sem CI/CD, sem git inicializado, deploy manual via EasyPanel
  (ver `context/stack.md`) — não presumir infraestrutura que não existe.
- [ ] Identifiquei se a mudança proposta resolve uma dor real já observada ou uma hipotética de
  escala futura.
- [ ] Se a proposta envolve inicializar git ou automação nova, confirmei com o usuário antes de
  agir — nunca assumido silenciosamente.

## Fase 2 — Build e empacotamento

- [ ] Ordem de build respeitada: `packages/shared` → `backend` → `frontend`.
- [ ] Dockerfile de cada workspace espelha corretamente `npm install` + `npm run build` (nenhum
  workspace builda com dependência de outro ainda não buildado).
- [ ] Build Docker testado localmente antes de qualquer deploy remoto.
- [ ] Cache de camada Docker otimizado (dependências instaladas antes de copiar código fonte).

## Fase 3 — Configuração de ambiente

- [ ] `.env` de produção contém todos os valores reais exigidos por `jarvis-os/.env.example`.
- [ ] Nenhum segredo (`N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`, `WAHA_API_KEY`,
  `JARVIS_SESSION_SECRET`) commitado, logado em build, ou presente em imagem versionada.
- [ ] `JARVIS_STREAMING_ENABLED` mantido `false` até streaming ser validado explicitamente.

## Fase 4 — Deploy

- [ ] `DEPLOY_EASYPANEL.md` seguido passo a passo, sem pular etapa.
- [ ] Proxy (nginx ou equivalente) configurado para que o frontend fale só com o próprio backend,
  mesma origem, em produção.
- [ ] Workflow `[G-TECH AI OS] JARVIS CORE` confirmado ativo no N8N antes do frontend tentar
  conversar com ele.

## Fase 5 — Observabilidade

- [ ] Log estruturado (`pino`/`pino-http`) confirmado funcionando em produção, não só em dev.
- [ ] Existe um lugar real e conhecido para consultar esse log quando algo falhar.
- [ ] Nenhum `console.log` novo introduzido em código de produção do backend.

## Fase 6 — Rollback

- [ ] Sei exatamente qual é a versão anterior (imagem/build do `jarvis-os/`, versão do workflow
  via `n8n_workflow_versions`) antes de fazer o deploy novo.
- [ ] O caminho de rollback foi testado pelo menos uma vez fora de um incidente real, não só
  presumido.

## Fase 7 — Pós-deploy (smoke test)

- [ ] Health check do backend responde.
- [ ] Chat consegue enviar mensagem simples e receber resposta do JARVIS CORE.
- [ ] Nenhum erro inesperado nos primeiros minutos de log `pino`.
- [ ] Ver checklist completo de smoke test em [[../../checklists/deploy]].

## Fase 8 — Documentação

- [ ] `DEPLOY_EASYPANEL.md` atualizado se qualquer passo do processo real divergiu do documentado.
- [ ] `context/stack.md`/`context/decisions.md` atualizados se a mudança altera infraestrutura de
  forma duradoura (ex: primeiro incremento de CI/CD implementado).
