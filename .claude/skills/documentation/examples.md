# Exemplos — Documentation

Casos comentados com o porquê da decisão de forma/local, não só o texto final. Ver [[SKILL.md]]
para o processo geral.

## 1. D1 em `context/decisions.md` — decisão simples bem registrada (bom)

**O texto real** (ver [[../../context/decisions.md]]):

> **Contexto**: pedido de "consolidar os 24 workflows em um só" para simplificar.
> **Decisão**: mantido o padrão um-workflow-por-agente... **Porquê**: N8N não permite que um nó
> Agent chame outro nó Agent como ferramenta dentro do mesmo canvas...

**Por que é o exemplo certo**: três frases resolvem permanentemente uma discussão que, sem
registro, seria reaberta a cada nova pessoa (ou sessão do Claude) que sugerir "por que não
consolidar tudo?". O "porquê" é uma restrição técnica verificável, não uma opinião — isso torna a
decisão defensável sem precisar reexplicar do zero.

**O que teria sido pior**: registrar só "decisão: manter workflows separados", sem o porquê —
tecnicamente uma "decisão registrada", mas inútil na prática, porque não impede a mesma pergunta
de voltar.

## 2. Decisão simples vs. ADR completo — quando escalar o formato

**Situação**: D5 (Redis pub/sub como event bus do V3) está registrado como uma entrada curta em
`context/decisions.md` — mas o próprio texto da decisão diz "ainda precisa de design próprio
(canais, formato de mensagem, publishers/subscribers) antes de qualquer especialista novo ser
construído sobre ela".

**Por que uma linha curta é suficiente por enquanto**: a decisão de "qual tecnologia" (Redis
pub/sub vs. fila Supabase vs. chamada direta) já está tomada e cabe em contexto→decisão→porquê.

**Quando isso deveria virar um ADR completo** (`templates/adr.md`): no momento em que o design
real for feito — canais, formato de mensagem, contratos entre publisher/subscriber — porque aí
existem alternativas técnicas reais (ex: Redis Streams vs. pub/sub simples, formato JSON vs.
protobuf) que merecem registro de trade-off, não apenas uma linha. **Lição geral**: a linha curta
serve para a decisão de "o quê"; o ADR completo serve para a decisão de "como", quando o como tem
alternativas reais e consequências de longo prazo.

## 3. Comentário de código: repetir o quê vs. explicar o porquê (ruim vs. bom)

**Situação**: um Code node filtra itens de uma lista de leads antes de processá-los.

### Comentário ruim

```javascript
// filtra os itens
const validos = items.filter(item => item.json.tenant_id);
```

**Por que é ruim**: o comentário só descreve o que a linha já diz visivelmente — remove-lo não
perde informação nenhuma.

### Comentário bom

```javascript
// Descarta itens sem tenant_id — dado legado de antes de D4 (filtro de tenant hardcoded).
// Se aparecer volume alto aqui, investigar a origem antes de assumir que é só ruído.
const validos = items.filter(item => item.json.tenant_id);
```

**Por que é bom**: explica uma decisão não óbvia (por que descartar, não corrigir) e uma
instrução para o futuro (quando isso deixa de ser ruído esperado) — informação que o código
sozinho não carrega.

## 4. README que não duplica `DEPLOY_EASYPANEL.md` nem `context/stack.md`

**Situação**: `jarvis-os/README.md` precisa orientar alguém a rodar o projeto localmente.

**Decisão de escopo do README**: contém só o essencial para rodar em dev (`npm install`,
`npm run dev:backend`, `npm run dev:frontend`, variáveis de ambiente mínimas) e referencia
`DEPLOY_EASYPANEL.md` para produção e `context/stack.md` (via link relativo, já que README não usa
sintaxe `[[]]` da biblioteca `.claude/`) para a lista completa de dependências e versões.

**Por que essa divisão importa**: sem ela, uma mudança de versão de dependência exigiria editar
README, `stack.md` e `DEPLOY_EASYPANEL.md` juntos — a regra de não-duplicação da biblioteca
aplicada a documentos fora de `.claude/` também.

## 5. Nome de nó N8N como documentação viva (ruim vs. bom)

**Situação**: um workflow de Gerência tem um nó IF que decide se uma pergunta deve ser roteada
para o bot de pesquisa autônoma ou respondida diretamente.

**Ruim**: nó nomeado `IF1` (nome padrão do N8N ao criar o nó, nunca renomeado).

**Bom**: nó nomeado `Precisa de busca web em tempo real?` — qualquer pessoa (ou o Claude, em uma
sessão de debugging futura) entende a lógica de roteamento sem abrir a expressão da condição.

**Por que isso conta como documentação**: em um projeto de usuário único sem outro engenheiro
revisando (ver [[../refactoring/best-practices.md]], item 7), o nome do nó é frequentemente a
única documentação que alguém vai ler antes de decidir se pode mexer ali com segurança.

## 6. Documentar honestamente um stub (Knowledge Engine)

**Situação**: pedido para "documentar o sistema de RAG do Knowledge Engine".

**Errado**: escrever um README descrevendo pipeline de chunking, embeddings e busca semântica como
se já estivesse implementado.

**Correto**: o workflow Knowledge Engine (`dVLtsV7CfYh6CetG`) existe e está wired ao CIO, mas é
"stub honesto: nenhum documento indexado ainda" (ver [[../../context/architecture.md]]). A
documentação correta registra exatamente isso — o que existe (o workflow, wired, respondendo
honestamente que não tem corpus) e o que está bloqueado (corpus real de documentos, ver
[[../../context/roadmap.md]]) — sem descrever a capacidade de RAG completa como se já funcionasse.
Ver também a skill [[../agents/SKILL.md]] para os fundamentos de RAG aplicados a este módulo
quando ele for de fato construído.
