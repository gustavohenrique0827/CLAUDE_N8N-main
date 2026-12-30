# Critérios de qualidade mensuráveis — Debugging

Sinais objetivos que separam "o sintoma sumiu" de "a causa raiz foi corrigida" neste projeto. Ver
[[SKILL.md]] para os critérios qualitativos e [[checklist.md]] para o processo que produz esses
sinais.

## Reprodutibilidade

- **Taxa de reprodução antes de correção**: 100% — nenhuma correção é aplicada sem reprodução
  determinística prévia do sintoma. Zero é o único valor aceitável aqui.
- **Determinismo da reprodução**: o mesmo input/execução produz o mesmo sintoma de forma
  consistente antes da correção, e a mesma ausência de sintoma de forma consistente depois
  (mínimo 2 reexecuções pós-correção, não 1).

## Isolamento de causa

- **Nível de isolamento**: a causa raiz identificada é atribuível a uma unidade específica (um
  nó, uma função, um campo) — "algo no workflow X" ou "algo em algum lugar do backend" reprova
  este critério.
- **Distância sintoma-causa documentada**: quando causa e sintoma estão em componentes diferentes
  (ex: sintoma no Agent pai, causa no `Set "Return"` do filho), a cadeia completa entre os dois é
  explicitada no relato, não só o ponto final.
- **Número de hipóteses testadas isoladamente**: cada hipótese testada altera exatamente uma
  variável; hipóteses combinadas contam como falha de processo mesmo se a causa acabar
  identificada corretamente.

## Qualidade da correção

- **Proporcionalidade do diff**: a correção toca apenas o(s) ponto(s) necessário(s) para resolver
  a causa raiz — qualquer linha adicional de reorganização/refactor no mesmo diff é sinal de
  mistura de escopo (ver anti-padrão 5).
- **Zero fabricação de dado**: nenhuma correção introduz um valor default, mockado ou fabricado
  para um estado que deveria ser `error`/`unavailable`/`stale` sob `DataState<T>` — violação
  automática de qualidade, independente de "resolver" o sintoma reportado.
- **Cobertura de causa raiz repetida**: se a mesma causa (ex: mesmo padrão de nome de campo
  divergente) existe em mais de um workflow/módulo, todas as ocorrências conhecidas foram
  verificadas, não só a relatada.

## Verificação

- **Regressão adjacente checada**: pelo menos 1 cenário vizinho ao corrigido foi reexecutado e
  confirmado sem regressão — zero verificação adjacente é reprovado.
- **N8N**: `n8n_validate_workflow` limpo após a correção, se o workflow foi tocado estruturalmente.
- **TS**: `npm run build && npm run typecheck` limpos nos workspaces afetados, sem `any`/
  `@ts-ignore` novo introduzido pela correção.
- **Instrumentação removida**: zero `console.log`, nó de debug temporário ou log verboso deixado
  no estado final.

## Documentação e comunicação

- **Relato com evidência**: todo relato final cita a evidência concreta que comprova a causa raiz
  (execução específica, log específico) — relato sem evidência citada é reprovado mesmo que a
  correção esteja tecnicamente certa.
- **Restrição não óbvia documentada**: toda vez que a investigação revela um "porquê" não óbvio do
  sistema, isso vira uma entrada em `context/decisions.md` — ausência de entrada quando a
  investigação claramente revelou algo novo é sinal de processo incompleto.

## Sinais de excelência (qualitativos, mas verificáveis)

- O relato final permite a qualquer pessoa (ou ao próprio Claude, em sessão futura) entender a
  cadeia causa→sintoma sem precisar reabrir a investigação.
- Nenhuma pergunta de acompanhamento do tipo "mas por que isso aconteceu mesmo?" é necessária — a
  causa raiz já responde isso.
- Um bug do mesmo tipo, em outro lugar do sistema, é encontrado mais rápido da próxima vez, porque
  a causa desta investigação está documentada.

## Sinais de que algo deu errado (red flags)

- O relato usa a palavra "provavelmente" ou "deve ser" na descrição da causa raiz, sem evidência
  de execução real citada junto.
- A correção altera mais de um componente sem uma explicação clara de por que ambos precisavam
  mudar.
- O mesmo sintoma reportado volta a aparecer em uma sessão seguinte, sem que nada na arquitetura
  tenha mudado entre as duas ocorrências — sinal de que a causa raiz original não era, de fato, a
  raiz.
