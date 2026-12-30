# Best Practices — DevOps

1. **Seguir `DEPLOY_EASYPANEL.md` linha a linha, sempre.** Justificativa: sem CI/CD, é a única
   rede de segurança real contra esquecimento de etapa.

2. **Priorizar o primeiro incremento de CI/CD de menor esforço (build/typecheck automatizado)
   antes de qualquer pipeline completo.** Justificativa: resolve a dor real mais urgente (deploy
   sem validação nenhuma) com o menor investimento possível.

3. **Segredo sempre injetado via variável de ambiente em runtime, nunca em imagem Docker.**
   Justificativa: uma imagem versionada com segredo embutido vaza mesmo sem acesso ao servidor.

4. **Testar o caminho de rollback antes de precisar dele.** Justificativa: descobrir que reverter
   não funciona durante um incidente real é o pior momento possível para essa descoberta.

5. **Log estruturado (`pino`) com lugar de consulta confirmado, não só instrumentado.**
   Justificativa: instrumentação sem acesso real na hora do incidente não ajuda ninguém.

6. **Docker Compose em servidor único enquanto a carga real não justificar mais.**
   Justificativa: Kubernetes resolve um problema de escala que este projeto não tem hoje —
   introduzir a complexidade antes do gatilho é custo sem benefício.

7. **`.env.example` como lista definitiva, atualizada junto com qualquer variável nova.**
   Justificativa: é a única forma de garantir que um deploy manual não esqueça uma variável.

8. **Respeitar e nunca reimplementar divergente a ordem de build `shared`→`backend`/`frontend`.**
   Justificativa: builds fora de ordem geram erro de tipo sutil, difícil de diagnosticar em
   produção.

9. **Confirmar com o usuário antes de inicializar git ou introduzir automação nova.**
   Justificativa: são decisões estruturais que o projeto trata explicitamente como não-assumíveis
   sem confirmação.

10. **Cache de camada Docker otimizado (dependências antes do código fonte).**
    Justificativa: builds mais rápidos reduzem a fricção de testar localmente antes de deploy,
    incentivando a prática certa em vez de pulá-la por demorar.

11. **Comunicar a lacuna de CI/CD como fato, não escondê-la atrás de "builda localmente".**
    Justificativa: builda localmente não garante nada sobre o ambiente de produção nem sobre a
    próxima mudança.

12. **Rollback de workflow N8N via `n8n_workflow_versions` sempre disponível antes de ativar uma
    mudança.** Justificativa: reverter um workflow em produção precisa ser tão rápido e confiável
    quanto reverter o `jarvis-os/`.
