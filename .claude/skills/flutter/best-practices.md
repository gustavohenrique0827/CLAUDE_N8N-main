# Best Practices — Flutter

1. **Separar UI de lógica de negócio** — widgets consomem um notifier/bloc/controller, nunca
   calculam regra de negócio no `build()`.
2. **Usar `const` sempre que possível** em widgets — permite ao Flutter pular rebuild de subárvore
   inalterada, ganho de performance real e barato.
3. **Escopar o estado ao menor nível necessário** — um `Provider`/`Riverpod` global para tudo é
   tão ruim quanto `setState` em widget gigante; o escopo certo minimiza rebuild.
4. **Testar widgets com `flutter_test`** cobrindo estados de loading/erro/sucesso, não só o
   caminho feliz.
5. **Tratar todo `Future`/`Stream` como podendo falhar** — nunca assumir que uma chamada de API
   sempre retorna sucesso.
6. **Usar `flutter analyze`/lints estritos** (`very_good_analysis` ou equivalente) desde o início
   do projeto, não retroativamente.
7. **Medir performance com DevTools** (frame rendering, rebuild count) antes de otimizar por
   achismo.
8. **Internacionalização desde o início** (mesmo que só um idioma hoje) evita retrabalho de
   extração de string depois.
9. **Gerenciar `dispose()` religiosamente** para controllers, streams e listeners.
10. **Escolher gerenciamento de estado por complexidade real do app**, não por tendência — Provider
    para app simples, Riverpod/Bloc quando há necessidade real de testabilidade e escala de
    estado.
