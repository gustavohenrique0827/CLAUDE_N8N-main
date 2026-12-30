# Examples — Automation & N8N (Estratégico)

## 1. Padrão sub-workflow-por-agente como decisão de arquitetura de automação
O JARVIS decidiu que cada agente especialista é seu próprio workflow, chamado via
`toolWorkflow` (ver `[[../../context/architecture.md]]`). **Por quê é bom exemplo**: a decisão
não foi estética — foi forçada por uma restrição real do N8N (Agent não pode chamar Agent
diretamente). Toda decisão de arquitetura de automação deveria nascer de uma restrição real
identificada, não de preferência.

## 2. Ruim vs. bom — idempotência
**Ruim**: workflow de notificação de lead que, se reexecutado (retry de erro de rede), envia a
mensagem de WhatsApp duas vezes. **Bom**: workflow verifica se a notificação já foi enviada
(registro de estado) antes de enviar novamente.

## 3. Briefing diário autônomo — automação com escopo honesto
O `[G-TECH AI OS] Autonomous Daily Briefing` (ver `[[../../context/architecture.md]]`) compõe um
check-in sem fabricar "eventos/alertas" que não existem — automação que só reporta o que é real,
mesmo que isso signifique um briefing mais simples do que o "ideal".

## 4. Avaliar antes de automatizar
Um processo executado uma vez por mês, com baixo custo de erro manual, provavelmente não
justifica o investimento de construir e manter um workflow — automação deveria ser proporcional
à frequência e ao custo real do processo manual.
