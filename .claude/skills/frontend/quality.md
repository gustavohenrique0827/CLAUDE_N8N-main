# Critérios de Qualidade Mensuráveis — Frontend

## Propriedade de estado

| Sinal | Funciona | Excelente |
|---|---|---|
| Donos de estado | A maioria dos dados tem um dono claro | 100% dos estados compartilhados entre 2+ componentes vivem em exatamente um store/fonte |
| Duplicação | Ocasional, corrigida quando notada | Zero duplicação de estado do mesmo dado entre componentes — verificável por busca de `useState`/`fetch` repetido para o mesmo recurso |

## `DataState<T>` (regra estrutural do design system)

- **100%** dos componentes que renderizam dado de fonte externa (N8N, Axis, WAHA) tratam os 4
  estados (`live | stale | error | unavailable`) de forma visualmente distinta.
- **Zero** componentes que usam valor default (`0`, `""`, `[]`) como substituto silencioso de
  estado de erro/indisponibilidade.
- Teste objetivo: simular a fonte como indisponível e confirmar visualmente que a tela comunica
  isso, nunca mostrando dado plausível fabricado.

## Performance estrutural de render

| Sinal | Funciona | Excelente |
|---|---|---|
| Re-render do componente 3D (esfera) | Ocorre em mudanças não relacionadas ocasionalmente | Re-renderiza apenas quando volume/modo/humor mudam, confirmado via Profiler |
| Re-render em cascata | Aceito como "normal" | Componente pai não re-renderiza toda a árvore quando só um filho folha muda de estado local |
| Medição | Assumida ("parece rápido") | React DevTools Profiler usado para confirmar antes de declarar resolvido |

## Degradação de navegador

- **100%** das telas com controle de voz têm um caminho de texto sempre visível e plenamente
  funcional, testado manualmente em ao menos um navegador sem suporte robusto a STT.
- Nenhuma tela bloqueia a interação principal (conversar com o JARVIS) exclusivamente atrás de uma
  capacidade de navegador inconsistente.

## Contrato de tipos

- **Zero** tipos de contrato de API duplicados entre `frontend` e `packages/shared` — todo tipo
  compartilhado é importado, verificável por ausência de `interface`/`type` redefinindo o mesmo
  shape localmente.

## Segurança de fronteira do cliente

- **Zero** segredos (chave de API, token) embutidos em variável de ambiente do Vite exposta ao
  bundle do navegador — auditável inspecionando o bundle final por padrões de chave conhecidos.

## Sinais de alerta objetivos (quando reabrir a análise)

- Dois componentes fazendo `fetch`/assinatura de socket para o mesmo recurso de forma independente
  — sinal de estado sem dono único.
- Um componente que cresce a cada nova feature em vez de decompor — sinal de componente "deus"
  emergente (ver [[anti-patterns]], item 2).
- Qualquer card/painel de dashboard que "sempre mostra um número" mesmo em teste manual com backend
  desligado — sinal de `DataState<T>` não implementado corretamente.
- Rota no `react-router-dom` sem tela funcional correspondente — sinal de estrutura especulativa
  para módulo não confirmado.

## Como medir "árvore reflete domínio, não visual"

Perguntar, para cada componente: "se esse domínio de dado desaparecesse do produto amanhã, quantos
componentes eu precisaria tocar?" Uma árvore bem estruturada por domínio isola a resposta a um
subconjunto pequeno e previsível; uma árvore organizada só por proximidade visual espalha a mudança
por componentes não relacionados.
