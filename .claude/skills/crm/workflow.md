# Fluxo de trabalho ponta a ponta — CRM

Passo a passo detalhado, do entendimento do negócio do cliente até a automação validada. Cada
passo referencia o arquivo de apoio correspondente.

## Passo 1 — Declarar o contexto

Antes de qualquer outra ação, responda e registre: este trabalho é sobre o CRM interno da G-TECH
(Axis, `tenant_id 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`) ou sobre um CRM de cliente? Se for
cliente, identifique o projeto Supabase e a credencial N8N corretos. Consulte
[[../../context/architecture.md]] e [[../../context/business.md]] para confirmar. Nunca prossiga
com ambiguidade não resolvida — pergunte ao usuário se não estiver claro.

## Passo 2 — Levantar o processo de vendas real

Entreviste (ou leia contexto fornecido sobre) quem realmente vende: como um lead chega hoje, quem
o toca primeiro, quanto tempo leva até resposta, onde os negócios mais travam, qual o motivo mais
comum de perda. Não aceite a primeira descrição como completa — pergunte por exceções ("e quando o
cliente pede desconto direto?", "e quando o lead vem de indicação?").

Saída deste passo: um resumo textual do processo real, não ainda um funil formal.

## Passo 3 — Mapear estágios do funil

Traduza o processo real em estágios com critério objetivo de entrada e saída (ver
[[checklist]], Fase 2). Valide a lista com o time comercial antes de seguir — um funil desenhado
sem validação de quem vai usá-lo no dia a dia tende a ser abandonado em semanas.

Regra fixa: no máximo um estágio "coringa"; nunca dois ou mais buracos genéricos no funil (ver
[[anti-patterns]], item 3).

## Passo 4 — Definir o modelo de scoring

Liste critérios com peso, calibre contra histórico real quando disponível
(`finance_entries` no caso interno, equivalente no cliente). Defina o threshold de qualificação —
a nota mínima que promove um lead de `novo` para prioridade ativa. Documente a fórmula em um único
lugar (nunca espalhada).

## Passo 5 — Definir SLA e mecanismo de alerta

Para cada estágio com expectativa de resposta, defina o SLA em horas/dias e o canal de alerta
quando ele estourar. Neste projeto, o canal padrão validado é WhatsApp via WAHA (ver
`Autonomous Daily Briefing` em [[../../context/architecture.md]] como referência de integração já
funcional).

## Passo 6 — Desenhar o fluxo N8N antes de abrir o editor

Esboce, em texto ou diagrama, a sequência: captura → validação de campo → scoring →
roteamento → notificação → registro de estágio → (opcional) nutrição para os não qualificados.
Identifique onde entra decisão humana obrigatória (nunca decisão de fechamento automática, ver
[[anti-patterns]], item 5).

Se o fluxo envolver agente de IA, aplique o padrão obrigatório do projeto: sub-workflow por
agente (`Execute Workflow Trigger → AI Agent → Set Return`), nunca Agent chamando Agent
diretamente — ver [[../../context/architecture.md]] para o porquê estrutural.

## Passo 7 — Consultar as skills globais `n8n-*` antes de qualquer operação MCP

Consulte, na ordem que fizer sentido para o fluxo: `n8n-mcp-tools-expert` (sempre, antes de
qualquer chamada MCP), `n8n-workflow-patterns` (padrão de captura/webhook), `n8n-node-configuration`
(campos obrigatórios por nó), `n8n-expression-syntax` (mapeamento de dado entre nós),
`n8n-agents` (se houver IA), `n8n-error-handling` (sempre, para o caminho de erro).

## Passo 8 — Verificar fluxos existentes antes de criar

Use `list_workflows` para checar se já existe automação equivalente antes de criar uma nova —
evita duplicata e conflito, conforme exigido pelo `CLAUDE.md` raiz do projeto.

## Passo 9 — Implementar via MCP

Crie ou atualize o workflow via `create_workflow`/`update_workflow`. Use nós nativos antes de HTTP
Request genérico. Reutilize credenciais existentes (`Supabase account 2` para Axis, WAHA API Key,
etc. — nunca criar credencial nova sem necessidade real). Para escrita no Axis, sempre com filtro
de `tenant_id` fixo no nó.

## Passo 10 — Validar com dado real

Execute o fluxo com um caso de teste real (não apenas payload fictício). Confira, linha a linha,
que o dado chegou correto na tabela de destino, que a notificação foi enviada ao destino certo, e
que nenhum broadcast não autorizado ocorreu. Force um caso de erro controlado (campo faltando) para
confirmar que o caminho de erro funciona.

## Passo 11 — Ativar somente com confirmação explícita

Se o workflow for parte do G-TECH AI OS, ele permanece inativo até decisão explícita do usuário
(regra permanente do projeto). Para automação de cliente, confirme com o usuário antes de ativar
qualquer fluxo que envolva mensageria ou ação irreversível.

## Passo 12 — Reportar e documentar

Informe ao usuário: ID do workflow, nome, tabelas tocadas, gatilho de execução, e como
acompanhar/ativar. Se a entrega envolveu uma decisão de modelagem que provavelmente se repete
(novo critério de scoring, novo padrão de estágio), registre em `context/decisions.md`.
