// Decide o que fazer com uma mensagem que chegou no numero da Aurora.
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
  // cliente ja chamado que escreve no numero da Aurora: silencio total (quem e da equipe segue o caminho normal)
  if (dados.colaboradores.some((c) => fim8(c.phone) === meu)) return saida;
  // vale para qualquer pedido que chegou a ser enviado: nada e respondido nem repassado
  if (log.some((r) => r.action === 'repescagem_enviada' && fim8(detalhe(r).cliente_phone) === meu)) saida.tratado = true;
  return saida;
}
