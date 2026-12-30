const fs=require('fs');
const code=fs.readFileSync('extrair.js','utf8');
const OLD="if (_ehComercial && _semSinalDeProduto) { const _nzEt";
const NEW="if (_ehComercial && _semSinalDeProduto && cat.length >= 10) { const _nzEt";
console.log('ocorrencias do trecho:', code.split(OLD).length-1);
const novo=code.replace(OLD,NEW);
new (Object.getPrototypeOf(async function(){}).constructor)(novo); console.log('sintaxe do codigo novo: ok');
const linha=c=>c.split('\n').find(l=>l.startsWith('const _temProduto'));
for (const [versao,c] of [['antes',code],['depois',novo]]) for (const [caso,nCat,comercial,intencao,ids] of [
 ['catalogo 1 produto, comercial sem produto',1,true,'quer_proposta',[]],
 ['catalogo 50 produtos, comercial sem produto',50,true,'quer_proposta',[]],
 ['catalogo 1 produto, nao comercial',1,false,'nenhuma',[]],
 ['catalogo 1 produto, com produto',1,true,'interesse',['x']]]) {
  const s={limpo:{intencao,etapa_funil:'Orçamento'},log:[]};
  const cat=Array.from({length:nCat},(_,i)=>({name:'PRODUTO TESTE '+i}));
  new Function('rp','_novosCand','cliVend','cat','s','_ehComercial','etapas','{' + linha(c))({ids},[],'tem camisa do flamengo',cat,s,comercial,['Novo Lead','Orçamento','Desqualificado']);
  console.log(versao.padEnd(6),'|',caso.padEnd(45),'| ignorar',s.limpo.ignorar,'| desqualifica',!!s.limpo.forcar_desqualificado,'| etapa',s.limpo.etapa_funil);
}
