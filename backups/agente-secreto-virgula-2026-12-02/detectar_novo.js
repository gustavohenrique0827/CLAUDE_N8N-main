const _nz = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const lead = $input.first() ? $input.first().json : null;
if (!lead || !lead.id) return [];
let cf = lead.customFields;
if (typeof cf === 'string') { try { cf = JSON.parse(cf); } catch (e) { cf = null; } }
if (!cf || typeof cf !== 'object' || Array.isArray(cf)) cf = {};
const msgs = $('Buscar Mensagens Recentes').all().map(i => i.json).sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
const num = s => { const m = String(s || '').match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/); if (!m) return null; let x = m[0]; if (x.includes('.') && x.includes(',')) x = x.replace(/\./g, '').replace(',', '.'); else if (x.includes(',')) x = x.replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ''); const v = parseFloat(x); return Number.isFinite(v) ? v : null; };
// --- estado do lead ANTES desta rodada (Ganho e definitivo: novas compras somam ao valor) ---
let pre = {}; try { pre = $('Buscar Lead Existente').first().json || {}; } catch (e) {}
let etapaPre = ''; try { etapaPre = String($('Montar Contexto Classificador Etapa').first().json.etapa_atual_nome || ''); } catch (e) {}
const preGanho = !!pre.id && (/^fechado$/i.test(String(pre.status || '')) || /\bganho\b|fechad|convertid/.test(_nz(etapaPre)));
const out = [];
const _ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
const nossos = [_ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _ler('Buscar Colaborador da Sessao', 'nome'), _ler('Contexto da Empresa', 'empresa_nome')].map(n => _nz(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
let comercial = true; try { const o = $('IA - Extrair Dados Lead').first().json; comercial = (o.output || o).conversa_comercial !== false; } catch (e) {}
// Prova de pagamento: só foto ou arquivo enviado pelo cliente que seja um comprovante. Texto sozinho não vale.
const _provaArquivo = texto => {
  const t = String(texto || '').replace(/\s+/g, ' ');
  if (/pix agendado|pagamento agendado|agendamento (de|do) (pix|pagamento|transferencia)|comprovante de agendamento/.test(t)) return false;
  if (/\[comprovante:/.test(t)) return true;
  if (!/^\[(imagem|documento)/.test(t)) return false;
  if (/\] ?comprovante de pagamento - valor/.test(t)) return true;
  return /comprovante (de |do )?(pagamento|pix|transferencia|transacao)|comprovante bb|pix (enviado|realizado)|transferencia (realizada|enviada)/.test(t)
    && /r\$ ?\d/.test(t) && !/nao comprova pagamento|documento auxiliar|orcamento/.test(t);
};

// --- compras: cada comprovante do cliente conta uma vez e o card mostra a soma ---
const ATIVACAO = '2026-11-27T22:22:00Z'; // em lead que ja era Ganho, so soma comprovante recebido a partir daqui
let espiao = false; try { espiao = $('Validar Transicao Etapa').first().json.espiao_lock === true; } catch (e) {}
let ganhoAgora = /^fechado$/i.test(String(lead.status || ''));
try { const c = $('Montar Contexto Classificador Etapa').first().json; const sid = String(lead.stageId || ''); if (c.funil_id_escolhido && sid.startsWith(c.funil_id_escolhido + '-')) ganhoAgora = ganhoAgora || /\bganho\b|\bganha\b|fechad|convertid/.test(_nz((c.etapas_funil || [])[Number(sid.slice(c.funil_id_escolhido.length + 1))])); } catch (e) {}
const registrados = (Array.isArray(cf.comprovantes) ? cf.comprovantes : []).filter(Boolean);
const jaPagou = preGanho || registrados.some(c => c.origem === 'agente_secreto');
// Pagamento devolvido ou enviado por engano não conta: cada aviso anula o último comprovante do cliente antes dele (até 48h).
const DEVOLVE = /estorn|reembols|devolv\w* (o |meu |seu |esse |este )?(dinheiro|valor|pix)/;
const ENGANO = /\b(passei|mandei|enviei|fiz|depositei|paguei|transferi)( o| esse| um)?( pix| pagamento| dinheiro| valor)? errado|(pix|pagamento|transferencia|dinheiro)[^.!?]{0,25}\b(errado|por engano)/;
const anulados = new Set();
{
  const recibos = msgs.filter(m => m.sender === 'contact' && _provaArquivo(_nz(m.text).replace(/\s+/g, ' ')));
  for (const m of msgs) {
    const t = _nz(m.text).replace(/\s+/g, ' ');
    if (/^\[(imagem|documento)/.test(t) || /\b(nao|sem)\b[^.!?]{0,20}(estorn|reembols|devolv)/.test(t)) continue;
    if (!(DEVOLVE.test(t) || (m.sender === 'contact' && ENGANO.test(t)))) continue;
    const quando = new Date(m.created_at || 0).getTime();
    const alvo = recibos.filter(r => { const x = new Date(r.created_at || 0).getTime(); return x <= quando + 60000 && quando - x <= 172800000; }).pop();
    if (alvo) anulados.add(alvo.wa_message_id || alvo.id);
  }
}
const valorDe = t => {
  const sv = t.match(/lido sem virgula (\d{4,9})/);
  if (sv) { const n = Number(sv[1]); const ditos = new Set(); for (const m of msgs) { if (_provaArquivo(_nz(m.text).replace(/\s+/g, ' '))) continue; for (const x of String(m.text || '').matchAll(/r\$ ?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{2}))?(?!\d)/gi)) ditos.add(Number(x[1].replace(/\./g, '') + '.' + (x[2] || '00'))); } const c = n / 100; return ditos.has(c) && !ditos.has(n) ? c : ditos.has(n) && !ditos.has(c) ? n : null; }
  const limpo = t.replace(/(maximo|minimo|tarifa)( de)? r\$ ?[\d.,]+/g, ' ');
  const m = limpo.match(/comprovante de pagamento - valor r\$ ?([\d.,]*\d)/) || limpo.match(/valor(?: pago| total| do pix| da transferencia)?:? ?r\$ ?([\d.,]*\d)/) || limpo.match(/comprovante bb r\$ ?([\d.,]*\d)/);
  if (m) return num(m[1]);
  const todos = [...new Set([...limpo.matchAll(/r\$ ?([\d.,]*\d)/g)].map(x => num(x[1])).filter(v => v > 0))];
  return todos.length === 1 ? todos[0] : null;
};
const mesmoPagamento = (a, b) => {
  if (a.mensagem_id && a.mensagem_id === b.mensagem_id) return true;
  if (a.valor !== b.valor) return false;
  if (a.quando && b.quando) return a.quando === b.quando;
  return Math.abs(new Date(a.criado_em || 0) - new Date(b.criado_em || 0)) < 86400000; // mesmo valor, um deles sem data/hora, no mesmo dia
};
// A leitura da foto as vezes perde a virgula (293,45 vira 29.345): se o lido for exatamente 100x um valor com centavos escrito na conversa, vale o da conversa.
const _comCentavos = new Set();
for (const m of msgs) { if (_provaArquivo(_nz(m.text).replace(/\s+/g, ' '))) continue; for (const x of String(m.text || '').matchAll(/r\$ ?(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})(?!\d)/gi)) _comCentavos.add(Number(x[1].replace(/\./g, '') + '.' + x[2])); }
const _virgula = v => { if (!Number.isInteger(v)) return v; const c = v / 100; return c >= 20 && !Number.isInteger(c) && _comCentavos.has(c) && !_comCentavos.has(v) ? c : v; };
let soma = 0, devolvido = 0;
// Comprovante já somado que depois foi devolvido: sai do card.
for (const c of registrados) if (c.somado_ao_valor && !c.estornado && c.mensagem_id && anulados.has(c.mensagem_id)) { c.estornado = true; devolvido += Number(c.valor) || 0; }
for (const m of msgs) {
  if (m.sender !== 'contact' || !comercial || espiao || !(preGanho || ganhoAgora)) continue; // recibo nosso, assunto pessoal ou lead que nao e Ganho: nao conta
  const t = _nz(m.text).replace(/\s+/g, ' ');
  if (!_provaArquivo(t)) continue;
  const quandoMsg = new Date(m.created_at || 0).getTime();
  if (quandoMsg < (jaPagou ? new Date(ATIVACAO).getTime() : Date.now() - 30 * 86400000)) continue;
  const _pg = t.match(/pagador:? ([^;)\]]{1,60})/);
  if (_pg && nossos.some(n => { const p = _pg[1].split(' '); return p.includes(n[0]) && p.includes(n[n.length - 1]); })) continue;
  const dh = t.match(/(\d{2}\/\d{2}\/\d{4})\D{0,15}?(\d{2})[:h](\d{2})(?::(\d{2}))?/);
  const item = { mensagem_id: m.wa_message_id || m.id || null, valor: _virgula(valorDe(t)), quando: dh ? `${dh[1]} ${dh[2]}:${dh[3]}${dh[4] ? ':' + dh[4] : ''}` : null, criado_em: m.created_at || null };
  if (registrados.some(c => mesmoPagamento(c, item)) || out.some(o => mesmoPagamento(o.json, item))) continue;
  const mt = String(m.text || '').match(/\[comprovante:([^\]\s]+)\]/i);
  const g = re => { const x = t.match(re); return x ? x[1].trim() : null; };
  const estornado = anulados.has(item.mensagem_id);
  // Lead já Ganho, sem nenhum comprovante registrado, com o mesmo valor no card: é a própria venda, não soma de novo.
  const jaNoCard = jaPagou && !registrados.length && !out.length && Math.abs((Number(lead.value) || 0) - item.valor) < 0.01;
  const somar = item.valor > 0 && !estornado && !jaNoCard;
  if (somar) soma += item.valor;
  out.push({ json: { kind: 'comp', lead_id: lead.id, path: mt ? mt[1] : '-', ...item, data: item.quando, pagador: _pg ? _pg[1].trim() : null, destinatario: g(/destinatario:? ([^;)\]]{1,60})/), somado: somar, estornado, cf_atual: cf } });
}
if (devolvido > 0) out.push({ json: { kind: 'ajuste', lead_id: lead.id, path: '-', cf_atual: cf } });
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
// Venda ganha com comprovante do cliente: o status acompanha a etapa e a venda passa a contar nos relatorios.
const statusAtual = String(lead.status || '').trim();
const pagoAgora = out.some(o => o.json.kind === 'comp' && !o.json.estornado);
const pagoAntes = registrados.some(c => c.origem === 'agente_secreto' && !c.estornado);
const marcarFechado = comercial && !espiao && ganhoAgora && !/^(fechado|ganho|ganhou)$/i.test(statusAtual)
  && (pagoAgora || (pagoAntes && /^(|novo|em aberto|aberto)$/i.test(statusAtual)));
if (marcarFechado && !out.length) out.push({ json: { kind: 'ajuste', lead_id: lead.id, path: '-', cf_atual: cf } });
if (!out.length) return [];
if (marcarFechado) out[0].json.status_final = 'Fechado';
// Primeira compra: o card passa a mostrar o valor pago. Compras seguintes: soma ao que ja estava.
if (soma > 0 || devolvido > 0) { const base = jaPagou ? Number(lead.value) || 0 : 0; out[0].json.valor_final = Math.max(0, Math.round((base + soma - devolvido) * 100) / 100); }
return out;