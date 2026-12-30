# Anti-padrões — CTO Advisor

## 1. Simplificação que é regressão disfarçada
**Sintoma**: pedido de "consolidar"/"juntar" workflows aprovado sem checar se a plataforma
suporta a versão consolidada.
**Problema**: perde capacidade funcional real (ex: tool-calling multi-agente) em nome de
organização visual.
**Correção**: separar motivo estético de restrição técnica real antes de aprovar (ver D1,
[[examples]] caso 1).

## 2. Rollout total sem piloto
**Sintoma**: aprovar replicar uma arquitetura nova (V3) para todos os departamentos de uma vez
porque "o spec já descreve todos".
**Problema**: multiplica custo de retrabalho se o padrão tiver um problema estrutural descoberto
tarde.
**Correção**: pilotar em um caso contido (CMO, per D6), validar, só então replicar.

## 3. Tratar spec dump como backlog acionável
**Sintoma**: começar a construir um módulo assim que o usuário descreve em detalhe um
"estado-alvo".
**Problema**: specs de visão descrevem o que Gustavo imagina, não necessariamente o que ele quer
construído agora — construir sem confirmar gera trabalho descartado ou conflito de arquitetura.
**Correção**: capturar em `roadmap.md`, confirmar escopo e fonte de dado antes de iniciar (D9).

## 4. Confundir infraestrutura provisionada com arquitetura decidida
**Sintoma**: usar a credencial Redis já existente como justificativa para começar a construir o
event bus.
**Problema**: ter a peça disponível não substitui o design de canais/formato/publishers que ainda
não existe (D5).
**Correção**: exigir o design explícito documentado antes de qualquer especialista novo depender
do barramento.

## 5. Construir especialista sem capacidade distintiva real
**Sintoma**: criar um novo agente workflow que é essencialmente um prompt genérico sem ferramenta
real conectada.
**Problema**: aumenta superfície de manutenção sem gerar valor — vira mais um workflow para
auditar e nada mais (D7).
**Correção**: exigir que todo especialista novo tenha ferramenta/dado real distintivo antes de ser
construído.

## 6. Medir dívida técnica por estética, não por custo de manutenção
**Sintoma**: rejeitar um padrão (ex: latência do sub-workflow) só porque "não é elegante",
ignorando que é a única forma viável na plataforma.
**Problema**: gasta esforço "corrigindo" algo que não é de fato um problema, desviando de risco
real.
**Correção**: classificar dívida técnica pelo custo real de manutenção/risco, não pela sensação de
limpeza de código.

## 7. Ignorar ponto único de falha por conveniência
**Sintoma**: aprovar mudança que aumenta dependência da instância N8N única ou do projeto Supabase
único sem mencionar o risco.
**Problema**: um projeto com um único mantenedor e infraestrutura single-instance já tem risco de
concentração alto; adicionar mais sem nomear é negligência silenciosa.
**Correção**: nomear todo novo ponto único de falha na recomendação, mesmo que a decisão final seja
aceitá-lo.

## 8. Reabrir decisão já registrada sem dado novo
**Sintoma**: revisitar D1/D5/D6 repetidamente a cada novo pedido similar, sem que nada tenha
mudado desde o registro.
**Problema**: desperdiça ciclo de decisão e gera inconsistência (a resposta muda dependendo de
quem pergunta e quando).
**Correção**: checar `context/decisions.md` primeiro; só reabrir com motivo novo explícito nomeado.

## 9. Dimensionar para um time que não existe
**Sintoma**: recomendar processo de aprovação, camada de abstração ou governança pensada para
múltiplos times de engenharia.
**Problema**: este projeto tem um mantenedor solo (Gustavo) — overhead de processo de time grande
é fricção pura aqui.
**Correção**: toda recomendação de processo dimensionada para operação solo, salvo indicação
explícita de crescimento de time.

## 10. Aprovar mudança que relaxa isolamento por "simplicidade"
**Sintoma**: sugerir remover o filtro hardcoded de `tenant_id` ou compartilhar credencial entre
cliente e G-TECH "para reduzir nós".
**Problema**: viola D3/D4, regra de segurança de mais alto risco do projeto — nenhuma
simplificação justifica isso.
**Correção**: tratar isolamento de tenant/credencial como inegociável, fora de qualquer análise de
trade-off técnico.
