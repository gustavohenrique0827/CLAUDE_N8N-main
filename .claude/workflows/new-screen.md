# Workflow: Nova Tela/Painel (`jarvis-os/frontend`)

## Quando usar

Uma tela, painel ou rota nova precisa existir no frontend do `jarvis-os/` (React/Vite) — um novo
painel de diretor, uma nova visão de dashboard, um novo modo de interação com a esfera 3D. Não use
isto para um componente pequeno isolado (`templates/component.md` cobre isso dentro de uma tela já
existente) nem para lógica de servidor (`new-api.md`).

## Pré-requisitos

- Você leu `context/stack.md` (camada `jarvis-os/`) e sabe que a tela nunca executa lógica de IA
  por conta própria — todo raciocínio vem do N8N via backend relay.
- Você sabe se a tela consome dado de fonte externa (N8N, Axis, WAHA). Se sim, ela **precisa**
  passar por `DataState<T>` — não há exceção por tamanho ou simplicidade da tela.
- Você confirmou se a rota do backend que a tela vai consumir já existe (`new-api.md` se não
  existir ainda).

## Passo a passo

1. **Definir o contrato de dado da tela primeiro.** Que campos ela precisa, de onde vêm (N8N,
   Axis, WAHA), e em qual `DataState<T>` cada um chega. Se o tipo ainda não existe em
   `packages/shared`, esse é o primeiro arquivo a editar — nunca duplicar um tipo já definido lá.
2. **Criar a rota (`react-router-dom`)** e o componente de página, seguindo a estrutura de pastas
   já usada em `frontend/src` (consistente com as telas existentes — não inventar uma convenção
   nova de organização de arquivo).
3. **Estado local vs. global**: usar `zustand` só para estado que precisa ser compartilhado entre
   telas (ex: sessão de chat, conexão de socket); estado local de UI (ex: aba selecionada) fica no
   componente.
4. **Consumir dado real via o backend, nunca direto de N8N/Axis/WAHA do navegador** — o frontend
   só fala com o próprio backend, mesma origem. Se a rota de backend não existe ainda, pare e siga
   `new-api.md` antes de continuar aqui.
5. **Renderizar os 4 estados de `DataState<T>` explicitamente**: `live` (dado real), `stale`
   (cache aceitável, sinalizado visualmente), `error` (falha, mensagem clara, nunca um número
   fabricado), `unavailable` (integração não configurada, mensagem honesta). Nenhum desses estados
   pode ser pulado silenciosamente na UI.
6. **Se a tela envolve a esfera holográfica 3D ou voz**: consulte os limites conhecidos em
   `context/stack.md` (STT sem suporte no Firefox, streaming desabilitado por padrão,
   wake-word melhor esforço) e comunique-os na UI em vez de fingir que funcionam de forma
   perfeita em todo navegador.
7. **Estilizar com Tailwind** seguindo `context/design-system.md` (tokens, componentes já
   padronizados) — não introduzir uma paleta ou espaçamento ad-hoc para uma tela isolada.
8. **Rodar o build completo** (`npm run build`, ordem `shared → backend → frontend`) e checar que
   nenhuma variável de `.env` do backend vaza para o bundle do frontend (`.env.example` é a lista
   definitiva do que existe — nada disso deveria aparecer em `import.meta.env` do frontend).
9. **Testar localmente** (`npm run dev:frontend` com proxy para o backend) com pelo menos uma
   integração propositalmente indisponível, confirmando que a tela mostra `error`/`unavailable`
   corretamente.

## Skills envolvidas

- `[[../skills/react/SKILL]]` — lidera sempre.
- `[[../skills/frontend/SKILL]]` — padrões gerais de estado/integração quando o problema não é
  específico de React.
- `[[../skills/ui-design/SKILL]]` — estrutura visual, consistência com `context/design-system.md`.
- `[[../skills/accessibility/SKILL]]` — requisitos não negociáveis (contraste, foco, leitura por
  teclado) antes de considerar pronta.
- `[[../skills/motion-design/SKILL]]` — se a tela envolve animação/transição via `framer-motion`
  ou a esfera 3D (`three`/`@react-three/fiber`).
- `[[../skills/qa/SKILL]]` — caso de teste do caminho de erro, não só do caminho feliz.

## Critérios de conclusão

- Todo dado de fonte externa passa por `DataState<T>`, sem exceção.
- Tipos compartilhados vivem em `packages/shared`, sem duplicação local.
- `npm run build` limpo nos três workspaces; nenhum segredo no bundle do frontend.
- Os 4 estados de `DataState<T>` testados manualmente (incluindo upstream desligado de propósito).
- Consistente com `context/design-system.md`, sem paleta/espaçamento ad-hoc.

## Armadilhas comuns

- Buscar dado direto de N8N/Axis/WAHA do navegador "só para essa tela" — quebra a regra de mesma
  origem e potencialmente vaza segredo.
- Renderizar um placeholder numérico (`0`, `"--"`) no lugar de um estado `error`/`unavailable`
  real — parece inofensivo mas é exatamente o tipo de dado fabricado que `DataState<T>` existe
  para proibir.
- Esquecer a ordem de build `shared → backend → frontend`, produzindo erro de tipo que não é
  causado pela tela em si.
- Introduzir uma dependência visual nova (ícone, biblioteca de UI) sem checar se já existe
  equivalente no design system do projeto.
