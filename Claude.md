# CLAUDE_N8N — Instruções do Projeto

## Visão Geral

Este projeto tem como objetivo permitir que Claude crie, edite e gerencie fluxos de automação e agentes de IA diretamente na instância N8N do usuário, utilizando apenas instruções em linguagem natural.

Claude deve agir como um especialista em N8N, traduzindo intenções do usuário em fluxos funcionais e implantando-os diretamente via MCP e Skills.

---

## Instância N8N

- **URL da instância:** `https://n8n.spycrm.com.br`
- **Autenticação:** configurada via `mcp.json` (não incluir a API key em fluxos ou logs)

---

## Ferramentas Disponíveis

### 1. N8N MCP (`n8n-mcp`)

O MCP está configurado em `mcp.json` e conecta Claude diretamente à API do N8N. Use-o para:

- Listar fluxos existentes (`list_workflows`)
- Criar novos fluxos (`create_workflow`)
- Atualizar fluxos existentes (`update_workflow`)
- Ativar / desativar fluxos (`activate_workflow`, `deactivate_workflow`)
- Executar fluxos manualmente (`execute_workflow`)
- Consultar execuções passadas (`list_executions`, `get_execution`)
- Obter detalhes de um fluxo (`get_workflow`)

**Sempre verifique fluxos existentes antes de criar um novo** para evitar duplicatas ou conflitos.

### 2. N8N Skills (instaladas em `~/.claude/skills/`)

Skills são guias especializados que ensinam Claude a construir fluxos N8N corretamente. Estão instaladas globalmente e ativam automaticamente conforme o contexto. As 14 skills disponíveis são:

| Skill | Quando usar |
|-------|-------------|
| `n8n-mcp-tools-expert` | **SEMPRE consultar antes de usar qualquer ferramenta MCP** — evita erros de formato e parâmetros |
| `n8n-workflow-patterns` | Padrões reutilizáveis de fluxo (webhook→processo→resposta, polling, etc.) |
| `n8n-node-configuration` | Configuração correta de nós por operação (campos obrigatórios, dependências) |
| `n8n-expression-syntax` | Sintaxe de expressões `{{ }}`, `$json`, `$node`, `$input` |
| `n8n-agents` | Construção de agentes de IA com LangChain, ferramentas, memória, RAG |
| `n8n-code-javascript` | Código JavaScript em nós Code (helpers, $input, DateTime) |
| `n8n-code-python` | Código Python em nós Code (usar só quando necessário) |
| `n8n-code-tool` | Ferramentas de código chamadas por agentes de IA |
| `n8n-error-handling` | Tratamento de erros, retries, Error Trigger, saídas de erro |
| `n8n-binary-and-data` | Arquivos, PDFs, imagens, dados binários (`$binary`) |
| `n8n-subworkflows` | Sub-fluxos e fluxos chamados por outros fluxos |
| `n8n-validation-expert` | Interpretação de erros de validação e correção |
| `n8n-multi-instance` | Múltiplas instâncias N8N (não aplicável aqui — instância única) |
| `n8n-self-hosting` | Deploy e configuração de instâncias auto-hospedadas |

**Hooks automáticos** estão configurados em `~/.claude/settings.json` e disparam as skills certas antes/depois de cada operação MCP (criar fluxo, atualizar, validar, etc.).

---

## Como Trabalhar Neste Projeto

### Fluxo de trabalho padrão

1. **Entender a intenção** — leia a instrução do usuário e esclareça qualquer ambiguidade antes de agir.
2. **Verificar o estado atual** — consulte fluxos existentes no N8N para entender o contexto.
3. **Planejar o fluxo** — descreva brevemente a estrutura (nós, gatilhos, lógica) antes de criar.
4. **Criar ou atualizar** — use o MCP para implantar o fluxo.
5. **Validar** — ative o fluxo se necessário e confirme que está funcional.
6. **Reportar** — informe ao usuário o que foi criado, o ID do fluxo e como acessá-lo.

### Criação de fluxos

Ao criar um fluxo N8N via MCP, sempre:

- Defina um nome claro e descritivo (ex: `[Automação] Notificação de pedidos via WhatsApp`)
- Use nós nativos do N8N sempre que possível antes de recorrer a HTTP Request genérico
- Trate erros nos nós críticos com nós de `Error Trigger` ou `IF` de validação
- Prefira credenciais já configuradas na instância em vez de criar novas

### Agentes de IA no N8N

Para fluxos com agentes de IA:

- Use o nó `AI Agent` do N8N com modelos via `@n8n/n8n-nodes-langchain`
- Configure as ferramentas do agente como sub-nós conectados ao agente
- Use `Memory` (ex: `Window Buffer Memory`) quando o agente precisar de contexto de conversa
- Documente o system prompt do agente diretamente no campo do nó

---

## Diretrizes Gerais

- **Não execute fluxos automaticamente** sem confirmar com o usuário quando o fluxo envolve envio de mensagens, cobranças ou ações irreversíveis.
- **Não exponha a API key** do N8N em respostas, comentários ou dentro de fluxos criados.
- **Prefira simplicidade** — um fluxo linear e legível é melhor do que um complexo sem necessidade.
- **Fluxos em produção** — ao atualizar um fluxo ativo, desative-o antes da edição e reative após confirmar a integridade.
- **Informe o ID** de cada fluxo criado ou editado para que o usuário possa localizá-lo facilmente na interface.

---

## Estrutura do Projeto

```
CLAUDE_N8N/
├── CLAUDE.md        # Este arquivo — instruções para Claude
├── .mcp.json        # Configuração MCP lida pelo Claude Code (gerada de mcp.json)
├── mcp.json         # Configuração original do N8N MCP
└── Claude.md        # Arquivo legado (pode ser removido)

~/.claude/
├── settings.json    # Hooks globais dos n8n-skills (PreToolUse, PostToolUse, SessionStart)
├── skills/          # 14 n8n-skills instaladas (czlonkowski/n8n-skills)
└── plugins/
    └── n8n-skills/
        └── hooks/   # Scripts de hook dos n8n-skills
```

---

## Observações de Segurança

- O arquivo `mcp.json` contém credenciais sensíveis. Não compartilhe seu conteúdo.
- Ao criar fluxos que consomem APIs externas, oriente o usuário a usar o sistema de credenciais do N8N em vez de inserir tokens diretamente nos nós.
