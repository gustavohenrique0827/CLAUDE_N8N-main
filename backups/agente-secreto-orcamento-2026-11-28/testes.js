// Roda o codigo real e inteiro de "Validar Transicao Etapa": Orcamento so com preco enviado pelo vendedor (casos reais de 28/11).
const fs = require('fs');
const arq = process.argv[2] || 'validar_novo.js';
const codigo = fs.readFileSync(__dirname + '/' + arq, 'utf8');
const CASA = ['Novo Lead', 'Orçamento', 'Repescagem', 'Ganho', 'Perdido', 'Desqualificado'];
const SPY = ['Novo Lead', 'Não Respondeu', 'Diagnostico', 'Reunião / Apresentação', 'Proposta', 'Follow-Up', 'Negociação', 'Contrato', 'Ganho', 'Perdido', 'Desqualificado'];
const KWORK = ['Entrada de lead', 'Qualificação', 'Oferta feita', 'Fechamento', 'Venda ganha', 'Venda perdida', 'Desqualificado'];
const ANAOM = ['Novo Lead', 'Não Responde', 'Qualificação', 'Diagnostico', 'Apresentação/Preço', 'FollowUp', 'Negociação', 'Ganho', 'Perdido', 'Desqualificado'];
const AGORA = Date.now();
const em = min => new Date(AGORA - min * 60000).toISOString();
const C = (t, min = 5) => ({ sender: 'contact', text: t, created_at: em(min) });
const L = (t, min = 6) => ({ sender: 'human', text: t, created_at: em(min) });
function validar(msgs, { etapas = CASA, idx = 1, comercial = true, ia = null, espiao = false, alterado = 60, resumo = '', funil = 'abc' } = {}) {
  const wrap = itens => ({ first: () => itens[0], all: () => itens, item: itens[0] });
  const nos = {
    'Montar Contexto Classificador Etapa': { etapas_funil: etapas, funil_id_escolhido: funil, idx_atual: idx, etapa_atual_nome: idx < 0 ? '(lead novo, sem etapa ainda)' : etapas[idx], stageId_calculado: '', productIds_csv: '', output: { conversa_comercial: comercial, resumo_ia: '[Agente Secreto] resumo' } },
    'Checar Tag Espiao': [espiao ? { tag_id: 1 } : {}], 'Buscar Mensagens Recentes': msgs.slice().reverse(),
    'Buscar Lead Existente': idx < 0 ? {} : { id: 'L1', updated_at: em(alterado), iaSummary: resumo },
    'Derivar Nome Vendedor': { vendedor_nome_sessao: 'Maria Souza' }, 'Buscar Colaborador da Sessao': {}, 'Contexto da Empresa': { empresa_nome: 'Loja Teste' },
  };
  const $ = n => { if (!(n in nos)) throw new Error('no ausente: ' + n); const v = nos[n]; return wrap((Array.isArray(v) ? v : [v]).map(json => ({ json }))); };
  const $input = wrap([{ json: { output: ia ? { mudou: true, nova_etapa: ia } : { mudou: false } } }]);
  const r = new Function('$', '$input', codigo)($, $input)[0].json;
  const i = r.stageId_aprovado ? Number(r.stageId_aprovado.slice(funil.length + 1)) : -1;
  return { ...r, para: i < 0 ? '' : etapas[i], linha: r.repescagem_motivo_linha || '' };
}
let ok = 0, falhas = 0;
const conferir = (nome, obtido, esperado) => { if (obtido === esperado) ok++; else { falhas++; console.log('FALHOU:', nome, '| obtido:', JSON.stringify(obtido), '| esperado:', JSON.stringify(esperado)); } };

