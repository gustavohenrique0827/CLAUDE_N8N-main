const code=require('fs').readFileSync(__dirname+'/montar_aviso.js','utf8');
const run=card=>new Function('$','$input',code)(()=>({first:()=>({json:{empresa:'LocServ',empresa_id:'x',alias:'locserv',trecho:'sou da locserv'}})}),{first:()=>({json:card})});
console.log(run({id:'1',company:'Locserv'}).length, run({}).length, run({id:'2',company:''})[0].json.date, run({id:'2'})[0].json.title);
