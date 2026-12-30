# Exemplos comentados — CRM

Cada caso explica o porquê da decisão, não apenas o desenho final. Casos 1-2 e 4-5 usam
comparação lado a lado (ruim vs. boa).

## 1. Captura de lead de formulário — webhook direto vs. fila de qualificação

**Contexto**: cliente com site institucional captando leads via formulário de contato,
integrando com o Supabase do cliente.

**Ruim**: Webhook do formulário → nó Postgres insere direto em `leads` com estágio
`qualificado` → notificação para o vendedor. Todo lead que preenche o formulário — inclusive
spam, concorrente pesquisando preço, pergunta de suporte mal direcionada — chega na caixa do
vendedor como se fosse oportunidade real. Em 2 semanas o vendedor para de abrir a notificação
porque 70% é ruído.

**Boa**: Webhook do formulário → nó Code valida campos obrigatórios (nome, telefone, motivo de
contato) → IF filtra padrões óbvios de spam (campo honeypot vazio, domínio de e-mail descartável)
→ insere em `leads` com estágio `novo` (não `qualificado`) → sub-workflow de scoring calcula nota
com base em orçamento informado e urgência → só acima do threshold dispara notificação WAHA para
o vendedor; abaixo do threshold entra em fluxo de nutrição por e-mail.

**Porquê**: a diferença entre as duas versões é a diferença entre "captura" e "qualificação" —
tratá-las como a mesma etapa é o erro mais comum em automação de CRM. Ver [[anti-patterns]],
"Captura e qualificação como uma etapa só".

## 2. Mudança de estágio automática vs. mudança de estágio proposta

**Contexto**: funil B2B com estágio `proposta_enviada` → `negociação` → `fechado`.

**Ruim**: um agente de IA lê o histórico de mensagens do WhatsApp com o lead e, ao detectar
palavras como "vou assinar" ou "fechado", move automaticamente o lead para o estágio `fechado` e
dispara webhook de faturamento.

**Boa**: o mesmo agente de IA detecta o sinal, mas em vez de mover o estágio, cria uma tarefa de
confirmação para o vendedor responsável (`tasks` no Axis, ou tabela equivalente do cliente) com o
trecho da conversa como evidência; a mudança de estágio para `fechado` só acontece quando o
vendedor confirma manualmente ou quando chega o evento objetivo (contrato assinado via webhook da
plataforma de assinatura).

**Porquê**: "fechado" dispara ação financeira (faturamento, comissão, reconhecimento de receita).
Decisão de negócio irreversível ou de alto custo de erro nunca deve ser automática só porque um
modelo de linguagem "achou" que entendeu a intenção do cliente. Ver padrão obrigatório SOLID/
responsabilidade única em [[SKILL]] — o agente de IA tem responsabilidade de **sinalizar**, não de
**decidir**.

## 3. Scoring de lead para o CRM interno da G-TECH (Axis)

**Contexto**: workflow `CRM & Customer Intelligence` (`5MlfthZSTpkhLii0`) precisa de um critério
de scoring para leads que chegam em `leads` no Axis.

**Desenho**: como a G-TECH vende automação/IA sob medida, ticket alto e ciclo consultivo, o
scoring não pode ser um modelo genérico de "lead quente por engajamento em e-mail" (padrão de
SaaS self-service). Critérios usados: (1) porte da empresa informado no primeiro contato — peso
alto, ciclo consultivo depende de orçamento real; (2) canal de origem — indicação pesa mais que
formulário frio, porque taxa histórica de fechamento por indicação é maior; (3) urgência declarada
— "preciso rodando em 30 dias" pesa mais que "pesquisando opções". Cada critério e peso foi
validado contra `finance_entries` (dado real de fechamento, não hipótese) antes de ser codificado.

**Porquê**: scoring que não é calibrado com dado de fechamento real do próprio negócio é
decoração — parece rigoroso mas não prediz nada. Ver [[quality]], critério de "scoring calibrado
com resultado real".

## 4. Roteamento de lead — round robin ingênuo vs. roteamento por especialidade

**Contexto**: cliente com 3 vendedores atendendo verticais diferentes (varejo, indústria,
serviços).

**Ruim**: roteamento round robin puro — o próximo lead sempre vai para o próximo vendedor da
fila, independente do vertical do lead. Vendedor especialista em indústria recebe lead de varejo,
demora para responder porque não domina o assunto, taxa de conversão cai.

**Boa**: nó IF/Switch antes da notificação lê o campo `segmento` do lead (capturado no formulário
ou inferido por um agente de IA a partir da descrição) e roteia para o vendedor daquele segmento;
round robin só entra como critério de desempate dentro do mesmo segmento.

**Porquê**: roteamento sem contexto de especialidade otimiza para "distribuir igual" em vez de
"converter mais" — métrica errada guiando a automação. Ver [[best-practices]], "Roteie por
capacidade de resolver, não por ordem de fila".

## 5. Nutrição de lead frio — mensagem genérica em massa vs. nutrição segmentada

**Contexto**: leads que ficaram no estágio `novo` por mais de 15 dias sem avançar.

**Ruim**: um Schedule Trigger dispara diariamente, busca todos os leads frios e envia a mesma
mensagem de WhatsApp via WAHA para todos, em lote, sem checar se o número já recebeu contato
recente por outro canal.

**Boa**: o Schedule Trigger busca leads frios segmentados por motivo de estagnação (sem resposta
vs. resposta de "não é o momento"), aplica mensagem diferente por segmento, checa a tabela de
interações antes de enviar para não duplicar contato do mesmo dia, e respeita explicitamente a
regra de não-broadcast do projeto — cada envio é logado com destino único, nunca lista.

**Porquê**: nutrição em massa sem segmentação queima a base (lead se sente tratado como número) e,
neste projeto especificamente, contraria a política permanente de não broadcast sem autorização
(ver `feedback-no-broadcast-without-authorization` em [[../../context/decisions.md]]).

## 6. CRM de cliente vs. CRM interno — erro de mistura de contexto

**Contexto**: durante uma sessão de trabalho, pediram "adicionar um campo de score ao lead" sem
especificar de qual base.

**O que a skill exige**: antes de tocar qualquer tabela, confirmar explicitamamente: é o `leads`
do Axis (G-TECH) ou o schema do `Target-Agrotech-CRM` (cliente)? A credencial N8N usada
(`Supabase account 2` para Axis vs. `Supabase account` para o outro projeto) já é um sinal, mas a
confirmação deve ser explícita com o usuário antes de qualquer escrita, seguindo D3 em
[[../../context/decisions.md]].

**Porquê**: essa é a categoria de erro mais cara nesta skill — não é um bug de automação, é
vazamento de dado entre tenant interno e cliente. Ver [[anti-patterns]], "Assumir o contexto em
vez de confirmar".
