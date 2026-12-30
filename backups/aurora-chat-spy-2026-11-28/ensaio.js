const fs = require('fs'), zlib = require('zlib');
const orig = JSON.parse(zlib.gunzipSync(fs.readFileSync(__dirname + '/core_antes_1dcdf420.json.gz'))).workflow;
const copia = JSON.parse(JSON.stringify(orig));
const f = new Function('$', fs.readFileSync(__dirname + '/transformar.js', 'utf8'));
const r = f(() => ({ first: () => ({ json: copia }) }))[0].json;
const antes = JSON.parse(zlib.gunzipSync(fs.readFileSync(__dirname + '/core_antes_1dcdf420.json.gz'))).workflow;
const mudados = r.nodes.filter((n) => { const o = antes.nodes.find((x) => x.name === n.name); return !o || JSON.stringify(o) !== JSON.stringify(n); }).map((n) => n.name);
console.log('nos', antes.nodes.length, '->', r.nodes.length, '| mudados/novos:', mudados);
// expressoes novas
const cond = r.nodes.find((n) => n.name === 'IF - Perfil Completo?').parameters.conditions.conditions[0].leftValue.slice(3, -2);
const avalia = (spy, acesso, zap, zapAcesso) => new Function('$', 'return (' + cond + ')')((nome) => ({ isExecuted: nome === 'Gatilho - Chat do SPY' ? spy : nome === 'Gatilho - WhatsApp Vendedores' ? zap : zap, first: () => ({ json: { acesso_total: nome === 'Entrada Chat SPY' ? acesso : zapAcesso } }) }));
console.log('SPY admin', avalia(true, true), '| SPY comum', avalia(true, false), '| WhatsApp admin', avalia(false, false, true, true), '| WhatsApp comum', avalia(false, false, true, false), '| chat de teste', avalia(false, false, false, false));
for (const nome of ['Aurora', 'Aurora Equipe']) {
  const s = r.nodes.find((n) => n.name === nome).parameters.options.systemMessage;
  const blocos = s.split('{{').slice(1).map((x) => x.split('}}')[0]).filter((x) => x.includes('colaborador_nome') && (x.includes('chat_spy') || x.includes('um colaborador')));
  for (const b of blocos) for (const ctx of [{ canal: 'chat_spy', colaborador_nome: 'Maria Souza', modo: 'spy' }, { modo: 'tenant', colaborador_nome: 'X' }]) {
    const v = new Function('$json', 'return (' + b + ')')({ aurora_context: ctx });
    console.log(nome, ctx.modo, JSON.stringify(String(v).slice(0, 90)));
  }
}
