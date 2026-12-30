# Best Practices — Barbershop Specialist

1. **Priorizar redução de no-show antes de aquisição de cliente novo** — o ganho de preencher
   cadeira-hora ociosa por lembrete/confirmação normalmente supera, em custo-benefício, qualquer
   campanha de aquisição, porque não depende de gerar demanda nova.
2. **Modelar disponibilidade por profissional, não por barbearia como um todo** — dois barbeiros
   podem ter agendas completamente diferentes no mesmo horário; tratar como um único calendário
   agregado esconde conflito real.
3. **Unificar walk-in e agendado na mesma fonte de disponibilidade** — nunca operar fila física e
   agenda online como sistemas paralelos que não se enxergam.
4. **Lembrete em duas janelas, não uma só** — uma confirmação 24h antes reduz esquecimento; uma
   segunda 2h antes captura o cliente que esqueceu mesmo confirmando.
5. **Liberar slot automaticamente no cancelamento, com lista de espera acoplada** — cadeira-hora
   liberada e não reaproveitada é a mesma perda que nunca ter sido preenchida.
6. **Fidelidade calibrada pela cadência real do cliente, não por calendário fixo** — mensagem que
   chega quando o cliente já está pensando em cortar converte mais que desconto em data
   arbitrária.
7. **Comissão sempre rastreável até o atendimento de origem** — nunca apresentar valor agregado
   sem lastro auditável, mesmo princípio de honestidade de dado usado em outras skills do projeto.
8. **Sessão de mensageria exclusiva por cliente** — nunca reaproveitar credencial/sessão WAHA da
   instância JARVIS (uso pessoal de Gustavo) para atendimento comercial de terceiro.
9. **Confirmar consentimento antes de qualquer campanha em massa** — mesmo em base pequena, evitar
   o desgaste de mensagem não solicitada; seguir o princípio de `[[../../context/decisions]]`, D10.
10. **Integrar por cima do sistema de agenda existente antes de propor substituição** — o ganho
    real (lembrete, fidelidade, comissão) raramente depende de trocar o core de agendamento.
11. **Dimensionar a solução ao porte real do cliente** — barbearia de 1 cadeira precisa de fluxo
    simples; rede de unidades precisa de roteamento e consolidação entre unidades.
12. **Tratar toda falha de integração com alerta visível**, nunca silenciosa — lembrete que não sai
    por falha de WAHA sem ninguém perceber é pior do que nunca ter existido, porque cria falsa
    sensação de cobertura.
