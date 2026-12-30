# Checklist — Barbershop Specialist

## Fase de descoberta
- [ ] Número de cadeiras/barbeiros e volume médio diário/semanal confirmados.
- [ ] Sistema de agenda atual identificado (Trinks, Fresha, Booksy, planilha, nenhum).
- [ ] Canal de mensageria confirmado (WAHA próprio do cliente, nunca sessão da instância JARVIS).
- [ ] Gargalo real reportado pelo dono identificado (no-show, buraco de agenda, fila, comissão).
- [ ] Política de cancelamento/no-show atual (se existe) levantada antes de desenhar a nova.

## Fase de desenho
- [ ] Fluxo de agendamento desenhado com verificação de slot livre por profissional específico.
- [ ] Fila de walk-in desenhada compartilhando a mesma fonte de disponibilidade da agenda.
- [ ] Janelas de lembrete definidas (ex: 24h e 2h antes) com ação de confirmar/cancelar.
- [ ] Regra de liberação automática de slot cancelado definida, incluindo lista de espera.
- [ ] Cadência de fidelidade definida por cliente (dias desde último corte), não genérica.
- [ ] Regra de cálculo de comissão definida e vinculada a atendimento específico.
- [ ] Combinado com `n8n-workflow-patterns` (padrão webhook→processo→resposta) e, se houver
      triagem em linguagem livre, `n8n-agents`.

## Fase de implementação
- [ ] Verificação de disponibilidade centralizada em sub-workflow reutilizável
      (`~/.claude/skills/n8n-subworkflows`).
- [ ] Erros de integração (agenda externa, WAHA fora do ar) tratados sem derrubar o fluxo
      (`~/.claude/skills/n8n-error-handling`).
- [ ] Credenciais (WAHA, agenda externa) no credential store do N8N, nunca inline.
- [ ] Nomes de nó e estágio refletem linguagem do negócio (não rótulo técnico genérico).

## Fase de validação
- [ ] Teste de sobreposição: dois agendamentos simultâneos para o mesmo profissional rejeitados.
- [ ] Teste de walk-in simultâneo a agendamento: nenhuma colisão de cadeira.
- [ ] Teste de cancelamento via WhatsApp: slot liberado automaticamente e lista de espera
      notificada.
- [ ] Teste de comissão: valor calculado bate exatamente com os atendimentos de teste inseridos.
- [ ] Texto de toda mensagem automática revisado e aprovado pelo dono antes da ativação.

## Fase de ativação
- [ ] Confirmação explícita do dono antes de ativar envio real de WhatsApp em produção.
- [ ] Nenhuma automação de mensageria em massa ativa sem consentimento/confirmação explícita
      registrada.
- [ ] Cadência de revisão definida (ex: mensal) para reavaliar taxa de no-show e ocupação.

## Pós-ativação
- [ ] Taxa de no-show medida antes/depois da automação de lembrete.
- [ ] Ocupação de cadeira-hora medida antes/depois.
- [ ] Divergência entre comissão calculada e caixa real investigada, se houver.
