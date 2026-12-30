// Roda o codigo real e inteiro de "Validar Transicao Etapa" com um $ simulado: entrada e volta da Repescagem.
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
const PRECO = () => L('Fica R$ 200,00', 30);

// ---- ENTRADA
const entram = {
  'vai pesquisar': ['vou pensar e te falo', 'Vou pesquisar mais um pouco', 'preciso pensar', 'vou dar uma olhada em outra loja... vou ver em outra loja', '[Áudio] Vou analisar aqui, tá', 'vou ver aqui e te falo'],
  'preço': ['tá caro', 'achei muito caro', 'nossa, ficou salgado', 'agora não consigo pagar', 'tô sem condição agora', 'fora do meu orçamento'],
  'adiou': ['me chama semana que vem', 'mês que vem eu compro', 'me liga dia 10', 'quando eu receber eu passo aí', 'vou deixar para o mês que vem'],
};
for (const [motivo, frases] of Object.entries(entram)) for (const f of frases) {
  const r = validar([PRECO(), C(f)]);
  conferir('entra (' + motivo + '): ' + f, r.para, 'Repescagem');
  conferir('motivo: ' + f, r.linha.startsWith('Motivo: ' + motivo), true);
}
const naoEntram = ['agora não posso', 'agora não dá pra eu ir, pode ser amanhã', 'qualquer coisa eu aviso', 'daqui a pouco eu volto e faço o teste, qualquer coisa eu te chamo', 'tá caro, faz um desconto?', 'achei caro, consegue parcelar?', 'não tá caro não', 'nem achei caro', 'amanhã eu passo aí', 'vou pensar mas pode separar', 'quero esse, depois te falo o endereço', 'ok obrigado', 'tem outra cor?', 'qual o endereço?', 'não quero mais, obrigado', 'vou querer', 'bom dia', 'chego aí mais tarde', 'depois eu pego a nota fiscal'];
for (const f of naoEntram) conferir('nao entra: ' + f, validar([PRECO(), C(f)]).para === 'Repescagem', false);
for (const f of ['acabou esse modelo', 'Esse tamanho não temos mais', 'está em falta no momento', 'sem estoque', 'não temos disponível', 'esse look já esgotou, não temos previsão', 'não vou ter no momento']) {
  const r = validar([C('tem a camisa G?', 20), L(f, 5)], { idx: 0 });
  conferir('sem estoque: ' + f, r.para, 'Repescagem'); conferir('motivo estoque: ' + f, r.linha.startsWith('Motivo: sem estoque') && r.linha.includes('Loja disse'), true);
}
for (const f of ['a da temporada passada esgotou, nas atuais a gente vai estar com 20% de desconto', 'essa laranja não vai ter, no momento não tenho, eu vou ter no 39', 'no masculino está esgotado, eu vou ter no GG', 'o azul é o que tava em falta, lembra?', 'esse acabou mas tenho outro modelo', 'acabou esse, posso te mandar outro', 'o pagamento não tem taxa'])
  conferir('nao e falta de estoque: ' + f, validar([C('tem a camisa?', 20), L(f, 5)], { idx: 0 }).para === 'Repescagem', false);
conferir('cliente respondeu depois da falta', validar([L('esse acabou', 20), C('manda o azul então', 5)], { idx: 0 }).para === 'Repescagem', false);
conferir('sem preco ainda nao entra', validar([C('vou pensar')], { idx: 0 }).para === 'Repescagem', false);
conferir('preco na conversa libera', validar([PRECO(), C('vou pensar')], { idx: 0 }).para, 'Repescagem');
conferir('frase antiga nao entra', validar([L('R$ 10', 5000), C('vou pensar', 4000)], { alterado: 3000 }).para === 'Repescagem', false);
conferir('frase anterior a mexida manual nao entra', validar([PRECO(), C('vou pensar', 200)], { alterado: 60 }).para === 'Repescagem', false);
conferir('cliente falou outra coisa depois', validar([PRECO(), C('vou pensar', 10), C('manda o pix', 5)]).para === 'Repescagem', false);
conferir('ok depois nao cancela', validar([PRECO(), C('vou pensar', 10), L('claro', 8), C('ok obrigado', 5)]).para, 'Repescagem');
conferir('nao comercial', validar([PRECO(), C('vou pensar')], { comercial: false }).para, '');
conferir('espiao', validar([PRECO(), C('vou pensar')], { espiao: true }).para, '');
conferir('ganho nao sai', validar([PRECO(), C('vou pensar')], { idx: 3 }).para, '');
conferir('perdido nao entra', validar([PRECO(), C('vou pensar')], { idx: 4 }).para === 'Repescagem', false);
conferir('lead novo sem etapa nao entra', validar([PRECO(), C('vou pensar')], { idx: -1 }).para === 'Repescagem', false);
conferir('comprovante vence', validar([PRECO(), C('[Documento] Comprovante de pagamento - valor R$ 200,00', 8), C('vou pensar no outro', 5)]).para, 'Ganho');
conferir('repescagem vence o preco', validar([C('quanto?', 20), L('R$ 200', 10), C('tá caro', 5)], { idx: 0 }).para, 'Repescagem');
conferir('SPY vai para Follow-Up', validar([PRECO(), C('me chama semana que vem')], { etapas: SPY, idx: 4 }).para, 'Follow-Up');
conferir('SPY de negociacao', validar([PRECO(), C('tá caro')], { etapas: SPY, idx: 6 }).para, 'Follow-Up');
conferir('Anaom vai para FollowUp', validar([PRECO(), C('vou pensar')], { etapas: ANAOM, idx: 4 }).para, 'FollowUp');
conferir('funil sem repescagem nao muda', validar([PRECO(), C('vou pensar')], { etapas: KWORK, idx: 2, funil: 'kommo-1' }).para, '');
conferir('IA sem frase nao manda', validar([PRECO(), C('qual o endereço?')], { ia: 'Repescagem' }).para, '');
conferir('IA com quem nunca respondeu continua podendo', validar([PRECO()], { etapas: CASA, idx: 1, ia: 'Repescagem' }).para, 'Repescagem');
const linha = validar([PRECO(), C('tá caro, só tenho 180')]).linha;
conferir('linha completa', linha, 'Motivo: preço · Esperava: R$ 180 · Cliente disse: "tá caro, só tenho 180"');
conferir('linha com retorno', validar([PRECO(), C('me chama semana que vem')]).linha, 'Motivo: adiou · Retorno: semana que vem · Cliente disse: "me chama semana que vem"');
conferir('linha vai para o resumo', validar([PRECO(), C('vou pensar')]).output.resumo_ia, '[Agente Secreto] resumo\nMotivo: vai pesquisar · Cliente disse: "vou pensar"');

