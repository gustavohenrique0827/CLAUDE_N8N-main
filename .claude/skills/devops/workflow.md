# Workflow — DevOps

## 1. Confirmar o estado real de infraestrutura
Sem CI/CD, sem git inicializado, deploy manual via EasyPanel — nunca presumir mais automação do
que existe (ver `context/stack.md`).

## 2. Priorizar por dor real, não por ideal
Identificar o incremento de menor esforço que reduz mais risco — hoje, tipicamente
build/typecheck automatizado antes de qualquer pipeline mais ambicioso.

## 3. Build e empacotamento local
Testar build Docker de cada workspace afetado, respeitando a ordem `shared`→`backend`/`frontend`,
antes de qualquer deploy remoto.

## 4. Configurar ambiente
Preencher `.env` de produção com todos os valores reais exigidos por `.env.example`; confirmar que
nenhum segredo aparece em log de build ou imagem versionada — coordenar com
`[[../security/SKILL]]` quando o segredo for novo.

## 5. Deploy seguindo o documento
`DEPLOY_EASYPANEL.md` passo a passo, sem pular etapa, atualizando o documento se o processo real
divergir.

## 6. Confirmar observabilidade
Log estruturado (`pino`) funcionando em produção e com lugar de consulta conhecido antes de
considerar o deploy completo.

## 7. Smoke test pós-deploy
Seguir [[../../checklists/deploy]] — health check, chat funcional, log sem erro inesperado.

## 8. Confirmar caminho de rollback
Saber (e idealmente já ter testado) como reverter, tanto para o `jarvis-os/` quanto para um
workflow N8N recém-ativado (`n8n_workflow_versions`).

## 9. Documentar o que mudou
Atualizar `DEPLOY_EASYPANEL.md`/`context/stack.md`/`context/decisions.md` se a mudança altera o
processo real de forma duradoura.
