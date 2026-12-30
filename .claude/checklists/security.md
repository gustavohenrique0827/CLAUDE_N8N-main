# Checklist — Segurança

Use em qualquer mudança que toque credenciais, autenticação, dado de tenant, ou automação de
mensageria. Complementa [[../skills/security/SKILL]] e é a checklist operacional de
`standards/security-standards.md` (fonte da regra definitiva).

## Credenciais

- [ ] Nenhuma API key, token ou segredo aparece hardcoded em nó N8N, código TS, log, comentário ou resposta ao usuário
- [ ] Credencial N8N usada é a correta para o contexto: **"Supabase account 2"** (`LlnyeTaPkOeKrk1N`) para Axis/G-TECH, nunca **"Supabase account"** (`mtsBMHFu2WxeGRXL`, projeto de cliente)
- [ ] Nenhuma credencial nova foi criada quando uma já existente na instância resolveria
- [ ] Evolution API (`5bxDG5dRAdFN2fV4`) não é usada em workflow novo — descontinuada, substituída por WAHA
- [ ] `.env` do `jarvis-os/backend` nunca é commitado, exposto em log ou enviado ao frontend
- [ ] `JARVIS_API_KEY`/`N8N_API_KEY`/`WAHA_API_KEY`/`AXIS_SUPABASE_ANON_KEY` só existem no backend, nunca no bundle do frontend

## Autenticação / Autorização

- [ ] `jarvis-os/` usa exclusivamente o modelo de token único (`JARVIS_AUTH_TOKEN` → cookie httpOnly assinado via `JARVIS_SESSION_SECRET`) — nenhum sistema multi-usuário/RBAC introduzido sem pedido explícito
- [ ] Nenhuma rota do backend responde dado sensível sem validar o cookie de sessão
- [ ] Rate limiting (`express-rate-limit`) está ativo nas rotas expostas publicamente

## Isolamento de tenant

- [ ] Todo nó `supabaseTool` sobre o Axis tem filtro `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4` **hardcoded no nó**, nunca em `$fromAI` ou qualquer valor controlável pelo modelo — ver `context/decisions.md` D4
- [ ] Nenhum dado do projeto `Target-Agrotech-CRM` (cliente) foi lido/escrito por um workflow do G-TECH AI OS
- [ ] Nenhum dado do Axis/Pluppex foi exposto a um workflow de automação de cliente
- [ ] RLS confirmado habilitado nas tabelas do Axis tocadas pela mudança
- [ ] Se um novo especialista/agente lê o Axis, o padrão dos 8 nós `supabaseTool` existentes foi seguido (não um caminho de acesso alternativo)

## Dados sensíveis / privacidade

- [ ] Nenhum dado financeiro real (`finance_entries`) ou de projeto (`dev_sprint_tasks`) foi exposto fora do contexto autorizado — são dados de produção reais, não fixture de teste
- [ ] Dado de cliente (leads, contratos) tratado como confidencial — nunca usado como exemplo em documentação, prompt de teste ou log
- [ ] Nenhuma automação registra em log o conteúdo completo de mensagens do usuário além do necessário para depuração

## Mensageria — risco de ação irreversível

- [ ] Qualquer workflow de WhatsApp/e-mail só envia para o número/conta do próprio Gustavo (`5563981123932` no caso do WAHA), nunca em broadcast, salvo autorização explícita e específica registrada — ver `context/decisions.md` D10
- [ ] Nenhum workflow foi ativado automaticamente ao final da criação/edição sem confirmação do usuário
- [ ] Fluxos com potencial de cobrança ou ação irreversível têm confirmação explícita antes de qualquer execução

## Validação de entrada

- [ ] Toda entrada externa no backend (`body` HTTP, payload de socket, resposta de API externa) passa por `zod` antes de ser tratada como confiável
- [ ] Expressões N8N que recebem dado de `$fromAI` não são usadas para nenhum valor de segurança (filtro de tenant, credencial, URL de destino de mensageria)
- [ ] Webhook do JARVIS CORE valida payload antes de processar

## Auditoria

- [ ] `n8n_audit_instance` (ou equivalente) rodado após mudança estrutural relevante na instância
- [ ] Nenhuma credencial ficou "solta" sem uso claro após a mudança (ex: Evolution API permanece só como legado documentado, não usada)
- [ ] Log de execução (`list_executions`) checado para confirmar que nenhum dado sensível vazou em erro exposto ao usuário final

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Se algum item falhou e não foi corrigido, isso foi comunicado explicitamente ao usuário, não omitido
