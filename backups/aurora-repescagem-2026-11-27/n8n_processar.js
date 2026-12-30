
const NL = String.fromCharCode(10);
const PLUPPEX = '27ef95ee-84dd-499e-9f25-cd9baecb5fe4';
const DIA = 86400000;
const limpa = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const digitos = (v) => Array.from(String(v || '')).filter((c) => c >= '0' && c <= '9').join('');
const fim8 = (v) => { const d = digitos(v); return d.length >= 8 ? d.slice(-8) : ''; };
const comPais = (v) => { const d = digitos(v); if (d.length < 10) return ''; return d.length <= 11 ? '55' + d : d; };
const palavras = (s) => limpa(s).split(' ').filter(Boolean);
const detalhe = (r) => { const d = r && r.details; if (!d) return {}; if (typeof d === 'string') { try { return JSON.parse(d); } catch (e) { return {}; } } return d; };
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
function selecionar(dados, agora) {
  const etapas = etapasDeRepescagem(dados.funis, dados.settings);
  const log = dados.log.filter((r) => r && r.action);
  const jaPedidos = new Set(log.map((r) => detalhe(r).lead_id));
  const codigos = new Set(log.map((r) => detalhe(r).codigo));
  const hoje = new Date(agora - 3 * 3600e3).toISOString().slice(0, 10);
  const porDia = {};
  for (const r of log) if (r.action === 'repescagem_pendente' && new Date(new Date(r.created_at).getTime() - 3 * 3600e3).toISOString().slice(0, 10) === hoje) { const k = fim8(detalhe(r).vendedor_phone); porDia[k] = (porDia[k] || 0) + 1; }
  const equipeSet = new Set(dados.colaboradores.map((c) => fim8(c.phone)).filter(Boolean));
  const pedidos = [], ignorados = {};
  const ignora = (motivo) => { ignorados[motivo] = (ignorados[motivo] || 0) + 1; };
  const vistos = new Set();
  const candidatos = dados.leads.filter((l) => l && l.id && abertoNaRepescagem(l, etapas)).sort((a, b) => String(a.updated_at).localeCompare(String(b.updated_at)));
  for (const l of candidatos) {
    const tel = comPais(l.phone);
    if (!tel) { ignora('sem telefone'); continue; }
    const k8 = fim8(tel);
    if (equipeSet.has(k8)) { ignora('telefone de alguem da equipe'); continue; }
    if (jaPedidos.has(l.id) || log.some((r) => r.tenant_id === l.tenant_id && fim8(detalhe(r).cliente_phone) === k8)) { ignora('ja foi pedido antes'); continue; }
    if (vistos.has(l.tenant_id + k8)) { ignora('mesmo telefone repetido'); continue; }
    const cts = dados.contatos.filter((c) => c.tenant_id === l.tenant_id && fim8(c.phone) === k8);
    const ids = new Set(cts.map((c) => c.id));
    const marcas = dados.mensagens.filter((m) => ids.has(m.contact_id)).map((m) => Date.parse(m.created_at)).concat(cts.map((c) => Date.parse(c.last_message_at))).filter((x) => !isNaN(x));
    const ultimo = marcas.length ? Math.max.apply(null, marcas) : Date.parse(l.updated_at);
    if (isNaN(ultimo) || agora - ultimo < 2 * DIA) { ignora('conversa ou mudanca ha menos de 2 dias'); continue; }
    const time = dados.colaboradores.filter((c) => c.tenant_id === l.tenant_id && fim8(c.phone));
    const ps = palavras(l.seller);
    let vend = time.find((c) => limpa(c.nome) === limpa(l.seller)) || (ps.length ? time.find((c) => { const p = palavras(c.nome); return p.length >= 2 && p.every((x) => ps.includes(x)); }) : null);
    const reserva = !vend;
    if (!vend) vend = time.find((c) => limpa(c.role).startsWith('admin') || limpa(c.cargo).startsWith('admin'));
    if (!vend) { ignora('sem vendedor nem administrador com telefone'); continue; }
    const kv = fim8(vend.phone);
    if ((porDia[kv] || 0) >= 5) { ignora('limite de 5 pedidos por dia para a mesma pessoa'); continue; }
    porDia[kv] = (porDia[kv] || 0) + 1; vistos.add(l.tenant_id + k8);
    let cod; do { cod = String(1000 + Math.floor(Math.random() * 9000)); } while (codigos.has(cod)); codigos.add(cod);
    const empresa = etapas[l.tenant_id].empresa;
    const bruto = String(l.clientName || l.name || '').trim().split(' ')[0];
    const letras = bruto.length >= 2 && bruto.length <= 20 && Array.from(bruto).every((ch) => ch.toLowerCase() !== ch.toUpperCase());
    const nome = letras && !['lead', 'cliente', 'novo', 'contato', 'whatsapp', 'sem'].includes(limpa(bruto)) ? bruto.charAt(0).toUpperCase() + bruto.slice(1).toLowerCase() : '';
    const pv = String(vend.nome || '').trim().split(' ')[0];
    const vendedor = pv.charAt(0).toUpperCase() + pv.slice(1).toLowerCase();
    let interesse = String(l.lead_interesse_cliente || '').trim();
    if (interesse.length > 60 || interesse.includes(NL) || interesse.startsWith('[') || interesse.startsWith('{')) interesse = '';
    while (interesse.endsWith('.')) interesse = interesse.slice(0, -1);
    const texto = 'Oi' + (nome ? ', ' + nome : '') + '! Aqui é a Aurora, assistente de ' + vendedor + ' na ' + empresa + '. ' + (interesse ? 'Vi que você se interessou por ' + interesse + '. ' : 'Vi que a nossa conversa ficou em aberto. ') + 'Se ainda tiver interesse, chame ' + vendedor + ' por aqui: https://wa.me/' + comPais(vend.phone) + ' . Este número não recebe respostas.';
    const dias = Math.floor((agora - ultimo) / DIA);
    const cliente = String(l.clientName || l.name || 'Cliente').trim();
    const aviso = '*Repescagem* — ' + empresa + NL + cliente + ' está sem conversa há ' + dias + ' dias' + (reserva ? ' (vendedor do lead: ' + (l.seller || 'nenhum') + ')' : '') + '.' + NL + NL + 'Mensagem sugerida:' + NL + texto + NL + NL + 'Responda:' + NL + '*ENVIAR ' + cod + '*' + NL + '*TROCAR ' + cod + ': seu texto*' + NL + '*NAO ' + cod + '*' + NL + '(vale por 3 dias)';
    pedidos.push({ para: comPais(vend.phone), aviso, registro: { tenant_id: l.tenant_id, actor: 'aurora', action: 'repescagem_pendente', details: { codigo: cod, lead_id: l.id, cliente, cliente_phone: tel, empresa, vendedor_nome: vendedor, vendedor_phone: comPais(vend.phone), texto, dias_parado: dias } } });
  }
  return { pedidos: pedidos.slice(0, 20), ignorados, empresas: Object.values(etapas).map((e) => e.empresa), candidatos: candidatos.length };
}
function decidir(entrada, dados, agora) {
  const saida = { tratado: false, envios: [], registros: [] };
  const log = dados.log.filter((r) => r && r.action);
  if (!log.length) return saida;
  const meu = fim8(entrada.phone);
  if (!meu) return saida;
  const todos = Array.from(estados(log).values());
  const texto = String(entrada.text || '').trim();
  const m = limpa(texto).match(/^(enviar|envia|trocar|nao|cancelar)[ ]*#?[ ]*([0-9]{4})([^0-9][^]*)?$/);
  const souAprovador = todos.some((p) => fim8(p.vendedor_phone) === meu);
  const aviso = (t) => saida.envios.push({ para: comPais(entrada.phone), chatId: entrada.chatId || '', texto: t });
  if (m && souAprovador) {
    saida.tratado = true;
    const acao = m[1], cod = m[2];
    const p = todos.find((x) => x.codigo === cod && fim8(x.vendedor_phone) === meu);
    if (!p) { aviso('Não achei um pedido de repescagem com o código ' + cod + ' para você.'); return saida; }
    const registrar = (estado, extra) => saida.registros.push({ tenant_id: p.tenant_id, actor: 'aurora', action: 'repescagem_' + estado, details: Object.assign({ codigo: p.codigo, lead_id: p.lead_id, cliente: p.cliente, cliente_phone: p.cliente_phone, empresa: p.empresa, vendedor_nome: p.vendedor_nome, vendedor_phone: p.vendedor_phone, texto: p.texto }, extra || {}) });
    if (p.estado !== 'pendente') { aviso('O pedido ' + cod + ' (' + p.cliente + ') não está mais pendente: ' + p.estado + '.'); return saida; }
    if (acao === 'nao' || acao === 'cancelar') { registrar('cancelada', { motivo: 'recusado' }); aviso('Certo, não vou chamar ' + p.cliente + '.'); return saida; }
    if (agora - Date.parse(p.pedido_em) > 3 * DIA) { registrar('cancelada', { motivo: 'prazo' }); aviso('O pedido ' + cod + ' venceu (mais de 3 dias). Não enviei.'); return saida; }
    const posCodigo = texto.slice(texto.indexOf(cod) + 4);
    let i = 0; while (i < posCodigo.length && ' :,-'.includes(posCodigo[i])) i++;
    const resto = posCodigo.slice(i).trim();
    let mensagem = p.texto;
    if (acao === 'trocar') {
      if (resto.length < 5) { aviso('Para trocar, escreva: TROCAR ' + cod + ': seu texto'); return saida; }
      mensagem = resto.slice(0, 1000);
    } else if (resto.length > 2 && !['por favor', 'pf', 'pfv', 'sim', 'ok'].includes(limpa(resto))) { aviso('Não enviei. Para mandar a sugestão responda só ENVIAR ' + cod + '. Para mudar o texto use TROCAR ' + cod + ': seu texto'); return saida; }
    const etapas = etapasDeRepescagem(dados.funis, dados.settings);
    const lead = dados.leads.find((l) => l && l.id === p.lead_id);
    if (!abertoNaRepescagem(lead, etapas)) { registrar('cancelada', { motivo: 'saiu da repescagem' }); aviso('Não enviei: ' + p.cliente + ' não está mais em repescagem.'); return saida; }
    const ids = new Set(dados.contatos.filter((c) => c.tenant_id === p.tenant_id && fim8(c.phone) === fim8(p.cliente_phone)).map((c) => c.id));
    if (dados.mensagens.some((x) => ids.has(x.contact_id) && x.sender === 'contact' && Date.parse(x.created_at) > Date.parse(p.pedido_em))) { registrar('cancelada', { motivo: 'cliente voltou a conversar' }); aviso('Não enviei: ' + p.cliente + ' voltou a conversar depois do pedido.'); return saida; }
    saida.envios.push({ para: p.cliente_phone, chatId: '', texto: mensagem, principal: true, ok: { registro: { tenant_id: p.tenant_id, actor: 'aurora', action: 'repescagem_enviada', details: { codigo: p.codigo, lead_id: p.lead_id, cliente: p.cliente, cliente_phone: p.cliente_phone, empresa: p.empresa, vendedor_nome: p.vendedor_nome, vendedor_phone: p.vendedor_phone, texto: mensagem } }, aviso: { para: comPais(entrada.phone), chatId: entrada.chatId || '', texto: 'Enviado para ' + p.cliente + '. A mensagem pede para chamar você direto; respostas no número da Aurora são ignoradas.' } }, falha: { aviso: { para: comPais(entrada.phone), chatId: entrada.chatId || '', texto: 'Não consegui enviar para ' + p.cliente + ' (número sem WhatsApp ou falha). Fale direto: https://wa.me/' + p.cliente_phone } } });
    return saida;
  }
  if (dados.colaboradores.some((c) => fim8(c.phone) === meu)) return saida;
  // cliente ja chamado que escreve no numero da Aurora: silencio total
  if (log.some((r) => r.action === 'repescagem_enviada' && fim8(detalhe(r).cliente_phone) === meu)) saida.tratado = true;
  return saida;
}
