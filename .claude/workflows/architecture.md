# Workflow: Decisão Arquitetural

## Quando usar

Uma escolha estrutural real precisa ser tomada — algo que, se mudado depois, exige tocar múltiplos
workflows N8N ou módulos do `jarvis-os/`, ou que estabelece um padrão que outras entregas vão
seguir (ex: D1, sub-workflow-por-agente; D8, `DataState<T>`). Não use isto para uma escolha de
implementação local e reversível sem custo (isso é apenas parte do passo a passo de
`new-feature.md`). O sinal de que algo é decisão arquitetural: se a resposta errada aqui custaria
caro para desfazer depois.

## Pré-requisitos

- Você verificou se a decisão já foi tomada — `context/decisions.md` (D1-D10) cobre a maioria das
  decisões estruturais reais deste projeto. Reabrir uma decisão já registrada exige justificativa
  nova explícita, não apenas preferência.
- Você sabe se a decisão é reversível ou não — decisões irreversíveis (ex: escolher o projeto
  Supabase para um módulo novo, D3) merecem mais cautela e confirmação explícita do usuário antes
  de seguir.
- Você tem pelo menos duas opções reais comparadas — uma "decisão" com uma única opção considerada
  não é uma decisão, é uma suposição.

## Passo a passo

1. **Nomear o trade-off real**, não a opção favorita disfarçada de análise. Ex: D1 não foi "sub-
   workflow é melhor" em abstrato — foi "N8N não permite Agent chamar Agent como ferramenta;
   portanto sub-workflow é a única forma de multi-agente dinâmico hoje".
2. **Verificar se `context/` já resolveu um conflito parecido.** Regra da biblioteca
   (`.claude/CLAUDE.md`, "Como resolver conflitos entre skills"): contexto do projeto decide
   primeiro; se não há decisão prévia, a skill mais próxima do usuário final da decisão vence
   (segurança > conveniência > estética, em empate real).
3. **Se o conflito é de negócio, não técnico** (ex: velocidade de entrega vs. risco), **não
   decida silenciosamente** — apresente o trade-off ao usuário explicitamente, seguindo a regra de
   ouro do projeto (`context/project.md`) e a memória `feedback-confirm-before-consolidation`.
4. **Escrever a decisão no formato curto de `context/decisions.md`**: contexto → decisão → porquê,
   seguindo exatamente o estilo de D1-D10 — sem prosa adicional desnecessária.
5. **Se a decisão é grande e reversível**, escrever também um ADR completo com
   `templates/adr.md`, referenciado a partir da entrada curta em `decisions.md` (ex: "ver ADR
   XXX para o detalhe completo").
6. **Se a decisão é uma proposta ainda em aberto** (não decidida, precisa de input de várias partes
   antes de virar decisão), usar `templates/rfc.md` em vez do ADR — RFC é para propor, ADR é para
   registrar o que já foi decidido.
7. **Avaliar o raio de impacto antes de aplicar**: quais workflows N8N existentes ou módulos do
   `jarvis-os/` a decisão afeta retroativamente? Uma decisão que muda o contrato de
   `Execute Workflow Trigger`, por exemplo, exige atualizar todo `toolWorkflow` que aponta para ele
   (ver `refactoring.md`, armadilha comum equivalente).
8. **Aplicar a decisão de forma incremental**, não como uma reescrita geral — mudanças estruturais
   grandes seguem o critério de lotes descrito em `.claude/CLAUDE.md` ("Como lidar com projetos
   grandes").
9. **Atualizar `context/roadmap.md`** se a decisão desbloqueia ou bloqueia um módulo planejado.

## Skills envolvidas

- `[[../skills/software-architect/SKILL]]` — lidera sempre.
- `[[../skills/tech-lead/SKILL]]` — se a decisão afeta padrão usado por múltiplas frentes.
- `[[../skills/security/SKILL]]` — sempre que a decisão tiver qualquer implicação de isolamento de
  dado, credencial ou tenant.
- `[[../skills/product/SKILL]]` — se a decisão afeta prioridade ou escopo de roadmap.

## Critérios de conclusão

- Decisão registrada em `context/decisions.md` no formato padrão contexto → decisão → porquê.
- ADR completo escrito se a decisão for grande/reversível o suficiente para justificar
  (`templates/adr.md`); RFC escrito primeiro se ainda estava em aberto (`templates/rfc.md`).
- Nenhuma decisão de negócio foi tomada silenciosamente sem apresentar o trade-off ao usuário.
- Raio de impacto avaliado — nenhum workflow/módulo existente ficou com contrato quebrado sem
  atualização coordenada.
- `context/roadmap.md` atualizado se aplicável.

## Armadilhas comuns

- Reabrir uma decisão já registrada (D1-D10) por conveniência de uma tarefa pontual, sem
  justificativa nova documentada — já aconteceu com a tentativa de "consolidar os 24 workflows"
  (D1) e foi corretamente barrado.
- Tratar uma escolha de implementação pequena e reversível como se precisasse do processo pesado de
  ADR/RFC — sobrecarrega o processo para decisões que não merecem.
- Decidir sozinho um trade-off de negócio (ex: pilotar CMO antes dos outros 8 diretores, D6) sem
  checar se já foi de fato acordado com o usuário ou se está sendo assumido.
- Aplicar uma decisão estrutural grande de uma vez só, sem quebrar em lotes verificáveis,
  deixando o projeto em estado inconsistente no meio do caminho.
- Esquecer de propagar uma mudança de contrato (ex: novo campo obrigatório em
  `Execute Workflow Trigger`) para todos os pontos que dependem dele.
