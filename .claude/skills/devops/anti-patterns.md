# Anti-Patterns — DevOps

## 1. Deploy manual sem seguir o documento escrito

**Sintoma**: a pessoa que faz o deploy segue de memória, pulando ou reordenando passos de
`DEPLOY_EASYPANEL.md`.
**Problema**: sem CI/CD, o documento escrito é a única rede de segurança contra esquecimento —
ignorá-lo remove a única proteção real que existe hoje.
**Correção**: seguir o documento linha a linha sempre, e atualizá-lo imediatamente se o processo
real mudar.

## 2. Segredo exposto em log de build ou imagem versionada

**Sintoma**: uma variável de ambiente sensível aparece no output de build do Docker ou é copiada
para dentro da imagem em vez de injetada em runtime.
**Problema**: qualquer pessoa com acesso ao log de build ou à imagem tem acesso ao segredo,
mesmo sem acesso ao servidor de produção.
**Correção**: segredo sempre injetado via variável de ambiente em runtime, nunca em `ARG`/`ENV`
fixado na imagem nem impresso durante o build.

## 3. Rollback nunca testado até o momento do incidente

**Sintoma**: ninguém sabe, na prática, se reverter para a versão anterior funciona — só se
presume que funciona.
**Problema**: descobrir que o rollback não funciona durante um incidente real multiplica o tempo
de recuperação exatamente quando ele mais importa.
**Correção**: testar o caminho de rollback pelo menos uma vez fora de um incidente, documentando
o passo a passo.

## 4. `console.log` em vez de log estruturado

**Sintoma**: código novo no backend usa `console.log` em vez de `pino`/`pino-http`.
**Problema**: log não estruturado é mais difícil de filtrar/correlacionar em produção, e quebra a
consistência que torna o log central útil.
**Correção**: todo log de produção do backend usa `pino`, nunca `console.log`.

## 5. Propor Kubernetes (ou complexidade equivalente) sem gatilho real

**Sintoma**: sugerir orquestração avançada, múltiplos ambientes, ou infraestrutura elaborada
"para o futuro", sem sinal real de que a carga atual (um usuário, servidor único) exige isso.
**Problema**: complexidade operacional sem benefício real, mais difícil de manter por um time
pequeno do que o problema que resolveria.
**Correção**: manter Docker Compose/EasyPanel enquanto a carga real justificar; documentar
Kubernetes como opção futura, não implementá-la sem gatilho.

## 6. `.env` de produção divergente do `.env.example` sem nota

**Sintoma**: uma variável nova é adicionada ao código mas não ao `.env.example`, ou vice-versa —
ninguém sabe qual é a lista definitiva.
**Problema**: próximo deploy manual corre risco real de faltar uma variável, quebrando produção
silenciosamente.
**Correção**: `.env.example` é sempre a lista definitiva e atualizada junto com qualquer mudança
de variável de ambiente.

## 7. Dockerfile de workspace ignorando a ordem de build

**Sintoma**: `backend`/`frontend` tentam buildar sem que `packages/shared` tenha sido buildado
antes, causando erro de tipo ausente ou usando tipos desatualizados.
**Problema**: build inconsistente entre ambiente local e produção, difícil de diagnosticar.
**Correção**: Dockerfile/processo de build sempre respeita `shared`→`backend`/`frontend`,
espelhando o script `npm run build` da raiz.

## 8. Ausência de CI/CD tratada como problema resolvido

**Sintoma**: "builda limpo localmente" é usado como justificativa para não priorizar nenhuma
automação.
**Problema**: build local limpo não garante que o mesmo código builda limpo no ambiente de
produção, nem que alguém vai lembrar de rodar essa verificação na próxima mudança.
**Correção**: reconhecer a lacuna de CI/CD explicitamente e priorizar o primeiro incremento de
menor esforço (build/typecheck automatizado a cada push).

## 9. Inicializar git ou automação sem confirmar com o usuário

**Sintoma**: rodar `git init` ou configurar uma automação nova de infraestrutura porque "faz
sentido" sem perguntar antes.
**Problema**: contraria a regra explícita do projeto de confirmar antes de mudanças estruturais
não pedidas — pode surpreender o usuário com uma decisão que ele não pediu.
**Correção**: sempre confirmar explicitamente antes de inicializar controle de versão ou
introduzir automação nova de infraestrutura.

## 10. Observabilidade instrumentada mas sem lugar de consulta

**Sintoma**: `pino`/`pino-http` gera log estruturado, mas ninguém sabe onde consultá-lo em
produção quando algo falha.
**Problema**: instrumentação sem acesso real é equivalente a não ter instrumentação, na hora que
mais importa.
**Correção**: confirmar e documentar onde o log de produção é consultável antes de considerar
observabilidade resolvida.
