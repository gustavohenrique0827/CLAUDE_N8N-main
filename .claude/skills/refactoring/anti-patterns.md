# Anti-padrões — Refactoring

Cada item: nome, sintoma que denuncia, por que é problema, correção. Ver [[SKILL.md]] para o
resumo e [[best-practices.md]] para o contraponto positivo.

## 1. Refactor + feature no mesmo lote

**Sintoma**: o diff mistura renomeação/reorganização com um `if` novo que trata um caso que não
existia antes.

**Por que é problema**: torna impossível isolar "isso quebrou por causa da reorganização" de
"isso quebrou por causa da lógica nova" quando algo dá errado. O risco dos dois tipos de mudança
se combina em vez de ficar isolado.

**Correção**: separar em duas entregas sequenciais — refactor primeiro, validado sozinho; feature
depois, sobre a base já reorganizada.

## 2. Big bang refactor

**Sintoma**: uma única mudança grande toca dezenas de nós/arquivos, sem pontos de verificação
intermediários, entregue como "pronto" de uma vez.

**Por que é problema**: sem baseline nem validação por etapa, uma regressão introduzida no início
do processo só é percebida (se for) no final, quando já está enterrada sob todas as mudanças
seguintes — debugging vira arqueologia.

**Correção**: quebrar em passos pequenos e independentemente reversíveis, validando a cada passo
(ver [[checklist.md]], Fase 2).

## 3. Editar workflow ativo sem desativar

**Sintoma**: um workflow com status `active` é editado diretamente no canvas enquanto pode
receber execuções reais.

**Por que é problema**: uma execução em andamento ou disparada durante a edição pode rodar contra
um estado parcial/inconsistente do workflow — comportamento indefinido em produção, com dados
reais (financeiro, leads, mensageria).

**Correção**: desativar → editar → validar → reativar, sempre, conforme
`context/coding-standards.md`.

## 4. Mudar o esqueleto arquitetural obrigatório como "limpeza"

**Sintoma**: um refactor de sub-workflow começa a remover o nó `Set "Return"` "porque o Agent já
retorna `output` direto" ou muda o `Execute Workflow Trigger` de "Define Below" para outro modo.

**Por que é problema**: o esqueleto `Execute Workflow Trigger → AI Agent → Set "Return"` é decisão
arquitetural fixa (D1), não escolha de estilo — existe por uma restrição técnica real do N8N
(Agent não pode alimentar `ai_tool` de outro Agent). Alterá-lo sob o rótulo de refactor pula o
processo de decisão arquitetural que essa mudança de fato exige.

**Correção**: qualquer mudança no esqueleto vai para `software-architect`, com confirmação
explícita do usuário — nunca é feita incidentalmente.

## 5. Validação por leitura visual

**Sintoma**: a justificativa de "está correto" é "eu li o código/canvas e parece equivalente".

**Por que é problema**: leitura visual não captura edge cases não óbvios (campo `null`, item
vazio, erro silencioso tratado por um `if` sem comentário). É a causa mais comum de regressão
"invisível" em refactors deste tipo de projeto, que não tem suite de testes automatizada.

**Correção**: sempre comparar contra baseline de execução real — ver Fase 1 e Fase 3 de
[[checklist.md]].

## 6. Rename de campo de contrato sem atualizar consumidores

**Sintoma**: um campo em `Set "Return"`, em um tipo de `packages/shared`, ou em um payload
Socket.io muda de nome num commit/edição que não toca os consumidores.

**Por que é problema**: quebra silenciosa — o consumidor recebe `undefined` em vez de erro
explícito. Em um Agent, isso frequentemente produz alucinação compensatória em vez de falha
visível (ver exemplo 3 em [[examples.md]]).

**Correção**: produtor e todos os consumidores atualizados atomicamente no mesmo lote, ou
período de transição com os dois nomes coexistindo.

## 7. Abstração especulativa nova

**Sintoma**: no meio de um refactor de limpeza, surge uma classe/helper/sub-workflow genérico
"para reuso futuro", sem um segundo caso de uso real hoje.

**Por que é problema**: viola a regra explícita do projeto — "simplicidade antes de generalização"
(`context/coding-standards.md`) — e aumenta a superfície de manutenção sem benefício comprovado,
o mesmo raciocínio por trás de D7 (não construir especialista sem capacidade real).

**Correção**: extrair abstração só no segundo uso real comprovado, não no primeiro refactor.

## 8. Reescrever em vez de mover

**Sintoma**: dividir uma função/Code node grande é feito reescrevendo a lógica "de forma mais
elegante" em vez de recortar o código existente para os novos locais.

**Por que é problema**: reescrita livre reintroduz risco de bug em código que já funcionava —
o objetivo de um refactor de extração é preservar comportamento por construção, o que só
acontece com corte literal, não com reescrita paralela.

**Correção**: mover código linha a linha para a nova estrutura; só reescrever depois, como uma
segunda tarefa explicitamente rotulada como melhoria de comportamento/estilo.

## 9. Confundir "simplificar prompt" com refactor estrutural

**Sintoma**: pedido de "deixar o prompt do Agent mais limpo/direto" tratado com o mesmo processo
de um refactor de código — sem validação de resposta do modelo.

**Por que é problema**: prompt é comportamento, não estrutura. Qualquer edição de texto de
system prompt altera a distribuição de respostas do modelo — não existe "refactor puro" de
prompt.

**Correção**: tratar como mudança de comportamento (ver exemplo 4 em [[examples.md]]), validada
com amostra de perguntas reais e aprovação do usuário, não com comparação byte-a-byte.

## 10. Ignorar o estado de ativação após editar

**Sintoma**: workflow que estava ativo antes de uma edição fica inativo depois (ou vice-versa),
sem que isso tenha sido intenção explícita.

**Por que é problema**: workflows do G-TECH AI OS nascem inativos por padrão e ativação é decisão
explícita do usuário (`context/coding-standards.md`) — mudar esse estado como efeito colateral de
um refactor viola essa regra em ambas as direções (ativar sem pedir, ou desativar e esquecer de
reativar algo que estava em produção).

**Correção**: registrar o estado de ativação antes de editar e restaurá-lo explicitamente ao
final, confirmando com o usuário se algo mudou.

## 11. Refatorar sem mapear todos os consumidores em N8N

**Sintoma**: um sub-workflow é alterado assumindo que só um workflow pai o consome, quando na
verdade está wired como ferramenta em mais de um (comum em Gerências compartilhadas entre
diretores, ou bots de pesquisa usados por mais de um workflow).

**Por que é problema**: a mudança pode ficar correta para o consumidor testado e quebrar
silenciosamente para o consumidor não verificado.

**Correção**: usar `n8n_list_workflows`/busca de referência ao ID do workflow-alvo para mapear
*todos* os pais antes de mudar seu contrato de entrada/saída.

## 12. Tratar ausência de testes como licença para pular verificação

**Sintoma**: "não tem teste automatizado mesmo, então só vou revisar visualmente e seguir."

**Por que é problema**: inverte a lógica correta — a ausência de rede de segurança automatizada é
razão para ser *mais* rigoroso na verificação manual (baseline + reexecução), não menos.

**Correção**: seguir a Fase 1 e Fase 3 de [[checklist.md]] à risca justamente porque não há
suite de testes cobrindo a regressão por você.
