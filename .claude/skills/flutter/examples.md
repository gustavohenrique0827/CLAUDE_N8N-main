# Exemplos — Flutter/Dart

Casos comentados, com foco no porquê da decisão, não só no quê. Onde fizer sentido, os exemplos usam o cenário hipotético de um app "JARVIS Mobile" consumindo o backend `jarvis-os` — **importante: este app não existe hoje no projeto CLAUDE_N8N**, é um exercício de aplicação da skill a um cenário plausível, seguindo o mesmo princípio de honestidade de dado que rege `DataState<T>` no frontend web já existente.

---

## 1. Escolha de state management por escopo (não por app inteiro)

**Contexto**: um app com uma tela de configurações simples (3 toggles: notificações, tema escuro, som) e, em paralelo, um estado de sessão de autenticação que precisa estar acessível em toda a árvore de navegação.

**Erro comum**: escolher "um gerenciador de estado para o app todo" como decisão única no dia 1, e depois forçar cada tela — mesmo as triviais — a passar por ele.

**Abordagem correta — granularidade por escopo**:

```dart
// Estado efêmero, local a uma tela: setState é suficiente e correto.
class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});
  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _notificationsEnabled = true;
  bool _darkMode = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ListView(
        children: [
          SwitchListTile(
            title: const Text('Notificações'),
            value: _notificationsEnabled,
            onChanged: (v) => setState(() => _notificationsEnabled = v),
          ),
          SwitchListTile(
            title: const Text('Tema escuro'),
            value: _darkMode,
            onChanged: (v) => setState(() => _darkMode = v),
          ),
        ],
      ),
    );
  }
}
```

```dart
// Estado de app, lido por dezenas de widgets em telas não relacionadas:
// Riverpod Notifier, com seleção granular no consumo.
final authNotifierProvider =
    NotifierProvider<AuthNotifier, AuthState>(AuthNotifier.new);

class AuthNotifier extends Notifier<AuthState> {
  @override
  AuthState build() => const AuthState.unauthenticated();

  Future<void> signIn(String token) async {
    state = const AuthState.loading();
    final result = await ref.read(authRepositoryProvider).signIn(token);
    state = result.fold(
      (failure) => AuthState.error(failure.message),
      (session) => AuthState.authenticated(session),
    );
  }
}

// Um widget que só precisa saber "está autenticado?" não escuta o objeto inteiro:
final isAuthenticated = ref.watch(
  authNotifierProvider.select((s) => s is Authenticated),
);
```

**Por quê**: a tela de configurações não ganha nada em testabilidade ou reuso ao ser promovida para `Bloc`/`Riverpod` — só ganha boilerplate. Já o estado de sessão precisa ser global, sobreviver a navegação, e ser testável isoladamente (login/logout tem regra de negócio real). Aplicar a mesma ferramenta aos dois casos é a raiz da maioria das reclamações de "Riverpod/Bloc é verboso demais" — o problema não é a ferramenta, é usá-la fora do escopo onde ela paga.

---

## 2. Ruim vs. boa — rebuild em lista com contador não relacionado

**Cenário**: uma tela com uma lista de itens e, no topo, um contador de notificações não lidas que atualiza a cada poucos segundos via socket.

### Ruim

```dart
class InboxScreen extends StatelessWidget {
  const InboxScreen({super.key});

  @override
  Widget build(BuildContext context) {
    // Consumer no topo: QUALQUER mudança no AppState (incluindo o contador)
    // reconstrói a ListView inteira e todos os seus itens.
    return Consumer<AppState>(
      builder: (context, state, _) {
        return Scaffold(
          appBar: AppBar(title: Text('Caixa (${state.unreadCount})')),
          body: ListView.builder(
            itemCount: state.messages.length,
            itemBuilder: (context, i) => MessageTile(state.messages[i]),
          ),
        );
      },
    );
  }
}
```

A cada tick do contador de não lidas, todos os `MessageTile` da tela são reconstruídos — mesmo que nenhum deles tenha mudado. Em uma lista de 50 itens com imagens, isso é jank visível a cada atualização de socket.

