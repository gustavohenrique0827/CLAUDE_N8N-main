# Examples — Healthcare Specialist

## 1. Ruim vs. bom — lembrete de consulta
**Ruim**: "Lembrete: sua consulta de acompanhamento oncológico é amanhã às 14h" (expõe
diagnóstico sensível em WhatsApp, canal não necessariamente seguro/privado no dispositivo do
paciente). **Bom**: "Lembrete: sua consulta com Dr(a). {{nome}} é amanhã às 14h" — minimiza dado
sensível exposto.

## 2. Minimização de dado no fluxo de confirmação
Um fluxo de confirmação de presença só precisa de nome, data/hora e confirmação — não precisa
incluir motivo da consulta na mensagem automatizada.

## 3. Nunca automatizar decisão clínica
**Ruim**: um agente de IA respondendo "isso parece ser X, tome Y" a uma pergunta de sintoma.
**Bom**: agente direciona para agendamento com o profissional, nunca opina clinicamente.

## 4. Controle de acesso rigoroso ao dado sensível
Se uma automação de clínica usa Supabase (Axis-like), o filtro de tenant e o controle de RLS
merecem revisão extra rigorosa comparado a um vertical de dado menos sensível — mesmo princípio
de `[[../database/SKILL]]`, aplicado com margem de segurança maior.
