# Best Practices — Backend

## 1. Derivar o tipo TS do schema `zod`, nunca escrever os dois

**Porquê funciona**: `z.infer<typeof schema>` garante que validação em runtime e tipo em
compile-time nunca divergem — um campo adicionado ao schema aparece automaticamente no tipo.

**Quando flexibilizar**: quando o tipo precisa ser mais amplo que o schema de uma rota específica
(ex: um tipo de domínio compartilhado que várias rotas usam parcialmente) — nesse caso o schema
usa `.pick()`/`.extend()` sobre um schema base, mantendo a mesma fonte única.

## 2. Tratar `DataState<T>` como contrato, não como convenção

**Porquê funciona**: é a regra estrutural mais importante do `jarvis-os/` (D8,
[[../../context/decisions]]) — implementá-la como tipo genérico reutilizável em
`packages/shared`, em vez de reconstruir os 4 estados manualmente em cada endpoint, evita
inconsistência e esquecimento de um dos estados.

**Quando flexibilizar**: para dado puramente interno/determinístico que nunca vem de upstream
externo, `DataState<T>` é indireção desnecessária — aplicar apenas ao dado que de fato pode falhar
ao buscar.

## 3. Capturar erro de upstream por classe, não genericamente

**Porquê funciona**: N8N fora do ar, Axis com RLS bloqueando, e WAHA com sessão desconectada são
falhas de naturezas diferentes — tratar todas com o mesmo `catch (err) { res.status(500) }` perde
informação que o frontend poderia usar para orientar o usuário de forma específica.

**Quando flexibilizar**: para uma rota interna simples com um único upstream, um catch genérico
bem logado é suficiente — não vale a complexidade de diferenciar classes de erro sem necessidade
real.

## 4. Nunca logar o objeto de erro de `axios` inteiro

**Porquê funciona**: a config da requisição (incluindo headers de autenticação) fica embutida no
objeto de erro do `axios` — extrair só `message`/`status`/código antes de logar elimina uma classe
inteira de vazamento acidental de segredo.

**Quando flexibilizar**: nunca, dentro deste projeto — é uma prática de segurança, não de estilo.

## 5. Validar com `zod` mesmo em rota "só o próprio frontend chama"

**Porquê funciona**: tipo TS é uma garantia de compile-time, não de runtime; cache de build antigo,
extensão de navegador ou requisição manual podem produzir payload fora do formato esperado — `zod`
é a única defesa real na fronteira.

**Quando flexibilizar**: nunca pular para rota que recebe entrada externa (qualquer requisição
HTTP/evento de socket é, por definição, externa ao processo do backend).

## 6. Manter o backend sem estado de decisão de IA

**Porquê funciona**: preserva a fronteira mais fundamental do projeto — qualquer debug de "por que
o JARVIS respondeu isso" fica confinado ao N8N, sem precisar investigar dois lugares.

**Quando flexibilizar**: nunca, dentro do escopo atual — qualquer proposta de mover decisão para o
backend é mudança estrutural que exige confirmação explícita do usuário (ver
[[../software-architect/SKILL]]).

## 7. Rate limit dimensionado por classe de rota

**Porquê funciona**: uma rota de leitura e uma rota de envio de WhatsApp têm perfis de risco
diferentes — limite único subestima o risco da segunda ou superdimensiona a primeira.

**Quando flexibilizar**: para uma API interna de baixíssimo tráfego (este projeto tem um usuário),
o valor exato do limite importa menos que a existência de *algum* limite em rotas de efeito
colateral real.

## 8. Log estruturado com nível correto, nunca payload sensível completo

**Porquê funciona**: `pino` permite filtrar por nível e redigir campos — `console.log` não. Um log
estruturado também é a primeira fonte de diagnóstico quando algo falha em produção sem acesso a
debugger.

**Quando flexibilizar**: em desenvolvimento local, um log mais verboso é aceitável desde que não
seja o mesmo caminho de código usado em produção.

## 9. Trava estrutural para ação irreversível, nunca só instrução de prompt

**Porquê funciona**: replica o mesmo princípio do filtro `tenant_id` hardcoded no Axis (D4) — um
limite de segurança/negócio crítico não pode depender do juízo do modelo de IA, precisa ser
código verificável.

**Quando flexibilizar**: nunca, para broadcast de mensageria (D10) ou qualquer ação financeira —
essas travas são não negociáveis neste projeto.

## 10. Respeitar a ordem de build do monorepo antes de testar uma mudança de contrato

**Porquê funciona**: `backend`/`frontend` consomem os tipos gerados de `packages/shared` — testar
sem rebuildar na ordem correta produz falsos positivos (parece funcionar com tipo antigo em
memória) ou falsos negativos (erro de tipo que já foi corrigido).

**Quando flexibilizar**: para mudança confinada a um único workspace sem tocar `packages/shared`,
rebuildar só aquele workspace é suficiente.

## 11. Dimensionar para um usuário único, não para uma equipe hipotética

**Porquê funciona**: este backend serve exatamente um cliente real (`jarvis-os/frontend`, um
usuário). RBAC, multi-tenant de sessão ou fila de mensagens são complexidade sem gatilho real hoje.

**Quando flexibilizar**: se um segundo usuário real for confirmado, reavaliar — não antecipar sem
sinal concreto (ver [[../../context/project]]).
