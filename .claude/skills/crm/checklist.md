# Checklist — CRM

Checklist acionável, item a item, organizado por fase. Use durante a entrega, não só na revisão
final.

## Fase 1 — Descoberta

- [ ] Confirmado explicitamente: este funil é do CRM interno da G-TECH (Axis) ou de um cliente
      específico? Nome do cliente/projeto registrado.
- [ ] Se for cliente: identificado o projeto Supabase e a credencial N8N corretos (nunca reutilizar
      `Supabase account 2` do Axis para dado de cliente).
- [ ] Processo de vendas atual levantado com quem realmente vende (não com quem pediu a
      automação, se forem pessoas diferentes).
- [ ] Ciclo de vendas médio (dias entre primeiro contato e fechamento) documentado.
- [ ] Ticket médio e variação de ticket documentados (afeta se scoring precisa ser granular).
- [ ] Canais de entrada de lead mapeados (formulário, WhatsApp, indicação, evento, anúncio).
- [ ] Quem toca o lead em cada etapa hoje (pessoa ou time) identificado.
- [ ] Motivo mais comum de perda de negócio levantado (input direto para scoring/nutrição).
- [ ] Volume mensal de leads atual e projetado levantado (afeta desenho de escalabilidade).
- [ ] Ferramentas já em uso (planilha, CRM antigo, WhatsApp Business) identificadas para plano de
      migração de dado, se houver.

## Fase 2 — Desenho do funil

- [ ] Lista de estágios proposta com no máximo 1 estágio "coringa" (nunca mais de um
      `outros`/`outros contatos`).
- [ ] Cada estágio tem critério objetivo de entrada escrito em uma frase verificável por dado.
- [ ] Cada estágio tem critério objetivo de saída (para o próximo estágio ou para perda).
- [ ] Estágio de perda (`perdido`/`descartado`) existe e tem campo de motivo obrigatório.
- [ ] Estágios validados com o time comercial real antes de implementar (não apenas com quem
      pediu a automação).
- [ ] SLA de resposta definido por estágio (ex: 4h no primeiro contato, 24h após proposta).
- [ ] Mecanismo de alerta de SLA estourado definido (quem recebe, por qual canal).

## Fase 3 — Modelo de scoring e nutrição

- [ ] Critérios de scoring listados com peso numérico explícito.
- [ ] Cada peso justificado por dado real (histórico de conversão) ou por hipótese explicitamente
      marcada como tal e destinada a validação futura.
- [ ] Threshold de qualificação definido (nota mínima para virar oportunidade ativa).
- [ ] Regra de nutrição para lead abaixo do threshold definida (frequência, canal, conteúdo).
- [ ] Regra de reengajamento para lead parado X dias em um estágio definida.
- [ ] Verificado que nenhuma regra de nutrição resulta em envio duplicado no mesmo dia pelo mesmo
      canal.

## Fase 4 — Desenho da automação N8N

- [ ] Diagrama de fluxo (captura → validação → scoring → roteamento → notificação → registro)
      esboçado antes de abrir o editor do N8N.
- [ ] Consultada a skill `n8n-mcp-tools-expert` antes de qualquer chamada MCP.
- [ ] Consultada `n8n-workflow-patterns` para o padrão de webhook/captura adequado.
- [ ] Se envolver agente de IA: consultada `n8n-agents` e aplicado o padrão de sub-workflow por
      agente do projeto (Execute Workflow Trigger → AI Agent → Set Return), nunca Agent chamando
      Agent direto.
- [ ] Nó de captura tem validação de campos obrigatórios antes de qualquer escrita em banco.
- [ ] Nó de escrita no Axis usa filtro de `tenant_id` fixo no nó (nunca `$fromAI`), se aplicável.
- [ ] Nó de notificação usa credencial WAHA correta e envia para destino único verificado (nunca
      lista de broadcast sem autorização explícita registrada).
- [ ] Caminho de erro desenhado para: campo obrigatório faltando, API externa fora do ar, nó de
      IA retornando resposta vazia/inválida.
- [ ] Consultada `n8n-error-handling` para o padrão de retry/erro do fluxo.

## Fase 5 — Implementação

- [ ] Verificados fluxos existentes (`list_workflows`) antes de criar um novo, para evitar
      duplicata.
- [ ] Workflow nomeado de forma clara e descritiva, seguindo o padrão do projeto (ex:
      `[Automação] Captura e Qualificação de Lead — <Cliente>`).
- [ ] Nós nativos usados sempre que possível antes de HTTP Request genérico.
- [ ] Credenciais existentes reutilizadas — nenhuma credencial nova criada sem necessidade real.
- [ ] Workflow criado/atualizado via MCP, não editado manualmente fora do padrão do projeto.

## Fase 6 — Validação

- [ ] Execução de teste feita com dado real (não só payload fictício) e resultado conferido linha
      a linha na tabela de destino.
- [ ] SLA de alerta testado forçando um estouro controlado.
- [ ] Caminho de erro testado forçando uma falha controlada (campo faltando, API indisponível).
- [ ] Confirmado que nenhuma mensagem foi enviada para número fora do autorizado durante o teste.
- [ ] Workflow permanece inativo até confirmação explícita do usuário para ativar, se for parte do
      G-TECH AI OS.
- [ ] Fluxo ativado somente após validação e confirmação do usuário.

## Fase 7 — Reporte e documentação

- [ ] ID do workflow, nome, tabelas tocadas e gatilho reportados ao usuário.
- [ ] Decisão de modelagem relevante (novo critério de scoring, novo estágio) registrada em
      `context/decisions.md` se for uma decisão que provavelmente se repete.
- [ ] Nenhuma API key ou credencial exposta no reporte, no workflow exportado ou em log.
