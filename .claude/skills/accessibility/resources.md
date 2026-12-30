# Ferramentas e referências — Accessibility

Ferramentas, bibliotecas e referências externas relevantes para acessibilidade no `jarvis-os/`. Ver
[[best-practices]] e [[quality]] para como e quando cada uma é aplicada.

## Especificações e padrões de referência

- **WCAG 2.1 / 2.2** (W3C) — a norma normativa que define os níveis A/AA/AAA e todos os critérios de
  sucesso citados nesta skill. WCAG 2.2 adiciona critérios relevantes a interfaces modernas (ex:
  "Focus Not Obscured", "Target Size Minimum") aplicáveis a componentes flutuantes do `jarvis-os/`.
- **WAI-ARIA 1.2** — especificação dos papéis, estados e propriedades ARIA. Consultar antes de usar
  qualquer atributo `aria-*` não trivial, para garantir que o papel escolhido tem o comportamento
  esperado por leitores de tela.
- **WAI-ARIA Authoring Practices Guide (APG)** — catálogo de padrões de design com exemplo de
  implementação de referência para componentes complexos (combobox, menu, dialog, tabs, tree).
  Fonte primária para qualquer componente ARIA implementado do zero (passo 2.3 de [[workflow]]).
- **Inclusive Components** (Heydon Pickering) — referência de padrões de componente com foco
  explícito em acessibilidade prática, útil para casos que o APG cobre de forma mais abstrata.

## Ferramentas de auditoria automatizada

- **axe-core** / **axe DevTools** — motor de regras usado tanto em CI (via `@axe-core/react` ou
  `jest-axe`) quanto como extensão de navegador para inspeção manual rápida.
- **Lighthouse (Accessibility)** — já embutido no Chrome DevTools; usado como métrica de score no
  pipeline (piso de 95, ver [[quality]]).
- **eslint-plugin-jsx-a11y** — lint estático para o código-fonte React do `frontend`, pega a maioria
  dos erros estruturais óbvios (label ausente, `alt` ausente, handler de clique sem teclado) antes
  mesmo de renderizar a página.
- **WAVE** (WebAIM) — extensão de navegador com inspeção visual de erros de acessibilidade
  sobrepostos na própria página, útil para revisão rápida sem sair do navegador.

## Ferramentas de contraste

- **WebAIM Contrast Checker** — verificação rápida de par de cores contra os limiares WCAG.
- **DevTools Contrast Ratio inspector** (Chrome/Firefox) — mede contraste do elemento como
  renderizado na página real, incluindo composição de camadas — preferível ao checker isolado
  quando o elemento tem transparência/glow (caso comum na identidade visual do `jarvis-os/`).
- **Stark** (plugin de Figma/navegador) — simulação de daltonismo para verificar que
  `DataState<T>` e outros indicadores de cor continuam distinguíveis.

## Leitores de tela para teste manual

- **VoiceOver** (macOS/iOS, nativo) — leitor de tela padrão para teste no ambiente de
  desenvolvimento deste projeto (macOS). Atalho de ativação: `Cmd+F5`.
- **NVDA** (Windows, gratuito) — se houver acesso a ambiente Windows, complementa cobertura de teste
  já que padrões de anúncio diferem entre leitores de tela.
- **TalkBack** (Android) / **VoiceOver iOS** — relevante se o `jarvis-os/` vier a ter uma versão
  mobile/PWA testada em dispositivo real.

## Bibliotecas de componentes acessíveis (para uso no `frontend`)

- **Radix UI (Primitives)** — primitivos headless (Dialog, DropdownMenu, Tooltip, Tabs, Toast) com
  acessibilidade de teclado e ARIA já resolvida; preferível a reimplementar esses padrões do zero
  (ver [[best-practices]], item 7). Compatível com Tailwind (sem CSS próprio imposto), então não
  conflita com a regra de "sem UI kit genérico" do design system — Radix não é um kit visual, é
  comportamento sem estilo.
- **React Aria** (Adobe) — alternativa a Radix para padrões mais complexos (grid navigation,
  combobox avançado) se surgir necessidade além do que Radix cobre.
- **react-focus-lock** — utilitário isolado de trap de foco, caso um primitivo específico não seja
  usado e o trap precise ser implementado manualmente.

## Referências específicas para o desafio 3D/canvas

- **W3C — "Accessible Rich Internet Applications and Canvas"** (nota de discussão) — panorama do
  estado da arte (limitado) de acessibilidade de conteúdo `<canvas>`, base para a decisão de usar
  `aria-hidden` + espelho textual em vez de tentar tornar o `<canvas>` R3F navegável.
- **Three.js — accessibility discussions (GitHub)** — acompanhar para eventuais avanços da
  comunidade em exposição semântica de cenas WebGL; hoje não existe um padrão maduro consolidado.

## Referências específicas de voz

- **Web Speech API — MDN (SpeechRecognition / SpeechSynthesis)** — documentação de referência para
  suporte por navegador, base da tabela de limitações em [[../../context/stack]] (Chrome/Edge OK,
  Firefox sem suporte, Safari inconsistente).
- **W3C WAI — "Making Audio and Video Media Accessible"** — embora focado em mídia gravada, os
  princípios de equivalente textual simultâneo se aplicam diretamente ao TTS do JARVIS.

## Onde isso se conecta com o resto da biblioteca `.claude/`

- [[../../context/design-system]] — fonte de verdade sobre a esfera 3D e a regra de fallback de voz.
- [[../../context/product]] — princípio de "honestidade de estado" que fundamenta por que
  `DataState<T>` precisa de tratamento redundante de acessibilidade.
- [[../motion-design/SKILL]] — ponto de contato direto via `prefers-reduced-motion`; consultar
  [[../motion-design/quality]] para os limiares técnicos de animação reduzida.
- `.claude/standards/` — verificar antes de propor um novo padrão de acessibilidade se uma regra
  cross-cutting equivalente já existe documentada ali.
