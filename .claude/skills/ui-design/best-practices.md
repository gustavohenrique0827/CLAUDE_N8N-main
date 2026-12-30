# Best Practices — UI Design & Design System

1. **Token antes de valor mágico** — cor, espaçamento, tipografia sempre referenciados por token.
2. **Checar o sistema antes de criar componente novo.**
3. **Especificar todos os estados de todo componente** — padrão, hover, loading, erro, vazio,
   `DataState<T>` quando aplicável.
4. **Validar contraste em tema claro e escuro** desde o design, não só na implementação.
5. **Elemento visual central deve comunicar informação**, não ser só estética.
6. **Consistência de tom visual entre telas** — mesmo produto, mesma linguagem.
7. **Documentar componente reutilizável no design system** assim que criado.
8. **Revisar com acessibilidade em paralelo**, não como etapa final isolada.
9. **Preferir SVG a imagem raster** quando possível, por performance e nitidez em qualquer
   resolução.
10. **Nunca aplicar UI kit genérico sobre identidade visual customizada** sem adaptar
    completamente ao sistema de token do produto.
