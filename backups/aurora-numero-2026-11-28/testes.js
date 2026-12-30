const fs = require('fs');
const code = fs.readFileSync(__dirname + '/equipe.js', 'utf8');
function rodar(telefone, usuarios = [], colabs = [], tenant = 't1') {
  const nos = { 'Quando Chamado (Sub-workflow)': [{ tenant_id: tenant, telefone }], 'Buscar Usuarios': usuarios, 'Buscar Colaboradores': colabs };
  const $ = n => { const v = nos[n].map(json => ({ json })); return { first: () => v[0], all: () => v }; };
  return new Function('$', code)($)[0].json.encontrado;
}
let ok = 0, f = 0; const c = (n, o, e) => { if (o === e) ok++; else { f++; console.log('FALHOU', n, o, e); } };
const U = phone => [{ name: 'Fulano', phone }];
const FONE = '+55639200-1234';
for (const p of ['(63) 99200-1234', '63992001234', '5563992001234', '+55 63 9200-1234', '6392001234', '992001234', '92001234']) c('bate ' + p, rodar(FONE, U(p)), true);
c('colaborador', rodar(FONE, [], [{ nome: 'X', phone: '63992001234', status: 'Ativo' }]), true);
c('colaborador sem status', rodar(FONE, [], [{ nome: 'X', phone: '63992001234' }]), true);
c('colaborador inativo', rodar(FONE, [], [{ nome: 'X', phone: '63992001234', status: 'Inativo' }]), false);
c('outro DDD', rodar(FONE, U('(11) 99200-1234')), false);
c('outro numero', rodar(FONE, U('(63) 99200-1235')), false);
c('DDD 55 sem pais', rodar('+55559200-1234', U('(55) 99200-1234')), true);
c('sem telefone na equipe', rodar(FONE, [{}], [{}]), false);
c('telefone curto', rodar('123', U('123')), false);
c('contato vazio', rodar('', U('63992001234')), false);
c('sem empresa', rodar(FONE, U('63992001234'), [], ''), false);
c('erro na consulta', rodar(FONE, [{ error: 'x' }], [{ error: 'y' }]), false);
for (const p of ['+55639300-4799', '556393004799', '5563993004799', '(63) 99300-4799', '6393004799']) c('numero da Aurora ' + p, rodar(p), true);
c('Aurora mesmo sem ninguem na equipe', rodar('556393004799', [{}], [{ error: 'x' }]), true);
c('mesmo final, outro DDD', rodar('+55 11 99300-4799'), false);
c('final parecido', rodar('+55 63 9300-4798'), false);
console.log(ok, 'ok,', f, 'falhas'); process.exit(f ? 1 : 0);
