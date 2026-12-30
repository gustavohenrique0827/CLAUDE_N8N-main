const fs=require('fs'); let s=fs.readFileSync(process.argv[2],'utf8');
try { s=JSON.parse(s).result || s; } catch(e) {}
const i=s.indexOf('[{"dados"'); const j=s.lastIndexOf('}]'); const dados=JSON.parse(s.slice(i,j+2))[0].dados;
const f=new Function(fs.readFileSync('preco.js','utf8')+'return _precoDoVendedor;')();
const r=dados.map(d=>({...d, r:f(d.msgs)}));
const c={}; r.forEach(x=>c[x.r.estado]=(c[x.r.estado]||0)+1); console.log('leads sem valor com mensagens numericas do vendedor:', r.length, JSON.stringify(c));
console.log('\n== PREENCHERIA ==');
for (const x of r.filter(x=>x.r.estado==='unico')) {
  const v=x.r.valor;
  const ms=x.msgs.map(m=>m.text.replace(/\s+/g,' ')).filter(t=>f([{sender:'user',text:t}]).estado==='unico');
  console.log(`${x.lead} | ${x.empresa.slice(0,12)} | ${v} | ${[...new Set(ms)].map(t=>t.slice(0,170)).join(' || ').slice(0,300)}`);
}
