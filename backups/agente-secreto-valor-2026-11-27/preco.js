// Preco informado pelo VENDEDOR (ultimos 3 dias): so preenche quando existe UM preco claro; varias opcoes ou preco condicional = em branco.
const _precoDoVendedor = msgs => {
  const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const num = s => { let x = String(s); if (x.includes(',')) x = x.replace(/[.]/g, '').replace(',', '.'); else if (/^[0-9]{1,3}([.][0-9]{3})+$/.test(x)) x = x.replace(/[.]/g, ''); return Math.round(parseFloat(x) * 100) / 100; };
  const M = '([0-9]{1,3}(?:[.][0-9]{3})+(?:,[0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)';
  const regras = [
    new RegExp('r[$] *' + M, 'g'),
    new RegExp(M + ' *reais', 'g'),
    new RegExp('\\b(?:fica|ficou|ficaria|ficam|sai por|saindo por|valor(?: e| de| fica)?|total(?: de| e)?|por apenas)[ :]*(?:r[$] *)?' + M + '(?![0-9.,]* *(?:%|x\\b|min|hora|h\\b|dia|km|metro|m\\b|cm|mm|watt|w\\b|un|peca|pessoa|vez|ano|mes))', 'g'),
    /\b(?:deu|foi) *(?:r[$] *)?([0-9]+[.,][0-9]{2})/g,
    /^ *(?:\[audio\] *)?(?:r[$] *)?([0-9]{1,3}(?:[.][0-9]{3})*[.,][0-9]{2}|[0-9]+[.,][0-9]{2}) *[$]? *(?:reais)?[.!]? *$/g,
    /(?<![0-9.,\/:-])([0-9]{2,}(?:[.][0-9]{3})*,(?:00|50|90|99)|[0-9]{2,}[.](?:00|90|99))(?![0-9\/:-]|[.,][0-9])/g
  ];
  const CONDICIONAL = /a partir|a parte de|por pessoa|\bcada\b|ingresso|unidade|por hora|por metro|o metro|parcel|[0-9] *x\b|\bx de\b|entrada|\bsinal\b|\bfalta|saldo|troco|frete|entrega|despach|\btaxa\b|\bentre\b|%|\bmil\b|mensal|por mes|\/mes/;
  const valores = new Set(); let condicional = false;
  for (const m of msgs) {
    if (!m || m.sender === 'contact') continue;
    if (m.created_at && Date.now() - new Date(m.created_at).getTime() > 3 * 86400000) continue;
    let t = nz(m.text).replace(/\s+/g, ' ').trim();
    if (/^\[(imagem|documento|video)|comprovante|recibo/.test(t)) continue;
    t = t.replace(/([0-9]+) *reais e ([0-9]{2}) centavos/g, '$1,$2 reais');
    t = t.replace(/(?:r[$] *)?[0-9]+[.,][0-9]{2}[$]? *(?:reais)?,? *por *(?:apenas *)?(?:r[$] *)?([0-9]+(?:[.,][0-9]{2})?)/g, ' fica $1 ');
    const achados = [];
    for (const r of regras) for (const x of t.matchAll(r)) { const v = num(x[1]); if (v >= 5 && v < 1000000) achados.push(v); }
    if (!achados.length) continue;
    if (CONDICIONAL.test(t)) condicional = true;
    achados.forEach(v => valores.add(v));
  }
  if (condicional || valores.size > 1) return { estado: 'varios' };
  return valores.size === 1 ? { estado: 'unico', valor: [...valores][0] } : { estado: 'nenhum' };
};
