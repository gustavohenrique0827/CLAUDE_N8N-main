# Examples — Restaurant Specialist

## 1. Confirmação de pedido via WhatsApp (WAHA)
Este projeto já usa WAHA para WhatsApp (ver `[[../../context/stack.md]]`) — um fluxo de pedido de
restaurante reaproveitaria o mesmo canal para confirmar pedido em segundos, não minutos.

## 2. Ruim vs. bom — disponibilidade de item
**Ruim**: cardápio digital estático que continua oferecendo um item esgotado. **Bom**: cardápio
sincronizado com estoque real, removendo automaticamente item indisponível.

## 3. Fila de espera honesta
**Ruim**: estimar "15 minutos" de espera de forma genérica, sem relação com o volume real de
pedidos na fila. **Bom**: estimativa calculada a partir do volume real de pedidos em andamento —
mesmo princípio de nunca fabricar dado usado no `jarvis-os/`.

## 4. Teste sob pico de demanda
Um fluxo de confirmação que funciona bem com um pedido de teste pode falhar sob 20 pedidos
simultâneos no horário de almoço — testar sob esse cenário antes de considerar pronto.
