# Pedido para o SPY: método de funil, etapas e status

Anexe junto o PDF "S.P.Y. CRM — Arquitetura de Funil, Etapas e Status (Varejo / WhatsApp)". Este texto traz o que pedir agora e o que foi conferido no banco e no código em 27/11/2026 (commit f6bc147). Onde este texto e o PDF divergirem, avise antes de escolher.

## Regras do pedido

1. Ler o banco e o código atuais antes de escrever.
2. Entregar o plano e a migração **para revisão**. Não aplicar em produção sem aprovação explícita.
3. **Não alterar o comportamento de funis com o método desligado** (`metodo_ativo = false`, padrão).
4. Nada de remover tabela ou coluna. Não renomear nem reordenar etapas existentes (o id da etapa depende da posição).
5. Uma entrega por vez.

## Parte A — Fazer agora, sem tabela nova

**A1. Segurança (urgente).** `public.ai_usage_log_bkp_20261118` está sem RLS, e a chave pública consegue ler e alterar (cerca de 7 mil linhas). Ativar RLS sem política, ou apagar o backup somente com aprovação.

**A2. Mostrar a sugestão da IA ao vendedor.** Desde 27/11 o Agente Secreto não move mais lead para Perdido, Venda perdida ou Desqualificado. Quando a IA acha que seria o caso, ele grava em `leads.iaSummary` uma linha:

`Sugestao da IA (confirme): avaliar mover para <nome da etapa>.`

Hoje o vendedor não vê isso na ficha: `LeadCopilot` está atrás de `AI_OUTSIDE_AURORA_ENABLED = false`. Mostrar um cartão na ficha do lead (`src/components/ui/LeadDetailsModal.tsx`) e um selo no card do funil, com "Confirmar" (move pelo fluxo normal de mudança de etapa, pedindo o motivo) e "Ignorar" (remove a linha). É só exibição de texto já gravado, sem chamada de IA no SPY.

**A3. Comentário desatualizado.** `src/lib/funilStages.ts` diz que o Agente Secreto joga conversas não comerciais em Desqualificado. Não joga mais.

## Parte B — Entrega 1: fundação do banco (plano e migração para revisão)

### B1. Funis

- `crm_funis.etapas_config` é uma lista de `{nome, cor, iniciarMinimizado}` (10 funis ativos, todos preenchidos). Acrescentar `tipo` em cada item: `novo_lead`, `atendimento`, `orcamento`, `aguardando_pagamento`, `repescagem`, `ganho`, `perdido`, `desqualificado`.
- Colunas novas: `template` (`simples`, `completo`, `personalizado`) e `metodo_ativo` (boolean, padrão false).
- Preencher o tipo nos 2 funis que já estão no formato "Novo Lead > Orçamento > Repescagem > Ganho > Perdido > Desqualificado" (Casa São Paulo Sports `tzk459dzn8s` e Luminar `c97da5a8-9fcb-4555-aaea-45699829de86`), **sem ligar o método**.
- Não ativar o método nos funis importados (`kommo-*`, `maxdata-*`).

### B2. Tabelas novas (nenhuma existe hoje), todas com `tenant_id` e RLS no padrão atual

`crm_situacoes`, `crm_motivos`, `lead_notas`, `lead_status_historico` (somente inserção), `lead_timers`, `lead_sugestoes_ia`, `lead_pagamentos` (`gateway_id` único), `contato_status` (chave `tenant_id` + `phone_digits`). Colunas conforme o PDF, seção "Banco de dados".

### B3. Colunas novas

- `leads`: `situacao_codigo`, `situacao_desde`, `conversa_status`, `conversa_desde`, `sla_status`, `sla_vence_em`, `pagamento_status`, `etapa_origem_tipo`, `repescagem_motivo`, `repescagem_tentativa`, `pausa_ate`, `canal_venda`, `venda_id`.
- `tasks`: `origem`, `tipo`, `situacao_codigo`, `fecha_sozinha`.
- `notifications`: `nivel`, `lead_id`, `dedupe_key`, `canais`.
- `products`: `ciclo_recompra_dias`.

