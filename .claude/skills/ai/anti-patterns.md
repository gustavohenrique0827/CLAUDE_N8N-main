# Anti-padrões — AI Engineer / Prompt Engineer

Cada item: nome, sintoma, por que é problema, correção. Ver [[SKILL]] para os critérios de
qualidade que esses anti-padrões violam.

## 1. Prompt de boa intenção ("seja preciso e útil")

**Sintoma**: system prompt que instrui qualidade em adjetivo ("seja preciso", "seja cauteloso",
"seja profissional") sem definir o comportamento operacional correspondente.

**Por que é problema**: adjetivos não são instruções executáveis. O modelo não tem como traduzir
"seja preciso" em "declare explicitamente quando não há dado" sozinho — na ausência de instrução
operacional, ele preenche a lacuna com uma resposta que *parece* precisa. É a causa raiz mais
comum de alucinação em agentes de produção deste projeto.

**Correção**: substituir todo adjetivo de qualidade por uma regra condicional testável ("se a
ferramenta retornar lista vazia, diga que não há dado disponível — nunca componha um número").

## 2. Instrução de honestidade de estado ausente ou removida

**Sintoma**: um agente que consulta fonte real de dado (ex: Axis via `supabaseTool`) mas não tem
nenhuma instrução sobre o que fazer quando a fonte não retorna nada.

**Por que é problema**: viola diretamente o princípio de produto não negociável deste projeto —
ver [[../../context/product]]. Um agente que "parece completo" fabricando dado é pior que um
agente que declara sua limitação, porque a fabricação só é descoberta quando já causou uma decisão
errada.

**Correção**: toda skill de `ai` sobre um agente novo verifica a presença dessa seção antes de
considerar o prompt pronto — ver [[checklist]].

## 3. Modelo mais caro por padrão, sem justificativa

**Sintoma**: escolher sempre o modelo de maior capacidade disponível na credencial OpenAI da
instância "para garantir qualidade", inclusive para tarefas de roteamento/classificação simples.

**Por que é problema**: desperdício de custo e latência sem ganho de qualidade percebido — uma
tarefa de poucas categorias possíveis (handoff vs. fan-out vs. resposta direta) não precisa do
modelo de raciocínio mais caro para acertar.

**Correção**: registrar a justificativa de escolha de modelo por tarefa (ver [[quality]]) e usar o
modelo mais barato que atinge a fasquia de qualidade medida em teste.

## 4. Chain-of-thought por reflexo

**Sintoma**: adicionar "pense passo a passo" a todo prompt, independente da tarefa ter ou não
etapas de raciocínio real.

**Por que é problema**: aumenta tokens e latência sem melhorar a saída em tarefas de lookup/
sumarização simples (ex: bots de pesquisa resumindo resultado de `webSearch`) — o ganho de
chain-of-thought existe só quando há de fato uma decisão de múltiplas variáveis a ponderar.

**Correção**: reservar raciocínio explícito para agentes que avaliam trade-off real (CEO, CFO
avaliando viabilidade) — ver [[examples]], caso 3.

## 5. Testar só o caminho feliz

**Sintoma**: validar um prompt novo rodando apenas a pergunta óbvia com dado disponível, e
considerar pronto ao ver uma boa resposta.

**Por que é problema**: o caminho feliz nunca revela o comportamento sob ausência de dado ou
ambiguidade — exatamente os casos em que alucinação aparece em produção.

**Correção**: todo prompt novo passa pelos quatro casos mínimos de teste em [[workflow]] antes de
ser considerado pronto (caminho feliz, ausência de dado, fora de escopo, ambíguo).

## 6. Prompt vazando detalhe de infraestrutura

**Sintoma**: prompt que menciona nome técnico de credencial, projeto Supabase, ou detalhe de
implementação interna como exemplo ou contexto para o modelo.

**Por que é problema**: superfície de vazamento desnecessária — o modelo pode ecoar esse detalhe
de volta numa resposta, violando a regra do `CLAUDE.md` raiz sobre não expor credenciais.

**Correção**: referenciar fontes de dado pelo nome de domínio de negócio ("dados do CRM da
G-TECH"), nunca pelo identificador técnico de credencial ou projeto.

## 7. Persona reinventada por agente

**Sintoma**: cada agente novo ganha um tom/nome/estilo próprio em vez de herdar a persona JARVIS
unificada.

**Por que é problema**: quebra a experiência de "um único sistema" que o usuário espera — Gustavo
conversa com o JARVIS, que roteia internamente; a persona não deveria mudar de forma perceptível
só porque a pergunta foi roteada para um especialista diferente.

**Correção**: todo agente novo herda o registro de tom já estabelecido no JARVIS CORE, adaptado ao
domínio sem inventar marca paralela — ver [[examples]], caso 6.

## 8. Prompt gigante com regras redundantes

**Sintoma**: system prompt de 80+ linhas com múltiplas instruções que dizem essencialmente a
mesma coisa de formas ligeiramente diferentes ("seja honesto", "não minta", "não invente dados",
"seja verdadeiro").

**Por que é problema**: instruções redundantes competem por prioridade implícita e aumentam a
chance de o modelo se confundir sobre qual regra aplicar num caso de conflito — além do custo de
tokens repetido a cada chamada.

**Correção**: uma instrução de honestidade de estado, redigida uma vez, objetiva — ver KISS em
[[SKILL]].

## 9. Avaliação subjetiva ("parece bom") em vez de critério mensurável

**Sintoma**: aprovar um prompt porque a resposta de teste "soou natural" ou "pareceu certa", sem
checar contra uma fonte real.

**Por que é problema**: uma resposta pode soar natural e ainda estar factualmente errada — fluência
não é o mesmo que precisão, e é justamente esse gap que produz alucinações convincentes.

**Correção**: usar os critérios mensuráveis de [[quality]] — cada afirmação de fato na resposta
precisa ser rastreável a uma fonte real passada ao modelo.

## 10. Ignorar o custo de raciocínio em cadeia longa

**Sintoma**: permitir que um agente "pense" por múltiplas etapas sem limite, especialmente em
fluxos de fan-out onde vários agentes são chamados em sequência.

**Por que é problema**: latência composta — cada agente na cadeia de fan-out adiciona seu próprio
tempo de raciocínio, e isso se soma na experiência percebida do usuário no chat.

**Correção**: medir latência ponta a ponta do fluxo completo, não só do agente individual, ao
decidir se um raciocínio mais longo se justifica.
