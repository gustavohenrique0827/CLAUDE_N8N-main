# Anti-padrões — Accessibility

Cada item: nome, sintoma observável, por que é problema, correção. Ver [[examples]] para casos
comentados em contexto e [[checklist]] para prevenção sistemática.

## 1. Div/span fazendo papel de botão

**Sintoma**: `<div onClick={...}>` ou `<span onClick={...}>` usado como controle interativo
principal (botões de ação, itens de menu, toggles).

**Por que é problema**: elementos não interativos não recebem foco por padrão, não respondem a
`Enter`/`Space`, e não são anunciados com papel semântico por leitores de tela — para tecnologia
assistiva, é como se o controle não existisse.

**Correção**: usar `<button>` nativo. Se por alguma razão de estilo isso for inviável, adicionar
`role="button"`, `tabIndex={0}`, handler de `onKeyDown` para `Enter`/`Space`, e testar navegação por
teclado manualmente.

## 2. Cor como único diferenciador de estado

**Sintoma**: badges/indicadores de `DataState<T>` (`live/stale/error/unavailable`) distinguíveis só
por matiz de cor (verde/amarelo/vermelho/cinza), sem ícone ou texto.

**Por que é problema**: ~8% dos homens têm alguma forma de daltonismo; leitores de tela não
transmitem cor; a diferença entre `error` (crítico) e `unavailable` (esperado) precisa ser óbvia sem
depender de percepção cromática — especialmente grave aqui porque confundir os dois viola o
princípio de honestidade de dado do produto.

**Correção**: par cor + ícone + texto sempre. Ver exemplo completo em [[examples]], item 3.

## 3. Esfera 3D como fonte única de informação

**Sintoma**: estado do agente (escutando/pensando/falando) ou volume do microfone comunicado
apenas via forma/glow/movimento da esfera R3F, sem equivalente textual no DOM.

**Por que é problema**: um `<canvas>` Three.js não expõe estrutura semântica a tecnologia
assistiva — é uma caixa preta. Qualquer informação que só existe ali é inacessível por definição
para quem usa leitor de tela.

**Correção**: espelho textual paralelo com `aria-live="polite"`, `canvas` marcado `aria-hidden`.
Ver exemplo completo em [[examples]], item 2.

## 4. Voz como único caminho de ativação

**Sintoma**: uma função só é alcançável dizendo a wake-word "Jarvis" ou clicando em um ícone de
microfone sem alternativa visível de texto/clique.

