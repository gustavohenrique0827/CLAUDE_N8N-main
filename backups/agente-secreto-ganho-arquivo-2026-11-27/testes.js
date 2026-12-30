// Roda o codigo real de "Validar Transicao Etapa" com um $ simulado. Nao toca em n8n nem no banco.
const fs = require('fs');
const arq = process.argv[2] || 'validar_novo.js';
const codigo = fs.readFileSync(__dirname + '/' + arq, 'utf8');
function validar(msgs, { funil = 'abc', etapas = CASA, idx = 0, comercial = true, ia = null, calculada = '', espiao = false } = {}) {
  const wrap = itens => ({ first: () => itens[0], all: () => itens, item: itens[0] });
  const nos = {
    'Montar Contexto Classificador Etapa': { etapas_funil: etapas, funil_id_escolhido: funil, idx_atual: idx, etapa_atual_nome: idx < 0 ? '(lead novo, sem etapa ainda)' : etapas[idx], stageId_calculado: calculada, output: { conversa_comercial: comercial } },
    'Checar Tag Espiao': [espiao ? { tag_id: 1 } : {}], 'Buscar Mensagens Recentes': msgs,
    'Derivar Nome Vendedor': { vendedor_nome_sessao: 'Maria Souza' }, 'Buscar Colaborador da Sessao': {}, 'Contexto da Empresa': { empresa_nome: 'Loja Teste' },
  };
  const $ = n => { if (!(n in nos)) throw new Error('no ausente: ' + n); const v = nos[n]; return wrap((Array.isArray(v) ? v : [v]).map(json => ({ json }))); };
  const $input = wrap([{ json: { output: ia ? { mudou: true, nova_etapa: ia } : { mudou: false } } }]);
  const r = new Function('$', '$input', codigo)($, $input)[0].json;
  const i = r.stageId_aprovado ? Number(r.stageId_aprovado.slice(funil.length + 1)) : -1;
  return { ...r, para: i < 0 ? '' : etapas[i] };
}
const CASA = ['Novo Lead', 'Orçamento', 'Repescagem', 'Ganho', 'Perdido', 'Desqualificado'];
const SPY = ['Novo Lead', 'Não Respondeu', 'Diagnostico', 'Reunião / Apresentação', 'Proposta', 'Follow-Up', 'Negociação', 'Contrato', 'Ganho', 'Perdido', 'Desqualificado'];
const MAXD = ['Em aberto', 'Negociação', 'Ganho', 'Perdido', 'Desqualificado'];
const KBASE = ['Lista total de leads', 'PALMAS', 'Venda ganha', 'Venda perdida', 'Desqualificado'];
const KWORK = ['Entrada de lead', 'Qualificação', 'Oferta feita', 'Fechamento', 'Venda ganha', 'Venda perdida', 'Desqualificado'];
const KCOM = ['Contato inicial', 'Qualificação', 'Em andamento', 'Envio de prosposta', 'Fechamento', 'Venda ganha', 'Venda perdida', 'Desqualificado'];
const ANAOM = ['Novo Lead', 'Não Responde', 'Qualificação', 'Diagnostico', 'Apresentação/Preço', 'FollowUp', 'Negociação', 'Ganho', 'Perdido', 'Desqualificado'];
let seq = 0;
const msg = (sender, text, dias = 0) => ({ sender, text, created_at: new Date(Date.now() - dias * 86400000 - 3600e3 + (seq++) * 1000).toISOString() });
const C = (t, d) => msg('contact', t, d), L = (t, d) => msg('human', t, d);
let ok = 0, falhas = 0;
const conferir = (nome, obtido, esperado) => { if (obtido === esperado) ok++; else { falhas++; console.log('FALHOU:', nome, '| obtido:', JSON.stringify(obtido), '| esperado:', JSON.stringify(esperado)); } };

