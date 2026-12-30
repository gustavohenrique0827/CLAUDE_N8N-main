# Anti-Patterns — Code Review

## 1. Aprovar com ressalva um risco de segurança/isolamento

**Sintoma**: comentário do tipo "pode corrigir depois" sobre segredo exposto ou filtro de tenant
controlável pelo modelo.
**Problema**: um risco de segurança "aprovado com ressalva" na prática nunca é corrigido depois —
vira débito silencioso que só aparece quando já causou dano.
**Correção**: risco de segurança/isolamento é sempre bloqueio, sem exceção de prazo.

## 2. Comentário sem correção sugerida

**Sintoma**: "isso está errado" sem explicar o quê ou como corrigir.
**Problema**: obriga quem recebe a adivinhar ou perguntar de volta, dobrando o tempo de revisão e
gerando frustração desnecessária.
**Correção**: todo comentário de bloqueio inclui a correção esperada, mesmo que resumida.

## 3. Revisão focada só em estilo

**Sintoma**: comentários extensos sobre nomenclatura/formatação, silêncio sobre segredo exposto
ou ausência de tratamento de erro.
**Problema**: prioridade invertida — o que menos importa recebe mais atenção do que o que mais
importa.
**Correção**: sempre priorizar risco real (segurança, isolamento, comportamento incorreto) antes
de qualquer comentário de estilo.

## 4. Diff misturando escopos aprovado sem sinalização

**Sintoma**: refatoração e feature nova no mesmo diff, revisado como um bloco só.
**Problema**: impossível aplicar o critério certo a cada parte — refactor exige "nenhum
comportamento mudou", feature exige "comportamento novo está correto"; misturados, nenhum dos
dois pode ser verificado com confiança.
**Correção**: pedir separação em dois diffs antes de avaliar o mérito de qualquer um.

## 5. Aprovar workflow N8N sem `validate_workflow`

**Sintoma**: aprovação baseada só em olhar o canvas exportado, sem rodar validação estrutural.
**Problema**: erro estrutural (nó mal configurado, expressão quebrada) passa despercebido até a
execução real falhar.
**Correção**: `n8n_validate_workflow` sempre antes de qualquer aprovação de mudança de workflow.

## 6. Ignorar decisão já registrada

**Sintoma**: aprovar uma mudança que reverte silenciosamente uma decisão de `context/decisions.md`
(ex: reintroduzir Evolution API depois de D2) sem perceber ou sem exigir justificativa.
**Problema**: decisões já resolvidas voltam a ser discutidas ou revertidas por acidente,
desperdiçando o trabalho de tê-las decidido.
**Correção**: checar `context/decisions.md` antes de aprovar qualquer mudança que pareça
contradizer uma decisão registrada; exigir justificativa explícita se for intencional.

## 7. Tom pessoal em vez de técnico

**Sintoma**: comentário dirigido à pessoa ("você sempre esquece isso") em vez do código ("esta
função não trata o caso de X").
**Problema**: gera reação defensiva, prejudica a qualidade do diálogo técnico e a chance de o
feedback ser bem recebido.
**Correção**: todo comentário foca no código/comportamento, nunca em quem o escreveu.

## 8. Decisão de revisão deixada implícita

**Sintoma**: revisão termina com uma lista de comentários mas sem dizer claramente se está
aprovado, aprovado com ressalva, ou bloqueado.
**Problema**: quem escreveu a mudança não sabe se pode prosseguir, gerando ida e volta
desnecessária.
**Correção**: toda revisão fecha com uma decisão explícita e nomeada.

## 9. Revisão que não confirma teste do caminho de erro

**Sintoma**: aprovação de mudança que só demonstra o caminho feliz funcionando.
**Problema**: o caminho de erro é onde o sistema mais provavelmente vai falhar de forma
silenciosa (ex: `DataState<T>` fabricando dado).
**Correção**: exigir evidência de que o caminho de erro foi exercitado antes de aprovar — ver
[[../qa/SKILL]].

## 10. Bloqueio genérico sem lista específica de correção

**Sintoma**: "bloqueado, tem vários problemas" sem listar quais.
**Problema**: quem recebe não sabe o que precisa mudar para reenviar — gera nova rodada de
revisão só para descobrir a lista.
**Correção**: todo bloqueio vem com lista específica e acionável do que precisa mudar.