**Por que é problema**: contraria diretamente [[../../context/design-system]] ("push-to-talk sempre
disponível como fallback manual") e exclui usuários surdos, com deficiência de fala, em ambiente
ruidoso, ou em navegador sem suporte a STT (Firefox, por documentação própria do projeto em
`context/stack.md`).

**Correção**: todo fluxo de voz tem espelho de texto/clique sempre visível e funcional
independentemente do estado do reconhecimento de voz.

## 5. `outline: none` sem substituto

**Sintoma**: CSS global ou de componente remove o anel de foco padrão do navegador
(`outline: none` ou `focus:outline-none` no Tailwind) sem fornecer indicador visual equivalente.

**Por que é problema**: usuários de teclado perdem completamente a noção de onde estão na página —
é o equivalente a apagar o cursor do mouse para usuários de mouse.

**Correção**: sempre parear remoção do outline padrão com `:focus-visible` customizado de contraste
≥ 3:1 contra o fundo, visualmente distinto do estado padrão do componente.

## 6. Placeholder como rótulo

**Sintoma**: `<input placeholder="Nome" />` sem `<label>` associado.

**Por que é problema**: o placeholder desaparece assim que o usuário começa a digitar, muitos
leitores de tela não o anunciam de forma confiável como rótulo, e o contraste de placeholder é
tipicamente mais baixo que o de texto normal — problema duplo de acessibilidade.

**Correção**: `<label htmlFor>` sempre presente; placeholder, quando usado, é dica adicional, nunca
substituto do rótulo.

## 7. Animação sem respeito a `prefers-reduced-motion`

**Sintoma**: transições de painel, pulso da esfera, ou parallax rodam sempre na mesma intensidade
independentemente da preferência do sistema operacional do usuário.

**Por que é problema**: movimento amplo/contínuo pode causar desde desconforto até reações
vestibulares reais (náusea, tontura) em uma parcela mensurável de usuários — não é preferência
estética, é necessidade de acessibilidade documentada na própria especificação CSS.

**Correção**: toda animação funcional consulta `prefers-reduced-motion` e reduz a amplitude/duração
ou substitui por transição instantânea, preservando a comunicação do estado por outro meio. Ver
[[../motion-design/quality]] para os limiares técnicos.

## 8. Ordem de foco dessincronizada da ordem visual

**Sintoma**: `tabIndex` positivo customizado (`tabIndex={3}`), ou layout via CSS Grid/Flexbox que
reordena visualmente sem reordenar o DOM, causando navegação por `Tab` que "pula" de forma
imprevisível.

**Por que é problema**: usuários de teclado e leitores de tela constroem um modelo mental da página
seguindo a ordem de tab — se ela diverge da ordem visual, a navegação se torna confusa e
imprevisível, especialmente em formulários.

**Correção**: nunca usar `tabIndex` positivo. Se reordenação visual for necessária, reordenar o DOM
em si (ou usar `order` do CSS com cautela e teste manual de tab).

## 9. Modal sem trap de foco

**Sintoma**: modal/dialog abre sobrepondo conteúdo, mas o foco de teclado continua alcançando
elementos "atrás" dele via `Tab`.

**Por que é problema**: usuário de teclado pode interagir acidentalmente com conteúdo oculto atrás
do modal — crítico em modais de confirmação de ação irreversível (ver exemplo 4 em [[examples]]),
onde isso pode significar confirmar algo sem perceber.

**Correção**: usar `<dialog>` nativo ou primitivo testado (Radix `Dialog`) que já implementa trap de
foco, `Esc` para fechar, e retorno de foco ao elemento de origem.

## 10. Auto-play de áudio/TTS sem controle do usuário

**Sintoma**: resposta do agente é falada (TTS) automaticamente sem opção de silenciar, pausar ou
interromper.

**Por que é problema**: interrompe usuários em ambiente que exige silêncio, conflita com leitores de
tela (dois áudios simultâneos ficam ininteligíveis), e viola o princípio de controle do usuário
sobre saída sensorial.

**Correção**: controle explícito e persistente de mute/pause do TTS, sempre acessível durante a
reprodução, com estado lembrado entre sessões.

## 11. Foco perdido após atualização assíncrona

**Sintoma**: após uma ação (ex: enviar mensagem no chat, que dispara re-render da lista), o foco do
teclado volta ao topo da página ou se perde (`document.body`) em vez de permanecer em contexto.

**Por que é problema**: usuário de teclado perde o lugar onde estava trabalhando a cada atualização
— em uma interface de chat com atualizações frequentes, isso torna a navegação exaustiva.

**Correção**: gerenciar foco explicitamente após mutações de estado assíncronas — manter foco no
campo de entrada do chat após envio, por exemplo, em vez de deixar o React decidir por padrão.

## 12. Texto embutido em imagem ou canvas sem alternativa

**Sintoma**: informação textual (ex: um selo, um valor numérico) renderizada como parte de uma
textura/imagem dentro do canvas R3F ou como imagem estática, sem texto real no DOM.

**Por que é problema**: texto em imagem/canvas não é selecionável, não é lido por leitor de tela, não
escala com zoom do navegador, e não passa por corretor ortográfico ou tradução automática.

**Correção**: todo texto informativo vive como texto HTML real, sobreposto via CSS se necessário
para efeito visual — nunca "desenhado" dentro do canvas como única fonte.
