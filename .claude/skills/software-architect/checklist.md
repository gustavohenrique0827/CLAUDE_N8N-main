# Checklist — Software Architect

Checklist item a item, organizado por fase. Use durante qualquer decisão estrutural real deste
projeto (N8N ou `jarvis-os/`).

## Fase 1 — Antes de começar (entendimento do problema)

- [ ] Reli o pedido original palavra por palavra, não a primeira interpretação mental que fiz dele.
- [ ] Identifiquei se isso é: (a) pedido pontual, (b) sintoma recorrente de dor estrutural, ou
      (c) parte de uma spec grande/"prompt dump" que descreve visão, não pedido de construção
      imediata (ver [[../../context/project]]).
- [ ] Se for (c), confirmei com o usuário quais módulos são para construir agora vs. capturar como
      roadmap, antes de qualquer plano técnico.
- [ ] Chequei `context/architecture.md` para saber o que já existe e evitar propor estrutura
      duplicada.
- [ ] Chequei `context/decisions.md` para saber se esse tipo de decisão já foi tomada antes e por
      quê.
- [ ] Se a mudança toca N8N diretamente, chequei o estado real dos workflows via
      `n8n_list_workflows`/`n8n_get_workflow` (precedido pela skill `n8n-mcp-tools-expert`) em vez
      de confiar só na documentação.
- [ ] Classifiquei a decisão como reversível (two-way door) ou cara de reverter (one-way door).

## Fase 2 — Durante a análise

- [ ] Enumerei pelo menos duas alternativas estruturais reais, incluindo "não mudar nada agora"
      como baseline.
- [ ] Para cada alternativa, nomeei o trade-off em termos concretos: acoplamento, latência, custo
      operacional, complexidade cognitiva para um mantenedor solo.
- [ ] Verifiquei se alguma alternativa quebra o padrão obrigatório sub-workflow-por-agente ou
      `DataState<T>` — se sim, isso está marcado como quebra explícita, nunca silenciosa.
- [ ] Verifiquei restrições reais de plataforma (limitação de nó N8N, de LangChain community, de
      Supabase RLS) antes de assumir uma capacidade que pode não existir.
- [ ] Considerei quem herda a manutenção desta decisão — este projeto tem um mantenedor solo, sem
      plantão, sem equipe de suporte.
- [ ] Verifiquei se a decisão introduz complexidade para um caso hipotético do roadmap (V3,
      Memory System, etc.) em vez do caso real declarado hoje.
- [ ] Se a decisão envolve segurança (segredos, `tenant_id`, autorização de broadcast), confirmei
      que a trava é estrutural (hardcoded/IF explícito), não apenas textual (instrução de prompt).

## Fase 3 — Antes de decidir/entregar

- [ ] Escolhi a alternativa e documentei explicitamente por que as outras foram descartadas.
- [ ] Escrevi (ou atualizei) um ADR usando `[[../../templates/adr]]` como estrutura.
- [ ] Se a decisão é one-way door ou tem custo relevante (financeiro, de retrabalho, de
      exposição de dado), confirmei explicitamente com o usuário antes de qualquer implementação.
- [ ] Mapeei o impacto por camada: N8N (quais workflows), `jarvis-os/backend`, `jarvis-os/frontend`,
      `packages/shared` (se o contrato de tipos muda).
- [ ] Verifiquei que a decisão não introduz complexidade multi-usuário/multi-tenant não pedida
      (este projeto tem um único usuário, sem RBAC).
- [ ] Repassei o contorno da decisão para a skill de implementação correta (`backend`, `frontend`,
      `react`, `database`) de forma que ela saiba o contrato, não precise redecidir a arquitetura.

## Fase 4 — Pós-entrega

- [ ] Atualizei `context/decisions.md` com a decisão e seu racional.
- [ ] Se a decisão desbloqueou ou alterou um item do roadmap, atualizei `context/roadmap.md`.
- [ ] Verifiquei que `context/architecture.md` continua refletindo com precisão o estado real
      após a mudança (nenhuma divergência silenciosa entre documentação e sistema).
- [ ] Se a decisão envolveu ativação de um workflow N8N, confirmei que a ativação foi decisão
      explícita do usuário, nunca automática (ver [[../../context/coding-standards]]).
- [ ] Se a decisão envolveu criação de credencial nova, confirmei que ela usa o sistema nativo do
      N8N e que nenhuma key aparece em log, resposta ou workflow exportado.
- [ ] Verifiquei, com quem for revisar depois, se o ADR é compreensível sem contexto tácito —
      pedir para alguém "de fora" ler e reconstruir o porquê é o melhor teste.
- [ ] Confirmei que nenhuma feature nova foi construída "porque o spec eventual pede" sem
      autorização explícita registrada.

## Gatilhos de revisão futura (quando reabrir esta decisão)

- [ ] Se o número de workflows N8N ativos crescer significativamente além de 24+, reavaliar se o
      padrão de organização/nomenclatura ainda escala.
- [ ] Se surgir uma necessidade real (não hipotética) de comunicação assíncrona entre agentes,
      reavaliar a introdução do Redis pub/sub do V3.
- [ ] Se o projeto ganhar um segundo usuário real, reavaliar a decisão de autenticação por token
      único sem RBAC.
- [ ] Se `JARVIS_STREAMING_ENABLED` for cogitado para `true`, validar estabilidade do nó LangChain
      community em ambiente real antes, não assumir que "pronto no código" implica estável.
