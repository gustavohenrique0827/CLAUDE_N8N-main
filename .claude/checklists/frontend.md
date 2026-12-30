# Checklist — Frontend

Use em qualquer mudança em `jarvis-os/frontend` (React/Vite/R3F/Tailwind). Complementa
[[../skills/frontend/SKILL]] e [[../skills/react/SKILL]]; a regra visual definitiva vive em
`context/design-system.md`, a regra de código em `standards/naming-conventions.md`.

## Identidade visual

- [ ] Nenhuma biblioteca de UI kit genérica (Material UI, Ant Design) foi adicionada — visual é Tailwind + Framer Motion + R3F sob medida
- [ ] A tela não parece um "admin CRUD" genérico — identidade é "painel de comando de IA"
- [ ] Modo dual (empresarial/pessoal) é visualmente diferenciável, conforme `context/design-system.md`

## `DataState<T>` — obrigatório em qualquer dado externo

- [ ] Todo componente que exibe dado vindo do backend trata os 4 estados (`live`, `stale`, `error`, `unavailable`) explicitamente
- [ ] Nenhum componente novo renderiza um número/placeholder por padrão antes do dado chegar sem marcar como loading
- [ ] `unavailable` nunca é confundido visualmente com `0` ou vazio

## Esfera 3D (`three` / `@react-three/fiber` / `@react-three/drei`)

- [ ] Geometrias e materiais não são recriados a cada render — memoizados com `useMemo`/fora do componente quando estáticos
- [ ] `postprocessing` (glow/bloom) configurado na qualidade mínima suficiente para o efeito percebido
- [ ] Loop de animação (`useFrame`) não faz cálculo custoso desnecessário por frame
- [ ] Reação a volume de microfone/humor do agente não força re-render de árvore React inteira (isolado no canvas R3F)

## Estado (`zustand`)

- [ ] Stores são pequenos e focados por domínio (chat, dashboard, voz) — nenhum store global monolítico novo
- [ ] Nenhum componente re-renderiza por mudança de estado não relacionado (seletores usados corretamente)
- [ ] Estado derivado não é duplicado em múltiplos stores

## Animação (`framer-motion`)

- [ ] Propriedades animadas são as baratas (`transform`, `opacity`), evitando `width`/`height`/`top`/`left` quando possível
- [ ] Entrada/saída de mensagens de chat e transições de painel usam `AnimatePresence` de forma consistente com o resto da interface

## Chat e Markdown

- [ ] `react-markdown` + `remark-gfm` + `rehype-highlight` não reprocessam mensagens antigas a cada nova mensagem
- [ ] Conteúdo renderizado do agente é tratado como texto/Markdown confiável apenas na forma (não executa HTML/script arbitrário)

## Voz e acessibilidade

- [ ] Push-to-talk manual sempre presente e funcional independente de suporte a STT do navegador
- [ ] Degradação graciosa em Firefox/Safari testada (chat por texto continua funcional)
- [ ] Nenhum controle essencial é inacessível por teclado

## Integração com backend

- [ ] Frontend fala exclusivamente com o próprio backend (mesma origem/proxy) — nenhuma chamada direta a N8N, Axis ou WAHA a partir do navegador
- [ ] Nenhum segredo (`N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`, `WAHA_API_KEY`) aparece no bundle ou em variável `VITE_*` exposta ao cliente
- [ ] Erros de rede do backend são exibidos como estado `error`, não como crash silencioso de componente

## TypeScript, build e bundle

- [ ] `strict` mode habilitado, nenhum `any` novo
- [ ] Bundle do Vite não cresceu por dependência desnecessária — checado antes de adicionar lib nova
- [ ] Build local (`npm run build` do workspace `frontend`) roda limpo após `packages/shared` estar buildado

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Testei em pelo menos dois navegadores (STT funcional e não funcional)
- [ ] Testei propositalmente uma fonte desconectada e confirmei que aparece `unavailable`/`error`, nunca dado fabricado
