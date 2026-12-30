// Roda o codigo real de "Detectar Comprovantes" e "Montar CustomFields Comprovantes" com um $ simulado.
const fs = require('fs');
const ATIVACAO = new Date(Date.now() - 2 * 86400000).toISOString();
const ler = n => fs.readFileSync(__dirname + '/' + n, 'utf8').replace('__ATIVACAO__', ATIVACAO);
const wrap = itens => ({ first: () => itens[0], all: () => itens, item: itens[0] });
function rodar(arq, nos, entrada) {
  const $ = n => { if (!(n in nos)) throw new Error('no ausente: ' + n); const v = nos[n]; return wrap((Array.isArray(v) ? v : [v]).map(json => ({ json }))); };
  return new Function('$', '$input', ler(arq))($, wrap(entrada.map(json => ({ json }))));
}
const ETAPAS = ['Novo Lead', 'Orçamento', 'Repescagem', 'Ganho', 'Perdido', 'Desqualificado'];
let seq = 0;
const msg = (sender, text, dias = 0) => ({ sender, text, wa_message_id: 'm' + (++seq), created_at: new Date(Date.now() - dias * 86400000 - 3600e3 + seq * 1000).toISOString() });
const C = (t, d) => msg('contact', t, d), L = (t, d) => msg('human', t, d);
// lead = estado depois da escrita; antes = estado antes
function passar({ msgs, valor = 0, status = 'Em Aberto', etapa = 1, antes = {}, cf = {}, comercial = true, espiao = false }) {
  const lead = { id: 'L1', value: valor, status, stageId: 'abc-' + etapa, customFields: cf };
  const nos = {
    'Buscar Mensagens Recentes': msgs, 'Buscar Lead Existente': antes, 'IA - Extrair Dados Lead': { output: { conversa_comercial: comercial } },
    'Montar Contexto Classificador Etapa': { etapa_atual_nome: antes.etapa || '', funil_id_escolhido: 'abc', etapas_funil: ETAPAS },
    'Validar Transicao Etapa': { espiao_lock: espiao }, 'Derivar Nome Vendedor': { vendedor_nome_sessao: 'Maria Souza' }, 'Buscar Colaborador da Sessao': {}, 'Contexto da Empresa': { empresa_nome: 'Loja Teste' },
  };
  const det = rodar('detectar_novo.js', nos, [lead]);
  if (!det.length) return { valor, cf, n: (cf.comprovantes || []).length };
  nos['Detectar Comprovantes'] = det.map(d => d.json);
  const mon = rodar('montar_novo.js', nos, det.map(() => ({ error: 'sem arquivo' })));
  if (!mon.length) return { valor, cf, n: (cf.comprovantes || []).length };
  const r = mon[0].json;
  return { valor: r.value !== undefined ? r.value : valor, cf: r.customFields, n: (r.customFields.comprovantes || []).length };
}
let ok = 0, falhas = 0;
const conferir = (nome, o, e) => { if (JSON.stringify(o) === JSON.stringify(e)) ok++; else { falhas++; console.log('FALHOU:', nome, '| obtido', JSON.stringify(o), '| esperado', JSON.stringify(e)); } };
const GANHO = { status: 'Fechado', etapa: 3, antes: { id: 'L1', status: 'Fechado', etapa: 'Ganho' } };
const doc = (v, quando) => `[Documento] COMPROVANTE DE PAGAMENTO - valor R$ ${v} (documento PDF). Comprovante de Pagamento Pix\nValor: R$ ${v}\nRealizado em: ${quando}`;
const bb = (v, quando) => `[Documento] Recebedor\nPagador\nComprovante BB\nR$ ${v}\n${quando}\nEsta transação pode ser tarifada em até 0,99%, com valor\nmáximo de R$10,00.`;
const img = v => `[Imagem] COMPROVANTE DE PAGAMENTO - valor R$ ${v}. A imagem mostra um pagamento via Pix.`;

