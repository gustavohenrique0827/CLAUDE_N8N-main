# Checklist — Backend

Use em qualquer mudança em `jarvis-os/backend` (Express/Socket.io/TypeScript). Complementa
[[../skills/backend/SKILL]]; a regra definitiva de cada item vive em `standards/` (ver
`api-design-standards.md`, `security-standards.md`, `testing-standards.md`).

## Papel do backend — relay, não inteligência

- [ ] Nenhuma lógica de IA (prompt, decisão, chamada a modelo) foi implementada no backend — toda inteligência vive no N8N
- [ ] A rota de chat é relay puro para o webhook do `[G-TECH AI OS] JARVIS CORE`, sem transformar o conteúdo da resposta do agente
- [ ] Nenhum dado de negócio (Axis) é lido diretamente pelo backend fora do que já é exposto via N8N, salvo decisão explícita documentada

## Segredos e configuração

- [ ] `JARVIS_AUTH_TOKEN`, `JARVIS_SESSION_SECRET`, `N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`, `WAHA_API_KEY` só existem em `.env`, nunca hardcoded
- [ ] Nenhum segredo é retornado em resposta HTTP, evento Socket.io ou log `pino`
- [ ] `.env.example` continua sendo a lista definitiva — nenhuma variável nova foi usada sem documentar lá
- [ ] `JARVIS_STREAMING_ENABLED` permanece `false` a menos que streaming tenha sido validado explicitamente

## Autenticação e autorização

- [ ] Modelo de token único (`JARVIS_AUTH_TOKEN` → cookie httpOnly assinado via HMAC) não foi substituído por sistema multi-usuário sem pedido explícito
- [ ] Toda rota que responde dado sensível valida o cookie de sessão antes de processar
- [ ] `express-rate-limit` está configurado em toda rota exposta publicamente
- [ ] `cookie-parser`/`cors` configurados para aceitar apenas a origem esperada em produção (proxy nginx, mesma origem)

## Validação de entrada

- [ ] Todo `body` de requisição HTTP passa por `zod` antes de ser tratado como confiável
- [ ] Todo payload recebido via Socket.io é validado antes de processar
- [ ] Resposta de API externa (N8N webhook, Axis, WAHA) é validada/tratada como não confiável antes de repassar ao frontend
- [ ] Erros de validação retornam mensagem clara sem vazar detalhe interno de implementação

## `DataState<T>` no backend

- [ ] Toda rota/evento que alimenta um valor de dashboard retorna `DataState<T>` (`live | stale | error | unavailable`), nunca um valor "cru"
- [ ] Falha de upstream (N8N, Axis, WAHA inacessível) produz `error`, nunca um valor fabricado ou `0` silencioso
- [ ] Fonte não configurada produz `unavailable`, distinto de `error`

## Logging e observabilidade

- [ ] Logging usa `pino`/`pino-http` estruturado — nenhum `console.log` novo em código de produção
- [ ] Nível de log é adequado (não loga corpo completo de mensagem do usuário além do necessário para depuração)
- [ ] Erros não tratados são capturados e logados antes de responder ao cliente com mensagem genérica

## Socket.io

- [ ] Eventos seguem o contrato definido em `packages/shared`, não um formato ad-hoc por rota
- [ ] Nenhum evento é emitido redundantemente por tick/loop
- [ ] Desconexão/reconexão de socket é tratada sem vazar estado de sessão de um cliente para outro

## TypeScript e build

- [ ] `strict` mode habilitado, nenhum `any` novo para contornar erro de tipo
- [ ] Build respeita a ordem `packages/shared` → `backend` (tipos de `shared` usados corretamente)
- [ ] `tsc`/build local roda limpo antes de considerar a mudança pronta

## Integração com N8N / Axis / WAHA

- [ ] URL e chave de API do N8N vêm de variável de ambiente, nunca hardcoded no código
- [ ] Chamada ao Axis (se houver) não introduz um caminho de acesso paralelo aos 8 nós `supabaseTool` já existentes sem justificativa
- [ ] Timeout de chamada externa é razoável — nem gera `error` falso-positivo por timeout curto, nem trava a request por timeout longo demais

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Rodei o backend localmente e testei o caminho de erro (upstream desligado), não só o caminho feliz
- [ ] Nenhuma mudança aqui contradiz `context/decisions.md` sem justificativa registrada
