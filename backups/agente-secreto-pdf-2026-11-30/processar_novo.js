const texto = String(($json.text || '')).trim();
const _n = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const t = _n(texto);
// Comprovante de pagamento em PDF (texto digital do banco): detecta, le o valor pago e marca no formato padrao.
const ehConhecido = /comprovante de (pix|transferencia|pagamento|ted|doc|deposito)|pagamento (efetuado|realizado|concluido)|transferencia (efetuada|realizada|concluida)|pix (enviado|realizado)|recibo de pagamento|comprovante de operacao/.test(t);
// Outros modelos vistos em conversas reais: "Comprovante do Pix", "Comprovante pagamento Pix" (Sicredi),
// "Compra aprovada" do link de pagamento e "Confirmacao de operacao" (Bradesco). So documento curto, que nao seja orcamento ou nota.
const plano = t.replace(/\s+/g, ' ');
const outroModelo = !ehConhecido && plano.length < 5000
  && !/documento auxiliar|nao comprova pagamento|\borcamento\b|\bproposta\b|nota fiscal|\bdanfe\b|\bcontrato\b/.test(plano)
  && (/comprovante (do |da )?(pix|transferencia)\b|comprovante (de )?pagamento\b|comprovante de pagamento/.test(plano)
    || (/(compra|pagamento|transacao) aprovad[oa]/.test(plano) && /vendido por|parcelamento|pagamento processado|\bnsu\b|codigo de autorizacao/.test(plano))
    || (/confirmacao de operacao/.test(plano) && /dados (da transferencia|de quem recebeu)|instituicao destino/.test(plano)))
  && /r\$\s*\d/.test(plano);
const ehComp = ehConhecido || outroModelo;
const naoConcl = /pagamento (agendado|pendente|nao (realizado|efetuado)|recusado)|(pix|transferencia|pagamento) agendad[oa]|agendado para|status:?\s*(agendad|pendente|recusad|negad|falh|nao efetuad)/.test(t);
let marca = '';
if (ehComp && !naoConcl) {
  const AMT = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{2})?|\\d+,\\d{2})';
  const labels = ['valor\\s+(?:efetivamente\\s+)?pago', 'valor\\s+(?:da\\s+|do\\s+)?(?:transferencia|transferido|pix|pagamento|operacao|total|liquido)', 'valor'];
  let achado = null;
  for (const lb of labels) {
    const m = new RegExp(lb + '[^\\d\\n]{0,40}?(?:r\\$\\s*)?' + AMT).exec(t);
    if (m) { achado = m[m.length - 1]; break; }
  }
  if (!achado) { const m = new RegExp('r\\$\\s*' + AMT).exec(t); if (m) achado = m[1]; }
  let num = null;
  if (achado) {
    let s = achado;
    if (s.includes('.') && s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    else s = s.replace(/\./g, '');
    const v = parseFloat(s);
    if (Number.isFinite(v) && v > 0 && v < 10000000) num = v;
  }
  if (num !== null) { const p = num.toFixed(2).split('.'); marca = 'COMPROVANTE DE PAGAMENTO - valor R$ ' + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + p[1] + ' (documento PDF). '; }
  else marca = 'COMPROVANTE DE PAGAMENTO - valor nao legivel (documento PDF). ';
}
return [{ json: { texto_documento: marca + texto } }];