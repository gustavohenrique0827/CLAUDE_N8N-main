# Exemplos — Software Architect

Casos abaixo são específicos ao contexto real do CLAUDE_N8N/JARVIS (ver [[../../context/architecture]]
e [[../../context/roadmap]]). Cada um explica a decisão e o porquê, não apenas o resultado.

## 1. "Consolidar os 24 workflows em um só" — ruim vs. boa interpretação

**Pedido do usuário**: reduzir a complexidade visual de gerenciar 24 workflows separados na
interface do N8N, formulado como "consolide tudo em um workflow só".

**Abordagem ruim** (o que pareceria óbvio a um arquiteto que não checou a restrição de plataforma):

```
Plano ruim:
1. Copiar toda a lógica de cada agente (CEO AI, CFO AI, CTO AI, ...) para dentro
   de um único workflow gigante.
2. Usar um nó IF/Switch para rotear a pergunta para o "bloco" certo.
3. Resultado: um workflow com 200+ nós, impossível de debugar, e principalmente
   impossível de fazer o JARVIS CORE "consultar a Diretoria" dinamicamente via
   tool-calling, porque a saída de um Agent é `main`, não `ai_tool`.
```

Por que é ruim: quebra a única forma de tool-calling multi-agente dinâmico disponível no N8N hoje
(ver [[../../context/architecture]], "Padrão arquitetural obrigatório"). Não é uma escolha de
estilo — é tecnicamente incompatível com o requisito real (o JARVIS CORE precisa poder invocar
qualquer diretor como ferramenta, decidido em tempo de execução pelo modelo).

**Abordagem boa, de fato aplicada**: reinterpretar "consolidar" como *renomear e organizar*
visualmente (prefixo `[G-TECH AI OS]` consistente, pastas/tags na interface do N8N) sem alterar a
estrutura de sub-workflow-por-agente. A "consolidação" que o usuário sentia falta era de
organização, não de arquitetura de execução.

**Porquê isso é o trabalho do arquiteto**: a resposta certa exigiu separar "o que o usuário sente"
(muitos workflows = bagunça) de "o que o usuário pediu literalmente" (fundir tudo em um). Aplicar
o pedido literal teria sido pior para o próprio usuário.

## 2. Onde vive a decisão de moderar uma mensagem de WhatsApp antes de enviar

**Contexto**: o `[G-TECH AI OS] Autonomous Daily Briefing` (`PHNFgO6z3ZaG7fBs`) compõe uma
mensagem via Agent e envia via WAHA sem revisão humana, mas apenas para o número do próprio
Gustavo (ver [[../../context/architecture]] e a memória `feedback-no-broadcast-without-authorization`).

**Pergunta arquitetural real**: quando (e se) o JARVIS ganhar capacidade de enviar mensagem para
outros contatos (ex: um lead), onde deve viver a trava de "não faça broadcast sem autorização"?

