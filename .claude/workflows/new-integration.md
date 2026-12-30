# Workflow: Nova Integração Externa

## Quando usar

Um agente N8N precisa falar com um serviço externo novo — uma API de terceiro, um novo canal de
mensageria, uma credencial que ainda não existe na instância. Diferente de `new-automation.md`
(que cria o agente inteiro) e `new-api.md` (rota do backend `jarvis-os/`), este workflow cobre
especificamente a parte de **credencial + chamada HTTP/nó nativo** que uma ferramenta de agente
vai usar.

## Pré-requisitos

- Você confirmou que a integração não é redundante com o que já existe: WAHA
  (`automacao-target-waha.vr4mar.easypanel.host`) para WhatsApp — nunca Evolution API
  (`5bxDG5dRAdFN2fV4`, descontinuada, D2) —, OpenAI (`HfugilsRXkyxH321`) para LLM, Axis/Supabase
  para dado interno da G-TECH.
- Você sabe se o serviço externo exige uma credencial nova. Se sim, você confirmou com o usuário
  onde ela será armazenada antes de criar — nunca inserir token/API key direto em um nó
  (`context/coding-standards.md`).
- Você sabe se o dado que essa integração traz é de cliente ou interno da G-TECH — nunca misturar
  os dois (regra permanente da biblioteca, `.claude/CLAUDE.md`).

## Passo a passo

1. **Preferir nó nativo antes de HTTP Request genérico.** Use `search_nodes` (MCP) para checar se
   o N8N já tem um nó dedicado para o serviço — só caia para `HTTP Request` genérico se não
   houver nó nativo ou se o nativo não cobrir a operação necessária (`CLAUDE.md` raiz).
2. **Criar/confirmar a credencial**:
   - Serviço já mapeado na instância (WAHA, OpenAI, Axis): reutilize a credencial existente —
     nunca crie uma segunda credencial para o mesmo serviço sem motivo.
   - Serviço novo: crie a credencial via `n8n_manage_credentials` (MCP), nunca hardcoded no nó.
     Consulte `n8n-mcp-tools-expert` antes da chamada. Se a conta N8N tiver mais de uma instância
     visível, consulte `n8n-multi-instance` antes de escrever a credencial.
3. **Configurar o nó de chamada** com a skill `n8n-node-configuration` (campos obrigatórios,
   `displayOptions`) e, se for `HTTP Request`, revisar timeout e método explicitamente — nunca
   deixar timeout infinito numa chamada síncrona dentro do fluxo do agente.
4. **Tratar erro da chamada explicitamente**: siga a skill global `n8n-error-handling` — uma
   integração externa que falha deve produzir uma saída de erro tratável pelo Agent (ex: "a
   ferramenta X não respondeu"), nunca travar o workflow inteiro sem sinalização.
5. **Se a integração é usada por um agente como ferramenta**: exponha como sub-nó conectado à
   entrada `ai_tool`, com nome e descrição claros — o nome/descrição da ferramenta *é* a instrução
   que o modelo lê para decidir quando chamá-la (`n8n-agents`).
6. **Se a integração envolve mensageria** (WhatsApp/e-mail): trave o destinatário para o
   número/conta do próprio Gustavo (`5563981123932` no caso do WAHA) a menos que o usuário
   autorize broadcast explicitamente — regra permanente (`feedback-no-broadcast-without-authorization`,
   D10).
7. **Validar isoladamente** antes de conectar a um agente: `n8n_test_workflow`/execução manual do
   nó/sub-workflow que encapsula a chamada, confirmando que o retorno tem o formato esperado.
8. **Documentar a credencial nova** em `context/stack.md` (lista de credenciais da instância) se
   ela for reaproveitável por outros agentes futuros.

## Skills envolvidas

- `[[../skills/automation/SKILL]]` — lidera a integração do lado N8N.
- `[[../skills/security/SKILL]]` — armazenamento de credencial, nunca hardcoded.
- `[[../skills/backend/SKILL]]` — se a integração equivalente também precisa existir como rota no
  `jarvis-os/` (ex: WAHA consumido tanto pelo agente quanto pelo dashboard).
- Skills globais `n8n-node-configuration`, `n8n-error-handling`, `n8n-expression-syntax`,
  `n8n-multi-instance` (se aplicável), `n8n-mcp-tools-expert`.

## Critérios de conclusão

- Credencial nova (se houve) criada via sistema nativo do N8N, nunca em texto no nó.
- Nó nativo usado quando existe; `HTTP Request` genérico só quando justificado.
- Erro da integração tratado explicitamente, não silencioso.
- Mensageria (se aplicável) restrita ao número/conta do próprio Gustavo sem autorização explícita
  em contrário.
- Testado isoladamente antes de virar ferramenta de um agente.

## Armadilhas comuns

- Recriar uma credencial para um serviço que já existe na instância porque o nome não bateu
  exatamente (ex: confundir "Supabase account" com "Supabase account 2").
- Usar Evolution API para WhatsApp em vez de WAHA — decisão já revertida (D2).
- Deixar a chamada HTTP sem tratamento de timeout/erro, fazendo o agente parecer "travado" quando
  na verdade é a integração externa que não respondeu.
- Nome/descrição de ferramenta vagos (`"chama a API"`) — o modelo não vai saber quando usá-la.
- Esquecer a trava de destinatário único em uma integração de mensageria nova.
