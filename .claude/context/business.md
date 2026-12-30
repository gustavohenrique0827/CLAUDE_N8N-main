# Negócio — G-TECH SOLUÇÕES DIGITAIS

## Quem é a empresa

G-TECH SOLUÇÕES DIGITAIS, fundada e liderada por **Gustavo Henrique** (CEO). Empresa de
tecnologia que presta automação/IA para clientes (ex: Target AgroTech) e desenvolve produtos
próprios (Chamaí, G-TECH ERP, citados no roadmap de Product Intelligence — ver [[roadmap]]).

Entidade legal identificada no schema Axis: **PLUPPEX DIGITAL MACHINES LTDA** — tenant único do
projeto Supabase Axis/Pluppex (`tenant_id 27ef95ee-84dd-499e-9f25-cd9baecb5fe4`), a plataforma
CRM/ERP própria da G-TECH. Ver [[architecture]] para os detalhes técnicos dessa fonte de dado.

## Duas frentes de negócio distintas — não confundir

1. **Automação para clientes** — workflows N8N para terceiros, ex:
   "[Target AgroTech] Agente Liane", usando o projeto Supabase `Target-Agrotech-CRM`. Dado de
   cliente, nunca deve se misturar com dado interno da G-TECH.
2. **Operação interna da própria G-TECH**, orquestrada pelo JARVIS — usa o projeto Supabase
   Axis/Pluppex como fonte de verdade (leads, clientes, contratos, propostas, financeiro,
   projetos de desenvolvimento, campanhas de marketing, RH, educação).

Qualquer skill de negócio (vendas, marketing, CRM, financeiro) aplicada neste projeto deve
deixar claro para qual das duas frentes está atuando antes de recomendar uma ação ou tocar dado.

## Estrutura organizacional refletida no JARVIS

O JARVIS modela a própria estrutura de gestão da G-TECH: Diretoria Executiva (CEO, CTO, CFO,
CCO, COO, CMO, CPO, CIO, CHRO, Jurídico) com Gerências táticas abaixo de cada diretor — ver
[[architecture]] para o mapa completo de workflows. Isso não é apenas modelagem de IA: reflete
como Gustavo pensa a operação da empresa, então recomendações de skills como [[../skills/ceo/SKILL]],
[[../skills/cfo/SKILL]] etc. devem respeitar essa mesma hierarquia de responsabilidade ao
recomendar quem decide o quê.

## Dado financeiro e de projeto já é real

`finance_entries` e `dev_sprint_tasks` no Axis já têm dado real de produção — não são schema
vazio de demonstração. Qualquer skill financeira ou de gestão de projeto que toque esse dado
trata como produção, não como ambiente de teste.

## Fase atual do negócio (relevante para prioridades)

A empresa está em fase de **construir sua própria infraestrutura de operação** (o JARVIS) antes
de escalar processos comerciais/marketing formais em cima dela — por isso o roadmap prioriza
módulos de inteligência interna (financeiro, produto, CRM próprio) e adia sistemas voltados para
fora (marketing intelligence, aquisição) até haver dado real suficiente para não fabricar
métrica. Ver [[roadmap]] para o detalhe de bloqueios por módulo.
