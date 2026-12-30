const fs = require('fs');
const { usuariosDaConversa } = new Function(fs.readFileSync(__dirname + '/detectar.js', 'utf8') + '; return { usuariosDaConversa };')();
const c = (text, i = 2) => ({ sender: 'contact', text, created_at: '2026-01-0' + i });
const v = (text, i = 1) => ({ sender: 'me', text, created_at: '2026-01-0' + i });
const P = v('Quantas pessoas vão usar o sistema?');
const casos = [
  [[c('Somos 5 vendedores aqui')], 5], [[c('seria pra 3 usuários')], 3], [[c('somos três vendedoras')], 3],
  [[c('eu e mais 2 vendedores')], 3], [[c('só eu vou usar mesmo')], 1], [[c('quanto fica pra 10 usuários?')], 10],
  [[c('de 3 a 5 vendedores')], 5], [[c('somos 4 pessoas na equipe')], 4],
  [[P, c('5')], 5], [[P, c('somos 3')], 3], [[P, c('só eu')], 1], [[P, c('eu e mais 3')], 4], [[P, c('umas 6 pessoas')], 6],
  [[c('5')], 0], [[c('preciso contratar 2 vendedores')], 0], [[c('preciso de um vendedor')], 0],
  [[c('quero adicionar mais 2 usuários')], 0], [[c('vieram 2 pessoas na loja')], 0], [[c('quanto é por usuário?')], 0],
  [[v('O plano de 5 usuários é o mais vendido')], 0], [[c('tenho 500 usuários no meu app')], 0],
  [[P, c('300 leads por mês')], 0], [[P, c('2 mil')], 0], [[P, c('10h pode ser?')], 0], [[P, c('R$ 500')], 0],
  [[c('somos 3 vendedores', 1), c('na verdade vão ser 5 usuários', 3)], 5],
];
let falhas = 0;
for (const [msgs, esperado] of casos) { const r = usuariosDaConversa(msgs); if (r !== esperado) { falhas++; console.log('FALHA', msgs.map(m => m.text).join(' | '), 'esperado', esperado, 'veio', r); } }
console.log(casos.length - falhas, 'de', casos.length); process.exit(falhas ? 1 : 0);
