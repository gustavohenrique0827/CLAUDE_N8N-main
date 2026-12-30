# Quality — Database (PostgreSQL / Supabase / Redis)

## Critérios mensuráveis
- Toda tabela multi-tenant tem RLS habilitado e testado (query com tenant diferente não retorna
  dado de outro tenant).
- Query crítica com tempo de execução dentro do orçamento definido, validado por
  `EXPLAIN ANALYZE`.
- 100% das migrations versionadas e com plano de rollback documentado.
- Zero filtro de segurança controlável por `$fromAI` ou input não confiável.

## Sinais de excelência
- Um novo membro do time entende o schema e as relações sem precisar perguntar.
- Nenhuma query em produção depende de suposição sobre qual projeto/instância está sendo
  acessado.
- Índices existentes correspondem a padrões de acesso reais, sem índice órfão.

## O que NÃO é excelência
- Schema modelado por "o que parece certo" sem validar contra o caso de uso real.
- RLS configurado mas nunca testado com um segundo tenant real.
