# Exemplos — Frontend

Casos específicos ao `jarvis-os/frontend` real (ver [[../../context/design-system]] e
[[../../context/stack]]). Cada um explica o porquê da decisão estrutural.

## 1. Estado duplicado entre store e componente local

**Contexto**: painel de dashboard financeiro e um resumo no topo da tela precisam do mesmo saldo.

**Ruim**:
```tsx
// FinancePanel.tsx
const [saldo, setSaldo] = useState<DataState<number>>();
useEffect(() => { fetchSaldo().then(setSaldo); }, []);

// HeaderSummary.tsx
const [saldo, setSaldo] = useState<DataState<number>>();
useEffect(() => { fetchSaldo().then(setSaldo); }, []);
```
Por que é ruim: dois componentes buscam e guardam o mesmo dado de forma independente — podem
divergir (um mostra `stale`, outro `live`, de buscas em momentos diferentes), e dobram a chamada
de rede sem necessidade.

**Bom**: um store `zustand` (`useFinanceStore`) é o dono único do saldo; ambos os componentes
selecionam o mesmo slice. Uma única busca, um único estado, impossível divergir.

## 2. Card de métrica sem `DataState<T>`

**Ruim**:
```tsx
function BalanceCard({ saldo }: { saldo: number }) {
  return <div>{formatCurrency(saldo)}</div>;
}
// chamador: <BalanceCard saldo={data?.saldo ?? 0} />
```
Por que é ruim: `0` aparece tanto quando o saldo real é zero quanto quando a busca falhou — o
componente é estruturalmente incapaz de expressar a diferença.

**Bom**:
```tsx
function BalanceCard({ saldo }: { saldo: DataState<number> }) {
  switch (saldo.status) {
    case 'live': return <div>{formatCurrency(saldo.data)}</div>;
    case 'stale': return <div className="opacity-70">{formatCurrency(saldo.data)} <StaleBadge/></div>;
    case 'error': return <ErrorState label="Falha ao buscar saldo" />;
    case 'unavailable': return <UnavailableState label="Financeiro não conectado" />;
  }
}
```
Por que funciona: o componente é forçado pelo tipo a tratar os 4 estados — omitir um caso é erro
de compilação, não descuido silencioso.

## 3. Esfera 3D isolada vs. acoplada ao estado global

**Contexto**: a esfera holográfica (R3F) reage a volume de microfone, modo de conversa e humor do
agente.

**Ruim**: componente `HologramSphere` recebe o objeto de estado global inteiro da aplicação como
prop (`<HologramSphere appState={appState} />`) e extrai o que precisa internamente.

Por que é ruim: qualquer mudança em qualquer parte do estado global (ex: um painel de dashboard
não relacionado) potencialmente re-renderiza a esfera 3D — a parte mais cara de renderizar da UI
inteira. Também acopla a esfera a uma forma de estado que não é dela.

**Bom**: `<HologramSphere volume={volume} mode={mode} humor={humor} />` — três props primitivas,
cada uma vinda de um seletor específico de store. A esfera só re-renderiza quando uma delas muda de
fato.

## 4. Fallback de voz sempre visível

**Contexto**: STT funciona bem em Chrome/Edge, falha no Firefox, é inconsistente no Safari (ver
[[../../context/stack]]).

**Ruim**: botão de microfone como único ponto de entrada de input, com uma mensagem de erro
aparecendo só depois que o usuário tenta falar e falha.

**Bom**: chat por texto sempre visível ao lado do controle de voz, nunca escondido atrás de um
estado de erro — a estrutura assume desde o design que voz pode não funcionar, em vez de tratar
isso como exceção.

## 5. Tipo de API duplicado localmente

**Ruim**: `frontend/src/types/chat.ts` define `interface ChatMessage` com os mesmos campos que
`packages/shared` já exporta, porque "é mais rápido não importar de fora do workspace".

**Bom**: `import type { ChatMessage } from '@jarvis/shared'` — um `tsc` de `packages/shared` quebra
visivelmente se o contrato mudar, em vez de o frontend continuar compilando com um tipo obsoleto.

## 6. Painel construído para módulo do roadmap não confirmado

**Contexto**: spec grande do Gustavo menciona um futuro "painel de CRM Intelligence".

**Ruim**: estruturar a tela e os componentes de CRM Intelligence "já que o design system já está
pronto e seria rápido".

**Bom**: confirmar com o usuário se esse módulo específico está autorizado para construção agora
antes de estruturar qualquer componente — ver [[../../context/roadmap]] e a regra de ouro em
[[../../context/project]].
