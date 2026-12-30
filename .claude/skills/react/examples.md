# Exemplos — React

Casos aplicados à mecânica de componente do `jarvis-os/frontend` (React 18.3 + zustand, ver
[[../../context/stack]]). Cada um mostra o porquê da escolha de hook, não só o código final.

## 1. Derivação artificial via `useEffect` vs. cálculo no render

**Contexto**: um componente de chat precisa mostrar a contagem de mensagens não lidas.

**Ruim**:
```tsx
const [unread, setUnread] = useState(0);
useEffect(() => {
  setUnread(messages.filter(m => !m.read).length);
}, [messages]);
```
Por que é ruim: `unread` é inteiramente derivável de `messages` — guardá-lo em estado próprio
cria uma fonte de verdade duplicada que pode ficar um render atrasada (o efeito roda depois do
commit) e adiciona um re-render extra desnecessário.

**Bom**:
```tsx
const unread = messages.filter(m => !m.read).length;
```
Calculado direto durante o render — sempre consistente com `messages`, sem efeito, sem re-render
extra. Se o cálculo for caro (lista grande), a resposta é medir e considerar `useMemo` — não voltar
a guardar em estado.

## 2. Memoização especulativa vs. medida

**Ruim**: envolver toda função passada como prop com `useCallback` e todo valor computado com
`useMemo` "por garantia", em um componente que renderiza uma vez por interação do usuário e não
aparece no Profiler como custoso.

**Problema**: `useCallback`/`useMemo` têm custo próprio (guardar e comparar dependências) — aplicado
sem necessidade, adiciona complexidade de leitura e uma superfície a mais para bug de dependência
incorreta, sem ganho de performance mensurável.

**Bom**: rodar o Profiler durante uma interação típica (enviar mensagem no chat), identificar o
componente que de fato consome tempo de commit relevante, e memoizar só ali — com um comentário
citando a medição que justificou.

## 3. Context para estado de alta frequência (anti-padrão) vs. zustand

**Contexto**: volume de microfone em tempo real, consumido pela esfera 3D e por um medidor visual
no chat.

**Ruim**:
```tsx
const VolumeContext = createContext(0);
// Provider atualiza o valor a cada frame de áudio
```
Por que é ruim: todo componente que usa `useContext(VolumeContext)` — e qualquer filho dentro do
Provider, mesmo sem consumir o valor — re-renderiza a cada mudança de volume, várias vezes por
segundo. Context não tem seleção parcial nativa.

**Bom**: um store `zustand` (`useVoiceStore`) com seletor granular:
```tsx
const volume = useVoiceStore((s) => s.volume);
```
Apenas os componentes que de fato leem `volume` re-renderizam quando ele muda — os demais campos do
store (ex: `mode`) não disparam re-render neles.

## 4. Hook customizado duplicado vs. extraído

**Contexto**: dois componentes (`ChatPanel` e `DashboardStatus`) assinam o mesmo evento de socket
para saber se o backend está conectado.

**Ruim**: cada componente tem seu próprio `useEffect` com `socket.on('connect', ...)` /
`socket.on('disconnect', ...)`, repetindo a mesma lógica de cleanup.

**Bom**: `useSocketConnectionStatus()` extraído uma vez, retornando `'connected' | 'disconnected'`,
consumido por ambos — uma única fonte de lógica de assinatura, cleanup garantido em um só lugar.

## 5. Dependência de efeito silenciada vs. corrigida

**Ruim**:
```tsx
useEffect(() => {
  fetchDashboard(tenantId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);
```
Por que é ruim: se `tenantId` puder mudar (mesmo que hoje seja fixo), o efeito nunca refaz a busca
— bug latente escondido atrás de um lint desabilitado sem explicação.

**Bom**: incluir `tenantId` no array de dependências; se o valor é de fato constante durante a vida
do componente (confirmado, não assumido), documentar isso com um comentário explícito em vez de
silenciar o linter.

## 6. Teste acoplado a implementação vs. a comportamento

**Ruim**:
```tsx
expect(component.state.messages.length).toBe(1);
```
Por que é ruim: testa um detalhe interno (nome da variável de estado) que pode mudar numa
refatoração sem alterar o comportamento real do produto — o teste quebra por motivo errado.

**Bom**:
```tsx
render(<ChatPanel />);
fireEvent.click(screen.getByRole('button', { name: /enviar/i }));
expect(await screen.findByText('Sua mensagem')).toBeInTheDocument();
```
Verifica o que o usuário de fato vê e pode fazer — sobrevive a qualquer refatoração interna que
preserve o comportamento.
