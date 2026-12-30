# Workflow — Product Manager / Product Owner

## 1. Capturar a demanda
Registrar o pedido como veio — se for uma spec grande (prompt dump), capturar em
`[[../../context/roadmap.md]]` antes de qualquer outra ação, seguindo a política de confirmar
antes de construir (`[[../../context/decisions.md]]`, decisão D9).

## 2. Extrair o problema real
Perguntar "que resultado isso deveria mudar" antes de aceitar a solução proposta literalmente.

## 3. Checar contra o que já existe
Ler `[[../../context/architecture.md]]` e `[[../../context/product.md]]` — muitas vezes parte do
pedido já está resolvida ou parcialmente construída.

## 4. Confirmar escopo e fonte de dado com o usuário
Especialmente para módulos que dependem de dado/infraestrutura ainda não disponível — nunca
assumir que "construir" é o pedido implícito de uma spec de visão.

## 5. Priorizar contra o resto do backlog
Usar RICE/ICE de forma consistente; documentar por que isso entra antes ou depois de outra
iniciativa.

## 6. Definir critério de pronto explícito
Antes de qualquer trabalho começar — critério compartilhado com quem vai construir
(`[[../software-architect/SKILL]]`, `[[../backend/SKILL]]` etc.).

## 7. Acompanhar a entrega
Validar contra o critério de pronto, não contra "parece funcionar".

## 8. Atualizar o roadmap
Mover de "planejado" para "construído" em `[[../../context/roadmap.md]]`, ou registrar novo
bloqueio se a entrega revelou um.
