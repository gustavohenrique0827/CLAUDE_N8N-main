# Anti-padrões — Backend

## 1. Lógica de IA vazando para o backend

**Sintoma**: o handler decide algo semântico — qual persona usar, como reformular a pergunta,
se uma resposta "parece boa o suficiente" — antes de repassar ao N8N.

**Problema**: quebra a fronteira mais importante do projeto (inteligência no N8N, interface no
`jarvis-os/`) de forma sutil, porque o código parece pequeno e inofensivo. O comportamento do
sistema passa a depender de lógica espalhada em dois lugares.

**Correção**: qualquer decisão semântica migra para o Agent no N8N; o backend só valida, roteia e
retransmite. Ver [[../../context/architecture]], Camada 2.

## 2. Segredo vazando via erro serializado

**Sintoma**: `logger.error({ err })` ou `res.json({ error: err })` sobre um erro produzido por
`axios`, que embute a configuração da requisição (headers, incluindo `Authorization`) no objeto.

**Problema**: um erro "só de log" se torna o vetor real de vazamento de `N8N_API_KEY`,
`WAHA_API_KEY` ou cookie de sessão.

**Correção**: extrair apenas `message`/código antes de logar ou responder; nunca serializar o
objeto de erro inteiro de um cliente HTTP.

## 3. Valor de dashboard sem `DataState<T>`

**Sintoma**: endpoint retorna o valor "cru" (`{ saldo: 1234 }`) e trata falha de upstream com um
valor default (`0`, `[]`, `null` sem contexto).

**Problema**: viola D8 diretamente — o frontend não tem como distinguir "saldo real é zero" de
"a fonte falhou". É a mesma classe de erro que o `DataState<T>` inteiro existe para prevenir.

**Correção**: todo valor de fonte externa passa por `DataState<T>`, com os 4 estados
implementados e testados via smoke test de upstream indisponível.

## 4. Validação pulada em rota "interna"

**Sintoma**: "esse endpoint só o nosso frontend chama, não precisa de `zod`".

**Problema**: o tipo TS do frontend não é uma garantia em runtime — cache de build antigo,
extensão de navegador, ou requisição manual podem enviar payload fora do formato esperado.

**Correção**: `zod` valida 100% da entrada externa, sem exceção para "chamador confiável".

## 5. Tipo duplicado entre `backend` e `packages/shared`

**Sintoma**: o mesmo formato de mensagem/evento definido duas vezes, uma em cada workspace,
mantido sincronizado "na mão".

**Problema**: divergência silenciosa é questão de tempo — um campo adicionado em um lado e
esquecido no outro quebra em produção sem erro de compilação.

**Correção**: `packages/shared` é a fonte única; `backend` e `frontend` sempre importam de lá.

## 6. `console.log` em código de produção

**Sintoma**: `console.log(payload)` deixado durante debug, não removido antes do merge.

**Problema**: sem estrutura (nível, contexto, correlação), difícil de filtrar em produção, e risco
concreto de logar dado sensível sem o mesmo cuidado de redaction que `pino` permite configurar.

**Correção**: `pino`/`pino-http` para todo log de produção, com nível apropriado
(`info`/`warn`/`error`) e nunca payload sensível completo.

## 7. Rota de mensageria sem trava estrutural

**Sintoma**: envio via WAHA depende apenas de "o Agent não vai mandar para outro número" (confiança
no prompt) em vez de uma verificação explícita no handler.

**Problema**: LLMs alucinam e podem produzir um payload com destino inesperado sob certas
formulações — confiar só em instrução de prompt para uma ação irreversível é uma aposta, não uma
garantia (D10, [[../../context/decisions]]).

**Correção**: IF explícito no handler comparando o destino contra uma lista/variável fixa antes de
qualquer chamada real à WAHA.

## 8. Acoplamento de build ignorado

**Sintoma**: editar um tipo em `packages/shared` e rodar só `npm run dev:backend`, sem rebuildar
`shared` primeiro nem checar o `frontend`.

**Problema**: o backend roda com tipo desatualizado silenciosamente (TS não recompilado), ou o
frontend quebra em runtime por consumir um tipo que já mudou.

**Correção**: sempre respeitar a ordem de build documentada (`packages/shared` → `backend` →
`frontend`) antes de considerar uma mudança de contrato pronta.

## 9. Rate limit genérico sem considerar o custo da ação

**Sintoma**: mesmo limite de requisições por minuto aplicado a uma rota de leitura e a uma rota
que aciona WhatsApp real.

**Problema**: uma rota de efeito colateral real (mensageria, escrita) merece limite mais
conservador — o custo de um abuso ali é maior que em uma rota de leitura.

**Correção**: dimensionar rate limit por classe de rota, não um valor único copiado para tudo.

## 10. Middleware genérico para um caso de uso único

**Sintoma**: criar uma camada de middleware configurável e reutilizável para um comportamento que
hoje só uma rota usa.

**Problema**: abstração antecipada para um caso hipotético de reuso — mais indireção sem benefício
real hoje, e mais difícil de entender para o próximo handler que só precisava de uma checagem
simples.

**Correção**: implementar direto no handler; extrair para middleware compartilhado apenas quando
uma segunda rota real precisar do mesmo comportamento.
