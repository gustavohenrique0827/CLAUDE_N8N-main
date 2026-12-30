# Anti-Patterns — Restaurant Specialist

1. **Cardápio desatualizado oferecendo item esgotado.** Correção: sincronizar com estoque real.
2. **Estimativa de fila fabricada** sem relação com volume real de pedidos.
3. **Confirmação de pedido lenta** — minutos em vez de segundos.
4. **Não testar sob pico de demanda** — falha justamente no horário de maior movimento.
5. **Prometer disponibilidade de mesa sem checar reserva real.**
6. **Fluxo de pedido sem fallback** quando o canal automatizado falha (cliente precisa de
   caminho humano de backup).
7. **Ignorar tratamento adequado de dado de pedido/pagamento.**
