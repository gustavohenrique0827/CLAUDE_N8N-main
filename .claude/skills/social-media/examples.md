# Exemplos comentados — Social Media Orgânico

Cada caso abaixo inclui o porquê da decisão, não só o resultado final. Dois pares são comparação
lado a lado (ruim vs. boa) para o mesmo briefing.

## 1. Anúncio de funcionalidade nova do JARVIS — comparação lado a lado

**Contexto**: a equipe quer anunciar que o JARVIS agora tem briefing diário autônomo via WAHA
(ver [[../../context/roadmap]], "Já construído").

### Versão ruim

> "🚀 Mais uma novidade INCRÍVEL no nosso ecossistema de IA! O JARVIS agora manda briefing todo
> dia! Motivado?! Comenta aí 👇 #IA #automação #inovação #tech #startup #ia2026"

**Por que é ruim**: excesso de emoji e caixa alta simulam entusiasmo em vez de comunicá-lo; a
frase não diz o que o briefing faz nem para quem serve; hashtags genéricas de 2020 não têm
relação com o público real (decisores B2B); CTA ("comenta aí") não dá ao leitor um motivo para
comentar.

### Versão boa (LinkedIn, post de texto)

> "Todo dia às 8h, o JARVIS já leu o financeiro, os projetos em sprint e as conversas de CRM da
> G-TECH — e manda um resumo direto no WhatsApp antes de eu abrir o notebook.
>
> Não é um dashboard que eu preciso ir checar. É um relatório que já chega pronto.
>
> Construímos isso porque decisão rápida depende de informação que já está mastigada, não
> espalhada em 5 abas.
>
> Se sua operação ainda depende de alguém "abrir o sistema" toda manhã para saber o que aconteceu
> — é esse o primeiro problema que eu resolveria."

**Por que funciona**: abre com um fato concreto e específico (horário, o que é lido, onde chega),
não com adjetivo; explica o "porquê" por trás da funcionalidade em vez de só anunciá-la; termina
com uma observação que convida comentário de quem reconhece o próprio problema, sem pedir
explicitamente "comente".

## 2. Employer branding — comparação lado a lado (Instagram)

**Contexto**: mostrar bastidores da equipe de desenvolvimento para atrair candidatos técnicos.

### Versão ruim

Carrossel de 10 slides com texto denso tipo "manual de cultura", fonte pequena, sem imagem de
pessoas reais, publicado como se fosse o Feed de uma empresa de recrutamento genérica.

**Por que é ruim**: carrossel de Instagram é consumido em segundos, por toque — 10 slides de texto
denso perde o leitor no slide 2 ou 3; não usa o formato nativo (visual, ritmo rápido); não mostra
pessoa real, que é o que gera identificação em employer branding.

### Versão boa

Reels de 20s: tela dividida mostrando o board de sprint real (`dev_sprint_tasks`, sem expor dado
sensível) e a pessoa desenvolvedora comentando em uma frase o que está construindo essa semana.
Legenda curta, 2 linhas, com CTA único ("vagas abertas no link da bio").

**Por que funciona**: usa o formato que a rede favorece (vídeo curto, vertical); mostra prova
concreta de trabalho real em vez de discurso institucional; uma única chamada para ação, não três.

## 3. Post reativo a trend sem pilar — por que evitar

Um pedido comum é "vamos postar sobre [assunto do momento] porque está bombando". Antes de
produzir, a skill exige checar: esse assunto conecta com algum dos pilares de conteúdo vigentes da
G-TECH (automação, IA aplicada a operação real, autoridade técnica)? Se não conecta, o post gera
alcance de curto prazo sem construir a associação de marca que os pilares existem para construir.
A decisão correta, nesse caso, é recusar ou adaptar o gancho do trend a um pilar real — nunca
publicar só porque "está bombando".

## 4. Resposta a comentário negativo — protocolo aplicado

**Contexto**: um comentário público questiona se a G-TECH "vende só promessa de IA sem entregar".

**Abordagem correta**: resposta pública, em até algumas horas, reconhecendo o ponto sem
defensividade, oferecendo prova concreta e verificável (não uma alegação vaga), e levando a
conversa mais sensível para DM se necessário. Nunca apagar o comentário (a menos que viole termos
da plataforma) nem responder com tom institucional genérico ("agradecemos seu feedback").

**Por que importa**: silêncio ou apagamento em comentário público de crítica legítima é lido pelo
público como confirmação da crítica; resposta genérica de "call center" soa evasiva. A resposta
precisa ter conteúdo real — exatamente o mesmo princípio de "nunca dado fabricado" que rege o
`jarvis-os/` (ver [[../../context/vision]]) se aplica à comunicação pública: não prometer o que não
foi entregue.

## 5. Carrossel técnico no LinkedIn — estrutura que funciona

**Contexto**: explicar, para público técnico, como o barramento de eventos Redis pub/sub do
JARVIS OS V3 vai funcionar (spec recebida, não construído — ver [[../../context/roadmap]]).

**Abordagem correta**: se o projeto ainda não foi construído, o carrossel precisa deixar isso
explícito ("arquitetura planejada", não "como funciona hoje") — nunca apresentar roadmap como
funcionalidade entregue. Estrutura: slide 1 = pergunta/gancho ("por que trocar fila Supabase por
Redis pub/sub?"), slides 2-4 = raciocínio técnico em linguagem simples, slide 5 = takeaway e CTA.

**Por que importa**: honestidade sobre o que é real vs. planejado não é só política interna do
projeto (ver [[../../context/project]], regra de ouro) — em conteúdo público, prometer
funcionalidade que não existe ainda é o tipo de erro que destrói credibilidade técnica quando o
público é justamente decisor técnico capaz de perceber a diferença.

## 6. Cadência ambiciosa demais — ajuste de escopo

**Contexto**: pedido inicial de "postar todo dia nas duas redes, sempre com Reels".

**Abordagem correta**: confirmar capacidade real de produção antes de prometer cadência. Um
calendário realista para uma equipe pequena de marketing (que ainda não tem o CMO Digital
construído — ver [[../../context/roadmap]]) é 2-3 posts por semana no LinkedIn e 2-3 no Instagram,
com reaproveitamento de conteúdo entre formatos, em vez de produção diária vazia que quebra em 3
semanas.

**Por que importa**: cadência que quebra prejudica mais o algoritmo (e a percepção de marca) do
que uma cadência modesta e constante desde o início.
