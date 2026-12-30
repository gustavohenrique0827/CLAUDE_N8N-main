# Checklist — Database

Use em qualquer mudança que toque schema, query ou acesso ao Axis/Pluppex (Supabase) ou ao
Postgres da instância N8N. Complementa [[../skills/database/SKILL]]; a regra definitiva vive em
`context/architecture.md` (schema real) e `context/decisions.md` D3/D4 (isolamento de tenant).

## Antes de tocar o Axis

- [ ] Confirmei que o projeto é Axis/Pluppex (`snwkzvgompfgqoqbpihe`), não um dos outros projetos Supabase da conta N8N
- [ ] Credencial N8N usada é **"Supabase account 2"** (`LlnyeTaPkOeKrk1N`), nunca **"Supabase account"** (`mtsBMHFu2WxeGRXL`, projeto de cliente)
- [ ] Verifiquei se a tabela alvo já existe no schema documentado (`leads`, `clientes`, `crm_funis`/`crm_pipeline_stages`, `contracts`, `proposals`, `products`, `finance_entries`, `dev_projects`/`dev_issues`/`dev_sprint_tasks`, `marketing_campaigns`, `tasks`, `colaboradores`, módulo educação, `tenants`) antes de propor uma nova
- [ ] Confirmei se a tabela tem dado real hoje (`finance_entries`, `dev_sprint_tasks`) ou está vazia — não tratar tabela vazia como "sem uso", pode ser schema futuro reservado

## Isolamento de tenant (regra não negociável — D4)

- [ ] Todo nó `supabaseTool` novo sobre o Axis tem filtro `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4` hardcoded no próprio nó
- [ ] Nenhum filtro de tenant é passado via `$fromAI` ou qualquer valor que o modelo possa influenciar
- [ ] RLS confirmado habilitado na tabela antes de expor um novo caminho de leitura/escrita
- [ ] Nenhum dado de `Target-Agrotech-CRM` (cliente) é lido/escrito por um workflow ou query do G-TECH AI OS, e vice-versa

## Padrão de acesso (nós `supabaseTool`)

- [ ] Novo nó segue o padrão dos 8 existentes: `getAll`, `limit 20`, `orderBy created_at.desc`
- [ ] Nenhuma busca sem `limit` explícito foi introduzida
- [ ] Se o caso de uso exige um padrão diferente (ex: `get` por ID, `update`), a decisão foi documentada, não uma variação silenciosa

## Migrations e schema (sem CI/CD)

- [ ] Este projeto não tem pipeline de migration automatizado — qualquer alteração de schema é aplicada manualmente e verificada à mão
- [ ] Migration foi testada primeiro contra dado de leitura (`list_tables`/`SELECT`) antes de qualquer `ALTER`/`INSERT` em massa
- [ ] Nenhuma migration roda direto em produção sem confirmação explícita do usuário — Axis contém dado financeiro e de projeto real
- [ ] Alteração de schema foi registrada em `context/decisions.md` se envolve decisão arquitetural nova (nova tabela, nova relação)

## Postgres da instância N8N

- [ ] Uso da credencial Postgres (`QUZSo6LxmbqeVONr`) não foi confundido com os projetos Supabase — é uma instância relacional separada
- [ ] Nenhuma query solta sem filtro/limite foi adicionada a um workflow

## Redis (reservado, ainda sem uso)

- [ ] Nenhum uso novo de Redis (`c0CSFCPnZVIdbZXz`) foi introduzido fora do design do event bus do JARVIS OS V3 sem confirmar escopo — ver `context/roadmap.md` e D5
- [ ] Se Redis for usado, o design de canais/formato de mensagem foi decidido e documentado primeiro, não implementado ad-hoc

## Dados sensíveis

- [ ] Nenhum dado real de `finance_entries`/`dev_sprint_tasks`/leads/contratos foi usado como exemplo em documentação, teste ou log
- [ ] Nenhuma query expõe mais colunas do que o necessário para o caso de uso
- [ ] Exportação ou cópia de dado do Axis para fora da instância (planilha, outro banco) não ocorre sem autorização explícita

## Performance de query

- [ ] Índice/filtro adequado usado — nenhuma varredura completa desnecessária em tabela com volume real
- [ ] `limit`/paginação usados em qualquer leitura potencialmente grande

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Testei a query/mudança contra o schema real (via `list_tables`/leitura), não assumido de memória
- [ ] Qualquer decisão de schema nova foi registrada em `context/decisions.md`
