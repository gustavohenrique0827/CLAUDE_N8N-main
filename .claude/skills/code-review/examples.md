# Examples — Code Review

## 1. Comentário sem correção vs. comentário acionável

**Ruim**: "isso está errado, corrige." — não diz o quê nem como. **Bom**: "isso expõe
`WAHA_API_KEY` no log de erro (`pino`) quando a chamada ao WAHA falha — mover para logar só o
código de status, nunca o header completo da requisição." **Por quê importa**: um comentário que
não explica a correção obriga quem escreveu a adivinhar ou perguntar de volta, dobrando o tempo
da revisão.

## 2. Aprovar com ressalva um risco de isolamento

**Ruim**: "o filtro de tenant está usando `$fromAI`, mas pode aprovar e corrigir na próxima —
não é bloqueante." **Bom**: bloquear a entrega até o filtro estar hardcoded
(`tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`), sem exceção de prazo — porque este é
exatamente o tipo de controle que D4 ([[../../context/decisions]]) trata como não-negociável.
Segurança/isolamento nunca é "ressalva para depois".

## 3. Diff misturando refactor com feature nova

**Ruim**: um PR (hipotético) reorganiza a estrutura de pastas do `backend` e, no mesmo diff,
adiciona uma rota nova — avaliar os dois juntos torna impossível isolar o que quebrou se algo
falhar depois. **Bom**: pedir a separação em dois diffs antes de entrar no mérito de qualquer um
— refatoração se avalia pelo critério "nenhum comportamento observável mudou"
([[../refactoring/anti-patterns]]), feature nova se avalia por corretude funcional; misturados,
nenhum dos dois critérios pode ser aplicado com confiança.

## 4. Revisão de workflow N8N sem `validate_workflow`

**Ruim**: revisar só olhando o canvas exportado (`get_workflow`) e aprovar porque "parece certo".
**Bom**: rodar `n8n_validate_workflow` antes de qualquer aprovação, e ler os achados via
`n8n-validation-expert` para distinguir warning real de falso positivo — aprovação sem essa
etapa é opinião visual, não revisão.

## 5. Revisão focada só em estilo, ignorando risco real

**Ruim**: uma revisão comenta extensivamente sobre nomenclatura de variável e formatação, mas não
percebe que a mudança loga o corpo completo de uma requisição autenticada. **Bom**: priorizar
sempre risco de segurança/isolamento antes de qualquer comentário de estilo — se o tempo de
revisão é limitado, estilo é o primeiro item a ser deixado de lado, nunca segurança.

## 6. Mudança que contradiz decisão registrada sem justificativa

**Ruim**: um workflow novo usa Evolution API para WhatsApp "porque já tinha a credencial", sem
perceber que D2 ([[../../context/decisions]]) já decidiu WAHA como padrão. **Bom**: a revisão
identifica a contradição, cita a decisão registrada, e pede justificativa explícita antes de
aprovar uma reversão — nunca aprova silenciosamente algo que contraria uma decisão já tomada.
