# Checklist — CTO Advisor

## Fase 1 — Entender a proposta

- [ ] A motivação real da proposta foi separada da motivação aparente/estética?
- [ ] Existe uma restrição técnica de plataforma documentada (N8N, Supabase, WAHA) que torna a
      alternativa proposta inviável, não apenas menos elegante?
- [ ] A proposta veio de um spec dump grande do usuário ou é um pedido de construção explícito e
      confirmado?

## Fase 2 — Checar contra o registro existente

- [ ] `context/decisions.md` foi consultado por conflito com decisão já tomada?
- [ ] Se conflita com uma decisão registrada, o motivo do dado novo que justificaria revisitar foi
      nomeado explicitamente (não só "prefiro assim agora")?
- [ ] `context/roadmap.md` foi checado para saber se o item já está mapeado como bloqueado?

## Fase 3 — Avaliar risco e dívida técnica

- [ ] O risco técnico da proposta foi nomeado (o que quebra, sob que condição)?
- [ ] A dívida técnica envolvida foi classificada como aceitável (contida, paga rápido) ou
      inaceitável (composta, cresce com escala)?
- [ ] O custo de manutenção recai sobre o mantenedor solo real (Gustavo) de forma sustentável?
- [ ] Existe ponto único de falha novo sendo introduzido (instância única, credencial única,
      dependência externa sem fallback)?

## Fase 4 — Sequenciamento

- [ ] Se a mudança é grande (múltiplos módulos/departamentos), existe um piloto contido definido
      antes do rollout total?
- [ ] O critério de sucesso do piloto está definido antes de começar (o que precisa ser validado
      para liberar a réplica)?

## Fase 5 — Confirmação e decisão

- [ ] Se a proposta depende de escopo ainda não confirmado pelo usuário, a confirmação foi pedida
      antes de qualquer construção (D9)?
- [ ] A recomendação final nomeia o trade-off (o que se ganha, o que se perde, por quanto tempo)?

## Fase 6 — Registro

- [ ] Se a decisão é nova (aprovada ou vetada) e provavelmente se repete, foi registrada em
      `context/decisions.md` no formato contexto → decisão → porquê?
- [ ] Se desbloqueia ou conclui um item do roadmap, `context/roadmap.md` foi atualizado?
- [ ] Se a mudança já foi implementada, `n8n_audit_instance` foi rodado para confirmar que nada
      saiu do esperado?
