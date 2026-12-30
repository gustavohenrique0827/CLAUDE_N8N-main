# Critérios de qualidade mensuráveis — Accessibility

O que separa "funciona no meu navegador com mouse" de "acessível" no `jarvis-os/`, com números e
limiares verificáveis. Ver [[checklist]] para o processo de verificação e [[best-practices]] para o
raciocínio por trás de cada critério.

## Conformidade WCAG

- **Nível alvo**: WCAG 2.1 nível AA é o piso não negociável para toda tela nova ou alterada do
  `jarvis-os/`. WCAG 2.2 (critérios adicionais como "Focus Not Obscured", "Target Size Minimum") é
  aplicado quando o componente em questão for coberto por um dos novos critérios.
- **AAA**: aspiracional, aplicado seletivamente onde não conflita com a identidade visual "painel de
  comando de IA" (ex: contraste 7:1 em texto de leitura longa do chat, mesmo que o piso AA exija só
  4.5:1).
- **Zero erros críticos** em auditoria automatizada (axe-core ou Lighthouse Accessibility) antes de
  qualquer entrega ser considerada pronta. Score Lighthouse Accessibility ≥ 95 é o piso de CI; < 95
  bloqueia merge.

## Contraste (WCAG 1.4.3, 1.4.11)

| Elemento | Limiar mínimo | Observação |
|---|---|---|
| Texto normal (< 18pt / < 14pt bold) | 4.5:1 | Medido contra o fundo renderizado real |
| Texto grande (≥ 18pt / ≥ 14pt bold) | 3:1 | |
| Componentes de UI não-textuais (bordas, ícones de estado) | 3:1 | Inclui indicador de foco |
| Texto AAA (aspiracional, chat/leitura longa) | 7:1 | Não obrigatório, meta quando viável |

Medição feita contra o estado final renderizado (com translucidez e glow compostos), não contra o
par de tokens isolado — ver [[best-practices]], item 8.

## Navegação por teclado

- **100% dos elementos interativos** alcançáveis via `Tab`/`Shift+Tab` nos fluxos críticos: chat,
  ativação de voz, dashboard, painel de diretor.
- **Zero `tabIndex` positivo** customizado em todo o código-fonte (métrica de lint, verificável por
  busca estática).
- **Trap de foco correto** em 100% dos modais/dialogs: foco entra ao abrir, não escapa durante uso,
  retorna à origem ao fechar — verificado manualmente, não automatizável de forma confiável.
- **Indicador de foco visível** (`:focus-visible`) com contraste ≥ 3:1 em 100% dos elementos
  focáveis — zero ocorrências de `outline: none` sem substituto (grep no CSS/Tailwind classes).

## Leitores de tela

- **100% dos controles sem texto visível suficiente** têm `aria-label`/`aria-labelledby`.
- **Teste manual obrigatório** com VoiceOver (mínimo, dado o ambiente macOS do projeto) nos fluxos
  críticos antes de cada entrega significativa — não substituível só por auditoria automatizada.
- **`aria-live` regions**: no máximo uma região `assertive` ativa por vez na aplicação (excesso de
  interrupção é, na prática, tão ruim quanto ausência de anúncio); mudanças de `DataState<T>` usam
  `polite`.
- **Zero informação exclusiva do canal 3D/canvas**: toda informação comunicada pela esfera R3F tem
  equivalente textual verificável no DOM (auditável inspecionando a árvore de acessibilidade no
  DevTools).

## Voz e multimodalidade

- **100% dos fluxos iniciáveis por voz** também iniciáveis por clique/toque e teclado — sem exceção,
  verificado por checklist manual a cada fluxo novo.
- **Degradação sem erro** em Firefox (STT ausente por limitação documentada do navegador, ver
  `context/stack.md`): o app não trava, não exibe erro genérico, mostra chat de texto como caminho
  primário automaticamente.
- **Toda saída de TTS** tem texto visível simultâneo — zero ocorrências de resposta falada sem bolha
  de chat correspondente.

## `prefers-reduced-motion`

- **100% das animações funcionais** (comunicam estado, não são puramente decorativas) respeitam
  `prefers-reduced-motion: reduce` — verificado testando com a preferência do SO ativa.
- Ver [[../motion-design/quality]] para os limiares de duração/amplitude reduzida específicos.

## Formulários

- **100% dos campos** têm `<label>` associado via `htmlFor`/`id` — zero ocorrências de `placeholder`
  como único rótulo (verificável por lint `jsx-a11y/label-has-associated-control`).
- **100% das mensagens de erro de validação** associadas ao campo via `aria-describedby` e
  anunciadas via `role="alert"` ou `aria-live="assertive"`.

## Zoom e redimensionamento (WCAG 1.4.4, 1.4.10)

- Layout funcional e sem perda de conteúdo a **200% de zoom** do navegador, testado em todas as
  telas principais.
- Sem scroll horizontal em viewport de 320px de largura (WCAG 1.4.10, reflow) para o conteúdo
  textual — a cena 3D pode ter comportamento próprio, mas o conteúdo informativo (chat, dashboard)
  não pode depender de scroll lateral.

## Processo e CI

- Auditoria automatizada (axe-core/Lighthouse) integrada ao pipeline de build — falha bloqueia
  merge quando há erro crítico.
- `eslint-plugin-jsx-a11y` ativo com regras de erro (não só warning) para: `alt-text`,
  `anchor-is-valid`, `click-events-have-key-events`, `label-has-associated-control`,
  `no-noninteractive-element-interactions`.
- Checklist de teste manual (teclado + leitor de tela) anexado como evidência em toda entrega de
  feature de UI nova ou tela alterada de forma significativa.

## O que NÃO é considerado suficiente (armadilhas comuns de "aprovação falsa")

- Zero erros no axe-core sem teste manual de teclado — auditoria automatizada não pega problemas de
  ordem lógica de leitura nem qualidade real de anúncio.
- Contraste aprovado só no token isolado, ignorando composição visual real (glow, transparência).
- "Funciona com VoiceOver" testado só no fluxo feliz, sem testar estados de erro/`unavailable`.
