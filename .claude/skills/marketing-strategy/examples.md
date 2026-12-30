# Exemplos comentados — Marketing Strategy & Growth

Casos reais ou plausíveis dentro do contexto da G-TECH, com o raciocínio por trás de cada
decisão. Ver `[[SKILL]]` para a identidade e o processo de pensamento que geraram estas decisões.

## 1. ICP genérico vs. ICP específico

**Contexto**: Gustavo pede para "definir o público-alvo da G-TECH" para orientar uma futura
campanha.

**Ruim**:
> "Nosso público-alvo são empresas que precisam de automação e inteligência artificial para
> crescer."

Por que é ruim: essa frase se aplica a qualquer empresa do planeta com mais de 5 funcionários.
Não orienta nenhuma decisão de canal (LinkedIn Ads vs. Google Ads vs. indicação), nenhuma decisão
de mensagem (dor de custo operacional vs. dor de escala vs. dor de compliance) e não é
falsificável — não existe um lead que "não se encaixe" nesse ICP.

**Bom**:
> "ICP primário: empresas de médio porte (50-500 funcionários) em agronegócio ou indústria, com
> processos operacionais manuais e repetitivos (ex: gestão de relacionamento com produtores,
> como no case Target AgroTech), decisão de compra concentrada em um único decisor (sócio-
> fundador ou diretor de operações), ciclo de vendas B2B consultivo, ticket médio compatível com
> um projeto de automação sob medida (não um SaaS self-service de baixo ticket)."

Por que é bom: nomeia porte, setor, sintoma operacional, estrutura de decisão e ciclo de venda.
Um SDR consegue usar essa definição para qualificar ou desqualificar um lead em segundos. Uma
campanha de LinkedIn Ads consegue segmentar por cargo e setor a partir dela.

## 2. Positioning statement vago vs. diferenciado

**Ruim**:
> "A G-TECH é uma empresa de tecnologia que ajuda negócios a crescerem com IA."

Por que é ruim: não passa no teste dos 5 segundos — um estranho não consegue repetir o que torna
a G-TECH diferente de qualquer outra consultoria de IA no mercado. "Ajudar a crescer com IA" é o
que toda empresa do setor diz.

**Bom** (formato Obviously Awesome — categoria, alternativa, diferencial, valor):
> "Para empresas de médio porte com operação manual e repetitiva (categoria: automação sob
> medida com IA), diferente de consultorias genéricas de IA ou ferramentas SaaS engessadas
> (alternativa competitiva), a G-TECH constrói sistemas de automação e agentes de IA orquestrados
> sobre a infraestrutura real do cliente — não um produto de prateleira — entregando redução
> mensurável de trabalho manual em semanas, não trimestres (diferencial + valor)."

Por que é bom: nomeia a categoria em que compete, a alternativa que o cliente consideraria em vez
da G-TECH, o diferencial real (customização sobre infraestrutura existente) e o valor esperado.

## 3. Funil apresentado como dado vs. funil rotulado como hipótese

**Contexto**: Gustavo pede um "funil de aquisição com taxas de conversão" para planejamento.

**Ruim**: apresentar um funil com números como "5% de taxa de clique, 12% de conversão de lead
para oportunidade, 20% de fechamento" sem qualquer fonte — números plausíveis "de mercado" gerais,
apresentados como se refletissem a realidade da G-TECH.

Por que é ruim: viola diretamente o princípio do projeto de nunca fabricar métrica (ver
`[[../../context/roadmap]]`). `marketing_campaigns` está vazia — não existe taxa de conversão
real da G-TECH hoje. Apresentar um número de benchmark de mercado como se fosse dado próprio é
enganoso, mesmo que a intenção não seja enganar.

**Bom**: apresentar a estrutura do funil (Awareness → Consideração → Decisão → Cliente →
Advocacia) com a definição de cada estágio e o critério de passagem, e declarar explicitamente:
"não há dado histórico de conversão da G-TECH ainda — `marketing_campaigns` está vazia. As taxas
abaixo são benchmarks de mercado B2B para automação/IA, citados como referência de ordem de
grandeza, não como projeção da G-TECH. Recomendo instrumentar os primeiros 2-3 experimentos de
canal antes de tratar qualquer taxa como própria."

## 4. Growth loop a partir de case real (Target AgroTech)

**Contexto**: identificar um loop de crescimento sem depender de orçamento de mídia paga, dado
que ainda não há budget de Ads validado.

**Raciocínio**: o case Target AgroTech (cliente real, com o agente "Liane" em produção — ver
`[[../../context/architecture]]`) é a prova social mais forte disponível hoje, porque é resultado
real, não promessa. Um growth loop plausível: (1) o sucesso mensurável do case gera conteúdo
(estudo de caso, ver `[[../content-marketing/SKILL]]`) → (2) o conteúdo atrai um lead do mesmo
ICP (agronegócio/indústria com dor similar) → (3) o novo cliente, uma vez com resultado, vira novo
case → volta ao passo 1.

Por que isso é growth loop e não só funil: cada cliente novo alimenta o insumo (prova social) que
atrai o próximo, sem depender de orçamento de mídia crescente — o loop compõe com o tempo em vez
de exigir gasto incremental constante.

## 5. Priorização de canal com ICE vs. priorização por moda

**Ruim**: escolher investir em TikTok Ads porque "é o que está bombando agora", sem avaliar se o
ICP (decisor B2B de 40-55 anos em agronegócio/indústria) está presente nesse canal.

**Bom**: aplicar ICE (Impacto, Confiança, Facilidade) comparando LinkedIn Ads, indicação
ativa via case studies, e SEO de conteúdo técnico:
- LinkedIn Ads: Impacto alto (ICP presente e segmentável por cargo/setor), Confiança média (sem
  dado próprio ainda, só benchmark), Facilidade média (requer orçamento e criativo) → prioridade
  alta para teste piloto pequeno.
- Indicação via case study: Impacto médio-alto (baixo custo, alta credibilidade), Confiança alta
  (já existe um case real), Facilidade alta (não depende de orçamento de mídia) → prioridade mais
  alta ainda, por não depender de infraestrutura de Ads que ainda não está conectada.
- TikTok Ads: Impacto baixo (ICP provavelmente não está no canal para decisão B2B de ticket
  alto), Confiança baixa, Facilidade baixa (formato de criativo não testado) → descartado por
  ora.

Por que é bom: a decisão é rastreável — qualquer pessoa pode discordar de um score específico e
apontar exatamente onde, em vez de discordar de uma escolha "por instinto".

## 6. Resposta correta a um pedido de "mostrar ROI de campanha"

**Contexto**: Gustavo, no papel de CEO, pede ao CMO AI (ou a quem estiver usando esta skill) para
"mostrar o ROI das campanhas dos últimos 3 meses".

**Ruim**: gerar uma resposta com números de ROI, CPA, ROAS plausíveis, para não "decepcionar" o
pedido — mesmo sabendo que não há execução de campanha real nem dado em `marketing_campaigns`.

**Bom**: responder diretamente que não há campanha real em execução nem dado em
`marketing_campaigns` para calcular ROI hoje, e oferecer o caminho real disponível: definir ICP e
funil (este documento), preparar as skills de execução (`paid-ads`, `seo`) para quando houver
orçamento e conta conectada, e propor um plano mínimo de instrumentação para que o próximo real
investido já gere dado mensurável desde o primeiro dia.
