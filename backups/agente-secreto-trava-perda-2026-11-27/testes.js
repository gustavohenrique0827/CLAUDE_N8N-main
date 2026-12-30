const fs=require('fs');
const antes=fs.readFileSync('validar_antes.js','utf8'), novo=fs.readFileSync('validar_novo.js','utf8');
const patches=JSON.parse(fs.readFileSync('patches.json'));
const F=['Novo Lead','Orçamento','Repescagem','Ganho','Perdido','Desqualificado'];
const NFC=['Novo Lead','Negociação','Venda ganha','Venda perdida','Desqualificado'];
const dias=n=>new Date(Date.now()-n*864e5).toISOString();
const C=(text,d=0)=>({sender:'contact',text,created_at:dias(d)}), V=(text,d=0)=>({sender:'user',text,created_at:dias(d)});
const COMP='[Documento] COMPROVANTE DE PAGAMENTO - valor R$ 90,00 (documento PDF).';
function roda(code,t){
  const etapas=t.etapas||F, atual=t.atual;
  const base={etapas_funil:etapas,funil_id_escolhido:'f1',idx_atual:atual,etapa_atual_nome:atual>=0?etapas[atual]:'(lead novo, sem etapa ainda)',stageId_calculado:t.calc||'f1-0',output:{intencao:t.intencao||'interesse',conversa_comercial:t.comercial!==false,etapa_funil:t.sugestao||''}};
  const nos={'Montar Contexto Classificador Etapa':[base],'Buscar Mensagens Recentes':t.msgs,'Checar Tag Espiao':t.espiao?[{tag_id:1}]:[{}],'Buscar Lead Existente':[t.lead||{}],'Derivar Nome Vendedor':[{vendedor_nome_sessao:'Luiz Souza'}],'Buscar Colaborador da Sessao':[{}],'Contexto da Empresa':[{empresa_nome:'Loja Exemplo'}]};
  const $=n=>{const a=(nos[n]||[]).map(json=>({json}));return{first:()=>a[0],all:()=>a}};
  const out={output: t.classif!=null?{nova_etapa:etapas[t.classif],mudou:true}:{nova_etapa:atual>=0?etapas[atual]:'',mudou:false}};
  const r=new Function('$','$input',code)($,{first:()=>({json:out})})[0].json;
  const sid=r.stageId_aprovado; return sid?etapas[+sid.split('-')[1]]:(atual>=0?etapas[atual]:'(nova)');
}
const casos=[
 ['Caso real Luminar: ja em Desqualificado, comprovante de hoje',{atual:5,sugestao:'Desqualificado',intencao:'quer_comprar',msgs:[C('E ai Luiz, manda la por favor'),C(COMP)]},'Ganho'],
 ['Pix com comprovante, IA manda p/ Desqualificado',{atual:1,classif:5,msgs:[C(COMP)]},'Ganho'],
 ['Vendedor confirma "recebi o pix", IA manda p/ Perdido',{atual:1,classif:4,msgs:[V('recebi o pix, obrigado'),C('ok')]},'Ganho'],
 ['Cliente diz "fiz o pix", IA manda p/ Perdido',{atual:1,classif:4,msgs:[C('fiz o pix agora')]},'Orçamento'],
 ['Audio "ja mandei o pix", IA manda p/ Desqualificado',{atual:2,classif:5,msgs:[C('[Áudio] ja mandei o pix, valeu')]},'Repescagem'],
 ['Quer comprar, IA manda p/ Desqualificado',{atual:1,classif:5,intencao:'quer_comprar',msgs:[C('pode separar que vou levar')]},'Orçamento'],
 ['Ficha ja tem comprovante, IA manda p/ Perdido',{atual:1,classif:4,lead:{customFields:{comprovantes:[{path:'a'}]}},msgs:[C('oi')]},'Orçamento'],
 ['Lead novo com comprovante, extracao diz Desqualificado',{atual:-1,calc:'f1-5',msgs:[C(COMP,5)]},'Novo Lead'],
 ['Funil NFC: pago, IA manda p/ Venda perdida',{etapas:NFC,atual:1,classif:3,msgs:[C(COMP)]},'Venda ganha'],
 ['Pago mas conversa pessoal, IA manda p/ Perdido',{atual:1,classif:4,comercial:false,msgs:[C(COMP)]},'Orçamento'],
 ['Comprovante de 10 dias, lead em Perdido, sem mudanca',{atual:4,msgs:[C('oi'),C(COMP,10)]},'Novo Lead'],
 ['LEGITIMO: "assim que o pagamento confirmado" nao e prova',{atual:1,classif:4,intencao:'sem_interesse',msgs:[V('assim que tiver o pagamento confirmado eu envio'),C('nao vou querer')]},'Perdido'],
 ['LEGITIMO: recusou, sem pagamento -> Perdido',{atual:1,classif:4,intencao:'sem_interesse',msgs:[C('nao quero, achei caro')]},'Perdido'],
 ['LEGITIMO: "ainda nao paguei e nao vou querer"',{atual:1,classif:4,intencao:'sem_interesse',msgs:[C('ainda nao paguei e nao vou querer')]},'Perdido'],
 ['LEGITIMO: vendedor enviou chave pix, cliente recusou',{atual:1,classif:5,intencao:'sem_interesse',msgs:[V('segue a chave pix'),C('deixa, comprei em outro lugar')]},'Desqualificado'],
 ['LEGITIMO: comprovante enviado por nos (saida)',{atual:1,classif:4,msgs:[V(COMP),C('obrigado')]},'Perdido'],
 ['LEGITIMO: pagou e pediu estorno',{atual:1,classif:4,msgs:[C('quero o estorno, vou cancelar a compra'),C(COMP,1)]},'Perdido'],
 ['Ganho continua definitivo',{atual:3,classif:5,msgs:[C('nao quero mais')]},'Ganho'],
 ['Tag "Espiao nao mexer": nao move',{atual:1,classif:5,espiao:true,msgs:[C(COMP)]},'(sem mover)'],
 ['Avanco normal Novo -> Orcamento',{atual:0,classif:1,msgs:[C('quanto custa?')]},'Orçamento'],
 ['Reativacao: voltou a conversar apos Perdido',{atual:4,sugestao:'Orçamento',msgs:[C('voltei, quero ver o preco')]},'Orçamento'],
];
let ok=0;
console.log('resultado | antes -> depois | caso');
for (const [nome,t,esp] of casos){const a=roda(antes,t), d=roda(novo,t); const e=esp==='(sem mover)'?'Orçamento':esp; const p=d===e; ok+=p; console.log((p?'OK   ':'FALHA'),'|',a,'->',d,'|',nome);}
console.log(ok+'/'+casos.length);
// regra de catalogo na extracao
const linha=c=>c.split('\n').find(l=>l.startsWith('const _temProduto'));
console.log('\nregra do catalogo (extracao): antes -> depois');
for (const [nome,intencao,msgs,esp] of [['quer comprar, sem produto no catalogo','quer_comprar',[C('vou levar')],false],['pediu preco','quer_proposta',[C('quanto fica?')],false],['enviou comprovante, intencao interesse','interesse',[C(COMP)],false],['disse "paguei"','interesse',[C('paguei ja')],false],['so curiosidade, sem produto','interesse',[C('voces vendem pneu?')],true]]){
  const r=['extrair_antes.js','extrair_novo.js'].map(f=>{const s={limpo:{intencao,etapa_funil:'Orçamento'},log:[]};const $=n=>({all:()=>msgs.map(json=>({json}))});
    new Function('rp','_novosCand','cliVend','cat','s','_ehComercial','etapas','$','{'+linha(fs.readFileSync(f,'utf8')))({ids:[]},[],msgs[0].text,[],s,true,F,$);return !!s.limpo.forcar_desqualificado;});
  console.log(r[1]===esp?'OK   ':'FALHA','| desqualifica',r[0],'->',r[1],'|',nome);}
