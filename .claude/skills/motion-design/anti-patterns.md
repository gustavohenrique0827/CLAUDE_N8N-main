# Anti-Patterns — Motion Design

1. **Animação puramente decorativa sem propósito informativo.** Correção: toda animação responde
   a uma pergunta de estado ou atenção.
2. **Duração/easing genérico aplicado a tudo** sem considerar a importância da mudança.
3. **Ignorar `prefers-reduced-motion`** — exclui usuário sensível a movimento.
4. **Animação que atrasa a tarefa do usuário** (ex: transição longa antes de uma ação crítica
   poder ser concluída).
5. **Testar só em máquina de desenvolvimento potente** — esconde jank real em dispositivo comum.
6. **Elemento visual central (ex: esfera 3D) animado sem relação com estado real do sistema.**
7. **Excesso de movimento simultâneo** — múltiplas animações competindo pela atenção ao mesmo
   tempo.
8. **Animação de erro/alerta desproporcional** — chamativa demais para um problema menor, ou
   discreta demais para um crítico.
