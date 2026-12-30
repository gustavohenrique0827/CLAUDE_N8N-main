# Checklist — Documentation

Checklist exaustivo, usável item a item. Ver [[SKILL.md]] para o resumo e [[workflow.md]] para o
racional de cada fase.

## Fase 1 — Antes de escrever

- [ ] Verificado que a informação não existe já em `context/`, `standards/` ou em outra skill —
      busca feita antes de assumir que é conteúdo novo.
- [ ] Identificado o lugar autoritativo correto para esta informação:
  - [ ] Decisão arquitetural/processo → `context/decisions.md` (linha curta) ou ADR completo.
  - [ ] Estado real do sistema → `context/architecture.md`.
  - [ ] Item de roadmap → `context/roadmap.md`.
  - [ ] "Como fazer" reutilizável → arquivo correto dentro de uma skill (`SKILL.md`,
        `workflow.md`, etc., nunca misturado).
  - [ ] Explicação de uma linha de código não óbvia → comentário inline, não um documento externo.
- [ ] Se a decisão é grande e reversível (afeta múltiplos componentes futuros, tem alternativas
      reais de trade-off), confirmado que merece ADR completo (`templates/adr.md`), não só linha
      curta.

## Fase 2 — Durante a escrita

- [ ] Formato contexto→decisão→porquê usado para toda entrada de decisão.
- [ ] Nenhuma informação aspiracional escrita com o mesmo tom de "já implementado" — se for
      planejado, rotulado explicitamente como tal (ver `context/roadmap.md` como padrão).
- [ ] Comentários de código passam no teste "removível sem perda de informação?" — se sim, não
      escrever.
- [ ] Terminologia de domínio (JARVIS, G-TECH AI OS, Axis, WAHA, Diretoria Executiva, Gerências)
      usada exatamente como em [[../../context/architecture.md]], nenhum sinônimo novo inventado.
- [ ] Referências cruzadas (`[[nome]]`) usadas em vez de copiar trecho de outro arquivo.
- [ ] Nenhum segredo, API key, token ou credencial aparece no texto, nem em exemplo hipotético.
- [ ] Nomes de nó N8N tocados nesta tarefa refletem o domínio (ex: "Filtrar leads do tenant"), não
      o nome técnico padrão (`IF1`, `Code2`).

## Fase 3 — Antes de considerar pronto

- [ ] Se esta tarefa criou ou editou uma skill: os 8 arquivos existem, cada um com seu papel fixo,
      sem duplicação de conteúdo entre eles (checar contra a tabela de "Anatomia de uma skill" no
      `CLAUDE.md` da biblioteca).
- [ ] `context/roadmap.md` atualizado se o status de algum módulo mudou como parte desta tarefa
      (concluído, iniciado, bloqueio criado/resolvido).
- [ ] `context/decisions.md` atualizado se uma decisão arquitetural nova foi tomada nesta mesma
      tarefa (não deixado para "depois").
- [ ] Toda referência a outro arquivo da biblioteca resolve para um arquivo que de fato existe
      (nenhum link quebrado para um nome inventado).
- [ ] Revisão final de que nenhum trecho poderia ser copiado para outro projeto sem alteração —
      se puder, não está fazendo o trabalho de especificidade que deveria (regra de
      "Como revisar entregas" do `CLAUDE.md` da biblioteca).

## Fase 4 — Após a entrega

- [ ] Documentação foi atualizada no mesmo lote da mudança de código/workflow/decisão que a
      motivou — não deixada como tarefa pendente separada.
- [ ] Se a tarefa revelou que outro documento existente estava desatualizado (drift), isso foi
      sinalizado e corrigido, não ignorado por estar fora do escopo original.
- [ ] Usuário informado de onde a documentação nova/atualizada vive (caminho de arquivo exato).