// trava no gravador de leads (estado lido na hora)
const ins=patches.TOOL[1][1].split('const merged = {')[0];
console.log('\ntrava na gravacao (analise antiga reprocessada):');
for (const [nome,found,stageId,agente,esp] of [['lead ja Ganho, analise antiga manda p/ Desqualificado',{stageId:'f1-3'},'f1-5',true,'f1-3'],['lead ja Ganho, analise antiga volta p/ Orcamento',{stageId:'f1-3'},'f1-1',true,'f1-3'],['ficha com comprovante, vai p/ Perdido',{stageId:'f1-1',customFields:{comprovantes:[1]}},'f1-4',true,'f1-1'],['sem pagamento, vai p/ Perdido',{stageId:'f1-1'},'f1-4',true,'f1-4'],['pedido manual pela Aurora em lead Ganho',{stageId:'f1-3'},'f1-4',false,'f1-4']]){
  const trigger=agente?{stageId,iaSummary:'[Agente Secreto] x'}:{stageId};
  const r=new Function('trigger','found','$',ins+'return _stage;')(trigger,found,()=>({all:()=>[{json:{id:'f1',etapas:F}}]}));
  console.log(r===esp?'OK   ':'FALHA','|',found.stageId,'pede',stageId,'fica',r,'|',nome);}
