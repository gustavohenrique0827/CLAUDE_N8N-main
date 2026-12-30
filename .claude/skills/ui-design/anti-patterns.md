# Anti-Patterns — UI Design & Design System

1. **Valor de cor/espaçamento hardcoded** fora do token system — correção: usar token.
2. **Componente novo criado quando um equivalente já existe** — correção: checar o design
   system primeiro.
3. **Estado de erro/vazio não desenhado** — só o caminho feliz especificado. Correção: todo
   componente com fonte externa cobre os 4 estados de `DataState<T>`.
4. **Contraste insuficiente** em tema escuro (comum quando o design é validado só em tema claro).
5. **Elemento visual central sem função informativa** — decoração pura em um produto que deveria
   comunicar estado.
6. **Inconsistência de tom visual** entre telas do mesmo produto — parecem produtos diferentes.
7. **Ignorar acessibilidade até o fim** — correção: revisar com `[[../accessibility/SKILL]]`
   durante o design, não depois de implementado.
8. **UI kit genérico de terceiro (Material/Ant Design) aplicado sobre uma identidade visual
   customizada** — gera inconsistência com o restante do sistema.
