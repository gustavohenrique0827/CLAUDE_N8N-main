# Exemplos — Backend

Casos abaixo são específicos ao `jarvis-os/backend` real deste projeto (ver
[[../../context/architecture]] e [[../../context/stack]]). Cada um explica o porquê, não só o
resultado.

## 1. Dashboard financeiro: `DataState<T>` honesto vs. número fabricado

**Contexto**: endpoint que expõe `finance_entries` do Axis para o painel financeiro do
`jarvis-os/`.

**Ruim**:
```ts
app.get('/api/dashboard/finance', async (req, res) => {
  try {
    const { data } = await supabase.from('finance_entries').select('*').eq('tenant_id', TENANT_ID);
    res.json({ saldo: data?.[0]?.saldo ?? 0 });
  } catch {
    res.json({ saldo: 0 }); // parece "sem saldo", não "fonte fora do ar"
  }
});
```
Por que é ruim: `0` é indistinguível de "sem dado" e de "falha ao buscar". O dashboard mostraria um
número real onde deveria mostrar erro — viola D8 diretamente.

**Bom**:
```ts
app.get('/api/dashboard/finance', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('finance_entries').select('*').eq('tenant_id', TENANT_ID).limit(20);
    if (error) return res.json({ saldo: { status: 'error', data: null } satisfies DataState<number> });
    res.json({ saldo: { status: 'live', data: computeSaldo(data) } satisfies DataState<number> });
  } catch {
    res.json({ saldo: { status: 'unavailable', data: null } satisfies DataState<number> });
  }
});
```
Por que funciona: cada caminho de falha produz um estado visual distinto e verdadeiro — testável
com smoke test (upstream derrubado de propósito), como já validado no projeto.

## 2. Relay puro vs. lógica de IA vazando para o backend

**Contexto**: rota `/api/chat` que encaminha a mensagem do usuário para o webhook do
`[G-TECH AI OS] JARVIS CORE`.

**Ruim**: o handler detecta palavras-chave e decide localmente qual "modo" (empresarial/pessoal)
enviar, ou reescreve a pergunta "para ajudar o modelo a entender melhor" antes do relay.

Por que é ruim: essa é uma decisão de IA (roteamento de persona, interpretação de intenção) vivendo
fora do N8N — quebra a fronteira Camada 1/Camada 2 (ver [[../../context/architecture]]) de forma
sutil, porque parece "só uma ajudinha".

**Bom**: o handler valida o payload com `zod`, adiciona metadados de transporte (sessionId,
timestamp) e envia exatamente a mensagem do usuário ao webhook — toda decisão de modo/persona é do
Agent no N8N.

## 3. Fronteira de segredo: erro serializado sem filtro

**Contexto**: handler que chama a API do N8N com `N8N_API_KEY` no header.

**Ruim**:
```ts
try {
  await axios.post(url, body, { headers: { Authorization: `Bearer ${N8N_API_KEY}` } });
} catch (err) {
  logger.error({ err }); // axios inclui os headers da request no objeto de erro
  res.status(500).json({ error: err.message, details: err });
}
```
Por que é ruim: `axios` embute a configuração da requisição (incluindo headers) no objeto de erro —
logar ou serializar `err` inteiro vaza `N8N_API_KEY` em log e em resposta HTTP.

**Bom**: capturar apenas `err.message` e um código interno, nunca o objeto de erro completo; e
nunca repassar o erro cru do upstream como corpo de resposta ao frontend.

## 4. Contrato compartilhado como fonte única de verdade

**Contexto**: `packages/shared` define o formato de evento Socket.io entre backend e frontend.

**Ruim**: o backend emite `socket.emit('chat:message', { text, ts })` e o frontend escuta um tipo
`ChatMessage` definido separadamente em `frontend/src/types.ts`, mantido "em paralelo" por
disciplina manual.

**Bom**: ambos importam `ChatMessage` de `packages/shared`; qualquer campo novo é adicionado uma
vez, e o `tsc` de cada workspace pega a dessincronia em tempo de build, não em produção.

## 5. Rate limit proporcional ao risco

**Contexto**: `/api/whatsapp/send` aciona envio real via WAHA para o número do próprio Gustavo.

**Ruim**: mesmo rate limit genérico (100 req/min) aplicado a essa rota e a `/api/dashboard/status`
(rota de leitura, sem efeito colateral).

**Bom**: rota de leitura com rate limit permissivo; rota de envio com rate limit mais restritivo
**e** uma trava estrutural (IF explícito no payload/target) que impede envio para qualquer número
que não seja o autorizado — nunca dependente só de limite de taxa (D10,
[[../../context/decisions]]).

## 6. Validação de fronteira mesmo em rota "interna"

**Contexto**: endpoint que só o próprio frontend chama, nunca exposto publicamente na prática.

**Ruim**: pular `zod` "porque só o nosso frontend chama essa rota, o tipo TS já garante o formato".

**Bom**: validar com `zod` mesmo assim — o tipo TS do frontend não impede um payload malformado
chegar por extensão de navegador, replay de requisição, ou uma versão antiga do frontend em cache
que ainda envia o formato anterior.
