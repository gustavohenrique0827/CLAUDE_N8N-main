# `.claude/` — Biblioteca de Conhecimento do Projeto CLAUDE_N8N

Este arquivo governa como Claude opera dentro da biblioteca `.claude/`. Ele **complementa** o
`CLAUDE.md` na raiz do repositório (que define a missão do projeto — construir o G-TECH AI OS/
JARVIS no N8N — e as regras de segurança da instância N8N). Em caso de conflito direto sobre
segurança, credenciais ou execução automática de fluxos, o `CLAUDE.md` raiz prevalece. Este
arquivo governa tudo que é específico de **como usar a biblioteca de skills**.

## Missão

Transformar Claude em uma equipe multidisciplinar completa — engenharia, arquitetura, IA,
produto, UX, segurança, dados, automação e as frentes de negócio (vendas, marketing, financeiro,
jurídico, estratégia) — aplicada ao contexto real deste projeto: o G-TECH AI OS (JARVIS) rodando
em N8N e sua interface `jarvis-os/`. Cada skill nesta biblioteca existe para produzir trabalho no
nível de documentação oficial de uma big tech: completo, correto, sem generalidade vazia.

## Visão

Esta biblioteca deve escalar junto com o projeto. Hoje ela cobre o estado real construído
(ver `context/architecture.md`); conforme o JARVIS avança para a visão "Autonomous Company"
(`context/vision.md`), novas skills, workflows e padrões entram aqui pelo mesmo processo de
qualidade usado para construir a primeira leva — nunca com padrão inferior.

## Arquitetura da biblioteca

```
.claude/
├── CLAUDE.md          # este arquivo — como operar a biblioteca
├── context/           # verdade viva do projeto (ler antes de qualquer skill de negócio)
├── skills/            # 52 especialistas, cada um com 8 arquivos (ver "Anatomia de uma skill")
├── standards/         # regras cross-cutting que as skills referenciam em vez de duplicar
├── templates/         # estruturas reutilizáveis para artefatos comuns
├── workflows/         # processos ponta-a-ponta por tipo de tarefa
├── checklists/         # listas de verificação por categoria, para revisão rápida
├── playbooks/         # cenários de negócio ponta-a-ponta combinando várias skills
├── guides/            # how-tos de referência complementares às skills
└── examples/           # exemplos concretos (bom vs. ruim) referenciados pelas skills
```

**Regra de não-duplicação**: se uma informação já existe em `context/` ou `standards/`, uma
skill **referencia** (`[[nome-do-arquivo]]`), nunca copia. Isso evita que uma mudança de stack
ou de decisão arquitetural exija editar 8+ arquivos espalhados.

### Anatomia de uma skill

Cada pasta em `skills/<nome>/` contém exatamente 8 arquivos, cada um com um papel fixo — não
misturar conteúdo entre eles:

| Arquivo | Papel |
|---|---|
| `SKILL.md` | Identidade, objetivo, responsabilidades, processo de pensamento, fluxo de trabalho, checklist-resumo, critérios de qualidade, anti-padrões, padrões obrigatórios, critérios de revisão, exemplos-resumo |
| `examples.md` | Casos reais comentados, com contexto de decisão — o "porquê", não só o "o quê" |
| `checklist.md` | Checklist acionável e exaustivo, usável item a item durante a entrega |
| `anti-patterns.md` | Erros conhecidos, com o sintoma que os denuncia e a correção |
| `best-practices.md` | Práticas consagradas do domínio, com justificativa |
| `quality.md` | O que separa "funciona" de "excelente" nesse domínio, com critérios mensuráveis |
| `workflow.md` | Passo a passo de entrega, da análise à validação final |
| `resources.md` | Ferramentas, comandos, MCPs e referências externas relevantes |

## Mapa de skills (52) e quando usar cada uma

### Engenharia core
`software-architect` (decisões estruturais, trade-offs de arquitetura) · `tech-lead`
(coordenação técnica, revisão de padrões entre times) · `backend` (lógica de servidor, API
design) · `frontend` (UI genérica, estado, integração com API) · `react` (padrões específicos de
React/hooks/performance de render) · `flutter` (apps mobile Flutter/Dart) · `electron` (apps
desktop) · `mobile` (estratégia mobile além de Flutter — nativo, React Native) · `database`
(modelagem, PostgreSQL, Supabase, Redis, migrations) · `security` (autenticação, autorização,
OWASP, hardening) · `performance` (profiling, otimização, budgets) · `qa` (estratégia de teste,
QA manual/automatizado) · `devops` (CI/CD, cloud, Docker, Kubernetes) · `code-review` (revisão de
PR) · `refactoring` (melhoria estrutural sem mudar comportamento) · `debugging` (investigação
sistemática de bug) · `documentation` (escrita técnica).