const iaOrc = (msgs, o = {}) => validar(msgs, { idx: 0, ia: 'Orçamento', ...o });
// sem preco (casos reais): a conversa sozinha nao move
const semPreco = {
  'cliente pergunta valor': [C('Olá! Posso ter mais informações sobre isso?', 20), C('Preciso de uma mala grande', 10), C('Qual o valor?', 5)],
  'manguito': [C('Gostaria de saber se na loja tem Manguito e qual valor?', 20), L('Sou o Alison', 10), L('Pra vôlei ou só', 9), C('Para sol')],
  'tamanho': [C('você tem shortinhos de corrida?', 20), L('[Áudio] Bom dia, qual seria o tamanho?', 10), C('Tamanho M')],
  'camisa sem preco': [C('vcs vendem esse modelo de camisa', 20), L('Tem a camisa oficial do Corinthians', 10), C('Tem foto')],
  'bomba': [C('Tem bomba de poço artesiano', 20), L('[Áudio] Tenho sim. Qual é o tamanho da bomba que você está precisando?', 10), C('a menor')],
  'indicacao': [C('bom dia', 20), L('Tudo bom ?', 10), C('[Áudio] vou passar teu número pra cliente')],
  'modelos': [C('Quais os modelos de camisa do palmeiras?', 20), L('[Áudio] vou te enviar a foto das opções', 10), L('[Imagem] A imagem mostra uma camisa de futebol verde, pendurada em um cabide', 9)],
  'cobre 100%': [C('São 100% cobre ?', 20), L('[Áudio] A gente só trabalha com cabo 100% cobre, tá?', 10), C('São quantos metros um rolo?')],
  'desconto 20%': [C('Tenho interesse no tênis', 20), L('Tem desconto de 20% sim', 10), C('quero ver')],
  'botao': [C('O vermelho', 20), L('[Áudio] vermelho não vou ter, só o preto', 10), C('Qual o valor?')],
  'numero solto de tamanho': [C('tem no 42?', 20), L('42', 10)],
  'horario e medida': [C('abre que horas?', 20), L('[Áudio] hoje até as 14 horas, de segunda das 8 as 19', 10), L('o rolo tem 100 metros', 9), L('cabo 2,50 mm', 8), L('fica na quadra, temos 3', 7)],
  'cliente falou preco': [C('vi por R$ 100 em outro lugar', 20), L('vou ver', 10)],
};
for (const [n, m] of Object.entries(semPreco)) {
  const r = iaOrc(m);
  conferir('segura (' + n + ')', r.para === 'Orçamento', false);
  conferir('motivo vazio (' + n + ')', r.etapa_mudou === false && r.motivo_transicao === '', true);
  const novo = validar(m, { idx: -1, ia: 'Orçamento' });
  conferir('lead novo fica na primeira (' + n + ')', novo.para === 'Orçamento', false);
}
// com preco (falas reais do vendedor): continua indo
for (const p of ['499 por 399', '[Áudio] a feminina tá sendo de 480 por 384. 20% desconto hoje.', '459.90', '279.90', '369 com desconto', '599.90', 'já está com desconto, ela é 459.90', 'por 319', '7,90', '499.90 com 20% desconto', '399.90', 'fica 185', '369.00', '759.90', '279', '549.90', 'Fica R$ 200,00', 'são 150 reais', '[Áudio] fica cento e vinte', '[Áudio] sai por cinquenta reais', 'o valor é 85', '[Documento] Orçamento 123', '[Imagem] etiqueta com preço R$ 99', 'me passa que te mando o link de pagamento']) {
  conferir('vai para Orcamento: ' + p, iaOrc([C('qual o valor?', 20), L(p, 10), C('ok')]).para, 'Orçamento');
  conferir('lead novo vai: ' + p, validar([C('qual o valor?', 20), L(p, 10)], { idx: -1, ia: 'Orçamento' }).para, 'Orçamento');
}
// outros funis: etapa depois do orcamento tambem precisa de preco
conferir('negociacao sem preco', validar([C('quanto custa o plano?')], { etapas: SPY, idx: 0, ia: 'Negociação' }).para === 'Negociação', false);
conferir('proposta sem preco', validar([C('quanto custa?')], { etapas: SPY, idx: 2, ia: 'Proposta' }).para, '');
conferir('antes da proposta continua', validar([C('quanto custa?')], { etapas: SPY, idx: 0, ia: 'Diagnostico' }).para, 'Diagnostico');
conferir('importado sem preco', validar([C('qual o valor?')], { etapas: KWORK, idx: 0, ia: 'Fechamento' }).para === 'Fechamento', false);
conferir('importado qualificacao', validar([C('qual o valor?')], { etapas: KWORK, idx: 0, ia: 'Qualificação' }).para, 'Qualificação');
conferir('ja depois do orcamento pode avancar', validar([C('quanto fica parcelado?')], { etapas: SPY, idx: 4, ia: 'Negociação' }).para, 'Negociação');
console.log(ok, 'ok,', falhas, 'falhas'); process.exit(falhas ? 1 : 0);
