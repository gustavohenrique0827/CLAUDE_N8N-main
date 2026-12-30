# Guia — Configuração do Servidor MCP (N8N)

## Estrutura real deste projeto

Dois arquivos na raiz do repositório: `mcp.json` (configuração original) e `.mcp.json` (lido pelo
Claude Code, gerado a partir do primeiro). Ambos contêm a URL da instância N8N e a API key —
**nunca exibir o conteúdo desses arquivos em resposta, log, ou commit**.

```jsonc
// Estrutura conceitual — NUNCA copiar valor real de API key para qualquer outro arquivo
{
  "mcpServers": {
    "n8n-mcp": {
      "command": "{{comando de execução do servidor MCP}}",
      "env": {
        "N8N_API_URL": "https://automacao-target-n8n.vr4mar.easypanel.host",
        "N8N_API_KEY": "{{NUNCA expor — variável de ambiente ou secret manager}}"
      }
    }
  }
}
```

## Regras de segurança

- A API key do N8N nunca aparece em texto plano em nenhum arquivo versionado ou resposta gerada.
- Se `.mcp.json` precisar ser regenerado, fazer isso a partir de `mcp.json` sem imprimir o
  conteúdo na conversa.
- Rotação de API key: se uma key vazar (ex: aparecer em log), gerar uma nova nas configurações do
  N8N e atualizar `mcp.json`/`.mcp.json` imediatamente.

## Verificar que o MCP está conectado

Antes de qualquer sessão de trabalho que dependa de operação N8N, confirmar que as ferramentas
`n8n_*` estão disponíveis — houve pelo menos um caso registrado (ver
`[[../context/roadmap.md]]`) de desconexão do MCP no meio de uma sessão, que bloqueou todo
trabalho de automação até a reconexão.

## Múltiplas instâncias

Este projeto usa uma única instância N8N. Se um dia mais de uma instância for adicionada à
configuração, consultar a skill global `n8n-multi-instance` antes de qualquer operação — o risco
de escrever na instância errada é real e documentado nessa skill.
