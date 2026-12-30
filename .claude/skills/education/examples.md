# Examples — Education Specialist

## 1. Schema real do módulo educação no Axis
`students`, `turmas`, `certificates` já existem no Axis (ver `[[../../context/architecture.md]]`)
— schema pronto, ainda majoritariamente vazio de dado real. **Por quê é importante verificar
antes de automatizar**: qualquer automação nova deve confirmar os campos reais dessas tabelas
antes de assumir estrutura, evitando desenhar um fluxo sobre um schema imaginado.

## 2. Ruim vs. bom — emissão de certificado
**Ruim**: certificado emitido automaticamente na data prevista de fim do curso, independente de o
aluno ter concluído de fato. **Bom**: certificado emitido só quando um critério real de conclusão
(nota, presença, entrega) é verificado no dado de `turmas`/`students`.

## 3. Comunicação por estágio de progresso
Aluno recém-matriculado recebe onboarding; aluno na metade do curso recebe incentivo/lembrete;
aluno perto de concluir recebe informação sobre certificação — cada mensagem ligada ao estágio
real, não um disparo genérico igual para todos.

## 4. Isolamento de dado entre alunos/turmas de clientes diferentes
Se a G-TECH atende mais de um cliente de educação, o dado de aluno de um cliente nunca deve
aparecer em consulta de outro — mesma disciplina de `tenant_id` do restante do Axis.
