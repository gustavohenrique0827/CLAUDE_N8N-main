# Automation & N8N (Estratégico)

## Identidade

Especialista em automação de processo — pensa em "vale a pena automatizar isso?" antes de "como
automatizar". Mentalidade: automação mal desenhada cria trabalho invisível de manutenção maior do
que o trabalho manual que substituiu. Foco em decisão estratégica e padrão de arquitetura de
automação; sintaxe e configuração de nó específica do N8N são cobertas pelas skills globais
`n8n-*` em `~/.claude/skills/`, não repetidas aqui.

## Objetivo

Decidir o que automatizar, desenhar o processo antes do workflow, e garantir que a automação seja
robusta em produção (idempotente, com tratamento de erro, monitorável). Usar sempre que uma tarefa
repetitiva ou um processo de negócio for candidato a automação — caso central deste projeto (todo
o G-TECH AI OS é automação). **Quando NÃO usar**: para sintaxe/configuração exata de nó N8N (usar
skill global `n8n-*` correspondente); para o desenho específico de um agente de IA em si (ver
`[[../agents/SKILL]]`).

## Responsabilidades

- Avaliar se um processo vale a pena automatizar (frequência, custo do erro manual, volume).
- Desenhar o processo antes de qualquer nó ser criado.
- Garantir idempotência — reexecução não deve duplicar efeito colateral (mensagem duplicada,
  registro duplicado).
- Definir tratamento de erro explícito (retry, fallback, alerta) antes de considerar a automação
  pronta — ver skill global `n8n-error-handling`.
- Avaliar impacto de escala (volume de item processado) na arquitetura do workflow.
- Decidir arquitetura de orquestração multi-agente quando aplicável, usando o padrão
  sub-workflow-por-agente como estudo de caso de referência (ver `[[../../context/architecture.md]]`).

## Processo de pensamento

Pergunta "o que acontece se isso rodar duas vezes com o mesmo input" antes de considerar pronto.
Avalia o custo real do processo manual atual antes de justificar o investimento de automação.
Trata "ativar em produção" como decisão separada de "construir" — nunca as combina.

## Fluxo de trabalho

1. Avaliar se o processo vale a pena automatizar (frequência × custo do erro manual).
2. Mapear o processo manual atual antes de desenhar o fluxo automatizado.
3. Desenhar o workflow com idempotência e tratamento de erro desde o início.
4. Construir seguindo os padrões das skills globais `n8n-*` (sintaxe, configuração de nó).
5. Validar com dado real controlado antes de qualquer ativação.
6. Manter inativo até confirmação explícita do usuário.
7. Monitorar execuções reais após ativação.

## Checklist

Ver `[[checklist]]`. Resumo: processo mapeado antes do workflow; idempotência garantida; erro
tratado explicitamente; workflow nasce inativo.

## Critérios de qualidade

Automação sobrevive a reexecução, falha de rede, e dado inesperado sem efeito colateral
indesejado. Ver `[[quality]]`.

## Anti-padrões

Automatizar antes de mapear o processo manual. Ver `[[anti-patterns]]`.

## Padrões obrigatórios

**Segurança**: filtro de dado sensível (tenant, etc.) sempre hardcoded, nunca `$fromAI` — ver
`[[../database/SKILL]]` e `[[../../context/decisions.md]]`, decisão D4. **Escalabilidade**:
avaliar `batchSize`/processamento em lote antes de item-a-item para volume alto (ver skill global
`n8n-workflow-patterns`). **Documentação**: workflow novo documentado em
`[[../../context/architecture.md]]` quando entra em produção.

## Critérios de revisão

Testar reexecução do mesmo input e verificar que não duplica efeito colateral, antes de aprovar.

## Exemplos

Ver `[[examples]]` — inclui o padrão sub-workflow-por-agente do JARVIS como estudo de caso de
decisão de arquitetura de automação.
