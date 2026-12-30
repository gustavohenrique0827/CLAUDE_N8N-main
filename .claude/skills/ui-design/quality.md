# Quality — UI Design & Design System

## Critérios mensuráveis
- 100% dos valores de cor/espaçamento/tipografia referenciados por token, zero valor mágico.
- Contraste mínimo WCAG AA (4.5:1 para texto normal) em 100% dos componentes, tema claro e
  escuro.
- 100% dos componentes que exibem dado externo cobrem os 4 estados de `DataState<T>`.
- Todo componente reutilizável documentado no design system.

## Sinais de excelência
- Um componente novo se parece "nativo" ao sistema existente, sem precisar de explicação.
- Mudança de tema (claro/escuro) não quebra nenhuma tela.
- Elemento visual central do produto comunica estado real, não é decoração vazia.

## O que NÃO é excelência
- Tela bonita isoladamente que não segue o token system do resto do produto.
- Estado de erro/vazio esquecido até ser descoberto em produção.
