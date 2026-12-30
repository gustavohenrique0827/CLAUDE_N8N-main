# Anti-Patterns — QA

## 1. Confundir build limpo com comportamento testado

**Sintoma**: uma mudança é declarada "testada" só porque `npm run build`/typecheck passou.
**Problema**: build limpo prova ausência de erro de tipo/sintaxe, nada sobre o comportamento em
tempo de execução (ex: `DataState<T>` retornando o estado errado).
**Correção**: tratar build/typecheck como pré-requisito, não como teste — sempre complementar com
verificação de comportamento (unitário ou smoke test manual).

## 2. Ativar workflow N8N só com validação estrutural

**Sintoma**: `n8n_validate_workflow` sem erro é tratado como sinal verde para ativar.
**Problema**: validação estrutural não executa o workflow — não prova que o Agent responde
corretamente com dado real nem que o caminho de erro é tratado.
**Correção**: sempre `n8n_test_workflow`/execução manual com caso feliz e caso de erro antes de
considerar pronto para ativação.

## 3. Testar só o caminho feliz

**Sintoma**: roteiro de teste (manual ou automatizado) só cobre o cenário onde tudo funciona.
**Problema**: o caminho de erro é justamente onde o produto mais pode falhar de forma perigosa —
ex: dado fabricado no dashboard quando um upstream cai, violando D8.
**Correção**: todo roteiro de teste inclui deliberadamente forçar pelo menos um caminho de erro
plausível.

## 4. Teste não determinístico

**Sintoma**: um teste que às vezes passa e às vezes falha sem mudança de código — geralmente por
depender de rede real, horário do sistema, ou ordem de execução.
**Problema**: um teste que não é confiável é pior que nenhum teste, porque corrói a confiança em
toda a suite e leva a ignorar falhas reais.
**Correção**: isolar dependência externa com mock/fake; nunca depender de horário absoluto ou
ordem entre arquivos de teste.

## 5. Afirmar cobertura que não existe

**Sintoma**: relatar uma entrega como "testada" sem especificar o que foi de fato verificado, num
projeto onde a suite automatizada ainda não existe.
**Problema**: cria falsa confiança para quem lê o relato e decide, com base nisso, ativar em
produção.
**Correção**: declarar explicitamente o que foi testado e o que não foi — inclusive quando a
resposta honesta é "só testado manualmente, uma vez".

## 6. E2E pesado para regra simples

**Sintoma**: escrever um teste end-to-end completo (subir todo o stack) para validar uma regra
que um teste unitário isolado já cobriria.
**Problema**: teste lento, frágil e caro de manter, para um ganho de confiança que um teste
unitário já entregaria mais rápido.
**Correção**: reservar e2e para os poucos fluxos críticos ponta a ponta (chat funciona, dashboard
não fabrica dado); tudo abaixo disso, unitário/integração.

## 7. Ignorar os estados não-felizes do `DataState<T>` no teste manual

**Sintoma**: QA manual do dashboard verifica só que os números aparecem quando tudo está
conectado.
**Problema**: a garantia central de produto (D8 — nunca dado fabricado) nunca é de fato
verificada se `stale`/`error`/`unavailable` nunca são exercitados.
**Correção**: todo roteiro de dashboard força deliberadamente pelo menos um upstream indisponível.

## 8. Corrigir bug sem teste de regressão

**Sintoma**: um bug é corrigido e validado só reproduzindo manualmente uma vez, sem deixar nada
que pegue recorrência.
**Problema**: o mesmo bug pode voltar em um refactor futuro sem que ninguém perceba até produção.
**Correção**: todo fix vem com um teste (ou passo de roteiro documentado) que reproduz a condição
original.

## 9. Testar contra destinatário real de mensageria

**Sintoma**: um teste de workflow WAHA é executado contra um número de terceiro "só para
confirmar que funciona".
**Problema**: viola D10 — risco de mensagem indevida chegando a alguém sem autorização.
**Correção**: todo teste de mensageria roda contra o número do próprio Gustavo, nunca contra
destinatário real de terceiro sem autorização explícita.

## 10. Testar filtro de tenant sem confirmar isolamento negativo

**Sintoma**: teste confirma que o tenant correto aparece nos resultados, mas nunca confirma que
outro tenant NÃO aparece.
**Problema**: um filtro quebrado que retorna dado de todos os tenants passaria nesse teste
incompleto.
**Correção**: todo teste de isolamento verifica tanto "aparece o que deveria" quanto "não aparece
o que não deveria".

## 11. Priorizar o teste mais fácil de escrever, não o de maior risco

**Sintoma**: primeiro teste automatizado de uma área nova cobre um componente trivial de UI, não
a lógica de maior risco (ex: `DataState<T>`, validação de entrada).
**Problema**: gasta esforço de configuração de teste sem reduzir o risco que mais importa.
**Correção**: priorizar por custo do bug se não for pego, não por facilidade de escrever o teste.

## 12. Roteiro de QA sem verificação de acessibilidade nos fluxos críticos

**Sintoma**: teste manual do chat/dashboard nunca inclui navegação por teclado ou leitor de tela.
**Problema**: bugs de acessibilidade só são descobertos depois de expostos a um usuário real.
**Correção**: incluir verificação básica de teclado/leitor de tela no roteiro dos fluxos
críticos, coordenado com [[../accessibility/SKILL]].
