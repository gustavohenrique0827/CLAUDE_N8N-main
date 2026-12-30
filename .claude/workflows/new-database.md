# Workflow: Nova Tabela/Coluna no Axis

## Quando usar

Uma tabela, coluna ou índice novo precisa existir no projeto Supabase **Axis/Pluppex**
(`snwkzvgompfgqoqbpihe`) — a fonte de dado interna real da G-TECH. Não use isto para tocar
`Target-Agrotech-CRM` (dado de cliente) nem para qualquer outro projeto Supabase da conta sem
confirmação prévia de qual projeto é.

## Pré-requisitos

- Você confirmou, antes de escrever qualquer SQL, que o projeto-alvo é Axis/Pluppex
  (`snwkzvgompfgqoqbpihe`, tenant único `PLUPPEX DIGITAL MACHINES LTDA`,
  `tenant_id 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`) — nunca assuma pelo nome parecido de outra
  credencial (D3).
- Você sabe se a tabela/coluna nova pertence a um módulo do roadmap "planejado, não construído"
  (ex: Memory System). Se sim, pare e siga `new-module.md` — o bloqueio de qual conta Supabase usar
  provavelmente ainda não foi resolvido com o usuário.
- Você entende que RLS é obrigatório em toda tabela nova do Axis, com o mesmo padrão de isolamento
  já usado nas tabelas existentes (`leads`, `clientes`, `contracts`, etc.) — nunca uma tabela sem
  RLS "por enquanto".

## Passo a passo

1. **Confirmar o projeto Supabase de destino explicitamente** antes de qualquer `execute_sql`/
   `apply_migration` — se você tem acesso a ferramentas MCP Supabase, rode `list_projects`/
   `get_project` e confira o `project_ref` bate com `snwkzvgompfgqoqbpihe` antes de prosseguir.
   Nunca confie apenas no nome exibido.
2. **Desenhar o schema com `tenant_id` desde a primeira versão da tabela** — toda tabela nova do
   Axis segue o padrão single-tenant já confirmado, mesmo que hoje só exista um tenant. Ver
   `templates/database.md` e `templates/migration.md` para a estrutura padrão de coluna
   (`tenant_id uuid not null default '27ef95ee-84dd-499e-9f25-cd9baecb5fe4'` ou referenciando
   `tenants`, conforme o padrão já usado nas tabelas irmãs).
3. **Escrever a migration versionada** (`templates/migration.md`) em vez de alterar schema via
   query solta — mesmo sem pipeline de CI/CD, a migration é o registro do que mudou e permite
   replay/rollback.
4. **Habilitar RLS na tabela e escrever as policies** replicando o padrão das tabelas existentes:
   toda policy de leitura/escrita filtra por `tenant_id = auth.jwt() ->> 'tenant_id'` (ou o
   equivalente já usado no schema atual) — nunca uma tabela "aberta" temporariamente.
5. **Nunca expor a chave `service_role`** em nenhum nó N8N ou rota do backend — leitura/escrita
   feita pela aplicação usa a chave `anon`/credencial já configurada (`Supabase account 2`,
   `LlnyeTaPkOeKrk1N`, no N8N; `AXIS_SUPABASE_ANON_KEY` no backend).
6. **Se a tabela será consumida por um agente N8N**: o nó `supabaseTool` correspondente segue o
   padrão já estabelecido (`getAll`, `limit 20`, `orderBy created_at.desc`, filtro `tenant_id`
   hardcoded — nunca `$fromAI`, D4). Ver `new-automation.md` passo 5.
7. **Se a tabela será consumida pelo backend `jarvis-os/`**: a rota correspondente aplica
   `AXIS_TENANT_ID` da mesma forma no server-side, nunca delegando o filtro ao cliente. Ver
   `new-api.md` passo 3.
8. **Rodar `get_advisors`** (se disponível) após a migration para checar avisos de segurança
   (RLS ausente, índice faltando em coluna de FK) antes de considerar a tabela pronta.
9. **Popular apenas dado real ou deixar vazia** — nunca inserir dado fabricado/de exemplo em uma
   tabela do Axis "para preencher a tela"; várias tabelas do schema já existem vazias
   propositalmente (só `finance_entries` e `dev_sprint_tasks` têm dado real hoje).
10. **Documentar** em `context/decisions.md` se a tabela nova implica uma decisão estrutural (ex:
    formato de campo compartilhado entre módulos) e em `context/architecture.md` se ela se torna
    parte da lista de tabelas relevantes do Axis.

## Skills envolvidas

- `[[../skills/database/SKILL]]` — lidera sempre.
- `[[../skills/security/SKILL]]` — RLS, isolamento de tenant, nunca expor `service_role`.
- `[[../skills/backend/SKILL]]` / `[[../skills/automation/SKILL]]` — conforme quem vai consumir a
  tabela primeiro.
- Skill global `n8n-node-configuration` — configuração correta do nó `supabaseTool` novo.

## Critérios de conclusão

- Projeto Supabase de destino confirmado como Axis/Pluppex antes de qualquer escrita.
- RLS habilitado e policy de `tenant_id` presente desde o primeiro commit da tabela.
- Migration versionada existe e é reproduzível, não uma alteração solta via console.
- Nenhum dado fabricado inserido para "preencher" a tela — vazio é um estado válido e honesto.
- `context/architecture.md`/`context/decisions.md` atualizados se aplicável.

## Armadilhas comuns

- Confundir Axis/Pluppex com Target-Agrotech-CRM por causa de nomes de credencial parecidos — a
  causa mais comum de mistura de dado de cliente com dado interno neste projeto.
- Criar a tabela sem RLS "para adicionar depois" — depois normalmente não acontece antes de dado
  real já estar nela.
- Deixar o filtro de tenant como responsabilidade do cliente (frontend ou prompt do agente) em vez
  de hardcoded no servidor/nó — viola D4 mesmo que a tabela seja nova.
- Inserir linhas de exemplo "só para o dashboard não ficar vazio" — o princípio de honestidade de
  estado (D8) vale para o banco também, não só para a UI.