A conversão de dados antigos (temperatura, status de tarefa) fica para revisão separada.

### B4. Situações de fábrica (linhas sem `tenant_id`). Os códigos são proposta

| Etapa | Código | Nome exibido | Bola com | Prazo padrão |
|---|---|---|---|---|
| novo_lead | aguardando_1o_atendimento | Aguardando 1º atendimento | vendedor | 5 min (gestor aos 15) |
| novo_lead | em_qualificacao | Em qualificação | vendedor | 24h sem avanço |
| novo_lead | orcamento_a_enviar | Orçamento a enviar | vendedor | 2h |
| orcamento | orcamento_enviado | Orçamento enviado | cliente | 2h, D+1, D+3 |
| orcamento | em_negociacao | Em negociação | os dois | 24h sem avanço |
| orcamento | aguardando_pagamento | Aguardando pagamento | cliente | Pix 2h, cartão 24h, boleto no vencimento |
| orcamento | pagamento_expirado | Pagamento expirado | vendedor | 2h |
| repescagem | sumiu | Sumiu | sistema | D+1, 2, 4, 7, 10, 15, 21 |
| repescagem | adiou | Adiou | sistema | data combinada |
| repescagem | preco_condicao | Preço / condição | sistema | 7 dias |
| repescagem | vai_pesquisar | Vai pesquisar / comparar | sistema | 3 a 5 dias |
| repescagem | sem_estoque | Sem estoque | sistema | quando o produto voltar |
| ganho | a_entregar | A entregar / retirar | vendedor | prazo de entrega |
| ganho | concluida | Concluída | sistema | — |
| perdido | preco | Preço | — | — |
| perdido | concorrente | Concorrente | — | — |
| perdido | sem_retorno | Sem retorno | — | — |
| perdido | desistiu | Desistiu / sem necessidade | — | — |
| perdido | fora_de_area | Fora de área / frete | — | — |
| perdido | pagamento_recusado | Pagamento recusado | — | — |
| desqualificado | nao_lead | Não-lead (spam, engano) | — | — (fora da conversão) |

`crm_motivos`: repescagem usa os 5 códigos de repescagem, com a cadência da tabela; perda usa os códigos de perdido e `nao_lead`, este com `conta_na_conversao = false`.

**Pronto quando:** um funil de teste tem etapas tipadas e as situações padrão carregadas, e nada muda nos funis com o método desligado.

## Parte C — Pontos do sistema atual que o PDF não cobre (considerar no plano)

1. **Um lead por telefone.** O índice `leads_tenant_phone_uniq` (com exceção para leads da empresa `85917b01-b7c6-4ca6-95cb-6afe8393f72f` que não vêm do agente), o índice de `lead_contatos`, o gatilho `trg_leads_phone_vs_contatos`, `server/leadUpsert.ts` e `src/lib/leadDedupe.ts` impedem ou mesclam um segundo lead do mesmo telefone. Recompra e reativação ("novo negócio no mesmo contato") não funcionam sem mudar isso.
2. **Motivo de perda.** O PDF manda usar `lost_reason`, mas o gatilho `webhook_lead_status_changed` dispara "Negócio Perdido" por `loss_reason`. Unificar sem quebrar o webhook.
3. **Etapas obrigatórias.** `ETAPAS_SISTEMA` e o gatilho `crm_funis_etapas_obrigatorias` exigem Ganho, Perdido e Desqualificado, reconhecidos pelo nome.
4. **Regras por nome ou posição que devem passar a usar o tipo:** `src/lib/statusPelaEtapa.ts`, `src/lib/leadStatus.ts`, `findWonStage` e `isNovoLeadStage`, `trg_zz_leads_closed_at` (nome), `trg_automacao_lead_etapa` (posição).
5. **Gatilhos em `leads` (18).** `trg_ads_conversion` dispara com status `Fechado` ou qualquer mudança de etapa. Mapear todos antes da entrega 2 para não disparar em dobro.
6. **SLA já existe em duas partes:** `crm_sla_rules` (`SettingsCRMSLA.tsx`) e "Cliente esperando resposta" (`SettingsSLAResposta.tsx`, `src/lib/slaResposta.ts`, configuração `crm_sla_resposta`, com fluxo no n8n). Estender, não recriar.
7. **Dados hoje:** temperatura com 27.529 "Warm", 104 quente, 83 morno, 15 frio. Status de tarefa: 14.692 "Em Aberto", 3.879 "Done", 1.519 "To Do", 15 "A Fazer", 4 "Concluída". Há colunas duplicadas (`stageId`/`stage_id`, `scoreIA`/`score_ia`).

