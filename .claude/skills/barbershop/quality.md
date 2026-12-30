# Quality — Barbershop Specialist

## Critérios mensuráveis

- Taxa de no-show medida antes e depois da automação de lembrete — meta de referência: redução
  perceptível já no primeiro mês de operação com lembrete em duas janelas ativo.
- Ocupação de cadeira-hora (horas agendadas/atendidas ÷ horas disponíveis por profissional) medida
  por período, não estimada.
- Zero sobreposição de horário por profissional em produção — qualquer ocorrência é falha crítica,
  não tolerância aceitável.
- 100% das linhas de comissão rastreáveis até um atendimento/agendamento específico — nenhum valor
  agregado sem lastro.
- Tempo entre cancelamento do cliente e liberação do slot na agenda: automático, sem intervenção
  manual.
- Tempo de resposta da fila de walk-in (estimativa de espera informada) confere com a
  disponibilidade real no momento da chegada.

## Sinais de excelência

- O dono da barbearia consegue explicar, sem consultar o desenvolvedor, por que um slot está
  ocupado ou liberado.
- Um barbeiro consegue conferir sua comissão semanal contra a própria memória dos atendimentos
  sem divergência.
- O fluxo de lembrete sobrevive a um cancelamento de última hora sem deixar slot travado.
- Nenhuma mensagem em massa foi enviada sem registro explícito de confirmação do dono.

## O que NÃO é excelência

- Redução de no-show alcançada às custas de mensagem excessiva/agressiva que gera reclamação de
  cliente.
- Fidelidade tratada como desconto genérico recorrente, sem relação com o padrão real de retorno
  do cliente.
- Comissão calculada por estimativa de "média por barbeiro" em vez de soma de atendimentos reais.
- Automação que funciona no fluxo feliz mas falha silenciosamente quando a integração externa
  (agenda, WAHA) está fora do ar.
