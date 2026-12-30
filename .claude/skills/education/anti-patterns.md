# Anti-Patterns — Education Specialist

1. **Emitir certificado sem verificar conclusão real.** Correção: critério real de conclusão
   verificado no dado.
2. **Assumir estrutura de schema sem verificar** — desenhar sobre campo que não existe em
   `students`/`turmas`/`certificates`.
3. **Comunicação genérica igual para todo aluno**, independente do estágio de progresso.
4. **Ignorar isolamento de tenant** entre alunos de clientes diferentes.
5. **Matrícula sem validação de dado do aluno** — duplicata ou dado incompleto.
6. **Não monitorar abandono/evasão** — perder o aluno sem sinal de risco identificado a tempo.
7. **Tratar dado de aluno menor de idade sem cuidado extra de privacidade** quando aplicável.
