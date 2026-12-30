# Design System — JARVIS Web OS

Este design system cobre exclusivamente a interface `jarvis-os/`. As skills [[../skills/ui-design/SKILL]]
e [[../skills/motion-design/SKILL]] usam este documento como fonte de verdade ao propor qualquer
tela ou animação nova neste projeto.

## Conceito visual

Esfera de energia holográfica como elemento central da experiência (React Three Fiber +
`postprocessing`), reagindo em tempo real a volume do microfone, modo de conversa e "humor" do
agente. Estética de painel de comando de IA — escura, translúcida, com profundidade — não um
dashboard SaaS convencional.

## Stack de implementação

- **3D**: `three` + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`
  para a esfera e seus efeitos de pós-processamento (glow, bloom).
- **Animação de UI 2D**: `framer-motion` para transições de painel, entrada/saída de mensagens de
  chat, estados de loading.
- **Estilo**: TailwindCSS (utility-first) + `@tailwindcss/typography` para o conteúdo Markdown
  renderizado no chat (`react-markdown` + `remark-gfm` + `rehype-highlight`).
- **Estado de UI**: `zustand` — preferir stores pequenos e focados por domínio (chat, dashboard,
  voz) a um store global monolítico.

## Regra estrutural que é também regra visual: `DataState<T>`

Todo valor de dashboard tem exatamente 4 estados visuais possíveis e cada um precisa de
tratamento visual distinto e honesto — nunca disfarçar um estado do outro:

| Estado | Significado | Tratamento visual esperado |
|---|---|---|
| `live` | Dado real, buscado com sucesso agora | Cor normal, sem selo de aviso |
| `stale` | Dado real, mas de uma busca anterior (cache) | Indicador sutil de "desatualizado" + timestamp |
| `error` | Tentativa de busca falhou | Estado de erro visível, nunca um número/placeholder |
| `unavailable` | Fonte não configurada/conectada | "Não conectado" explícito, nunca zero, nunca vazio silencioso |

Esta tabela é normativa: qualquer componente novo que exiba dado externo implementa os 4 estados
antes de ser considerado pronto.

## Personas visuais

Modo dual do JARVIS (empresarial / pessoal) — a interface deve deixar claro em qual modo está
operando (ex: painel ativo, ou indicador de contexto), já que a persona por trás do chat muda de
tom conforme [[architecture]] descreve para o JARVIS CORE.

## Voz e acessibilidade de interação

Push-to-talk sempre disponível como fallback manual — a wake-word "Jarvis" é melhor esforço,
nunca o único caminho para ativar voz (ver limitações em [[stack]]). Qualquer novo controle de
voz precisa de um equivalente manual visível.

## Limitações de navegador a respeitar no design

STT funciona bem em Chrome/Edge, não funciona no Firefox, é inconsistente no Safari — o design
deve degradar graciosamente para chat por texto (que funciona em qualquer navegador) em vez de
bloquear a experiência.

## O que evitar

- Skeuomorfismo genérico de dashboard corporativo — a identidade é "painel de comando de IA", não
  "admin CRUD".
- Qualquer elemento visual que implique dado real quando o estado é `unavailable` (ex: gráfico
  vazio silencioso, contador zerado sem contexto).
- Adicionar bibliotecas de UI kit genéricas (Material UI, Ant Design) — o visual é construído sob
  medida com Tailwind + Framer Motion + R3F.
