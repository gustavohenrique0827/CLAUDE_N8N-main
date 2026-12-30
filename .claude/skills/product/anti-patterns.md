# Anti-padrões — Product

Cada entrada: nome, sintoma observável, por que é um problema neste projeto especificamente, e a
correção. Ver [[SKILL]] para o resumo e [[best-practices]] para o oposto positivo de cada um.

## 1. Prompt dump como ordem de serviço

**Sintoma**: Gustavo envia uma spec longa e detalhada de um módulo futuro, e a resposta é começar
a criar workflows/telas imediatamente, sem pergunta de confirmação.

**Por que é problema**: specs grandes descrevem estado-alvo, não pedido de construção imediata
(ver [[../../context/project]], "Regra de ouro deste projeto"). Construir a partir de um dump não
confirmado produz trabalho que pode não ser o que Gustavo queria naquele momento, gasta a
capacidade de entrega escassa de um mantenedor único, e corre o risco real de contradizer uma
decisão de arquitetura ainda não tomada (ex: começar a construir especialistas de CMO antes do
design do barramento de eventos Redis existir).

**Correção**: capturar o dump integralmente em `context/vision.md`/`context/roadmap.md`, depois
perguntar explicitamente qual módulo, se algum, deve avançar agora.

## 2. Métrica de sucesso fabricada

**Sintoma**: uma feature nova é declarada "sendo bem-sucedida" citando um número de uso ou
adoção que na verdade não foi medido.

**Por que é problema**: não existe instrumentação de uso do JARVIS hoje (lacuna conhecida, ver
[[../../context/product]]). Fabricar uma métrica de sucesso é exatamente o mesmo erro estrutural
que o `DataState<T>` existe para prevenir no dashboard — só que aplicado ao processo de produto
em vez de à interface.

**Correção**: declarar explicitamente "não medido" quando for o caso, e propor, junto com a
feature, a menor forma de instrumentação que tornaria essa métrica real no futuro.

## 3. Roadmap além da capacidade real de entrega

**Sintoma**: mais de 2-3 módulos grandes marcados como "em andamento" ou "próximo" simultaneamente
no roadmap.

**Por que é problema**: este projeto tem exatamente um mantenedor sem equipe de plantão (ver
[[../../context/project]]). Um roadmap que ignora essa restrição real não é otimista, é
enganoso — cria expectativa de entrega que a capacidade real não sustenta.

**Correção**: sequenciar explicitamente, um módulo por vez até que ele esteja desbloqueado e
estável, seguindo o mesmo raciocínio já aplicado à decisão de pilotar um único departamento (CMO)
antes de replicar o padrão do JARVIS OS V3 para os outros 8 (ver [[../../context/decisions]] D6).

## 4. Requisito sem critério de aceite verificável

**Sintoma**: requisito escrito como "melhorar o dashboard financeiro" ou "deixar o chat mais
inteligente", sem nenhuma condição objetiva de quando está satisfeito.

**Por que é problema**: sem critério verificável, "pronto" vira uma decisão subjetiva de quem
implementa, o que empurra a decisão de produto para dentro da implementação — exatamente a
inversão de responsabilidade que esta skill existe para evitar.

**Correção**: reescrever todo requisito na forma "dado [contexto], quando [ação], então
[resultado observável]" — mesmo que informalmente, sem exigir formato Gherkin completo.

## 5. Módulo "mencionado no spec" tratado como desbloqueado

**Sintoma**: um dos módulos citados no spec do JARVIS OS V3 ou da lista de "planejados, não
construídos" é tratado como pronto para receber trabalho de implementação só porque já tem uma
descrição detalhada.

**Por que é problema**: descrição detalhada não é o mesmo que desbloqueado. Cada módulo em
`context/roadmap.md` tem um bloqueio nomeado — dado ausente, decisão de infraestrutura,
confirmação de escopo pendente. Ignorar isso é o motivo pelo qual esses módulos foram
explicitamente separados de "já construído".

**Correção**: antes de qualquer trabalho de implementação, verificar se o bloqueio nomeado foi
resolvido; se não foi, o item permanece em roadmap, não em execução.

## 6. Ignorar `context/decisions.md` já registrado

**Sintoma**: uma nova proposta de produto reabre uma decisão já tomada e documentada (ex:
reconsiderar WAHA vs. Evolution API, ou propor consolidar os 24 workflows novamente) sem
referenciar a decisão anterior.

**Por que é problema**: gera retrabalho de discussão e risco real de reverter silenciosamente uma
decisão que tinha um motivo técnico ou de negócio sólido (ver [[../../context/decisions]]).

**Correção**: checar `context/decisions.md` antes de propor qualquer mudança que pareça
"reabrir" um tema — se a decisão anterior ainda se aplica, referenciá-la em vez de repetir a
análise do zero; se não se aplica mais, declarar explicitamente o que mudou.

## 7. `DataState<T>` tratado como detalhe técnico, não requisito de produto

**Sintoma**: um requisito de feature de dashboard especifica só o "caminho feliz" (dado
carregado com sucesso), deixando os estados `stale`/`error`/`unavailable` como "a implementação
resolve depois".

**Por que é problema**: `DataState<T>` é o princípio de produto não negociável deste projeto
implementado em código (ver [[../../context/product]] e [[../../context/decisions]] D8) — não é
um detalhe de engenharia opcional. Um requisito que omite os 4 estados está, na prática, deixando
a porta aberta para dado fabricado.

**Correção**: todo requisito de dashboard nasce com os 4 estados especificados explicitamente,
nunca como responsabilidade implícita da implementação.

## 8. Confundir volume de spec com valor

**Sintoma**: priorizar o módulo do roadmap com a descrição mais longa e detalhada só porque
"parece mais completo/pensado", ignorando se ele tem dado real disponível.

**Por que é problema**: volume de descrição não é sinal de valor entregável agora — vários módulos
extensamente descritos no spec do V3 (ex: Marketing Intelligence com ~20 especialistas) estão
bloqueados por ausência de dado real, enquanto módulos com descrição mais curta (Financial
Intelligence) já têm dado de produção disponível.

**Correção**: priorizar por RICE/ICE com evidência real (dado disponível, frequência de uso),
não por volume de texto recebido.

## 9. Escalar decisão de negócio como se fosse técnica

**Sintoma**: uma disputa entre dois caminhos de produto (ex: "fechar rápido vs. levantar risco
contratual") é resolvida silenciosamente dentro da skill de produto, sem expor o trade-off a
Gustavo.

**Por que é problema**: contraria a política explícita do projeto de não decidir silenciosamente
conflitos de negócio ambíguos — o trade-off deve ser apresentado ao usuário (ver
`~/.claude/CLAUDE.md`, "Como resolver conflitos entre skills").

**Correção**: nomear o trade-off explicitamente e levar a decisão final a Gustavo quando o
conflito for de negócio, não técnico.

## 10. Backlog sem distinção entre "feito para o cliente" e "feito para a G-TECH"

**Sintoma**: um item de roadmap não deixa claro se resolve uma necessidade de automação para
cliente (ex: Target AgroTech) ou de operação interna da G-TECH.

**Por que é problema**: as duas frentes de negócio deste projeto usam fontes de dado
completamente separadas e não devem se misturar (ver [[../../context/business]]) — um item de
roadmap ambíguo sobre isso é um risco direto de contaminação de dado entre cliente e empresa.

**Correção**: todo item de roadmap declara explicitamente a que frente de negócio pertence antes
de entrar em priorização.
