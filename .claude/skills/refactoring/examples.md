# Exemplos — Refactoring

Casos comentados com o porquê da decisão, não só o "antes/depois". Contexto: G-TECH AI OS
(N8N) e `jarvis-os/` (TS). Ver [[SKILL.md]] para o processo geral.

## 1. Extrair sub-workflow de formatação repetida (bom)

**Situação**: três workflows de Gerência (Comercial `6E9sNWQauFkSnHYF`, Marketing
`lNw04Y6uwuHYISLR`, Financeira `dKKqBO6QsI9IxOQt`) têm, cada um, um Code node quase idêntico que
formata a resposta final antes do `Set "Return"` — remove markdown excedente, trunca a mais de
2000 caracteres, adiciona um cabeçalho com o nome da gerência.

**Por que refatorar**: a mesma correção de bug (ex: truncamento cortando no meio de uma palavra)
teria que ser replicada em 3+ lugares manualmente, com risco real de divergência silenciosa —
sintoma clássico de DRY violado em ambiente sem testes automatizados.

**Como foi feito**:
1. Baseline: capturada uma execução real de cada um dos três workflows (via
   `n8n_executions`/`get_execution`) com uma pergunta de teste fixa, guardando o `$json` de saída
   exato.
2. Criado sub-workflow `[G-TECH AI OS] Util - Formatar Resposta Gerência`, seguindo
   [[../n8n-subworkflows]] (skill global) — `Execute Workflow Trigger (Define Below: texto,
   nomeGerencia)` → Code node com a lógica extraída literalmente (não reescrita) → `Set "Return"`.
3. Cada um dos três workflows pai teve seu Code node substituído por um nó `Execute Workflow`
   chamando o novo sub-workflow, com os mesmos parâmetros de entrada.
4. Reexecução das mesmas três perguntas de teste — saída byte-a-byte idêntica à baseline.
5. Só depois disso os três Code nodes duplicados foram removidos.

**Porquê essa ordem importa**: o sub-workflow novo foi validado *antes* de remover o código
antigo, então em nenhum momento produção ficou sem uma versão funcional. Isso é o equivalente em
N8N de "strangler fig" — nunca há um estado intermediário quebrado.

## 2. Dividir Code node de 80 linhas (ruim vs. bom)

**Situação**: um Code node num workflow de Inteligência de Dados mistura parsing de resposta de
API externa, uma regra de negócio (classificar lead por faixa de valor) e formatação de log —
tudo em uma função de 80 linhas, sem comentários.

### Versão ruim

O engenheiro reescreve a função inteira "de forma mais elegante", usando destructuring e um
switch em vez dos `if`s originais. No processo, um `if (valor === null) continue` que tratava um
edge case de dado ausente da API some — não estava comentado, não havia teste que cobrisse esse
caso, e a nova versão "parecia" cobrir tudo.

**Por que é ruim**: isso não é refatoração — é reescrita sem preservação de comportamento. O
sintoma só aparece semanas depois, quando um lead sem campo `valor` (que antes era ignorado
silenciosamente e correto) passa a quebrar a classificação e produz uma categoria errada exposta
ao usuário. Nenhuma baseline foi capturada, então não havia como notar a regressão no momento do
refactor.

### Versão boa

O mesmo objetivo (separar responsabilidades) alcançado assim:
1. Baseline: 5 execuções reais anteriores capturadas, incluindo uma que tem o campo `valor`
   ausente (encontrada revisando `list_executions` com filtro de erro/sucesso misto).
2. A função de 80 linhas é dividida em três, com **corte de linha literal** — nenhuma lógica
   reescrita, só movida: `parsearRespostaAPI()`, `classificarPorValor()`,
   `logarClassificacao()`.
3. Cada uma nomeada pelo que faz no domínio, não pelo tipo técnico.
4. As 5 execuções de baseline (incluindo o edge case) reexecutadas contra a nova versão — saída
   idêntica confirmada, edge case preservado porque o `if` de guarda foi movido, não reescrito.

**Porquê a diferença importa**: a versão boa trata "parece mais limpo" como hipótese a validar,
não como resultado. O corte literal de código preserva comportamento por construção; reescrita
livre não.

