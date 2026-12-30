const code=require('fs').readFileSync(__dirname+'/preparar.js','utf8');
const m=(lead_id,nome)=>({lead_id,tenant_id:'t',name:'L'+lead_id,phone:'+55',seller:'V',customFields:{indicacao:{nome}}});
const d={'Marcar Indicacao':[m('1','Ana'),m('2','ana'),m('3','Bia'),m('4','Caio'),m('5','Duda')],'Todas Indicacoes':[{tenant_id:'t',lead_id:'3'}],'Todos Parceiros':[{tenant_id:'t',name:'Caio',id:'c',code:'c-1'},{tenant_id:'t',name:'Duda',arquivado_em:'x'}]};
const r=new Function('$',code)(n=>({all:()=>d[n].map(json=>({json}))}))[0].json;
console.log(r.afiliados.map(a=>a.name), r.indicacoes.map(i=>i.lead_id+':'+i.referrer_name), r.indicacoes[0].affiliate_id===r.indicacoes[1].affiliate_id, r.afiliados[0].code);
