# Checklist — Database (PostgreSQL / Supabase / Redis)

## Antes de modelar
- [ ] Entidades e relacionamentos mapeados antes de criar tabela.
- [ ] Estratégia de multi-tenancy definida (`tenant_id` em toda tabela relevante, RLS habilitado).
- [ ] Projeto Supabase de destino confirmado explicitamente (existem múltiplos na conta).

## Durante a implementação
- [ ] Índice criado para toda coluna usada em filtro/join frequente.
- [ ] Migration versionada e reversível.
- [ ] RLS habilitado e testado com usuário de tenant diferente (não deve ver dado de outro
  tenant).
- [ ] Filtro de segurança (`tenant_id` ou equivalente) hardcoded no nó/query, nunca
  controlável por `$fromAI` ou input do modelo.

## Antes de entregar
- [ ] Query crítica testada com `EXPLAIN ANALYZE` para custo real.
- [ ] Backup/rollback plan existe antes de migration destrutiva em produção.
- [ ] Nenhuma credencial de banco exposta em log, resposta ou workflow exportado.

## Pós-entrega
- [ ] Monitorar crescimento de tabela e necessidade futura de particionamento.
- [ ] Revisar índice não utilizado periodicamente (custo de escrita sem benefício de leitura).
