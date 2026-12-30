# Anti-padrões — CRM

Cada item: nome, sintoma que denuncia, por que é problema, correção. Ordenados por gravidade
(mais críticos primeiro).

## 1. Assumir o contexto (interno vs. cliente) em vez de confirmar

**Sintoma**: uma automação de CRM é criada/editada sem que fique explícito se ela toca o Axis
(G-TECH) ou a base de um cliente específico.

**Por que é problema**: risco de escrever dado de cliente na base interna ou vice-versa — vazamento
de dado entre tenants, violação direta de D3 em [[../../context/decisions.md]].

**Correção**: sempre declarar o contexto antes de qualquer escrita; confirmar credencial N8N e
projeto Supabase correspondem ao contexto declarado.

## 2. Captura e qualificação tratadas como a mesma etapa

**Sintoma**: todo lead que entra por um formulário/webhook já nasce com estágio `qualificado` e
gera notificação imediata para o vendedor.

**Por que é problema**: mistura ruído (spam, curiosidade, pergunta de suporte) com oportunidade
real; vendedor perde confiança na notificação e passa a ignorá-la.

**Correção**: separar estágio `novo`/`captado` de `qualificado`; scoring decide a promoção. Ver
[[examples]], caso 1.

## 3. Estágio "Outros"/"Diversos" como válvula de escape

**Sintoma**: funil tem um estágio genérico onde qualquer lead que não se encaixa nos critérios
claros é jogado.

**Por que é problema**: esse estágio vira um cemitério de leads não tratados; ninguém tem
responsabilidade clara sobre ele, e ele cresce sem controle.

**Correção**: cada estágio tem critério objetivo; se um lead não se encaixa em nenhum, isso é
sinal de que o funil está incompleto, não motivo para criar uma gaveta genérica.

## 4. Scoring sem calibração contra dado real

**Sintoma**: pesos de critério de scoring definidos por "intuição" da equipe, nunca comparados
com taxa de conversão real por critério.

**Por que é problema**: scoring vira teatro — parece rigoroso, mas não prediz nada; decisões de
priorização de vendedor ficam piores do que se não houvesse scoring algum.

**Correção**: sempre que houver histórico de fechamento disponível (`finance_entries` no caso
interno da G-TECH, ou equivalente do cliente), validar peso de critério contra esse histórico
antes de codificar.

## 5. Automação decidindo "fechado"/"perdido" sem humano no loop

**Sintoma**: agente de IA ou regra automática move lead para estágio final (fechado, perdido) e já
dispara ação financeira/operacional decorrente, sem confirmação humana.

**Por que é problema**: decisão de alto custo de erro (faturamento errado, negócio marcado como
perdido por engano) fica delegada a um sinal interpretado por IA, não a um evento objetivo.

**Correção**: IA sinaliza, humano confirma, ou a transição só ocorre por evento objetivo
verificável (webhook de assinatura de contrato, por exemplo). Ver [[examples]], caso 2.

## 6. Notificação de lead novo que depende de alguém abrir o CRM

**Sintoma**: lead entra no sistema e fica visível só em uma tela/dashboard interno que ninguém
consulta em tempo real.

**Por que é problema**: SLA de primeiro contato não é cumprido porque a notificação não chega onde
o time realmente está prestando atenção.

**Correção**: notificação ativa pelo canal que o time usa de fato — neste projeto, WhatsApp via
WAHA é o padrão validado (ver `Autonomous Daily Briefing` em [[../../context/architecture.md]]
como referência de integração WAHA já funcional).

## 7. Nutrição em massa sem segmentação e sem controle de frequência

**Sintoma**: todos os leads frios recebem a mesma mensagem no mesmo dia, disparada por um
Schedule Trigger sem checar histórico de contato recente.

**Por que é problema**: queima a base, aumenta taxa de descadastro/bloqueio, e neste projeto viola
a política permanente de não-broadcast sem autorização explícita.

**Correção**: segmentar por motivo de estagnação, checar interação recente antes de enviar,
sempre enviar para destino único e logado. Ver [[examples]], caso 5.

## 8. Roteamento por ordem de fila em vez de por capacidade de resolver

**Sintoma**: round robin puro distribui lead para o "próximo da fila" independentemente de
especialidade, segmento ou carga atual do vendedor.

**Por que é problema**: otimiza para distribuição igualitária, não para taxa de conversão —
métrica errada guiando a automação.

**Correção**: rotear primeiro por especialidade/segmento, usar round robin só como critério de
desempate dentro do mesmo grupo. Ver [[examples]], caso 4.

## 9. Funil copiado de template genérico sem adaptar ao ciclo de vendas real

**Sintoma**: pipeline com estágios padrão de SaaS self-service (Trial, Ativação, Upsell) aplicado
a uma venda consultiva B2B de ciclo longo, ou vice-versa.

**Por que é problema**: estágios não refletem onde o negócio realmente trava (ex: aprovação
jurídica de contrato, validação técnica de POC); dado de funil vira ruído, decisão de priorização
piora.

**Correção**: sempre derivar estágios de entrevista com o time comercial real do negócio em
questão, nunca de template importado sem adaptação.

## 10. Campo de scoring/estágio controlável por `$fromAI`

**Sintoma**: um agente de IA tem liberdade de escrever diretamente em campos que definem
prioridade, estágio ou tenant do lead sem validação humana ou de regra fixa.

**Por que é problema**: mesma classe de risco de D4 em [[../../context/decisions.md]] — limite de
negócio não pode depender de o modelo "decidir" respeitá-lo.

**Correção**: campos sensíveis de controle (estágio final, tenant_id, valor de contrato)
permanecem fora do alcance de escrita livre da IA; IA sugere, regra fixa ou humano aplica.

## 11. Duplicar regra de scoring em múltiplos nós Code

**Sintoma**: a mesma fórmula de pontuação aparece copiada em três nós Code diferentes do mesmo
workflow (ou em workflows distintos).

**Por que é problema**: mudança de peso de critério exige lembrar de editar todos os lugares;
divergência silenciosa é questão de tempo.

**Correção**: centralizar a regra em um sub-workflow reutilizável ou em uma função utilitária
única (ver `n8n-subworkflows`), chamado por quem precisa da pontuação.

## 12. Reportar workflow como "pronto" sem execução real de teste

**Sintoma**: workflow é criado/ativado no N8N e reportado ao usuário como concluído sem uma
execução de teste com dado real conferida linha a linha.

**Por que é problema**: erro de mapeamento de campo, filtro de tenant errado ou nó mal conectado
só aparece em produção, já com dado real potencialmente corrompido.

**Correção**: seguir a fase de validação do [[checklist]] antes de qualquer reporte de conclusão.
