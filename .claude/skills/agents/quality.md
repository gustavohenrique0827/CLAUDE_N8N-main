# Critérios de qualidade mensuráveis — Agents

Sinais objetivos que separam "agente construído" de "agente bem desenhado" neste projeto. Ver
[[SKILL.md]] para os critérios qualitativos e [[checklist.md]] para o processo que produz esses
sinais.

## Capacidade distintiva

- **Taxa de aprovação no teste D7**: 100% dos agentes/ferramentas recomendados têm uma resposta
  concreta e verificável para "o que isso faz que o modelo não faz sozinho?" — qualquer resposta
  vaga ("melhora a resposta", "deixa mais completo") reprova o critério.
- **Zero ferramenta decorativa**: nenhuma ferramenta conectada a um agente existe sem ser
  genuinamente necessária para uma capacidade real (dado real, ação real, busca real).

## Posicionamento hierárquico

- **100% de conformidade com o esqueleto obrigatório**: todo agente novo segue
  `Execute Workflow Trigger → AI Agent → Set "Return"` (D1), verificável por inspeção do workflow
  via `n8n_get_workflow`.
- **Rastreabilidade de pai**: todo agente tem um pai identificável na hierarquia documentada em
  [[../../context/architecture.md]] — zero agente "órfão" sem justificativa.

## Memória

- **Decisão explícita presente**: 100% dos agentes têm uma decisão de memória documentada (mesmo
  que a decisão seja "curto prazo padrão, sem necessidade de mais") — ausência de decisão é falha.
- **Zero implementação de memória de longo prazo sem confirmação de conta Supabase**: qualquer
  tabela de memória persistente criada sem essa confirmação prévia é reprovada automaticamente,
  independente de funcionar tecnicamente.

## RAG

- **Verificação de corpus antes de recomendação**: 100% das recomendações de pipeline de
  recuperação são precedidas de uma verificação concreta de corpus real disponível.
- **Zero RAG "de demonstração"**: nenhum pipeline é apresentado como funcional usando documento de
  exemplo/fictício no lugar de corpus real.

## Segurança e isolamento

- **Zero filtro de segurança controlável pelo modelo**: nenhuma ferramenta desenhada permite
  `tenant_id` ou equivalente via `$fromAI` — verificação obrigatória em toda ferramenta que toca
  dado sensível.
- **Zero mistura de dado de cliente com dado interno**: toda ferramenta de dado é confirmada
  contra o projeto/credencial correto antes de conectar a um agente (D3).

## Distinção conceitual MCP

- **Zero proposta de ferramenta `n8n-mcp__*` como tool interna de Agent**: qualquer design que
  misture essas duas camadas é reprovado antes de chegar à implementação.

## Conformidade com roadmap

- **Confirmação de escopo antes de construir módulo bloqueado**: 100% dos pedidos que tocam
  [[../../context/roadmap.md]] passam por confirmação explícita antes de qualquer implementação
  (D9) — zero exceção, mesmo quando o pedido parece simples.

## Sinais de excelência (qualitativos, mas verificáveis)

- Uma pessoa lendo a especificação de design de um agente novo entende, sem perguntar, por que
  ele existe, quem é seu pai, e o que ele pode (e não pode) fazer.
- Nenhuma pergunta de acompanhamento do tipo "isso é MCP ou é uma ferramenta do agente?" é
  necessária — a distinção já está clara no design entregue.

## Sinais de que algo deu errado (red flags)

- Um agente foi criado e, meses depois, ninguém consegue explicar que capacidade real ele tem além
  do que o modelo já faria sozinho.
- Uma ferramenta de dado aponta para o projeto Supabase errado sem ninguém perceber até um
  incidente de mistura de dado.
- Um pedido de "RAG sobre nossos documentos" resultou em pipeline funcional antes de qualquer
  documento real ter sido de fato fornecido.