### Boa

```dart
class InboxScreen extends StatelessWidget {
  const InboxScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        // Só este widget escuta o contador — reconstrução isolada.
        title: Selector<AppState, int>(
          selector: (_, state) => state.unreadCount,
          builder: (_, count, __) => Text('Caixa ($count)'),
        ),
      ),
      body: Selector<AppState, List<Message>>(
        selector: (_, state) => state.messages,
        builder: (_, messages, __) => ListView.builder(
          itemCount: messages.length,
          // const garante que itens não mudados não reconstroem
          // mesmo se o pai reconstruir.
          itemBuilder: (context, i) => MessageTile(key: ValueKey(messages[i].id), messages[i]),
        ),
      ),
    );
  }
}
```

**Por quê**: `Selector` (ou `context.select` no Riverpod/`BlocSelector` no Bloc) declara explicitamente "este widget só se importa com este recorte do estado" — o framework compara o valor selecionado, não o objeto inteiro, e só reconstrói quando ele muda de fato. A `ValueKey` por item permite ao Flutter identificar itens que não mudaram de posição/conteúdo mesmo com widgets reconstruídos ao redor, evitando remontagem cara em listas.

---

## 3. Integração com API respeitando o boundary de segredo — "JARVIS Mobile" (cenário hipotético)

**Contexto**: se a G-TECH decidisse construir um cliente mobile nativo para o JARVIS — chamado aqui de "JARVIS Mobile" apenas como hipótese de trabalho, **não existente hoje** — a regra de segurança já estabelecida no `jarvis-os` (backend como único lugar que guarda segredos) se aplicaria da mesma forma: o app Flutter jamais teria a API key do N8N ou a service key do Supabase Axis embutidas.

### Errado — segredo no cliente

```dart
// NUNCA fazer isso: app Flutter chamando o N8N ou o Supabase diretamente
// com uma chave embutida no bundle.
const n8nApiKey = 'n8n_api_xxxxxxxxxxxxxxxx'; // vaza no APK/IPA descompilado

final response = await dio.post(
  'https://automacao-target-n8n.vr4mar.easypanel.host/webhook/jarvis-core',
  options: Options(headers: {'X-N8N-API-KEY': n8nApiKey}),
  data: {'message': userInput},
);
```

Qualquer chave embutida em um app mobile é recuperável por engenharia reversa trivial (decompilação de APK, inspeção de bundle iOS). Isso é exatamente o vetor que o backend `jarvis-os` existe para eliminar no frontend web — o app mobile herdaria a mesma exposição se replicasse o padrão errado.

### Certo — app fala só com o backend próprio

```dart
// O app Flutter conhece apenas a URL do backend jarvis-os (não sensível)
// e um token de sessão obtido via login — nunca a chave do N8N ou do Supabase.
class JarvisApiClient {
  JarvisApiClient(this._dio, this._sessionStore);
  final Dio _dio;
  final SecureSessionStore _sessionStore; // flutter_secure_storage por trás

  Future<Result<JarvisReply, ApiFailure>> sendMessage(String text) async {
    final token = await _sessionStore.readSessionCookie();
    try {
      final res = await _dio.post(
        '/api/jarvis/message',
        data: {'text': text},
        options: Options(headers: {'Cookie': token}),
      );
      return Result.ok(JarvisReply.fromJson(res.data));
    } on DioException catch (e) {
      return Result.err(ApiFailure.fromDioException(e));
    }
  }
}
```

E, replicando em Dart o mesmo contrato honesto do `DataState<T>` do frontend TypeScript:

