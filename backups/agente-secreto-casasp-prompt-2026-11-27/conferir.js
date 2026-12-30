const fs=require('fs'), util=require('util');
const a=JSON.parse(fs.readFileSync('kbgRworzACH3mJOT_antes.json')).workflow, d=JSON.parse(fs.readFileSync('kbgRworzACH3mJOT_depois.json')).workflow;
console.log('publicada:', d.versionId===d.activeVersionId, '| ativa:', d.active, '| nos:', a.nodes.length, '->', d.nodes.length);
const m=w=>Object.fromEntries(w.nodes.map(n=>[n.name,n]));
const A=m(a), D=m(d);
for (const k of new Set([...Object.keys(A),...Object.keys(D)])) if (!util.isDeepStrictEqual(A[k],D[k])) {
  const campos=[...new Set([...Object.keys(A[k]||{}),...Object.keys(D[k]||{})])].filter(c=>!util.isDeepStrictEqual(A[k]?.[c],D[k]?.[c]));
  console.log('no alterado:', k, '| campos:', campos.join(','));
}
for (const c of ['connections','settings','tags','parentFolderId','name']) console.log(c, 'igual:', util.isDeepStrictEqual(a[c],d[c]));
const sys=w=>{const c=w.nodes.find(n=>n.name==='Preparar Chamada IA').parameters.jsCode; return new Function(c.split('\n').find(l=>l.startsWith('const SYS_OLLAMA = '))+' return SYS_OLLAMA;')();};
const x=sys(a), y=sys(d), MARC='(bom dia, tudo bem, como vao os negocios) = false.';
const i=y.indexOf(MARC)+MARC.length; const extra=y.slice(i, i+y.length-x.length);
console.log('prompt = antigo + 1 linha:', y===x.slice(0,i)+extra+x.slice(i) && extra.startsWith('\n- CONTEXTO DESTA EMPRESA'), '| caracteres a mais:', extra.length);
for (const n of ['Preparar Chamada IA','IA - Extrair Dados Lead']) { new (Object.getPrototypeOf(async function(){}).constructor)(D[n].parameters.jsCode); console.log('sintaxe ok:', n); }
console.log('trava de catalogo presente:', D['IA - Extrair Dados Lead'].parameters.jsCode.includes('_semSinalDeProduto && cat.length >= 10'));
