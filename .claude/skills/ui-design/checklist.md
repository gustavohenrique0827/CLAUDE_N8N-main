# Checklist — UI Design & Design System

## Antes de desenhar
- [ ] Componente equivalente já existe no design system? Reusar antes de criar novo.
- [ ] Tokens de cor/espaçamento/tipografia identificados para o caso.

## Durante o design
- [ ] Nenhum valor de cor/espaçamento hardcoded fora do token system.
- [ ] Todos os estados do componente especificados (padrão, hover, loading, erro, vazio).
- [ ] `DataState<T>` (ou equivalente) coberto para todo componente que exibe dado externo.
- [ ] Contraste validado em tema claro e escuro (WCAG AA mínimo).

## Antes de entregar
- [ ] Revisado contra `[[../../context/design-system.md]]`.
- [ ] Revisado com `[[../accessibility/SKILL]]`.
- [ ] Documentado no design system se for componente reutilizável.

## Pós-entrega
- [ ] Consistência verificada em uso real (não só na tela de origem).
