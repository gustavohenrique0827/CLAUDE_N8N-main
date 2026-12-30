# Workflow — Flutter

## 1. Entender a tela/fluxo a construir
Estados possíveis (loading, vazio, erro, sucesso), não só o caminho feliz.

## 2. Desenhar a árvore de widgets antes de codar
Identificar o que é reutilizável, o que é estado local vs. compartilhado.

## 3. Escolher o nível certo de gerenciamento de estado
`setState` local para estado que não sai do widget; Provider/Riverpod/Bloc para estado
compartilhado entre telas — ver `[[anti-patterns]]` item 1.

## 4. Implementar a camada de dados separada da UI
Repositório/service consumindo API, retornando modelo tipado, tratando erro explicitamente.

## 5. Construir a UI consumindo a camada de dados
Widgets pequenos e nomeados, `const` onde possível.

## 6. Escrever testes de widget para os estados críticos
Loading, erro, sucesso, interação principal.

## 7. Validar performance
DevTools — frame rendering, rebuild desnecessário — antes de considerar pronto.

## 8. Testar em device real de gama média
Emulador de topo de linha esconde problema de performance real de usuário comum.

## 9. Revisar contra `[[checklist]]` antes de entregar
