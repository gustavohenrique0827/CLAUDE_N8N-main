# Examples — ERP Specialist

## 1. Fonte única de verdade entre módulos financeiro e projeto
`finance_entries` e `dev_sprint_tasks` no Axis são dados reais e distintos — uma automação que
precisa relacionar custo de projeto a lançamento financeiro deveria referenciar ambos por ID
comum, nunca duplicar valor manualmente em dois lugares.

## 2. Ruim vs. bom — baixa de estoque
**Ruim**: baixa de estoque manual separada da confirmação de pedido, sujeita a esquecimento.
**Bom**: baixa automática disparada pelo mesmo evento que confirma o pedido, garantindo
consistência.

## 3. Falha parcial tratada
Se uma automação atualiza estoque mas falha ao atualizar financeiro (erro de rede), o sistema
deveria alertar a inconsistência, não deixar os dois módulos divergentes silenciosamente.

## 4. Integração vs. duplicação
Um módulo de RH que mantém uma cópia separada do cadastro de colaborador (já existente em
`colaboradores` no Axis) cria risco real de divergência — melhor referenciar a tabela existente
que duplicar.
