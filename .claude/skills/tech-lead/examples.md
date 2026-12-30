# Exemplos — Tech Lead

Casos aplicados à coordenação técnica real deste projeto (ver [[../../context/architecture]],
[[../../context/decisions]], [[../../context/project]]). Cada um explica o porquê da intervenção
de Tech Lead, distinta de arquitetura ou implementação.

## 1. Inconsistência de formato de erro entre rotas do backend

**Contexto**: `/api/dashboard/finance` retorna erro de upstream como `DataState<T>` corretamente;
uma rota nova `/api/dashboard/projects`, implementada depois, retorna `{ error: string }` cru em
caso de falha.

**Sem coordenação**: a inconsistência só é percebida quando o frontend precisa tratar os dois
formatos de forma diferente, gerando código duplicado no cliente para lidar com duas convenções de
erro.

**Com coordenação**: Tech Lead identifica a divergência na revisão, antes do merge, e pede
alinhamento ao padrão `DataState<T>` já estabelecido — não porque o formato novo esteja "errado" em
si, mas porque a inconsistência entre rotas do mesmo backend é o problema.

**Porquê é trabalho de Tech Lead e não de Backend sozinho**: quem implementou a rota nova
conhece bem aquele endpoint, mas pode não ter visibilidade de como as outras rotas já resolveram o
mesmo problema — a função de Tech Lead é justamente essa visão cruzada.

## 2. Prazo apertado: nomear o trade-off em vez de absorvê-lo

**Contexto**: Gustavo pede uma feature nova "até sexta" para uma demonstração a um cliente.

**Ruim**: aceitar o prazo e silenciosamente pular o teste de smoke de falha de upstream (a
verificação de que `DataState<T>` produz `error`/`unavailable` corretamente) para economizar tempo,
sem mencionar isso.

**Bom**: comunicar explicitamente — "consigo entregar a feature funcional até sexta; o teste de
comportamento sob falha de upstream fica para a semana seguinte, o que significa que se a Axis
cair durante a demonstração, o dashboard pode não degradar graciosamente" — e deixar Gustavo decidir
com informação completa.

**Porquê**: o trade-off existe de qualquer forma; a única escolha real é se ele é explícito
(decisão informada) ou implícito (risco escondido que aparece na pior hora).

## 3. Spec grande vira plano de lotes, não construção direta

**Contexto**: Gustavo envia uma spec de "PROMPT MASTER" descrevendo um departamento inteiro novo
(CMO com 8 especialistas, memória própria, event bus).

**Ruim**: começar a criar os 8 workflows N8N imediatamente a partir da primeira leitura da spec.

**Bom**: responder com um plano de lotes — por exemplo, "lote 1: CMO AI + 2 especialistas mais
citados no spec; lote 2: memória própria; lote 3: os demais especialistas, se o padrão do lote 1
validar bem" — comunicando o critério de fase antes de começar, sem pedir aprovação a cada lote
salvo se solicitado (ver decisão D6, [[../../context/decisions]], que já aplicou esse raciocínio
ao escolher pilotar o CMO antes de replicar para os outros 8 diretores).

## 4. Dívida técnica registrada vs. dívida invisível

**Contexto**: um workaround temporário no backend (`// TODO: tratar reconexão de socket depois de
falha, ver #123`) foi adicionado durante uma entrega sob pressão de prazo há semanas.

**Ruim**: o TODO existe só no código, ninguém sabe o custo de não resolver, e a prioridade nunca
sobe organicamente até o bug aparecer em produção.

**Bom**: Tech Lead identifica o TODO na auditoria periódica, registra em uma lista de dívida
técnica com o risco real ("socket não reconecta automaticamente após queda de rede — usuário
precisa recarregar a página manualmente") e propõe quando resgatar, em vez de deixá-lo como ruído
de código indefinidamente.

## 5. Contrato de `packages/shared` atualizado só de um lado

**Contexto**: um campo novo é adicionado ao tipo `DashboardStatus` em `packages/shared` para
suportar um dado novo do backend, mas o frontend que consome esse tipo não foi atualizado para
exibi-lo.

**Sem coordenação**: o build passa (o campo novo é opcional ou o TS não acusa uso incompleto), e o
dado fica disponível no contrato sem nunca aparecer na UI — trabalho de backend "perdido" até
alguém notar meses depois.

**Com coordenação**: Tech Lead confere, ao revisar a mudança de contrato, se o consumidor
correspondente (frontend) também foi atualizado — não apenas se o build compila, mas se a
funcionalidade ponta a ponta está completa.

## 6. Tradução engenharia → negócio sem jargão

**Contexto**: uma migração de schema no Axis introduz um índice composto para evitar full scan em
`finance_entries`.

**Ruim para comunicar a Gustavo**: "adicionamos um índice composto `(tenant_id, created_at DESC)`
validado por `EXPLAIN ANALYZE`."

**Bom para comunicar a Gustavo**: "o painel financeiro estava ficando mais lento à medida que o
histórico cresce; corrigimos isso na origem — a consulta ao banco agora é rápida independente do
volume de lançamentos financeiros."

**Porquê**: o conteúdo técnico é preservado (a correção real aconteceu), mas a forma é traduzida
para o que importa a quem decide negócio — impacto percebido, não implementação.
