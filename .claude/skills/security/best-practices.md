# Best Practices — Security

1. **Todo segredo vive no sistema de credenciais N8N ou em `.env`, nunca em código/nó/log.**
   Justificativa: é o único jeito de rotacionar um segredo sem caçar onde mais ele foi colado.

2. **Filtro de isolamento (tenant/cliente) é sempre hardcoded, nunca `$fromAI`.** Justificativa:
   um limite de segurança precisa sobreviver a um modelo de IA comprometido por prompt injection
   (D4) — depender do juízo do modelo não é um controle, é uma sugestão.

3. **Verificação de autenticação/autorização acontece no servidor, nunca só na UI.**
   Justificativa: qualquer chamada direta à API ignora o frontend; a UI esconder um botão é
   experiência de usuário, não segurança.

4. **Ação irreversível (mensageria, cobrança, ativação em produção) sempre com confirmação humana
   explícita.** Justificativa: D10 existe porque o custo de um broadcast indevido é
   desproporcional ao custo de pedir confirmação uma vez a mais.

5. **Defesa em profundidade — nunca um controle único carregando todo o risco.** Justificativa:
   RLS mais filtro explícito no nó é mais resiliente que qualquer um dos dois sozinho; se um
   falhar por bug, o outro ainda segura.

6. **Testar o bloqueio ativamente, não apenas confirmar que o controle existe.** Justificativa:
   uma policy "configurada" e uma policy "comprovadamente bloqueando" são afirmações diferentes —
   só a segunda é uma garantia real.

7. **Logging estruturado com redaction de campo sensível, nunca objeto bruto.** Justificativa:
   `pino` é rápido e estruturado, mas isso não protege contra logar um segredo por engano — a
   disciplina de redaction é responsabilidade do código, não da ferramenta.

8. **Rate limiting como padrão em toda rota pública, não uma reação a incidente.**
   Justificativa: mais barato configurar `express-rate-limit` na criação da rota do que reagir a
   abuso de custo (chamadas ao OpenAI por trás dela) depois.

9. **Confirmar explicitamente qual credencial/projeto está em uso antes de qualquer escrita, em
   conta com múltiplas credenciais parecidas.** Justificativa: "Supabase account" vs. "Supabase
   account 2" são nomes quase idênticos para projetos completamente diferentes — a única defesa é
   nunca assumir.

10. **Simplicidade de autenticação proporcional ao número real de usuários.** Justificativa:
    token único + cookie assinado é adequado para um usuário; RBAC completo seria complexidade sem
    caso de uso, até que um segundo usuário exista de fato.

11. **Auditoria periódica via `n8n_audit_instance`, não apenas em resposta a incidente.**
    Justificativa: achados de configuração insegura (permissão ampla, credencial não usada) tendem
    a se acumular silenciosamente sem checagem proativa.

12. **Mensagem de erro ao usuário final é genérica; detalhe completo só no log interno.**
    Justificativa: todo detalhe de infraestrutura exposto (nome de tabela, tenant, stack trace) é
    informação que reduz o esforço do próximo passo de um atacante.
