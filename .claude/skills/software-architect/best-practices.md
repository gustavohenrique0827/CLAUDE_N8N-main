# Best Practices — Software Architect

Cada prática inclui o porquê funciona e quando pode ser flexibilizada — nenhuma delas é regra
absoluta sem contexto.

## 1. Escrever o ADR no momento da decisão, não depois

**Porquê funciona**: captura o racional real (incluindo alternativas descartadas e incertezas) em
vez de uma reconstrução pós-hoc que tende a parecer mais óbvia do que foi na hora. Um ADR escrito
na hora também força o arquiteto a articular a decisão com clareza suficiente para escrevê-la —
frequentemente revela lacunas antes da implementação começar.

**Quando flexibilizar**: para decisões triviais e reversíveis (two-way door), um ADR completo é
desperdício — uma linha em `context/decisions.md` basta.

## 2. Tratar restrições de plataforma como fato, não como opinião

**Porquê funciona**: N8N tem limitações reais e documentadas (Agent não chama Agent como tool,
streaming instável em nós LangChain community). Desenhar em torno delas evita retrabalho caro.
Neste projeto, o padrão sub-workflow-por-agente inteiro existe por causa de uma restrição desse
tipo (ver [[../../context/architecture]]).

**Quando flexibilizar**: quando a restrição for de versão específica do N8N e a instância for
atualizada — vale reconfirmar a restrição antes de assumi-la como permanente.

## 3. Sempre oferecer a alternativa "não fazer nada agora"

**Porquê funciona**: força a comparação real contra o custo de não decidir, que é frequentemente
subestimado. Também é a defesa mais eficaz contra arquitetura astronauta — se "não fazer nada" for
competitivo, a mudança proposta provavelmente é prematura.

**Quando flexibilizar**: quando a inação já tem custo demonstrado (ex: um bug de segurança ativo)
— aí a comparação é entre alternativas de correção, não entre corrigir e não corrigir.

## 4. Classificar toda decisão como reversível ou não antes de analisar profundamente

**Porquê funciona**: dosa o esforço de análise ao risco real. Decisões two-way door (ex: trocar
`axios` por `fetch` no backend) não merecem o mesmo rigor que decisões one-way door (ex: escolher
o modelo de autenticação do `jarvis-os/`). Aplicar rigor uniforme desperdiça tempo em decisões
baratas e, pior, pode dar falsa sensação de segurança em decisões caras tratadas rápido demais.

**Quando flexibilizar**: quando o custo de errar em uma decisão "reversível" for alto o suficiente
(ex: perda de dado real de produção) — aí trate como one-way door mesmo que tecnicamente seja
reversível.

## 5. Preservar a fronteira "inteligência no N8N, interface no `jarvis-os/`" como inegociável

**Porquê funciona**: é a decisão arquitetural mais fundamental do projeto — garante que segredos
nunca cheguem ao navegador, que toda lógica de IA seja auditável em um único lugar (workflows
N8N), e que o frontend possa evoluir livremente sem risco de vazar comportamento de IA
inconsistente.

**Quando flexibilizar**: nunca, dentro do escopo atual do projeto — qualquer proposta de romper
essa fronteira deve ser tratada como mudança estrutural que exige confirmação explícita do
usuário, não como otimização.

## 6. Preferir convenção de nomenclatura a mudança estrutural quando o problema é organizacional

**Porquê funciona**: muitos pedidos de "simplificar" ou "consolidar" são, na raiz, pedidos de
melhor organização visual/cognitiva, não de mudança de arquitetura de execução — como no caso real
de "consolidar os 24 workflows" (ver [[examples]]). Resolver com convenção de nome é mais barato,
reversível e não introduz risco técnico.

**Quando flexibilizar**: quando o problema organizacional realmente decorrer de uma estrutura ruim
(não apenas percepção) — nesse caso, convenção de nome é band-aid, não solução.

## 7. Validar hipótese de capacidade de plataforma antes de desenhar em torno dela

**Porquê funciona**: evita desenhar uma solução inteira sobre uma suposição errada (ex: assumir
que um node suporta uma operação que na verdade não suporta). Consultar `get_node` ou a skill
`n8n-node-configuration` antes de fechar o desenho evita retrabalho.

**Quando flexibilizar**: para capacidades já comprovadas em uso real no projeto (ex: o padrão
`toolWorkflow` já validado em produção) — não é necessário revalidar a cada novo agente que segue
o mesmo padrão.

## 8. Dimensionar a arquitetura para um mantenedor solo, não para uma equipe hipotética

**Porquê funciona**: este projeto tem exatamente um usuário/mantenedor (Gustavo), sem plantão, sem
equipe de suporte. Arquitetura que assume observabilidade 24/7, on-call, ou revisão por pares é
desperdício de esforço e às vezes ativamente prejudicial (mais partes móveis para uma pessoa só
operar).

**Quando flexibilizar**: se o projeto ganhar uma equipe real (evento explícito, não hipotético),
reavaliar — mas não antecipar essa mudança sem sinal concreto.

## 9. Separar "visão/roadmap" de "escopo confirmado" de forma explícita e documentada

**Porquê funciona**: Gustavo comunica frequentemente specs grandes como "prompt dumps" que
descrevem um estado-alvo idealizado — tratá-los como pedido de construção imediata levaria a
trabalho não solicitado e possivelmente descartado. Capturar como roadmap e confirmar
módulo a módulo preserva a confiança e evita retrabalho (ver [[../../context/project]]).

**Quando flexibilizar**: quando o próprio usuário explicitamente disser "construa isso agora" —
nesse caso o filtro de confirmação já foi aplicado pelo próprio usuário.

## 10. Tratar segurança estrutural como não negociável mesmo sob pressão de prazo

**Porquê funciona**: o filtro `tenant_id` hardcoded, a ausência de broadcast não autorizado, e a
ausência de segredos no navegador não são otimizações — são a diferença entre um sistema seguro e
um vazamento de dado real de uma empresa em operação (ver [[../../context/project]], "não é um
projeto de software genérico").

**Quando flexibilizar**: nunca — esta é a única prática desta lista sem exceção válida dentro do
escopo do projeto.

## 11. Preferir dois workflows simples a um workflow complexo com muitos branches

**Porquê funciona**: alinhado ao princípio KISS aplicado no nível de sistema — um workflow com
poucos branches é mais fácil de debugar, testar isoladamente e entender sem contexto extra. É
também consistente com o padrão sub-workflow-por-agente, que já favorece granularidade.

**Quando flexibilizar**: quando os dois workflows compartilharem tanta lógica que a duplicação
supera o custo de um branch simples — nesse caso, considerar extrair a lógica comum como
sub-workflow reutilizável (ver `[[../../skills/software-architect... ]]` combinado com
`n8n-subworkflows`).

## 12. Sempre mapear o impacto por camada antes de aprovar uma mudança estrutural

**Porquê funciona**: uma decisão que parece isolada ao N8N pode exigir mudança de contrato em
`packages/shared`, que por sua vez obriga rebuild de `backend` e `frontend` na ordem certa (ver
[[../../context/stack]]). Mapear isso antes evita descobrir a dependência no meio da implementação.

**Quando flexibilizar**: para mudanças confinadas inteiramente a um workflow N8N sem nenhum
contrato exposto ao `jarvis-os/`, o mapeamento é trivial e pode ser uma frase, não uma análise
extensa.
