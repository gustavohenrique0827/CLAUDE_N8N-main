const fs = require('fs');
const code = fs.readFileSync('regras_novo.js', 'utf8');
const V = (t, d = 0) => ({ sender: 'user', text: t, created_at: new Date(Date.now() - d * 864e5).toISOString() }), C = t => ({ sender: 'contact', text: t, created_at: new Date().toISOString() });
function roda(msgs, o = {}) {
  const nos = { 'Buscar Lead Existente': [o.lead || {}], 'Buscar Mensagens Recentes': msgs, 'Buscar Produtos Tenant': o.cat || [] };
  const $ = n => { const a = (nos[n] || []).map(json => ({ json })); return { first: () => a[0], all: () => a }; };
  const j = { output: { orcamento_numerico: o.orc || '', conversa_comercial: o.com !== false }, productIds_csv: o.ids || '', ganho_pre: !!o.ganho };
  return new Function('$json', '$', code)(j, $)[0].json.output.orcamento_numerico;
}
const casos = [
 ['249,90 sozinho', [V('249,90')], '249.9'], ['29.90 com ponto', [V('29.90')], '29.9'], ['90,00', [V('90,00')], '90'], ['320,00$', [V('320,00$')], '320'],
 ['Fica 655,41', [V('Fica 655,41')], '655.41'], ['audio Ficou 112,15.', [V('[Áudio] Ficou 112,15.')], '112.15'], ['4 de 20 fica 89', [V('[Áudio] 4 de 20 fica 89, Charles.')], '89'],
 ['de X por Y', [V('De 459,90 por 370,00')], '370'], ['De R$ X por R$ Y em audio', [V('[Áudio] De R$ 499,00 por R$ 399,00. Promoção da Black.')], '399'],
 ['tirou foi 237,76', [V('tirou foi 237,76')], '237.76'], ['Tá saindo R$18,00', [V('[Áudio] Tá saindo R$18,00 ele.')], '18'], ['link de pagamento', [V('aqui o link de pagamento no valor de R$ 180,00')], '180'],
 ['reais e centavos', [V('fica 462 reais e 72 centavos')], '462.72'],
 ['R$ 1.250,00', [V('fica R$ 1.250,00')], '1250'], ['mesmo preco repetido', [V('79,90'), V('isso, 79,90')], '79.9'],
 ['BRANCO: a partir de', [V('A partir de 329,90, já com desconto.')], ''], ['BRANCO: varias opcoes', [V('a parte de 29,90 da pênalti. Pumas 59,90, Adidas 89,00.')], ''],
 ['BRANCO: dois precos em mensagens', [V('ficou R$103,00 parece'), V('[Áudio] Ficou 112,15.')], ''], ['BRANCO: por pessoa / mil', [V('investimento de 5 mil reais por pessoa')], ''],
 ['BRANCO: ingresso unitario', [V('custa R$ 121 o ingresso')], ''], ['BRANCO: parcelado', [V('fica 3x de R$ 50')], ''], ['BRANCO: percentual', [V('79,90 com 20% de desconto')], ''],
 ['BRANCO: frete', [V('o frete fica R$ 20')], ''], ['BRANCO: fica 10 minutos', [V('fica 10 minutos daqui')], ''], ['BRANCO: medida', [V('tem 1,80 de altura')], ''],
 ['BRANCO: CNPJ do Pix', [V('Pix CNPJ A R Soluções 63.189.380/0001-74')], ''], ['BRANCO: telefone', [V('63999949311')], ''], ['BRANCO: cliente informou preco', [C('vi por R$ 50,00'), V('entendi')], ''],
 ['BRANCO: preco so em documento', [V('[Documento] ORCAMENTO P.TOTAL 267,00 20,78')], ''], ['BRANCO: comprovante nosso', [V('comprovante de pagamento valor R$ 90,00')], ''], ['BRANCO: preco de 5 dias atras', [V('249,90', 5)], ''],
 ['nao troca valor existente', [V('249,90')], '', { lead: { value: 100 } }], ['Ganho nao muda', [V('249,90')], '', { ganho: true }], ['conversa pessoal', [V('249,90')], '', { com: false }],
 ['valor da extracao prevalece', [V('249,90')], '500', { orc: '500' }],
 ['sem preco: segue catalogo', [V('temos sim')], '199.9', { ids: 'p1', cat: [{ id: 'p1', price: 199.9 }] }],
 ['varias opcoes: nao usa catalogo', [V('29,90 ou 59,90')], '', { ids: 'p1', cat: [{ id: 'p1', price: 199.9 }] }],
 ['preco do vendedor vence catalogo', [V('249,90')], '249.9', { ids: 'p1', cat: [{ id: 'p1', price: 199.9 }] }]
];
let ok = 0;
const g = "value: (_doAgente && found.closed_at && Number(found.value) > 0) ? found.value : ((trigger.value !== undefined && trigger.value !== '') ? trigger.value : found.value),";
for (const [n, ag, found, v, esp] of [['agente nao sobrescreve venda fechada', true, { closed_at: 'x', value: 320 }, '999', 320], ['agente preenche lead aberto', true, { value: 0 }, '89', '89'], ['agente preenche venda fechada sem valor', true, { closed_at: 'x', value: 0 }, '89', '89'], ['pedido manual altera venda fechada', false, { closed_at: 'x', value: 320 }, '400', '400']]) { const r = new Function('_doAgente', 'found', 'trigger', 'return ({ ' + g + ' }).value;')(ag, found, { value: v }); console.log(r === esp ? 'OK   ' : 'FALHA', '| gravacao:', n); } for (const [n, m, esp, o] of casos) { const r = roda(m, o); if (r === esp) ok++; else console.log('FALHA |', n, '| esperado', JSON.stringify(esp), 'veio', JSON.stringify(r)); }
console.log(ok + '/' + casos.length);
