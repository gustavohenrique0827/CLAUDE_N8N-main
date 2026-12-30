# Critérios de Qualidade Mensuráveis — Software Architect

"Funciona" e "excelente" se distinguem por sinais objetivos, não por adjetivo. Abaixo, os sinais
usados para avaliar uma decisão ou artefato de arquitetura neste projeto.

## Documentação da decisão

| Sinal | Funciona | Excelente |
|---|---|---|
| Existência de ADR | Decisão implementada sem registro | ADR existe, contexto+decisão+consequências+alternativas descartadas presentes |
| Legibilidade sem contexto tácito | Requer perguntar ao autor "por quê" | Pessoa nova entende o racional lendo só o ADR |
| Sincronia com `context/decisions.md` | Divergência não percebida | Toda decisão estrutural nova está refletida em até a mesma sessão de trabalho |
| Rastreabilidade | Decisão não referencia a restrição real que a motivou | ADR cita a restrição de plataforma/negócio específica (ex: "Agent não pode chamar Agent como tool") |

## Proporcionalidade

| Sinal | Funciona | Excelente |
|---|---|---|
| Nº de componentes novos introduzidos | Resolve o problema, mesmo com componente extra não usado hoje | Resolve o problema com o mínimo de componentes novos — nenhuma peça "para o futuro" sem gatilho real |
| Complexidade cognitiva | Um mantenedor entende com esforço | Um mantenedor entende em uma leitura, sem precisar reconstruir contexto externo |
| Reversibilidade preservada | Decisão pode ser desfeita com esforço alto | Decisão pode ser desfeita sem reescrever camadas não relacionadas |

## Consistência estrutural

| Sinal | Funciona | Excelente |
|---|---|---|
| Aderência ao padrão sub-workflow-por-agente | Nenhuma variação não documentada | Toda variação (se houver) tem justificativa forte registrada em ADR, conforme exigido por [[../../context/coding-standards]] |
| Aderência ao `DataState<T>` | Nenhum valor externo exibido sem passar pelo tipo | Cobertura validada por smoke test, como já feito no projeto (ver [[../../context/architecture]]) |
| Fronteira de segredos | Segredos não vazam para o navegador | Auditoria explícita confirma: nenhum segredo em resposta HTTP, log (`pino`) ou código versionado |
| Fronteira inteligência/interface | Backend não decide lógica de IA | Backend comprovadamente stateless em relação a decisões de IA — 100% relay para o webhook N8N |

## Segurança estrutural (limiares não negociáveis)

- **Zero** ocorrências de filtro de segurança (`tenant_id`) controlável via `$fromAI` ou qualquer
  valor influenciável pelo modelo.
- **Zero** credenciais/API keys em texto plano em workflow exportado, log ou resposta.
- **100%** dos workflows de mensageria com trava estrutural (IF explícito) contra broadcast não
  autorizado, não apenas instrução de prompt.
- **100%** dos workflows novos do G-TECH AI OS entregues inativos, ativação sempre como ato
  separado e explícito do usuário.

## Custo de reversão (proxy de qualidade arquitetural)

Métrica qualitativa usada de forma consistente: para cada decisão, estimar "quantas camadas
precisam mudar para reverter isso". Uma decisão excelente mantém esse número baixo mesmo quando a
decisão em si é significativa — ex: a escolha de manter `JARVIS_STREAMING_ENABLED=false` atrás de
uma flag é excelente porque a reversão custa uma linha de config, não uma reescrita.

- 1 camada afetada para reverter → decisão bem isolada (sinal de excelência).
- 2-3 camadas → aceitável, mas exige justificativa documentada.
- 4+ camadas ou reversão que exige migração de dado → tratar como one-way door desde o início,
  com confirmação explícita do usuário antes de implementar.

## Sinais de alerta objetivos (quando reabrir a análise)

- Um mesmo tipo de decisão estrutural sendo tomada de formas diferentes em partes diferentes do
  sistema (ex: dois agentes com esqueletos de workflow distintos sem justificativa) — sinal de
  inconsistência que deveria ter sido pego na revisão.
- Um ADR mais curto que o problema que resolve (ex: uma linha para uma decisão que afeta 3
  camadas) — sinal de que a análise não foi de fato feita ou não foi registrada com fidelidade.
- Tempo entre decisão e documentação maior que a duração da própria implementação — sinal de que o
  ADR foi escrito de memória, não no momento da decisão (ver [[anti-patterns]], item 5).
- Qualquer menção a "vamos generalizar isso para quando precisarmos" sem um caso real citado —
  sinal de arquitetura astronauta em andamento.

## Como medir "menor mudança correta"

Antes de aprovar uma decisão, comparar o diff estrutural proposto (nº de novos
workflows/serviços/tabelas/contratos) contra o diff mínimo teoricamente necessário para resolver o
problema declarado. Divergência grande e não justificada é sinal de generalização prematura ou de
resolução do problema errado.
