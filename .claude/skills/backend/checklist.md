# Checklist — Backend

## Fase 1 — Antes de escrever a rota/evento

- [ ] O contrato de tipos já existe em `packages/shared` ou precisa ser criado/ajustado primeiro?
- [ ] Identifiquei qual(is) upstream(s) essa rota toca (N8N, Axis, WAHA) e o modo de falha de
      cada um.
- [ ] Confirmei que essa funcionalidade é relay/validação, não uma decisão que deveria viver no
      Agent do N8N.
- [ ] Se a rota serve um módulo do roadmap (não confirmado), parei e confirmei escopo com o
      usuário antes de implementar (ver [[../../context/roadmap]]).

## Fase 2 — Durante a implementação

- [ ] Escrevi o schema `zod` da entrada antes do handler, cobrindo campos opcionais e tipos union.
- [ ] Derivei o tipo TS do schema (`z.infer`) em vez de escrever os dois separadamente.
- [ ] Todo valor exibido no dashboard está mapeado para `DataState<T>` (`live | stale | error |
      unavailable`), com os quatro estados de fato alcançáveis no código.
- [ ] Tratei cada upstream com try/catch específico — erro de N8N não vira o mesmo shape genérico
      de erro de Axis se a UI precisa diferenciar.
- [ ] Nenhuma variável de ambiente/segredo é interpolada em string de log ou de resposta.
- [ ] Chamadas com `axios` capturam apenas `message`/código de erro no log, nunca o objeto de erro
      inteiro (headers da requisição podem estar embutidos nele).
- [ ] Rate limit (`express-rate-limit`) aplicado com limite proporcional ao risco da rota
      (leitura vs. mensageria/ação irreversível).
- [ ] Rota de mensageria tem trava estrutural (IF explícito) contra broadcast não autorizado, não
      apenas confiança no chamador (D10, [[../../context/decisions]]).
- [ ] Logging via `pino`/`pino-http`, nenhum `console.log` novo em código de produção.

## Fase 3 — Antes de considerar pronto

- [ ] Testei o handler com o upstream real disponível (caminho feliz).
- [ ] Testei o handler com o upstream simulado como indisponível/lento e confirmei que o resultado
      é `DataState` de erro, nunca dado fabricado.
- [ ] Rodei grep por segredo (`JARVIS_AUTH_TOKEN`, `N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`,
      `WAHA_API_KEY`) em toda resposta e linha de log que o novo código produz.
- [ ] Confirmei que `packages/shared` reflete exatamente o formato que o handler envia — nenhum
      campo "extra" não tipado.
- [ ] Rodei o build na ordem correta (`packages/shared` → `backend` → `frontend`) e confirmei
      zero erro de tipo.
- [ ] Se a rota expõe uma sessão/cookie, confirmei que é httpOnly, assinado, e sem introduzir
      RBAC/multi-usuário não pedido.

## Fase 4 — Pós-entrega

- [ ] Documentei o endpoint novo no tipo compartilhado com um comentário curto sobre o upstream
      que ele relay.
- [ ] Se a rota introduziu uma decisão técnica relevante (ex: novo padrão de tratamento de erro),
      registrei em `context/decisions.md` quando aplicável.
- [ ] Confirmei que nenhum workflow N8N foi ativado automaticamente como efeito colateral de
      testar essa rota (ver [[../../context/coding-standards]]).
- [ ] Verifiquei que a rota não introduziu acoplamento invisível — o backend continua 100% relay
      em relação a decisões de IA.

## Gatilhos de revisão futura

- [ ] Se o volume de rotas crescer a ponto de um router único ficar difícil de navegar, reavaliar
      separação por domínio (dashboard, chat, mensageria) — decisão que passa por
      [[../software-architect/SKILL]] se envolver mudança estrutural.
- [ ] Se `JARVIS_STREAMING_ENABLED` for cogitado para `true`, validar que o backend suporta o
      modo streaming do Socket.io/SSE de ponta a ponta antes de expor ao frontend.
- [ ] Se um segundo usuário real aparecer, reavaliar o modelo de autenticação por token único.
