# Examples — COO Advisor

## 1. `dev_sprint_tasks` como fonte real de dado de projeto
O Axis já tem dado real de projeto em `dev_sprint_tasks` (ver `[[../../context/architecture.md]]`).
**Por quê é bom exemplo**: um COO avalia prazo e gargalo olhando esse dado real, não perguntando
informalmente "como está indo o projeto".

## 2. Ruim vs. bom — dependência de heroísmo
**Ruim**: o briefing diário do JARVIS depende de alguém lembrar de configurar manualmente todo
dia. **Bom**: o `Autonomous Daily Briefing` (ver `[[../../context/architecture.md]]`) roda via
Schedule Trigger, sem dependência de lembrança humana — processo real, não heroísmo.

## 3. Capacidade operacional antes de aprovar demanda nova
Antes de aprovar uma campanha de marketing agressiva, um COO avaliaria se a operação (suporte,
implementação) tem capacidade real de atender ao volume de lead gerado — evita o cenário de
vender mais do que a empresa consegue entregar bem.

## 4. Gargalo identificado por dado, não achismo
Se `dev_sprint_tasks` mostra que uma categoria de tarefa está sistematicamente atrasada, isso é
um sinal real de gargalo a investigar — não uma impressão subjetiva de "parece que está lento".
