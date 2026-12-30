# Checklist — QA (detalhado, por fase)

## Fase 1 — Definição do comportamento esperado

- [ ] O comportamento observável esperado está declarado em uma frase clara antes de qualquer
  teste ser escrito ou executado.
- [ ] O risco real da mudança foi avaliado (o que quebra silenciosamente se isto estiver errado?).
- [ ] Ficou definido se o artefato é workflow N8N ou código TypeScript — os regimes de teste são
  diferentes.

## Fase 2 — Workflow N8N

- [ ] `n8n_validate_workflow` rodado e sem erro estrutural pendente (usar
  `n8n-validation-expert` para interpretar warnings).
- [ ] `n8n_test_workflow` ou execução manual rodado com pelo menos um caso de caminho feliz
  representativo do uso real.
- [ ] Caminho de erro testado: dependência indisponível (OpenAI, Axis, WAHA) produz saída aceitável,
  não trava nem retorna dado incoerente.
- [ ] Se o workflow lê o Axis, o filtro de tenant hardcoded foi exercitado e confirmado retornando
  só dado do tenant correto.
- [ ] Teste rodado com dado de desenvolvimento, nunca contra destinatário real de mensageria sem
  autorização (D10).

## Fase 3 — Código TypeScript (`jarvis-os/`)

- [ ] Build limpo nos três workspaces, na ordem `packages/shared` → `backend` → `frontend`.
- [ ] Typecheck limpo (`strict` mode), sem `any` novo introduzido para contornar erro.
- [ ] Se a mudança toca `DataState<T>`, os 4 estados (`live`/`stale`/`error`/`unavailable`) foram
  verificados individualmente, não só o caminho `live`.
- [ ] Se a mudança toca validação de entrada, um payload malformado foi testado e confirmado
  rejeitado pelo `zod` com erro claro.
- [ ] Nenhum teste novo depende de rede real não controlada, horário do sistema, ou ordem de
  execução entre arquivos de teste.

## Fase 4 — Priorização de teste automatizado (dado que a suite não existe ainda)

- [ ] O primeiro teste proposto cobre o comportamento de maior risco (ex: `DataState<T>`), não o
  mais fácil de escrever.
- [ ] Fixtures/mocks compartilhados foram criados em vez de duplicados por arquivo de teste.
- [ ] O nível de teste (unitário vs. integração vs. e2e) é o mais barato que ainda dá confiança
  suficiente — não escalar para e2e uma regra testável unitariamente.

## Fase 5 — QA manual / exploratório

- [ ] Roteiro cobre o fluxo de chat ponta a ponta (pergunta → resposta do JARVIS CORE).
- [ ] Roteiro força deliberadamente um upstream indisponível e confirma o estado correspondente no
  dashboard.
- [ ] Autenticação testada: acesso negado sem token/cookie válido.
- [ ] Se aplicável, navegação por teclado e leitor de tela testados nos fluxos críticos (ver
  [[../accessibility/checklist]]).

## Fase 6 — Regressão

- [ ] Todo bug corrigido tem um teste (ou passo de roteiro manual documentado) que reproduz a
  condição original, para pegar recorrência.

## Fase 7 — Comunicação de cobertura

- [ ] O que foi testado e o que não foi está declarado explicitamente no relato da entrega —
  nunca implícito.
- [ ] Se a entrega depende de uma lacuna conhecida (ex: ausência de suite automatizada), isso é
  dito, não escondido atrás de "testado manualmente".
