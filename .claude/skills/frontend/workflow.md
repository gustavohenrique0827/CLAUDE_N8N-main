# Workflow — Frontend

## 1. Mapear o dado antes do componente
Listar todo dado que a tela precisa e sua origem (local, store, ou externo via backend). Não
desenhar um componente antes de saber quem é dono de cada pedaço de estado.

## 2. Confirmar escopo
Verificar se a tela serve um módulo já confirmado (ver [[../../context/roadmap]]) ou é parte de uma
spec ainda não autorizada — parar e confirmar com o usuário antes de estruturar qualquer coisa se
houver dúvida.

## 3. Desenhar a árvore de componentes por domínio
Agrupar por domínio de dado, não por proximidade visual. Nomear cada componente pelo que ele
renderiza, não pela posição no layout.

## 4. Definir o contrato de integração
Confirmar/criar o tipo em `packages/shared` para o dado que virá do backend, via `fetch` ou evento
de socket — nunca inventar um tipo local antes de checar se já existe um compartilhado.

## 5. Implementar com `DataState<T>` desde o início
Cada componente que recebe dado externo já nasce tratando os 4 estados — não adicionar isso depois
como retrofit.

## 6. Validar performance estrutural
Usar o React DevTools Profiler para confirmar que a mudança não introduziu re-render em cascata
não relacionado, especialmente perto da esfera 3D.

## 7. Validar degradação e acessibilidade
Testar em um navegador sem suporte robusto a STT; confirmar navegação por teclado e semântica
básica antes de considerar a estrutura pronta (aprofundar com [[../accessibility/SKILL]] quando o
componente for novo).

## 8. Revisar contra [[quality]] e [[checklist]]
Confirmar donos de estado, cobertura de `DataState<T>`, e ausência de tipo duplicado antes de
reportar como pronto.

## 9. Reportar
Informar qual tela/componente foi criado ou alterado, qual contrato de `packages/shared` ele
consome, e se depende de algo ainda não disponível (endpoint de backend, variável de ambiente).
