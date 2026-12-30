# Exemplos — Debugging

Casos comentados com o porquê da investigação, não só o "achei o bug". Contexto: G-TECH AI OS
(N8N) e `jarvis-os/` (TS). Ver [[SKILL.md]] para o processo geral.

## 1. "Churn risk" genérico no CRM & Customer Intelligence (bug vs. limitação honesta)

**Sintoma reportado**: perguntado sobre risco de cancelamento de um cliente específico, o agente
CRM & Customer Intelligence (`5MlfthZSTpkhLii0`) sempre responde algo genérico e vago, nunca cita
o cliente pelo nome.

**Investigação**: `get_execution` na chamada real ao nó `supabaseTool` sobre `clientes` mostra
retorno vazio (`[]`) — não erro, retorno vazio válido. Checagem em [[../../context/architecture.md]]
confirma: a tabela `clientes` existe no schema Axis mas está vazia hoje; só `finance_entries` e
`dev_sprint_tasks` têm dado real.

**Conclusão**: não é bug. É o sistema respondendo genericamente porque não há dado real para
citar — comportamento correto sob o princípio de honestidade de estado (D8,
[[../../context/decisions.md]]). Um agente que "inventasse" um nome de cliente para parecer mais
útil seria o bug real.

**Ação correta**: comunicado ao usuário como limitação de dado (item bloqueado do roadmap —
"JARVIS CRM & Customer Intelligence System" em [[../../context/roadmap.md]]), não como bug
corrigido.

## 2. Sub-workflow retorna campo que o Agent pai não lê (ruim vs. bom)

**Sintoma**: uma Gerência responde ao diretor pai com uma alucinação plausível em vez de repassar
a resposta real do especialista.

### Versão ruim

Hipótese assumida sem checar: "o modelo do Agent pai deve estar ignorando a ferramenta". Correção
aplicada: reforçar no prompt do Agent pai "sempre use o resultado da ferramenta literalmente".
Sintoma volta a aparecer na próxima sessão de conversa.

**Por que é ruim**: nenhuma evidência de execução real foi coletada. A hipótese não foi testada
isoladamente — foi "consertada" no nível errado (prompt) sem checar o nível certo (contrato de
dado entre os nós).

### Versão boa

1. `get_execution` na chamada `toolWorkflow` mostra que o sub-workflow retornou
   `{ resposta: "..." }`, mas o prompt do Agent pai referencia `$json.output`.
2. Hipótese específica: "o Agent pai não encontra o campo `output` porque o sub-workflow retorna
   `resposta`" — testável isoladamente.
3. Confirmado: campo renomeado em uma edição anterior sem atualizar o consumidor (exatamente o
   anti-padrão 6 de [[../refactoring/anti-patterns.md]]).
4. Correção mínima: renomear de volta o campo no `Set "Return"` do filho (ou ajustar a referência
   no pai) — escolha entre os dois documentada com o motivo em `context/decisions.md`.
5. Reexecução da mesma pergunta confirma resposta real, não alucinada.

**Porquê a diferença importa**: a causa raiz estava um nível abaixo do sintoma (contrato de dado,
não comportamento do modelo) — só a evidência de execução real revelou isso.

## 3. Erro de tipo "corrigido" com `as any` (ruim)

**Sintoma**: build de `backend` falha com erro de tipo ao processar payload recebido do webhook
do N8N.

**O que foi feito de errado**: `as any` aplicado na linha do erro, build passa a compilar.

**Por que é grave**: o erro de tipo existia porque o payload real do N8N não bate com o tipo
esperado em `packages/shared` — pode ser um campo opcional que às vezes não vem, ou uma mudança
não documentada no formato de saída de um workflow. `as any` esconde o sintoma sem investigar a
causa, e remove a proteção de `strict` mode exatamente no ponto de fronteira onde
`context/coding-standards.md` exige validação `zod`.

**Correção correta**: reproduzir o payload real (capturar via `get_execution` do workflow que
dispara o webhook), comparar campo a campo com o tipo esperado, e ou (a) corrigir o tipo para
refletir a realidade (campo opcional), ou (b) adicionar validação `zod` explícita que rejeita o
payload malformado com erro claro — nunca silenciar com `any`.

## 4. Dashboard mostrando `stale` quando deveria mostrar `live` (bom)

**Sintoma**: painel financeiro no `jarvis-os/` mostra estado `stale` mesmo pouco depois de uma
atualização real no Axis.

**Investigação**: reprodução determinística — disparar uma leitura manual do endpoint que serve
o painel financeiro, comparando timestamp retornado com o de uma consulta direta ao Supabase.
Hipótese 1 (cache do backend com TTL longo demais) testada isoladamente: reduzir o TTL para 0
temporariamente e observar se o estado muda para `live` — confirma a hipótese.

**Causa raiz**: TTL de cache configurado para um valor pensado para outro painel (marketing, dado
menos volátil), copiado sem ajuste para o painel financeiro.

**Correção mínima**: TTL do painel financeiro ajustado para seu próprio valor, sem tocar no TTL
dos outros painéis. Reexecução confirma `live` no tempo esperado, e os outros painéis continuam
com o comportamento original (verificação de regressão adjacente).

## 5. Falha silenciosa em execução agendada (Autonomous Daily Briefing)

**Sintoma reportado**: mensagem diária via WAHA (`[G-TECH AI OS] Autonomous Daily Briefing`,
`PHNFgO6z3ZaG7fBs`) não chegou em um dia específico, sem erro visível reportado por Gustavo.

**Investigação**: `n8n_executions` filtrado por esse workflow no dia em questão mostra uma
execução com status de erro no nó HTTP Request para `{WAHA_URL}/api/sendText` — o erro existia,
só não foi visto porque não havia notificação de falha configurada.

**Causa raiz real**: timeout da API WAHA naquele horário específico (evidência: `get_execution`
mostra erro de timeout, não erro de payload).

**Correção**: aqui a investigação de causa raiz é só metade do trabalho — a skill líder da
correção de "sem notificação de falha visível" passa a ser `n8n-error-handling` (skill global),
já que é sobre adicionar tratamento de erro ao workflow, não mais sobre encontrar a causa. Ver
[[resources.md]] para quando fazer essa transição de skill.

## 6. Condição de corrida em Code node "Run Once for All Items" (bom)

**Sintoma**: um Code node que agrega respostas de múltiplos itens produz resultado inconsistente
entre execuções com o mesmo input.

**Investigação**: hipótese simples testada primeiro (dado de entrada diferente entre execuções) —
descartada comparando `get_execution` das duas execuções, input idêntico confirmado. Hipótese
seguinte (ordem de processamento não determinística dentro do Code node) testada isolando o nó:
rodar o mesmo array de entrada 5 vezes localmente fora do N8N — resultado varia, confirmando que
a lógica de agregação depende de ordem não garantida (`Object.keys` sem sort explícito).

**Correção mínima**: adicionar ordenação explícita antes da agregação, seguindo os padrões de
`n8n-code-javascript` (skill global) para modo "Run Once for All Items" — não reescrever a lógica
de agregação inteira, só fixar a fonte real da não-determinismo.
