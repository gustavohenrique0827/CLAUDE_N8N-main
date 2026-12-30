# Fluxo de trabalho detalhado — Debugging

Passo a passo ponta a ponta, com pontos de decisão explícitos. Ver [[SKILL.md]] para o resumo e
[[checklist.md]] para a versão em formato de itens marcáveis.

## Passo 0 — Registrar o sintoma exatamente como reportado

Antes de qualquer interpretação, capturar o relato literal: o que o usuário observou, em qual
workflow/tela, com qual input. Reinterpretar cedo demais ("ah, deve ser X") é o primeiro ponto
onde investigações erram o alvo.

## Passo 1 — Reproduzir de forma determinística

- **N8N**: localizar uma execução real recente via `n8n_executions` que corresponda ao sintoma,
  ou disparar uma execução de teste deliberada (`n8n_test_workflow`) com o input relatado.
- **TS**: isolar o cenário localmente — mesma rota/request, mesmo componente, mesmo dado de
  entrada.

**Ponto de decisão**: se não é possível reproduzir com o input relatado, o próximo passo é
descobrir por que não (input real era diferente do relatado? condição de corrida dependente de
timing? dado que mudou desde o relato?) antes de seguir.

## Passo 2 — Checar se é bug real ou limitação honesta

Consultar [[../../context/roadmap.md]] (módulos bloqueados) e a "Decisão deliberada de escopo" em
[[../../context/architecture.md]] (stubs sem capacidade real). Se o sintoma é uma resposta
genérica/vaga de um agente cuja fonte de dado real ainda não existe, não é bug.

**Ponto de decisão**: se for limitação honesta, a investigação termina aqui — a ação correta é
comunicar isso ao usuário, não seguir corrigindo.

## Passo 3 — Coletar evidência primária

- **N8N**: `get_execution` capturando o `$json` produzido por cada nó relevante da cadeia, na
  ordem de execução.
- **TS**: log estruturado (`pino`) do caminho relevante, ou stack trace completo se houve exceção.

**Ponto de decisão**: identificar o primeiro nó/função na cadeia onde o dado observado diverge do
esperado — esse é o ponto de partida da investigação de causa, não necessariamente onde o sintoma
final apareceu.

## Passo 4 — Formular a primeira hipótese

A hipótese mais simples que explica exatamente o sintoma observado (nem mais, nem menos):
dado ausente, nome de campo divergente, credencial errada, ordem de execução. Hipóteses como
"condição de corrida" ou "cache" só entram depois de descartar as simples.

## Passo 5 — Testar isoladamente

Mudar uma única variável para testar a hipótese (ex: inspecionar diretamente o valor de um campo
específico, sem alterar nada mais). Se a hipótese for confirmada, seguir para o Passo 6. Se
refutada, voltar ao Passo 4 com a próxima hipótese, descartando explicitamente a anterior.

**Ponto de decisão**: se três ou mais hipóteses forem refutadas seguidas, é sinal de que a
compreensão do sintoma no Passo 0 pode estar incompleta — vale revisitar o relato original.

## Passo 6 — Isolar a causa raiz na menor unidade

Confirmar que o que foi encontrado é causa, não apenas onde o sintoma se manifesta. Isolar até um
nó específico, uma função específica, um campo específico — nunca deixar a causa em um nível
vago ("algo no workflow", "algo no backend").

## Passo 7 — Verificar recorrência

Checar se a mesma causa raiz (mesma forma de problema) existe em outros workflows ou módulos
semelhantes — por exemplo, o mesmo tipo de contrato de campo entre um sub-workflow de Gerência e
seu diretor pai, replicado em mais de uma Gerência.

## Passo 8 — Aplicar a correção mínima

Corrigir apenas o necessário para resolver a causa raiz identificada. Se durante a investigação
surgir uma oportunidade de refatoração ou melhoria não relacionada, anotar para depois — não
aplicar no mesmo lote.

**Ponto de decisão**: se o workflow tocado estiver ativo em produção, seguir o ciclo desativar →
editar → validar → reativar de `context/coding-standards.md` antes de aplicar a correção.

## Passo 9 — Reexecutar e verificar

Reexecutar exatamente o cenário reproduzido no Passo 1 e confirmar ausência do sintoma. Testar
também pelo menos um cenário adjacente (mesmo componente, caminho diferente) para checar
regressão nova. Rodar validação automatizada disponível (`n8n_validate_workflow` /
`npm run build && npm run typecheck`).

## Passo 10 — Documentar e reportar

Se a causa raiz revela uma restrição não óbvia do sistema, registrar em `context/decisions.md`
(contexto → decisão → porquê). Reportar ao usuário: sintoma original, causa raiz encontrada,
evidência que a comprova, correção aplicada — nunca apenas "corrigido". Se algo fora de escopo foi
descoberto (mesma causa em outro lugar não corrigido aqui), sinalizar explicitamente.
