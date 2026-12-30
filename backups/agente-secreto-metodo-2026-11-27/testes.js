const fs=require('fs');
const antes=fs.readFileSync('validar_antes.js','utf8'), novo=fs.readFileSync('validar_novo.js','utf8');
const F=['Novo Lead','Orçamento','Repescagem','Ganho','Perdido','Desqualificado'];
const NFC=['Contato inicial','Qualificação','Em andamento','Envio de prosposta','Fechamento','Venda ganha','Venda perdida','Desqualificado'];
const TNP=['Novo','Interesse','Revisão','Ganho','Pos Venda','7 Dias Depois','Standby','Perdido','Desqualificado'];
const dias=n=>new Date(Date.now()-n*864e5).toISOString();
const C=(text,d=0)=>({sender:'contact',text,created_at:dias(d)}), V=(text,d=0)=>({sender:'user',text,created_at:dias(d)});
const COMP='[Documento] COMPROVANTE DE PAGAMENTO - valor R$ 90,00 (documento PDF).';
function roda(code,t){
  const etapas=t.etapas||F, atual=t.atual, fid=t.fid||'f1';
  const base={etapas_funil:etapas,funil_id_escolhido:fid,idx_atual:atual,etapa_atual_nome:atual>=0?etapas[atual]:'(lead novo, sem etapa ainda)',stageId_calculado:t.calc||fid+'-0',output:{intencao:t.intencao||'interesse',conversa_comercial:t.comercial!==false,etapa_funil:t.sugestao||''}};
  const nos={'Montar Contexto Classificador Etapa':[base],'Buscar Mensagens Recentes':t.msgs,'Checar Tag Espiao':t.espiao?[{tag_id:1}]:[{}],'Derivar Nome Vendedor':[{vendedor_nome_sessao:'Luiz Souza'}],'Buscar Colaborador da Sessao':[{}],'Contexto da Empresa':[{empresa_nome:'Loja Exemplo'}]};
  const $=n=>{const a=(nos[n]||[]).map(json=>({json}));return{first:()=>a[0],all:()=>a}};
  const out={output:t.classif!=null?{nova_etapa:etapas[t.classif],mudou:true}:{nova_etapa:atual>=0?etapas[atual]:'',mudou:false}};
  const r=new Function('$','$input',code)($,{first:()=>({json:out})})[0].json;
  const sid=r.stageId_aprovado; return {etapa: sid?etapas[+sid.slice(fid.length+1)]:(atual>=0?etapas[atual]:'(nova)'), sug:r.perda_sugerida||''};
}
const casos=[
 ['Caso real Luminar: em Desqualificado, comprovante de hoje',{atual:5,sugestao:'Desqualificado',msgs:[C('manda la'),C(COMP)]},'Ganho'],
 ['Comprovante em Orcamento, IA manda p/ Desqualificado',{atual:1,classif:5,msgs:[C(COMP)]},'Ganho'],
 ['Comprovante, classificador sem resposta',{atual:1,msgs:[C(COMP)]},'Ganho'],
 ['Vendedor confirma "recebi o pix"',{atual:2,msgs:[V('recebi o pix, obrigado'),C('ok')]},'Ganho'],
 ['NFC: comprovante, IA manda p/ Venda perdida',{etapas:NFC,fid:'kommo-1',atual:3,classif:6,msgs:[C(COMP)]},'Venda ganha'],
 ['"fiz o pix" sem comprovante, IA manda p/ Perdido',{atual:1,classif:4,msgs:[C('fiz o pix')]},'Orçamento'],
 ['IA nunca marca perdido: cliente recusou',{atual:1,classif:4,intencao:'sem_interesse',msgs:[C('nao quero')]},'Orçamento','Perdido'],
 ['IA nunca desqualifica',{atual:0,classif:5,msgs:[C('voces vendem pneu?')]},'Novo Lead','Desqualificado'],
 ['Lead novo com extracao Desqualificado',{atual:-1,calc:'f1-5',msgs:[C('oi')]},'Novo Lead','Desqualificado'],
 ['Lead novo com comprovante nasce na 1a etapa',{atual:-1,msgs:[C(COMP)]},'Novo Lead'],
 ['Preco R$ enviado: Novo -> Orcamento',{atual:0,msgs:[C('quanto custa?'),V('fica R$ 120')]},'Orçamento'],
 ['Preco "a partir de 329,90"',{atual:0,msgs:[C('mais informacoes?'),V('A partir de 329,90')]},'Orçamento'],
 ['Preco "90,00"',{atual:0,msgs:[C('quanto fica'),V('90,00')]},'Orçamento'],
 ['Medida "1,80 de altura" nao e preco',{atual:0,msgs:[C('qual altura?'),V('tem 1,80 de altura')]},'Novo Lead'],
 ['Cliente citou preco, nos nao',{atual:0,msgs:[C('paguei R$ 50 em outro lugar'),V('entendi')]},'Novo Lead'],
 ['Funil importado: preco nao move',{atual:0,fid:'maxdata-v',etapas:['Em aberto','Orçamento','Ganho'],msgs:[C('oi'),V('R$ 10')]},'Em aberto'],
 ['Funil sem etapa de orcamento',{atual:0,etapas:TNP,msgs:[C('oi'),V('R$ 10')]},'Novo'],
 ['Pos Venda com novo comprovante nao volta',{atual:4,etapas:TNP,msgs:[C(COMP)]},'Pos Venda'],
 ['Estorno pedido: nao vira Ganho',{atual:1,msgs:[C('quero o estorno'),C(COMP,1)]},'Orçamento'],
 ['Comprovante em conversa pessoal',{atual:1,comercial:false,msgs:[C(COMP)]},'Orçamento'],
 ['Comprovante enviado por nos',{atual:1,msgs:[V(COMP),C('obrigado')]},'Orçamento'],
 ['Comprovante com pagador = vendedor',{atual:1,msgs:[C(COMP+' pagador Luiz Souza')]},'Orçamento'],
 ['"assim que o pagamento confirmado" nao e prova',{atual:1,msgs:[V('assim que tiver o pagamento confirmado envio'),C('ok')]},'Orçamento'],
 ['Comprovante de 10 dias nao promove',{atual:1,msgs:[C(COMP,10)]},'Orçamento'],
 ['Ganho continua definitivo',{atual:3,classif:5,msgs:[C('nao quero mais')]},'Ganho'],
 ['Tag Espiao nao mexer',{atual:1,espiao:true,msgs:[C(COMP)]},'Orçamento'],
 ['IA ainda pode mover p/ Repescagem',{atual:1,classif:2,msgs:[C('volto mes que vem')]},'Repescagem'],
 ['Cliente voltou apos Perdido',{atual:4,sugestao:'Orçamento',msgs:[C('voltei')]},'Orçamento'],
];
let ok=0;
for(const [nome,t,esp,sug] of casos){const a=roda(antes,t),d=roda(novo,t);const p=d.etapa===esp&&(!sug||d.sug===sug);ok+=p;console.log(p?'OK   ':'FALHA','|',a.etapa,'->',d.etapa,d.sug?'(sugere '+d.sug+')':'','|',nome);}
console.log(ok+'/'+casos.length);
const linha=c=>c.split('\n').find(l=>l.startsWith('const _temProduto'));
for(const etapas of [F,['A','B']]){const r=['extrair_antes.js','extrair_novo.js'].map(f=>{const s={limpo:{intencao:'interesse',etapa_funil:'Orçamento'},log:[]};new Function('rp','_novosCand','cliVend','cat','s','_ehComercial','etapas','$','{'+linha(fs.readFileSync(f,'utf8')))({ids:[]},[],'tem pneu',[],s,true,etapas,()=>({all:()=>[]}));return (s.limpo.forcar_desqualificado?'desqualifica':'')+(s.limpo.ignorar?'descarta':'')||'segue';});
 console.log(r[1]==='segue'?'OK   ':'FALHA','| sem produto no catalogo:',r[0],'->',r[1]);}
