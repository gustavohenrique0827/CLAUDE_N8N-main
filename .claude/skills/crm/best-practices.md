# Boas práticas — CRM

Cada prática com a justificativa de por que ela existe, não apenas a recomendação.

## 1. Derive estágios de entrevista com quem vende, não de template

**Justificativa**: o funil só tem valor preditivo se refletir onde o negócio real trava. Um
template genérico de mercado ignora a etapa específica que causa a maioria das perdas naquele
negócio (ex: aprovação jurídica, validação técnica). Sempre pergunte ao time comercial: "onde os
negócios mais travam hoje?" antes de desenhar estágios.

## 2. Separe captura de qualificação sempre

**Justificativa**: tratar as duas etapas como uma só mistura ruído com sinal e destrói a confiança
do time comercial na notificação (ver [[anti-patterns]], item 2). Captura registra; scoring
qualifica; só o qualificado gera notificação de alta prioridade.

## 3. Calibre scoring contra dado histórico real sempre que existir

**Justificativa**: peso de critério definido por intuição sem checagem contra taxa de conversão
real é decoração. Quando há histórico (`finance_entries` no Axis, equivalente no cliente), use-o
para validar ou ajustar peso antes de codificar a regra.

## 4. Rotule cada transição de estágio com o evento que a causou

**Justificativa**: um funil sem rastro de "por que este lead avançou" é impossível de auditar
quando o resultado é ruim. Registre o gatilho (campo `origem_transicao` ou equivalente): manual,
automático por regra X, automático por evento Y.

## 5. Trate decisão de alto custo de erro como decisão humana, sempre

**Justificativa**: mover lead para `fechado`/`perdido` dispara consequência financeira ou
operacional. Um agente de IA pode sinalizar com alta confiança, mas a ação final que dispara
faturamento ou perda definitiva de oportunidade deve ter confirmação humana ou evento objetivo
verificável (ver [[examples]], caso 2).

## 6. Notifique pelo canal que o time realmente usa

**Justificativa**: SLA de resposta só é cumprido se a notificação chega onde a atenção do time já
está. Neste projeto, WhatsApp via WAHA é o canal validado e em produção (ver
`Autonomous Daily Briefing` em [[../../context/architecture.md]]); um dashboard que ninguém abre
não cumpre esse papel mesmo que tecnicamente "mostre a informação".

## 7. Desenhe o caminho de erro antes do caminho feliz

**Justificativa**: em automação de captura de lead, o custo de um erro silencioso (lead perdido
sem notificação) é maior que o custo de um erro visível. Todo nó crítico — captura, scoring,
notificação — precisa de saída de erro tratada, seguindo `n8n-error-handling`.

## 8. Centralize a regra de scoring em um único lugar

**Justificativa**: regra duplicada em múltiplos nós diverge silenciosamente com o tempo (ver
[[anti-patterns]], item 11). Um sub-workflow reutilizável ou função central garante que ajustar
peso de critério exija uma única edição.

## 9. Trate SLA de estágio como métrica operacional monitorada, não como aspiração

**Justificativa**: SLA sem alerta automático de estouro é apenas uma meta escrita em algum lugar,
não um compromisso operacional. Configure alerta ativo (WAHA, e-mail) para quando o SLA é
ultrapassado, endereçado à pessoa certa.

## 10. Nunca envie mensagem de nutrição em lote sem checar contato recente

**Justificativa**: contato duplicado no mesmo dia por canais diferentes (ou pelo mesmo canal
disparado por automações distintas) queima a base e viola a política de não-broadcast do projeto.
Sempre consultar histórico de interação antes de disparar.

## 11. Mantenha o número mínimo de estágios que captura decisões reais

**Justificativa**: cada estágio extra é manutenção extra e ponto de atrito extra para quem
registra a mudança. Um funil com 4-6 estágios bem definidos é mais operável que um com 12 estágios
"completos" que ninguém preenche corretamente.

## 12. Reutilize credenciais e nós existentes antes de criar novos

**Justificativa**: seguindo a diretriz do `CLAUDE.md` raiz — prefira credenciais já configuradas na
instância N8N em vez de criar novas; reduz superfície de segurança e evita credencial duplicada
apontando para o mesmo lugar.
