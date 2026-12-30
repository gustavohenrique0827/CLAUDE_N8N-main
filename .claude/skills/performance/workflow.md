# Fluxo de trabalho — Performance

Passo a passo ponta a ponta, com pontos de decisão explícitos. Complementa o resumo em
`SKILL.md` (seção "Fluxo de trabalho") com o detalhe de execução.

## 1. Coletar o relato e transformar em problema mensurável

Entrada típica: "o chat do JARVIS tá lento" ou "esse workflow demora muito". Primeiro passo é
sempre transformar isso em algo mensurável:

- Qual ação exatamente? (enviar mensagem, carregar dashboard, executar workflow X)
- Lento comparado a quê — havia uma expectativa, ou é a primeira vez que é medido?
- É reproduzível ou intermitente?

**Ponto de decisão**: se não for possível reproduzir ou medir, o próximo passo é instrumentar
(adicionar logging temporário/timestamps) antes de qualquer otimização — nunca otimizar às
cegas.

## 2. Estabelecer baseline

- Escolher a ferramenta certa para a camada (ver [[resources]]).
- Rodar a medição múltiplas vezes (mínimo 3) em condição representativa.
- Registrar o número (mediana/faixa) em texto simples, junto com data e condição (ex: "3
  execuções via `n8n_executions`, tarde de terça, sem outros workflows rodando").

**Ponto de decisão**: se o baseline já está dentro do budget definido em [[quality]], não há
necessidade de otimizar — comunicar isso ao usuário em vez de otimizar por otimizar.

## 3. Profiling — localizar o gargalo real

- Frontend: Chrome DevTools Performance tab (grava uma interação real), Lighthouse para Core
  Web Vitals.
- Workflow N8N: `n8n_executions`/`get_execution` para ver tempo por nó (consultar
  `n8n-mcp-tools-expert` antes de qualquer chamada MCP, por regra do projeto).
- Query Postgres/Supabase: `EXPLAIN ANALYZE` diretamente.
- Backend Node: medir com `console.time`/timestamps ao redor do relay, ou inspecionar logs
  estruturados do `pino` (latência já registrada por `pino-http`).

**Ponto de decisão**: se o profiling aponta múltiplos candidatos, ordenar por fatia percentual
do tempo total — atacar sempre o maior primeiro (ver "Lei de Amdahl" em `SKILL.md`).

## 4. Formular hipótese e o ganho esperado

Antes de mudar código, escrever a hipótese em uma frase: "o nó X está processando item a item
uma operação vetorizável; mudar para 'all items' deve reduzir o tempo de Y para
aproximadamente Z". Isso força clareza sobre o que está sendo testado e torna o resultado
verificável depois.

## 5. Aplicar a menor mudança que testa a hipótese

- Uma variável por vez — nunca misturar duas otimizações não relacionadas na mesma mudança.
- Se envolve workflow N8N ativo em produção: seguir a regra do projeto de desativar antes da
  edição e reativar só depois de confirmar integridade (ver `.claude/CLAUDE.md` raiz do
  projeto).
- Se envolve `jarvis-os/`: respeitar a ordem de build (`packages/shared` → `backend` →
  `frontend`) e strict mode do TypeScript — nunca contornar tipo com `any` para acelerar a
  mudança.

## 6. Medir de novo — mesmo método, mesma quantidade de execuções

Repetir exatamente o método do passo 2. Se o método mudou (ferramenta diferente, condição
diferente), a comparação não é válida — refazer o baseline também com o novo método antes de
comparar.

## 7. Comparar contra o budget e contra a hipótese

- A hipótese se confirmou? Se não, reverter a mudança e voltar ao passo 3 com essa hipótese
  descartada.
- O resultado está dentro do budget de [[quality]]? Se sim, considerar resolvido. Se parcial,
  decidir se vale mais uma iteração ou se o ganho já é suficiente para o impacto percebido.

**Ponto de decisão**: parar de iterar quando o custo marginal de continuar otimizando (tempo,
complexidade adicionada) supera o ganho marginal restante — não perseguir "perfeito" além do
budget definido.

## 8. Validar que nada funcional quebrou

- Rodar os fluxos afetados manualmente (ou testes automatizados, se existirem — ver skill `qa`
  para o estado real de cobertura do `jarvis-os/`).
- Para workflow N8N: validar com `validate_workflow`/`n8n_validate_workflow` e revisar
  `n8n-validation-expert` se houver warnings.

## 9. Documentar

- Número antes/depois no resumo da entrega.
- Se foi decisão arquitetural (mudança de padrão, não só ajuste local): registrar em
  `context/decisions.md` seguindo o formato contexto → decisão → porquê já usado ali.
- Se revelou um budget novo que valia a pena fixar: atualizar [[quality]].

## 10. Comunicar ao usuário

- Nunca ativar um workflow automaticamente como parte dessa entrega, mesmo que a otimização
  esteja completa — ativação é decisão explícita do usuário (ver
  [[../../context/coding-standards]]).
- Reportar claramente: o que foi medido, o que mudou, o ganho real (número), e qualquer trade-off
  assumido (ex: complexidade adicionada).
