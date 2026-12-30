# Exemplos — Barbershop Specialist

Casos comentados com o porquê. Ver `[[SKILL]]` para a lente geral e `[[workflow]]` para o
passo a passo aplicado em cada caso.

## 1. Lembrete de cadência vs. desconto genérico

**Situação**: barbearia pede "quero mandar mensagem para os clientes voltarem mais".

**Abordagem ruim**: disparo mensal de cupom de desconto para toda a base cadastrada, no mesmo
dia, independente de quando cada cliente cortou o cabelo pela última vez.

**Abordagem boa**: calcular, por cliente, dias desde o último atendimento registrado na agenda; ao
atingir a cadência média dele (ex: 18-22 dias), disparar mensagem individual ("Faz um tempinho
desde seu último corte — bora agendar?") com link direto de agendamento.

**Porquê**: a boa aqui converte melhor porque chega no momento em que o cliente já está pensando
em cortar o cabelo, não em um dia arbitrário do calendário. Também evita o desgaste de mensagem em
massa não solicitada (ver `[[../../context/decisions]]`, D10, mesmo princípio reaplicado a cliente
externo).

## 2. Fila de walk-in desconectada da agenda

**Situação**: barbearia com agenda online e fila física de quem chega sem hora marcada.

**Abordagem ruim**: sistema de fila separado (senha física ou app isolado) que não enxerga os
horários já agendados — um walk-in pode ser chamado exatamente quando um cliente agendado está
sentando na cadeira.

**Abordagem boa**: fila e agenda compartilham a mesma fonte de disponibilidade; o walk-in recebe
uma estimativa de espera calculada contra os horários já ocupados, e o sistema nunca promete um
horário que colide com agendamento confirmado.

**Porquê**: a colisão entre walk-in e agendado é o erro operacional mais visível e mais
constrangedor para o dono — dois clientes esperando a mesma cadeira ao mesmo tempo destrói
confiança na automação inteira, mesmo que o resto do fluxo funcione bem.

## 3. Comissão calculada sem lastro em atendimento real

**Situação**: barbearia pede fechamento automático de comissão semanal por barbeiro.

**Abordagem ruim**: comissão calculada como percentual de uma "meta" ou estimativa de faturamento
do barbeiro, sem vincular a atendimentos específicos.

**Abordagem boa**: cada atendimento concluído grava serviço + valor + barbeiro; o fechamento soma
exatamente esses registros e produz um extrato rastreável, item a item, até o agendamento de
origem.

**Porquê**: comissão é dinheiro saindo do caixa direto para uma pessoa — qualquer divergência entre
o que o barbeiro acha que fez e o que o sistema calculou vira conflito. Rastreabilidade total é o
requisito não-negociável aqui, o mesmo princípio de honestidade de dado usado em outras skills
deste projeto (ver `[[../../context/architecture]]`, princípio `DataState<T>`).

## 4. Confirmação de horário via WAHA sem liberar slot no cancelamento

**Situação**: cliente recebe lembrete 24h antes, responde "não vou poder", mas o horário continua
bloqueado na agenda até alguém perceber manualmente.

**Abordagem ruim**: tratar a resposta de cancelamento apenas como texto registrado em log, sem
ação automática sobre a agenda.

**Abordagem boa**: resposta de cancelamento aciona liberação automática do slot e, se houver lista
de espera, notifica o próximo cliente da lista com a vaga aberta.

**Porquê**: um slot que fica bloqueado por engano é cadeira-hora perdida — exatamente o ativo
escasso que esta skill existe para proteger (ver `[[SKILL]]`, mentalidade central).

## 5. Reuso indevido da sessão WAHA do JARVIS para cliente de barbearia

**Situação**: ao configurar o envio de lembretes, é tentador reaproveitar a credencial WAHA já
configurada na instância N8N (sessão `Jarvis`, número `5563981123932`, ver
`[[../../context/architecture]]`).

**Abordagem ruim**: usar a mesma sessão/número do JARVIS para mandar lembrete de barbearia
cliente — mistura identidade do assistente pessoal de Gustavo com atendimento comercial de
terceiro.

**Abordagem boa**: cada cliente-barbearia recebe sessão e número WAHA próprios, configurados como
credencial isolada no N8N, nunca reaproveitando a instância pessoal do JARVIS.

**Porquê**: mesma disciplina de isolamento de dado de cliente vs. dado interno já documentada para
Axis vs. Target-Agrotech-CRM (ver `[[../../context/business]]`) — aplicada aqui à camada de
mensageria em vez de à camada de dado.

## 6. Cliente já usa sistema de agenda (Trinks/Fresha) — substituir ou integrar?

**Situação**: barbearia pede "um sistema de agendamento" e já usa Trinks para agenda dos
barbeiros.

**Comparação lado a lado**:

| Critério | Substituir por sistema novo | Automatizar por cima do existente |
|---|---|---|
| Tempo de implantação | Alto — retreinar equipe, migrar histórico | Baixo — usa API/webhook do que já existe |
| Risco de resistência da equipe | Alto | Baixo |
| Ganho real buscado (lembrete, fidelidade) | Não depende de trocar o core | Entregue diretamente |

**Decisão**: automatizar por cima do sistema existente (lembrete, fidelidade, comissão) sempre que
o ganho buscado não depender da agenda em si — só propor substituição quando o sistema atual não
tiver API/webhook algum ou não suportar o modelo de negócio real (múltiplos profissionais,
serviços variáveis).

**Porquê**: propor troca de sistema sem necessidade gera atrito desproporcional ao ganho — mesmo
raciocínio de simplicidade aplicado em `[[../real-estate/SKILL]]` para CRM de imobiliária.
