# Resources — Barbershop Specialist

## Referências internas
- `[[../../context/architecture]]` — credencial e sessão WAHA da instância JARVIS
  (`tzcXTWcCFpiiCWE0`, sessão `Jarvis`, número `5563981123932`) — referência de como uma
  credencial WAHA é configurada no N8N, nunca reaproveitada para cliente externo.
- `[[../../context/business]]` — separação obrigatória entre dado de cliente e dado interno da
  G-TECH, aplicada aqui a qualquer cliente de barbearia.
- `[[../../context/decisions]]`, D10 — política de não-broadcast sem autorização, base do
  princípio de consentimento aplicado a campanhas de barbearia.
- `[[../database/SKILL]]` — modelagem de schema quando a barbearia precisa de estrutura de dado
  nova (agenda, comissão) além do que o sistema existente oferece.
- `[[../restaurant/SKILL]]` — vertical irmão de automação de atendimento com ativo escasso
  diferente (mesa/turno em vez de cadeira-hora); útil para contraste de padrão.
- `~/.claude/skills/n8n-workflow-patterns` — padrão webhook→processo→resposta usado no
  agendamento/confirmação.
- `~/.claude/skills/n8n-subworkflows` — como isolar verificação de disponibilidade, fila e
  comissão em blocos reutilizáveis.
- `~/.claude/skills/n8n-error-handling` — tratamento de falha de integração (agenda externa, WAHA)
  sem queda silenciosa.
- `~/.claude/skills/n8n-agents` — quando a triagem de walk-in exige interpretar descrição livre do
  serviço desejado.

## Sistemas de agenda comuns no mercado
- Trinks, Fresha, Booksy — sistemas de agenda com API/webhook que costumam já resolver o core de
  agendamento; avaliar integração antes de propor substituição.

## Canal de mensageria
- WAHA (WhatsApp HTTP API) — mesmo padrão REST já usado pelo briefing diário do JARVIS
  (`{WAHA_URL}/api/sendText`), replicado com credencial e sessão exclusivas do cliente.

## Conceitos de referência do domínio
- Golden hour de resposta (adaptado do vertical imobiliário, `[[../real-estate/SKILL]]`) — aqui
  aplicado à velocidade de resposta ao walk-in e à confirmação de agendamento, não à captação de
  lead novo.
- Cadência de retorno do cliente como base de programa de fidelidade, em vez de sistema de pontos
  genérico de e-commerce.
