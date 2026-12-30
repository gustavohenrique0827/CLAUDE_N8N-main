// PDF que e so imagem (foto ou escaneado): tira a imagem de dentro do arquivo para a mesma leitura das fotos.
const item = $input.first();
let imagemBase64 = '';
try {
  const buf = await this.helpers.getBinaryDataBuffer(0, 'data');
  // O n8n nao deixa descompactar aqui: le foto JPEG e imagem que ja esta no formato PNG dentro do PDF.
  const CRC = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
  const bloco = (tipo, dados) => {
    const corpo = Buffer.concat([Buffer.from(tipo, 'latin1'), dados]);
    let c = 0xffffffff; for (let i = 0; i < corpo.length; i++) c = CRC[(c ^ corpo[i]) & 255] ^ (c >>> 8);
    const tam = Buffer.alloc(4); tam.writeUInt32BE(dados.length);
    const fim = Buffer.alloc(4); fim.writeUInt32BE((c ^ 0xffffffff) >>> 0);
    return Buffer.concat([tam, corpo, fim]);
  };
  let melhor = null;
  let p = 0;
  while ((p = buf.indexOf('stream', p)) !== -1) {
    if (buf.slice(Math.max(0, p - 3), p).toString('latin1') === 'end') { p += 6; continue; }
    let ini = p + 6; if (buf[ini] === 13) ini++; if (buf[ini] === 10) ini++;
    const fim = buf.indexOf('endstream', ini); if (fim === -1) break;
    const cab = buf.lastIndexOf('obj', p);
    const dic = buf.slice(Math.max(0, cab, p - 3000), p).toString('latin1');
    p = fim + 9;
    if (!/\/Subtype\s*\/Image/.test(dic)) continue;
    const w = Number((dic.match(/\/Width\s+(\d+)(?!\s+\d+\s+R)/) || [])[1] || 0);
    const h = Number((dic.match(/\/Height\s+(\d+)(?!\s+\d+\s+R)/) || [])[1] || 0);
    if (!w || !h || w < 200 || h < 200 || w * h > 40000000) continue; // logos e enfeites ficam de fora
    let dados = buf.slice(ini, fim);
    let saida = null; let cores = 3;
    try {
      if (/\/DCTDecode/.test(dic)) {
        if (dados[0] !== 0xff || dados[1] !== 0xd8) continue;
        const f = dados.lastIndexOf(Buffer.from([0xff, 0xd9]));
        saida = f > 0 ? dados.slice(0, f + 2) : dados;
        if (/\/DeviceGray/.test(dic)) cores = 1;
      } else if (/\/FlateDecode/.test(dic) && /\/BitsPerComponent\s+8\b/.test(dic) && Number((dic.match(/\/Predictor\s+(\d+)/) || [])[1] || 1) >= 10) {
        cores = Number((dic.match(/\/Colors\s+(\d+)/) || [])[1] || 1);
        if (cores !== 1 && cores !== 3) continue;
        while (dados.length && (dados[dados.length - 1] === 10 || dados[dados.length - 1] === 13)) dados = dados.slice(0, -1);
        const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = cores === 3 ? 2 : 0;
        saida = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ih), bloco('IDAT', dados), bloco('IEND', Buffer.alloc(0))]);
      }
    } catch (e) { continue; }
    if (!saida || saida.length > 8000000) continue;
    const nota = w * h * (cores === 1 ? 1 : 2); // a mascara cinza tem o mesmo tamanho da foto: prefere a colorida
    if (!melhor || nota > melhor.nota) melhor = { nota, saida };
  }
  if (melhor) imagemBase64 = melhor.saida.toString('base64');
} catch (e) {}
return [{ json: { imagemBase64 }, binary: item.binary }];
