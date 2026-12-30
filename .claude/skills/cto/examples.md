# Exemplos — CTO Advisor

Casos comentados com o porquê da decisão, não apenas o resultado. Ver [[SKILL]] para o resumo.

## 1. Pedido de consolidar 24 workflows em um só (caso real, D1)

Pedido recebido: "consolida isso tudo, tá muito espalhado". Análise CTO: o motivo aparente é
estético (24 workflows "parece" desorganizado); o motivo técnico real é que N8N não permite um nó
Agent chamar outro Agent como ferramenta — a saída de um Agent é `main`, não `ai_tool`. Consolidar
de verdade quebraria o tool-calling multi-agente que sustenta toda a hierarquia. Decisão: resolver
como rebranding (nomes/organização em pastas), sem tocar a estrutura sub-workflow-por-agente.
Por que importa: se o CTO tivesse aprovado a consolidação literal, o JARVIS CORE perderia a
capacidade de delegar para especialistas — regressão funcional grave disfarçada de "limpeza".

## 2. Ruim vs. bom: rollout do V3

**Ruim**: aprovar a réplica do JARVIS OS V3 (especialistas + event bus + memória por agente)
simultaneamente para os 9 diretores porque "o spec já descreve todos". Isso multiplicaria o custo
de manutenção por 9 antes de validar se o padrão (Redis pub/sub, formato de mensagem) sequer
funciona bem em um caso real.
**Bom**: pilotar CMO primeiro (mais detalhado no spec, per D6), validar o padrão ponta a ponta, só
então decidir replicar. Reduz risco de descobrir um problema estrutural depois de já ter
construído 9x o trabalho.

## 3. Avaliação de um novo "especialista" pedido pelo spec original

O spec original nomeia dezenas de bots adicionais (Pesquisa Financeira, Concorrentes, Licitações,
LinkedIn, Mercado). CTO aplica o filtro de D7: um especialista novo só é construído quando tem
capacidade distintiva real (ferramenta real, dado real) — como os bots de Pesquisa
Comercial/Tecnológica, que usam busca web real via OpenAI Responses API. Um "Robô Pesquisa
Financeira" sem nenhuma API de dado financeiro externo real conectada é vetado até essa
capacidade existir.

## 4. Ruim vs. bom: credencial existente não é luz verde

A credencial Redis (`c0CSFCPnZVIdbZXz`) está provisionada na instância desde antes do V3 ser
cogitado.
**Ruim**: interpretar "a credencial já existe" como "já podemos usar" e começar a publicar eventos
de um workflow novo direto no Redis.
**Bom**: aplicar D5 — falta design explícito de canais, formato de mensagem e quem
publica/assina antes de qualquer especialista novo ser construído sobre o barramento. Ter a peça
de infraestrutura disponível não é o mesmo que ter a arquitetura decidida.

## 5. Ruim vs. bom: reação a um spec dump grande

**Ruim**: receber a descrição completa do "JARVIS Memory System" (pgvector, 6 categorias, busca
semântica) e começar a criar tabelas no Supabase imediatamente porque o spec é detalhado e parece
pronto para implementar.
**Bom**: capturar como roadmap (ver [[../../context/roadmap]]), identificar o bloqueio real (qual
projeto Supabase usar, sem misturar dado do cliente com dado interno) e confirmar escopo/fonte de
dado com Gustavo antes de qualquer criação de tabela — seguindo D9.

## 6. Dívida técnica aceitável: latência do padrão sub-workflow

O padrão obrigatório (Execute Workflow Trigger → Agent → Set Return, chamado via `toolWorkflow`)
tem custo de latência real por chamada aninhada. CTO classifica isso como dívida aceitável: é o
preço documentado e já decidido de ter multi-agente dinâmico no N8N (D1) — não uma dívida a
"corrigir" reabrindo a discussão a cada novo agente construído.
