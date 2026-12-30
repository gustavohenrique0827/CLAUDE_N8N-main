# Resources — Database (PostgreSQL / Supabase / Redis)

## Referências internas
- `[[../../context/architecture.md]]` — projetos Supabase reais, credenciais e o padrão de
  filtro hardcoded já em produção.
- `[[../../context/decisions.md]]` — decisões D3 (Axis como fonte própria) e D4 (filtro
  hardcoded).
- `[[../security/SKILL]]` — segurança de acesso a dado, complementar a este domínio.
- `[[../../context/roadmap.md]]` — uso planejado do Redis como event bus (JARVIS OS V3).

## Skills globais N8N relevantes
- `n8n-mcp-tools-expert` — antes de qualquer operação MCP que crie/edite credencial ou tabela.

## Ferramentas
- `EXPLAIN ANALYZE` (PostgreSQL) para validar custo real de query.
- Supabase Studio para gestão de RLS e schema.
- `supabaseTool` (N8N) para consulta a partir de workflow.

## Leitura de referência
- Documentação oficial de Row Level Security do PostgreSQL/Supabase.
- "Designing Data-Intensive Applications" (Kleppmann) — fundamentos de modelagem e consistência.
