const fs = require('fs'), util = require('util'); const { transformar } = require('./aurora_ops.js');
const w = JSON.parse(fs.readFileSync('core_antes.json')); const antes = JSON.parse(JSON.stringify(w));
console.log(transformar(w));
const N = Object.fromEntries(w.nodes.map(n => [n.name, n])), A = Object.fromEntries(antes.nodes.map(n => [n.name, n]));
const mud = Object.keys(N).filter(k => !util.isDeepStrictEqual(N[k], A[k]));
console.log('nos alterados:', mud.length, '| fora de ferramentas:', mud.filter(k => !/tool/i.test(N[k].type)));
const AsyncF = Object.getPrototypeOf(async function () {}).constructor;
for (const k of mud) if (N[k].parameters.jsCode) new AsyncF(N[k].parameters.jsCode);
// telefone
const norm = new Function('$input', '$', N['Normalizar Colaborador'].parameters.jsCode);
const base = [{ id: 'a', phone: '63 98112-3456', tenant_id: 'x' }, { id: 'b', phone: '5563977773456', tenant_id: 'y' }, { id: 'c', phone: '', tenant_id: 'z' }];
for (const [num, esperado] of [['556381123456', 'a'], ['5563981123456', 'a'], ['5563977773456', 'b'], ['5511900003456', null], ['3456', null]]) {
  const r = norm({ all: () => base.map(json => ({ json })) }, () => ({ first: () => ({ json: { phone: num, text: '' } }) }))[0].json.colaborador;
  console.log('telefone', num, '->', r && r.id, (r ? r.id : null) === esperado ? 'ok' : 'FALHOU');
}
// divisao de mensagens
const c = N['Enviar Resposta WAHA Vendedor (Humanizada)'].parameters.jsCode;
const split = new Function(c.slice(c.indexOf('function splitMessage'), c.indexOf('const chunks = splitMessage')) + 'return splitMessage;')();
const longo = Array.from({ length: 120 }, (_, i) => (i % 10 ? '' : '\n*Bloco*\n') + i + '. linha de relatorio com um valor R$ 1.000,00').join('\n');
const p = split(longo); const limpa = s => s.split(/\s+/).join('');
console.log('curta:', split('Oi\n\nTudo certo\n\nAte').length, 'mensagem | longa:', longo.length, 'caracteres em', p.length, '| max', Math.max(...p.map(x => x.length)), '| nada perdido:', limpa(p.join('')) === limpa(longo), '| sem quebra:', split('x'.repeat(4000)).map(x => x.length));
console.log('restam .item em ferramentas:', w.nodes.filter(n => /tool/i.test(n.type) && JSON.stringify(n.parameters).includes("Resolver Contexto Aurora').item")).length);
