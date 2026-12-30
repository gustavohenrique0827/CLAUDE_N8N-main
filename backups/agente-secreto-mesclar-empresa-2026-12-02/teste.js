const code=require('fs').readFileSync(__dirname+'/decidir.js','utf8');
const SPY='27ef95ee-84dd-499e-9f25-cd9baecb5fe4';
const run=(phone,{tenant=SPY,users,cards,pess=[],nome='Fulano'}={})=>{
 const d={'Montar Lead':[{lead:{},simular:false}],'Preparar Dados':[{tenant_id:tenant,phone,nome}],'Buscar Usuarios':users,'Buscar Empresas':[{id:'c',name:'Casa São Paulo Sports'},{id:'l',name:'LocServ'}],'Buscar Cards Ganhos':cards,'Buscar Pessoas dos Cards':pess};
 const $=n=>({first:()=>({json:d[n][0]}),all:()=>d[n].map(json=>({json}))});
 return new Function('$',code)($)[0].json.vinculo?.lead_id||null;};
const u=[{tenant_id:'c',phone:'+5511988880001'},{tenant_id:'c',phone:'11 98888-0002'},{tenant_id:'l',phone:'11988880003'},{tenant_id:SPY,phone:'11988880009'}];
const cards=[{id:'H',company:'CASA SAO PAULO',phone:'+55 22 97777-0000'},{id:'R',company:'Locserv',phone:'+5511966660000'}];
const t=(n,a,b)=>console.log((a===b?'ok ':'FALHA ')+n,a);
t('nome da empresa',run('+5511988880001',{users:u,cards}),'H');
t('outro usuario ja no card',run('+5511988880001',{users:u,cards:[{id:'H',company:''}],pess:[{lead_id:'H',telefone:'(11) 98888-0002'}]}),'H');
t('sem 9o digito',run('+551188880003',{users:u,cards}),'R');
t('desconhecido',run('+5511955550000',{users:u,cards}),null);
t('outro tenant',run('+5511988880001',{tenant:'c',users:u,cards}),null);
t('dois cards',run('+5511988880001',{users:u,cards:[...cards,{id:'X',company:'Casa Sao Paulo Sports'}]}),null);
t('usuario de 2 empresas',run('+5511988880001',{users:[...u,{tenant_id:'l',phone:'11988880001'}],cards}),null);
t('equipe SPY',run('+5511988880009',{users:[...u,{tenant_id:'c',phone:'11988880009'}],cards}),null);
t('sem card ganho',run('+5511988880001',{users:u,cards:[]}),null);
