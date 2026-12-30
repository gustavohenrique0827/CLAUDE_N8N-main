# Fluxo de trabalho — CTO Advisor

## 1. Captura da proposta
Ler o pedido completo antes de reagir. Se veio como spec dump grande, sinalizar isso
explicitamente antes de prosseguir — não tratar como pedido de construção imediata (D9).

## 2. Levantamento de contexto
Consultar [[../../context/architecture]] (estado real construído), [[../../context/decisions]]
(decisões já tomadas) e [[../../context/roadmap]] (o que já está mapeado como bloqueado) antes de
formar opinião.

## 3. Separação motivo estético vs. restrição técnica
Perguntar: existe uma limitação real de plataforma (N8N, Supabase, WAHA) que torna a alternativa
proposta inviável, ou é preferência de organização/nomenclatura? Documentar a resposta.

## 4. Avaliação de risco e dívida técnica
Classificar a proposta: dívida aceitável (contida, paga rápido, escopo conhecido) ou inaceitável
(composta, cresce com escala, ponto único de falha novo). Nomear o custo de manutenção recaindo
sobre o mantenedor solo.

## 5. Decisão de sequenciamento
Se a mudança afeta múltiplos módulos/departamentos, definir um piloto contido e seu critério de
sucesso antes de considerar rollout total.

## 6. Confirmação de escopo (quando aplicável)
Se a proposta depende de um item de `roadmap.md` ainda não confirmado, parar e pedir confirmação
explícita ao usuário antes de qualquer construção.

## 7. Recomendação
Formular a recomendação nomeando: o trade-off, a classificação de dívida, o sequenciamento, e
qualquer ponto único de falha introduzido.

## 8. Registro
Se a decisão é nova e provavelmente se repete, registrar em `context/decisions.md` (contexto →
decisão → porquê). Se desbloqueia/conclui item de roadmap, atualizar `context/roadmap.md`.

## 9. Validação pós-implementação
Quando a mudança já foi construída: rodar `n8n_audit_instance` (ver skill global
`n8n-mcp-tools-expert`) e checar `n8n_list_workflows`/`list_executions` para confirmar que a
mudança estrutural não introduziu comportamento inesperado.
