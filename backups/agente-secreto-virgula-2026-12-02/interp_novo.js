const r = $input.first().json;
const bruto = (r && r.message && typeof r.message.content === 'string') ? r.message.content.trim() : '';
let o = null;
try { o = JSON.parse(bruto); } catch (e) { const m = bruto.match(/\{[\s\S]*\}/); if (m) { try { o = JSON.parse(m[0]); } catch (e2) {} } }
if (!o || typeof o !== 'object') return [{ json: { texto_imagem: bruto } }];
const limpa = s => String(s || '').replace(/\s+/g, ' ').trim();
const desc = limpa(o.descricao);
if (o.tipo !== 'comprovante_pagamento') return [{ json: { texto_imagem: desc } }];
// Valor do comprovante -> numero -> "R$ 1.250,00" (formato fixo que o extrator le depois).
let num = null;
const _fonte = /\d/.test(limpa(o.valor)) ? limpa(o.valor) : (limpa(o.descricao).match(/r\$\s*\d[\d.,]*/i) || [''])[0];
const m = _fonte.replace(/r\$\s*/gi, '').match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/);
if (m) {
  let s = m[0];
  if (s.includes('.') && s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const v = parseFloat(s);
  if (Number.isFinite(v) && v > 0 && v < 10000000) num = v;
}
let t = 'COMPROVANTE DE PAGAMENTO - valor ';
if (num !== null) { const p = num.toFixed(2).split('.'); t += 'R$ ' + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + p[1]; }
else t += 'nao legivel';
const det = [];
// Numero sem virgula nem ponto ("29345") e leitura quebrada: nao vira valor; so a conversa pode confirmar.
const _cru = _fonte.replace(/r\$\s*/gi, '').trim();
if (/^\d{4,9}$/.test(_cru)) { t = 'COMPROVANTE DE PAGAMENTO - valor nao legivel'; det.push('lido sem virgula ' + _cru); }
if (limpa(o.data)) det.push('data ' + limpa(o.data));
if (limpa(o.pagador)) det.push('pagador ' + limpa(o.pagador));
if (limpa(o.destinatario)) det.push('destinatario ' + limpa(o.destinatario));
if (det.length) t += ' (' + det.join('; ') + ')';
if (desc) t += '. ' + desc;
return [{ json: { texto_imagem: t } }];