## 3. Renomear campo de contrato sem atualizar consumidor (ruim)

**Situação**: um sub-workflow de especialista tem seu `Set "Return"` alterado de `resposta` para
`output`, porque "output" é mais consistente com o campo que o nó Agent produz nativamente
(`$json.output`).

**Por que é um erro grave**: o Agent do workflow pai (que chama este sub-workflow via
`toolWorkflow`, conforme o padrão fixo do D1 em [[../../context/decisions.md]]) tem, no seu
prompt ou na lógica de leitura do resultado da ferramenta, uma referência a `$json.resposta`.
Depois da mudança, essa referência retorna `undefined`. O LLM do Agent pai, ao ver uma ferramenta
retornar vazio, frequentemente **compensa gerando uma resposta plausível própria** em vez de
reportar erro — o pior tipo de falha: silenciosa e convincente.

**Correção**: qualquer mudança em nome de campo de contrato (`Set "Return"` de um sub-workflow,
tipo em `packages/shared`, formato de payload Socket.io) exige, antes de aplicar:
- Busca por todo consumidor do campo (outros workflows via `toolWorkflow`, componentes React que
  leem o payload).
- Atualização atômica de produtor e todos os consumidores no mesmo lote de mudança — nunca um
  antes do outro em produção.
- Se não é possível atualizar tudo atomicamente (ex: múltiplos workflows independentes), manter
  os dois nomes de campo por um período de transição em vez de um rename único.

## 4. Refatoração vs. mudança de comportamento disfarçada (ruim)

**Situação**: pedido do usuário: "refatora o prompt do CMO AI para ficar mais direto".

**Por que isso não é refactoring puro**: o system prompt de um Agent é comportamento, não
estrutura — qualquer edição nele muda como o modelo responde, o que é uma mudança observável por
definição, mesmo que a intenção seja "só limpeza de texto".

**Como tratar corretamente**: a tarefa é rotulada e comunicada ao usuário como ajuste de
comportamento, não como refactor. Isso muda o processo de validação — em vez de "comparar
byte-a-byte com a baseline", o critério de sucesso vira "o novo prompt produz respostas que o
usuário considera mais diretas", validado com uma amostra de perguntas reais e feedback explícito
do usuário, não com comparação automática.

## 5. Refactor TypeScript preservando `DataState<T>` (bom)

**Situação**: um hook React em `frontend/` que busca dados financeiros do backend tem lógica de
loading/error/data espalhada em três `useState` separados, difícil de seguir.

**Como foi feito**: consolidado em um único estado tipado `DataState<FinanceSnapshot>` — o tipo
que já é o contrato obrigatório do projeto (D8, [[../../context/decisions.md]]) — em vez de
inventar um novo formato de estado local. A refatoração não criou um formato de dado alternativo;
ela **adotou mais rigorosamente** o formato que já era obrigatório. Validação: build + typecheck
limpos, mais o smoke test manual que já existe no projeto confirmando que uma fonte inacessível
ainda produz `status: "error", data: null` — o mesmo invariante testado antes do refactor.

**Porquê é o exemplo certo de "refatorar em direção ao padrão"**: um refactor bom neste projeto
frequentemente significa *remover* uma variação ad-hoc e alinhar ao padrão já decidido, em vez de
inventar uma abstração nova.

## 6. Consolidação de workflows (contexto histórico real — D1)

**Situação real documentada**: um pedido anterior de "consolidar os 24 workflows do G-TECH AI OS
em um só" foi avaliado como refatoração estrutural de grande porte.

**Por que foi recusado como estava proposto**: N8N não permite que a saída de um nó Agent
(`main`) alimente a entrada `ai_tool` de outro Agent no mesmo canvas — fisicamente não há como
"consolidar" sem perder a capacidade de tool-calling dinâmico entre agentes. O pedido foi
atendido apenas como rebranding de nomes, sem mudar a estrutura sub-workflow-por-agente.

**Lição geral**: nem todo pedido de "simplificar/consolidar" é uma refatoração viável — às vezes
a estrutura atual existe por uma restrição técnica real, não por acidente histórico. Antes de
aceitar um pedido de consolidação, verificar se a restrição que gerou a estrutura atual ainda se
aplica.
