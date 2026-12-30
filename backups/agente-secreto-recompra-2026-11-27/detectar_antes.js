const _nz = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const lead = $input.first() ? $input.first().json : null;
if (!lead || !lead.id) return [];
let cf = lead.customFields;
if (typeof cf === 'string') { try { cf = JSON.parse(cf); } catch (e) { cf = null; } }
if (!cf || typeof cf !== 'object' || Array.isArray(cf)) cf = {};
const ja = new Set((Array.isArray(cf.comprovantes) ? cf.comprovantes : []).map(c => c && c.path));
const msgs = $('Buscar Mensagens Recentes').all().map(i => i.json).sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
const num = s => { const m = String(s || '').match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/); if (!m) return null; let x = m[0]; if (x.includes('.') && x.includes(',')) x = x.replace(/\./g, '').replace(',', '.'); else if (x.includes(',')) x = x.replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ''); const v = parseFloat(x); return Number.isFinite(v) ? v : null; };
// --- estado do lead ANTES desta rodada (Ganho e definitivo: novas compras somam ao valor) ---
let pre = {}; try { pre = $('Buscar Lead Existente').first().json || {}; } catch (e) {}
let etapaPre = ''; try { etapaPre = String($('Montar Contexto Classificador Etapa').first().json.etapa_atual_nome || ''); } catch (e) {}
const preGanho = !!pre.id && (/^fechado$/i.test(String(pre.status || '')) || /\bganho\b|fechad|convertid/.test(_nz(etapaPre)));
const out = []; const vistos = new Set(); let soma = 0;
const _ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
const nossos = [_ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _ler('Buscar Colaborador da Sessao', 'nome'), _ler('Contexto da Empresa', 'empresa_nome')].map(n => _nz(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
let comercial = true; try { const o = $('IA - Extrair Dados Lead').first().json; comercial = (o.output || o).conversa_comercial !== false; } catch (e) {}
for (const m of msgs) {
  if (m.sender !== 'contact' || !comercial) continue; // recibo enviado por nos = pagamento de saida; assunto pessoal nao entra
  const t = String(m.text || '');
  const _pg = _nz(t).match(/pagador ([^;)\]]+)/);
  if (_pg && nossos.some(n => { const p = _pg[1].split(/\s+/); return p.includes(n[0]) && p.includes(n[n.length - 1]); })) continue;
  const mt = t.match(/\[comprovante:([^\]\s]+)\]/);
  if (!mt) continue;
  const path = mt[1];
  if (ja.has(path) || vistos.has(path)) continue;
  vistos.add(path);
  const vm = t.match(/valor R\$\s*([\d.,]+)/);
  const g = re => { const x = t.match(re); return x ? x[1].trim() : null; };
  const valor = vm ? num(vm[1]) : null;
  if (valor && valor > 0) soma += valor;
  out.push({ json: { kind: 'comp', lead_id: lead.id, path, valor, data: g(/data ([^;)\]]+)/), pagador: g(/pagador ([^;)\]]+)/), destinatario: g(/destinatario ([^;)\]]+)/), criado_em: m.created_at || null, mensagem_id: m.wa_message_id || null, somado: preGanho && valor > 0, cf_atual: cf } });
}
// --- produtos citados que nao existem no catalogo: so marca no lead, nunca cria produto ---
let novos = []; try { const o = $('IA - Extrair Dados Lead').first().json; const oo = o.output || o; novos = (Array.isArray(oo._produtos_novos) ? oo._produtos_novos : []).map(x => String(x).trim()).filter(Boolean); } catch (e) {}
const jaNC = new Set((Array.isArray(cf.produtos_nao_cadastrados) ? cf.produtos_nao_cadastrados : []).map(_nz));
const ncNovos = novos.filter(n => !jaNC.has(_nz(n)));
// --- pagamento misto citado na conversa (ex.: R$ 90 no Pix e R$ 50 em dinheiro) ---
const FORMA = { pix: 'Pix', dinheiro: 'Dinheiro', especie: 'Dinheiro', 'cartao de debito': 'Cartao de debito', 'cartao de credito': 'Cartao de credito', debito: 'Cartao de debito', credito: 'Cartao de credito', cartao: 'Cartao', boleto: 'Boleto', transferencia: 'Transferencia' };
const FR = 'pix|dinheiro|especie|cartao de debito|cartao de credito|debito|credito|cartao|boleto|transferencia';
const jaPg = new Set((Array.isArray(cf.pagamentos) ? cf.pagamentos : []).map(p => p && p.chave));
const pgNovos = [];
for (const m of msgs) {
  const t = _nz(String(m.text || '').replace(/\[comprovante:[^\]]*\]/g, '').replace(/^\[imagem\][^\n]*comprovante de pagamento[^\n]*$/i, ''));
  if (!t || /comprovante de pagamento/.test(t)) continue;
  const achados = [];
  let x; const re1 = new RegExp('(?:r\\$\\s*(\\d[\\d.,]*)|(\\d[\\d.,]*)\\s*reais)\\s*(?:no|na|em|de|via|pelo|pela|:|-)?\\s*(' + FR + ')\\b', 'g');
  while ((x = re1.exec(t))) achados.push({ forma: FORMA[x[3]], valor: num(x[1] || x[2]) });
  const re2 = new RegExp('\\b(' + FR + ')\\s*(?:de|:|-|no valor de)?\\s*(?:r\\$\\s*(\\d[\\d.,]*)|(\\d[\\d.,]*)\\s*reais)', 'g');
  while ((x = re2.exec(t))) achados.push({ forma: FORMA[x[1]], valor: num(x[2] || x[3]) });
  const unicos = []; const seen = new Set();
  for (const a of achados) { if (!a.forma || !a.valor) continue; const k = a.forma + ':' + a.valor; if (seen.has(k)) continue; seen.add(k); unicos.push(a); }
  if (new Set(unicos.map(a => a.forma)).size < 2) continue;
  for (const a of unicos) { const chave = (m.wa_message_id || m.created_at || '') + ':' + a.forma + ':' + a.valor; if (jaPg.has(chave) || pgNovos.some(p => p.chave === chave)) continue; pgNovos.push({ chave, forma: a.forma, valor: a.valor, criado_em: m.created_at || null }); }
}
if (ncNovos.length || pgNovos.length) out.push({ json: { kind: 'meta', lead_id: lead.id, path: '-', nao_cadastrados: ncNovos, pagamentos: pgNovos, cf_atual: cf } });
if (!out.length) return [];
if (preGanho && soma > 0) { const base = Number(lead.value) || 0; out[0].json.valor_final = Math.round((base + soma) * 100) / 100; }
return out;