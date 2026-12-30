# Best Practices — Database (PostgreSQL / Supabase / Redis)

1. **RLS habilitado em toda tabela multi-tenant**, com `tenant_id` como coluna obrigatória.
2. **Filtro de segurança sempre hardcoded**, nunca dependente de input do modelo ou do usuário
   final.
3. **Migration versionada e testada em ambiente controlado** antes de aplicar em produção.
4. **Índice guiado por padrão de query real**, não por suposição — validar com `EXPLAIN ANALYZE`.
5. **Confirmar projeto/instância de destino explicitamente** antes de qualquer escrita, quando
   múltiplos ambientes existem na conta.
6. **Modelar para o caso de uso real, não para toda hipótese futura** — normalização até o ponto
   que resolve o problema atual.
7. **Backup e plano de restauração testados**, não apenas configurados e esquecidos.
8. **Redis para o que Redis faz bem** (cache, pub/sub, estrutura de dado volátil) — não como
   substituto de banco relacional para dado que precisa de consistência forte.
9. **Nunca logar ou expor credencial de banco** em resposta, comentário ou export de workflow.
10. **Monitorar crescimento e performance de tabela** continuamente, não só na criação.
