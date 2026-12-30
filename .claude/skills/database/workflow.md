# Workflow — Database (PostgreSQL / Supabase / Redis)

## 1. Entender o caso de uso e as entidades reais
Não modelar antes de saber que perguntas o dado precisa responder.

## 2. Confirmar o projeto/instância de destino
Especialmente relevante neste projeto — múltiplos projetos Supabase existem na conta (ver
`[[../../context/architecture.md]]`); nunca assumir.

## 3. Modelar com multi-tenancy desde o início, se aplicável
`tenant_id` em toda tabela relevante, RLS habilitado.

## 4. Escrever migration versionada
Reversível quando possível, testada em ambiente controlado.

## 5. Definir índice por padrão de acesso esperado
Validar depois com `EXPLAIN ANALYZE` em dado real.

## 6. Implementar filtro de segurança hardcoded
Nunca `$fromAI` ou equivalente para limite de isolamento — ver
`[[../../context/decisions.md]]`, decisão D4.

## 7. Testar isolamento entre tenants
Confirmar que um tenant não acessa dado de outro, mesmo com bug de aplicação.

## 8. Validar contra `[[checklist]]` antes de aplicar em produção
