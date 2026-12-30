const fs=require('fs');const s=fs.readFileSync(__dirname+'/cadastro_trecho_novo.js','utf8');
const f=new Function('t', s+"\nreturn ['cria'];");
const r=x=>f({direcao:'cliente',tenant_id:'T',texto:x}).length===1;
const casos=[['Sou a TAIS, assistente virtual da TIM.',false],['Olá, GUSTAVO Informamos que, conforme nossos registros',false],['Olá! Posso ter mais informações sobre isso?',true],['Quero um atendente virtual',true],['Agradecemos o contato. Um representante falará com você em breve.',true],['',true]];
let fal=0;for(const [x,e] of casos) if(r(x)!==e){fal++;console.log('FALHOU',x)} console.log(casos.length-fal,'ok,',fal,'falhas');
