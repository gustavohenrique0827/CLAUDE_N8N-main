const fs = require('fs');
function h(s) { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(16).padStart(8, '0') + ':' + s.length; }
const w = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).workflow;
const antes = w.nodes.find(n => n.name === 'Processar Texto do Documento').parameters.jsCode;
const novoArq = fs.readFileSync('processar_novo.js', 'utf8');
const arqAntes = fs.readFileSync('processar_antes.js', 'utf8');
const de = antes.split('\n').find(l => l.startsWith('const ehComp ='));
const i = novoArq.indexOf('const ehConhecido'), f = novoArq.indexOf('const ehComp = ehConhecido || outroModelo;');
const para = novoArq.slice(i, f) + 'const ehComp = ehConhecido || outroModelo;';
const depois = antes.split(de).join(para);
console.log('antes', h(antes)); console.log('depois', h(depois));
console.log('imagem', h(fs.readFileSync('imagem_do_pdf.js', 'utf8').replace(/\n$/, '')));
console.log('igual ao testado', depois.replace(/\n$/, '') === novoArq.replace(/\n$/, ''));
