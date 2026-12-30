const fs = require('fs');
const le = f => JSON.parse(fs.readFileSync(f, 'utf8')).workflow;
const antes = le(__dirname + '/fluxo-antes.json'), agora = le(process.argv[2]);
console.log('versao', agora.versionId, 'no ar', agora.activeVersionId);
const nos = w => Object.fromEntries(w.nodes.map(n => [n.name, JSON.stringify([n.parameters, n.credentials || null])]));
const a = nos(antes), b = nos(agora);
console.log('novos', Object.keys(b).filter(k => !a[k]), 'alterados', Object.keys(a).filter(k => a[k] !== b[k]));
for (const n of agora.nodes.filter(n => !a[n.name])) console.log(n.name, n.credentials ? Object.values(n.credentials)[0].name : '-', n.onError);
// roda o codigo que ficou no fluxo com os mesmos testes
const det = n => agora.nodes.find(x => x.name === n).parameters.jsCode;
const usuarios = new Function(det('Montar Usuarios do Lead').split('// So na empresa SPY')[0] + '; return usuariosDaConversa;')();
fs.writeFileSync(__dirname + '/montar.js', det('Montar Usuarios do Lead'));
fs.writeFileSync(__dirname + '/juntar.js', det('Juntar Usuarios ao Lead'));
fs.writeFileSync(__dirname + '/detectar.js', det('Montar Usuarios do Lead').split('\n// So na empresa SPY')[0]);
console.log(Object.keys(agora.connections).filter(k => /Usuarios|Campos do Lead|Buscar Lead Apos/.test(k)).map(k => k + ' -> ' + agora.connections[k].main[0].map(x => x.node).join(', ')));
