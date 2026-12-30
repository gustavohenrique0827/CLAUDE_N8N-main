const fs = require('fs');
const preco = fs.readFileSync('preco.js', 'utf8');
const uso = `// Valor pelo preco do vendedor: so se o lead ainda esta sem valor, nao e Ganho e a conversa e comercial.
let _pv = { estado: 'nenhum' };
try {
  const L0 = (() => { try { return $('Buscar Lead Existente').first().json || {}; } catch (e) { return {}; } })();
  if (!ganho && j.espiao_lock !== true && out.conversa_comercial !== false && out.ignorar !== true && !(Number(L0.value) > 0) && String(out.orcamento_numerico || '').trim() === '') {
    _pv = _precoDoVendedor($('Buscar Mensagens Recentes').all().map(i => i.json));
    if (_pv.estado === 'unico') out.orcamento_numerico = String(_pv.valor);
  }
} catch (e) {}
`;
const antes = fs.readFileSync('regras_antes.js', 'utf8');
const A = '// Valor automatico pelo produto:', B = "if (!ganho && j.espiao_lock !== true && String(out.orcamento_numerico || '').trim() === '') {\n    const cat = {};";
for (const x of [A, B]) if (antes.split(x).length !== 2) throw new Error('trecho: ' + x);
const novo = antes.replace(A, () => preco + uso + A).replace(B, () => B.replace("String(out.orcamento_numerico || '').trim() === '') {", "String(out.orcamento_numerico || '').trim() === '' && _pv.estado === 'nenhum') {"));
fs.writeFileSync('regras_novo.js', novo);
new (Object.getPrototypeOf(async function(){}).constructor)(novo);
const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16) + ':' + s.length; };
console.log('sintaxe ok | antes', h(antes), '| novo', h(novo), '| preco', h(preco), '| uso', h(uso));
