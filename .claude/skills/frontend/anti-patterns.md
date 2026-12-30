# Anti-padrões — Frontend

## 1. Estado duplicado entre componentes irmãos ou pai/filho

**Sintoma**: dois componentes buscam e guardam independentemente o mesmo dado (ex: saldo
financeiro exibido em dois lugares da tela).

**Problema**: os dois estados podem divergir por timing de busca — um mostra dado mais recente que
o outro, criando inconsistência visual sem erro aparente.

**Correção**: um único dono do estado (store `zustand` ou o componente pai comum mais próximo),
consumido por seleção, nunca recopiado.

## 2. Componente "deus" misturando domínios de dado

**Sintoma**: um componente busca dado financeiro, dado de projeto e dado de WhatsApp, e decide
internamente qual seção mostrar.

**Problema**: viola responsabilidade única no nível de UI — qualquer mudança em um domínio arrisca
quebrar os outros dois, e o componente fica difícil de testar isoladamente.

**Correção**: um componente por domínio, compostos por um container que só organiza layout, sem
lógica de busca própria.

## 3. Dado externo sem `DataState<T>`

**Sintoma**: um componente recebe `number | string` cru de uma fonte externa e usa um valor default
(`0`, `""`, `[]`) quando a busca falha.

**Problema**: indistinguível de dado real — o usuário vê um número que parece confiável quando na
verdade a fonte falhou (viola a regra estrutural do design system, ver
[[../../context/design-system]]).

**Correção**: todo dado externo entra como `DataState<T>`, com os 4 estados tratados visualmente
de forma distinta.

## 4. Esfera 3D acoplada ao estado global inteiro

**Sintoma**: `HologramSphere` recebe o store inteiro ou um objeto de app-state amplo como prop, em
vez de valores primitivos específicos.

**Problema**: qualquer mudança em qualquer parte do estado potencialmente re-renderiza o componente
mais caro da árvore (WebGL/R3F), degradando performance sem relação com a mudança real.

**Correção**: props primitivas e específicas (volume, modo, humor), cada uma vinda de um seletor
dedicado.

## 5. Ausência de fallback manual para voz

**Sintoma**: fluxo de conversa assume que STT/wake-word sempre funcionam, com o chat de texto
escondido atrás de um toggle ou aparecendo só após erro.

**Problema**: em Firefox (sem suporte) ou Safari (inconsistente), o usuário fica sem forma
confiável de interagir até descobrir o fallback escondido.

**Correção**: chat de texto e push-to-talk sempre visíveis, voz como capacidade adicional, nunca
único caminho (ver [[../../context/design-system]], "Voz e acessibilidade de interação").

## 6. Tipo de contrato de API duplicado localmente

**Sintoma**: `frontend` redefine um tipo que já existe em `packages/shared`, "para não depender do
build do workspace compartilhado".

**Problema**: o tipo local diverge silenciosamente quando o contrato real muda — o `tsc` do
frontend não acusa nada porque está checando contra a cópia desatualizada, não contra a fonte.

**Correção**: sempre importar de `packages/shared`; se o build order for o obstáculo, o obstáculo é
o que precisa ser resolvido (rodar `npm run build` na ordem certa), não a duplicação de tipo.

## 7. Skeuomorfismo de dashboard corporativo genérico

**Sintoma**: usar um UI kit genérico (Material UI, Ant Design) ou um layout de admin CRUD
convencional para o painel do JARVIS.

**Problema**: contradiz diretamente a identidade visual definida — "painel de comando de IA", não
"admin CRUD" (ver [[../../context/design-system]], "O que evitar").

**Correção**: construir sob medida com Tailwind + Framer Motion + R3F, mesmo quando um componente
de UI kit resolveria "mais rápido".

## 8. Construir tela para módulo do roadmap sem confirmação

**Sintoma**: estruturar componentes para um módulo mencionado em spec grande do usuário (ex:
"painel de CRM Intelligence") antes de confirmação explícita de escopo.

**Problema**: specs grandes descrevem visão, não pedido de construção imediata — construir sem
confirmar arrisca trabalho descartado e viola a regra de ouro do projeto (ver
[[../../context/project]]).

**Correção**: capturar a necessidade, confirmar módulo a módulo antes de estruturar qualquer
componente novo.

## 9. Rota especulativa no `react-router-dom`

**Sintoma**: adicionar uma rota `/crm-intelligence` "para já deixar preparado" sem tela real por
trás.

**Problema**: rota morta é ruído de navegação e sinaliza uma feature que não existe — se o usuário
chegar nela, encontra vazio ou erro.

**Correção**: rota só existe quando a tela correspondente está implementada e autorizada.

## 10. Ignorar acessibilidade na estrutura, "resolver depois com ARIA"

**Sintoma**: construir a árvore de componentes com `div`/`span` genéricos onde elementos semânticos
nativos resolveriam, planejando "adicionar acessibilidade depois".

**Problema**: acessibilidade retrofit em uma estrutura não semântica costuma exigir reescrever o
componente, não só adicionar atributos — é mais caro depois do que se desenhado junto.

**Correção**: usar elemento semântico correto desde a primeira versão do componente; consultar
[[../accessibility/SKILL]] ao estruturar, não depois.
