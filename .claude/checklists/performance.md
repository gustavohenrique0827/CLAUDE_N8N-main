# Checklist — Performance

Use ao otimizar um workflow N8N lento, uma rota do backend `jarvis-os/`, ou a renderização da
esfera 3D no frontend. Complementa [[../skills/performance/SKILL]] e `standards/performance-budgets.md`
(fonte dos números-alvo — este arquivo é a lista de verificação, não o orçamento em si).

## Diagnóstico antes de otimizar

- [ ] Medi o problema real (tempo de execução N8N via `list_executions`, profiling do backend, FPS do R3F) antes de mudar código
- [ ] Confirmei que a lentidão não é de uma dependência externa (OpenAI, Supabase, WAHA) fora do meu controle direto
- [ ] Identifiquei se o gargalo é por item (processamento por linha) ou estrutural (arquitetura do fluxo)
- [ ] Não otimizei prematuramente uma rota/nó que não é gargalo real

## N8N — workflows e agentes

- [ ] Nó Code usa modo "Run Once for All Items" quando possível, em vez de "Run Once for Each Item", para reduzir overhead — ver [[../skills/n8n-code-javascript]] (skill global)
- [ ] `batchSize` de nós de loop/paginação é adequado ao volume real de dados, não um valor padrão arbitrário
- [ ] Sub-workflow (`toolWorkflow`) não faz chamadas desnecessárias — cada agente é acionado só quando a pergunta realmente precisa dele
- [ ] Nós `supabaseTool` usam `limit` explícito (padrão do projeto: `limit 20`) — nunca busca sem limite
- [ ] Expressões `{{ }}` complexas não estão sendo recalculadas em loop sem necessidade
- [ ] Nenhum nó HTTP Request está sendo chamado em loop quando um endpoint em lote resolveria
- [ ] Agente com muitas ferramentas (`ai_tool`) não está incluindo ferramentas irrelevantes à pergunta — cada ferramenta a mais é latência e custo de tokens

## Backend (`jarvis-os/backend`)

- [ ] Nenhuma chamada síncrona bloqueante em rota que deveria ser assíncrona
- [ ] `express-rate-limit` configurado nas rotas expostas para evitar abuso e carga desnecessária
- [ ] Socket.io não está emitindo eventos redundantes por tick
- [ ] Chamadas ao Supabase (Axis) usam índice/filtro adequado, não trazem colunas desnecessárias
- [ ] Nenhum log `pino` verboso demais rodando em produção (nível de log adequado)

## Frontend (`jarvis-os/frontend`)

- [ ] A esfera 3D (`three`/`@react-three/fiber`) não recria geometrias/materiais a cada render — memoização aplicada onde cabe
- [ ] `postprocessing` (glow/bloom) não está configurado com qualidade acima do necessário para o ganho visual percebido
- [ ] `framer-motion` não anima propriedades caras (ex: `width`/`height` em vez de `transform`) sem necessidade
- [ ] Zustand stores são pequenos e focados por domínio — nenhum componente re-renderiza por mudança de estado não relacionado
- [ ] Markdown do chat (`react-markdown` + `rehype-highlight`) não re-parseia mensagens antigas a cada nova mensagem
- [ ] Bundle do Vite não cresceu por dependência desnecessária (checar antes de adicionar lib nova)

## Dados e `DataState<T>`

- [ ] Estado `stale` é usado corretamente (cache com timestamp), não como substituto barato de uma nova busca
- [ ] Nenhuma chamada de rede repetida busca o mesmo dado que já está em cache válido
- [ ] Timeout de chamada externa (N8N, Axis, WAHA) é razoável — nem tão curto que gere `error` falso-positivo, nem tão longo que trave a UI

## Custo (relevante em IA)

- [ ] Prompt de sistema não está inflado com contexto que o agente não usa na maioria das perguntas
- [ ] Memória de janela (`Window Buffer Memory`) tem tamanho adequado — não guarda histórico maior que o necessário
- [ ] Bots de pesquisa autônoma (`builtInTools.webSearch`) não são chamados quando uma resposta direta do modelo já resolveria

## Validação pós-otimização

- [ ] Medi de novo depois da mudança e confirmei ganho real, não só teórico
- [ ] Nenhuma otimização quebrou comportamento observável (ver checklist de code-review)
- [ ] Ganho foi documentado se relevante para decisão futura (`context/decisions.md`)
