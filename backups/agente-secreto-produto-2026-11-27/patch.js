const fs = require('fs');
const trocas = [
 ["function resolverProdutos(catalogo, textoCliente, camposModelo, idsModelo) {",
  "const _ATRIB = new Set('masculino masculina feminino feminina unissex infantil adulto adulta juvenil preto preta branco branca azul verde vermelho vermelha amarelo amarela rosa cinza roxo roxa laranja marrom bege dourado dourada prata tamanho modelo original premium basico basica novo nova unidade pack'.split(' '));" + String.fromCharCode(10) +
  "// Item de varejo (nome com cor/genero ou todo em maiusculas) so vale se o tipo da peca (1a palavra) ou o nome inteiro for dito: cor, genero ou marca sozinhos nao bastam." + String.fromCharCode(10) +
  "const _bateItem = (nome, tCli, tMod, textoCliente, campos) => { const t = toks(nome); const varejo = t.some(x => _ATRIB.has(x)) || (String(nome) === String(nome).toUpperCase() && /[A-Z]{4}/.test(nome)); if (!varejo) return true; const nn = norm(nome); if (nn.length >= 6 && (norm(textoCliente).includes(nn) || norm(campos.join(' ')).includes(nn))) return true; const tipo = t.find(x => !_ATRIB.has(x)); return !!tipo && (tCli.includes(tipo) || tMod.includes(tipo)); };" + String.fromCharCode(10) +
  "function resolverProdutos(catalogo, textoCliente, camposModelo, idsModelo) {"],
 ["if (freq[t] !== 1) return;", "if (freq[t] !== 1 || _ATRIB.has(t)) return;"],
 ["}).filter(x => x.s > 0).sort((a, b) => b.s - a.s);", "}).filter(x => x.s > 0 && _bateItem(x.name, textoCli, textoMod, textoCliente, camposModelo)).sort((a, b) => b.s - a.s);"]
];
let c = fs.readFileSync('extrair_antes.js', 'utf8');
for (const [de, para] of trocas) { const p = c.split(de); if (p.length !== 2) throw new Error('trecho ' + (p.length - 1) + 'x: ' + de.slice(0, 50)); c = p.join(para); }
fs.writeFileSync('extrair_novo.js', c);
const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16) + ':' + s.length; };
new (Object.getPrototypeOf(async function(){}).constructor)(c); console.log('sintaxe ok | esperado', h(c));