```dart
sealed class DataState<T> {
  const DataState();
}
class Live<T> extends DataState<T> { final T value; const Live(this.value); }
class Stale<T> extends DataState<T> { final T value; final DateTime asOf; const Stale(this.value, this.asOf); }
class Unavailable<T> extends DataState<T> { const Unavailable(); }
class ApiError<T> extends DataState<T> { final String message; const ApiError(this.message); }

// Uso na UI: nunca um número fabricado quando a fonte falha.
Widget buildBalance(DataState<double> balance) {
  return switch (balance) {
    Live(:final value) => Text('R\$ ${value.toStringAsFixed(2)}'),
    Stale(:final value, :final asOf) =>
      Text('R\$ ${value.toStringAsFixed(2)} (desde ${asOf.hour}h)', style: staleStyle),
    Unavailable() => const Text('Indisponível', style: mutedStyle),
    ApiError(:final message) => Text('Erro: $message', style: errorStyle),
  };
}
```

**Por quê**: o mesmo princípio estrutural do `jarvis-os` — "todo valor de dashboard vindo de fonte externa é tipado, nunca um número fabricado" — se traduz 1:1 para Dart via `sealed class` e `switch` exaustivo. O compilador Dart obriga a tratar os quatro casos; não há caminho para "esquecer" o estado de erro silenciosamente. E como o app nunca guarda a chave real, mesmo a pior falha de segurança do cliente (dispositivo comprometido, engenharia reversa do bundle) não expõe credencial de infraestrutura — só, no limite, um token de sessão revogável.

---

## 4. Navegação com guard de autenticação (go_router)

**Cenário**: um app com telas públicas (login) e telas protegidas (dashboard), que precisa redirecionar automaticamente com base no estado de sessão — inclusive em deep links.

```dart
final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/login',
    redirect: (context, state) {
      final authState = ref.read(authNotifierProvider);
      final isAuthenticated = authState is Authenticated;
      final isLoggingIn = state.matchedLocation == '/login';

      if (!isAuthenticated && !isLoggingIn) return '/login';
      if (isAuthenticated && isLoggingIn) return '/dashboard';
      return null; // sem redirecionamento
    },
    routes: [
      GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
      GoRoute(path: '/dashboard', builder: (_, __) => const DashboardScreen()),
    ],
  );
});
```

**Por quê**: o `redirect` centralizado em um único lugar evita que cada tela precise reimplementar a checagem "estou autenticado?" no `initState`. Isso também cobre corretamente deep links (ex: notificação push abrindo `/dashboard/task/42` sem sessão ativa) — o guard intercepta antes de a tela protegida sequer montar.

---

## 5. Camada de domínio testável sem `WidgetTester`

**Cenário**: uma regra de negócio real (elegibilidade de um usuário para uma ação) que não deveria depender de Flutter para ser testada.

```dart
// domain/usecases/check_task_eligibility.dart — Dart puro, sem import de flutter/*
class CheckTaskEligibility {
  const CheckTaskEligibility(this._repository);
  final TaskRepository _repository;

  Future<Result<bool, Failure>> call(String taskId, String userId) async {
    final task = await _repository.getTask(taskId);
    return task.fold(
      (failure) => Result.err(failure),
      (t) => Result.ok(t.assignedTo == userId && !t.isCompleted),
    );
  }
}
```

```dart
// test/domain/check_task_eligibility_test.dart
void main() {
  test('retorna true quando task está atribuída e pendente', () async {
    final repo = FakeTaskRepository(task: fakeTask(assignedTo: 'u1', isCompleted: false));
    final useCase = CheckTaskEligibility(repo);

    final result = await useCase.call('t1', 'u1');

    expect(result, isA<Ok<bool, Failure>>());
    expect((result as Ok).value, isTrue);
  });
}
```

**Por quê**: este teste roda em milissegundos, sem `pumpWidget`, sem simular toque de tela, sem inicializar binding do Flutter. Se essa mesma regra estivesse dentro de um `onPressed` de um `ElevatedButton`, o único jeito de testá-la seria via teste de widget — mais lento, mais frágil a mudanças de layout, e testando duas coisas ao mesmo tempo (UI e regra).

---

Ver os fundamentos de cada decisão em [[SKILL]], o checklist de execução em [[checklist]], os anti-padrões evitados aqui em [[anti-patterns]] e os thresholds de performance em [[quality]].
