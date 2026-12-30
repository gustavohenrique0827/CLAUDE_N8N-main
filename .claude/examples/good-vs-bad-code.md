# Examples — Bom vs. Ruim

## 1. Filtro de tenant em nó Supabase (N8N)

**Ruim**
```
Filter: tenant_id eq {{ $fromAI('tenant_id', 'tenant do usuário atual') }}
```
O modelo decide o valor — pode ser induzido a mudar via prompt injection.

**Bom**
```
Filter: tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4
```
Valor fixo na configuração do nó, nunca dependente de input do modelo (ver
`[[../context/decisions.md]]`, decisão D4).

## 2. Segredo no processo certo (`jarvis-os/`)

**Ruim**: variável `N8N_API_KEY` acessível no bundle do frontend (`import.meta.env.VITE_*`).
**Bom**: `N8N_API_KEY` só existe em `backend/.env`, nunca prefixada com `VITE_`, nunca enviada ao
navegador.

## 3. Validação de fronteira

**Ruim**:
```ts
app.post('/api/webhook', (req, res) => {
  const { chatId, text } = req.body; // sem validação
  sendMessage(chatId, text);
});
```
**Bom**:
```ts
const schema = z.object({ chatId: z.string(), text: z.string().min(1) });
app.post('/api/webhook', (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid payload' });
  sendMessage(parsed.data.chatId, parsed.data.text);
});
```

## 4. `DataState<T>` vs. dado fabricado

**Ruim**: `const activeWorkflows = n8nResponse?.count ?? 0;` — zero silencioso quando a API falha,
indistinguível de "realmente zero".
**Bom**: `const activeWorkflows: DataState<number> = n8nResponse.ok ? { status: 'live', data: n8nResponse.count } : { status: 'error', data: null };`

## 5. Sub-workflow vs. lógica monolítica (N8N)

**Ruim**: um workflow gigante tentando implementar CEO+CTO+CFO em um único Agent com prompt
gigante misturando as três personas.
**Bom**: três workflows separados (`CEO AI`, `CTO AI`, `CFO AI`), cada um chamado como
`toolWorkflow` pelo JARVIS CORE — ver `[[../context/architecture.md]]`.

## 6. Comentário que não deveria existir

**Ruim**: `// incrementa o contador` acima de `count++;` — o código já diz isso.
**Bom**: `// n8n retry até 3x com backoff; acima disso, workflow falha silenciosamente — ver D-xx`
acima de um limite de retry específico — explica o porquê não óbvio.