// ---- VOLTA
const R = { idx: 2, alterado: 60, resumo: '[Agente Secreto] x\nMotivo: preço · Cliente disse: "tá caro"' };
for (const f of ['oi, ainda tem?', 'consegui o dinheiro', 'pode mandar o pix', '[Áudio] quero ver de novo aquele modelo', '[Imagem] A imagem mostra um tênis.', 'faz um desconto?']) {
  const r = validar([PRECO(), C('tá caro', 300), C(f, 5)], R);
  conferir('volta: ' + f, r.para, 'Orçamento'); conferir('volta tira a linha: ' + f, r.linha, '');
}
for (const f of ['ok', 'obrigado', 'blz, valeu', 'boa tarde', 'não quero mais', 'vou pensar mais um pouco', 'me chama mês que vem'])
  conferir('nao volta: ' + f, validar([PRECO(), C(f, 5)], R).para === 'Orçamento', false);
conferir('so a loja falou nao volta', validar([PRECO(), C('tá caro', 300), L('segue promoção', 5)], R).para, '');
conferir('IA nao tira sem resposta', validar([PRECO(), C('tá caro', 300), L('oi', 5)], { ...R, ia: 'Ganho' }).para === 'Ganho', false);
conferir('mantem a linha anterior', validar([PRECO(), C('tá caro', 300), L('oi', 5)], R).linha, 'Motivo: preço · Cliente disse: "tá caro"');
conferir('atualiza o motivo', validar([PRECO(), C('me chama mês que vem', 5)], R).linha.startsWith('Motivo: adiou'), true);
conferir('resposta antes da ultima mexida nao volta', validar([PRECO(), C('oi, ainda tem?', 120)], R).para, '');
conferir('comprovante na repescagem vira ganho', validar([C('[Documento] Comprovante de pagamento - valor R$ 200,00', 5)], R).para, 'Ganho');
conferir('nao comercial nao volta', validar([C('oi tudo certo pro futebol?', 5)], { ...R, comercial: false }).para, '');
conferir('SPY follow-up volta para proposta', validar([PRECO(), C('ainda dá pra fechar?', 5)], { etapas: SPY, idx: 5, alterado: 60 }).para, 'Proposta');
conferir('SPY follow-up nao avanca sem cliente', validar([PRECO(), L('oi', 5)], { etapas: SPY, idx: 5, ia: 'Negociação' }).para, '');
conferir('SPY nao respondeu com preco volta para proposta', validar([PRECO(), C('oi, quero ver', 5)], { etapas: SPY, idx: 1 }).para, 'Proposta');
conferir('SPY nao respondeu sem preco nao vai para proposta', validar([C('oi, quanto custa?', 5)], { etapas: SPY, idx: 1 }).para === 'Proposta', false);
// ida e volta na sequencia: depois de entrar, a mensagem da loja nao tira e a resposta do cliente tira
conferir('seguinte: loja responde, fica', validar([PRECO(), C('vou pensar', 20), L('fico no aguardo', 5)], { idx: 2, alterado: 12 }).para, '');
conferir('seguinte: cliente volta', validar([PRECO(), C('vou pensar', 20), L('fico no aguardo', 15), C('pensei, quero', 5)], { idx: 2, alterado: 12 }).para, 'Orçamento');

console.log(arq, '=>', ok, 'ok,', falhas, 'falhas');
process.exit(falhas ? 1 : 0);
