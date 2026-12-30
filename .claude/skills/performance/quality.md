# Critérios de qualidade — Performance

Critérios mensuráveis. Onde o projeto ainda não tem instrumentação real para medir um número
(ex: telemetria de produção do `jarvis-os/`, que ainda não foi deployado — ver
[[../../context/stack]]), o número abaixo é o **budget-alvo a validar no deploy**, não uma
métrica já confirmada em produção — isso é declarado explicitamente para não fabricar precisão
que ainda não existe.

## Core Web Vitals — `jarvis-os/` frontend

| Métrica | Budget-alvo | Ruim (requer ação) |
|---|---|---|
| LCP (Largest Contentful Paint) | < 2.5s | > 4s |
| INP (Interaction to Next Paint) | < 200ms | > 500ms |
| CLS (Cumulative Layout Shift) | < 0.1 | > 0.25 |
| TTI da interface de chat (sem esperar cena 3D) | < 2s | > 4s |

Medir com Lighthouse (modo local/produção) e Chrome DevTools Performance tab. A cena 3D
(`three`/R3F) **não deve** bloquear o TTI do chat — são orçamentos medidos separadamente (ver
exemplo 3 em [[examples]]).

## Frame budget — cena 3D (esfera holográfica)

- Alvo: 60fps (16.6ms por frame) em hardware de referência (o notebook/desktop de uso diário de
  Gustavo — não há requisito de suportar hardware de terceiros, já que é single-user).
- Aceitável com degradação: 30fps mínimo antes de considerar simplificar geometria/shaders ou
  reduzir efeitos de `@react-three/postprocessing`.
- Sinal objetivo de problema: jank visível no DevTools Performance tab (frames > 16.6ms
  marcados em vermelho) durante interação (rotação da esfera, animação de fala).

## Latência de workflows N8N

| Tipo de workflow | Budget-alvo | Método de medição |
|---|---|---|
| Especialista simples (1 chamada LLM, sem tool) | < 3s | `n8n_executions` / tempo total |
| Especialista com 1-2 tools (`supabaseTool`, web search) | < 6s | idem |
| Fan-out de Diretoria (múltiplos diretores) | < 8s até resposta consolidada | idem |
| `[G-TECH AI OS] JARVIS CORE` — resposta simples sem handoff | < 5s | idem |
| Briefing diário autônomo (não interativo, não bloqueia usuário) | < 30s, sem budget rígido | `n8n_executions` |

Workflows não-interativos (briefing diário) têm budget mais frouxo porque não bloqueiam
percepção de uso — a prioridade de otimização é sempre proporcional ao quanto o usuário espera
ativamente.

## Custo/latência de LLM

- Sinal objetivo de prompt inchado: system prompt de um especialista > ~1500 tokens sem
  justificativa de conteúdo (schema completo embutido, exemplos redundantes) — candidato a
  revisão.
- Toda chamada com tool-calling deve declarar claramente o motivo da tool ser necessária para
  aquela pergunta — tools chamadas "por via das dúvidas" são sinal de prompt mal desenhado.

## Consultas ao Axis (Supabase/Postgres)

- Toda query via `supabaseTool` segue o padrão `limit 20` a menos que haja justificativa
  documentada para outro valor (ver [[../../context/architecture]]).
- Sinal objetivo de problema: `EXPLAIN ANALYZE` mostrando `Seq Scan` em tabela que cresce
  (ex: `dev_sprint_tasks`, `finance_entries`) em vez de `Index Scan` para filtros usados com
  frequência (`tenant_id`, `created_at`).

## Backend `jarvis-os/`

| Métrica | Budget-alvo |
|---|---|
| Latência de relay (recebe request → chama webhook N8N → responde) sem contar tempo do N8N | < 50ms de overhead próprio |
| Handshake/latência de evento Socket.io | < 100ms |
| Uso de memória do processo Node em idle | sem vazamento ao longo de 24h de uptime (validar antes do deploy) |

## Sinais objetivos de que uma otimização é excelente (não apenas "funcionou")

- O número "depois" foi medido no mínimo 3 vezes e reportado como mediana ou faixa, não um
  único ponto.
- A melhoria percentual é maior que a variação natural observada entre execuções do baseline
  (evita reportar ruído como ganho).
- Nenhum teste funcional (manual ou automatizado) quebrou como resultado da mudança.
- A complexidade de código adicionada (linhas, camadas de indireção) é proporcional ao ganho —
  uma melhoria de 5% não justifica uma reescrita de 200 linhas.
- A decisão está documentada de forma que alguém sem contexto prévio entende o "porquê" em
  menos de um parágrafo.

## Sinais objetivos de que o sistema tem dívida de performance não tratada

- Nenhum budget está definido para uma área com uso ativo diário.
- Existem otimizações aplicadas sem número de baseline registrado em nenhum lugar.
- Logs de produção (`pino`) em nível `debug`/`info` com payloads completos.
- Nós N8N processando item a item operações vetorizáveis, identificados por tempo de execução
  desproporcional ao volume de dado.
