# Agentes padrão: 80% fixo, 20% do cliente

Regra de produto (Gustavo, 2026-10-08): todo agente é **80% padrão** (estrutura do workflow + prompt-base, idêntico em todas as
empresas) e **20% editável pelo cliente** (dados e instruções que ficam no banco do SPY). O modelo vive na pasta
`Clientes / PLUPPEX DIGITAL MACHINES LTDA` (tag `padrao-cliente`); o Agente de Implementação copia o modelo para cada cliente novo.
Este arquivo é a especificação do que é o 20% e onde ele mora, para construir/ajustar as telas de edição no SPY.

## Os 20% editáveis (valem para todos os agentes)

| # | O quê | Onde fica no banco | Tela no SPY | Quem edita |
|---|---|---|---|---|
| 1 | **Perfil da empresa**: nome que a IA usa (`ia_nome_comercial`), nome do agente de vendas (`ia_nome_agente`, padrão "Júlia"), o que é, quem são os clientes, fundadores, história, método, diferenciais, horário, FAQ; site e endereço | `app_settings` (key `empresa_dados`, jsonb) | Configurações → Empresa → Dados da Empresa (bloco "Perfil da empresa para a IA") — **existe** | Admin da empresa |
| 2 | **Produtos**: nome, tipo/categoria, preço, descrição, tags, detalhes (duração, ciclo), materiais/criativos e o bloco "Para a IA vender este produto": o que é, para quem é, benefícios, planos/valores/condições, como funciona, objeções | `products` (+ `type_attributes.ia_*`, `attachments`) | Produtos → modal do produto (abas Informações e Arquivos) — **existe** | Admin da empresa |
| 3 | **Instruções do agente**: tom, perguntas de descoberta, regras de fechamento, jeito de falar. Uma por agente e por empresa | `ai_agent_prompts` (`agent_key`: `sdr`, `closer`, `radar`, `agente_secreto`; `tenant_id`) | Configurações → Sistema → Aurora → Agentes ("Ver prompt"/editor) — **existe**, é um textarea único | Admin da empresa |
| 4 | **Equipe e closers**: nomes, telefones, cargo com "closer", rodízio | `colaboradores` | Configurações → Equipe / Rodízio de leads — **existe** | Admin da empresa |
| 5 | **Funis e direcionamento por produto/horário** | `crm_funis` (+ `produto_ids`, horários, `contexto_ia`) | Configurações → CRM → Funis — **existe** | Admin da empresa |
| 6 | **Sessão de WhatsApp** do agente | `whatsapp_instances` | Integrações — existe | Admin / implantação |
| 7 | Conhecimento extra (regras de venda, casos) | `ai_knowledge_base` | Sistema → Conhecimento extra (**interno, só master**) | Master da plataforma |
| 8 | Lições da IA (aprendizado diário e manuais) | `aurora_learnings` | Sistema → Aprendizado da IA (**interno, só master**) | Master da plataforma |

Limites que os agentes aplicam ao ler: base de conhecimento 16.000 caracteres no total e 4.000 por entrada; cada campo do perfil 1.500;
cada campo "para a IA" do produto 1.800; catálogo até 40 produtos. O que passar é cortado.

### Sugestão de estrutura do item 3 (sem mudar o n8n)
O n8n lê o texto inteiro. Para a tela ficar organizada, grave seções com título em maiúsculas dentro do mesmo texto:
`TOM`, `PERGUNTAS DE DESCOBERTA`, `FECHAMENTO`, `REGRAS DA EMPRESA`, `OFERTA`. A tela pode mostrar um campo por seção e montar o texto.
Para o `sdr`, a linha pode ainda ter `NOME COMERCIAL: <nome>` (usado só se o campo do perfil estiver vazio).

## Os 80% fixos, por agente (nos workflows da pasta Pluppex)

### Agente de Vendas 1 — Júlia SDR (`MICRLqDmuXmfWHJG`)
Prompt fixo (sem nome de empresa): identidade, fonte de dados e regras de produto, conversa, abertura e confirmação de nome, roteiro em 7 etapas,
descoberta, humanização, BANT e gate de orçamento, venda consultiva, upsell, preços e condições, objeções, organização no SPY, notas, pipeline,
handoff, veracidade, segurança, concorrentes, **orquestração do Closer**, reuniões, valores, como se apresenta, adaptação em tempo real,
**como ler os blocos da empresa**, **estilo de venda por tipo de produto**, condução/fechamento/notas, confidencialidade do aprendizado, áudios e formato WhatsApp.
Estrutura fixa: debounce, áudio, extração, score/BANT, roteamento/handoff, notas automáticas, memória do lead, histórico de conversa, agenda/atividades do lead,
catálogo, aprendizados, balões, digitando.
Recebe do banco (20%): itens 1 a 5 e 8 acima, mais o lead (notas, memória, agenda, tarefas, atividades).

