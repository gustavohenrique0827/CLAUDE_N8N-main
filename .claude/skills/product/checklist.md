# Checklist detalhado — Product

Uso: percorrer item a item ao processar qualquer input de Gustavo que possa virar trabalho de
produto (prompt dump, pedido pontual, ideia solta em conversa). Ver [[workflow]] para o processo
completo por trás de cada fase.

## Fase 1 — Triagem do input

- [ ] O input foi lido por completo antes de qualquer reação — sem responder ao primeiro
      parágrafo de um prompt dump longo.
- [ ] Foi classificado como um de: (a) visão de longo prazo, (b) módulo de roadmap com spec
      recebida, (c) pedido de construção imediata confirmado, (d) pedido pontual pequeno fora do
      roadmap.
- [ ] Se ambíguo entre (b) e (c), a pergunta de confirmação foi feita explicitamente a Gustavo
      antes de qualquer ação — nunca assumido silenciosamente.
- [ ] Terminologia do pedido foi mapeada para a terminologia oficial do projeto (JARVIS, G-TECH AI
      OS, Axis, WAHA, Diretoria Executiva, Gerências) sem inventar sinônimo novo.

## Fase 2 — Descoberta do problema real

- [ ] O problema por trás do pedido foi reformulado com as próprias palavras, não copiado do
      pedido original — se a reformulação for idêntica ao pedido, provavelmente falta uma camada
      de "por quê".
- [ ] Verificado se algo em `context/architecture.md` já resolve parte ou todo o problema.
- [ ] Verificado se o pedido já está registrado (total ou parcialmente) em
      `context/roadmap.md` — evitar duplicar item.
- [ ] Se o pedido envolve dado de negócio, identificado explicitamente se é dado da G-TECH (Axis)
      ou de um cliente (ex: Target-Agrotech-CRM) — nunca misturar (ver
      [[../../context/business]]).

## Fase 3 — Bloqueios e dependências

- [ ] Identificado se existe bloqueio de dado real ausente.
- [ ] Identificado se existe bloqueio de decisão de infraestrutura pendente (ex: qual conta
      Supabase, qual design de barramento de eventos).
- [ ] Identificado se existe bloqueio de decisão de escopo não confirmada com Gustavo.
- [ ] Se nenhum bloqueio real existe, isso foi verificado ativamente (não assumido por omissão).
- [ ] O bloqueio (se houver) foi escrito em `context/roadmap.md` na mesma entrada do item, não
      deixado implícito.

## Fase 4 — Priorização

- [ ] Método de priorização nomeado foi aplicado (RICE ou ICE — ver [[best-practices]]), não
      preferência não declarada.
- [ ] Reach, Impact, Confidence e Effort (ou Impact/Confidence/Ease no caso de ICE) foram
      estimados com base em evidência disponível (dado real existente, frequência de uso
      observada), não em intuição pura.
- [ ] A opção "não fazer nada agora" foi considerada como baseline de comparação.
- [ ] O item foi comparado explicitamente contra pelo menos um outro item concorrente do roadmap,
      não avaliado isoladamente.
- [ ] Custo de manutenção contínua depois do lançamento entrou na conta, não só custo de
      construção inicial.

## Fase 5 — Escrita de requisitos

- [ ] Cada requisito tem um critério de aceite verificável e testável por alguém sem contexto
      tácito da conversa original.
- [ ] Nenhum requisito termina em "e outras melhorias" ou equivalente vago.
- [ ] Se a feature toca dado exibido ao usuário, o requisito especifica explicitamente os 4
      estados de `DataState<T>` (`live`/`stale`/`error`/`unavailable`) — não apenas o caminho
      feliz.
- [ ] Se a feature envolve mensageria, cobrança ou ação irreversível, o requisito já inclui a
      exigência de confirmação explícita do usuário antes de execução.
- [ ] Se a feature toca segurança/isolamento de tenant, o requisito especifica que o filtro é
      hardcoded, nunca controlável por modelo (ver [[../../context/decisions]] D4).

## Fase 6 — Definição de "pronto"

- [ ] O critério de "pronto" foi escrito antes do início da implementação, não inferido depois.
- [ ] O critério distingue "funciona no caminho feliz" de "pronto" — inclui tratamento de erro,
      estado vazio e estado de fonte não conectada quando aplicável.
- [ ] O critério inclui, quando aplicável, validação por smoke test (ex: simular fonte
      inacessível e confirmar que produz `error`, não dado falso).
- [ ] O critério de acessibilidade mínimo está incluído quando a entrega tem superfície visual.
- [ ] Existe uma forma (ainda que simples e manual) de saber depois se a entrega está sendo
      usada e é útil.

## Fase 7 — Confirmação e handoff

- [ ] Escopo confirmado explicitamente com Gustavo antes de qualquer implementação, se o item
      vinha de um módulo "planejado" do roadmap.
- [ ] O contorno do problema (requisitos + critério de pronto) foi entregue à skill de
      implementação líder sem prescrever a solução técnica.
- [ ] Nenhuma decisão de arquitetura foi tomada silenciosamente por esta skill quando deveria ser
      escalada para `software-architect`.

## Fase 8 — Fechamento e documentação

- [ ] `context/roadmap.md` foi atualizado refletindo o novo estado real do item (visão →
      confirmado → construído, ou bloqueio atualizado).
- [ ] Se a entrega envolveu uma decisão de escopo relevante, ela foi registrada em
      `context/decisions.md`.
- [ ] O resultado entregue foi validado contra o critério de aceite escrito na Fase 5, não contra
      impressão geral de "parece pronto".
- [ ] Se a entrega revelou uma lacuna de instrumentação (não dá para medir uso), isso foi
      registrado explicitamente em vez de silenciado.
