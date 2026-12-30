# Checklist — Debugging

Checklist exaustivo, usável item a item. Ver [[SKILL.md]] para o resumo e [[workflow.md]] para o
racional de cada fase.

## Fase 1 — Antes de formular qualquer hipótese

- [ ] O sintoma foi coletado exatamente como reportado (texto literal do usuário, execução
      exata), sem reinterpretação prematura.
- [ ] O sintoma foi reproduzido de forma determinística:
  - [ ] N8N: execução real recente localizada (`n8n_executions`) ou execução de teste disparada
        deliberadamente com o mesmo input relatado.
  - [ ] TS: cenário isolado localmente (mesmo request/payload, mesma rota, mesmo componente).
- [ ] Verificado se o "bug" é, na verdade, comportamento honesto de módulo bloqueado do roadmap
      ou stub deliberado (checar [[../../context/roadmap.md]] e a "Decisão deliberada de escopo"
      em [[../../context/architecture.md]]).
- [ ] Se for limitação honesta, não prosseguir como debugging — comunicar ao usuário como tal.

## Fase 2 — Coleta de evidência

- [ ] Evidência primária de execução real coletada, não suposta:
  - [ ] N8N: `get_execution` capturando o `$json` de cada nó relevante, nó a nó.
  - [ ] TS: log estruturado (`pino`) do caminho relevante, ou stack trace completo do erro.
- [ ] Identificado o primeiro ponto na cadeia onde o dado observado diverge do esperado — não
      apenas onde o sintoma final aparece.
- [ ] Se o sintoma aparece em um consumidor (Agent pai, componente React) mas a causa pode estar
      em um produtor (sub-workflow, endpoint), ambos os lados foram inspecionados antes de
      assumir de qual lado vem o problema.

## Fase 3 — Formulação e teste de hipóteses

- [ ] A primeira hipótese é a mais simples que explica o sintoma (dado ausente, nome de campo
      errado, credencial errada) — não a mais complexa (condição de corrida, cache).
- [ ] Cada hipótese é testada isoladamente — uma variável muda por vez.
- [ ] Hipóteses refutadas são descartadas explicitamente antes de passar para a próxima (não
      ficam "possivelmente ainda relevantes" sem decisão).
- [ ] A hipótese confirmada explica o sintoma específico observado — não apenas "algo parecido".

## Fase 4 — Isolamento da causa raiz

- [ ] A causa foi isolada na menor unidade possível: um nó específico (não "o workflow"), uma
      função específica (não "o arquivo").
- [ ] Confirmado que a causa encontrada é raiz, não apenas onde o sintoma se manifesta (ex: campo
      `undefined` no consumidor é sintoma; nome de campo divergente no produtor é a raiz).
- [ ] Se mais de uma causa contribui para o sintoma, todas foram identificadas antes de corrigir
      só a primeira encontrada.

## Fase 5 — Correção

- [ ] A correção aplicada é a menor mudança que resolve a causa raiz identificada.
- [ ] Nenhuma refatoração, reorganização ou "aproveitando para melhorar" foi misturada à correção
      (se necessário, isso vira uma tarefa `refactoring` separada, depois).
- [ ] Se a causa raiz se repete em outro workflow/módulo com a mesma forma, isso foi verificado e,
      se aplicável, corrigido também (ou pelo menos sinalizado).
- [ ] Nenhum log, instrumentação ou dado de debug temporário ficou no código/workflow final.

## Fase 6 — Verificação

- [ ] O cenário original reproduzido na Fase 1 foi reexecutado e está limpo.
- [ ] Cenários adjacentes (mesmo componente, outros caminhos de entrada) foram verificados sem
      regressão nova.
- [ ] N8N: se o workflow estava ativo, seguiu o ciclo desativar → editar → validar → reativar de
      `context/coding-standards.md`.
- [ ] TS: `npm run build && npm run typecheck` limpos nos workspaces afetados.

## Fase 7 — Documentação e relato

- [ ] Se a causa raiz revela uma restrição não óbvia do sistema, isso foi registrado em
      `context/decisions.md` (contexto → decisão → porquê).
- [ ] Relato ao usuário inclui: sintoma original, causa raiz encontrada, evidência que a
      comprova, e a correção aplicada — nunca apenas "corrigido".
- [ ] Se a investigação revelou que o "bug" era, na verdade, um item do roadmap bloqueado, isso
      foi comunicado explicitamente em vez de silenciosamente resolvido com um atalho.
