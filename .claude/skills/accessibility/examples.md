# Exemplos comentados — Accessibility

Casos concretos do `jarvis-os/` (ou diretamente aplicáveis a ele), cada um com o porquê da decisão,
não só o resultado. Ver [[SKILL]] para o resumo e [[anti-patterns]] para a versão catalogada dos
erros aqui descritos.

## 1. Botão de ativação de voz — ruim vs. bom

**Contexto**: o controle central de push-to-talk, que também reflete o estado "escutando".

**Ruim**:
```tsx
<div className="mic-orb" onClick={toggleListening}>
  <MicIcon color={listening ? "red" : "white"} />
</div>
```
Por quê é ruim: `<div>` não é focável por padrão, não responde a `Enter`/`Space`, não tem papel
semântico (`role`), e o único indicador de estado é cor — invisível para leitor de tela e
problemático para daltonismo (vermelho/verde é a combinação mais comum de falha de percepção).
Além disso, viola a regra do design system de que todo controle de voz precisa de equivalente
manual *visível* — aqui o ícone sozinho não deixa claro que existe um modo de texto alternativo.

**Bom**:
```tsx
<button
  type="button"
  aria-pressed={listening}
  aria-label={listening ? "Parar de escutar" : "Falar com o JARVIS (ou use o chat de texto)"}
  onClick={toggleListening}
  className="mic-orb focus-visible:ring-2 focus-visible:ring-cyan-400"
>
  <MicIcon aria-hidden="true" />
  <span className="sr-only">{listening ? "Escutando" : "Toque para falar"}</span>
</button>
```
Por quê funciona: `<button>` nativo já entrega foco, ativação por teclado e semântica de papel
"de graça". `aria-pressed` comunica estado binário do jeito que leitores de tela esperam para um
toggle. `aria-label` menciona explicitamente a alternativa de texto — reforça, na própria interface,
que voz nunca é obrigatória.

## 2. A esfera 3D e o problema do canal único

**Contexto**: a esfera R3F muda de forma/glow conforme o "humor" do agente e reage ao volume do
microfone em tempo real (ver [[../../context/design-system]]).

O porquê do desafio: um `<canvas>` do Three.js é, por padrão, uma caixa preta para tecnologia
assistiva — não existe DOM interno para o leitor de tela percorrer, e não há como expressar
"a esfera está pulsando rápido porque o volume está alto" em uma árvore de acessibilidade sem ajuda
explícita.

**Solução aplicada**: o `<canvas>` recebe `aria-hidden="true"` (ele é puramente decorativo/redundante
do ponto de vista de informação — nunca a *única* fonte de um dado) e um elemento paralelo, invisível
visualmente mas presente no DOM, replica o estado em texto:
```tsx
<div className="sphere-container">
  <Canvas aria-hidden="true">{/* R3F scene */}</Canvas>
  <p className="sr-only" aria-live="polite">
    JARVIS está {agentState === "listening" ? "escutando" : agentState === "thinking" ? "processando" : "respondendo"}
  </p>
</div>
```
Por quê funciona: a decisão explícita de não tentar tornar o `<canvas>` "acessível" (não existe
padrão ARIA maduro para gráficos 3D interativos genéricos) e, em vez disso, garantir que **toda**
informação que a esfera comunica tenha uma fonte de verdade paralela em texto. `aria-live="polite"`
evita interromper o usuário de leitor de tela a cada frame — só anuncia mudança de estado discreta,
não o pulso contínuo de volume (que seria ruído).

## 3. `DataState<T>` anunciado, não só colorido

**Contexto**: um card de KPI no dashboard pode estar em `live`, `stale`, `error` ou `unavailable`.

**Ruim**: badge colorido (verde/amarelo/vermelho/cinza) sem texto, contando só com a cor para
diferenciar os 4 estados — inacessível para daltonismo e para leitor de tela.

**Bom**:
```tsx
<span
  className={badgeClassFor(state)}
  role="status"
>
  <StatusIcon state={state} aria-hidden="true" />
  {state === "live" && "Atualizado agora"}
  {state === "stale" && `Desatualizado — última busca ${formatRelative(lastFetch)}`}
  {state === "error" && "Erro ao buscar dado"}
  {state === "unavailable" && "Fonte não conectada"}
</span>
```
Por quê funciona: cada estado tem ícone **e** texto **e** cor — três canais redundantes, nenhum
dependente dos outros dois. `role="status"` faz leitores de tela anunciarem a mudança sem precisar
de `aria-live` explícito. Isso também cumpre a regra de produto (ver [[../../context/product]]) de
que `unavailable` nunca pode parecer silenciosamente zero — aqui é impossível confundir, tanto
visualmente quanto para quem usa leitor de tela.

## 4. Modal de confirmação de ação irreversível (envio de WhatsApp)

**Contexto**: o `CLAUDE.md` raiz exige confirmação explícita antes de qualquer envio de mensagem em
massa ou ação irreversível.

**Ruim**: modal implementado com `<div>` posicionado via CSS, fechável só clicando fora, sem
`role="dialog"`, sem trap de foco — um usuário de teclado pode "vazar" foco para trás do modal e
confirmar uma ação sem perceber que o modal ainda está ativo.

**Bom**: usar `<dialog>` nativo (ou um primitivo como Radix `Dialog`) com:
- `role="alertdialog"` (não `dialog` simples) porque é uma confirmação que interrompe o fluxo.
- Trap de foco automático dentro do modal, `Esc` fecha, foco retorna ao elemento que abriu o modal
  ao fechar.
- Botão de confirmação nunca é o foco inicial padrão quando a ação é irreversível — o foco inicial
  vai para "Cancelar", exigindo intenção explícita para mover ao botão destrutivo.

Por quê importa aqui especificamente: isso não é só acessibilidade genérica — é a mesma política de
segurança do produto (D10 em `context/decisions.md`, "sem broadcast não autorizado") expressa em
interação. Foco mal gerenciado em um modal de confirmação é, ao mesmo tempo, bug de acessibilidade
e risco de produto.

## 5. Formulário de configuração de painel de diretor — rótulos e erro

**Ruim**: `<input placeholder="Nome do diretor" />` usando `placeholder` como único rótulo — some
quando o usuário digita, não é lido de forma confiável por todo leitor de tela, e erro de validação
aparece só como borda vermelha.

**Bom**:
```tsx
<label htmlFor="director-name">Nome do diretor</label>
<input
  id="director-name"
  aria-describedby={error ? "director-name-error" : undefined}
  aria-invalid={!!error}
/>
{error && <p id="director-name-error" role="alert">{error}</p>}
```
Por quê funciona: `<label>` associado via `htmlFor`/`id` garante que o rótulo persiste e é lido
junto do campo em qualquer estado. `aria-describedby` liga a mensagem de erro ao campo sem exigir
que o usuário procure visualmente. `role="alert"` no erro faz o leitor de tela anunciar
imediatamente, sem esperar navegação manual até o elemento.

## 6. Atalho de teclado documentado vs. escondido

**Ruim**: atalho global `Cmd+K` para abrir busca implementado, mas nunca mencionado em nenhuma
interface — usuário de teclado avançado só descobre por acidente ou lendo o código-fonte.

**Bom**: todo atalho relevante aparece em um painel de ajuda acessível (`?` ou botão visível),
listado com sua função, e o atalho não conflita com atalhos nativos do navegador ou leitor de tela
(ex: evitar `Ctrl+`número, que já é usado por VoiceOver/NVDA em vários contextos). Por quê importa:
um atalho não documentado não é acessibilidade — é acidente de implementação que ajuda só quem já
sabe.
