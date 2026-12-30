# Checklist — Frontend

## Fase 1 — Antes de estruturar a tela/componente

- [ ] Identifiquei todo o dado que a tela precisa e sua origem (local, store `zustand`, ou externo
      via backend).
- [ ] Confirmei se essa tela serve um módulo já confirmado ou é parte de uma spec/roadmap ainda
      não autorizado (ver [[../../context/roadmap]]).
- [ ] Verifiquei se já existe um componente equivalente na base antes de criar um novo (evitar
      duplicação visual/estrutural).
- [ ] Chequei `context/design-system.md` para a estética e as regras estruturais esperadas
      (`DataState<T>`, ausência de skeuomorfismo de dashboard corporativo genérico).

## Fase 2 — Durante o desenho da árvore de componentes

- [ ] Cada pedaço de estado tem exatamente um dono (local, store, ou derivado) — nenhum estado
      duplicado entre pai e filho ou entre dois componentes irmãos.
- [ ] A árvore de componentes segue a hierarquia de dado/domínio, não apenas a proximidade visual
      no design.
- [ ] Todo dado de fonte externa (N8N, Axis, WAHA via backend) está desenhado para entrar como
      `DataState<T>` desde o primeiro componente que o recebe.
- [ ] Componentes caros de renderizar (ex: a esfera 3D) recebem apenas props primitivas
      específicas, não um objeto de estado global inteiro.
- [ ] Telas com dependência de voz (STT/wake-word) têm fallback manual (texto/push-to-talk)
      desenhado como parte da estrutura, não como adendo.

## Fase 3 — Durante a implementação

- [ ] A integração com o backend usa o tipo de `packages/shared`, nunca um tipo local duplicado.
- [ ] Os 4 estados de `DataState<T>` (`live | stale | error | unavailable`) têm tratamento visual
      distinto e implementado, não apenas o caminho feliz (`live`).
- [ ] Nenhum segredo (chave de API, token) foi exposto via variável de ambiente do Vite embutida
      no bundle do cliente.
- [ ] Roteamento (`react-router-dom`) reflete apenas telas reais do produto, sem rota
      especulativa para módulo não confirmado.

## Fase 4 — Antes de considerar pronto

- [ ] Testei a tela com o dado de fonte externa simulado como indisponível/lento e confirmei que
      o resultado visual é honesto (`error`/`unavailable`), nunca fabricado.
- [ ] Rodei o React DevTools Profiler (ou equivalente) para confirmar que um componente não
      relacionado à mudança não está re-renderizando sem necessidade.
- [ ] Verifiquei degradação em ao menos um navegador sem suporte robusto a STT (Firefox) — o chat
      de texto continua plenamente utilizável.
- [ ] Passei a estrutura para revisão de acessibilidade quando o componente é novo ou muda
      significativamente de comportamento (ver [[../accessibility/SKILL]]).

## Fase 5 — Pós-entrega

- [ ] Componente compartilhado (usado por mais de uma tela) está documentado com tipo TS explícito
      e comentário curto de intenção.
- [ ] Se a estrutura introduziu uma decisão de padrão reutilizável (ex: um novo tipo de card
      genérico), considerei se vale registrar em `context/decisions.md`.
- [ ] Confirmei que nenhuma tela de módulo do roadmap foi construída silenciosamente além do que
      foi autorizado.

## Gatilhos de revisão futura

- [ ] Se um painel novo do dashboard aparecer com frequência (3+ instâncias de card similar),
      reavaliar extração para componente compartilhado.
- [ ] Se `JARVIS_STREAMING_ENABLED` mudar para `true`, revisar toda estrutura de componente de chat
      que assume resposta não incremental.
- [ ] Se a esfera 3D precisar reagir a um novo tipo de estado, reavaliar se a prop adicional
      mantém a esfera isolada ou introduz acoplamento indevido.
