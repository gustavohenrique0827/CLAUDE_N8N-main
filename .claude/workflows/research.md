# Workflow: Pesquisa

## Quando usar

Uma pergunta precisa de investigação antes de qualquer decisão ou construção — verificar o estado
real de algo no N8N/Axis/`jarvis-os/`, entender como uma tecnologia externa funciona antes de
integrá-la, ou usar os bots de pesquisa autônoma do próprio JARVIS para uma questão de negócio
(mercado, tecnologia). Não use isto quando a resposta já está documentada em `context/` — releia
primeiro; pesquisa é para o que genuinamente não se sabe ainda.

## Pré-requisitos

- Você já releu `context/` (especialmente `architecture.md`, `roadmap.md`, `decisions.md`) para
  confirmar que a pergunta não tem resposta já registrada — pesquisar algo já decidido é retrabalho.
- Você sabe se a pergunta é sobre **o estado do próprio projeto** (investigação interna) ou sobre
  **o mundo externo** (pesquisa de mercado/tecnologia) — cada uma usa uma ferramenta diferente.

## Passo a passo

1. **Classificar o tipo de pesquisa:**
   - **Estado do N8N**: `n8n_list_workflows`, `n8n_get_workflow`, `n8n_list_executions` via MCP
     (consultar `n8n-mcp-tools-expert` antes) — nunca assumir que um workflow existe/está
     configurado de certa forma sem checar.
   - **Estado do Axis**: consultar via ferramentas Supabase disponíveis (`list_tables`,
     `execute_sql` de leitura) confirmando primeiro que o projeto é Axis/Pluppex
     (`snwkzvgompfgqoqbpihe`), nunca outro projeto da conta.
   - **Estado do `jarvis-os/`**: ler o código-fonte real (`packages/shared`, `backend`,
     `frontend`) em vez de assumir pelo que `context/stack.md` descreve — o contexto pode estar
     um passo atrás do código.
   - **Pesquisa de mercado/tecnologia externa que o próprio JARVIS já faz**: usar os bots de
     pesquisa autônoma (Robô Pesquisa Comercial `VHe4Swysl8a1pCdk`, Robô Pesquisa Tecnológica
     `2KLQITK4bv6Xr8x9`) via execução manual quando a pergunta é do domínio deles — eles têm busca
     web real (OpenAI Responses API), evitando duplicar a capacidade fora do N8N sem necessidade.
   - **Pesquisa técnica geral** (ex: como uma API de terceiro funciona, antes de `new-integration.md`):
     usar `WebSearch`/`WebFetch` diretamente como Claude Code, documentando a fonte.
2. **Definir o critério de "resposta suficiente" antes de começar** — para uma decisão pequena,
   1-2 fontes concretas bastam; para uma decisão estrutural (ex: escolher event bus do V3), reúna
   opções comparáveis antes de recomendar.
3. **Nunca fabricar dado que a pesquisa não confirmou.** Se uma fonte não responde ou uma tabela
   está vazia, isso é o resultado — reportar honestamente, nunca preencher a lacuna com suposição
   apresentada como fato (mesmo princípio de `DataState<T>`, aplicado ao processo de pesquisa).
4. **Separar fato de recomendação** no relatório final: o que foi encontrado (verificável) versus
   o que você está sugerindo com base nisso (opinião informada).
5. **Se a pesquisa revela um bloqueio de módulo do roadmap** (ex: confirma que uma tabela do Axis
   necessária ainda está vazia), reportar isso como achado relevante para `new-module.md`, não
   como decisão de escopo tomada.
6. **Registrar a fonte** — URL, ID de workflow/execução, ou nome de tabela consultada — para que o
   usuário possa verificar a mesma coisa depois.

## Skills envolvidas

- `[[../skills/strategic-planning/SKILL]]` — pesquisa de mercado estruturada, se o escopo for de
  negócio/estratégia.
- `[[../skills/software-architect/SKILL]]` — pesquisa técnica que alimenta uma decisão estrutural.
- `[[../skills/database/SKILL]]` — investigação de estado real do schema Axis.
- Skill global `n8n-mcp-tools-expert` — qualquer pesquisa que toque ferramentas MCP do N8N.

## Critérios de conclusão

- A pergunta original foi respondida com evidência verificável, não com suposição.
- Fontes documentadas o suficiente para o usuário reproduzir a consulta.
- Fato e recomendação claramente separados no relatório.
- Se a pesquisa envolveu dado de cliente vs. interno, ficou claro qual dos dois foi consultado.
- Nenhuma automação/execução real de efeito colateral (envio de mensagem, escrita em tabela) foi
  disparada "só para pesquisar" sem necessidade.

## Armadilhas comuns

- Pesquisar de novo algo que já está resolvido em `context/decisions.md` por não ter relido antes.
- Confundir qual projeto Supabase está sendo consultado durante uma investigação — o mesmo risco
  de D3 se aplica à pesquisa, não só à escrita.
- Apresentar uma suposição razoável como se fosse um fato confirmado pela pesquisa — mina a
  confiança no restante do relatório.
- Usar um bot de pesquisa autônoma do JARVIS para uma pergunta fora do domínio dele (ex: pedir ao
  Robô Pesquisa Tecnológica uma questão comercial) em vez do robô correto.
- Disparar uma execução de workflow com efeito colateral real (mensageria, escrita) apenas para
  "testar" durante uma investigação que deveria ser só leitura.
