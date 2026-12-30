# Quality — AI Engineer / Prompt Engineer

## Critérios mensuráveis

- **Taxa de alucinação/fabricação de dado** em respostas testadas contra um conjunto de
  perguntas com resposta conhecida — meta: zero fabricação de números/fatos que o agente não
  tem como saber (ver princípio de honestidade em `[[../../context/product.md]]`).
- **Consistência**: mesma pergunta, mesmo contexto, gera resposta semanticamente estável em
  reruns — variação alta indica prompt subespecificado.
- **Taxa de recusa indevida**: agente não deveria recusar pedido legítimo dentro do seu escopo
  declarado — medir falsos positivos de recusa.
- **Custo por interação** dentro do orçamento aceito (tokens de entrada+saída × preço do modelo)
  — decisão consciente, não acidente de prompt inchado.
- **Latência** compatível com o canal (chat síncrono tem tolerância menor que processamento em
  lote).

## Sinais de excelência

- O prompt sobrevive a uma auditoria de "o que acontece se o usuário pedir X fora do escopo" sem
  comportamento indefinido.
- A saída é sempre no formato esperado pelo consumidor (JSON válido, texto no tom certo) mesmo em
  casos de borda.
- Alguém que não escreveu o prompt consegue entender, pela leitura, o que o agente deveria e não
  deveria fazer.

## O que NÃO é excelência

- Prompt gigante tentando cobrir todo caso possível em vez de ser específico ao escopo real do
  agente.
- Confiar apenas no "bom senso" do modelo para limites que deveriam ser hardcoded (ex: filtro de
  tenant — ver `[[../../context/decisions.md]]`, decisão D4, que é regra de `[[../security/SKILL]]`
  aplicada aqui: limite de segurança nunca depende do modelo decidir respeitá-lo).
