# Checklist — IA / Agentes

Use ao criar ou editar qualquer agente de IA (JARVIS CORE, Diretoria, Gerência, especialista) ou
prompt de sistema. Complementa [[../skills/ai/SKILL]] e [[../skills/agents/SKILL]] — para
sintaxe/configuração de nó N8N, combine sempre com a skill global `n8n-agents`.

## Antes de criar um agente novo

- [ ] Verifiquei se um agente equivalente já existe na hierarquia (`context/architecture.md`) antes de criar um novo
- [ ] Confirmei que este agente tem capacidade distintiva real (ferramenta real, dado real) — não é um prompt vazio disfarçado de especialista, conforme D7
- [ ] Identifiquei o pai correto na hierarquia: Diretoria Executiva wired direto no JARVIS CORE; Gerência wired no diretor pai, nunca direto no JARVIS
- [ ] Confirmei escopo com o usuário se o agente pertence a um módulo do roadmap ainda não construído (Memory, CRM Intelligence, Voice, Vision) — ver D9

## Padrão estrutural do agente (não é opcional)

- [ ] Workflow segue exatamente `Execute Workflow Trigger (Define Below; campos pergunta/contexto) → AI Agent → Set "Return"`
- [ ] O workflow pai chama este agente via `@n8n/n8n-nodes-langchain.toolWorkflow` conectado à entrada `ai_tool`
- [ ] `$fromAI()` preenche `pergunta`/`contexto`, nunca um valor de segurança (tenant, credencial)
- [ ] Nenhuma tentativa foi feita de conectar a saída `main` de um Agent diretamente como ferramenta de outro Agent (não funciona no N8N)

## System prompt

- [ ] Persona e escopo do agente estão documentados diretamente no campo do nó, não só na cabeça de quem construiu
- [ ] Prompt não instrui o agente a inventar dado quando uma fonte estiver indisponível — reforça o princípio `DataState<T>`/honestidade também na resposta em texto
- [ ] Prompt de sistema não está inflado com contexto que o agente raramente usa (custo de tokens desnecessário)
- [ ] Tom e modo (empresarial/pessoal) do agente são consistentes com a persona do JARVIS CORE quando aplicável

## Ferramentas do agente (`ai_tool`)

- [ ] Nome e descrição de cada ferramenta são claros o suficiente para o modelo escolher corretamente — nome/descrição são, na prática, parte do prompt
- [ ] Agente não tem ferramentas irrelevantes à sua função anexadas "por via das dúvidas" — cada ferramenta a mais é custo de latência e tokens
- [ ] Nós `supabaseTool` anexados seguem o padrão de 8 nós existentes (`getAll`, `limit 20`, `tenant_id` hardcoded)
- [ ] Se o agente usa `builtInTools.webSearch` (padrão dos bots de pesquisa), confirmei que não precisa de credencial extra de busca

## Memória

- [ ] `Window Buffer Memory` (ou equivalente) usado quando o agente precisa de contexto de conversa
- [ ] Tamanho de janela é adequado ao caso de uso — não guarda histórico maior que o necessário (custo e ruído)
- [ ] `sessionId` é definido de forma que não vaze contexto entre conversas não relacionadas

## Saída estruturada (quando aplicável)

- [ ] Se o agente precisa de saída em formato fixo (JSON), um Output Parser está configurado, não um parsing manual frágil de texto livre
- [ ] `autoFix` do parser está habilitado quando aplicável, para tolerar pequenas variações do modelo

## Honestidade de dado no output do agente

- [ ] Resposta do agente nunca apresenta como certo um dado que não foi de fato buscado com sucesso
- [ ] Briefing/relatório autônomo (ex: `Autonomous Daily Briefing`) compõe check-in honesto sem inventar eventos/alertas inexistentes
- [ ] Se uma fonte de dado do agente está indisponível, a resposta comunica isso, não preenche o vazio com suposição

## Modelo e custo

- [ ] Modelo (OpenAI, credencial `HfugilsRXkyxH321`) é adequado à complexidade da tarefa — não usar o modelo mais caro por padrão sem necessidade
- [ ] Bots de pesquisa autônoma não são chamados quando uma resposta direta do modelo já resolveria

## Ativação e produção

- [ ] Agente novo nasce inativo — ativação é decisão explícita do usuário
- [ ] Nome do workflow segue `[G-TECH AI OS] Nome do Agente`
- [ ] Validado via `n8n_validate_workflow` antes de considerar pronto

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Testei o agente com uma pergunta real, não só um "oi" de smoke test
- [ ] Documentei o novo agente em `context/architecture.md` se ele entra na hierarquia permanente
