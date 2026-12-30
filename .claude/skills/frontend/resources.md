# Resources — Frontend

## Referências internas da biblioteca
- `[[../../context/design-system.md]]` — fonte de verdade visual, `DataState<T>` como regra
  estrutural também visual, limitações de navegador a respeitar.
- `[[../../context/stack.md]]` — versões reais (`react` 18.3, `vite` 5.4, `zustand` 4.5,
  `framer-motion` 11, `three`/`@react-three/fiber`/`drei`/`postprocessing`).
- `[[../../context/roadmap.md]]` — módulos e telas ainda não confirmados para construção.
- `[[../react/SKILL]]` — mecânica de hooks, memoização, zustand/Context em caso concreto, testes
  de componente.
- `[[../ui-design/SKILL]]`, `[[../motion-design/SKILL]]` — decisão visual e de animação que este
  domínio consome.
- `[[../accessibility/SKILL]]` — requisitos completos de acessibilidade.
- `[[../backend/SKILL]]` — contrato do lado servidor que o frontend consome.
- `[[../performance/SKILL]]` — profiling e budgets de performance além da estrutura de componente.

## Ferramentas e bibliotecas do projeto
- `vite` — dev server e build; proxy configurado para o backend em desenvolvimento.
- `zustand` — estado compartilhado entre componentes; preferir stores pequenos por domínio.
- `react-router-dom` 6 — roteamento entre telas reais do produto.
- `socket.io-client` — consumo de evento em tempo real do backend.
- `framer-motion` — transições de painel, entrada/saída de mensagens de chat.
- `three` + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing` — a esfera
  holográfica e seus efeitos.
- `react-markdown` + `remark-gfm` + `rehype-highlight` — renderização de conteúdo do chat.
- `@tailwindcss/typography` — estilo do conteúdo Markdown renderizado.

## Ferramentas de diagnóstico
- React DevTools Profiler — para validar performance estrutural de render antes de otimizar hook.
- DevTools do navegador (Network/Console) — para simular fonte externa indisponível e validar
  `DataState<T>` na prática.

## Leitura de referência
- Documentação oficial do React sobre "Thinking in React" (divisão de componente por dado).
- Documentação do `zustand` sobre seletores e stores por domínio.
- Documentação do `@react-three/fiber` sobre re-render e `useFrame` fora do ciclo do React.
