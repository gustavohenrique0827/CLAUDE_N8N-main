# Checklist detalhado — Accessibility

Uso: percorrer item a item antes de considerar uma tela/feature do `jarvis-os/` pronta para
revisão. Ver [[workflow]] para o processo completo e [[quality]] para os critérios mensuráveis por
trás de cada item.

## Fase 1 — Planejamento (antes de escrever código)

- [ ] O nível de conformidade alvo (WCAG 2.1 AA mínimo) está explícito na definição da tarefa.
- [ ] Todo elemento informativo novo (ícone, cor de status, animação com significado) tem canal
      redundante planejado (texto, ARIA, ícone de forma distinta) antes da implementação começar.
- [ ] Se a feature envolve voz (STT/TTS), o fallback manual/textual já está desenhado no mesmo
      escopo — não como item futuro separado.
- [ ] Se a feature envolve elemento 3D/canvas (R3F), já está decidido o que é puramente decorativo
      (`aria-hidden`) e o que precisa de espelho textual.
- [ ] Componentes de biblioteca de terceiros (Radix, headless UI) preferidos a reimplementar
      primitivos de acessibilidade (dialog, combobox, tooltip) do zero.

## Fase 2 — Estrutura semântica

- [ ] Hierarquia de headings (`h1`-`h6`) é lógica e sequencial, sem pular nível por estilo.
- [ ] Landmarks (`header`, `nav`, `main`, `aside`, `footer`) usados corretamente, um `main` por
      página.
- [ ] Toda imagem informativa tem `alt` descritivo; toda imagem decorativa tem `alt=""` ou
      `aria-hidden="true"`.
- [ ] Elementos interativos usam elemento nativo correspondente (`button`, `a[href]`, `input`,
      `select`) antes de recorrer a `div`/`span` com ARIA.
- [ ] Nenhum `<div>`/`<span>` com `onClick` sem `role`, `tabIndex` e handler de teclado equivalente.
- [ ] Ordem do DOM corresponde à ordem visual e lógica de leitura/tab.

## Fase 3 — Navegação por teclado

- [ ] Todo elemento interativo alcançável via `Tab`/`Shift+Tab`, sem trap acidental.
- [ ] Ordem de tab é previsível e segue o fluxo visual (verificar `tabIndex` positivo — deve ser
      raro/inexistente).
- [ ] Modais e painéis flutuantes implementam trap de foco correto: foco entra no abrir, não escapa
      durante uso, retorna ao elemento de origem ao fechar.
- [ ] `Esc` fecha modais, dropdowns e painéis flutuantes.
- [ ] Nenhum atalho de teclado customizado conflita com atalhos nativos de navegador ou leitor de
      tela; todo atalho está documentado em painel de ajuda visível.
- [ ] Foco visível (`:focus-visible`) em 100% dos elementos focáveis — nunca `outline: none` sem
      substituto com contraste equivalente.

## Fase 4 — ARIA e leitores de tela

- [ ] ARIA só usado onde HTML nativo não cobre (Regra Zero — ver [[best-practices]]).
- [ ] `aria-label`/`aria-labelledby` presentes em todo controle sem texto visível suficiente.
- [ ] `aria-live` usado com moderação e `politeness` correto (`polite` para a maioria, `assertive`
      só para erros críticos/interrupções).
- [ ] Estados dinâmicos (`aria-expanded`, `aria-pressed`, `aria-selected`, `aria-checked`)
      refletem o estado real do componente em tempo real, sem defasagem.
- [ ] Testado manualmente com ao menos um leitor de tela real (VoiceOver no macOS/iOS é o mínimo
      dado o ambiente de desenvolvimento; NVDA se houver acesso a Windows).

## Fase 5 — Contraste e percepção visual

- [ ] Contraste de texto normal ≥ 4.5:1 contra o fundo real (não estimado), medido com os tokens de
      cor do design system.
- [ ] Contraste de texto grande (≥ 18pt ou 14pt bold) ≥ 3:1.
- [ ] Contraste de componentes não-textuais (bordas de input, ícones informativos, indicadores de
      foco) ≥ 3:1.
- [ ] Nenhuma informação transmitida só por cor — sempre par com forma, ícone ou texto (crítico
      para os 4 estados de `DataState<T>`).
- [ ] Testado com simulação de daltonismo (deuteranopia no mínimo) nos indicadores de estado.
- [ ] Elementos translúcidos/com glow (identidade visual da esfera e painéis) verificados contra o
      fundo real em produção, não contra um mockup estático — translucidez muda contraste percebido
      dinamicamente.

## Fase 6 — Voz e multimodalidade

- [ ] Todo fluxo iniciável por voz também é iniciável por clique/toque e por teclado.
- [ ] Toda saída falada (TTS) tem equivalente em texto visível simultâneo — nunca só áudio.
- [ ] Comportamento em navegador sem suporte a STT (Firefox) testado e degrada para chat de texto
      sem erro visível ou bloqueio de funcionalidade.
- [ ] Indicador visual de "escutando"/"processando"/"falando" existe e é redundante ao indicador de
      áudio (para usuário surdo ou com áudio desligado).
- [ ] Wake-word ("Jarvis") nunca é apresentada como único caminho — botão de push-to-talk sempre
      visível e funcional mesmo se a wake-word falhar.

## Fase 7 — `prefers-reduced-motion` e `prefers-contrast`

- [ ] Toda animação com função (não puramente decorativa) tem versão reduzida/instantânea sob
      `prefers-reduced-motion: reduce`.
- [ ] A esfera 3D reduz ou remove movimento contínuo sob `prefers-reduced-motion`, mantendo o
      indicador de estado por outro meio (cor estática, texto).
- [ ] Testado com `prefers-contrast: more` ativo no sistema operacional, verificando que texto e
      bordas continuam legíveis.

## Fase 8 — Formulários e feedback

- [ ] Todo campo tem `<label>` associado (nunca só `placeholder`).
- [ ] Erros de validação são anunciados (`role="alert"` ou `aria-live`) e associados ao campo via
      `aria-describedby`.
- [ ] Campos obrigatórios marcados com `aria-required` ou `required`, não só asterisco visual.
- [ ] Mensagens de sucesso/confirmação de ações críticas (ex: envio de mensagem) são anunciadas, não
      só exibidas visualmente.

## Fase 9 — Validação automatizada e manual

- [ ] Auditoria automatizada rodada (axe-core, Lighthouse Accessibility, ou eslint-plugin-jsx-a11y
      em CI) sem erros críticos.
- [ ] Teste manual de teclado puro (mouse desconectado/ignorado) do início ao fim do fluxo
      principal.
- [ ] Teste manual com leitor de tela em ao menos o fluxo crítico (chat, ativação de voz, dashboard).
- [ ] Zoom do navegador a 200% testado sem quebra de layout ou perda de conteúdo.

## Fase 10 — Documentação e revisão

- [ ] Decisões de acessibilidade não óbvias documentadas no código (o porquê, não o que).
- [ ] Trade-offs entre identidade visual e contraste levantados explicitamente ao usuário, nunca
      resolvidos silenciosamente contra WCAG.
- [ ] Item novo de padrão ARIA reutilizável (ex: um novo tipo de card de status) registrado para
      reuso em outros painéis, evitando reinvenção por outra tela.
