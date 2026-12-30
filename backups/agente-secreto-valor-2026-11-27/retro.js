const fs=require('fs'); let s=fs.readFileSync(process.argv[2],'utf8'); try { s=JSON.parse(s).result||s; } catch(e) {}
const i=s.indexOf('[{"enchimento"'), j=s.lastIndexOf('}]'); const dados=JSON.parse(s.slice(i,j+2))[0].dados;
const f=new Function(fs.readFileSync('preco.js','utf8')+'return _precoDoVendedor;')();
const L=new Map(); for(const d of dados){const x=L.get(d.id)||{...d,msgs:[]}; x.msgs.push(...(d.msgs||[])); L.set(d.id,x);}
const aplicar=[], fora=[];
for(const x of L.values()){ const r=f(x.msgs); let motivo='';
  if(Number(x.value)>0) motivo='ja tem valor '+x.value; else if(x.status==='Fechado'||/ganh|fechad[oa]/i.test(x.etapa||'')) motivo='venda fechada'; else if(x.espiao) motivo='tag nao mexer'; else if(r.estado!=='unico') motivo='agora: '+r.estado;
  motivo?fora.push(`${x.lead} ${motivo}`):aplicar.push({id:x.id,lead:x.lead,empresa:x.empresa,etapa:x.etapa,valor:r.valor}); }
console.log('encontrados',L.size,'| aplicar',aplicar.length,'| soma',aplicar.reduce((a,b)=>a+b.valor,0).toFixed(2));
console.log('fora:',fora.join(' ; ')||'nenhum');
console.log(aplicar.map(a=>`('${a.id}',${a.valor})`).join(',\n'));
const g={}; aplicar.forEach(a=>{g[a.empresa]=g[a.empresa]||[0,0]; g[a.empresa][0]++; g[a.empresa][1]+=a.valor}); console.log(JSON.stringify(g)); console.log(aplicar.map(a=>a.lead+':'+a.etapa).join(' | '));
fs.writeFileSync('retro_aplicar.json',JSON.stringify(aplicar,null,1));