const rg=new Function('$json','$',fs.readFileSync('regras_novo.js','utf8'))({perda_sugerida:'Perdido',output:{resumo_ia:'[Agente Secreto] x'}},()=>({first:()=>({json:{}}),all:()=>[]}))[0].json.output.resumo_ia;
console.log(/Sugestao da IA \(confirme\): avaliar mover para Perdido/.test(rg)?'OK   ':'FALHA','| sugestao aparece no resumo');
const ins=fs.readFileSync('trava.js','utf8');
for(const [nome,found,stageId,agente,esp] of [['Ganho, analise antiga manda p/ Desqualificado',{stageId:'f1-3'},'f1-5',true,'f1-3'],['Ganho, analise antiga volta p/ Orcamento',{stageId:'f1-3'},'f1-1',true,'f1-3'],['agente manda p/ Perdido',{stageId:'f1-1'},'f1-4',true,'f1-1'],['agente avanca',{stageId:'f1-0'},'f1-1',true,'f1-1'],['Aurora marca perdido a pedido',{stageId:'f1-3'},'f1-4',false,'f1-4']]){
 const r=new Function('trigger','found','$',ins+'return _stage;')(agente?{stageId,iaSummary:'[Agente Secreto] x'}:{stageId},found,()=>({all:()=>[{json:{id:'f1',etapas:F}}]}));console.log(r===esp?'OK   ':'FALHA','| gravacao:',nome,'->',r);}
