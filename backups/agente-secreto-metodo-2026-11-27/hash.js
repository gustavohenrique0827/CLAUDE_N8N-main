const fs=require('fs'); const h=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)>>>0}return x.toString(16)+':'+s.length};
console.log('patches', h(JSON.stringify(JSON.parse(fs.readFileSync('patches.json')))));
for (const n of ['validar','extrair','regras']) console.log(n, h(fs.readFileSync(n+'_novo.js','utf8')));
