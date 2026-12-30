// uso: node testes_imagem.js pasta_com_pdfs  (grava a imagem extraida ao lado de cada PDF)
const fs = require('fs'); const path = require('path');
const AsyncF = Object.getPrototypeOf(async function () {}).constructor;
const codigo = fs.readFileSync(path.join(__dirname, 'imagem_do_pdf.js'), 'utf8');
const rodar = async (buf) => (await new AsyncF('$input', 'require', 'Buffer', codigo).call(
  { helpers: { getBinaryDataBuffer: async () => { if (!buf) throw new Error('sem arquivo'); return buf; } } },
  { first: () => ({ binary: { data: {} } }) }, () => { throw new Error('bloqueado no n8n'); }, Buffer))[0].json.imagemBase64;
(async () => {
  const D = process.argv[2];
  const esperado = { 'sips_jpg.pdf': 1, 'sips_png.pdf': 1, 'dct.pdf': 1, 'flate_dct.pdf': 0, 'flate.pdf': 0, 'flate_pred.pdf': 1, 'logo.pdf': 0, 'so_texto.pdf': 0, 'lixo.pdf': 0 };
  let falhas = 0;
  for (const [f, tem] of Object.entries(esperado)) {
    const b = Buffer.from(await rodar(fs.readFileSync(path.join(D, f))), 'base64');
    const tipo = !b.length ? 'nada' : b[0] === 0xff ? 'jpg' : b[0] === 137 ? 'png' : 'estranho';
    if (b.length) fs.writeFileSync(path.join(D, f + '.' + tipo), b);
    const okk = tem ? tipo === 'jpg' || tipo === 'png' : tipo === 'nada'; if (!okk) falhas++;
    console.log(okk ? 'ok ' : 'FALHOU', f, tipo, b.length);
  }
  const semA = await rodar(null); console.log(semA === '' ? 'ok ' : 'FALHOU', 'sem arquivo');
  process.exit(falhas ? 1 : 0);
})();
