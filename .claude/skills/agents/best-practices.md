# Best Practices — Agents

Práticas consagradas, cada uma com a justificativa aplicada a este projeto. Ver
[[anti-patterns.md]] para o contraponto negativo e [[examples.md]] para casos completos.

## 1. Aplicar o teste de capacidade distintiva a toda ferramenta, não só a todo agente

Perguntar "isso faz algo que o modelo não faz sozinho?" antes de criar agente **ou** ferramenta
individual. **Justificativa**: D7 foi escrito pensando em agentes inteiros, mas o mesmo raciocínio
vale para uma ferramenta isolada dentro de um agente já existente — ferramenta decorativa tem o
mesmo custo de manutenção sem benefício.

## 2. Prompt-only antes de ferramenta, sempre

Toda decisão de dar uma ferramenta nova a um agente passa primeiro pela pergunta "um ajuste de
prompt resolveria isso?". **Justificativa**: ferramenta é superfície de falha externa e custo de
latência reais — só vale o custo quando o modelo genuinamente precisa de uma capacidade que não
tem.

## 3. Verificar corpus real antes de qualquer RAG

Nenhuma recomendação de pipeline de recuperação (chunking, embeddings, busca semântica) sem
confirmar que existe conteúdo real para indexar. **Justificativa**: RAG sobre corpus vazio é
teatro — mesmo princípio de honestidade de estado que rege `DataState<T>` (D8), aplicado à camada
de agentes.

## 4. Decidir memória explicitamente, nunca por omissão

Toda decisão de agente inclui uma resposta consciente para "este agente precisa lembrar de algo
além da conversa atual?". **Justificativa**: memória por omissão (nem decidida, nem documentada)
é a mesma falta de rigor que leva a implementações de memória de longo prazo apressadas, sem
confirmar conta Supabase (ver anti-padrão 8).

## 5. Nunca criar tabela de memória de longo prazo sem confirmar conta Supabase

Qualquer trabalho relacionado ao JARVIS Memory System espera confirmação explícita de qual dos 4
projetos Supabase usar. **Justificativa**: D3 já estabeleceu que misturar dado de cliente com dado
interno da G-TECH é uma falha de isolamento grave — o mesmo cuidado se aplica à decisão de onde
guardar memória de agente.

## 6. Distinguir MCP de tool-calling interno em toda explicação

Sempre esclarecer se um pedido envolve "Claude operando o N8N via `n8n-mcp`" ou "um agente
chamando sua própria ferramenta durante execução" antes de desenhar qualquer coisa.
**Justificativa**: são camadas tecnicamente incompatíveis — confundir as duas gera um design que
não pode ser implementado como pedido (ver exemplo 5 em [[examples.md]]).

## 7. Respeitar a hierarquia obrigatória em todo agente novo

Todo agente novo tem uma resposta clara para "quem é meu pai" antes de qualquer outra decisão de
design. **Justificativa**: a hierarquia Diretoria→Gerências→especialistas (D1,
[[../../context/architecture.md]]) é o que torna o sistema navegável e replicável para o V3 — um
agente "solto" quebra essa previsibilidade.

## 8. Nunca deixar filtro de segurança controlável pelo modelo

Todo design de ferramenta que toca dado sensível (tenant, cliente) fixa o limite de segurança como
hardcoded desde a decisão de design, antes mesmo da configuração técnica. **Justificativa**: D4
existe porque um limite de segurança que depende do modelo "decidir" respeitá-lo não é confiável.

## 9. Nomear ferramenta e agente pelo domínio, sempre

Nome e descrição de ferramenta (que o modelo lê para decidir quando usá-la) refletem o domínio de
negócio, não a mecânica técnica. **Justificativa**: um nome vago ou técnico aumenta a chance do
modelo escolher a ferramenta errada ou não escolher a certa quando deveria.

## 10. Confirmar escopo antes de construir qualquer módulo do roadmap

Todo pedido que toca um item de [[../../context/roadmap.md]] passa por confirmação explícita de
escopo e fonte de dado antes de qualquer implementação. **Justificativa**: D9 — specs completos em
prompt dump descrevem estado-alvo idealizado, não necessariamente pedido de construção imediata.

## 11. Entregar a decisão de design para `n8n-agents` implementar, nunca pular a etapa

Depois de decidir o quê construir, a configuração técnica do nó é sempre conduzida seguindo a
skill global `n8n-agents`. **Justificativa**: mantém a separação de responsabilidade entre decisão
estratégica (esta skill) e execução técnica correta (skill global), evitando erro de configuração
por "fazer de memória".

## 12. Documentar toda decisão de design não óbvia

Capacidade aprovada/recusada, estratégia de memória, posição hierárquica — quando a decisão não é
óbvia, ela vira entrada em `context/decisions.md`. **Justificativa**: evita repetir a mesma
avaliação (ex: "por que não demos essa ferramenta a esse agente?") em uma sessão futura sem
memória da anterior.
