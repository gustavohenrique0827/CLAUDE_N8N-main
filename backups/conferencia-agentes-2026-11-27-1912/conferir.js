const fs = require('fs'), util = require('util');
const T = '/Users/gustavohenriqueportilhogodoi/.claude/projects/-Users-gustavohenriqueportilhogodoi-dev-CLAUDE-N8N-main/369461dc-f515-4f3c-a680-0d7723598d59/tool-results/';
const BASE = __dirname + '/../agente-secreto-fila-audio-2026-11-27/';
const { ops, aplicar } = require(BASE + 'ops.js');
const ESPERADO = { fAI9d1fmHdgogSTE: ['Pluppex', '928eaee5'], '9vHWOmC56aJVsAoM': ['Luminar', '11675c51'], FFf5DEB1TTWISNLM: ['ToNaPista', '5bfe04aa'], a0AQw10NdODy3x3d: ['Anaom', 'b9d569b2'], b5hv2uyvqu6qUxS8: ['Girassol', '2bae3355'], jFAOdd7PnDi9IDj7: ['NFC', 'c77275ad'], kbgRworzACH3mJOT: ['CasaSP', '12e47e86'], uEU2KkVylv4tVixU: ['GEPLAN', '56242942'] };
const AsyncF = Object.getPrototypeOf(async function () {}).constructor;
const files = fs.readdirSync(T).filter(f => /get_workflow_details-17958175\d+/.test(f));
const todos = {};
for (const f of files) { const w = JSON.parse(fs.readFileSync(T + f)).workflow; if (ESPERADO[w.id]) todos[w.id] = w; }
console.log('lidos:', Object.keys(todos).length);
for (const [id, [nome, ver]] of Object.entries(ESPERADO)) {
  const w = todos[id]; if (!w) { console.log(nome, 'NAO LIDO'); continue; }
  const N = Object.fromEntries(w.nodes.map(n => [n.name, n])); const p = [];
  if (!w.versionId.startsWith(ver)) p.push('versao ' + w.versionId.slice(0, 8));
  if (w.versionId !== w.activeVersionId || !w.active) p.push('nao publicada/inativa');
  if (w.nodes.length !== 127) p.push('nos ' + w.nodes.length);
  const met = w.nodes.filter(n => /^m[eé]todo/i.test(n.name)).map(n => n.name); if (met.length) p.push('nos metodo: ' + met);
  if (/spy_agente/.test(JSON.stringify(w.nodes))) p.push('chama spy_agente');
  for (const [a, c] of Object.entries(w.connections)) { if (!N[a]) p.push('conexao de no inexistente ' + a); for (const o of Object.values(c)) for (const x of o) for (const e of (x || [])) if (!N[e.node]) p.push('conexao para no inexistente ' + e.node); }
  for (const n of w.nodes) { for (const m of JSON.stringify(n.parameters).matchAll(/\$\('((?:[^'\\]|\\.)+?)'\)|\$\(\\"(.+?)\\"\)/g)) { const r = m[1] || m[2]; if (r && !N[r]) p.push(n.name + ' referencia no inexistente: ' + r); }
    if (n.type === 'n8n-nodes-base.code' && n.parameters.jsCode) { try { new AsyncF(n.parameters.jsCode); } catch (e) { p.push('erro de sintaxe ' + n.name + ': ' + e.message); } } }
  // fila e audio (01:54)
  for (const op of ops) { const n = N[op.node]; let o = n; for (const k of op.path.split('.')) o = o && o[k];
    const ok = op.push ? (o || []).some(f => f.fieldId === op.push.fieldId && f.fieldValue === op.push.fieldValue) : op.find !== undefined ? (op.repl === '' ? !o.includes(op.find) : o.includes(op.repl)) : o === op.value;
    if (!ok) p.push('perdido 01:54: ' + op.node + ' ' + op.path + (op.find ? ' [' + op.find.slice(0, 30) + ']' : '')); }
  const antes = aplicar(JSON.parse(fs.readFileSync(BASE + id + '_antes.json')), { ops });
  const A = Object.fromEntries(antes.nodes.map(n => [n.name, n]));
  const mud = [...new Set([...Object.keys(A), ...Object.keys(N)])].filter(k => !A[k] || !N[k] || ['parameters', 'onError', 'retryOnFail', 'disabled'].some(c => !util.isDeepStrictEqual(A[k][c], N[k][c])));
  const con = util.isDeepStrictEqual(antes.connections, w.connections);
  const sys = N['Preparar Chamada IA'].parameters.jsCode.includes('CONTEXTO DESTA EMPRESA'), trava = N['IA - Extrair Dados Lead'].parameters.jsCode.includes('cat.length >= 10');
  console.log('\n' + nome, w.versionId.slice(0, 8), p.length ? p : 'OK', '\n  mudou desde 01:54:', mud.join(' | ') || '-', '| conexoes iguais:', con, '| regra loja:', sys, '| trava catalogo:', trava);
}
const ids = Object.keys(todos);
const nomes = ['Validar Transicao Etapa', 'IA - Extrair Dados Lead', 'Aplicar Regras Lead', 'Montar ProductIds', 'Detectar Comprovantes'];
for (const nm of nomes) { const g = {}; for (const id of ids) { const n = todos[id].nodes.find(x => x.name === nm); const k = n ? require('crypto').createHash('md5').update(JSON.stringify(n.parameters)).digest('hex').slice(0, 6) : 'ausente'; (g[k] = g[k] || []).push(ESPERADO[id][0]); } console.log('\nconsistencia', nm, JSON.stringify(g)); }
fs.writeFileSync(__dirname + '/validar_pluppex.js', todos.fAI9d1fmHdgogSTE.nodes.find(n => n.name === 'Validar Transicao Etapa').parameters.jsCode || '');
