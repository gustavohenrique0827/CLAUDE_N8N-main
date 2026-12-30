# Playbook — Resposta a Incidente (Workflow ou Agente com Falha)

## Cenário

Um workflow de produção falha, ou um agente se comporta mal (fabrica dado, responde fora de
escopo). Combina `[[../skills/debugging/SKILL]]`, `[[../skills/security/SKILL]]` e
`[[../skills/documentation/SKILL]]`.

## Passo a passo

1. **Conter primeiro, investigar depois** — se o comportamento tem risco real (ex: agente
   fabricando dado financeiro, ou mensageria disparando indevidamente), desativar o workflow
   antes de diagnosticar a causa raiz.
2. **Levantar execuções recentes** — `n8n_executions`/`get_execution` (MCP) para ver o que
   realmente aconteceu, não assumir.
3. **Isolar a causa raiz** — seguir `[[../skills/debugging/workflow]]`: hipótese, teste,
   confirmação — nunca "corrigir" sem entender o motivo real.
4. **Verificar se é falha de prompt, de dado, ou de infraestrutura** — cada uma tem correção
   diferente (ver `[[../skills/ai/SKILL]]`, `[[../skills/database/SKILL]]`,
   `[[../skills/devops/SKILL]]`).
5. **Corrigir e validar em ambiente controlado** antes de reativar — nunca aplicar fix direto em
   produção sem teste.
6. **Reativar apenas com confirmação explícita do usuário**, especialmente se o workflow envolve
   mensageria ou ação irreversível.
7. **Documentar o incidente** — causa raiz, correção, e se revela uma lacuna de
   `[[../checklists/security]]` ou `[[../checklists/automation]]` a atualizar.
8. **Atualizar `[[../context/decisions.md]]`** se a correção implica uma mudança estrutural.

## Skills envolvidas
`[[../skills/debugging/SKILL]]`, `[[../skills/security/SKILL]]`,
`[[../skills/documentation/SKILL]]`, `[[../skills/devops/SKILL]]`.
