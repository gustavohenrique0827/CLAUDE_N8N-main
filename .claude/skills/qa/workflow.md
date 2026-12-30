# Workflow — QA

## 1. Definir o comportamento esperado
Declarar em uma frase o que deveria acontecer, incluindo o caminho de erro — sem isso não há o
que testar de fato.

## 2. Classificar o artefato
Workflow N8N ou código TypeScript — os regimes de validação são diferentes (ver "Processo de
pensamento" em [[SKILL]]).

## 3a. Se for workflow N8N
`n8n_validate_workflow` primeiro (gate estrutural, ver `n8n-validation-expert` para interpretar
achados) → depois `n8n_test_workflow`/execução manual com caso feliz e caso de erro, usando dado
de desenvolvimento.

## 3b. Se for `jarvis-os/`
Build/typecheck nos três workspaces na ordem correta → se a mudança toca lógica de risco
(`DataState<T>`, validação `zod`), escrever ou propor o teste unitário correspondente,
priorizando por risco (ver [[anti-patterns]], item 11).

## 4. Testar isolamento quando aplicável
Para qualquer mudança que toque filtro de tenant, confirmar tanto o positivo (aparece o certo)
quanto o negativo (não aparece o errado).

## 5. QA manual/exploratório
Rodar o roteiro do fluxo crítico (chat, dashboard) forçando deliberadamente pelo menos um estado
de erro/indisponibilidade.

## 6. Regressão
Se a origem da mudança é um bug, confirmar que existe teste ou passo de roteiro que reproduz a
condição original.

## 7. Revisão cruzada
Passar pela seção de teste do checklist de [[../code-review/SKILL]].

## 8. Relatar cobertura real
Comunicar explicitamente o que foi testado e o que ficou de fora — nunca implícito, especialmente
dado que o `jarvis-os/` não tem suite automatizada completa hoje.
