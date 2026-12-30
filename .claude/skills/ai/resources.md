# Resources — AI Engineer / Prompt Engineer

## Referências internas
- `[[../agents/SKILL]]` — design de agentes com ferramentas/memória (camada acima de prompt puro).
- `[[../../templates/prompt]]` — template de system prompt no formato usado pelo JARVIS.
- `[[../../context/architecture.md]]` — exemplos reais de agentes e suas seções "ESTADO ATUAL".
- `[[../../context/product.md]]` — princípio de honestidade de estado.

## Skills globais N8N relevantes
- `n8n-agents` — configuração do nó AI Agent no N8N (model/memory/tools/outputParser).
- `n8n-expression-syntax` — sintaxe de expressão usada para montar prompt dinâmico a partir de
  dado de nó anterior.

## Ferramentas e técnicas
- Avaliação com conjunto de casos de teste versionado (golden set) em vez de julgamento ad hoc.
- Structured output / function calling para saída que alimenta outro sistema.
- Comparação lado a lado (A/B de prompt ou modelo) antes de qualquer troca em produção.

## Leitura de referência
- Documentação oficial de prompt engineering do provedor de modelo usado (OpenAI, no caso deste
  projeto — credencial `HfugilsRXkyxH321`, ver `[[../../context/stack.md]]`).
- OWASP Top 10 for LLM Applications — riscos de prompt injection e vazamento de dado.
