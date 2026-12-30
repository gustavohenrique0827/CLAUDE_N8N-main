const fs=require('fs');
const interp = v => new Function('$input', fs.readFileSync(__dirname+'/interp_novo.js','utf8'))({first:()=>({json:{message:{content:JSON.stringify({tipo:'comprovante_pagamento',valor:v,descricao:'Pix concluido.'})}}})})[0].json.texto_imagem;
let ok=0,f=0; const t=(n,c)=>{c?ok++:(f++,console.log('FALHOU',n))};
t('sem virgula nao vira valor', interp('R$ 29345')==='COMPROVANTE DE PAGAMENTO - valor nao legivel (lido sem virgula 29345). Pix concluido.');
for (const [v,e] of [['R$ 293,45','R$ 293,45'],['R$ 1.250,00','R$ 1.250,00'],['R$ 500','R$ 500,00'],['1.000','R$ 1.000,00'],['R$ 2500,00','R$ 2.500,00'],['293.45','R$ 293,45']]) t(v, interp(v).startsWith('COMPROVANTE DE PAGAMENTO - valor '+e));
console.log(ok,'ok,',f,'falhas'); process.exit(f?1:0);
