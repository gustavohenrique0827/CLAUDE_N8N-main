# Best Practices — Documentation

Práticas consagradas, cada uma com a justificativa aplicada a este projeto. Ver
[[anti-patterns.md]] para o contraponto negativo e [[examples.md]] para casos completos.

## 1. Formato contexto→decisão→porquê para toda decisão

Toda entrada de `context/decisions.md` segue exatamente esse formato de três partes.
**Justificativa**: é curto o suficiente para ser lido em segundos antes de reabrir uma discussão,
e completo o suficiente (o "porquê") para tornar a decisão defensável sem precisar reconstruir o
raciocínio original — ver D1-D10 como padrão real já em uso.

## 2. Atualizar documentação no mesmo lote da mudança

`context/decisions.md` e `context/roadmap.md` são atualizados junto com a mudança que os motiva,
nunca como tarefa adiada. **Justificativa**: documentação escrita depois, em lote separado, tem
taxa alta de nunca acontecer (a atenção já foi para a próxima tarefa) — ver a regra "Como
documentar" do `CLAUDE.md` da biblioteca.

## 3. Referenciar, nunca duplicar

Toda informação que já existe em `context/` ou `standards/` é citada com `[[nome]]` de qualquer
outro lugar que precise dela. **Justificativa**: garante que uma mudança de arquitetura real exija
editar um único arquivo, não caçar cópias espalhadas — a regra de não-duplicação central desta
biblioteca.

## 4. ADR completo só para decisão grande e reversível

Decisões simples cabem em uma linha; decisões que afetam múltiplos componentes futuros e têm
alternativas reais de trade-off merecem `templates/adr.md`. **Justificativa**: reserva o esforço
de documentação detalhada para onde ele paga dividendo real — decisões pequenas documentadas
com o mesmo peso diluem a atenção dada às que importam.

## 5. Comentário de código só para "por quê"

Um comentário sobrevive apenas se explica uma decisão não óbvia — nunca se apenas parafraseia a
linha de código. **Justificativa**: código autoexplicativo não precisa de tradução linha a linha;
comentários que fazem isso viram ruído que esconde os comentários que de fato carregam
informação nova.

## 6. Nomear nó N8N pelo domínio, sempre

Todo nó tocado em uma tarefa é renomeado para refletir sua função de negócio, não o nome técnico
padrão. **Justificativa**: em um projeto de usuário único sem outro engenheiro revisando, o nome
do nó é frequentemente a única documentação lida antes de uma decisão de manutenção — mesmo
raciocínio de [[../refactoring/best-practices.md]], item 7.

## 7. Honestidade de estado em toda descrição de capacidade

Nenhum documento descreve um módulo do roadmap como funcional além do que de fato está construído
— stubs são descritos como stubs. **Justificativa**: mesmo princípio de D8 (`DataState<T>`) e D7
(não fabricar especialista) aplicado à escrita — confiança em `context/` depende disso.

## 8. Cross-linking consistente com `[[nome]]`

Toda referência a outro arquivo da biblioteca usa a sintaxe `[[nome]]`, resolvendo para um arquivo
real. **Justificativa**: permite navegação confiável entre documentos e torna óbvio, ao ler
qualquer arquivo, onde encontrar o detalhe que ele não repete.

## 9. Escopo de README mínimo, delegando detalhe

Um README cobre o essencial para começar (rodar em dev), e referencia documentos especializados
(`DEPLOY_EASYPANEL.md`, `context/stack.md`) para o resto. **Justificativa**: evita que uma mudança
de versão de dependência ou processo de deploy exija editar três documentos sincronizados.

## 10. Atualizar `context/roadmap.md` a cada mudança de status

Todo item que muda de "planejado" para "em construção" ou "concluído", ou que tem seu bloqueio
resolvido/criado, gera atualização imediata do roadmap. **Justificativa**: é a fonte usada para
decidir se algo pode ser construído sem confirmação (D9) — desatualizado, ela falha exatamente no
papel que existe para cumprir.

## 11. Nunca expor segredo, nem em exemplo

Todo exemplo de documentação usa placeholder genérico, nunca uma credencial ou ID real que possa
ser usado para inferir qual credencial é qual. **Justificativa**: regra de segurança mais básica
do `CLAUDE.md` raiz — não tem exceção para "só um exemplo".

## 12. Uma decisão por entrada em `context/decisions.md`

Mesmo decisões relacionadas (ex: D5 e D6, ambas parte do spec V3) recebem entradas separadas.
**Justificativa**: permite citar uma decisão específica (`[[decisions]]` D5) sem arrastar outra
decisão não relacionada, e mantém cada porquê isolado e claro.
