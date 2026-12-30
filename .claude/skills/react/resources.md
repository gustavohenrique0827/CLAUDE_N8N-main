# Resources — React

## Referências internas da biblioteca
- `[[../../context/stack.md]]` — versão real do React (18.3) e de `zustand` (4.5), convenção de
  stores pequenos por domínio.
- `[[../frontend/SKILL]]` — estrutura de componente e propriedade de estado que esta skill assume
  como já decidida.
- `[[../performance/SKILL]]` — budgets e profiling de performance além da técnica de hook em si.
- `[[../qa/SKILL]]` — estratégia de teste mais ampla; esta skill cobre apenas o teste de
  componente/hook.
- `[[../accessibility/SKILL]]` — requisitos de foco/teclado que um hook de gerenciamento de foco
  precisa satisfazer.

## Ferramentas e bibliotecas do projeto
- React DevTools (Profiler e Components) — medição de re-render e inspeção de árvore.
- `zustand` 4.5 — estado compartilhado com seletores granulares.
- React Testing Library (ou equivalente compatível com Vite/Vitest) — teste de comportamento
  observável.
- ESLint plugin `react-hooks` (`exhaustive-deps`, `rules-of-hooks`) — validação automática de
  dependências e regras de hooks.

## Técnicas específicas
- Padrão "key reset" para remontar um componente e reiniciar estado ao mudar de identidade de dado
  (ex: trocar de conversa no chat).
- `useSyncExternalStore` como alternativa nativa a `useEffect` + `useState` ao sincronizar com uma
  store externa (ex: uma API de navegador) de forma mais correta sob concorrência do React 18.

## Leitura de referência
- Documentação oficial do React, seção "You Might Not Need an Effect".
- Documentação do `zustand` sobre seletores e `shallow` comparison.
- Documentação do React Testing Library, princípio "test the way users use your app".
