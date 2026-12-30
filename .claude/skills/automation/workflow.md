# Workflow — Automation & N8N (Estratégico)

## 1. Avaliar se vale a pena automatizar
Frequência × custo do erro manual — não automatizar por automatizar.

## 2. Mapear o processo manual atual
Antes de qualquer nó ser criado.

## 3. Desenhar com idempotência e tratamento de erro
Parte do desenho inicial, não adicionado depois.

## 4. Construir seguindo os padrões das skills globais `n8n-*`
Sintaxe e configuração de nó são autoridade delas, não desta skill.

## 5. Validar e testar com dado real controlado
`n8n_validate_workflow` + teste ponta a ponta antes de qualquer ativação.

## 6. Manter inativo até confirmação explícita
Nunca ativar automaticamente.

## 7. Monitorar execuções reais
Ajustar conforme comportamento real em produção.

## 8. Documentar
Atualizar `[[../../context/architecture.md]]` quando o workflow entra em produção.
