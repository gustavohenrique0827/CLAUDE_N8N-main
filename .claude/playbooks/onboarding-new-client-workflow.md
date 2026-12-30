# Playbook — Onboarding de Novo Cliente de Automação

## Cenário

Contrato fechado, cliente novo entra em produção. Combina `[[../skills/sales-consultative/SKILL]]`,
a skill vertical aplicável, e `[[../skills/automation/SKILL]]`.

## Passo a passo

1. **Handoff estruturado da venda** — contexto completo (problema, expectativa criada,
   condições) chega a quem vai implementar, não só o contrato assinado.
2. **Confirmar isolamento de dado** — se o cliente terá um projeto Supabase/schema próprio,
   confirmar que não haverá mistura com dado de outro cliente ou com o Axis interno da G-TECH
   (ver `[[../context/decisions.md]]`, decisão D3, como referência do princípio).
3. **Aplicar a skill vertical do cliente** — entender padrões específicos do setor antes de
   desenhar o fluxo (ex: `[[../skills/barbershop/SKILL]]`, `[[../skills/erp/SKILL]]`).
4. **Construir a automação inicial** — seguir `[[../workflows/new-automation]]`.
5. **Testar com dado real do cliente em ambiente controlado** antes de ativar.
6. **Ativar apenas com confirmação explícita do cliente/usuário.**
7. **Definir critério de sucesso mensurável** com o cliente antes de considerar o onboarding
   concluído — ver `[[../skills/analytics/SKILL]]`.
8. **Transição para Customer Success** — `[[../skills/customer-success/SKILL]]` assume
   acompanhamento contínuo.

## Skills envolvidas
`[[../skills/sales-consultative/SKILL]]`, vertical aplicável, `[[../skills/automation/SKILL]]`,
`[[../skills/customer-success/SKILL]]`, `[[../skills/security/SKILL]]` (isolamento de dado).
