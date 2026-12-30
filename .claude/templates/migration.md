# Template: Migration SQL (Axis/Supabase)

Use ao alterar o schema do projeto Supabase **Axis/Pluppex** (`snwkzvgompfgqoqbpihe`), seguindo
`workflows/new-database.md`. Confirme o `project_ref` antes de aplicar — nunca rodar isto contra
`Target-Agrotech-CRM` ou qualquer outro projeto da conta. Toda tabela nova leva `tenant_id` e RLS
desde a primeira versão.

```sql
-- migrations/{{timestamp}}_{{descricao_curta}}.sql
-- Projeto-alvo: Axis/Pluppex (snwkzvgompfgqoqbpihe) — confirmado antes de aplicar.

begin;

create table if not exists public.{{nome_tabela}} (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default '27ef95ee-84dd-499e-9f25-cd9baecb5fe4',
  {{coluna}} {{tipo}} {{not null | null}},
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índice de FK/tenant — evita full scan em toda consulta filtrada
create index if not exists {{nome_tabela}}_tenant_id_idx
  on public.{{nome_tabela}} (tenant_id);

-- RLS obrigatório — nenhuma tabela nova do Axis fica sem isto
alter table public.{{nome_tabela}} enable row level security;

create policy "{{nome_tabela}}_tenant_isolation_select"
  on public.{{nome_tabela}}
  for select
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

create policy "{{nome_tabela}}_tenant_isolation_write"
  on public.{{nome_tabela}}
  for insert
  with check (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

commit;
```

## Checklist antes de aplicar
- [ ] `project_ref` confirmado como Axis/Pluppex (`snwkzvgompfgqoqbpihe`), não outro projeto.
- [ ] `tenant_id` presente e indexado.
- [ ] RLS habilitado com policy de isolamento por tenant, mesmo que hoje só exista um tenant.
- [ ] Migration versionada em arquivo, não uma alteração solta via console.
- [ ] Nenhum dado fabricado inserido — tabela nasce vazia se não há dado real ainda.
- [ ] `get_advisors` (se disponível) rodado após aplicar, sem aviso de RLS ausente.
