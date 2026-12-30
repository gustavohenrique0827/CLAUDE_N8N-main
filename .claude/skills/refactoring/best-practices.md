# Best Practices — Refactoring

Práticas consagradas, cada uma com a justificativa aplicada a este projeto. Ver [[anti-patterns.md]]
para o contraponto negativo e [[examples.md]] para casos completos.

## 1. Capturar baseline antes de qualquer mudança

Sempre salvar a saída real (execução N8N ou resposta TS) do estado atual antes de tocar em
qualquer coisa. **Justificativa**: sem suite de testes automatizada em `jarvis-os/` e sem
histórico de versão de configuração de nó em N8N além do que o próprio N8N versiona, a baseline
manual é a única rede de segurança real disponível. Sem ela, "não mudou comportamento" é uma
crença, não um fato verificado.

## 2. Passos pequenos e independentemente reversíveis

Cada mudança aplicada isoladamente deve poder ser desfeita sem depender do próximo passo.
**Justificativa**: reduz o raio de dano de qualquer erro a um único passo, e torna trivial
identificar qual passo específico introduziu uma regressão, em vez de precisar isolar dentro de
um lote grande.

## 3. Desativar workflow ativo antes de editar

Nunca editar estrutura de um workflow com `active: true` enquanto ele pode receber execuções.
**Justificativa**: regra explícita de `context/coding-standards.md` — evita que uma execução real
rode contra um estado parcial durante a edição, o que teria custo de negócio real (dados
financeiros, leads, mensageria).

## 4. Preservar o esqueleto arquitetural obrigatório

Nunca alterar `Execute Workflow Trigger → AI Agent → Set "Return"` como parte de uma refatoração.
**Justificativa**: essa estrutura existe por uma restrição técnica real do N8N (D1) — um Agent não
pode consumir a saída de outro Agent como ferramenta no mesmo canvas. Mudá-la é decisão de
arquitetura, e decisões de arquitetura passam por confirmação explícita do usuário, nunca por
refactor incidental.

## 5. Refatorar em direção ao padrão já decidido, não inventar um novo

Quando uma parte do código diverge do padrão já estabelecido (ex: um componente que não usa
`DataState<T>`), o refactor correto é alinhá-lo ao padrão existente, não criar uma terceira
variação. **Justificativa**: reduz a superfície de padrões concorrentes no código — cada padrão
alternativo aumenta o custo cognitivo de manutenção futura.

## 6. Mover código, não reescrever, ao extrair

Ao dividir uma função/Code node grande, recortar o código literal para os novos locais antes de
considerar melhorias de estilo. **Justificativa**: preserva comportamento por construção. Reescrita
livre reintroduz risco de bug em lógica que já funcionava corretamente, incluindo edge cases não
documentados.

## 7. Nomear pelo domínio, não pela mecânica

Nós, funções e variáveis nomeados pelo que fazem no domínio do negócio (ex: "Classificar lead por
faixa de valor"), não pela mecânica técnica ("IF2", "processData"). **Justificativa**: usuário
único revisando (Gustavo, não um time de engenharia) — legibilidade "de relance" reduz
diretamente o tempo de entendimento em cada revisão futura, e a terminologia de domínio já está
padronizada no projeto (`context/architecture.md`).

## 8. Atualizar contrato e consumidores atomicamente

Quando um nome de campo de contrato precisa mudar, produtor e todos os consumidores mudam no
mesmo lote de mudança — nunca um antes do outro chega a produção. **Justificativa**: evita a
janela de quebra silenciosa descrita em anti-padrão 6 — um Agent recebendo `undefined` de uma
ferramenta tende a compensar com alucinação em vez de falhar visivelmente.

## 9. Validar com a ferramenta certa antes de considerar pronto

N8N: `n8n_validate_workflow` (mais `n8n-validation-expert` para interpretar avisos). TS:
`npm run build && npm run typecheck` nos três workspaces, respeitando a ordem
`packages/shared → backend → frontend`. **Justificativa**: validação automatizada disponível
detecta uma classe inteira de erro (erro de tipo, nó desconectado, expressão inválida) que revisão
manual tende a deixar passar.

## 10. Separar refactor de mudança de comportamento, sempre

Se a tarefa envolve qualquer alteração de texto de prompt, lógica de negócio nova, ou qualquer
coisa que um usuário final notaria como diferente, ela não é rotulada nem tratada como refactor.
**Justificativa**: rotular errado muda o processo de validação aplicado — um refactor mal
rotulado como "só limpeza" pula a validação funcional que uma mudança de comportamento
exigiria.

## 11. Registrar decisões reveladas durante o refactor

Se o processo de refatoração revela por que algo é como é (ex: um `if` aparentemente redundante
que na verdade trata um edge case real da API), isso vira uma linha em `context/decisions.md` ou
um comentário explícito no código — nunca fica só na cabeça de quem fez o refactor.
**Justificativa**: preserva o conhecimento para a próxima pessoa (ou para o próprio Claude, em
uma sessão futura) que for tentar "limpar" a mesma coisa sem saber da restrição.

## 12. Reportar com evidência, não com afirmação

Ao final, reportar ao usuário o que mudou estruturalmente junto da evidência concreta de que o
comportamento não mudou (ex: "reexecutei as 3 perguntas de baseline, saída idêntica"), não apenas
"refatorado com sucesso". **Justificativa**: consistente com o princípio de honestidade de estado
que já rege o projeto (`DataState<T>`, D8) — uma afirmação sem evidência é o mesmo tipo de risco
que um número fabricado no dashboard.
