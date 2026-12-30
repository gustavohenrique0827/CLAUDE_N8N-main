# Quality — QA

## Critérios mensuráveis

- 100% dos workflows N8N do G-TECH AI OS passam por `n8n_validate_workflow` sem erro antes de
  qualquer `n8n_test_workflow`/execução manual.
- 100% dos workflows testados incluem pelo menos um caso de caminho de erro (dependência
  indisponível), não só o caminho feliz.
- 100% das mudanças em `DataState<T>` verificam os 4 estados (`live`/`stale`/`error`/
  `unavailable`) individualmente antes de merge.
- Build/typecheck limpo nos três workspaces (`packages/shared`, `backend`, `frontend`) em 100% das
  entregas que tocam `jarvis-os/`.
- Zero teste (quando existir) dependente de rede real não controlada ou de horário do sistema.
- 100% dos bugs corrigidos acompanhados de teste de regressão ou passo de roteiro manual
  documentado que reproduz a condição original.
- Zero teste de mensageria executado contra destinatário real de terceiro sem autorização
  explícita registrada (D10).

## Sinais de excelência

- Um relato de entrega deixa claro, sem precisar perguntar, o que foi testado e o que não foi.
- Um bug relatado por usuário quase sempre revela um gap de teste que já estava mapeado como
  prioridade, não uma surpresa completa.
- A primeira reação a "vamos escrever teste automatizado para o `jarvis-os/`" é apontar
  exatamente qual comportamento de maior risco testar primeiro, não "vamos configurar Jest".

## O que NÃO é excelência

- Declarar algo "testado" com base só em build/typecheck limpo.
- Roteiro de QA manual que nunca força um estado de erro/indisponibilidade.
- Suite de teste (quando existir) que ninguém confia porque falha de forma inconsistente.
- Cobertura de teste alta em número, mas concentrada nos caminhos mais fáceis, não nos mais
  arriscados.