// 1. primeira compra: card passa a mostrar o valor pago (substitui o orcamento)
let r = passar({ ...GANHO, antes: { id: 'L1', status: 'Em Aberto', etapa: 'Orçamento' }, valor: 150, msgs: [C(doc('130,00', '27/11/2026 - 15:27:39'))] });
conferir('primeira compra', [r.valor, r.n], [130, 1]);
// 2. segunda compra dias depois: soma
const m1 = C(doc('130,00', '24/11/2026 - 10:00:00'), 3), m2 = C(doc('90,50', '27/11/2026 - 09:00:00'));
let r2 = passar({ ...GANHO, valor: r.valor, cf: r.cf, msgs: [m1, m2] });
conferir('segunda compra soma', [r2.valor, r2.n], [220.5, 2]);
// 3. mesma analise de novo: nao repete
let r3 = passar({ ...GANHO, valor: r2.valor, cf: r2.cf, msgs: [m1, m2] });
conferir('nao soma de novo', [r3.valor, r3.n], [220.5, 2]);
// 4. mesmo comprovante reenviado (outra mensagem, mesma data e hora)
let r4 = passar({ ...GANHO, valor: r2.valor, cf: r2.cf, msgs: [C(doc('90,50', '27/11/2026 - 09:00:00'))] });
conferir('reenvio nao soma', [r4.valor, r4.n], [220.5, 2]);
// 5. foto e PDF do mesmo pagamento no mesmo dia
let r5 = passar({ ...GANHO, valor: 0, antes: {}, msgs: [C(doc('1.000,00', '27/11/2026 - 14:00:00')), C(img('1.000,00'))] });
conferir('foto + PDF contam uma vez', [r5.valor, r5.n], [1000, 1]);
// 6. dois pagamentos iguais com horarios diferentes contam os dois
let r6 = passar({ ...GANHO, antes: {}, msgs: [C(doc('50,00', '27/11/2026 - 10:00:00')), C(doc('50,00', '27/11/2026 - 16:00:00'))] });
conferir('dois pagamentos iguais', [r6.valor, r6.n], [100, 2]);
// 7. sinal e restante que levam a Ganho agora
let r7 = passar({ status: 'Fechado', etapa: 3, antes: { id: 'L1', status: 'Em Aberto' }, valor: 9000, msgs: [C(bb('3.000,00', '08/11/2026 às 16:51:07'), 19), C(bb('4.500,00', '27/11/2026 às 11:20:51')), C(img('1.000,00'))] });
conferir('caso real: 3 comprovantes', [r7.valor, r7.n], [8500, 3]);
// 8. lead que ja era Ganho com valor: so soma o que chegou depois da ativacao
let r8 = passar({ ...GANHO, valor: 3000, msgs: [C(doc('3.000,00', '08/11/2026 - 16:51:07'), 19), C(doc('4.500,00', '27/11/2026 - 11:20:51'))] });
conferir('ganho antigo nao conta em dobro', [r8.valor, r8.n], [7500, 1]);
// 9. o que nao conta
const nada = (nome, extra) => { const x = passar({ ...GANHO, valor: 100, ...extra }); conferir(nome, [x.valor, x.n], [100, 0]); };
nada('recibo nosso', { msgs: [L(doc('90,00', '27/11/2026 - 09:00:00'))] });
nada('pagador e a empresa', { msgs: [C('[Comprovante: x] [Documento] comprovante de pagamento - valor R$ 90,00; pagador Maria Souza)')] });
nada('conversa pessoal', { comercial: false, msgs: [C(doc('90,00', '27/11/2026 - 09:00:00'))] });
nada('tag espiao', { espiao: true, msgs: [C(doc('90,00', '27/11/2026 - 09:00:00'))] });
nada('agendamento', { msgs: [C('[Documento] Comprovante de agendamento de Pix\nValor: R$ 90,00')] });
nada('so texto', { msgs: [C('paguei R$ 90,00 no pix')] });
let r10 = passar({ status: 'Em Aberto', etapa: 1, valor: 100, msgs: [C(doc('90,00', '27/11/2026 - 09:00:00'))] });
conferir('lead que nao e Ganho nao soma', [r10.valor, r10.n], [100, 0]);
// 10. sem valor claro: registra sem somar
let r11 = passar({ ...GANHO, valor: 100, msgs: [C('[Documento] Comprovante de transferência Pix R$ 10,00 R$ 20,00')] });
conferir('valor ambiguo nao soma', [r11.valor, r11.n], [100, 1]);
let r12 = passar({ ...GANHO, antes: {}, msgs: [C('[Documento] comprovante de transação bancária\npix\nMidia:\nR$ 4.000,00\nValor:\nData da operação: 05/11/2026 - 17h12')] });
conferir('layout com valor depois', [r12.valor, r12.cf.comprovantes[0].quando], [4000, '05/11/2026 17:12']);

