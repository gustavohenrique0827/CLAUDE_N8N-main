# Fluxo de trabalho detalhado — Accessibility

Passo a passo ponta a ponta, da análise à validação final, com pontos de decisão explícitos. Ver
[[checklist]] para a versão em lista de verificação e [[SKILL]] para o resumo.

## 1. Análise da tarefa

Ler a definição da feature/tela e identificar:
- Todo elemento interativo novo (botões, formulários, controles de voz, itens navegáveis).
- Todo elemento informativo novo que usa canal sensorial único (cor de status, animação com
  significado, elemento 3D, áudio).
- Se a feature toca o fluxo de voz (STT/TTS) — se sim, o fallback manual entra no escopo desde já,
  não como tarefa separada depois.

**Ponto de decisão**: se a feature envolve um padrão de interação novo sem precedente no
`jarvis-os/` (ex: um novo tipo de visualização 3D interativa), parar aqui e levantar com o usuário
se existe um padrão ARIA maduro aplicável ou se a estratégia será "canal paralelo em texto" (como
a esfera principal). Não assumir — decidir explicitamente e documentar em `context/decisions.md` se
for um padrão que se repetirá.

## 2. Escolha de semântica

Para cada elemento interativo identificado:
1. Existe elemento HTML nativo que já resolve isso (`button`, `a`, `input`, `select`, `dialog`,
   `details/summary`)? Usar esse primeiro.
2. Se não existir nativo, existe um primitivo headless testado (Radix UI, React Aria) para o
   padrão (combobox, menu, tooltip, tabs)? Usar esse segundo.
3. Só na ausência dos dois acima, implementar do zero com ARIA — e nesse caso, seguir o WAI-ARIA
   Authoring Practices Guide (APG) para o padrão exato, não improvisar atributos.

**Ponto de decisão**: se a resposta ao passo 3 é necessária com frequência, é sinal de que vale
extrair um componente compartilhado reutilizável em vez de resolver pontualmente — registrar isso
para os outros painéis de diretor que seguirão o mesmo padrão (ver `.claude/CLAUDE.md`, "Como manter
consistência").

## 3. Design do canal não-visual

Para cada elemento informativo de canal único identificado no passo 1:
1. Escrever, em texto simples, o que a informação comunica ("agente está processando a pergunta").
2. Decidir o mecanismo de entrega: `aria-live` região, `role="status"`/`role="alert"`, ou texto
   sempre visível (não só para AT).
3. Decidir a política de `politeness` (`polite` para a maioria dos casos; `assertive` reservado a
   interrupções críticas, como erro bloqueante).

**Ponto de decisão**: se o elemento é puramente decorativo (não comunica nenhuma informação que não
exista em outro lugar da tela), marcar `aria-hidden="true"` e não implementar canal paralelo — não
gastar esforço de acessibilidade em decoração. A esfera 3D em si é `aria-hidden`; o que a acompanha
em texto é que carrega a informação real.

## 4. Implementação

- Elementos interativos construídos com a semântica escolhida no passo 2.
- Ordem do DOM segue a ordem de leitura/tab desejada — nunca depender de `tabIndex` positivo para
  corrigir ordem.
- Foco gerenciado explicitamente em toda transição assíncrona relevante (abrir/fechar modal, enviar
  mensagem, trocar de painel).
- `prefers-reduced-motion` consultado (via `matchMedia` ou hook compartilhado) em toda animação
  funcional, com fallback definido.
- Cores de estado (`DataState<T>` especialmente) sempre pareadas com ícone/texto — nunca só matiz.

## 5. Verificação automatizada

Rodar, nesta ordem:
1. Lint (`eslint-plugin-jsx-a11y`) — pega problemas estruturais óbvios rápido, sem precisar
   renderizar a página.
2. axe-core ou Lighthouse Accessibility sobre a página renderizada — pega contraste, ARIA malformado,
   labels ausentes.

**Ponto de decisão**: qualquer erro crítico reportado aqui bloqueia avanço para o passo 6 — corrigir
antes de prosseguir, não acumular débito.

## 6. Verificação manual

1. **Teste de teclado puro**: percorrer o fluxo do início ao fim usando só `Tab`, `Shift+Tab`,
   `Enter`, `Space`, setas, `Esc`. Anotar qualquer ponto onde o foco se perde, fica preso, ou um
   controle não responde.
2. **Teste de leitor de tela**: percorrer o mesmo fluxo com VoiceOver (mínimo) ativo, prestando
   atenção especial a: os 4 estados de `DataState<T>` são anunciados corretamente; o estado da
   esfera/voz é comunicado; formulários anunciam erro corretamente.
3. **Teste de `prefers-reduced-motion`**: ativar a preferência no SO e confirmar que animações
   funcionais reduzem, sem perder a informação que comunicavam.
4. **Teste de zoom a 200%**: confirmar que não há corte de conteúdo nem scroll horizontal
   inesperado.
5. **Teste de contraste no estado renderizado real**: medir com ferramenta de inspeção (DevTools
   contrast checker) sobre a composição visual real, incluindo transparência/glow.

## 7. Documentação

- Comentar no código o "porquê" de qualquer decisão de acessibilidade não óbvia (ex: uso de
  `aria-hidden` na cena 3D).
- Se a feature introduziu um padrão reutilizável (novo componente acessível, novo tipo de anúncio),
  registrar para reuso — evitar reinvenção nos próximos painéis.
- Se houve trade-off entre identidade visual e WCAG, registrar a decisão e a justificativa em
  `context/decisions.md` (seguindo o formato contexto → decisão → porquê já usado no projeto).

## 8. Revisão final

Usar os critérios de [[SKILL]] ("Critérios de revisão") e o checklist completo de [[checklist]]
como gate final antes de considerar a entrega pronta. Nenhum item do checklist é opcional para os
fluxos críticos (chat, voz, dashboard) — itens de telas secundárias podem ser priorizados por risco,
mas nunca ignorados silenciosamente.

## Ciclo de manutenção contínua

Acessibilidade não é uma entrega única — toda alteração futura em um componente já acessível deve
re-passar pelo menos pelos passos 5 e 6 (verificação automatizada e manual) antes de merge, mesmo
que a alteração pareça puramente visual. Muitas regressões de acessibilidade vêm de mudanças de CSS
aparentemente inócuas (ex: reduzir opacidade de um texto "só um pouco").
