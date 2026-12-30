# Quality — DevOps

## Critérios mensuráveis

- 100% dos deploys seguem `DEPLOY_EASYPANEL.md` sem etapa pulada — documento atualizado sempre
  que o processo real divergir.
- Zero segredo presente em log de build, imagem Docker versionada, ou output de comando de
  deploy.
- Build Docker de cada workspace testado localmente antes de 100% dos deploys remotos.
- Caminho de rollback (workflow N8N e `jarvis-os/`) testado e confirmado funcional pelo menos uma
  vez fora de incidente real.
- 100% dos logs de produção do backend passam por `pino`/`pino-http` — zero `console.log` em
  código de produção.
- Tempo entre "algo quebrou em produção" e "log estruturado relevante consultado" medido em
  minutos, não em "esperar o Gustavo reportar".
- Zero introdução de complexidade de infraestrutura (Kubernetes, múltiplos ambientes) sem gatilho
  de escala real documentado.

## Sinais de excelência

- Uma pessoa que nunca fez deploy deste projeto consegue seguir `DEPLOY_EASYPANEL.md` e chegar ao
  resultado certo sem perguntar nada.
- Um incidente de produção é diagnosticado pelo log estruturado antes de precisar reproduzir
  localmente.
- A resposta a "por que não Kubernetes ainda" é objetiva e específica deste projeto, não genérica.

## O que NÃO é excelência

- Deploy que "funcionou" mas ninguém sabe explicar por que funcionou ou como reverter se não
  tivesse funcionado.
- CI/CD "planejado" há muito tempo sem nenhum incremento real implementado.
- Log estruturado existente que ninguém sabe onde consultar quando precisa.
- Infraestrutura mais complexa do que a carga real justifica, adicionada "para o futuro".
