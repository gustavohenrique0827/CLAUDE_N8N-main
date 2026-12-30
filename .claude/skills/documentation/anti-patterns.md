# Anti-padrões — Documentation

Cada item: nome, sintoma, problema, correção. Ver [[SKILL.md]] para o resumo e
[[best-practices.md]] para o contraponto positivo.

## 1. Documentar aspiração como realidade

**Sintoma**: um README, comentário ou seção de `context/` descreve um módulo do roadmap
("JARVIS Memory System", "Knowledge Engine" com RAG completo) no mesmo tom afirmativo usado para
o que está de fato construído.

**Problema**: quebra a confiança de que `context/` reflete o estado real — a mesma falha que D8
existe para prevenir no `jarvis-os/`, agora aplicada à escrita. Alguém (ou o próprio Claude, em
sessão futura) toma decisões assumindo uma capacidade que não existe.

**Correção**: todo texto sobre módulo planejado usa a mesma rotulagem explícita de
[[../../context/roadmap.md]] — "spec recebida, NÃO construído", com o bloqueio real nomeado.

## 2. Comentário que parafraseia o código

**Sintoma**: `// incrementa o contador` acima de `contador++`, ou `// retorna o resultado` acima
de um `return`.

**Problema**: não adiciona informação — remove-lo não perde nada que o código já não diga. Gera
ruído que dificulta encontrar os comentários que de fato importam (os que explicam "por quê").

**Correção**: aplicar o teste de remoção — se remover o comentário não perde informação, ele não
deveria existir (ver exemplo 3 em [[examples.md]]).

## 3. Duplicar `context/` dentro de uma skill

**Sintoma**: uma skill nova copia trechos de [[../../context/architecture.md]] ou
[[../../context/stack.md]] para dentro do próprio `SKILL.md`, em vez de referenciar com `[[nome]]`.

**Problema**: viola a regra de não-duplicação da biblioteca — uma mudança de arquitetura real
passaria a exigir editar `context/` **e** a skill duplicada, com risco real de as duas divergirem
silenciosamente.

**Correção**: sempre referenciar `[[../../context/nome]]`, nunca copiar o conteúdo.

## 4. Roadmap desatualizado após conclusão

**Sintoma**: um módulo listado como "planejado, NÃO construído" em `context/roadmap.md` já foi, na
prática, construído ou iniciado, mas o roadmap não foi atualizado.

**Problema**: qualquer decisão futura baseada no roadmap (inclusive "confirmar escopo antes de
construir", regra D9) fica baseada em informação errada.

**Correção**: atualização de `context/roadmap.md` é parte obrigatória do mesmo lote de mudança que
conclui, inicia, ou desbloqueia um item — nunca uma tarefa separada "para depois".

## 5. Decisão major registrada só verbalmente

**Sintoma**: uma decisão estrutural grande e reversível (ex: escolha de tecnologia para o event
bus do V3) é discutida e decidida em conversa, mas nunca vira uma entrada em
`context/decisions.md` nem um ADR.

**Problema**: a decisão fica vulnerável a ser "reaberta" sem que ninguém lembre o porquê original,
ou pior, contradita silenciosamente em uma sessão futura por falta de registro.

**Correção**: toda decisão relevante (pelo menos a linha curta contexto→decisão→porquê) é
registrada no mesmo momento em que é tomada — ver decisões D1-D10 existentes como padrão.

## 6. Nome de nó técnico em vez de nome de domínio

**Sintoma**: nós N8N mantidos com nome padrão gerado (`IF1`, `Code2`, `HTTP Request1`) em
workflows do G-TECH AI OS.

**Problema**: o nome do nó é a primeira (e às vezes única) documentação visível ao abrir um
workflow — nome técnico não comunica a lógica de negócio, aumentando o tempo de qualquer revisão
ou debugging futuro.

**Correção**: renomear todo nó tocado para refletir o que ele faz no domínio (ver exemplo 5 em
[[examples.md]]).

## 7. Drift entre documentação e mudança

**Sintoma**: a atualização da documentação (README, `context/`, comentário) é feita muito depois
da mudança de código/workflow que ela descreve — às vezes nunca.

**Problema**: cria uma janela onde a documentação mente sobre o estado real, com risco crescente
de nunca ser corrigida (a mudança segue, a doc fica presa no passado).

**Correção**: tratar atualização de documentação como parte do mesmo lote de entrega da mudança,
nunca como item de backlog separado.

## 8. Misturar múltiplas decisões em uma entrada

**Sintoma**: uma única entrada de `context/decisions.md` tenta registrar duas decisões
independentes (ex: escolha de Redis **e** decisão de pilotar CMO primeiro) sob o mesmo número.

**Problema**: dificulta referenciar uma decisão específica depois (`[[decisions]]` D5 vs D6
precisam ser individualmente citáveis), e mistura porquês diferentes em um único bloco de texto.

**Correção**: uma decisão por entrada, mesmo que relacionadas (ver como D5 e D6 do V3 são
entradas separadas, apesar de fazerem parte do mesmo spec recebido).

## 9. Inventar sinônimo de terminologia de domínio

**Sintoma**: um documento novo chama a "Diretoria Executiva" de "C-level team", ou o "Axis" de
"banco principal", em vez dos termos fixos do projeto.

**Problema**: fragmenta a terminologia usada para buscar/referenciar conceitos — quebra a
capacidade de grep/busca textual confiável através da biblioteca inteira.

**Correção**: sempre usar a terminologia exata fixada em [[../../context/architecture.md]].

## 10. Vazamento de segredo em exemplo

**Sintoma**: um comentário, README ou exemplo de documentação inclui uma credencial real (mesmo
que "só para ilustrar"), incluindo um ID de credencial N8N que poderia ser usado para inferir
qual é qual.

**Problema**: viola a regra de segurança mais básica do projeto — "nunca expor API keys ou
segredos em resposta, log, comentário ou workflow exportado" (`CLAUDE.md` raiz).

**Correção**: exemplos usam placeholder genérico (`SUA_API_KEY`), nunca um valor real, mesmo
parcialmente mascarado.

## 11. README duplicando conteúdo de outro documento de referência

**Sintoma**: `jarvis-os/README.md` reescreve a lista completa de variáveis de ambiente que já está
em `.env.example` e em `context/stack.md`.

**Problema**: três lugares para manter sincronizados sempre que uma variável nova é adicionada —
alto risco de divergência silenciosa.

**Correção**: README referencia o arquivo fonte (`jarvis-os/.env.example` é "a lista definitiva",
conforme `context/stack.md`) em vez de reescrever a lista.

## 12. ADR criado para toda decisão pequena

**Sintoma**: decisões triviais (ex: nome de uma variável) recebem um ADR completo em
`templates/adr.md`, com seções de alternativas consideradas e consequências.

**Problema**: infla o custo de documentar decisões pequenas, e dilui a atenção dada aos ADRs que
de fato importam — o oposto do princípio KISS aplicado a documentação.

**Correção**: reservar ADR completo para decisão genuinamente grande e reversível; o resto cabe em
uma linha de `context/decisions.md`.
