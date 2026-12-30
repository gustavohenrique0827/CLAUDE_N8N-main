# Playbook — Construir um Novo Agente de IA no N8N

## Cenário

Gustavo pede um novo especialista para a hierarquia do JARVIS (ex: um agente para uma nova
Gerência). Este playbook combina `[[../skills/agents/SKILL]]`, `[[../skills/automation/SKILL]]`,
`[[../skills/software-architect/SKILL]]` e as skills globais `n8n-*`.

## Passo a passo

1. **Confirmar a necessidade real** — este agente tem capacidade distintiva (dado real,
   ferramenta real) ou seria mais um stub? Ver a "Deliberate scope decision" em
   `[[../context/architecture.md]]`: não construir especialista sem capacidade real.
2. **Posicionar na hierarquia** — a quem ele se reporta (Diretoria ou Gerência)? Quem o chama?
   Ver `[[../context/architecture.md]]` para o mapa atual.
3. **Desenhar o system prompt** — usar `[[../templates/prompt]]`, com a seção "ESTADO ATUAL"
   honesta desde o início (ver `[[../guides/prompt-library]]`).
4. **Construir o workflow** — seguir `[[../templates/workflow]]` (Execute Workflow Trigger →
   AI Agent → Set Return). Consultar `n8n-agents` e `n8n-subworkflows` (skills globais) para a
   configuração exata do nó.
5. **Conectar ferramentas** — se o agente precisa de dado real (ex: Axis), usar `supabaseTool`
   com filtro de tenant hardcoded (nunca `$fromAI`) — ver `[[../context/decisions.md]]`, D4.
6. **Wiring no pai** — nó `toolWorkflow` no workflow pai, conectado à entrada `ai_tool`, com
   `$fromAI()` preenchendo `pergunta`/`contexto`.
7. **Validar** — `n8n_validate_workflow` (skill global `n8n-validation-expert`) antes de
   qualquer teste com dado real.
8. **Testar ponta a ponta** — `n8n_test_workflow` com pergunta real via o pai (JARVIS CORE ou o
   diretor pai direto).
9. **Manter inativo até aprovação explícita** — nunca ativar automaticamente.
10. **Documentar** — atualizar `[[../context/architecture.md]]` com o novo workflow ID e
    posição na hierarquia.

## Skills envolvidas
`[[../skills/agents/SKILL]]`, `[[../skills/automation/SKILL]]`,
`[[../skills/software-architect/SKILL]]`, `[[../skills/security/SKILL]]` (filtro de tenant).
