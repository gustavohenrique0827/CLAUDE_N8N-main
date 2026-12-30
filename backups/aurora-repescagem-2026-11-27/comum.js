// Funcoes comuns da repescagem. Sem barra invertida nem crase (o texto vai dentro do codigo do n8n).
const NL = String.fromCharCode(10);
const PLUPPEX = '27ef95ee-84dd-499e-9f25-cd9baecb5fe4';
const DIA = 86400000;
const limpa = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const digitos = (v) => Array.from(String(v || '')).filter((c) => c >= '0' && c <= '9').join('');
const fim8 = (v) => { const d = digitos(v); return d.length >= 8 ? d.slice(-8) : ''; };
const comPais = (v) => { const d = digitos(v); if (d.length < 10) return ''; return d.length <= 11 ? '55' + d : d; };
const palavras = (s) => limpa(s).split(' ').filter(Boolean);
const detalhe = (r) => { const d = r && r.details; if (!d) return {}; if (typeof d === 'string') { try { return JSON.parse(d); } catch (e) { return {}; } } return d; };

// etapas de repescagem por empresa: nome com "repescag"; na Pluppex, "Follow-Up" (pode ser trocado em app_settings aurora_repescagem)
function etapasDeRepescagem(funis, settings) {
  const mapa = {};
  for (const f of funis) {
    if (!f || !f.tenant_id) continue;
    const cfg = (settings.find((s) => s.tenant_id === f.tenant_id) || {}).value || {};
    if (cfg.ativo === false) continue;
    (f.etapas || []).forEach((nome, i) => {
      const n = limpa(nome);
      const bate = cfg.etapa ? n === limpa(cfg.etapa) : (n.includes('repescag') || (f.tenant_id === PLUPPEX && n.startsWith('follow')));
      if (!bate) return;
      const id = f.id === 'funil-comercial-default' ? String(i + 1) : f.id === 'funil-sdr-ia-default' ? 'sdr-' + (i + 1) : f.id + '-' + i;
      const m = mapa[f.tenant_id] || (mapa[f.tenant_id] = { empresa: (f.tenants && f.tenants.name) || '', ids: [] });
      m.ids.push(id);
    });
  }
  return mapa;
}
const abertoNaRepescagem = (lead, etapas) => !!lead && !lead.deleted_at && !['fechado', 'ganho', 'perdido', 'desqualificado'].includes(limpa(lead.status)) && !!etapas[lead.tenant_id] && etapas[lead.tenant_id].ids.includes(String(lead.stageId));
// estado de cada pedido = ultimo registro do codigo
function estados(log) {
  const m = new Map();
  for (const r of log.filter((x) => x && x.action).slice().sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))) {
    const d = detalhe(r); if (!d.codigo) continue;
    const ant = m.get(d.codigo) || { codigo: d.codigo, pedido_em: r.created_at, enviado_em: null };
    const novo = Object.assign({}, ant, d, { tenant_id: r.tenant_id, estado: r.action.replace('repescagem_', ''), em: r.created_at });
    if (novo.estado === 'enviada') novo.enviado_em = r.created_at;
    m.set(d.codigo, novo);
  }
  return m;
}
