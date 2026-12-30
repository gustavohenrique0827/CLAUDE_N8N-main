# Checklist — Refactoring

Checklist exaustivo, usável item a item. Ver [[SKILL.md]] para o resumo e [[workflow.md]] para o
racional de cada fase.

## Fase 1 — Antes de tocar em qualquer coisa

- [ ] O pedido foi confirmado como refatoração pura — nenhuma mudança de comportamento
      observável é esperada nem aceita como efeito colateral.
- [ ] Se há qualquer dúvida sobre se é refactor ou mudança de comportamento, isso foi
      explicitado ao usuário antes de começar (não assumido silenciosamente).
- [ ] O componente-alvo foi identificado com precisão: workflow ID exato (N8N) ou
      arquivo/módulo exato (`jarvis-os/`).
- [ ] Todos os consumidores do componente-alvo foram mapeados:
  - [ ] N8N: outros workflows que chamam este via `toolWorkflow`/`Execute Workflow`.
  - [ ] N8N: campos específicos lidos do `$json` de saída por quem consome.
  - [ ] TS: todo `import` do módulo/tipo em outros arquivos do monorepo.
  - [ ] TS: todo evento Socket.io ou payload HTTP cujo formato vem de `packages/shared`.
- [ ] Se o alvo é um workflow **ativo em produção**: plano de desativar antes de editar e
      reativar depois está definido.
- [ ] Baseline de comportamento capturada:
  - [ ] N8N: pelo menos uma execução real recente via `get_execution`, ou execução de teste
        deliberada com input representativo, com a saída exata salva.
  - [ ] N8N: se o componente lida com múltiplos caminhos (erro, edge case, sucesso), baseline
        cobre pelo menos um exemplo de cada caminho relevante.
  - [ ] TS: build (`npm run build`) e typecheck (`npm run typecheck`) confirmados limpos
        *antes* da mudança, para isolar regressões novas de erros pré-existentes.
  - [ ] TS: comportamento funcional relevante (ex: resposta de endpoint, render de componente)
        capturado manualmente se não há teste automatizado cobrindo.

## Fase 2 — Durante a refatoração

- [ ] A mudança está dividida em passos pequenos, cada um com escopo descritível em uma frase.
- [ ] Cada passo é, isoladamente, reversível (git revert / desfazer edição / reverter nó no
      canvas) sem depender do próximo passo.
- [ ] Após cada passo com risco real de quebra: validação rodada antes de prosseguir para o
      próximo passo (não acumular passos não verificados).
- [ ] Nomes de campo de contrato (`Set "Return"`, tipos exportados de `packages/shared`,
      payloads de evento Socket.io) não foram alterados sem atualização atômica de todos os
      consumidores.
- [ ] O esqueleto arquitetural obrigatório permanece intacto:
  - [ ] N8N: `Execute Workflow Trigger (Define Below) → AI Agent → Set "Return"` sem variação
        não justificada.
  - [ ] N8N: filtro `tenant_id` continua hardcoded no nó, nunca movido para `$fromAI` ou
        qualquer campo controlável pelo modelo.
  - [ ] TS: `strict` mode não foi relaxado, nenhum `any` novo introduzido para "fazer compilar".
  - [ ] TS: nenhum valor de dashboard passou a ser exibido fora do tipo `DataState<T>`.
- [ ] Nenhuma credencial, API key ou segredo foi movido para dentro de um nó, comentário, log ou
      código versionado durante a reorganização.
- [ ] Nomenclatura de workflow (`[G-TECH AI OS] ...`) e terminologia de domínio (JARVIS, Axis,
      WAHA, Diretoria Executiva, Gerências) preservadas exatamente.

## Fase 3 — Antes de considerar pronto para entrega

- [ ] Toda a baseline capturada na Fase 1 foi reexecutada contra o estado final e comparada
      campo a campo — não apenas "parece igual".
- [ ] N8N: `n8n_validate_workflow` rodado e limpo (avisos revisados com `n8n-validation-expert`
      quanto a falsos positivos conhecidos antes de ignorá-los).
- [ ] TS: `npm run build` e `npm run typecheck` limpos nos três workspaces afetados
      (`packages/shared` → `backend` → `frontend`, nessa ordem).
- [ ] Diff final revisado linha a linha — toda linha alterada tem justificativa estrutural
      explícita; nenhuma linha muda comportamento sem ter sido assumida como tal.
- [ ] Nenhuma abstração nova foi introduzida para um caso de uso único (checar contra
      [[anti-patterns.md]]).
- [ ] Se aplicável, workflow ativo foi reativado e uma execução de confirmação em produção foi
      feita/observada.

## Fase 4 — Pós-entrega

- [ ] `context/decisions.md` atualizado se a refatoração revelou ou reafirmou uma decisão
      arquitetural (ex: por que um Code node não pôde ser dividido sem quebrar um edge case).
- [ ] ID do workflow alterado (ou caminho do arquivo TS) reportado ao usuário explicitamente.
- [ ] Usuário informado do que mudou estruturalmente e da evidência concreta de que o
      comportamento não mudou (não apenas "deveria estar igual").
- [ ] Se a refatoração expôs uma dívida técnica maior fora de escopo (ex: outro workflow com o
      mesmo problema não resolvido aqui), isso foi sinalizado explicitamente, não silenciosamente
      ignorado nem resolvido sem pedido.
