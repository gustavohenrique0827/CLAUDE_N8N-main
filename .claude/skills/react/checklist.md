# Checklist — React

## Fase 1 — Antes de escrever o hook/componente

- [ ] Confirmei que a estrutura de componente e a propriedade de estado já foram decididas (ver
      [[../frontend/SKILL]]) — esta fase é sobre mecânica, não sobre "onde o estado deveria viver".
- [ ] Identifiquei se o valor que preciso é estado real (não derivável) ou pode ser calculado
      durante o render a partir de props/estado existente.
- [ ] Se preciso de estado compartilhado, avaliei a frequência de mudança e o número de
      consumidores para decidir entre zustand e Context.
- [ ] Verifiquei se já existe um hook customizado equivalente na base antes de escrever um novo.

## Fase 2 — Durante a implementação

- [ ] Todo `useEffect` sincroniza com um sistema externo real (socket, DOM, timer, API do
      navegador) — nenhum efeito existe só para "reagir" a uma mudança de estado interno que
      poderia ser tratada no event handler ou no cálculo de render.
- [ ] Nenhuma memoização (`useMemo`/`useCallback`/`React.memo`) foi adicionada sem antes confirmar
      via Profiler que o custo evitado é real.
- [ ] Array de dependências de `useEffect`/`useMemo`/`useCallback` está completo — nenhum
      `eslint-disable` de `exhaustive-deps` sem comentário explicando por que é seguro.
- [ ] Estado de alta frequência de mudança (volume, posição do mouse, progresso) usa zustand com
      seletor granular, nunca Context puro.
- [ ] Hook customizado extraído tem nome que revela o que ele expõe, não o que ele faz por dentro.
- [ ] Nenhum hook é chamado condicionalmente ou fora do topo do componente (regras de hooks).

## Fase 3 — Antes de considerar pronto

- [ ] Rodei o Profiler durante uma interação típica e confirmei que o componente não re-renderiza
      além do esperado.
- [ ] Escrevi teste de comportamento observável (o que o usuário vê/pode fazer), não de estado
      interno ou de quantas vezes um hook rodou.
- [ ] Testei o caminho de cleanup de todo `useEffect` que assina algo (socket desconecta,
      listener é removido) — sem vazamento de assinatura ao desmontar o componente.
- [ ] Se o componente usa dado de sessão/token, confirmei que ele não guarda o valor em estado
      acessível além do necessário.

## Fase 4 — Pós-entrega

- [ ] Hook customizado novo está documentado com uma linha sobre o que retorna e o que sincroniza,
      se aplicável.
- [ ] Se a implementação revelou um padrão reutilizável (ex: um novo hook de conexão), considerei
      se outro componente da base já duplica essa lógica e deveria migrar para o hook novo.

## Gatilhos de revisão futura

- [ ] Se um store `zustand` crescer para cobrir domínios não relacionados, reavaliar quebrá-lo em
      stores menores por domínio (ver [[../../context/stack]], "preferir stores pequenos e
      focados").
- [ ] Se um componente ganhar múltiplos `useEffect` encadeados (um disparando outro via estado),
      reavaliar consolidação em um efeito único ou mover lógica para fora do ciclo de efeitos.
- [ ] Se `JARVIS_STREAMING_ENABLED` mudar para `true`, revisar hooks de chat que assumem resposta
      completa de uma vez (não incremental).
