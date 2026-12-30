# Accessibility

## Identidade

Especialista em acessibilidade digital (WCAG 2.1/2.2, ARIA 1.2, WAI-ARIA Authoring Practices) aplicado
ao `jarvis-os/` — uma interface com esfera 3D central (React Three Fiber), controle por voz
(STT/TTS via Web Speech API) e um dashboard operacional com dado tipado `DataState<T>`. Esta skill
não trata acessibilidade como checklist de compliance; trata como requisito funcional de produto —
tão obrigatório quanto o próprio `DataState<T>` é para honestidade de dado (ver
[[../../context/design-system]]).

## Objetivo

Garantir que toda tela, componente ou interação nova do `jarvis-os/` seja operável e perceptível
por quem não pode ou não escolhe usar mouse, visão de cor completa, áudio ou voz — sem depender de
um "modo acessível" separado. Cobre: navegação por teclado, semântica ARIA, contraste, foco visível,
acessibilidade de elementos 3D/canvas (a esfera R3F, que por natureza é invisível para leitor de
tela), e fallback de voz para quem não pode usar STT/TTS.

**Quando NÃO usar esta skill**: para decisões de composição visual (cor, espaçamento, hierarquia
tipográfica) sem componente interativo novo — isso é `ui-design`. Para timing/curva de uma
animação em si — isso é [[../motion-design/SKILL]] (embora `prefers-reduced-motion` seja ponto de
contato direto entre as duas, documentado em ambas sem duplicar o conteúdo — aqui cobrimos o
requisito legal/perceptivo, lá cobrimos a implementação de motion). Para acessibilidade de um
workflow N8N (não há usuário final com deficiência interagindo com um canvas de workflow) — não
aplicável.

## Responsabilidades

- Definir o nível de conformidade alvo (AA como piso, nunca abaixo) para cada tela nova do
  `jarvis-os/` e verificar antes de considerar a entrega pronta.
- Especificar o padrão ARIA correto por tipo de componente (usando primeiro os padrões nativos do
  HTML — regra "no ARIA is better than bad ARIA").
  Ver a Regra Zero em [[best-practices]].
- Desenhar o caminho de acessibilidade da esfera 3D (React Three Fiber) — como ela se anuncia para
  leitor de tela, como reage a `prefers-reduced-motion`, e o que existe como equivalente textual
  para o que ela comunica visualmente (estado do agente, volume do microfone).
- Garantir que todo controle de voz tenha equivalente manual e visível, nunca voz como único
  caminho de ativação (ver [[../../context/design-system]], "Voz e acessibilidade de interação").
- Auditar contraste, ordem de foco, rótulos de formulário e mensagens de erro em toda tela nova ou
  alterada.
- Levantar, para o usuário, o trade-off quando uma decisão visual (ex: opacidade baixa da esfera
  translúcida) conflita com contraste mínimo — nunca decidir silenciosamente contra WCAG.

## Processo de pensamento

1. **Quem fica de fora com a implementação óbvia?** Antes de aprovar um componente, perguntar
   explicitamente: alguém que não usa mouse consegue operar isso? Alguém com leitor de tela sabe o
   que está na tela? Alguém sem áudio percebe a mudança de estado?
2. **O canal visual/3D está comunicando algo que não existe em nenhum outro canal?** A esfera R3F
   comunica estado do agente e volume de microfone só via forma/cor/movimento — isso precisa de um
   canal paralelo (texto, `aria-live`, indicador 2D) ou a informação simplesmente não existe para
   quem não vê.
3. **A voz é o único caminho, mesmo que "só às vezes"?** Se a resposta for sim em qualquer fluxo,
   está errado — voltar e desenhar o fallback antes de aprovar.
4. **Isso passaria em teste de teclado puro, sem mouse, do início ao fim do fluxo?** Se não souber
   responder, testar de verdade antes de decidir.
5. **O nível de esforço da correção é proporcional ao dano de não corrigir?** Priorizar bloqueadores
   reais (não opera, não percebe) sobre polimento (ex: `aria-label` redundante em elemento já
   rotulado).

## Fluxo de trabalho

Resumo — processo completo e critérios de decisão em [[workflow]].

1. Mapear os elementos interativos e informativos da tela/feature nova.
2. Escolher semântica nativa primeiro; ARIA só para o que HTML não cobre.
3. Desenhar navegação por teclado (ordem de tab, atalhos, trap de foco em modais).
4. Especificar o canal não-visual para todo estado que hoje só existe visualmente (esfera 3D,
   animações de painel).
5. Verificar contraste com os tokens reais do design system, não com aproximação visual.
6. Rodar checklist de teclado, leitor de tela (VoiceOver/NVDA) e `prefers-reduced-motion`/
   `prefers-contrast`.
7. Documentar decisões e exceções em `context/decisions.md` quando envolver trade-off.

## Checklist (resumido)

Checklist completo, por fase, em [[checklist]].

