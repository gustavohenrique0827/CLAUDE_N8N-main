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
conferir('sem pergunta lead novo fica em Novo Lead', validar([C('oi')], { etapas: SPY, idx: -1, calculada: 'abc-2' }).para, 'Novo Lead');
// ---- MELHORIA 3: so sai de Novo Lead se perguntou de produto, preco ou servico
for (const m of ['oi, bom dia', 'obrigada', 'tudo bem?', 'ainda nao', 'nao quero comprar nada', 'te ligo depois', 'tem que ver isso'])
  conferir('segura em novo lead: ' + m, validar([C(m)], { etapas: SPY, idx: 0, ia: 'Diagnostico' }).para, '');
for (const m of ['quanto custa?', 'qual o valor?', 'Tem cimento', 'voces tem tenis 39?', 'As chuteiras estao na promocao?', 'Gostaria de agendar um penteado', 'quero fazer maquiagem', 'me traz umas 10 buchas', 'cotando cabo', 'como funciona o sistema?', 'tenho interesse', 'queria saber sobre os planos'])
  conferir('libera de novo lead: ' + m, validar([C(m)], { etapas: SPY, idx: 0, ia: 'Diagnostico' }).para, 'Diagnostico');
conferir('sem resposta vai para Nao Respondeu', validar([L('oi, tudo bem?')], { etapas: SPY, idx: 0, ia: 'Não Respondeu' }).para, 'Não Respondeu');
conferir('sem resposta vai para Repescagem', validar([L('oi, tudo bem?')], { etapas: CASA, idx: 0, ia: 'Repescagem' }).para, 'Repescagem');
conferir('depois de Novo Lead a regra nao interfere', validar([C('ok')], { etapas: SPY, idx: 2, ia: 'Reunião / Apresentação' }).para, 'Reunião / Apresentação');
conferir('preco do vendedor continua valendo', validar([C('oi'), L('fica R$ 90,00')], { etapas: SPY, idx: 0 }).para, 'Proposta');
// ---- MELHORIA 1: desqualificado so volta se perguntar preco ou quiser comprar
for (const m of ['oi, bom dia', 'Muito obrigado', 'tudo bem?', 'quais marcas?', 'nao quero comprar', 'voces tem vaga de emprego?', '[Imagem] cartaz com o preco: quanto custa?'])
  for (const [etapas, idx] of [[CASA, 5], [SPY, 10], [KWORK, 6]])
    conferir('desqualificado fica: ' + m, validar([C(m)], { etapas, idx, ia: etapas[0] }).para, '');
for (const m of ['quanto custa?', 'qual o valor?', 'e o valor normal ?', 'faz o orcamento ai pra mim', 'vamos avancar', 'quero comprar dois', 'qual a chave?', 'estou precisando de 10 emendas', 'pode mandar entregar ai'])
  conferir('desqualificado volta: ' + m, validar([C(m)], { etapas: SPY, idx: 10 }).para !== '', true);
conferir('desqualificado: pergunta antiga nao conta', validar([C('quanto custa?', 5), C('obrigado')], { etapas: SPY, idx: 10 }).para, '');
conferir('desqualificado: nao comercial fica', validar([C('quanto custa?')], { etapas: SPY, idx: 10, comercial: false }).para, '');
conferir('desqualificado: marca para nao mexer no status', validar([C('obrigado')], { etapas: SPY, idx: 10 }).desqualificado_mantido, true);
conferir('desqualificado com comprovante vira ganho', validar([C(provas[0])], { etapas: SPY, idx: 10 }).para, 'Ganho');

// ---- protecao contra perda continua
let r = validar([C('nao quero')], { idx: 1, ia: 'Perdido' });
conferir('IA nao move para perdido', r.para, ''); conferir('vira sugestao', r.perda_sugerida, 'Perdido');
r = validar([C('spam')], { idx: -1, ia: 'Desqualificado' });
conferir('lead novo nao nasce desqualificado', r.para, 'Novo Lead');

// ---- ESTORNO / ENGANO avisado pela loja ou pelo cliente anula o comprovante
const rec = (d = 0) => C(provas[0], d);
for (const aviso of ['vou pedir o estorno, me passa seu Pix', 'Feito o estorno!!', '[Áudio] ja devolvi o dinheiro... vou fazer o reembolso', 'fizemos o reembolso']) {
  conferir('loja avisa estorno: ' + aviso, validar([rec(), L(aviso)], { idx: 1 }).para === 'Ganho', false);
  conferir('loja avisa estorno, IA pede ganho: ' + aviso, validar([rec(), L(aviso)], { idx: 1, ia: 'Ganho' }).para === 'Ganho', false);
}
conferir('cliente passou errado', validar([rec(), C('passei o pix errado pra voces')], { idx: 1, ia: 'Ganho' }).para === 'Ganho', false);
conferir('pix por engano', validar([rec(), C('fiz um pix por engano')], { idx: 1 }).para === 'Ganho', false);
conferir('pagou de novo depois do estorno', validar([rec(), L('Feito o estorno!!'), C(provas[1])], { idx: 1 }).para, 'Ganho');
conferir('estorno antes do comprovante nao anula', validar([L('fiz o estorno do pedido antigo', 1), rec()], { idx: 1 }).para, 'Ganho');
conferir('negacao nao anula', validar([rec(), L('não fazemos estorno, só troca')], { idx: 1 }).para, 'Ganho');
conferir('estorno nao desfaz ganho', validar([rec(), L('Feito o estorno!!')], { idx: 3 }).para, '');
console.log(arq, '=>', ok, 'ok,', falhas, 'falhas');
process.exit(falhas ? 1 : 0);
