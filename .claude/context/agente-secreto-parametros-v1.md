# Agente Secreto — parâmetros da IA (versão 1, rascunho)

Montado em 29/12/2026 só com o que já existe no SPY e nos agentes. **Nada disto está aplicado em agente nenhum.**
Serve para o usuário revisar, completar com os parâmetros dele e só depois virar regra curta no comando da IA.

Origem: `src/lib/valorDoLead.ts`, `funilStages.ts`, `modelosDeFunil.ts`, `statusPelaEtapa.ts`, `porteDoLead.ts`
(SPY) e os nós "Preparar Chamada IA", "Preparar Chamada Classif" e "IA - Extrair Dados Lead" do agente.

## 1. Etapas e funis
- Etapas de sistema, em todo funil comercial: **Ganho**, **Perdido**, **Desqualificado** (sempre no fim).
- Modelo "Vendas consultivas": Novo Lead, Qualificação, Diagnóstico, Reunião / Apresentação, Proposta, Follow-Up, Negociação, Contrato.
- Modelo "Vendas rápidas": Novo Lead, Orçamento, Repescagem.
- Funil SDR (Aurora): Triagem SDR, Contato Efetuado, Qualificação SDR, Reunião Agendada, Promovido Closer.
- Cada cliente pode ter etapas próprias (até 15 do dia a dia). A IA recebe a lista real do funil e deve copiar o nome exato.
- Status do lead segue a etapa: Ganho = Fechado, Perdido = Perdido, Desqualificado = Desqualificado. Só corrige lead ainda aberto.

### Como a IA classifica a etapa (já em uso)
1. Entender o nome da etapa: Novo/Entrada = acabou de chegar; Qualificação/Diagnóstico = coletando necessidade; Reunião = marcada ou feita; Proposta = valores já enviados; Negociação = preço/condições/objeções; Follow-Up = pediu para voltar depois ou sumiu; Contrato = enviado ou em assinatura.
2. Escolher a etapa mais avançada que a conversa **já comprova**; o que foi só combinado para depois não conta.
3. Mudar só com prova literal (trecho da conversa em "evidencia").
4. Ganho só com prova de pagamento/fechamento. Comprovante ou recibo enviado **por nós** é pagamento nosso, nunca venda. Conversa pessoal nunca é venda. "Valeu" sozinho não prova nada.
5. Perda ou desqualificação só quando o cliente recusa com clareza. **A IA só sugere perda; não move sozinha.**
6. Lead em etapa de perda que voltou a conversar vai para a etapa ativa que a conversa indica.

## 2. Intenção do cliente (7 níveis, já em uso)
| Nível | Quando |
|---|---|
| nenhuma | cliente não respondeu, só cumprimentou ou não pediu nada |
| interesse | elogiou, pediu informação, perguntou detalhes |
| quer_reuniao | pediu ou aceitou ligação/vídeo/reunião em horário combinado |
| quer_proposta | perguntou valor, preço, proposta, condições ou parcelas |
| quer_comprar | combinou pagamento, parcelas, entrada, Pix, comprovante ou inscrição confirmada |
| pediu_humano | pediu para falar com uma pessoa |
| sem_interesse | recusou de forma explícita |

Uso real hoje (leads com intenção gravada): interesse 1.634, quer_proposta 578, quer_comprar 470, sem_interesse 209, quer_reuniao 109, nenhuma 16, pediu_humano 7.
Problema visto: há gravações fora do padrão ("Quer Reunião", "Quer_reuniao", "Interesse"). A IA deve devolver sempre minúsculo e só um dos 7.

## 3. Conversa comercial
- `conversa_comercial = true` só com conteúdo concreto de negócio: produto, evento, serviço, preço/valor, proposta, pagamento, parceria ou reunião.
- Só cumprimento = false. Papo pessoal, família e amigos = false.
- Áudio sem transcrição ("transcrição indisponível") não tem conteúdo: ignorar, não deduzir nada.

