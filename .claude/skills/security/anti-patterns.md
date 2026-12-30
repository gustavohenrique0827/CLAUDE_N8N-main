# Anti-Patterns — Security

## 1. Filtro de isolamento controlável pelo modelo

**Sintoma**: um nó `supabaseTool` ou expressão de workflow usa `$fromAI('tenant_id')` (ou
equivalente) para decidir qual dado buscar.
**Problema**: um prompt injection ou uma instrução ambígua do usuário pode mudar o valor — o
limite de isolamento passa a depender do juízo do modelo, não de uma regra fixa.
**Correção**: hardcode do valor no nó (`tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`), nunca
vindo de input do modelo — D4 em [[../../context/decisions]].

## 2. Segredo em texto plano fora do sistema de credenciais

**Sintoma**: API key colada direto em um campo de nó N8N, ou `console.log(process.env)` esquecido
no backend.
**Problema**: qualquer export de workflow, log ou captura de tela expõe o segredo permanentemente
— rotacionar depois não desfaz o vazamento já ocorrido.
**Correção**: sistema de credenciais nativo do N8N para nós; `.env` + `pino` com redaction para o
backend, nunca log de objeto inteiro sem filtro de campo.

## 3. Autenticação confiada só ao frontend

**Sintoma**: rota do backend responde dado sensível sem revalidar sessão, confiando que "a UI já
verificou".
**Problema**: qualquer chamada direta à API (curl, script, DevTools) ignora completamente a
camada de UI.
**Correção**: middleware de verificação de cookie/sessão em toda rota sensível, independente do
que o frontend faz.

## 4. Credencial errada reaproveitada por conveniência

**Sintoma**: um nó novo usa a credencial Supabase "que já estava selecionada" sem confirmar qual
projeto ela aponta.
**Problema**: risco real de escrever/ler dado de cliente (Target-Agrotech-CRM) misturado com dado
interno G-TECH (Axis) — falha de isolamento entre contextos de negócio distintos.
**Correção**: confirmar explicitamente "Supabase account 2" (`LlnyeTaPkOeKrk1N`, Axis) vs.
"Supabase account" (`mtsBMHFu2WxeGRXL`, cliente) antes de qualquer escrita.

## 5. Broadcast de mensageria sem trava

**Sintoma**: workflow WAHA/e-mail itera sobre uma lista de contatos e envia para todos.
**Problema**: ação irreversível de alto risco de reputação, disparável por um bug de lógica ou por
uma instrução ambígua do usuário interpretada de forma ampla demais.
**Correção**: destino fixo no número do próprio Gustavo por padrão; qualquer expansão exige
autorização explícita e específica registrada (D10).

## 6. Ativação automática de workflow em produção

**Sintoma**: um workflow novo é ativado (`activate_workflow`) como último passo automático de uma
criação/edição, sem pedir confirmação.
**Problema**: um workflow com AI Agent, mensageria ou escrita de dado passa a rodar em produção
sem revisão humana do comportamento real.
**Correção**: todo workflow do G-TECH AI OS nasce inativo; ativação é sempre decisão explícita do
usuário.

## 7. Ausência de rate limiting em rota pública

**Sintoma**: endpoint HTTP novo do backend não tem `express-rate-limit` (ou equivalente)
configurado.
**Problema**: abre caminho para abuso de força bruta contra autenticação ou esgotamento de
recurso (custo de chamada ao OpenAI/N8N por trás da rota).
**Correção**: rate limiting como padrão em toda rota exposta publicamente, não uma adição
posterior "se der problema".

## 8. Log estruturado registrando corpo bruto de requisição

**Sintoma**: handler de erro loga `req.body`/`req.headers` inteiro via `pino` para "facilitar
debug depois".
**Problema**: qualquer segredo ou dado sensível que passe pela requisição (token, cookie, dado de
cliente) fica persistido em texto plano no log.
**Correção**: logar apenas campos necessários (rota, código, `requestId`); nunca corpo/headers
completos de requisição autenticada.

## 9. Mensagem de erro vazando detalhe interno

**Sintoma**: erro retornado ao usuário final inclui nome de tabela, `tenant_id`, stack trace ou
detalhe de infraestrutura.
**Problema**: informação que ajuda um atacante a mapear a estrutura interna do sistema para o
próximo passo do ataque.
**Correção**: erro genérico para o usuário final; detalhe completo só no log interno.

## 10. "Consertar depois" em achado de auditoria

**Sintoma**: `n8n_audit_instance` aponta um problema (credencial não usada, permissão ampla
demais) e a resposta é anotar para depois sem tratar nem comunicar.
**Problema**: achado de auditoria não tratado é uma vulnerabilidade conhecida e ignorada — pior
que uma desconhecida, porque já havia oportunidade de corrigir.
**Correção**: todo achado é tratado ou explicitamente aceito com justificativa registrada, nunca
silenciosamente adiado.

## 11. Múltiplos papéis de autorização adicionados sem necessidade

**Sintoma**: introduzir RBAC/múltiplos usuários no `jarvis-os/` antes de existir um segundo
usuário real.
**Problema**: complexidade de autorização sem caso de uso real para validá-la — superfície de bug
maior sem benefício presente.
**Correção**: manter o modelo de token único enquanto o caso de uso for single-user; tratar
multi-usuário como reescrita explícita quando o segundo usuário existir de fato.

## 12. Validação de schema pulada "porque o payload é interno"

**Sintoma**: dado que trafega entre N8N e backend não passa por `zod` porque "os dois lados são
nossos".
**Problema**: qualquer mudança futura em um dos dois lados (ou um workflow comprometido) quebra a
suposição de confiança sem aviso.
**Correção**: toda fronteira de rede valida entrada, mesmo entre componentes do mesmo projeto.