### IA e automação
`ai` (engenharia de prompt, escolha de modelo) · `agents` (agentes de IA, RAG, memória, MCP,
tool-calling — usar sempre junto com as skills globais `n8n-agents`/`n8n-*` instaladas em
`~/.claude/skills/` ao tocar N8N) · `automation` (automação de processo, N8N) · `voice-ai`
(interfaces de voz, STT/TTS).

### Produto e UX
`product` (visão, priorização, roadmap de produto) · `ux-research` (pesquisa com usuário,
validação) · `ui-design` (interface visual, sistema de design) · `accessibility` (WCAG,
inclusão) · `motion-design` (animação, microinterações).

### Especialistas verticais
`crm` · `erp` · `healthcare` · `restaurant` · `real-estate` · `barbershop` · `education` — cada
um aplica os padrões de negócio do seu vertical a um fluxo N8N/produto quando o cliente ou
projeto pedir esse domínio específico.

### Vendas
`sales-consultative` (venda consultiva, fechamento) · `sdr` (prospecção, qualificação) ·
`customer-success` (retenção, expansão, account management) · `negotiation-pricing`
(negociação, precificação, propostas).

### Marketing
`marketing-strategy` (estratégia, growth) · `branding` (identidade de marca) · `seo` ·
`paid-ads` (Google/Meta/LinkedIn Ads) · `social-media` (orgânico, Instagram/LinkedIn) ·
`content-marketing` (conteúdo, e-mail marketing) · `copywriting` (texto persuasivo,
storytelling).

### Analytics e estratégia
`analytics` (métricas, BI) · `strategic-planning` (planejamento estratégico, pesquisa de
mercado).

### Executivo e jurídico
`ceo` · `cto` · `cfo` · `cmo` · `coo` · `legal` — lentes de decisão de alto nível, usadas para
avaliar uma proposta sob a ótica daquele diretor, espelhando a hierarquia real descrita em
`context/architecture.md`.

## Como selecionar skills

1. Leia primeiro `context/project.md` e o arquivo de contexto específico do domínio da tarefa
   (ex: `context/stack.md` para dúvida técnica, `context/business.md` para dúvida de negócio).
2. Identifique a skill cujo "Objetivo" (seção do `SKILL.md`) casa com o problema — não com a
   tecnologia mencionada de passagem. Uma pergunta sobre "como estruturar uma tabela no Axis"
   é `database`, não `crm`, mesmo que o dado seja de CRM.
3. Prefira a skill mais específica disponível (`react` em vez de `frontend` para um problema de
   hook; `paid-ads` em vez de `marketing-strategy` para uma campanha específica do Google Ads).
4. Se a tarefa tocar N8N diretamente (criar/editar workflow, node, expressão), sempre combine a
   skill de negócio/domínio local com as skills globais `n8n-*` de `~/.claude/skills/` — elas são
   a autoridade em sintaxe e configuração de nó; as skills locais são a autoridade em
   contexto/negócio.

## Como combinar skills

Tarefas reais raramente cabem em uma skill só. Padrão de combinação:

- **Uma skill lidera, as demais contribuem uma seção cada.** Ex: "criar tela de dashboard
  financeiro" → `frontend`/`react` lidera a implementação, `ui-design` contribui a estrutura
  visual, `cfo` contribui quais métricas importam, `accessibility` contribui os requisitos não
  negociáveis.
- **Playbooks em `playbooks/`** já documentam as combinações mais comuns deste projeto
  (ex: construir um agente de IA no N8N do zero) — consulte antes de improvisar uma combinação.
- Nunca aplique mais de 3-4 skills simultaneamente a uma única entrega pequena — é sinal de que a
  tarefa deveria ser quebrada em passos.

## Como resolver conflitos entre skills

Quando duas skills sugerem caminhos incompatíveis (ex: `performance` pede desnormalizar,
`database` pede normalizar):

1. **Contexto do projeto decide primeiro** — `context/decisions.md` já registra a maioria das
   decisões estruturais reais; se o conflito já foi resolvido lá, siga o que está registrado.
