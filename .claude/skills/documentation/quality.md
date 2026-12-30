# Critérios de qualidade mensuráveis — Documentation

Sinais objetivos que separam "documentado" de "documentado bem" neste projeto. Ver [[SKILL.md]]
para os critérios qualitativos e [[checklist.md]] para o processo que produz esses sinais.

## Veracidade e atualidade

- **Idade do drift**: tempo entre uma mudança de estado real (código, workflow, decisão) e a
  atualização do documento correspondente. Meta: zero — atualizado no mesmo lote, nunca depois.
- **Taxa de itens de roadmap corretamente rotulados**: 100% dos módulos em
  `context/roadmap.md` refletem o status real (planejado/bloqueado/em construção/concluído) no
  momento da leitura. Qualquer item desatualizado é falha de qualidade imediata.
- **Zero afirmação aspiracional no tom de "real"**: nenhuma frase descreve capacidade não
  construída sem rótulo explícito de "planejado"/"stub"/"bloqueado".

## Não-duplicação

- **Fontes autoritativas únicas**: toda informação factual sobre o projeto existe em exatamente
  um arquivo autoritativo; qualquer outro lugar que a mencione usa `[[nome]]`, não texto copiado.
- **Teste de mudança única**: uma alteração real de arquitetura ou decisão deve exigir editar
  exatamente um arquivo de `context/` (mais, no máximo, adicionar uma referência nova em outro
  lugar) — se exigir editar dois ou mais arquivos com o mesmo conteúdo, há duplicação.

## Qualidade de comentário de código

- **Taxa de comentários que sobrevivem ao teste de remoção**: 100% dos comentários mantidos
  explicam algo que o código não diz sozinho. Comentário que só parafraseia reprova
  automaticamente.
- **Cobertura de decisão não óbvia**: todo `if`/guard/exceção de lógica que existe por uma razão
  não óbvia (edge case, restrição externa) tem comentário explicando o porquê — ausência aqui é
  dívida de conhecimento, não economia de texto.

## Estrutura da biblioteca (quando a tarefa é criar/editar skill)

- **Anatomia completa**: toda skill tem exatamente 8 arquivos, cada um com seu papel fixo — menos
  ou mais que 8 é falha estrutural.
- **Zero duplicação interna**: nenhum conteúdo se repete entre os 8 arquivos da mesma skill —
  cada um cobre exclusivamente seu papel (identidade/processo em `SKILL.md`, casos em
  `examples.md`, etc.).
- **Links resolvíveis**: toda referência `[[nome]]` aponta para um arquivo que de fato existe na
  biblioteca — zero link quebrado.

## Segurança

- **Zero segredo exposto**: nenhuma API key, token, credencial ou valor sensível aparece em
  qualquer documento, exemplo ou comentário, incluindo exemplos hipotéticos.

## Terminologia

- **Consistência de domínio**: 100% das menções a conceitos fixos do projeto (JARVIS, G-TECH AI
  OS, Axis, WAHA, Diretoria Executiva, Gerências) usam exatamente o termo fixado em
  [[../../context/architecture.md]] — zero sinônimo inventado.

## Sinais de excelência (qualitativos, mas verificáveis)

- Uma pessoa nova (ou o Claude, em sessão futura sem memória desta conversa) consegue entender o
  estado real e o porquê de uma decisão lendo só `context/` e a skill relevante, sem precisar
  perguntar ao usuário.
- Nenhuma pergunta de esclarecimento do tipo "isso já foi construído ou é só o plano?" é
  necessária — o documento já responde.

## Sinais de que algo deu errado (red flags)

- Um documento descreve uma capacidade que, ao ser testada na prática (workflow real, código
  real), não existe.
- Duas fontes da biblioteca descrevem o mesmo fato de forma diferente ou contraditória.
- Um comentário de código não faz sentido sem reler o código ao lado — sinal de que só parafraseia.
- Uma skill nova tem menos ou mais que 8 arquivos, ou dois deles competem pelo mesmo conteúdo.
