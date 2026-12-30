# Examples — Real Estate Specialist

## 1. Qualificação de lead de imóvel via automação N8N
Cenário: cliente imobiliário quer captar lead de portal (ex: anúncio) e qualificar
automaticamente antes de passar ao corretor. Fluxo: webhook do portal → agente qualifica
(orçamento, região, tipo de imóvel, urgência) seguindo o padrão sub-workflow do JARVIS (ver
`[[../../context/architecture.md]]`) → grava em `leads` (schema equivalente ao Axis) → notifica
corretor via WhatsApp (WAHA) só com lead qualificado, não todo lead bruto.

## 2. Ruim vs. bom — agendamento de visita
**Ruim**: agente de IA confirma visita sem checar disponibilidade real do corretor, gerando
conflito de agenda. **Bom**: agente consulta disponibilidade real (calendário integrado) antes
de confirmar, e só promete o que pode cumprir.

## 3. Funil de negociação com estágios reais
Pipeline típico: captação → qualificação → visita agendada → visita realizada → proposta →
negociação → fechamento. Cada estágio precisa de critério objetivo de avanço, não "achismo" do
corretor.

## 4. Integração com portal de anúncio sem duplicar lead
Cuidado real: o mesmo lead pode chegar por múltiplos portais — deduplificar por
telefone/e-mail antes de criar registro novo em `leads`.
