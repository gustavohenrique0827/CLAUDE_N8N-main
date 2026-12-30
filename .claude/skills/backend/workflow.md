# Workflow — Backend

## 1. Confirmar o contrato antes de codar
Verificar se o tipo de request/response/evento já existe em `packages/shared`. Se não existir,
desenhá-lo ali primeiro — nunca começar pelo handler e "descobrir" o contrato durante a
implementação.

## 2. Escrever o schema `zod` antes do handler
O schema é a especificação executável da entrada. Escrevê-lo primeiro força clareza sobre campos
obrigatórios, opcionais e formatos antes de qualquer lógica.

## 3. Identificar o(s) upstream(s) e seus modos de falha
Para cada upstream tocado (N8N, Axis, WAHA), perguntar: o que acontece se ele estiver fora do ar,
lento, ou retornar erro parcial? Mapear isso antes de escrever o `try/catch`.

## 4. Implementar o handler como relay/validação
Validar → chamar upstream → mapear resultado para o contrato de resposta. Nenhuma etapa decide
algo semântico — se uma decisão parecer necessária no meio do handler, é sinal de que ela pertence
ao N8N.

## 5. Mapear todo valor de dashboard para `DataState<T>`
Nenhum valor de fonte externa chega ao frontend "cru" — os 4 estados (`live | stale | error |
unavailable`) precisam ser alcançáveis e testados.

## 6. Auditar segredo e log
Antes de considerar o handler pronto: grep por segredo na resposta e no log que o código produz;
confirmar que erro de `axios` nunca é logado/serializado por inteiro.

## 7. Testar caminho feliz e caminho de falha
Rodar com upstream real disponível, depois simular indisponibilidade (derrubar a URL, usar
credencial inválida) e confirmar que o resultado é `DataState` de erro, nunca dado fabricado.

## 8. Rebuildar na ordem correta e validar tipo
`packages/shared` → `backend` → `frontend`, checando que `tsc` de cada workspace passa sem erro
antes de considerar a mudança de contrato completa.

## 9. Revisar contra [[quality]] e [[checklist]]
Usar os critérios mensuráveis e o checklist detalhado como última verificação antes de reportar a
rota como pronta.

## 10. Reportar claramente
Informar qual rota/evento foi criado ou alterado, qual upstream ele toca, e se algo depende de
ativação/configuração adicional (ex: variável de ambiente ainda não preenchida) antes de funcionar
em produção.
