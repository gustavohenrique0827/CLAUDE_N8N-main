# Examples — Esqueletos de Workflow N8N

Seguem o padrão obrigatório descrito em `[[../context/architecture.md]]` e
`[[../templates/workflow]]`.

## 1. Agente especialista simples (sem ferramenta externa)

```
Workflow: [G-TECH AI OS] Gerência Exemplo

1. Execute Workflow Trigger (Define Below)
   inputs: pergunta (string), contexto (string)
2. AI Agent
   systemMessage: "Você é a Gerência Exemplo... [ver templates/prompt]"
   model: OpenAI (credencial existente)
3. Set "Return"
   resposta = {{ $json.output }}
```

## 2. Agente com ferramenta de dado real (Axis)

```
Workflow: [G-TECH AI OS] Financial Intelligence

1. Execute Workflow Trigger (Define Below)
   inputs: pergunta (string), contexto (string)
2. AI Agent
   tools:
     - supabaseTool "Consultar Finance Entries Axis"
         table: finance_entries
         operation: getAll
         limit: 20
         orderBy: created_at.desc
         filter: tenant_id eq 27ef95ee-84dd-499e-9f25-cd9baecb5fe4  (hardcoded, nunca $fromAI)
3. Set "Return"
   resposta = {{ $json.output }}
```

## 3. Wiring do pai chamando o filho

```
Workflow pai: [G-TECH AI OS] JARVIS CORE

AI Agent (JARVIS CORE)
  ai_tool <- toolWorkflow "CFO AI"
              workflowId: Q5ch3ea4kkENEUo2
              fields: pergunta = {{ $fromAI('pergunta') }}, contexto = {{ $fromAI('contexto') }}
```

Este é o mecanismo real que permite o JARVIS CORE delegar para qualquer um dos 10 agentes da
Diretoria Executiva — ver a lista completa de IDs em `[[../context/architecture.md]]`.
