# Workflow — AI Engineer / Prompt Engineer

## 1. Definir o escopo exato do agente
O que ele responde, o que delega, o que recusa. Um agente sem escopo claro tende a "tentar
ajudar" fora da sua competência real.

## 2. Escrever o "ESTADO ATUAL" primeiro
Antes da persona, listar honestamente o que o agente tem acesso real (dado, ferramenta) — ver o
padrão real dos agentes de inteligência de dados do JARVIS em `[[../../context/architecture.md]]`.

## 3. Escrever o system prompt usando o template
Seguir `[[../../templates/prompt]]`: persona, modo (se aplicável), estado atual, limites,
formato de saída esperado.

## 4. Escolher modelo e parâmetros
Modelo proporcional à complexidade real da tarefa; temperatura conforme
`[[best-practices]]`.

## 5. Testar com casos normais e adversariais
Casos normais validam utilidade; casos adversariais (pedido fora de escopo, tentativa de
extrair segredo, pergunta sobre dado não conectado) validam segurança e honestidade.

## 6. Validar contra `[[quality]]`
Nenhuma fabricação de dado, formato de saída estável, custo/latência dentro do esperado.

## 7. Versionar e documentar a mudança
Se for um agente já em produção, registrar a mudança de prompt como decisão (ver
`[[../../context/decisions.md]]` como formato de referência).

## 8. Monitorar em produção
Revisar amostras reais de interação periodicamente — um prompt que passou no teste inicial pode
degradar com uso real (deriva de tópico do usuário, mudança de modelo pelo provedor).