- **Ruim**: confiar apenas no system prompt do Agent ("nunca envie para outro número sem
  perguntar"). Um prompt é uma sugestão para o modelo, não uma garantia — LLMs alucinam e podem
  ignorar instrução sob certas formulações de input.
- **Boa**: a trava é estrutural, não textual — um nó IF explícito antes do nó HTTP Request que
  chama a WAHA, verificando o número de destino contra uma lista/variável fixa, com o branch
  "destino não autorizado" terminando em um nó de aprovação humana (ou simplesmente barrado) em
  vez de seguir para o envio.

**Porquê**: replica o mesmo princípio já aplicado ao filtro `tenant_id` no Axis — segurança
crítica nunca fica a cargo do juízo do modelo (`$fromAI`), sempre é hardcoded na estrutura do
workflow. É uma decisão arquitetural, não uma instrução de prompt.

## 3. Redis: adicionar agora ou esperar o gatilho real

**Contexto**: a credencial Redis (`c0CSFCPnZVIdbZXz`) já existe na instância N8N, reservada para o
event bus pub/sub do JARVIS OS V3 (ver [[../../context/stack]] e [[../../context/roadmap]]), mas
nenhum workflow a usa hoje.

**Tentação comum**: "já que a credencial existe, vamos começar a usar Redis para cache de
respostas do Agent, já que estamos mexendo nessa área".

**Por que resistir**: isso é exatamente o anti-padrão de arquitetura astronauta — introduzir uma
peça estrutural nova (cache distribuído) para um problema que ainda não existe (não há evidência
de latência ou custo de repetição de chamada que justifique cache hoje). O gatilho real para
introduzir Redis é o V3 (departamento → gerências → especialistas → memória própria, comunicação
assíncrona via pub/sub), não a conveniência de "já que a credencial está lá".

**Decisão correta**: deixar a credencial reservada e não utilizada até o escopo do V3 ser
confirmado módulo a módulo com o usuário, conforme a regra de ouro do projeto
([[../../context/project]]).

## 4. Novo especialista N8N: quando criar um workflow novo vs. estender um existente

**Contexto**: pedido hipotético "quero que o CFO AI também analise contratos jurídicos antes de
aprovar pagamento".

**Análise arquitetural**:
- Isso é uma nova responsabilidade de domínio (análise jurídica) que já tem dono natural: o
  General Counsel AI (`GohGPWCmzbeMwo5L`).
- Ruim: adicionar lógica de análise de contrato dentro do sub-workflow do CFO AI, misturando dois
  domínios (financeiro e jurídico) em um único agente — viola a responsabilidade única que o
  padrão sub-workflow-por-agente existe para preservar.
- Boa: o CFO AI ganha o General Counsel AI como ferramenta adicional (ou consulta via
  orquestração do JARVIS CORE), preservando a separação de domínio. Se essa relação não existir
  ainda na hierarquia (ver [[../../context/architecture]]), a decisão correta é propor o wiring
  explícito, não fundir os dois agentes.

**Porquê**: manter bounded contexts limpos (DDD aplicado) significa que adicionar uma capacidade
não deveria nunca borrar a fronteira de outro agente já existente.

## 5. Streaming no chat: decisão adiada corretamente

**Contexto**: `JARVIS_STREAMING_ENABLED` existe como flag e está deliberadamente `false`
(ver [[../../context/stack]]), porque `responseMode: streaming` em nós LangChain community é
historicamente inconsistente.

**Por que isso é uma decisão arquitetural e não um detalhe de implementação**: expor streaming ao
usuário final implica um contrato de UX (resposta aparece incrementalmente) que, se a
implementação subjacente falhar de forma inconsistente, produz uma experiência pior do que não ter
a feature. A decisão de manter a flag desligada até validação é uma aplicação do critério
"proporcionalidade" — a complexidade de expor uma capacidade instável não se justifica antes de
validar a estabilidade de base.

**O que NÃO fazer**: ativar `JARVIS_STREAMING_ENABLED=true` "porque já está implementado no
código" sem antes validar a estabilidade real do nó subjacente em produção — código pronto não é
sinônimo de decisão arquitetural validada.

## 6. ADR mínimo para uma decisão real deste projeto

Exemplo de ADR condensado para a decisão "sub-workflow por agente" (formato completo em
`[[../../templates/adr]]`):

```markdown
# ADR-001: Cada agente especialista é seu próprio workflow N8N

## Contexto
O JARVIS CORE precisa invocar dinamicamente qualquer um dos ~24 agentes como ferramenta,
decidido em tempo de execução pelo modelo (tool-calling), incluindo fan-out ("reúna a
diretoria").

## Restrição real
N8N não permite que a saída de um nó Agent (`main`) alimente a entrada `ai_tool` de outro
Agent. Não há workaround nativo documentado.

## Decisão
Cada agente é um workflow independente com Execute Workflow Trigger (Define Below) → Agent →
Set "Return". O pai conecta ao filho via nó toolWorkflow na entrada ai_tool.

## Alternativas descartadas
- Fundir tudo em um workflow com IF/Switch: quebra tool-calling dinâmico, não escala.
- Usar sub-nós de Tool nativos em vez de sub-workflow: perderia isolamento de contexto/prompt
  por agente e a capacidade de cada agente ter sua própria stack de ferramentas.

## Consequências
- 24+ workflows para gerenciar (custo de organização, mitigado por convenção de nome).
- Isolamento total de contexto entre agentes (benefício).
- Qualquer novo agente segue o mesmo esqueleto sem exceção documentada.
```
