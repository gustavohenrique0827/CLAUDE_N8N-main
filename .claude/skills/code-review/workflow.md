# Workflow — Code Review

## 1. Entender o problema real
Reler o pedido original antes de olhar o diff — uma mudança tecnicamente correta que resolve o
problema errado ainda reprova.

## 2. Classificar o artefato
Código TypeScript (`jarvis-os/`) ou workflow N8N — os critérios de verificação divergem em parte
(ver "Fase 4" e "Fase 5" em [[checklist]]).

## 3. Primeira leitura completa, sem comentar
Ler o diff/workflow inteiro uma vez para entender a forma geral, identificando se o escopo está
misturado (refactor + feature).

## 4. Verificar contra `context/decisions.md`
Confirmar que a mudança não contradiz uma decisão registrada sem justificativa nova.

## 5. Segunda leitura, classificando achados
Cada achado marcado explicitamente como bloqueio (segurança, isolamento, comportamento incorreto)
ou sugestão (estilo, preferência) — nunca em tom ambíguo.

## 6. Verificar evidência de teste
Confirmar que o caminho de erro, não só o feliz, foi exercitado — ver [[../qa/SKILL]].

## 7. Escrever feedback acionável
Todo comentário de bloqueio inclui a correção esperada; agrupar por severidade.

## 8. Fechar com decisão explícita
Aprovado / aprovado com ressalva nomeada / bloqueado com lista específica do que falta.

## 9. Atualizar documentação se aplicável
`context/decisions.md`/`context/roadmap.md` quando a mudança envolve escolha arquitetural nova ou
conclui item de roadmap.
