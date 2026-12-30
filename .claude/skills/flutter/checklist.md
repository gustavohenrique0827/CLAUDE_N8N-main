# Checklist — Flutter/Dart

Checklist acionável, organizado por fase. Use como gate real, não como lembrete decorativo — cada item deve ser verificável (rodar um comando, abrir o DevTools, ler uma linha específica), não uma sensação subjetiva de "está bom".

Ver critérios de qualidade mensuráveis em [[quality]] e o processo completo em [[workflow]].

---

## Antes de começar (planejamento)

- [ ] O escopo do estado está definido: é efêmero de widget, de tela, ou de app? (ver processo de pensamento em [[SKILL]])
- [ ] Existe um padrão de state management já estabelecido no projeto/módulo? Se sim, ele é seguido — introduzir um segundo padrão exige justificativa explícita documentada.
- [ ] O contrato de dado da API/backend está claro: shape da resposta, códigos de erro possíveis, se há paginação, se há streaming/socket.
- [ ] Ficou definido, por tela, quais dos quatro estados (loading/data/error/unavailable) se aplicam e como cada um aparece visualmente.
- [ ] A estrutura de pastas do módulo/feature está decidida (por feature: `data/domain/presentation`) antes do primeiro arquivo ser criado.
- [ ] Nenhuma chave de API, token de serviço ou credencial de infraestrutura está planejada para viver no cliente — só um backend intermediário guarda segredo.
- [ ] Dependências de pacote necessárias (`riverpod`/`bloc`, `go_router`, `dio`, `freezed`) estão na versão compatível com o `sdk: >=` do `pubspec.yaml` do projeto, sem duplicar funcionalidade já coberta por outro pacote já presente.

## Durante a implementação

### Domínio
- [ ] Nenhum arquivo em `domain/` importa `package:flutter/*`.
- [ ] Entidades e value objects são imutáveis (`final` fields, sem setters).
- [ ] Casos de uso retornam um tipo de resultado explícito (`Result`/`Either`), nunca lançam exceção genérica sem tipo para a camada de apresentação tratar.
- [ ] Contratos de repositório são interfaces (`abstract class`) definidas no domínio; implementações concretas vivem em `data/`.

### Camada de dados
- [ ] Serialização de/para JSON usa `freezed`/`json_serializable` (ou padrão manual consistente) — sem `Map<String, dynamic>` cru vazando para a camada de apresentação.
- [ ] Cliente HTTP configurado com timeout explícito (nunca infinito por padrão).
- [ ] Erros de rede (timeout, sem conexão, 4xx, 5xx) são capturados e traduzidos para tipos de falha do domínio — a UI nunca vê uma `DioException` crua.
- [ ] Retry, quando aplicável, tem limite máximo e backoff — nunca retry infinito silencioso.
- [ ] Nenhuma URL, chave ou token sensível está hardcoded — vem de configuração/ambiente injetada no build.

### Estado e widgets
- [ ] Todo widget que não depende de estado dinâmico é `const`.
- [ ] `Consumer`/`Selector`/`BlocBuilder`/`context.watch` estão no nível mais baixo possível da árvore que precisa daquele dado — não no topo da tela por padrão.
- [ ] Onde múltiplos widgets leem campos diferentes do mesmo objeto de estado, há seleção granular (`Selector`, `context.select`, `BlocSelector`) em vez de um `Consumer` do objeto inteiro.
- [ ] Listas usam `ListView.builder`/`SliverList.builder` (não `ListView(children: [...])`) a partir de tamanho variável ou potencialmente grande.
- [ ] `Key` (`ValueKey`/`ObjectKey`) presente em itens de lista que podem reordenar, ser removidos, ou ter estado próprio.
- [ ] Nenhum objeto pesado (repositório, cliente HTTP, controller) é instanciado dentro de `build()` — instanciado uma vez e injetado.
- [ ] `RepaintBoundary` isolando `CustomPaint`, animações complexas ou qualquer widget caro que não deveria repintar com o restante da tela.

