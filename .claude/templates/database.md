# Template: Desenho de Tabela (Axis)

Use ao planejar uma tabela nova no Axis/Pluppex **antes** de escrever a migration
(`templates/migration.md`) — força pensar no isolamento de tenant e nas policies antes do SQL.
Ligado a `workflows/new-database.md`.

```markdown
# Tabela: {{nome_tabela}}

## Propósito
{{o que esta tabela representa, qual módulo/agente vai consumi-la}}

## Projeto Supabase de destino
Axis/Pluppex (`snwkzvgompfgqoqbpihe`), tenant único `PLUPPEX DIGITAL MACHINES LTDA`
(`tenant_id 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`) — confirmado, não assumido pelo nome da
credencial.

## Colunas
| Coluna | Tipo | Null? | Descrição |
|---|---|---|---|
| `id` | `uuid` | não | PK, `gen_random_uuid()` |
| `tenant_id` | `uuid` | não | isolamento — default fixo do tenant único hoje |
| `{{coluna}}` | `{{tipo}}` | {{sim/não}} | {{descrição}} |
| `created_at` | `timestamptz` | não | `now()` |
| `updated_at` | `timestamptz` | não | `now()` |

## RLS / Policies
- **Select**: `tenant_id = (auth.jwt() ->> 'tenant_id')::uuid`
- **Insert/Update**: mesma condição em `with check`
- **Delete**: {{permitido? por quem?}}

## Índices
- `tenant_id` (toda tabela do Axis filtra por ele em toda query relevante)
- {{FK adicional, se houver}}

## Quem consome
- [ ] Agente N8N via nó `supabaseTool` — filtro `tenant_id` hardcoded no nó, nunca `$fromAI` (D4)
- [ ] Rota do backend `jarvis-os/` via `AXIS_SUPABASE_ANON_KEY` + `AXIS_TENANT_ID`
- [ ] Ambos

## Dado inicial
{{vazia até dado real existir | dado real já disponível de onde}} — nunca popular com dado
fabricado "para preencher a tela".

## Decisão registrada?
{{se esta tabela implica escolha estrutural nova, referenciar entrada em context/decisions.md}}
```
