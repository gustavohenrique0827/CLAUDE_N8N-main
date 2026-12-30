# Critérios de Qualidade Mensuráveis — React

## Estado mínimo necessário

| Sinal | Funciona | Excelente |
|---|---|---|
| Estado derivável guardado em `useState` | Ocasional | Zero — todo valor calculável de props/estado existente é calculado no render |
| Efeitos de derivação (`useEffect` copiando prop para state) | Presentes, aceitos | Zero — verificável por busca de `useEffect` cujo único corpo é `setState` a partir de dependência já disponível |

## Disciplina de efeito

| Sinal | Funciona | Excelente |
|---|---|---|
| Propósito do efeito | Nem sempre é sincronização externa | 100% dos `useEffect` sincronizam com sistema externo real (socket, DOM, timer, API de navegador) |
| Cleanup | Presente na maioria | 100% dos efeitos que assinam algo (listener, socket, interval) retornam cleanup |
| Dependências completas | Exceções silenciadas ocasionalmente | Zero `eslint-disable` de `exhaustive-deps` sem comentário justificando |

## Memoização medida, não especulativa

- **100%** das ocorrências de `useMemo`/`useCallback`/`React.memo` fora do requisito estrutural de
  `React.memo` (comparação de props) têm uma medição de Profiler ou comentário associado
  justificando o custo evitado.
- Sinal de alerta: qualquer PR que adiciona memoização "por garantia" sem menção a medição.

## Escolha de estado compartilhado

| Sinal | Funciona | Excelente |
|---|---|---|
| zustand vs. Context | Escolhido por hábito | Escolhido por frequência de mudança/número de consumidores, documentado quando não óbvio |
| Granularidade de seletor | Seletor amplo (`useStore(s => s)`) ocasional | Seletor sempre granular ao campo específico consumido |
| Tamanho de store | Cresce sem revisão | Store por domínio, revisado quando cobre 2+ domínios não relacionados |

## Testes de comportamento

- **100%** dos testes de componente novo usam queries por papel/texto (React Testing Library) ou
  equivalente, verificando comportamento observável — zero acesso direto a estado interno via
  instância de componente.
- Sinal objetivo: um teste deveria continuar passando após uma refatoração interna que preserva o
  comportamento (renomear estado, trocar `useEffect` por cálculo direto) — se quebra, estava
  testando implementação.

## Sinais de alerta objetivos (quando reabrir a análise)

- Um componente com 3+ `useEffect` encadeados reagindo uns aos outros — sinal de fluxo de dados
  implícito (ver [[anti-patterns]], item 2).
- Qualquer `useState(props.algumaCoisa)` sem uso deliberado do padrão de reset por `key` — sinal de
  dessincronia latente.
- Hook customizado com nome genérico (`useLogic`, `useHelper`) — sinal de responsabilidade não
  clara.
- Re-render de um componente caro (ex: relacionado à esfera 3D) disparado por mudança em um campo
  de estado que ele não usa — sinal de seletor não granular ou Context mal aplicado.

## Como medir "hook mais simples que resolve"

Para qualquer par estado+efeito candidato à remoção: perguntar "se eu deletar o `useEffect` e
calcular o valor direto no render, algum teste de comportamento quebra?" Se não quebra, o efeito
era desnecessário. Esse teste rápido é o critério prático mais confiável para simplificação de
hooks nesta base.