### Agente de Vendas 2 — Closer AI (`xrETUGoCu3MHKroP`)
Prompt fixo: identidade, fontes, missão, como analisar a objeção, **formato da resposta** (consulta da vendedora com o marcador
`[CONSULTA DA VENDEDORA NO WHATSAPP]` → "Leitura / Resposta sugerida / Próximo passo" em até 90 palavras; consulta de diretor → estruturada com frameworks),
ferramentas, limites e estilo. Recebe do banco: itens 1, 2 e 3 (`closer`) e 8.

### Radar (`X25VZukPX62cAfli`)
Instrução fixa de classificação (o que é e o que não é oportunidade, regras de saída do JSON). Recebe do banco: itens 1, 2, 3 (`radar`), 8 e os grupos monitorados
(`grupos monitorados`: vendedor responsável e nome do grupo). A busca de prospects (Google Maps/Gemini) não tem prompt editável.

### Agente Secreto (`fAI9d1fmHdgogSTE`)
Prompt fixo de extração (papel, 7 regras de extração: quem disse o quê, só evidência, ids do catálogo, etapa só da lista, datas ISO, resumo acionável, BANT)
e o esquema de campos. Recebe do banco: itens 1, 2, 3 (`agente_secreto`; a mesma chave é lida pelo CRM Customer Intelligence) e o funil do tenant.

## Como o contexto chega aos agentes
Helper `[G-TECH AI OS] Helper - Contexto da Empresa (SPY)` (`pCA6bQB2MTM3NdTX`): dado o `tenant_id`, devolve `empresa_nome`, `bloco_empresa` (perfil + base de
conhecimento) e `bloco_catalogo` (produtos). Usado por Closer, Radar e Agente Secreto. A Júlia tem a mesma lógica embutida (nós `Consolidar Contexto da Empresa`).

## Regras para mexer
* Nada de nome de empresa, produto ou preço dentro do workflow ou do prompt fixo: tudo isso vem do banco.
* Um workflow só entra no modelo se estiver na pasta Pluppex **e** com a tag `padrao-cliente`.
* Sub-workflow chamado como ferramenta: gatilho com `inputSource: workflowInputs` e campos tipados, e `schema` preenchido no nó toolWorkflow (senão chega tudo `null`).
* Depois do `Supabase`/`executeWorkflow`, o item muda: leia dados anteriores por nome de nó (`$('Nó').first()`), não por `$json`.

## Onde mora o prompt base (80%) — atualização única (2026-10-08)
O prompt fixo de cada agente **não está mais dentro do workflow**: fica em `ai_agent_prompts.base_prompt` da **linha padrão** (`tenant_id` nulo) de cada
`agent_key` (`sdr`, `closer`, `radar`, `agente_secreto`) e é lido ao vivo a cada execução. Editar essa linha muda o agente em **todas as empresas, na hora**,
sem copiar nada. Cada workflow guarda um texto de segurança (fallback) usado só se o banco falhar; nesse caso `prompt_base_origem` sai como `fallback`.
* Marcadores preenchidos automaticamente: `sdr` → `[[AGENTE]]`; `closer` → `[[EMPRESA]]`, `[[DATA]]`, `[[TENANT_ID]]`, `[[BLOCOS]]`, `[[INSTRUCOES]]`. Não apagar.
* Histórico: tabela `agent_prompt_base_history` (a versão anterior é gravada por trigger a cada alteração do prompt base), para voltar atrás.
* Tela: Sistema → Treinamento dos agentes (master) → "Prompt base (80%)" (editável, pede confirmação, mostra versões anteriores).
* O que NÃO propaga sozinho: mudanças na estrutura do workflow (nós, conexões). Essas ainda exigem atualizar o modelo e recopiar/sincronizar as cópias dos clientes.
* O texto de segurança dentro de cada workflow pode ficar defasado em relação ao banco; ao mudar o prompt base de forma grande, vale atualizá-lo na próxima manutenção.
