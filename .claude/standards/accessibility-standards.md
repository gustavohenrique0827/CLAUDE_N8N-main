# Standard — Acessibilidade

Fonte única de verdade sobre acessibilidade neste projeto. `[[../skills/accessibility/SKILL]]`
referencia este documento.

## Nível mínimo exigido

WCAG 2.1 nível AA em toda superfície do `jarvis-os/` — contraste mínimo 4.5:1 para texto normal,
3:1 para texto grande e componente de UI.

## Regras específicas deste projeto

- **Elementos 3D/canvas** (a esfera R3F): precisam de equivalente textual/visual do estado que
  comunicam — não é aceitável que uma informação exista *apenas* na animação da esfera.
- **Voz**: todo recurso de voz (STT/TTS, wake-word) tem equivalente manual por texto/botão — ver
  `[[../skills/voice-ai/SKILL]]`. Nunca voz como único caminho de acesso a uma função.
- **`prefers-reduced-motion`**: respeitado em toda animação — ver
  `[[../skills/motion-design/SKILL]]`.
- **Navegação por teclado**: toda ação possível por mouse/touch também é possível por teclado.
- **`DataState<T>`**: os 4 estados (`live/stale/error/unavailable`) são comunicados por texto ou
  ícone com rótulo, nunca só por cor (usuário com daltonismo não pode depender só de cor).

## Testes obrigatórios antes de considerar uma tela pronta

- Navegação completa só com teclado.
- Leitor de tela lê o conteúdo principal e o estado de erro/loading de forma compreensível.
- Contraste validado em tema claro e escuro.

## O que não é negociável

Nenhuma feature nova é lançada com regressão de acessibilidade conhecida e não documentada.
