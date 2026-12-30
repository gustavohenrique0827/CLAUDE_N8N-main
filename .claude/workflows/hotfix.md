# Workflow: Hotfix (Correção Urgente em Produção)

## Quando usar

Algo que está **ativo em produção agora** quebrou de forma visível para Gustavo — o
`Autonomous Daily Briefing` (`PHNFgO6z3ZaG7fBs`) parou de enviar, o `JARVIS CORE` está fora do ar,
o `jarvis-os/` publicado na EasyPanel está com erro 502, ou um agente wired em produção está
respondendo com dado de tenant errado. Diferente de `bug-fix.md` (correção normal, sem pressão de
tempo), este workflow é para quando o sistema em produção está degradado ou incorreto *agora* e a
janela de correção é curta. Não use isto como atalho para pular validação "porque é urgente" — a
urgência muda a ordem e a velocidade dos passos, nunca a segurança deles.

## Pré-requisitos

- Você confirmou que o problema está de fato em produção (workflow ativo, app publicado) — não em
  ambiente local/dev, onde `bug-fix.md` já é suficiente.
- Você tem evidência concreta: execução falhada (`n8n_list_executions`/`n8n_get_execution`), log
  de erro no EasyPanel/`pino`, ou confirmação direta do usuário do sintoma observado.
- Você sabe que uma automação de mensageria com problema pode estar enviando algo errado
  agora — se for o caso, o primeiro passo é conter, não diagnosticar.

## Passo a passo

1. **Conter antes de investigar, se houver risco ativo.** Se o problema é um workflow ativo
   enviando dado errado, cobrando algo indevido, ou fazendo broadcast não autorizado: desative-o
   imediatamente (`deactivate_workflow`) mesmo antes de entender a causa raiz — para uma automação
   deste projeto, parar o dano é sempre a prioridade zero sobre entender o motivo.
2. **Se não há risco ativo** (ex: só está fora do ar, sem efeito colateral novo), pule a contenção
   e vá direto para o diagnóstico — desativar sem necessidade em um caso "só está fora do ar" pode
   piorar a indisponibilidade sem ganho.
3. **Diagnosticar rápido e cirúrgico**: use `[[../skills/debugging/SKILL]]` mas com escopo mínimo —
   olhe só o primeiro nó com saída errada ou o log do momento do incidente, não uma revisão geral
   do workflow/código.
4. **Corrigir a menor mudança que resolve o sintoma em produção**, nunca "aproveitar" para
   melhorar algo ao lado — isso é uma refatoração disfarçada de hotfix, proibida pela mesma regra
   de `bug-fix.md`.
5. **Validar fora de produção antes de reativar**, mesmo sob pressão: `n8n_validate_workflow` +
   execução de teste com o caso mínimo que reproduziu o incidente. Um hotfix aplicado sem validar
   pode trocar um incidente por outro.
6. **Reativar (se desativado) só após confirmar a correção** — nunca reativar "para ver se
   funciona agora" sem ter testado isoladamente primeiro.
7. **Confirmar com o usuário antes de reativar mensageria** especificamente — mesmo em hotfix, a
   regra de não-broadcast (D10) não se suspende por urgência.
8. **Registrar o incidente** brevemente: o que quebrou, causa raiz, o que foi mudado, e se algo
   ficou temporariamente desativado aguardando confirmação do usuário.
9. **Depois do hotfix**, avaliar se a causa raiz merece uma correção mais profunda (ex: adicionar
   tratamento de erro que faltava) — se sim, isso vira uma tarefa separada de `bug-fix.md` ou
   `new-feature.md`, comunicada como tal, não emendada no hotfix.

## Skills envolvidas

- `[[../skills/debugging/SKILL]]` — diagnóstico rápido e cirúrgico.
- `[[../skills/devops/SKILL]]` — se o incidente é de infraestrutura/deploy do `jarvis-os/`.
- `[[../skills/security/SKILL]]` — se o incidente envolve vazamento de dado ou cruzamento de
  tenant.
- Skills globais `n8n-error-handling`, `n8n-validation-expert` — causa raiz comum de incidente em
  workflow N8N.

## Critérios de conclusão

- O sintoma em produção parou, confirmado pela mesma evidência usada para diagnosticar (nova
  execução limpa, log sem erro, app respondendo).
- Nenhuma mudança além do necessário para resolver o incidente foi incluída.
- Se algo foi desativado como contenção, está reativado (ou permanece desativado por decisão
  explícita do usuário, nunca por esquecimento).
- Incidente registrado brevemente para o usuário: causa, correção, estado final.
- Regras permanentes (D4 tenant hardcoded, D10 sem broadcast) continuam intactas após a correção.

## Armadilhas comuns

- Usar a urgência como desculpa para pular validação antes de reativar — troca um incidente visível
  por um mais sutil.
- Corrigir o sintoma sem entender a causa raiz, deixando o mesmo incidente acontecer de novo em
  breve.
- "Aproveitar" a pressão do momento para also refatorar código ao lado — vira uma mudança não
  comunicada disfarçada de hotfix.
- Esquecer de reverter uma contenção temporária (workflow desativado) depois que a pressão passou,
  deixando produção parcialmente fora do ar sem necessidade.
- Reativar mensageria automaticamente como parte do hotfix sem reconfirmar com o usuário se o
  destino continua correto.