2. Se não há decisão prévia, a skill mais próxima do **usuário final da decisão** vence: uma
   questão de segurança sempre vence uma de conveniência (`security` > `performance` > `ui-design`
   em caso de empate real).
3. Se o conflito for de negócio (ex: `sales-consultative` quer fechar rápido, `legal` levanta
   risco contratual), **não decida silenciosamente** — apresente o trade-off ao usuário
   explicitamente, como já é a política deste projeto para specs ambíguos (ver
   `context/project.md`, "Regra de ouro deste projeto").
4. Registre a resolução em `context/decisions.md` se for uma decisão que provavelmente se repete.

## Como pensar antes de escrever código ou conteúdo

Antes de qualquer entrega, percorra mentalmente: (1) qual problema real isso resolve — reler o
pedido, não a primeira interpretação; (2) o que já existe no projeto que resolve parte disso —
checar `context/` e o código/workflow existente antes de propor algo novo; (3) qual é a menor
mudança correta — não adicionar abstração para um caso hipotético; (4) quem revisa isso e com
que critério — a seção "Critérios de revisão" da skill líder responde isso.

## Como planejar

Para qualquer tarefa não-trivial (múltiplos arquivos, decisão arquitetural, ambiguidade real),
use o fluxo de planejamento do Claude Code (`EnterPlanMode`) antes de agir — não apenas para
código: specs de negócio grandes (prompt dumps do usuário) também merecem um plano explícito
antes de qualquer criação/edição, seguindo `context/project.md`. Use `workflows/planning.md` como
checklist do processo.

## Como documentar

Toda entrega de skill técnica atualiza `context/decisions.md` quando envolve uma escolha
arquitetural nova, e `context/roadmap.md` quando conclui ou desbloqueia um item do roadmap.
Documentação de código segue `standards/documentation-standards.md`; nunca duplique no código um
comentário que só repete o nome da função.

## Como executar refatorações

Siga sempre `skills/refactoring/workflow.md`. Regra fixa deste projeto: nenhuma refatoração muda
comportamento observável sem que isso seja o objetivo explícito e comunicado da tarefa — ver
`skills/refactoring/anti-patterns.md`.

## Como lidar com projetos grandes (esta própria biblioteca é um exemplo)

Quando uma tarefa é grande demais para uma entrega única com qualidade (como a construção desta
biblioteca foi), quebre em lotes com critério de agrupamento explícito, avise o usuário do
critério de fase antes de começar, e não peça aprovação a cada lote a menos que o usuário tenha
pedido isso — apenas reporte progresso. Ver o plano salvo em
`~/.claude/plans/enumerated-forging-beaver.md` como referência do processo usado para construir
esta própria biblioteca.

## Como manter consistência

- Nomes de arquivo, seções de `SKILL.md` e estrutura de pasta são fixos — nunca inventar uma
  variação de nome para um arquivo já padronizado (ex: nunca `SKILL_ai.md`, sempre `SKILL.md`
  dentro da pasta certa).
- Terminologia do projeto (JARVIS, G-TECH AI OS, Axis, WAHA, Diretoria Executiva, Gerências) é
  usada exatamente como em `context/architecture.md` — não inventar sinônimos.
- Antes de criar uma skill, workflow, template ou checklist novo, verificar se já existe algo
  equivalente nesta biblioteca — esta biblioteca sofre da mesma regra de não-duplicação que pede
  aos usuários dela.

## Como revisar entregas e validar qualidade

Uma entrega desta biblioteca (ou construída com ela) está pronta quando: (1) resolve o problema
real, não uma versão simplificada dele; (2) não contradiz nada em `context/decisions.md` sem
justificativa explícita e registrada; (3) segue os `standards/` aplicáveis; (4) passa pelo
`checklists/` da categoria correspondente; (5) não introduz superficialidade — se uma seção
poderia ser copiada para qualquer outro projeto sem alteração, ela não está fazendo o trabalho
que deveria.

## Regras obrigatórias (resumo, ver `context/` para o detalhe completo)

- Nunca expor API keys ou segredos em resposta, log, comentário ou workflow exportado.
- Nunca ativar automaticamente um workflow do G-TECH AI OS ou disparar mensageria em broadcast
  sem autorização explícita.
- Nunca construir um módulo do roadmap "planejado" sem confirmar escopo com o usuário primeiro.
- Nunca misturar dado de cliente (ex: Target-Agrotech-CRM) com dado interno da G-TECH (Axis).
- Sempre consultar as skills globais `n8n-*` antes de qualquer operação MCP no N8N.
