# Critérios de qualidade — Negotiation + Pricing + Proposal

O que separa uma proposta "que sai" de uma proposta excelente, com critérios mensuráveis sempre
que possível.

## 1. Rastreabilidade do valor apresentado

**Métrica**: percentual de propostas cujo número de valor/impacto é rastreável a um dado
declarado pelo cliente ou a uma estimativa explicitamente rotulada como tal, versus número
apresentado sem origem clara.

**Padrão de excelência**: 100%. Um número de impacto sem origem identificável é motivo de revisão
antes do envio.

## 2. Cobertura de estrutura de pacotes

**Métrica**: percentual de propostas com duas ou mais opções de pacote com escopo diferenciado
real, versus proposta única.

**Padrão de excelência**: acima de 90% das propostas de ticket médio/alto com tiering; proposta
única só se justificada explicitamente (ex: escopo muito específico que não comporta variação).

## 3. Governança de desconto respeitada

**Métrica**: número de concessões acima do teto pré-definido sem aprovação humana registrada.

**Padrão de excelência**: zero. Qualquer ocorrência é falha crítica corrigida antes de qualquer
outra prioridade, mesma classe de gravidade de [[../crm/quality]], item 5.

## 4. Checkpoint humano antes do envio

**Métrica**: percentual de propostas com revisão humana do número final registrada antes do envio
ao cliente.

**Padrão de excelência**: 100%, sem exceção, mesmo sob pressão de prazo.

## 5. Tempo entre diagnóstico confirmado e proposta enviada

**Métrica**: dias corridos entre a confirmação do diagnóstico (fim do processo de
[[../sales-consultative/SKILL]]) e o envio da proposta.

**Padrão de excelência**: abaixo de 3 dias úteis para ticket médio; atraso maior sem justificativa
(ex: aguardando dado do cliente) é sinal de gargalo interno a corrigir.

## 6. Cobertura de prazo de validade e follow-up

**Métrica**: percentual de propostas com prazo de validade explícito e follow-up agendado antes
desse prazo.

**Padrão de excelência**: 100%.

## 7. Registro de motivo em proposta perdida

**Métrica**: percentual de propostas com status `recusada`/`expirada` que têm motivo preenchido em
`proposals`.

**Padrão de excelência**: 100%. Ausência de motivo é tratada como dado incompleto, corrigida antes
de qualquer análise agregada de taxa de perda.

## 8. Consistência de precificação por perfil de cliente

**Métrica**: variação de preço para escopo equivalente entre clientes de perfil (porte, setor,
complexidade) semelhante, sem justificativa de diferença de valor registrada.

**Padrão de excelência**: variação explicável em 100% dos casos — se dois clientes parecidos
pagaram valores muito diferentes pelo mesmo escopo, a diferença precisa ter uma razão registrada
(negociação específica, urgência, relacionamento), não ser acidental.

## 9. Ausência de decisão irreversível automática sem humano no loop

**Métrica**: número de propostas geradas e enviadas por automação sem qualquer checkpoint humano.

**Padrão de excelência**: zero, sempre — mesmo princípio de [[../crm/quality]], item 5, aplicado a
propostas.

## 10. Clareza de leitura sem explicação verbal

**Métrica**: avaliação qualitativa (checklist de revisão) — a proposta é compreensível por um
decisor não técnico sem precisar de uma call explicando cada seção?

**Padrão de excelência**: sim, em 100% das propostas revisadas antes do envio; proposta que
depende de explicação verbal para ser entendida é reprovada na revisão.
