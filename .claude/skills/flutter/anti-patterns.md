# Anti-Patterns — Flutter

1. **`setState` em widget gigante.** Sintoma: rebuild de uma árvore inteira para mudar um texto
   pequeno. Problema: performance ruim e difícil de debugar. Correção: quebrar em widgets
   menores e usar gerenciamento de estado escopado (Provider/Riverpod/Bloc) para a parte que
   muda.
2. **Lógica de negócio dentro do widget.** Sintoma: `build()` com regras de cálculo/validação.
   Problema: impossível testar sem montar UI. Correção: extrair para um serviço/notifier/bloc
   testável isoladamente.
3. **Chamada de API direto no widget.** Sintoma: `http.get` dentro de `initState`. Problema:
   acopla UI a rede, sem tratamento de erro consistente. Correção: camada de repositório/service.
4. **`BuildContext` usado após `await` sem checar `mounted`.** Sintoma: erro em produção
   intermitente. Problema: widget pode ter sido desmontado durante a espera assíncrona.
   Correção: checar `context.mounted` antes de usar o context pós-`await`.
5. **Listas grandes sem `ListView.builder`.** Sintoma: tela trava ao abrir lista com muitos itens.
   Problema: todos os itens são construídos de uma vez. Correção: usar builder para construção
   preguiçosa.
6. **Nesting profundo de widgets sem extração.** Sintoma: arquivo de 500+ linhas com um único
   `build()`. Problema: ilegível e não reutilizável. Correção: extrair em widgets nomeados
   menores.
7. **Ignorar o ciclo de vida do widget.** Sintoma: listener/controller não descartado em
   `dispose()`. Problema: vazamento de memória. Correção: sempre parear criação em
   `initState`/construtor com descarte em `dispose`.
8. **Uso de `Navigator` sem estratégia de rota nomeada/tipada** em apps grandes. Sintoma:
   navegação frágil, difícil de testar deep link. Correção: usar rotas nomeadas ou um pacote de
   roteamento declarativo (go_router) desde cedo.
9. **Ignorar diferenças de plataforma (iOS/Android)** assumindo que widget Material cobre tudo.
   Correção: testar em ambas plataformas, usar Cupertino quando a experiência nativa importar.
10. **Excesso de pacotes de terceiros para problema simples.** Correção: avaliar se o SDK
    Flutter já resolve antes de adicionar dependência.