### Navegação
- [ ] Rotas protegidas por autenticação têm guard centralizado (ex: `redirect` do `go_router`), não checagem duplicada em cada `initState`.
- [ ] Deep links são testados manualmente pelo menos uma vez (não só o fluxo de navegação interna do app).
- [ ] Dados passados entre telas são tipados (classe/objeto), nunca `Map<String, dynamic>` genérico via `extra`.

### Tratamento de dado externo
- [ ] Todo valor de UI alimentado por API/socket passa por um estado explícito equivalente a `live/stale/error/unavailable` — nunca renderiza um placeholder numérico (`0`, `'--'` genérico sem indicar motivo) como se fosse dado real.
- [ ] Estado de "carregando" tem feedback visual (skeleton, spinner) — nunca tela em branco indistinguível de "sem dado".
- [ ] Estado de erro mostra mensagem acionável ou pelo menos identificável (não um texto genérico "Erro" sem contexto para o suporte investigar depois).

### Segurança
- [ ] Nenhum resultado de `grep -ri` por padrões de chave/token (`api_key`, `secret`, `Bearer `, chaves conhecidas do projeto) no código-fonte do app cliente.
- [ ] Token de sessão local armazenado com `flutter_secure_storage` (Keychain/Keystore), nunca `SharedPreferences` puro.
- [ ] Certificate pinning avaliado (e aplicado, se o app lida com dado financeiro ou de produção real) para chamadas ao backend próprio.

### Acessibilidade
- [ ] Ícones sem texto visível têm `Semantics(label: ...)`.
- [ ] Contraste de texto sobre fundo passa AA (4.5:1 para texto normal, 3:1 para texto grande).
- [ ] Alvos de toque têm no mínimo 48x48dp.
- [ ] Pelo menos o fluxo principal foi navegado com um leitor de tela ligado (TalkBack ou VoiceOver).

## Antes de entregar

- [ ] `flutter analyze` roda limpo — zero erros, zero warnings sem `// ignore:` justificado em comentário.
- [ ] `flutter test` roda verde, incluindo testes de domínio (unidade) e de widget para telas críticas.
- [ ] Cobertura de teste checada com `flutter test --coverage` para os módulos de domínio críticos — não é meta cega de percentual, é confirmação de que a lógica de decisão real está exercitada.
- [ ] `dart format --set-exit-if-changed .` limpo (formatação consistente).
- [ ] Profiling feito em modo `--profile` (nunca conclusão de performance tirada do modo debug) com Flutter DevTools: Performance tab sem jank nos fluxos principais, Rebuild Stats confirmando que só os widgets esperados reconstroem.
- [ ] Testado em pelo menos um dispositivo físico de gama média (não só emulador/simulador) — emuladores mascaram jank de I/O e de GPU real.
- [ ] Os quatro estados de dado (loading/data/error/unavailable) foram forçados manualmente (rede desligada, erro simulado, resposta vazia) e a UI reagiu corretamente a cada um.
- [ ] Tamanho do bundle/app checado (`flutter build apk --analyze-size` / `--analyze-size` no build iOS) se houve adição de dependência pesada.
- [ ] Nenhuma dívida técnica ficou implícita — o que não foi feito está documentado explicitamente (comentário `// TODO` com contexto, ou registro separado), não escondido.

## Pós-entrega

- [ ] Crash reporting/observability (ex: Sentry, Firebase Crashlytics) confirmado recebendo eventos do build de release, não só do debug.
- [ ] Métricas de performance real de usuário (se disponíveis) monitoradas nos primeiros dias após deploy — jank rate, tempo de cold start.
- [ ] Feedback de revisão de loja (App Store/Play Store), se aplicável, monitorado para sinais de regressão não capturados em teste.
- [ ] Decisões de arquitetura tomadas durante a entrega documentadas em local acessível ao próximo desenvolvedor que tocar o módulo (não só na cabeça de quem construiu).
- [ ] Dependências novas adicionadas ao `pubspec.yaml` registradas com a razão de escolha, se não óbvia (evita re-debate da mesma decisão em 6 meses).
