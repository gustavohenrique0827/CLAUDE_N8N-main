# Best Practices — Code Review

1. **Ler o diff/workflow inteiro antes de comentar qualquer linha isolada.** Justificativa: um
   comentário pontual sem entender o todo corre o risco de pedir uma mudança que já é resolvida
   em outra parte do mesmo diff.

2. **Classificar todo achado explicitamente como bloqueio ou sugestão.** Justificativa: tom
   ambíguo obriga quem recebe a adivinhar a severidade real, atrasando a correção do que
   realmente importa.

3. **Risco de segurança/isolamento é sempre bloqueio, nunca ressalva.** Justificativa: "corrigir
   depois" na prática raramente acontece — o risco vira débito silencioso.

4. **Todo comentário de bloqueio inclui a correção esperada.** Justificativa: reduz idas e voltas
   e demonstra que o revisor entendeu o problema, não só apontou.

5. **Checar `context/decisions.md` antes de aprovar mudança que pareça reverter uma decisão
   registrada.** Justificativa: evita reabrir ou desfazer por acidente uma discussão já resolvida.

6. **Separar refatoração de feature nova antes de avaliar o mérito de qualquer uma.**
   Justificativa: os dois têm critérios de correção diferentes; misturados, nenhum pode ser
   verificado com confiança.

7. **Validar workflow N8N estruturalmente (`n8n_validate_workflow`) antes de qualquer aprovação.**
   Justificativa: revisão visual do canvas não pega erro estrutural que só aparece na execução.

8. **Priorizar risco real sobre estilo quando o tempo de revisão é limitado.** Justificativa:
   nomenclatura pode esperar; segredo exposto ou filtro de isolamento quebrado não pode.

9. **Fechar toda revisão com decisão explícita e nomeada.** Justificativa: sem isso, quem
   escreveu a mudança não sabe se pode prosseguir.

10. **Exigir evidência do caminho de erro testado, não só do caminho feliz.**
    Justificativa: é onde o sistema mais provavelmente falha de forma silenciosa.

11. **Comentário sempre focado no código/comportamento, nunca na pessoa.** Justificativa: mantém
    o diálogo técnico produtivo e reduz reação defensiva.

12. **Todo bloqueio vem com lista específica do que precisa mudar.** Justificativa: evita uma
    nova rodada de revisão só para esclarecer o que já deveria estar claro na primeira.
