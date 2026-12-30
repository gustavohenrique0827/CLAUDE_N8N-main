# Checklist — UX

Use ao desenhar ou revisar qualquer tela, fluxo de interação ou copy do `jarvis-os/`, ou ao
desenhar a experiência conversacional de um agente (JARVIS CORE ou especialista). Complementa
[[../skills/ux-research/SKILL]] e [[../skills/ui-design/SKILL]]; a regra visual definitiva vive em
`context/design-system.md`.

## Antes de desenhar

- [ ] Entendi que o único usuário real é Gustavo (CEO) — nenhuma decisão de UX assume multi-usuário, onboarding de terceiros ou personas hipotéticas
- [ ] Chequei `context/design-system.md` antes de propor um padrão visual novo
- [ ] Identifiquei se a mudança é de fluxo (interação) ou de camada visual (estilo) — os critérios de revisão diferem
- [ ] Não copiei um padrão de dashboard SaaS genérico sem adaptar à identidade "painel de comando de IA"

## Honestidade de dado — `DataState<T>`

- [ ] Todo elemento que exibe dado externo (N8N, Axis, WAHA) implementa os 4 estados: `live`, `stale`, `error`, `unavailable`
- [ ] Estado `unavailable` é explícito ("Não conectado"), nunca um zero ou espaço vazio silencioso
- [ ] Estado `error` tem tratamento visual visível, nunca escondido atrás de um placeholder que pareça dado real
- [ ] Estado `stale` mostra timestamp da última busca bem-sucedida, não finge ser dado atual
- [ ] Nenhum mock ou dado de exemplo aparece na interface fora de ambiente de desenvolvimento claramente identificado

## Modo dual (empresarial / pessoal)

- [ ] A tela deixa claro em qual modo o JARVIS está operando (empresarial vs pessoal) antes de o usuário precisar perguntar
- [ ] Tom de copy no modo empresarial é consistente com a persona "Senhor Gustavo" descrita em `context/architecture.md`
- [ ] Transição entre modos não perde contexto de conversa sem aviso

## Voz e acessibilidade de interação

- [ ] Push-to-talk manual está sempre visível e funcional, independente do estado da wake-word
- [ ] Nenhum controle depende exclusivamente de voz sem equivalente de texto/clique
- [ ] Degradação em Firefox/Safari (sem STT ou STT inconsistente) foi testada e cai graciosamente para chat por texto
- [ ] Estado de "ouvindo"/"processando"/"falando" do agente é visualmente distinto e não ambíguo
- [ ] Contraste de texto sobre o fundo translúcido/escuro atende legibilidade mínima (não só estética)
- [ ] Elementos interativos têm alvo de toque adequado em telas menores

## Esfera 3D e feedback em tempo real

- [ ] A esfera holográfica reage de forma perceptível a volume de microfone, modo de conversa e "humor" do agente — não é só decorativa
- [ ] Efeitos de pós-processamento (glow/bloom) não comprometem legibilidade do texto sobreposto
- [ ] Fallback visual existe se o WebGL/R3F falhar (não é ecrã em branco)

## Painel / dashboard operacional

- [ ] Métricas exibidas correspondem a dado real disponível hoje (`finance_entries`, `dev_sprint_tasks`) — nenhuma métrica de módulo ainda não construído aparece como se existisse
- [ ] Hierarquia visual reflete prioridade real da informação para uma decisão de CEO, não densidade de dado por densidade
- [ ] Nenhum gráfico é renderizado vazio silenciosamente quando a fonte está `unavailable`

## Copy e tom

- [ ] Mensagens de erro explicam o que aconteceu e o que fazer, não um genérico "algo deu errado"
- [ ] Nenhuma mensagem promete uma ação (envio, execução) que não foi de fato confirmada com o usuário quando o fluxo é irreversível
- [ ] Terminologia do projeto (JARVIS, G-TECH AI OS, Diretoria Executiva, Gerências) é usada de forma consistente com `context/architecture.md`

## Validação de usabilidade

- [ ] Fluxo testado manualmente do zero (sem assumir conhecimento prévio de onde clicar)
- [ ] Tempo de resposta percebido (loading state) está presente em qualquer chamada que possa demorar (chat, dashboard, agente)
- [ ] Nenhuma ação irreversível (mensageria, cobrança) é disparável por engano de UI (duplo clique, atalho acidental)

## Antes de finalizar

- [ ] Revisei este checklist item a item, não só na diagonal
- [ ] Testei em pelo menos dois navegadores (um com STT funcional, um sem) antes de considerar pronto
- [ ] Qualquer limitação conhecida e não resolvida foi comunicada ao usuário, não escondida
