# Standard — Segurança

Fonte única da verdade para regras de segurança deste projeto. `checklists/security.md` é a
lista de verificação operacional derivada destas regras — quando os dois divergirem, este arquivo
vence.

## Segredos e credenciais

- Nenhum segredo (API key, token, senha) aparece hardcoded em nó N8N, código TypeScript, log,
  comentário, resposta ao usuário ou documentação — incluindo exemplos, que usam placeholder
  claramente marcado (ex: `SUA_API_KEY_AQUI`).
- N8N: credenciais sempre via sistema nativo do N8N, nunca em campo de texto de nó.
- `jarvis-os/`: segredos existem exclusivamente em `backend/.env` — nunca chegam ao frontend,
  nunca em variável `VITE_*`, nunca logados via `pino`.
- Credencial correta para o contexto é regra de segurança, não só de correção funcional:
  **"Supabase account 2"** (`LlnyeTaPkOeKrk1N`) é a única autorizada para dado Axis/G-TECH;
  **"Supabase account"** (`mtsBMHFu2WxeGRXL`) é de cliente e nunca é usada para dado interno.
- Evolution API (`5bxDG5dRAdFN2fV4`) está descontinuada — nunca referenciada em workflow novo,
  mesmo que a credencial permaneça na instância.

## Isolamento de tenant (regra de mais alto risco do projeto)

- Todo acesso ao Axis/Pluppex a partir de um nó `supabaseTool` tem o filtro
  `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4` hardcoded no nó — nunca `$fromAI` ou
  qualquer valor que o modelo de IA possa influenciar (D4). Um limite de segurança não pode
  depender de o modelo "decidir" respeitá-lo.
- Dado de cliente (ex: Target-Agrotech-CRM) e dado interno da G-TECH (Axis) nunca se misturam em
  um mesmo workflow, prompt de agente, ou resposta.
- RLS confirmado habilitado em qualquer tabela do Axis tocada por mudança nova.

## Autenticação e autorização (`jarvis-os/`)

- Modelo único: `JARVIS_AUTH_TOKEN` → cookie de sessão httpOnly assinado via HMAC
  (`JARVIS_SESSION_SECRET`). Nenhum sistema multi-usuário/RBAC é introduzido sem pedido explícito
  — o projeto tem um único usuário real (Gustavo).
- Toda rota que responde dado sensível valida a sessão antes de processar.
- `express-rate-limit` ativo em toda rota exposta publicamente.

## Validação de entrada

- Toda entrada externa (body HTTP, payload de socket, resposta de API externa) passa por `zod`
  antes de ser tratada como confiável — tipagem TypeScript sozinha não é suficiente para dado que
  cruza uma fronteira de rede.
- Expressões N8N que recebem valor de `$fromAI` nunca são usadas para um valor de segurança
  (filtro de tenant, credencial, URL de destino de mensageria).
- Webhook do JARVIS CORE valida payload antes de processar.

## Ação irreversível — mensageria e cobrança

- Qualquer automação de WhatsApp/e-mail envia exclusivamente para o número/conta do próprio
  Gustavo (`5563981123932` no caso do WAHA) — nunca broadcast, salvo autorização explícita e
  específica registrada em `context/decisions.md` (D10).
- Nenhum workflow é ativado automaticamente ao final de uma criação/edição — ativação é sempre
  confirmação explícita do usuário.
- Fluxo com potencial de cobrança ou ação irreversível exige confirmação explícita antes de
  qualquer execução real, mesmo em teste.

## Dados sensíveis e privacidade

- Dado financeiro real (`finance_entries`) e de projeto (`dev_sprint_tasks`) são dados de produção
  reais — nunca usados como fixture de teste, exemplo de documentação ou log de depuração.
- Dado de cliente (leads, contratos, propostas) é tratado como confidencial em qualquer contexto,
  incluindo prompt de teste.
- Log de automação nunca registra o conteúdo completo de mensagem do usuário além do necessário
  para depuração.

## Auditoria

- `n8n_audit_instance` (ou equivalente) roda após qualquer mudança estrutural relevante na
  instância.
- Nenhuma credencial fica "solta" sem uso claro documentado — legado (Evolution API) permanece
  apenas como referência documentada, nunca em uso ativo.
- `list_executions` é checado após mudança relevante para confirmar que nenhum dado sensível
  vazou em erro exposto ao usuário final.

## Hierarquia de decisão em conflito de segurança

Quando duas skills/regras conflitam, segurança vence conveniência: `security` > `performance` >
`ui-design` em caso de empate real (regra herdada de `CLAUDE.md` da biblioteca). Nenhuma exceção
a este arquivo é aplicada silenciosamente — qualquer desvio é comunicado explicitamente ao
usuário, nunca omitido.
