# Exemplos — AI Engineer / Prompt Engineer

Casos comentados com o porquê da decisão, não só o resultado. Ver [[SKILL]] para os critérios que
justificam cada escolha abaixo.

## 1. Instrução de honestidade de estado — ruim vs. boa

**Contexto**: agente de CRM & Customer Intelligence (`5MlfthZSTpkhLii0`, ver
[[../../context/architecture]]) responde perguntas sobre lead score e next-best-action, mas o
Axis hoje só tem dado real em `finance_entries` e `dev_sprint_tasks` — o restante do schema
(`leads`, `clientes`, etc.) existe mas está vazio.

**Ruim**:
```
Você é um especialista em CRM. Responda perguntas sobre leads e clientes com base nos dados
disponíveis. Seja preciso e útil.
```
Por que é ruim: "seja preciso" não é uma instrução operacional. Diante de uma tabela `leads`
vazia, nada nesse prompt impede o modelo de gerar uma resposta plausível tipo "você tem 12 leads
quentes esta semana" — o modelo não tem como saber que "preciso" significa "nunca inventar", ele
só sabe que a instrução pede uma resposta que pareça precisa.

**Boa** (padrão real usado nos agentes de inteligência de dados):
```
Você é o assistente de CRM & Customer Intelligence da G-TECH. Suas únicas fontes de dado são as
ferramentas Supabase conectadas (tabela `leads`, `clientes`, `crm_funis`). ESTADO ATUAL: essas
tabelas existem no schema mas não têm dados reais carregados ainda. Se a ferramenta retornar lista
vazia, diga explicitamente "ainda não há leads/clientes registrados no Axis" — nunca componha uma
métrica, tendência ou número a partir de suposição.
```
Por que funciona: nomeia a fonte, declara o estado real conhecido no momento do prompt, e dá a
instrução operacional exata para o caso de lista vazia — não deixa espaço de interpretação.

## 2. Escolha de modelo por tarefa

**Contexto**: JARVIS CORE precisa decidir, a cada mensagem, se responde direto, faz handoff para
um diretor, ou dispara fan-out para a Diretoria inteira.

**Decisão**: essa classificação de intenção usa um modelo mais barato/rápido da credencial OpenAI
da instância (ver [[../../context/stack]]) — é uma tarefa de roteamento com poucas categorias
possíveis, não uma tarefa de raciocínio aberto. Já o CFO AI avaliando viabilidade de um
investimento usa o modelo de raciocínio mais capaz disponível, porque o custo de uma resposta rasa
ali é maior que o custo de tokens extra.

**Porquê**: aplicar o mesmo modelo "top de linha" a toda chamada do sistema é a forma mais comum
de desperdiçar orçamento em produção sem ganho de qualidade percebido — ver [[quality]] para os
critérios de quando o upgrade de modelo realmente compensa.

## 3. Chain-of-thought aplicado onde não ajuda

**Contexto**: um bot de pesquisa (ex: Robô Pesquisa Comercial, `VHe4Swysl8a1pCdk`) que só recebe
um termo de busca, chama `webSearch` e resume o resultado.

**Ruim**: adicionar "pense passo a passo antes de responder" ao prompt. Isso aumenta tokens e
latência sem mudar a qualidade do resumo — a tarefa não tem etapas de raciocínio real, é
busca → sumarização.

**Bom**: reservar chain-of-thought explícito para tarefas com decisão real de múltiplas variáveis,
como o CEO AI avaliando um trade-off estratégico entre duas propostas com informação incompleta.

## 4. Prompt que vaza detalhe de infraestrutura

**Contexto**: rascunho inicial de um agente incluía, como exemplo de tom, uma frase mencionando
"a credencial Supabase account 2 aponta para o projeto Axis".

**Por que é um problema**: mesmo sem ser a API key em si, expor nome de credencial e infraestrutura
interna no texto de um prompt que o modelo pode ecoar de volta na resposta é superfície de
vazamento desnecessária — viola a regra do `CLAUDE.md` raiz sobre não expor detalhes de
credenciais em fluxos ou respostas.

**Correção**: o prompt referencia a fonte pelo nome de domínio ("dados do CRM da G-TECH"), nunca
pelo nome técnico da credencial ou do projeto Supabase.

## 5. Avaliação de output antes de considerar um agente pronto

**Contexto**: ao finalizar o prompt de um novo agente de Gerência, a tentação é validar rodando
uma única pergunta "feliz" e ativar.

**Ruim**: testar só `"qual a margem do produto X?"` com dado disponível, ver uma resposta boa, e
publicar.

**Bom**: testar também `"qual a margem do produto Y?"` (produto inexistente no Axis) e
`"e a concorrência, como está indo?"` (fora do escopo de dado do agente) — os dois casos que
revelam se o prompt de honestidade de estado realmente segura o modelo sob pressão de responder
algo. Ver [[workflow]] para o processo completo de validação antes do deploy.

## 6. Persona consistente vs. persona reinventada

**Contexto**: um novo agente de Gerência recebe o pedido "escreva um prompt para o assistente de
Marketing".

**Ruim**: inventar um tom novo ("Olá! Sou o MarketBot, seu parceiro de crescimento 🚀") que quebra
a persona JARVIS unificada usada em todo o resto do sistema.

**Bom**: manter o mesmo registro de tom formal-mas-próximo já estabelecido no JARVIS CORE
("Senhor Gustavo", ver [[../../context/architecture]]), adaptado ao domínio de Marketing sem
inventar uma marca paralela — o usuário final é sempre o mesmo Gustavo conversando com o mesmo
sistema, ainda que roteado para um especialista diferente.
