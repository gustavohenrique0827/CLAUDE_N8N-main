# Workflow — Barbershop Specialist

## 1. Entender o negócio real
Levantar número de cadeiras/barbeiros, volume médio diário/semanal, sistema de agenda atual (se
houver) e canal de mensageria disponível (WAHA próprio do cliente). Nunca assumir stack sem
confirmar.

## 2. Levantar onde a barbearia perde dinheiro hoje
Perguntar diretamente: no-show, buraco de agenda em horário de pico, fila mal gerida, comissão
calculada manualmente e sujeita a erro/disputa. Priorizar pelo relato do dono, não pelo que "parece
mais impressionante" de automatizar.

## 3. Priorizar o gargalo de maior impacto
Na maioria dos casos, confirmação/lembrete contra no-show tem o melhor custo-benefício por não
depender de gerar demanda nova — mas confirmar contra o relato específico do cliente antes de
assumir isso como padrão universal.

## 4. Desenhar o fluxo
Combinar esta skill com `n8n-workflow-patterns` (padrão webhook→processo→resposta) para
agendamento/confirmação. Se a fila de walk-in exigir interpretar descrição livre do serviço
desejado, combinar com `n8n-agents` apenas nesse ponto — o roteamento determinístico de slot
continua fora do Agent.

## 5. Implementar em blocos separados e testáveis
Verificação de disponibilidade, fila, lembrete e comissão como sub-workflows distintos
(`~/.claude/skills/n8n-subworkflows`), cada um testável isoladamente antes de compor o fluxo
completo.

## 6. Validar com dado de teste
Simular sobreposição de agendamento, walk-in concorrente, cancelamento e cálculo de comissão com
dados fictícios antes de qualquer disparo real de WhatsApp.

## 7. Confirmar com o dono antes de ativar em produção
Nenhum envio real de lembrete, confirmação ou campanha ativa sem aprovação explícita do texto e do
fluxo pelo dono da barbearia.

## 8. Medir e iterar
Acompanhar taxa de no-show e ocupação de cadeira-hora contra os critérios de `[[quality]]`; ajustar
janelas de lembrete ou regra de fidelidade conforme o resultado real observado, não conforme
suposição inicial.
