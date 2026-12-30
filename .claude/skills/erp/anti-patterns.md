# Anti-Patterns — ERP Specialist

1. **Duplicar dado entre módulos sem sincronização garantida.** Correção: fonte única de verdade.
2. **Ignorar falha parcial em processo multi-módulo** — sistema fica inconsistente
   silenciosamente.
3. **Criar campo/tabela novo sem verificar se o dado já existe em outro módulo.**
4. **Automação de um módulo sem considerar impacto nos demais** (ex: baixa de estoque sem
   atualizar financeiro).
5. **Isolamento de tenant quebrado entre módulos diferentes.**
6. **Processo manual entre módulos que deveria ser automático** — abre espaço para esquecimento e
   divergência.
7. **Sem alerta de inconsistência** quando módulos divergem.
