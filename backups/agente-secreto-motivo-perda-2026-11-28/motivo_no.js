// === MOTIVO DA PERDA: anota em leads.lost_reason o motivo que o CLIENTE deu. Nao move etapa nem status (perda e decisao do vendedor). ===
// A tela ja chega com o motivo marcado quando o vendedor leva o card para Perdido; se ele pular, o motivo anotado fica.
function motivoDaFala(texto) {
  const t = String(texto || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/^\[audio\]\s*/, '').replace(/\s+/g, ' ').trim();
  if (!t || t.length > 600 || /^\[/.test(t)) return '';
  const pergunta = t.includes('?');
  // Escolheu outro: so quando diz que comprou/fechou FORA daqui.
  if (!pergunta && /\b(ja )?(comprei|fechei|fiz|peguei|contratei) (em|no|na|com) (outr[ao]\b|um concorrente)|\bja (comprei|fechei|contratei) (em|com) outr|\b(vou|vamos|preferi|resolvi) (comprar|fechar|fazer|pegar|contratar) (em|no|na|com) outr[ao] (loja|empresa|lugar|fornecedor|pessoa)\b/.test(t)) return 'Escolheu um concorrente';
  // Preco: reclama do preco sem estar negociando.
  if (!pergunta && !/desconto|parcel|faz por|consegue|melhorar|\bpix\b|\bcartao\b/.test(t)
    && /\b(muito|ta|esta|achei|ficou|fica) (muito )?(caro|cara|salgado)\b|\bfora do (meu )?orcamento\b|\b(estou|to) sem (dinheiro|condicoes|grana)\b(?! (trocado|(pra|para) (o |fazer )?(troco|reembolso)))|\bnao (tenho|vou ter) (condicoes|como pagar|dinheiro)\b(?! (trocado|(pra|para) (o |fazer )?(troco|reembolso)))|\bnao cabe no (meu )?(bolso|orcamento)\b/.test(t)) return 'Preço / sem orçamento';
  // Sem interesse: recusa clara ("nao quero esse, quero o azul" nao conta).
  if (/\bsem interesse\b|\bnao tenho (mais )?interesse\b|\bdesisti\b|\bnao (vou querer|quero|preciso) mais\b(?! (nada alem|detalhes))|^(nao,? )?nao (quero|vou querer|tenho interesse)(,? (obrigad[oa]|nao|mesmo))*[.!]*$|\bnao me (chame|mande|ligue)\b|\bpode cancelar (meu|o) pedido\b/.test(t)) return 'Sem interesse agora';
  // Adiou para outra hora.
  if (!pergunta && !/amanha|outro dia|pode ser|mais tarde/.test(t) && /\b(agora|no momento) nao (tenho interesse|(vou|posso|consigo|vai dar pra|da pra)( eu)? (comprar|fechar|fazer|participar|assinar|contratar|me comprometer|ir)\b)|\bnao (vou|posso|consigo) (comprar|fechar|participar|contratar|assinar) (agora|no momento)\b|\bnao vou fazer (agora|no momento)\b|\bdeixa(r)? (pra|para) (o )?(ano que vem|outra hora|depois do)\b|\bfica (pra|para) (uma )?(proxima|outra (hora|vez))\b/.test(t)) return 'Sem interesse agora';
  return '';
}

// Fala que mostra que o cliente seguiu comprando: apaga o efeito de uma recusa anterior.
function seguiuComprando(texto) {
  const t = String(texto || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return /\b(quero|vou querer|vou levar|vou comprar|pode (mandar|separar|fazer|fechar)|manda (o|a chave) pix|fechado|fechou|qual (o )?(valor|preco)|quanto (custa|fica|e))\b/.test(t) && !/\bnao\b/.test(t);
}

function motivoDaConversa(mensagens, agora) {
  const falas = (mensagens || []).filter(m => m && m.sender === 'contact' && m.text && agora - new Date(m.created_at || 0).getTime() <= 48 * 3600000)
    .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 6);
  for (const m of falas) {
    const motivo = motivoDaFala(m.text);
    if (motivo) return motivo;
    if (seguiuComprando(m.text)) return '';
  }
  return '';
}


// So lead que ja existe e conversa comercial; o PATCH nunca troca motivo de lead ja perdido nem mexe em venda ganha.
let lead = {}; try { lead = $('Buscar Lead Existente').first().json || {}; } catch (e) {}
const j = $input.first().json || {};
if (!lead.id || (j.output || j).conversa_comercial === false || j.espiao_lock === true || j.ganho_pre === true) return [];
let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) { return []; }
const motivo = motivoDaConversa(msgs, Date.now());
if (!motivo || motivo === lead.lost_reason) return [];
return [{ json: { lead_id: lead.id, tenant_id: $('Consolidar Contato').item.json.tenant_id, lost_reason: motivo } }];
