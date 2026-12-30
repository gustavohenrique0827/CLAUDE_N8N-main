# Checklist — AI Engineer / Prompt Engineer

Checklist acionável, usado item a item durante a criação ou revisão de um prompt/agente. Ver
[[SKILL]] para o resumo e o raciocínio por trás de cada categoria.

## Antes de escrever o prompt

- [ ] A tarefa do agente foi definida em uma frase clara (entrada esperada → saída esperada)?
- [ ] Já existe um agente no JARVIS que resolve total ou parcialmente essa tarefa? (checar
      [[../../context/architecture]] antes de escrever prompt novo do zero)
- [ ] As fontes de dado reais disponíveis para este agente foram listadas explicitamente (quais
      ferramentas/tabelas estarão de fato wired, não hipotéticas)?
- [ ] Foi confirmado quais dessas fontes têm dado real hoje vs. schema vazio (ex: `leads` e
      `clientes` no Axis existem mas estão vazios, ver [[../../context/architecture]])?
- [ ] O nível de raciocínio necessário foi avaliado (roteamento simples vs. decisão com trade-off)
      antes de decidir se chain-of-thought é justificado?
- [ ] O modelo candidato tem justificativa de custo/latência/qualidade registrada?

## Durante a redação

- [ ] O prompt abre definindo papel e domínio do agente em uma frase (evita ambiguidade sobre
      "o que este agente faz")?
- [ ] O tom/persona segue o padrão JARVIS já estabelecido (formal-mas-próximo, "Senhor Gustavo"
      quando aplicável), sem inventar uma marca ou tom paralelo?
- [ ] Existe uma seção explícita de honestidade de estado ("ESTADO ATUAL") nomeando o que é real
      e o que não está disponível, seguindo o padrão de [[../../context/architecture]]?
- [ ] Toda instrução usa linguagem operacional e testável ("se X, faça Y"), não linguagem vaga
      ("seja cauteloso", "seja preciso")?
- [ ] O prompt usa a terminologia exata do domínio (Axis, Diretoria, Gerência, tenant) em vez de
      sinônimo improvisado?
- [ ] Nenhum nome de credencial, API key, string de conexão ou detalhe de infraestrutura interna
      aparece no texto do prompt?
- [ ] O formato de saída esperado está especificado quando importa (texto livre vs. estrutura
      para consumo por outro nó)?
- [ ] Few-shot examples (se usados) refletem casos reais do domínio, não exemplos genéricos
      copiados de outro contexto?

## Antes de considerar pronto para produção

- [ ] O prompt foi testado com pelo menos um caso de "caminho feliz" (dado disponível, pergunta
      direta)?
- [ ] O prompt foi testado com pelo menos um caso de ausência de dado (ferramenta retorna vazio)?
- [ ] O prompt foi testado com pelo menos um caso de pergunta fora do escopo do agente?
- [ ] O prompt foi testado com pelo menos um caso ambíguo (pergunta que poderia ser interpretada
      de duas formas)?
- [ ] A resposta em cada caso foi conferida contra os critérios de [[quality]] (ancoragem,
      honestidade na ausência, economia, consistência de tom) — não contra impressão subjetiva de
      "parece bom"?
- [ ] O custo estimado (tokens de prompt + resposta esperada, modelo escolhido) é proporcional à
      frequência de uso esperada do agente?
- [ ] A latência observada no teste é aceitável para o canal onde a resposta será consumida (chat
      de texto tolera mais que voz — ver `[[../voice-ai/SKILL]]`)?

## Ao revisar um prompt existente (não escrito por você)

- [ ] O prompt ainda reflete o estado real do sistema, ou menciona uma fonte de dado que mudou
      desde a redação original (checar contra [[../../context/architecture]] atual)?
- [ ] A instrução de honestidade de estado ainda está presente e não foi removida numa edição
      posterior?
- [ ] O modelo configurado ainda é o mais adequado, ou uma mudança de disponibilidade/preço
      justificaria revisão?
- [ ] Existe algum caso de produção documentado (execução real, `list_executions`) em que o agente
      respondeu algo fabricado ou fora de escopo? Se sim, isso vira caso de teste permanente.

## Pós-entrega

- [ ] O prompt final e o porquê das decisões não óbvias foram documentados perto do campo do nó
      (comentário ou nota), para que Gustavo consiga editar sem perder o motivo original?
- [ ] Se a decisão de modelo ou estrutura de prompt for um padrão a replicar em agentes futuros
      (ex: os especialistas do departamento CMO no roadmap V3), o padrão foi anotado para reuso —
      ver [[../../context/roadmap]]?
- [ ] Caso o teste tenha revelado que o problema real não era o prompt, mas falta de
      ferramenta/memória, isso foi encaminhado para `[[../agents/SKILL]]` em vez de forçado via
      mais instrução de prompt?
