# Auditoria de IA e infraestrutura — 30/12/2026

Escopo: n8n (562 workflows), banco do SPY (Supabase), fila do Agente Secreto, uso de IA.
Só leitura, exceto o item "fila" (939 jobs antigos marcados como dead_letter, a pedido do usuário).
Não auditado: servidor do Ollama e VPS (SSH só com liberação; EasyPanel recusando token; o Ollama não respondeu a consulta direta do computador local em 10 s, embora o n8n o alcance).

## Fatos comprovados

| Área | Achado |
|---|---|
| Fila | 939 jobs presos em retrying (699 timeout de 60 s, 240 sem erro), todos sem tentativa desde 29/12. Hoje: 56 done, 0 retrying. Agora 948 dead_letter. |
| Uso de IA (30 dias) | 16.464 chamadas do gemma4:e4b (Ollama local), ~60,5 milhões de tokens ESTIMADOS por contagem de caracteres. 99 chamadas gemini-3.1-flash-lite. Custo de API desprezível; o custo real é tempo de CPU. |
| Leads | 29.556 ativos. CORRIGIDO na Fase 2: a maioria vem de importação (Kommo 14.849, Max Data 5.651), sem conversa de WhatsApp, então "12% com resumo" não é falha. Os campos da IA usam as chaves `currentRole` (cargo, 81 leads em 60 dias), `teamSize` (colaboradores, 47), `setor` (25) e `decisorNome` (40); a medição inicial usou chaves erradas e por isso deu zero. |
| Segurança n8n | 562 workflows varridos. 6 críticos (JWT embutido em nós), 24 altos (14 webhooks sem autenticação, 10 "cartão" embutido, provável falso positivo), 236 médios (89 sem tratamento de erro). Todos os críticos estão em workflows ativos. |
| Segurança Supabase | 1 ERROR: view `external_integrations_safe` com SECURITY DEFINER. 62 funções SECURITY DEFINER executáveis por anon/authenticated. 17 funções com search_path mutável. 186 tabelas expostas ao anon via GraphQL (inclui schema `backups`). 31 tabelas com RLS e sem política. pg_net e http no schema public. |
| Performance Supabase | 99 índices nunca usados. 16 FKs sem índice. 10 policies RLS com auth.<fn>() sem (select ...). 14 tabelas com múltiplas policies permissivas. 13 tabelas de backup sem chave primária. |
| Tamanho | cron.job_run_details 407 MB (job a cada minuto do push; limpeza semanal de 14 dias existe). maxdata_* ~800 MB. aurora_events 166 MB e aurora_audit_log 98 MB sem retenção. |
| Erros n8n atuais | Só nos workflows do Rodrigo (x2jibhkP2hFgG5qR, 0qqFniHacqASWQc8) e QTx81utj6gH1POVC (1 por hora). Fora do escopo por decisão do usuário. |
| Organização | Muitos TEMP/TMP (arquivados e alguns ativos). ~100 workflows "Tool - SPY ..." quase iguais (6 a 8 nós). 15 cópias do Agente Secreto com 166 nós cada e o mesmo código. |

## Hipóteses (não comprovadas)
- Os timeouts da fila vinham do Ollama sobrecarregado (CPU, sem GPU) nas semanas de 02/11, 16/11, 14/12 e 21/12.
- cargo/colaboradores zerados porque a conversa raramente traz esses dados, não por falha do prompt. Testar com conversa real antes de mudar o schema (colaboradores como inteiro obrigatório forçaria número inventado e mudaria porte/funil).
- Os "cartões" embutidos são texto que parece cartão (falso positivo).

## Plano (ordem de prioridade)

### Fase 1 — Segurança (P1, 1 a 2 dias, precisa de ok por item)
1. Substituir os 6 JWT embutidos (workflows L39xtLKHsOQZ1bFE e n8HEtn16lNBP6wis) por credencial do n8n. Antes, descobrir qual chave é (anon ou service role); se for service role, rotacionar.
2. Autenticar os 14 webhooks abertos ativos (exceto o chat do SPY, que já tem login no app; não reabrir sem autenticação).
3. Supabase: trocar a view SECURITY DEFINER por security_invoker; revogar EXECUTE de anon nas 13 funções expostas; revogar SELECT de anon/authenticated no schema `backups`. Sem migração de tabelas novas.

### Fase 2 — Confiabilidade da IA (P1/P2, 2 a 3 dias)
4. Medir o tempo real de inferência do Ollama (com liberação de SSH) e decidir: subir o timeout de 60 s, OLLAMA_NUM_PARALLEL ou GPU.
5. Criar alerta simples: quando existirem jobs em retrying há mais de 6 h, avisar no grupo de TI.
6. Teste do campo cargo/setor/colaboradores com 20 conversas reais; só então ajustar prompt/schema nos 15 agentes e propagar para modelo e cópias.
7. Backfill do resumo da IA: 88% dos leads sem resumo (rodar à noite, 2 análises por vez, com ok).

### Fase 3 — Camada de parâmetros dos funis (P2, depende da lista do usuário)
8. Receber a lista (nome da automação, colar, ou autorização para derivar dos funis cadastrados).
9. Guardar os parâmetros em `app_settings` (sem migração) e fazer o Agente Secreto carregar só as regras da etapa/funil do lead. Menos tokens por chamada, resposta mais rápida e mais consistente.
10. Documentar no rascunho `agente-secreto-parametros-v1.md` e registrar em `context/decisions.md`.

### Fase 4 — Higiene e custo (P3, contínuo)
11. Retenção: aurora_events e aurora_audit_log (ex.: 90 dias) e cron.job_run_details para 7 dias.
12. Arquivar workflows TEMP/TMP ainda ativos; apagar só com ok.
13. Banco: índices nas 16 FKs, ajuste de 10 policies RLS (select auth.uid()), remover índices não usados depois de 30 dias de observação.
14. Unificar os ~100 workflows "Tool - SPY" em poucos com parâmetro de operação (refatoração grande, fazer por último).

## Riscos
- Mexer em webhooks e JWT pode derrubar integrações que usam a URL ou a chave antiga: testar um por vez, com a cópia sem autenticação apagada depois.
- Qualquer mudança de prompt/schema precisa valer para os 15 agentes + modelo (regra "propagar para todos").
- Julia continua desligada; Ollama continua como IA do Agente Secreto; nenhuma troca por API sem pedido explícito.