## 4. Valores (onde o erro do Rodrigo nasceu)
Ordem de prioridade que o SPY usa para mostrar o valor de um lead:
1. Negócio ganho com valor lançado = o que o cliente pagou.
2. Sem proposta e com produtos de interesse marcados = soma dos preços deles.
3. Valor do próprio lead (maior que zero).
4. Valor da proposta mais recente.
5. Soma do catálogo, só como estimativa e só para lead em aberto.
6. Nenhum = 0. Ganho ou perdido sem valor fica 0 (pode ser cortesia).

Regra do agente hoje: o valor lido num **comprovante de pagamento** sempre vence qualquer valor citado na conversa.

**Falha encontrada.** O agente aceita como valor qualquer "número + mil", "número + k" ou "número + reais" que apareça na conversa, sem exigir que seja preço. "Mais de 20 mil empresários atendidos" bate nesse teste e vira R$ 20.000,00 (foi o que aconteceu com o Rodrigo, conferido no código; a transcrição do áudio dele não foi aberta).

**Regras novas (V1 e V2 aplicadas em 29/12 nos 14 agentes; V3, V5, V6 no comando da IA e V7 no sub-fluxo Atualizar Lead, também em 29/12; V4 já era garantido pelo código):**
- V1. Só vale como valor quando o número vem colado a "R$", "reais" ou "mil/k", **e** a frase fala de preço, investimento, parcela, entrada, mensalidade, desconto, orçamento ou proposta.
- V2. Número seguido de pessoas, empresas, clientes, alunos, seguidores, anos, vagas ou resultados ("20 mil empresários", "10 anos", "500 alunos") nunca é valor.
- V3. Número dito pelo **vendedor** sobre o próprio histórico ou resultados é marketing, não valor. Valor vale quando é o preço da oferta ou o cliente confirma.
- V4. Nada de conversa sobre preço, nada de valor: lead que nunca falou de valor fica em 0.
- V5. Parcelas: valor total = entrada + parcelas citadas; se só a parcela aparecer, guardar a parcela e não multiplicar sem o número de meses.
- V6. Dúvida entre dois valores: não preencher e deixar anotado "valor a confirmar".
- V7. A IA nunca altera valor de lead **ganho** que já tem valor lançado.
- V8 (aplicada em 29/12). Lead **em aberto** que já tem valor positivo não é trocado pelo agente; só o valor lido num comprovante de pagamento troca.

## 5. Dados do lead (campos e como validar)
Colunas: empresa, e-mail, CNPJ, cidade, estado, título (iniciativa). Campos extras: cargo, setor, colaboradores, nome do decisor.
- Só o que está escrito na conversa; nunca inventar. Vazio é melhor que palpite.
- CNPJ e e-mail só se o **cliente** escreveu.
- Porte pelo nº de colaboradores: "Menos de 5" ou "5 ou mais" (5 exato = "5 ou mais").
- Título da oportunidade (iniciativa): o que o cliente quer fazer ou contratar, até 8 palavras.
- Nome: vale o do perfil do WhatsApp; áudio erra a letra final (Patricio/Patrícia). Nunca usar o nome do vendedor como nome do lead.
- Objeção: palavras do cliente; quebra de objeção: palavras do vendedor ao contornar.
- Urgência: Baixa, Média ou Alta.
- Já ligado em 17/12: colaboradores e iniciativa nos 14 agentes. Na checagem de hoje cargo, setor e colaboradores seguem em zero porque o modelo pequeno não devolve esses campos.

## 6. Duplicados
Mesmo telefone em formatos diferentes ("(63) 81565-370" e "+55638156-5370") deve ser o mesmo lead. Comparar só os dígitos, sem DDI, e olhar os últimos 8 a 9 dígitos. O caso do Dr. Jardel já foi unificado em 23/12 (lead antigo apagado do sistema, histórico movido).

## 7. Falta você me dizer (para chegar nos "mais de 300")
- Lista de etapas e classificações próprias que você usa, por cliente ou por tipo de negócio.
- Faixas de valor por tipo de produto, para a IA desconfiar de valor fora da faixa.
- Frases-exemplo de cada intenção, como o cliente costuma falar de verdade.
- Casos que a IA já errou e o que seria o certo (como o do Rodrigo).
