# Checklist — Tech Lead

## Fase 1 — Auditoria de consistência entre camadas

- [ ] Li `context/architecture.md` e `context/decisions.md` para saber quais padrões já estão
      registrados como obrigatórios (sub-workflow-por-agente, `DataState<T>`, tenant hardcoded,
      trava de broadcast).
- [ ] Comparei a mudança recente (N8N, backend, ou frontend) contra esses padrões — qualquer
      divergência está justificada e registrada, ou precisa ser corrigida antes do merge.
- [ ] Verifiquei se uma mudança de contrato em `packages/shared` tem todos os consumidores
      (backend e frontend) atualizados e compilando sem erro de tipo.
- [ ] Verifiquei se um novo workflow N8N segue exatamente o esqueleto padrão documentado, sem
      variação silenciosa.

## Fase 2 — Rastreio de dívida técnica

- [ ] Procurei TODOs, workarounds temporários e comentários de "resolver depois" adicionados desde
      a última auditoria.
- [ ] Cada item novo de dívida está registrado com o risco real (o que pode dar errado se não for
      resolvido) e um critério de quando resgatar — não apenas descrito verbalmente.
- [ ] Reavaliei a prioridade da dívida já registrada — algo que era cosmético pode ter virado risco
      real (ex: um workaround em uma rota que agora lida com mais tráfego).

## Fase 3 — Comunicação bidirecional

- [ ] Se preciso reportar estado técnico a Gustavo, reformulei em termos de impacto de negócio
      (o que o usuário percebe), não apenas em termos técnicos.
- [ ] Se recebi uma pressão de prazo, nomeei explicitamente o que seria sacrificado (teste,
      robustez de erro, documentação) antes de aceitar, em vez de absorver o trade-off em silêncio.
- [ ] Se recebi uma spec grande ("prompt dump"), propus um plano de lotes com critério de fase
      explícito antes de iniciar qualquer construção, seguindo a regra de ouro do projeto (ver
      [[../../context/project]]).

## Fase 4 — Antes de considerar a coordenação completa

- [ ] Confirmei que nenhuma mudança introduziu acoplamento indevido entre camadas (ex: lógica de
      decisão de IA vazando para o backend).
- [ ] Confirmei que `context/decisions.md`/`context/roadmap.md` continuam refletindo a realidade
      após a mudança — nenhuma decisão nova ficou só na memória de quem implementou.
- [ ] Se a mudança envolveu mais de uma camada, mapeei explicitamente o impacto em cada uma antes
      de reportar como pronta.

## Gatilhos de revisão futura

- [ ] Se o número de workflows/rotas/componentes crescer significativamente, reavaliar se o
      processo atual de auditoria informal ainda escala ou precisa de uma lista/checklist mais
      formal.
- [ ] Se um segundo mantenedor/desenvolvedor entrar no projeto, reavaliar o quanto de coordenação
      hoje implícita (na cabeça de quem trabalha sozinho) precisa virar documentação explícita.
- [ ] Se um mesmo tipo de inconsistência entre camadas se repetir 2+ vezes, considerar se merece
      virar um item do checklist de revisão padrão em vez de ser pego caso a caso.
