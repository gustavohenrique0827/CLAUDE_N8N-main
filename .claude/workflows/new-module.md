# Workflow: Novo Módulo do Roadmap

## Quando usar

O pedido do usuário corresponde (total ou parcialmente) a um módulo listado em
`context/roadmap.md` como "planejado, spec recebida, NÃO construído" — Memory System, CRM &
Customer Intelligence, Autonomous Agent System, Knowledge Engine, Marketing/Financial/Product
Intelligence, ou qualquer peça do JARVIS OS V3 ("Autonomous Company"). Este workflow existe
especificamente para a armadilha mais cara e mais comum deste projeto: tratar um prompt dump de
visão como pedido de construção imediata.

## Pré-requisitos

- Você releu `context/roadmap.md` inteiro e identificou **qual bloqueio específico** está
  registrado para este módulo — cada um tem um motivo real (fonte de dado ausente, decisão de
  infraestrutura pendente), não é apenas "próximo na fila".
- Você conhece a memória `feedback-confirm-before-consolidation`: não é papel do Claude decidir
  silenciosamente "vou construir isso porque o spec pede" — é papel do Claude sinalizar o conflito
  e esperar confirmação.
- Você sabe que D9 (`context/decisions.md`) já trata isso como política permanente, não uma
  interpretação livre para este caso específico.

## Passo a passo

1. **Parar antes de projetar qualquer nó ou tabela.** Releia o pedido do usuário lado a lado com a
   entrada correspondente em `context/roadmap.md`. Se o pedido é um bloco de spec longo (às vezes
   com "PROMPT MASTER"), isso é o padrão exato que a regra de ouro do projeto cobre
   (`context/project.md`).
2. **Nomear o bloqueio real ao usuário**, explicitamente, antes de propor qualquer construção.
   Exemplos já documentados:
   - Memory System → qual conta Supabase usar (4 existem; Target-Agrotech-CRM não pode ser
     reutilizada).
   - CRM & Customer Intelligence → falta fonte de dado real de cliente próprio além de conversa.
   - Autonomous Agent System → falta feed real para monitorar.
   - Knowledge Engine → falta corpus real de documentos.
   - Marketing/Financial/Product Intelligence → falta dado real da respectiva área conectado.
   - JARVIS OS V3 (qualquer departamento além de CMO) → D6 já decidiu pilotar CMO primeiro; V3
     inteiro depende do barramento Redis pub/sub (D5) ainda sem design.
3. **Propor escopo reduzido e verificável**, não o módulo inteiro de uma vez — ex: "posso construir
   a tabela vazia com RLS certo, mas sem nenhum agente consumindo até termos dado real" é uma
   proposta válida; "construir os 6 categorias de memória com busca semântica hoje" não é, sem
   confirmação explícita do usuário sobre a conta Supabase.
4. **Esperar confirmação explícita** do usuário sobre escopo e fonte de dado antes de tocar em
   N8N ou `jarvis-os/`. Isto não é burocracia — é a diferença entre honrar D9 e repetir o erro que
   a gerou.
5. **Se confirmado**, tratar o restante da entrega como uma feature normal a partir daqui — siga
   `new-feature.md`, `new-automation.md` e/ou `new-database.md` conforme a camada, agora com escopo
   já validado.
6. **Se parcialmente confirmado** (ex: "pode criar a tabela mas não o agente ainda"), documente
   exatamente onde a entrega parou e o que falta para desbloquear o resto — atualize
   `context/roadmap.md` refletindo o novo estado (não mais "não iniciado", mas "parcialmente
   construído, bloqueio X resolvido, bloqueio Y ainda pendente").
7. **Nunca ativar/conectar nada desse módulo à hierarquia de produção** (JARVIS CORE, Diretoria)
   até o módulo estar completo o suficiente para não expor um agente "capenga" ao usuário no dia a
   dia.

## Skills envolvidas

- `[[../skills/product/SKILL]]` — avaliação de prontidão do módulo antes de construir.
- `[[../skills/software-architect/SKILL]]` — se o módulo introduz decisão estrutural nova (ex:
  design do barramento Redis do V3).
- `[[../skills/database/SKILL]]` — se o desbloqueio depende de definir a conta/schema Supabase.
- Skills globais `n8n-agents`, `n8n-subworkflows` — uma vez confirmado o escopo e a construção
  começar de fato.

## Critérios de conclusão

- Nenhuma linha de workflow N8N ou código `jarvis-os/` foi escrita para o módulo antes da
  confirmação explícita do usuário sobre escopo e fonte de dado.
- O bloqueio real do módulo foi nomeado ao usuário, não escondido nem contornado silenciosamente.
- Se construído (mesmo parcialmente), `context/roadmap.md` reflete o novo estado real.
- Nenhum agente "capenga" (sem dado real, sem ferramenta real) foi wired à hierarquia de produção.

## Armadilhas comuns

- Interpretar um prompt dump longo como aprovação implícita para construir tudo — o erro que
  gerou a memória `feedback-confirm-before-consolidation`.
- Construir a "casca" de um módulo (agente com prompt bonito, zero dado real) só para mostrar
  progresso — vira exatamente o tipo de stub que D7 proíbe.
- Resolver o bloqueio de fonte de dado sozinho, escolhendo um projeto Supabase por conta própria —
  a confirmação de qual conta usar é do usuário, especialmente por causa do risco de misturar dado
  de cliente com dado interno (D3).
- Ativar um módulo parcialmente construído na hierarquia de produção "para testar" — testes
  controlados não precisam de wiring em produção.
