# Fluxo de trabalho detalhado — Agents

Passo a passo ponta a ponta, com pontos de decisão explícitos. Ver [[SKILL.md]] para o resumo e
[[checklist.md]] para a versão em formato de itens marcáveis.

## Passo 1 — Entender a necessidade real

Reler o pedido do usuário literalmente. Distinguir entre "quero um agente que faça X" (pode ser
capacidade real ou decorativa) e "quero que o JARVIS responda melhor sobre X" (provavelmente é
ajuste de prompt de um agente já existente, não agente novo).

**Ponto de decisão**: se o pedido menciona um módulo listado em
[[../../context/roadmap.md]], a próxima ação é confirmar escopo com o usuário, não prosseguir com
design.

## Passo 2 — Aplicar o teste de capacidade distintiva

Perguntar explicitamente: "o que este agente/ferramenta faz que o modelo não faz sozinho, com o
conhecimento que já tem?". Se a resposta é vaga ou inexistente, a recomendação correta é ajustar
prompt de um agente existente, não criar algo novo (D7).

**Ponto de decisão**: se o teste falha mas o usuário insiste em construir mesmo assim, comunicar
explicitamente o trade-off (superfície de manutenção sem capacidade real) antes de prosseguir —
nunca construir silenciosamente sabendo que é decorativo.

## Passo 3 — Posicionar na hierarquia

Consultar [[../../context/architecture.md]] para identificar exatamente qual Diretor ou Gerência
deve ser o pai do agente novo. Confirmar que o esqueleto `Execute Workflow Trigger → AI Agent →
Set "Return"` será seguido (D1).

**Ponto de decisão**: se o agente precisar ser consumido por mais de um pai (como acontece com
algumas Gerências compartilhadas), identificar isso agora — afeta o desenho de contrato de
entrada/saída.

## Passo 4 — Decidir estratégia de memória

Perguntar se o agente precisa lembrar de algo além da conversa atual. Se não, documentar isso como
decisão consciente (memória de curto prazo padrão é suficiente). Se sim, checar se é memória de
longo prazo — nesse caso, o trabalho depende do JARVIS Memory System (bloqueado) e exige
confirmação de qual conta Supabase usar antes de prosseguir.

## Passo 5 — Avaliar RAG, se aplicável

Se a tarefa envolve recuperação de informação de documentos, verificar existência de corpus real.
Sem corpus, comunicar a limitação — não desenhar pipeline sobre dado fictício ou hipotético.

## Passo 6 — Verificar segurança e isolamento de dado

Confirmar que nenhuma ferramenta desenhada permite ao modelo controlar `tenant_id` ou qualquer
limite de segurança (D4). Confirmar que nenhuma ferramenta de dado mistura projeto de cliente com
projeto interno (D3) — validar contra qual credencial/projeto Supabase cada ferramenta aponta.

## Passo 7 — Confirmar a distinção MCP vs. tool-calling interno

Revisar se alguma parte do design proposto confunde ferramentas `n8n-mcp__*` (exclusivas de Claude
operando a instância) com ferramentas internas de um Agent N8N. Corrigir a interpretação antes de
prosseguir, se necessário.

## Passo 8 — Entregar especificação para implementação técnica

Consolidar a decisão de design (capacidade aprovada, pai na hierarquia, estratégia de memória,
corpus de RAG se aplicável, ferramentas necessárias com nome/descrição pensados no domínio) e
entregar para as skills de implementação: `n8n-agents` (configuração de nó), `n8n-code-tool`
(ferramentas de código), `automation`/`n8n-subworkflows` (esqueleto de workflow ao redor).

## Passo 9 — Documentar

Se a decisão revelar algo não óbvio (por que uma ferramenta foi recusada, por que a memória de
longo prazo continua bloqueada), registrar em `context/decisions.md` seguindo
[[../documentation/SKILL.md]].

## Passo 10 — Reportar ao usuário

Comunicar a decisão de design com a justificativa — especialmente quando algo foi recusado por
falhar o teste de capacidade distintiva, ou quando um pedido foi identificado como módulo do
roadmap ainda dependente de confirmação de escopo.
