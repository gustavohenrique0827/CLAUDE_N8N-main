# Checklist — Negotiation + Pricing + Proposal

Checklist acionável, item a item, organizado por fase.

## Fase 1 — Herdar diagnóstico

- [ ] Dor declarada pelo cliente registrada e confirmada (não suposta).
- [ ] Impacto quantificado (mesmo que estimado) documentado no vocabulário do cliente.
- [ ] Orçamento aproximado ou faixa de investimento aceitável levantado.
- [ ] Urgência real (não fabricada) confirmada.
- [ ] Autoridade de decisão (quem assina) identificada.
- [ ] Se qualquer um destes falta, retornar para [[../sales-consultative/SKILL]] antes de
      precificar.

## Fase 2 — Cálculo de valor e âncora

- [ ] Valor percebido calculado a partir do custo do problema não resolvido, não do custo de
      construção da G-TECH.
- [ ] Fonte do número de impacto identificada (dado do cliente, benchmark de mercado citado
      explicitamente, ou estimativa conservadora rotulada como tal).
- [ ] Âncora de apresentação definida (pacote mais completo ou custo do problema apresentado
      primeiro).
- [ ] Verificado que o número final não foi ajustado para "parecer redondo" às custas do racional
      de valor.

## Fase 3 — Estrutura de pacotes

- [ ] No mínimo duas opções de pacote (idealmente três) com escopo diferenciado, não apenas preço
      diferenciado.
- [ ] Pacote recomendado identificado explicitamente (evita paralisia de escolha).
- [ ] Nomes de pacote comunicam nível de valor, não numeração genérica.
- [ ] Diferença de escopo entre pacotes é real (funcionalidade, SLA, suporte), não artificial.

## Fase 4 — Redação da proposta

- [ ] Problema do cliente nomeado com a linguagem dele, não jargão técnico interno.
- [ ] Solução mapeada ponto a ponto ao problema nomeado.
- [ ] Prova incluída (case similar, referência, dado de resultado quando existir).
- [ ] Investimento apresentado por pacote, com condição de pagamento clara.
- [ ] Próximos passos objetivos (o que acontece se o cliente aceitar, prazo de validade da
      proposta).
- [ ] Documento revisado por alguém que não o autor, quando o ticket for de alto valor.

## Fase 5 — Governança de desconto

- [ ] Teto de desconto autoaprovável pelo vendedor definido e conhecido antes da negociação.
- [ ] Teto que exige aprovação de Gustavo (ou delegado) definido.
- [ ] Nenhum desconto acima do teto concedido sem aprovação registrada.
- [ ] Concessão de prazo de pagamento estendido tratada com o mesmo rigor de desconto de valor.

## Fase 6 — Automação e escrita no Axis

- [ ] Consultada `n8n-mcp-tools-expert` antes de qualquer chamada MCP.
- [ ] Fluxo de geração de rascunho grava em `proposals` com `tenant_id` fixo no nó, nunca
      `$fromAI`.
- [ ] Status inicial do rascunho é `rascunho`/equivalente, nunca `enviado` direto pela automação.
- [ ] Notificação de rascunho pronto para revisão chega ao vendedor pelo canal que ele realmente
      monitora (WAHA, seguindo padrão do projeto).
- [ ] Mudança de status para `enviado` só ocorre após aprovação humana explícita.
- [ ] Consultada `n8n-error-handling` para o caminho de erro (falha ao gravar, campo faltando).

## Fase 7 — Envio e acompanhamento

- [ ] Revisão humana do número final concluída antes do envio.
- [ ] Canal de envio confirmado com o cliente (nunca broadcast, D10 em
      [[../../context/decisions]]).
- [ ] Prazo de validade da proposta comunicado explicitamente.
- [ ] Follow-up agendado (data e canal) caso não haja resposta dentro do prazo esperado.

## Fase 8 — Fechamento e registro

- [ ] Objeção de preço triada: é objeção de valor (retorna a
      [[../sales-consultative/SKILL]]) ou objeção de termo/desconto (tratada aqui)?
- [ ] Concessão fora do padrão registrada como exceção rastreável (quem aprovou, motivo).
- [ ] Status final em `proposals` atualizado (aceita/recusada/expirada) com motivo quando recusada.
- [ ] Decisão de pricing recorrente (novo tier, novo teto de desconto) registrada em
      `context/decisions.md` quando aplicável.