## Parte D — O que os agentes (n8n) já fazem. Não duplicar no SPY

- Nunca movem para etapa de perda ou desqualificação; gravam a sugestão (item A2).
- Movem para Ganho com comprovante enviado pelo cliente ou confirmação de recebimento do vendedor (até 3 dias, conversa comercial, sem pedido de estorno).
- Movem de Novo Lead para Orçamento quando o vendedor envia preço, Pix ou orçamento (fora dos funis importados).
- Não desfazem Ganho.
- Reconhecem etapas pelo **nome** (ganho/fechado, perdido/desqualificado, orçamento/proposta/oferta/preço). Avisar antes de renomear etapas. Quando o `tipo` existir, os agentes serão ajustados para usá-lo, e para chamar as funções `spy_*` quando a entrega 2 estiver pronta.
- Gravam `customFields.comprovantes` (quando o comprovante é imagem), `customFields.cadastro_rapido` e `customFields.ultima_intencao`.

## Parte E — Entregas seguintes (um pedido para cada)

2. **Motor de regras:** funções `spy_mudar_situacao`, `spy_mover_etapa`, `spy_enviar_repescagem`, `spy_registrar_pagamento`, `spy_registrar_venda_presencial`, `spy_pausar_ate`, `spy_marcar_perdido`, `spy_reativar`, `spy_aceitar_sugestao`/`spy_recusar_sugestao`, `spy_desfazer`; gatilhos de nota e histórico; padronizar `tasks.status`.
3. **Telas do vendedor:** Kanban (`src/pages/crm`), ficha do lead (`LeadDetailsModal.tsx` e `lead-details/`), tarefas (`src/pages/operative/tarefas`), modais (nota de transição, repescagem, perdido, pagamento, venda presencial, mais tempo), cartão de sugestão e aviso de desfazer. Nenhum modal com mais de 4 campos.
4. **Tempo e alertas:** motor de timers no n8n, gatilho em `chat_messages`, Repescagem automática (72h, 7 tentativas), regra de foco, notificações por nível (`notificationRules.ts`, `SettingsNotificacoes.tsx`), Minha fila e Fila de Repescagem. Com limite diário de envio e parada imediata no opt-out.
5. **Copiloto e pagamento:** leitura da conversa, sugestões, temperatura, webhook do gateway do cliente, venda presencial.
6. **Recompra e inteligência:** `contato_status`, pós-venda, recompra (campo no `ProdutoModal.tsx`), painel de métricas, resumo do gestor, configurações e assistente de ativação.

## Decisões que precisam de resposta

- "Não-lead" é situação de Venda perdida (PDF, mapa de situações) ou etapa Desqualificado própria (PDF, planejamento)? A tabela B4 assume etapa própria.
- Pagamento: só gateway ou vendedor (PDF), ou o comprovante do cliente também vale, como os agentes fazem hoje?
- Copiloto na ficha do lead contraria a regra atual "IA só dentro da Aurora" (`featureFlags.ts`). Mudar a regra?
- Situação em `leads` ou em `lead_funis`.
- Motor de timers no n8n ou agendado no banco.
- Opt-out de WhatsApp: palavra-chave, botão ou os dois.
