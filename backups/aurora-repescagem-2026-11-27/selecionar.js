// Escolhe quem chamar: so lead aberto em etapa de repescagem, 2 dias sem conversa, uma unica vez.
function selecionar(dados, agora) {
  const etapas = etapasDeRepescagem(dados.funis, dados.settings);
  const log = dados.log.filter((r) => r && r.action);
  const jaPedidos = new Set(log.map((r) => detalhe(r).lead_id));
  const codigos = new Set(log.map((r) => detalhe(r).codigo));
  const hoje = new Date(agora - 3 * 3600e3).toISOString().slice(0, 10);
  const porDia = {};
  for (const r of log) if (r.action === 'repescagem_pendente' && new Date(new Date(r.created_at).getTime() - 3 * 3600e3).toISOString().slice(0, 10) === hoje) { const k = fim8(detalhe(r).vendedor_phone); porDia[k] = (porDia[k] || 0) + 1; }
  const equipe = new Set(dados.colaboradores.map((c) => fim8(c.phone)).filter(Boolean));
  const pedidos = [], ignorados = {};
  const ignora = (motivo) => { ignorados[motivo] = (ignorados[motivo] || 0) + 1; };
  const vistos = new Set();
  const candidatos = dados.leads.filter((l) => l && l.id && abertoNaRepescagem(l, etapas)).sort((a, b) => String(a.updated_at).localeCompare(String(b.updated_at)));
  for (const l of candidatos) {
    const tel = comPais(l.phone);
    if (!tel) { ignora('sem telefone'); continue; }
    const k8 = fim8(tel);
    if (equipe.has(k8)) { ignora('telefone de alguem da equipe'); continue; }
    if (jaPedidos.has(l.id) || log.some((r) => r.tenant_id === l.tenant_id && fim8(detalhe(r).cliente_phone) === k8)) { ignora('ja foi pedido antes'); continue; }
    if (vistos.has(l.tenant_id + k8)) { ignora('mesmo telefone repetido'); continue; }
    const contatos = dados.contatos.filter((c) => c.tenant_id === l.tenant_id && fim8(c.phone) === k8);
    const ids = new Set(contatos.map((c) => c.id));
    const marcas = dados.mensagens.filter((m) => ids.has(m.contact_id)).map((m) => Date.parse(m.created_at)).concat(contatos.map((c) => Date.parse(c.last_message_at))).filter((x) => !isNaN(x));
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
