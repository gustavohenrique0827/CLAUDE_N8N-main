# Checklist — Performance

Uso item a item durante uma entrega de otimização. Ver [[workflow]] para o processo narrativo
completo por trás destas fases.

## Antes de começar (diagnóstico)

- [ ] Existe um relato concreto do problema (ex: "workflow X leva 12s", "LCP de 4.2s na tela de
      chat"), não apenas "está lento"?
- [ ] Foi definido o método de medição (DevTools Performance, `n8n_executions`, `EXPLAIN
      ANALYZE`, Lighthouse)?
- [ ] O baseline foi capturado e salvo (print, log, número) antes de qualquer mudança?
- [ ] Foi confirmado que o problema é reproduzível — não é um pico isolado de rede ou de carga
      do provedor OpenAI?
- [ ] Existe budget de referência para essa área (ver [[quality]]) ou ele precisa ser definido
      agora?
- [ ] O escopo do problema está isolado (é um nó específico do workflow? um componente
      específico do frontend? uma rota específica do backend?) ou ainda é difuso?

## Durante o profiling

- [ ] O profiling foi feito com a ferramenta correta para a camada (Chrome DevTools/Lighthouse
      para frontend; `n8n_executions`/tempo por nó para workflows; `EXPLAIN ANALYZE`/logs para
      queries; APM ou timestamps de log para backend)?
- [ ] O gargalo foi decomposto por segmento (rede vs. fila vs. processamento vs. espera de LLM)?
- [ ] Foi descartada a hipótese óbvia mas errada antes de seguir (ex: "parece ser o banco" — foi
      confirmado com `EXPLAIN ANALYZE` ou é suposição)?
- [ ] Se envolve LLM: o tempo de resposta do modelo foi isolado do tempo de lógica em volta
      (parsing, chamadas a ferramentas)?
- [ ] Se envolve N8N: foi verificado se o tempo é do próprio nó, de uma chamada HTTP externa
      dentro dele, ou de espera na fila de execução da instância?

## Durante a otimização

- [ ] A mudança testa uma única hipótese por vez (não várias mudanças misturadas no mesmo
      commit/edição)?
- [ ] A mudança é a menor que resolve a causa raiz identificada — não uma reescrita ampla?
- [ ] Nenhum filtro de segurança (tenant, validação `zod` de fronteira) foi removido ou
      enfraquecido para ganhar velocidade?
- [ ] Se a otimização introduz cache: existe estratégia de invalidação clara e documentada?
- [ ] Se a otimização introduz paralelismo: foi avaliada a contenção em recursos downstream
      (rate limit da API OpenAI, limite de conexões do Postgres/Supabase)?
- [ ] O comportamento funcional observável permanece idêntico, a menos que a mudança de
      comportamento seja o objetivo explícito e comunicado da tarefa?

## Antes de entregar

- [ ] O número "depois" foi medido com exatamente o mesmo método do baseline "antes"?
- [ ] A melhoria foi comparada contra o budget definido (resolvido / parcial / precisa de outra
      iteração)?
- [ ] Testes manuais ou automatizados confirmam que nada quebrou funcionalmente (ver skill
      `qa`)?
- [ ] Para mudanças em workflow N8N: o workflow foi validado (`validate_workflow`/
      `n8n_validate_workflow`, ver `n8n-validation-expert`) e permanece **inativo** se assim
      estava antes, sem ativação automática?
- [ ] Para mudanças no `jarvis-os/`: `npm run build`/typecheck dos três workspaces
      (`packages/shared` → `backend` → `frontend`, nessa ordem) continuam limpos?
- [ ] O ganho justifica a complexidade adicionada — outra pessoa lendo o código entende por que
      o cache/paralelismo/índice existe sem precisar perguntar?

## Pós-entrega (documentação e acompanhamento)

- [ ] O antes/depois foi documentado com números reais, não qualitativo ("mais rápido")?
- [ ] Se a mudança foi uma decisão arquitetural (ex: mudar padrão de processamento em nós N8N,
      introduzir paralelismo no fan-out da Diretoria), foi registrada em
      `context/decisions.md`?
- [ ] Se a otimização revelou um budget que não existia antes, ele foi capturado em [[quality]]
      ou em `context/` para reuso futuro?
- [ ] Foi verificado que a otimização não introduziu uma regressão em outro ponto do sistema
      (ex: paralelismo em um nó aumentou uso de memória do worker N8N)?
- [ ] Se aplicável, o custo de token/latência de LLM antes/depois foi registrado — útil tanto
      para performance quanto para controle de custo operacional.
