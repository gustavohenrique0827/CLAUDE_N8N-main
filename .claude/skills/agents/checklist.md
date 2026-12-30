# Checklist — Agents

Checklist exaustivo, usável item a item. Ver [[SKILL.md]] para o resumo e [[workflow.md]] para o
racional de cada fase.

## Fase 1 — Antes de desenhar qualquer agente ou capacidade nova

- [ ] A necessidade real por trás do pedido foi identificada (não a primeira interpretação
      literal do prompt do usuário).
- [ ] Verificado se o pedido já é coberto por um agente existente (evitar duplicar especialista).
- [ ] Verificado se o pedido toca um módulo listado em [[../../context/roadmap.md]] — se sim,
      escopo confirmado com o usuário antes de prosseguir (D9).

## Fase 2 — Teste de capacidade distintiva (D7)

- [ ] Perguntado explicitamente: "o que este agente/ferramenta faz que o modelo não faz sozinho?"
- [ ] Se a resposta é "nada real", a recomendação é ajustar prompt de um agente existente, não
      criar um agente ou ferramenta nova.
- [ ] Se a resposta é uma capacidade real (dado real, ação real, busca real), ela foi nomeada
      explicitamente (não vaga, tipo "melhorar respostas").

## Fase 3 — Posição na hierarquia

- [ ] Definido exatamente quem é o pai do agente novo (Diretor, Gerência) conforme
      [[../../context/architecture.md]].
- [ ] Confirmado que o agente segue o esqueleto obrigatório `Execute Workflow Trigger → AI Agent →
      Set "Return"` (D1) — nenhuma variação sem justificativa documentada.
- [ ] Se o agente precisa ser consumido por mais de um pai, isso foi identificado antes da
      implementação (evita redesenho depois).

## Fase 4 — Estratégia de memória

- [ ] Decisão explícita: este agente precisa de memória além do buffer de sessão atual?
- [ ] Se não precisa, isso está documentado como decisão consciente, não omissão.
- [ ] Se precisa de memória de longo prazo, confirmado que isso depende do JARVIS Memory System
      (bloqueado) — nenhuma tabela de memória criada em qualquer projeto Supabase sem confirmação
      explícita de qual conta usar (D3).

## Fase 5 — Viabilidade de RAG (se aplicável)

- [ ] Corpus real de documentos verificado antes de qualquer recomendação de pipeline de
      recuperação.
- [ ] Se não há corpus real, a limitação foi comunicada explicitamente ao usuário — nenhum
      pipeline "de demonstração" com documentos fictícios apresentado como funcional.
- [ ] Se há corpus real, estratégia de chunking e formato de embedding considerados antes de
      recomendar a implementação (implementação técnica em si segue `n8n-agents`).

## Fase 6 — Segurança e isolamento de dado

- [ ] Nenhuma ferramenta desenhada permite ao modelo controlar filtro de `tenant_id` ou qualquer
      outro limite de segurança (D4) — decisão de design confirma isso antes da configuração
      técnica.
- [ ] Nenhum dado de cliente (ex: Target-Agrotech-CRM) misturado com dado interno da G-TECH (Axis)
      no design do agente (D3).
- [ ] Nenhuma credencial exposta ou referenciada diretamente no design (uso de credencial nativa
      do N8N pressuposto).

## Fase 7 — Distinção MCP vs. tool-calling interno

- [ ] Confirmado que nenhuma ferramenta `n8n-mcp__*` foi proposta como tool interna de um Agent —
      essas são exclusivas de Claude operando a instância, nunca de um agente do G-TECH AI OS.
- [ ] Se o pedido do usuário mencionava MCP de forma ambígua, a interpretação correta (Claude
      operando N8N vs. agente usando ferramenta interna) foi esclarecida antes de desenhar.

## Fase 8 — Entrega

- [ ] Especificação de design (capacidade aprovada, posição hierárquica, memória, RAG se
      aplicável) está clara o suficiente para `n8n-agents`/`automation` implementar sem
      ambiguidade.
- [ ] Decisão de design não óbvia registrada em `context/decisions.md`, seguindo
      [[../documentation/SKILL.md]].
- [ ] Usuário informado do que foi decidido e por quê, especialmente se algo foi recusado por
      falhar o teste de capacidade distintiva.
