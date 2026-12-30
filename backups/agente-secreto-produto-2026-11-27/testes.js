const fs = require('fs');
const carrega = f => { const c = fs.readFileSync(f, 'utf8'); const i = c.indexOf('// ---- Resolver produtos'); const j = c.indexOf('// ---- Fill-only-missing'); return new Function(c.slice(i, j) + 'return resolverProdutos;')(); };
const A = carrega('extrair_antes.js'), N = carrega('extrair_novo.js');
const cat = nomes => nomes.map((name, i) => ({ id: 'p' + i, name }));
const BERM = cat(['-BERMUDA MASCULINA NEW BALANCE ACCELERATE 7 PRETO-']);
const NFC = cat(['Black Explosiva','Curso de Formação de Liderança','Curso de Formação de Vendedores','IA para Negócios','Impacto Empresarial','Jantar de Negócios','Planejamento Estratégico','Workshop Empresa Lucrativa','Workshop Liderança 10x']);
const SPY = cat(['Criação de landing page','Implementação S.P.Y. | 3 usuários','S.P.Y. | 3 usuários','S.P.Y. | Módulo Chatbot','S.P.Y. | Módulo Varejo','Trafego Pago | Mensal','S.P.Y. | Agente Closer']);
const TNP = cat(['Pista de Boliche - Dia Útil (por hora)','Pista de Boliche - Fim de Semana (por hora)']);
let ok = 0, total = 0;
const caso = (nome, catalogo, texto, esperado) => { const a = A(catalogo, texto, [''], []).ids.length, n = N(catalogo, texto, [''], []).ids; const nomes = n.map(id => catalogo.find(p => p.id === id).name); const p = esperado === null ? n.length === 0 : JSON.stringify(nomes) === JSON.stringify(esperado); total++; ok += p; console.log(p ? 'OK   ' : 'FALHA', '|', a ? 'marcava' : 'nada   ', '->', nomes.join(' + ').slice(0, 45) || 'nada', '|', nome); };
for (const t of ['Me manda os modelos de meiao azul','Quanto está o preço da camisa feminina do Vasco','Vcs tem chuteira masculina de futsal','Tênis feminino da Asics','Vc tem camiseta do Vasco Masculino M','precisava de uma camiseta masculina tamanho M','comprou 1 tênis Vans e o tamanho n deu','tira de material preto com listras laranjas, mini band','Tem calça masculina da adidas?','camisa do Brasil Masculina GG','Tem blusa do grêmio? Feminina','Manda o preto','tem chuteira new balance?']) caso(t, BERM, t, null);
caso('pede bermuda', BERM, 'tem bermuda masculina?', [BERM[0].name]);
caso('pede bermudas (plural)', BERM, 'quais bermudas voces tem', [BERM[0].name]);
caso('nome completo', BERM, 'quero a bermuda masculina new balance accelerate 7 preto', [BERM[0].name]);
let iguais = 0, n = 0;
for (const [c, textos] of [[NFC, ['quero saber do impacto empresarial','empresa lucrativa','workshop empresa lucrativa em palmas','planejamento estrategico','vou no jantar de negocios','formacao de vendedores','ia para negocios','black explosiva','lideranca']], [SPY, ['quero uma landing page','modulo chatbot','trafego pago mensal','agente closer','implementacao para 3 usuarios','modulo varejo']], [TNP, ['pista fim de semana','quanto a hora em dia util','boliche']]]) for (const t of textos) { n++; const x = JSON.stringify(A(c, t, [''], []).ids), y = JSON.stringify(N(c, t, [''], []).ids); if (x === y) iguais++; else console.log('DIFERENTE |', t, x, y); }
console.log('Casa SP:', ok + '/' + total, '| outros catalogos com resultado igual ao anterior:', iguais + '/' + n);
