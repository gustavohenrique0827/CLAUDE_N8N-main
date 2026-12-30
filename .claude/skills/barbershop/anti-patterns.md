# Anti-Patterns — Barbershop Specialist

1. **Agendar sem checar disponibilidade real do profissional.** Sintoma: dois clientes com o
   mesmo horário e o mesmo barbeiro. Correção: toda confirmação de agendamento verifica o slot
   livre daquele profissional específico antes de gravar, nunca só a disponibilidade geral da
   barbearia.
2. **Fila de walk-in desconectada da agenda.** Sintoma: cliente de fila física chamado no mesmo
   horário de um agendado. Correção: fila e agenda compartilham a mesma fonte de verdade de
   disponibilidade (ver `[[examples]]`, caso 2).
3. **Lembrete de confirmação ausente ou tarde demais.** Sintoma: taxa de no-show alta sem nenhum
   contato prévio automatizado. Correção: pelo menos duas janelas de lembrete (ex: 24h e 2h antes)
   com opção de confirmar/cancelar.
4. **Cancelamento não libera o slot automaticamente.** Sintoma: horário fica bloqueado na agenda
   mesmo depois do cliente avisar que não vai. Correção: resposta de cancelamento aciona liberação
   automática e notifica lista de espera, se houver.
5. **Fidelidade por pontos genéricos em vez de cadência real de corte.** Sintoma: programa de
   pontos idêntico ao de um e-commerce, sem relação com o ciclo real de retorno do cliente.
   Correção: calcular dias desde o último atendimento e agir sobre a cadência individual (ver
   `[[examples]]`, caso 1).
6. **Comissão calculada sem lastro em atendimento real.** Sintoma: extrato de comissão que o
   barbeiro não consegue conferir contra o que de fato atendeu. Correção: cada linha de comissão
   rastreável até um agendamento/atendimento específico.
7. **Campanha promocional disparada sem consentimento explícito.** Sintoma: mensagem em massa
   para toda a base sem confirmação prévia do dono. Correção: aplicar o mesmo princípio de
   `[[../../context/decisions]]`, D10 — nenhum broadcast sem autorização explícita.
8. **Sessão/credencial WAHA compartilhada entre clientes ou com a instância pessoal do JARVIS.**
   Sintoma: número/sessão do assistente pessoal de Gustavo (`Jarvis`,
   `5563981123932` — ver `[[../../context/architecture]]`) usado para mensageria comercial de
   terceiro. Correção: credencial e sessão exclusivas por cliente.
9. **Credencial de agenda externa hardcoded em expressão do nó.** Sintoma: token de API visível em
   parâmetro de nó em vez de no credential store. Correção: sempre credential store do N8N.
10. **Ignorar que o cliente já usa um sistema de agenda funcional.** Sintoma: propor substituição
    completa quando o ganho buscado (lembrete, fidelidade) poderia vir de integração por cima.
    Correção: avaliar API/webhook do sistema existente antes de propor troca (ver `[[examples]]`,
    caso 6).
11. **Tratar erro de integração (WAHA fora do ar, agenda externa instável) como falha silenciosa.**
    Sintoma: mensagem de lembrete simplesmente não sai e ninguém percebe. Correção: combinar com
    `~/.claude/skills/n8n-error-handling` para alerta visível.
12. **Dimensionar complexidade errada para o porte do cliente.** Sintoma: roteamento sofisticado
    de múltiplos profissionais para uma barbearia de 1 cadeira, ou lógica simplificada demais para
    uma rede de várias unidades. Correção: dosear a arquitetura ao volume real (ver `[[SKILL]]`,
    padrões obrigatórios, Escalabilidade).
