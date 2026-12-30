# Best Practices — QA

1. **Testar o caminho de erro com a mesma seriedade do caminho feliz.** Justificativa: é onde o
   produto mais pode falhar de forma perigosa (dado fabricado, D8) e onde teste raso mais
   costuma pular.

2. **Usar a ferramenta certa por tipo de artefato — nunca misturar os regimes.** Justificativa:
   `n8n_validate_workflow`/`n8n_test_workflow` para workflow, build/typecheck/teste unitário para
   TypeScript; tratar um como substituto do outro gera falsa confiança.

3. **Priorizar teste por risco real, não por facilidade de escrever.** Justificativa: dado que o
   `jarvis-os/` não tem suite hoje, o primeiro esforço precisa ir para o que mais provavelmente
   quebra silenciosamente (`DataState<T>`), não para o componente mais simples.

4. **Todo teste é determinístico — isolar rede real, horário e ordem de execução.**
   Justificativa: um teste inconsistente corrói a confiança de toda a suite mais rápido do que a
   ausência de teste.

5. **Validar workflow N8N em duas etapas: estrutural, depois execução real.** Justificativa:
   `n8n_validate_workflow` sem erro não prova que o Agent responde certo com dado real nem que o
   erro é tratado — só `n8n_test_workflow`/execução manual prova isso.

6. **Comunicar cobertura real, incluindo a lacuna, explicitamente.** Justificativa: num projeto
   sem suite automatizada ainda, dizer "testado" sem qualificar é a forma mais fácil de criar
   confiança falsa em quem decide ativar algo em produção.

7. **Pirâmide de teste — mais unitário/integração, menos e2e.** Justificativa: mantém a suite
   rápida o suficiente para ser rodada sempre, à medida que o sistema cresce.

8. **Todo bug corrigido ganha teste de regressão correspondente.** Justificativa: sem isso, o
   mesmo bug volta silenciosamente em um refactor futuro.

9. **Teste de isolamento de tenant verifica tanto o positivo quanto o negativo.**
   Justificativa: confirmar "aparece o certo" sem confirmar "não aparece o errado" deixa passar
   um filtro quebrado que vaza dado entre tenants.

10. **Nunca testar mensageria contra destinatário real sem autorização.** Justificativa: D10 —
    o custo de um envio indevido em teste é o mesmo de um envio indevido em produção.

11. **Nome de teste descreve o comportamento esperado em linguagem natural.**
    Justificativa: um teste bem nomeado funciona como documentação executável, reduzindo
    necessidade de doc separada para regra simples.

12. **Roteiro de QA manual inclui deliberadamente forçar upstream indisponível.**
    Justificativa: é a única forma de verificar de fato a garantia central de produto do
    `DataState<T>` — sem isso, a garantia nunca foi realmente testada, só presumida.