// 11. devolvido ou enviado por engano
const real = () => [C(bb('3.000,00', '08/11/2026 às 16:51:07'), 19), C(bb('4.500,00', '27/11/2026 às 11:20:51'), 0.2), C(img('1.000,00'), 0.1),
  C('[Áudio] passei mil reais na conta de vocês, esses mil reais aí que eu passei errado', 0.1), L('[Áudio] vou pedir o estorno, me passa seu Pix', 0.1)];
let d1 = passar({ status: 'Fechado', etapa: 3, antes: { id: 'L1', status: 'Em Aberto' }, msgs: real() });
conferir('caso real: engano nao conta', [d1.valor, d1.n], [7500, 3]);
const base2 = real().slice(0, 3);
let d2 = passar({ status: 'Fechado', etapa: 3, antes: { id: 'L1', status: 'Em Aberto' }, msgs: base2 });
conferir('antes do aviso soma tudo', d2.valor, 8500);
let d3 = passar({ ...GANHO, valor: d2.valor, cf: d2.cf, msgs: [...base2, L('Feito o estorno!!')] });
conferir('aviso depois tira do card', [d3.valor, d3.cf.comprovantes.filter(c => c.estornado).map(c => c.valor)], [7500, [1000]]);
let d4 = passar({ ...GANHO, valor: d3.valor, cf: d3.cf, msgs: [...base2, L('Feito o estorno!!')] });
conferir('nao tira duas vezes', d4.valor, 7500);
const um90 = extra => passar({ ...GANHO, valor: 100, msgs: [C(doc('90,00', '27/11/2026 - 09:00:00')), ...extra] });
conferir('cliente pede estorno', um90([C('quero o estorno')]).valor, 100);
conferir('cliente mandou errado', um90([C('Não, mandei errado, era para o financeiro')]).valor, 100);
conferir('negacao nao anula', um90([L('não fazemos estorno, só troca')]).valor, 190);
conferir('documento citando reembolso nao anula', um90([L('[Documento] Contrato: política de reembolso')]).valor, 190);
conferir('conversa comum nao anula', um90([C('mandei o endereço errado'), L('sem problema')]).valor, 190);
// 12. venda ja registrada no card nao dobra
let e1 = passar({ ...GANHO, valor: 130, msgs: [C(doc('130,00', '27/11/2026 - 15:27:39'))] });
conferir('mesmo valor ja no card', [e1.valor, e1.n], [130, 1]);
let e2 = passar({ ...GANHO, valor: e1.valor, cf: e1.cf, msgs: [C(doc('130,00', '28/11/2026 - 10:00:00'))] });
conferir('recompra de mesmo valor depois soma', [e2.valor, e2.n], [260, 2]);

console.log(ok, 'ok,', falhas, 'falhas');
process.exit(falhas ? 1 : 0);
