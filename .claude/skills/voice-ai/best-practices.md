# Best Practices — Voice AI

1. **Fallback manual sempre disponível**, nunca dependente só de wake-word ou detecção
   automática.
2. **Documentar limitação de navegador/plataforma explicitamente** para o usuário, não esconder.
3. **Indicar estado (ouvindo/processando/falando) visualmente** de forma inequívoca.
4. **Testar em ambiente ruidoso real**, não só em condição ideal.
5. **Tratar timeout e silêncio como caso esperado**, não exceção rara.
6. **Modo não-streaming como padrão confiável**; streaming como opt-in com fallback automático se
   a infraestrutura subjacente for historicamente instável.
7. **Processar no cliente quando possível** (Web Speech API) para reduzir latência e custo de
   servidor.
8. **Nunca fazer voz ser o único caminho** para uma ação importante — sempre com alternativa por
   texto/botão.
9. **Medir latência de ponta a ponta** (fala → processamento → resposta) como métrica de UX
   central.
10. **Desligar recursos experimentais (wake-word) por padrão** até estarem validados.