// ---- GANHO: so com foto ou arquivo do cliente
const provas = [
  '[Documento] Comprovante de pagamento - valor R$ 320,00 (documento PDF). PicPay',
  '[Imagem] Comprovante de pagamento - valor R$ 90,00',
  '[Comprovante: R$ 90,00; pagador Joao Lima]',
  '[Documento] recebedor\npagador\ncomprovante bb\nR$ 130,00\n27/11/2026 às 15:27:39',
  '[Documento] Comprovante de pagamento pix\nValor: R$ 53,00\nRealizado em: 08/11/2026',
  '[Documento] Comprovante de transferência Pix\nValor: R$ 548,68',
  '[Documento] comprovante de transação bancária\npix\nValor:\nR$ 4.000,00',
  '[Documento] comprovante de pix\nPix enviado\nValor R$ 2244,00',
  '[Imagem] A imagem mostra um comprovante de Pix no valor de R$ 50,00.',
];
for (const t of provas) {
  conferir('ganho com arquivo: ' + t.slice(0, 40), validar([C(t)], { idx: 1 }).para, 'Ganho');
  conferir('IA pede ganho com arquivo: ' + t.slice(0, 40), validar([C(t)], { idx: 1, ia: 'Ganho' }).para, 'Ganho');
}
const semProva = [
  [C('paguei, fiz o pix agora')], [C('pode fechar, quero contratar')], [C('ok'), L('Recebi seu pix, obrigado')], [C('ok'), L('Pagamento confirmado!')],
  [C('ok'), L('[Áudio] recebi o pix aqui')], [C('ok'), L('[Documento] Comprovante de pagamento - valor R$ 90,00')], [C('ok'), L('[Imagem] pagamento aprovado R$ 90,00')],
  [C('[Imagem recebida - não foi possível analisar]'), L('recebi o pix')], [C('[Imagem] A imagem mostra uma camisa azul.'), L('recebi o pix')],
  [C('[Áudio] fiz o pix de R$ 90, comprovante de pagamento depois')], [C('vou mandar o comprovante de pagamento de R$ 90,00')],
  [C('[Documento] Documento auxiliar de venda - orçamento\nnão comprova pagamento\nR$ 90,00 comprovante de pagamento')],
  [C('[Documento] Comprovante de agendamento de Pix\nValor R$ 90,00')], [C('[Documento] Comprovante de pagamento - valor R$ 90,00. Pix agendado')],
  [C('[Documento] Parecer jurídico: valor R$ 90,00')], [C('[Documento] Comprovante de pagamento - valor R$ 90,00; pagador Maria Souza)')],
  [C('[Comprovante: R$ 90,00; pagador Maria Souza]')],
];
for (const m of semProva) {
  const nome = m.map(x => x.text.slice(0, 45)).join(' + ');
  conferir('sem arquivo nao ganha: ' + nome, validar(m, { idx: 1 }).para === 'Ganho', false);
  conferir('IA pede ganho sem arquivo: ' + nome, validar(m, { idx: 1, ia: 'Ganho' }).para === 'Ganho', false);
}
const prova = () => C(provas[0]);
conferir('arquivo de 5 dias nao move sozinho', validar([C(provas[0], 5)], { idx: 1 }).para === 'Ganho', false);
conferir('arquivo de 5 dias libera ganho da IA', validar([C(provas[0], 5)], { idx: 1, ia: 'Ganho' }).para, 'Ganho');
conferir('estorno impede', validar([prova(), C('quero o estorno do pix')], { idx: 1 }).para === 'Ganho', false);
conferir('nao comercial nao ganha', validar([prova()], { idx: 1, comercial: false, ia: 'Ganho' }).para === 'Ganho', false);
conferir('espiao nao mexe', validar([prova()], { idx: 1, espiao: true }).para, '');
conferir('lead novo com arquivo', validar([prova()], { idx: -1 }).para, 'Ganho');
conferir('lead em perdido com arquivo volta para ganho', validar([prova()], { idx: 4 }).para, 'Ganho');
conferir('ganho nao se mexe', validar([C('oi'), L('R$ 10,00')], { idx: 3 }).para, '');
conferir('pagador cru nao e confundido', validar([C('[Documento] recebedor\npagador\ncomprovante bb\nR$ 130,00\nrecebedor Loja Teste')], { idx: 1 }).para, 'Ganho');

// ---- PRECO: Orcamento ou etapa equivalente
const preco = () => [C('quanto fica?'), L('Fica R$ 150,00')];
const casos = [
  ['Casa SP do novo lead', CASA, 0, 'Orçamento'], ['Casa SP lead novo', CASA, -1, 'Orçamento'], ['Casa SP ja em orcamento', CASA, 1, ''], ['Casa SP em repescagem', CASA, 2, ''],
  ['SPY do novo lead', SPY, 0, 'Proposta'], ['SPY de diagnostico', SPY, 2, 'Proposta'], ['SPY de reuniao', SPY, 3, 'Proposta'], ['SPY em negociacao', SPY, 6, ''],
  ['Max Data usa negociacao', MAXD, 0, 'Negociação'], ['Kommo base sem etapa', KBASE, 0, ''], ['Kommo workshops', KWORK, 0, 'Oferta feita'], ['Kommo workshops qualificacao', KWORK, 1, 'Oferta feita'],
  ['Kommo comercial', KCOM, 2, 'Envio de prosposta'], ['Anaom', ANAOM, 2, 'Apresentação/Preço'],
  ['perdido que voltou a falar reativa como antes', CASA, 4, 'Novo Lead'], ['desqualificado que voltou reativa como antes', CASA, 5, 'Novo Lead'], ['venda perdida kommo reativa como antes', KWORK, 5, 'Entrada de lead'],
];
for (const [nome, etapas, idx, esperado] of casos) conferir('preco: ' + nome, validar(preco(), { etapas, idx, funil: etapas === MAXD ? 'maxdata-x' : etapas === KWORK ? 'kommo-1' : 'abc' }).para, esperado);
conferir('preco: nao comercial', validar(preco(), { comercial: false }).para, '');
conferir('preco: sem resposta do cliente', validar([L('Fica R$ 150,00')]).para, '');
conferir('preco: pergunta de chave', validar([C('oi'), L('qual sua chave pix?')]).para, '');
conferir('preco: chave nossa', validar([C('oi'), L('segue a chave pix 123456789')]).para, 'Orçamento');
conferir('preco: IA mais adiante vence', validar(preco(), { etapas: SPY, idx: 2, ia: 'Negociação' }).para, 'Negociação');
conferir('preco: lead novo com etapa calculada anterior', validar(preco(), { etapas: SPY, idx: -1, calculada: 'abc-2' }).para, 'Proposta');
conferir('sem preco lead novo segue calculada', validar([C('oi')], { etapas: SPY, idx: -1, calculada: 'abc-2' }).para, 'Diagnostico');

// ---- protecao contra perda continua
let r = validar([C('nao quero')], { idx: 1, ia: 'Perdido' });
conferir('IA nao move para perdido', r.para, ''); conferir('vira sugestao', r.perda_sugerida, 'Perdido');
r = validar([C('spam')], { idx: -1, ia: 'Desqualificado' });
conferir('lead novo nao nasce desqualificado', r.para, 'Novo Lead');

console.log(arq, '=>', ok, 'ok,', falhas, 'falhas');
process.exit(falhas ? 1 : 0);
