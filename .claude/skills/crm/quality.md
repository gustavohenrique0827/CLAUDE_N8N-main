# Critérios de qualidade — CRM

O que separa um CRM "que funciona" de um CRM excelente, com critérios mensuráveis sempre que
possível.

## 1. Cobertura de critério objetivo por estágio

**Métrica**: percentual de estágios do funil com critério de entrada/saída escrito em uma frase
verificável por dado (não por opinião de quem move o lead).

**Padrão de excelência**: 100% dos estágios. Um único estágio com critério subjetivo ("parece
interessado") já é motivo de revisão.

## 2. Calibração do modelo de scoring

**Métrica**: percentual de critérios de scoring cujo peso foi validado contra taxa de conversão
histórica real, versus peso definido por intuição sem checagem.

**Padrão de excelência**: todo critério com histórico disponível (`finance_entries` ou
equivalente) é calibrado; critérios sem histórico são marcados explicitamente como hipótese a
validar em N dias, com prazo de revisão definido.

## 3. Cumprimento de SLA de resposta

**Métrica**: percentual de leads que recebem primeiro contato dentro do SLA definido por estágio.

**Padrão de excelência**: acima de 90% dentro do SLA; abaixo disso, o alerta de estouro precisa ser
auditado (está disparando? está chegando no canal certo?) antes de qualquer outra melhoria de
funil.

## 4. Rastreabilidade de transição de estágio

**Métrica**: percentual de mudanças de estágio com gatilho registrado (evento, regra, ou decisão
humana identificável).

**Padrão de excelência**: 100%. Uma mudança de estágio sem rastro de causa é, por definição, não
auditável — inaceitável em fluxo que toca dado de vendas real.

## 5. Ausência de decisão irreversível automática sem humano no loop

**Métrica**: número de transições para `fechado`/`perdido` (ou equivalente de alto custo de erro)
disparadas sem confirmação humana ou evento objetivo verificável.

**Padrão de excelência**: zero. Qualquer ocorrência é falha crítica, corrigida antes de qualquer
outra prioridade.

## 6. Cobertura de tratamento de erro em nó crítico

**Métrica**: percentual de nós de captura, scoring e notificação com saída de erro tratada
(retry, log, ou fallback) versus nós que falham silenciosamente.

**Padrão de excelência**: 100% dos nós críticos com saída de erro tratada, seguindo
`n8n-error-handling`.

## 7. Isolamento de dado entre tenants/clientes

**Métrica**: número de ocorrências de dado de um contexto (cliente A, ou interno G-TECH) escrito
ou lido na base de outro contexto.

**Padrão de excelência**: zero, sempre. Esta é a única métrica desta skill que não admite
"tolerância aceitável" — qualquer ocorrência é incidente de segurança, não bug de qualidade.

## 8. Duplicação de regra de negócio

**Métrica**: número de lugares onde a mesma fórmula de scoring, roteamento ou SLA está codificada
de forma independente.

**Padrão de excelência**: 1 (fonte única). Mais de um lugar é dívida técnica ativa, não só
estética.

## 9. Taxa de notificação entregue no canal correto

**Métrica**: percentual de notificações de lead/estágio entregues pelo canal que o time realmente
monitora (WAHA/WhatsApp neste projeto), versus entregues apenas em dashboard/e-mail sem
confirmação de leitura.

**Padrão de excelência**: acima de 95% pelo canal ativo primário.

## 10. Validação com execução real antes do reporte de conclusão

**Métrica**: booleano — o workflow passou por pelo menos uma execução de teste com dado real,
conferida linha a linha, antes de ser reportado como pronto?

**Padrão de excelência**: sempre verdadeiro. Nenhuma exceção, mesmo sob pressão de prazo — reporte
de "pronto" sem validação é o anti-padrão mais caro da lista (ver [[anti-patterns]], item 12).
