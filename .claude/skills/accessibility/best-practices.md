# Boas práticas — Accessibility

Práticas consagradas do domínio, com justificativa. Complementa [[quality]] (critérios mensuráveis)
sem repetir os números — aqui o foco é o princípio e por que ele existe.

## 1. Regra Zero: "No ARIA is better than Bad ARIA"

Sempre preferir o elemento HTML nativo que já carrega a semântica certa (`<button>`, `<a href>`,
`<input>`, `<select>`, `<dialog>`, `<details>`) a recriar o comportamento com `<div>` + atributos
ARIA. ARIA só descreve semântica para tecnologia assistiva — ele não adiciona nenhum comportamento
de teclado, foco ou interação por conta própria. Um `<div role="button">` sem `tabIndex` e sem
handler de teclado é pior que nenhum ARIA, porque anuncia "sou um botão" para o leitor de tela sem
se comportar como um. Justificativa: elimina uma classe inteira de bugs de acessibilidade só pela
escolha do elemento certo, sem esforço extra de manutenção depois.

## 2. Testar com teclado antes de testar com mouse

Ao revisar qualquer feature nova, o primeiro teste é desconectar o mouse mentalmente (ou fisicamente)
e percorrer o fluxo só com `Tab`, `Shift+Tab`, `Enter`, `Space`, setas e `Esc`. Justificativa: é o
teste mais barato e mais revelador — praticamente todo problema de foco, ordem, ou controle
inacessível aparece nos primeiros 30 segundos desse teste, antes mesmo de rodar uma ferramenta
automatizada.

## 3. Auditoria automatizada é piso, não teto

Ferramentas como axe-core ou Lighthouse Accessibility pegam ~30-40% dos problemas reais de
acessibilidade (contraste, atributos ARIA malformados, labels ausentes) — o resto (ordem lógica de
leitura, qualidade de anúncio de leitor de tela, usabilidade real de um fluxo de teclado) exige teste
manual. Justificativa: tratar "zero erros no axe" como "acessível" é falso senso de segurança —
usar a ferramenta para pegar o óbvio rápido e liberar tempo para o teste manual que importa.

## 4. Todo canal de informação sensorial tem um par redundante

Cor sempre pareada com forma/ícone/texto. Áudio (TTS) sempre pareado com texto visível simultâneo.
Animação com significado sempre pareada com um estado estático equivalente (para
`prefers-reduced-motion`). Justificativa: nenhum canal sensorial isolado alcança 100% dos usuários —
redundância é a única forma de garantir que a informação chegue independentemente de qual canal o
usuário consegue perceber.

## 5. Especificar o equivalente não-visual antes de implementar o visual

Ao desenhar qualquer novo estado da esfera 3D ou de uma animação de painel, decidir primeiro "como
isso soa em texto/aria-live" e só depois refinar a versão visual. Justificativa: inverter a ordem
(visual primeiro, acessibilidade depois) sistematicamente produz equivalentes textuais pobres
("carregando...") porque a decisão de design já está travada quando a acessibilidade entra —
decidir o texto primeiro obriga a pensar no que a animação realmente comunica.

## 6. Foco gerenciado explicitamente em toda transição assíncrona

Após qualquer mutação de estado relevante (envio de formulário, resposta de chat chegando, abertura/
fechamento de modal), mover o foco de forma deliberada — nunca deixar o comportamento padrão do
navegador decidir. Justificativa: em uma interface de conversa com atualizações constantes (o
`jarvis-os/` é fundamentalmente um chat), foco mal gerenciado é a fonte mais comum de frustração
para usuário de teclado/leitor de tela — o padrão de fallback do navegador quase nunca é o correto.

## 7. Usar primitivos testados para padrões complexos (dialog, combobox, menu)

Para componentes com máquina de estado de acessibilidade não trivial (modal, autocomplete, menu com
submenu), preferir uma biblioteca headless madura (Radix UI, React Aria) a reimplementar do zero.
Justificativa: esses padrões têm dezenas de casos extremos de teclado e leitor de tela já
resolvidos e testados contra tecnologia assistiva real — reimplementar é retrabalho caro e
propenso a bugs sutis que só aparecem em uso real com AT.

## 8. Contraste medido contra o estado renderizado real, não o token isolado

Verificar contraste do texto sobre o fundo *como ele realmente aparece em produção* — considerando
transparência, glow, blend de camadas da esfera translúcida — não só o par de cores isolado do
design system. Justificativa: a identidade visual do `jarvis-os/` usa translucidez e profundidade
deliberadamente (ver [[../../context/design-system]]); um par de cores que passa em contraste
isolado pode falhar quando composto sobre o fundo animado real.

## 9. `prefers-reduced-motion` tratado como requisito de acessibilidade, não preferência estética

Tratar a media query como um requisito funcional obrigatório de qualquer animação com propósito
comunicativo (não decorativo puro), com o mesmo peso que um requisito de contraste. Justificativa:
para uma fração de usuários, movimento amplo é uma barreira de acesso real (efeitos vestibulares),
não uma questão de gosto — ver detalhamento técnico em [[../motion-design/quality]].

## 10. Documentar o "porquê" de toda decisão de acessibilidade não óbvia

Quando uma decisão de acessibilidade não é autoexplicativa pelo código (ex: por que a esfera 3D usa
`aria-hidden` em vez de tentar ser navegável), deixar um comentário curto explicando o raciocínio,
não o comportamento. Justificativa: evita que uma refatoração futura "corrija" uma decisão
deliberada por não entender o motivo original.

## 11. Zoom a 200% como teste de rotina, não exceção

Testar toda tela nova com zoom do navegador a 200% (requisito WCAG 1.4.4) antes de considerar
pronta, verificando que nenhum conteúdo é cortado, sobreposto ou torna-se inacessível via scroll.
Justificativa: usuários com baixa visão que não usam leitor de tela dependem de zoom como principal
adaptação — é um teste de 30 segundos com alto retorno.

## 12. Levantar o trade-off, nunca decidir silenciosamente contra WCAG

Quando uma escolha de identidade visual (opacidade baixa, contraste reduzido "para o clima do
painel de comando") conflita com WCAG AA, apresentar isso explicitamente ao usuário como decisão a
ser tomada — nunca resolver silenciosamente para um lado. Justificativa: espelha a política geral
do projeto (ver `.claude/CLAUDE.md`, "Como resolver conflitos entre skills") de não decidir trade-
offs de negócio/produto por conta própria.
