# Guia — Biblioteca de Prompts (Padrão JARVIS)

Complementa `[[../templates/prompt]]` com o racional de cada seção, baseado no padrão real já
em produção nos agentes do G-TECH AI OS (ver `[[../context/architecture.md]]`).

## Estrutura real usada

1. **Persona**: nome do agente, papel na hierarquia, quem o chama e quem ele chama. Sempre
   posicionado explicitamente dentro da estrutura (Diretoria → Gerência → especialista), nunca
   um agente "solto" sem hierarquia clara.
2. **Modo** (quando aplicável): o JARVIS CORE opera em modo dual (empresarial/pessoal) e trata o
   usuário como "Senhor Gustavo" — esse tom é parte da identidade do produto, não um detalhe
   estético.
3. **ESTADO ATUAL** (a seção mais importante): lista explicitamente o que o agente tem acesso
   real (ferramenta, dado) e o que NÃO tem. Esta seção já existia como "disclaimer honesto" nos
   agentes de inteligência de dados antes de terem acesso real ao Axis, e foi atualizada quando o
   acesso passou a existir — o padrão é sempre refletir a realidade atual, nunca aspiracional.
4. **Responsabilidades e limites**: o que o agente decide vs. o que delega.
5. **Formato de saída**: texto livre para conversa, estruturado quando alimenta outro sistema.

## Por que a seção "ESTADO ATUAL" existe

Para nunca fabricar capacidade. Um agente sem essa seção tende a "tentar ajudar" além do que
realmente pode fazer, criando risco de resposta que parece confiável mas é inventada — o oposto
do princípio central deste projeto (ver `[[../context/product.md]]`).

## Quando atualizar um prompt em produção

Sempre que uma nova ferramenta/dado é conectado a um agente (ex: os 8 nós `supabaseTool`
adicionados aos agentes de inteligência), a seção "ESTADO ATUAL" é atualizada no mesmo momento —
nunca fica defasada dizendo "não conectado" quando já está.

## Onde ver exemplos reais

`[[../examples/sample-prompts]]` tem 2-3 prompts completos seguindo este padrão.
