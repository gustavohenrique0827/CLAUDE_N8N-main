# Fluxo de trabalho detalhado — Documentation

Passo a passo ponta a ponta, com pontos de decisão explícitos. Ver [[SKILL.md]] para o resumo e
[[checklist.md]] para a versão em formato de itens marcáveis.

## Passo 1 — Identificar o gatilho

Toda tarefa de documentação nasce de um gatilho concreto: uma decisão foi tomada, um módulo mudou
de status, um código/workflow precisa de comentário, uma skill precisa ser criada/editada, ou um
documento de referência (README) ficou desatualizado. Nomear explicitamente qual é o gatilho antes
de escrever qualquer coisa.

## Passo 2 — Buscar se a informação já existe

Antes de escrever, buscar em `context/`, `standards/` e skills existentes se essa informação já
está registrada em algum lugar. Se estiver, a tarefa vira referenciar (`[[nome]]`), não escrever
de novo.

**Ponto de decisão**: se a informação existe mas está desatualizada, a tarefa é corrigir na fonte
autoritativa, não criar uma segunda versão em outro lugar.

## Passo 3 — Escolher o formato certo

- Decisão simples → linha em `context/decisions.md` (contexto→decisão→porquê).
- Decisão grande, reversível, com alternativas reais → ADR completo em `templates/adr.md`.
- Mudança de status de módulo → atualização em `context/roadmap.md`.
- Explicação de uma linha de código não óbvia → comentário inline.
- Guia reutilizável de "como fazer" → arquivo correto dentro de uma skill.
- Orientação de uso/execução de um componente → README, escopado ao essencial.

**Ponto de decisão**: se não está claro qual formato, a pergunta-teste é "quem vai procurar essa
informação, e onde ele olharia primeiro?" — a resposta define o lugar certo.

## Passo 4 — Escrever

Aplicar o formato escolhido com precisão: contexto→decisão→porquê para decisões; rótulo explícito
de "planejado"/"bloqueado" para qualquer coisa aspiracional; comentário que só existe se
sobrevive ao teste de remoção; terminologia de domínio consistente com
[[../../context/architecture.md]].

## Passo 5 — Cross-referenciar

Toda menção a um fato já documentado em outro arquivo usa `[[nome]]` em vez de repetir o
conteúdo. Verificar que o link resolve para um arquivo real.

## Passo 6 — Verificar segurança

Reler o texto procurando especificamente por qualquer credencial, API key, token ou valor sensível
— inclusive em exemplos hipotéticos que poderiam ser confundidos com reais.

## Passo 7 — Verificar não-duplicação

Se a tarefa envolveu criar/editar uma skill: confirmar que os 8 arquivos existem, cada um com seu
papel fixo, e que nenhum conteúdo se repete entre eles. Se a tarefa tocou `context/`: confirmar que
nenhuma outra skill ou documento agora duplica o que foi escrito ali.

## Passo 8 — Atualizar o roadmap, se aplicável

Se a tarefa concluiu, iniciou, ou alterou o bloqueio de um item de [[../../context/roadmap.md]],
essa atualização acontece agora, no mesmo lote — não como item futuro.

## Passo 9 — Revisar terminologia

Checar toda menção a conceito de domínio contra [[../../context/architecture.md]] — nenhum
sinônimo novo introduzido.

## Passo 10 — Reportar

Informar ao usuário exatamente onde a documentação nova/atualizada vive (caminho de arquivo), e
se algum drift foi encontrado e corrigido durante o processo (documento existente que estava
desatualizado, fora do escopo original da tarefa, mas sinalizado em vez de ignorado).
