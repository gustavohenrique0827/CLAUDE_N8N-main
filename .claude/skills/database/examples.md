# Examples — Database (PostgreSQL / Supabase / Redis)

## 1. Filtro de tenant hardcoded (Axis) — o padrão de referência deste projeto
Os 8 nós `supabaseTool` que consultam o Axis usam `tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`
fixo no nó, nunca `$fromAI`. **Por quê é o padrão certo**: um limite de isolamento de dado não
pode depender do modelo "decidir" respeitá-lo — ver `[[../../context/decisions.md]]`, decisão D4.

## 2. Ruim vs. bom — filtro de segurança
**Ruim**: `WHERE tenant_id = {{ $fromAI('tenant_id') }}` — o modelo pode ser induzido a mudar o
valor. **Bom**: `WHERE tenant_id = '27ef95ee-...'` fixo na configuração do nó, nunca em template
de prompt.

## 3. RLS como segunda camada, não a única
O Axis tem RLS habilitado em toda tabela — mesmo assim, o filtro explícito no nó é mantido como
defesa em profundidade, não confiança cega na RLS.

## 4. Múltiplos projetos Supabase — nunca assumir qual é "o certo"
4 projetos existem na conta (`gtech-garcom`, `ToNaPistaBoliche`, `Target-Agrotech-CRM`, `Axis/
Pluppex`). Um erro real evitado: nunca escrever em um projeto sem confirmar explicitamente qual
credencial aponta para qual projeto (ver `[[../../context/architecture.md]]`).

## 5. Redis reservado, ainda sem uso — decisão já tomada, implementação pendente
A credencial Redis existe na instância sem uso até a decisão do JARVIS OS V3 de usá-la como
barramento pub/sub (ver `[[../../context/roadmap.md]]`). Um erro a evitar: usar Redis como cache
ad hoc antes de o design do event bus estar definido, criando débito de arquitetura.