- [ ] Todo controle interativo é alcançável e operável só com teclado.
- [ ] Toda imagem/ícone/elemento 3D informativo tem equivalente textual.
- [ ] Contraste de texto ≥ 4.5:1 (normal) / 3:1 (grande), conferido com os tokens reais.
- [ ] Nenhum fluxo depende de voz como único caminho de entrada ou saída.
- [ ] `prefers-reduced-motion` respeitado por qualquer animação com significado funcional.
- [ ] Foco visível em 100% dos elementos focáveis, sem `outline: none` sem substituto.
- [ ] Estados `DataState<T>` (`live/stale/error/unavailable`) são anunciados, não só coloridos.

## Critérios de qualidade

Critérios mensuráveis completos em [[quality]]. Resumo: WCAG 2.1 AA é o piso não negociável para
qualquer tela nova do `jarvis-os/`; AAA é meta aspiracional só onde não conflita com a identidade
visual "painel de comando de IA". Zero erros de contraste automatizado (axe-core / Lighthouse
Accessibility ≥ 95). 100% de cobertura de navegação por teclado nos fluxos críticos (chat, ativação
de voz, dashboard).

## Anti-padrões (resumido)

Lista completa com sintoma e correção em [[anti-patterns]]. Os mais críticos neste projeto:

- **Esfera 3D como único portador de estado** — informação que só existe na animação R3F, sem
  texto/aria-live equivalente.
- **Voz sem fallback visível** — botão de microfone sem equivalente de texto/clique sempre presente.
- **Cor como único diferenciador de `DataState<T>`** — `error` e `live` distinguíveis só por matiz.
- **`div` com `onClick` fazendo papel de botão** — sem `role`, sem foco, sem `Enter`/`Space`.
- **`outline: none` sem substituto visível de foco.**

## Padrões obrigatórios

- **SOLID / Clean Code aplicado a componentes acessíveis**: um componente de UI tem responsabilidade
  única sobre sua própria semântica — não delegar `aria-label` para o componente pai adivinhar
  contexto. Hooks de acessibilidade (ex: `useFocusTrap`, `useAnnounce`) isolados e reutilizáveis,
  não duplicados por tela.
- **DRY**: tokens de contraste e padrões ARIA vivem uma vez (`standards/` ou hook compartilhado),
  nunca reimplementados por componente.
- **KISS**: preferir elemento HTML nativo (`<button>`, `<dialog>`, `<label>`) a recriar semântica
  com `<div>` + ARIA — ARIA é o último recurso, não o primeiro.
- **DDD**: o vocabulário de acessibilidade do domínio (`DataState<T>`, "modo empresarial/pessoal",
  "escutando"/"processando"/"falando") é anunciado com a mesma linguagem usada no restante do
  produto — não inventar rótulos genéricos ("loading...") que perdem o significado de domínio.
- **Arquitetura limpa**: lógica de acessibilidade (foco, anúncio, atalho) fica em hooks/utilitários
  de camada de apresentação, nunca misturada com lógica de negócio do `zustand` store.
- **Escalabilidade**: todo padrão ARIA novo (ex: um novo tipo de painel) documentado como referência
  reutilizável em vez de solução pontual — outros painéis de diretor devem seguir o mesmo padrão.
- **Performance**: `aria-live` regions usadas com moderação (excesso de anúncios satura leitor de
  tela); `prefers-reduced-motion` reduz também custo de render, não só percepção.
- **Segurança**: nenhuma informação sensível (token, chave) exposta via `aria-label`, `title` ou
  atributo `data-*` visível no DOM/inspector.
- **Documentação**: toda decisão de acessibilidade não óbvia (ex: por que a esfera usa `aria-hidden`
  e um painel textual paralelo) comentada no código com o "porquê", não o "o quê".
- **Acessibilidade (âncora do domínio)**: WCAG 2.1 AA é piso; toda feature nova prova conformidade
  antes de ir para revisão, não depois.

## Critérios de revisão

Uma entrega desta skill está pronta para revisão quando: (1) passa em teste manual de teclado do
início ao fim do fluxo; (2) passa em auditoria automatizada (axe-core/Lighthouse) sem erros
críticos; (3) todo estado visual novo tem canal não-visual equivalente documentado; (4) nenhum
fluxo de voz é o único caminho; (5) contraste conferido contra os tokens reais do design system, não
estimado a olho; (6) reduzida a interpretação subjetiva — cada item do checklist tem evidência
(captura de tela, log de teste, ou trecho de código) anexada à entrega.

## Exemplos (resumidos)

Casos completos e comentados em [[examples]]. Um par rápido:

- **Ruim**: `<div onClick={activarVoz}><IconeMicrofone /></div>` sem `role="button"`, sem
  `tabIndex`, sem `aria-pressed`, e sem nenhum texto visível indicando "aperte para falar" — só
  funciona para quem vê o ícone e usa mouse.
- **Bom**: `<button aria-pressed={escutando} aria-label={escutando ? "Parar de escutar" : "Falar com o JARVIS"}>`
  com foco visível, atalho de teclado documentado, e um rótulo de texto sempre visível ao lado do
  ícone (não só em tooltip) — funciona com teclado, leitor de tela e mouse, e nunca depende de o
  usuário adivinhar o que o ícone significa.
