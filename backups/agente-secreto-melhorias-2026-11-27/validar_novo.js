const base = $('Montar Contexto Classificador Etapa').first().json;
const extractorOut = $input.first().json;
const out = extractorOut.output || extractorOut;
const etapas = base.etapas_funil || [];
const funilId = base.funil_id_escolhido || '';
const idxAtual = typeof base.idx_atual === 'number' ? base.idx_atual : -1;

const idxNovo = etapas.findIndex(e => String(e).toLowerCase().trim() === String(out.nova_etapa || '').toLowerCase().trim());

const _nzGanho = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const etapaAtualEhGanho = /\bganho\b|fechad[oa]|convertid[oa]/.test(_nzGanho(base.etapa_atual_nome));
let _espiao = false; try { _espiao = $('Checar Tag Espiao').all().some(i => i.json && i.json.tag_id); } catch (e) {}

const mudouDeVerdade = !_espiao && !etapaAtualEhGanho && out.mudou === true && idxNovo >= 0 && idxNovo !== idxAtual && idxNovo > idxAtual;

let stageIdAprovado = '';
if (mudouDeVerdade && funilId) stageIdAprovado = `${funilId}-${idxNovo}`;
// Lead novo (ou com etapa que nao pertence ao funil): entra na etapa calculada na extracao, senao na primeira do funil.
else if (idxAtual < 0 && funilId) stageIdAprovado = base.stageId_calculado || `${funilId}-0`;

// Lead parado em etapa de perda/descarte que voltou a conversar: reativa na etapa que a conversa indica (ou na primeira do funil), salvo se o cliente disse que nao tem interesse.
const _nz = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const _NEG = /(desqualific|perdid|nao respond|descart)/;
let reativou = false, nomeReativ = '';
try {
  const msgs = $('Buscar Mensagens Recentes').all().map(i => i.json);
  const clienteFalou = msgs.slice(0, 3).some(m => m.sender === 'contact');
  const ext = base.output || base;
  if (!_espiao && _NEG.test(_nz(base.etapa_atual_nome)) && clienteFalou && ext.intencao !== 'sem_interesse' && funilId && etapas.length) {
    let alvo = etapas.findIndex(e => _nz(e) === _nz(out.mudou === true ? out.nova_etapa : ext.etapa_funil));
    if (alvo < 0) alvo = etapas.findIndex(e => _nz(e) === _nz(ext.etapa_funil));
    if (alvo < 0) alvo = 0;
    else if (_NEG.test(_nz(etapas[alvo]))) alvo = -1;
    if (alvo >= 0 && alvo !== idxAtual) { stageIdAprovado = `${funilId}-${alvo}`; reativou = true; nomeReativ = etapas[alvo]; }
  }
} catch (e) {}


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

// Pagamento devolvido ou enviado por engano não vale: cada aviso (da loja ou do cliente) anula o último comprovante do cliente antes dele (até 48h).
const _chave = m => m.wa_message_id || m.id || `${m.created_at}|${m.text}`;
const _anulados = new Set();
{
  const DEVOLVE = /estorn|reembols|devolv\w* (o |meu |seu |esse |este )?(dinheiro|valor|pix)/;
  const ENGANO = /\b(passei|mandei|enviei|fiz|depositei|paguei|transferi)( o| esse| um)?( pix| pagamento| dinheiro| valor)? errado|(pix|pagamento|transferencia|dinheiro)[^.!?]{0,25}\b(errado|por engano)/;
  let ms = []; try { ms = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  ms = ms.slice().sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  const recibos = ms.filter(m => m.sender === 'contact' && _provaArquivo(_nzGanho(m.text).replace(/\s+/g, ' ')));
  for (const m of ms) {
    const t = _nzGanho(m.text).replace(/\s+/g, ' ');
    if (/^\[(imagem|documento)/.test(t) || /\b(nao|sem)\b[^.!?]{0,20}(estorn|reembols|devolv)/.test(t)) continue;
    if (!(DEVOLVE.test(t) || (m.sender === 'contact' && ENGANO.test(t)))) continue;
    const quando = new Date(m.created_at || 0).getTime();
    const alvo = recibos.filter(r => { const x = new Date(r.created_at || 0).getTime(); return x <= quando + 60000 && quando - x <= 172800000; }).pop();
    if (alvo) _anulados.add(_chave(alvo));
  }
}

// === TRAVA DE GANHO (deterministica): so vira Ganho com prova de que o CLIENTE pagou ou fechou com a empresa ===
let ganhoBloqueado = '';
const _idxAlvo = stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
const _ehGanho = n => /\bganho\b|\bganha\b|fechad[oa]|convertid[oa]/.test(_nzGanho(n));
if (!etapaAtualEhGanho && _idxAlvo >= 0 && _ehGanho(etapas[_idxAlvo])) {
  const _ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
  const nossos = [_ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _ler('Buscar Colaborador da Sessao', 'nome'), _ler('Contexto da Empresa', 'empresa_nome')]
    .map(n => _nzGanho(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
  const pagadorEhNosso = t => { const m = _nzGanho(t).match(/pagador:? ([^;)\]\n]{1,60})/); if (!m) return false; const p = m[1].split(/\s+/); return nossos.some(n => p.includes(n[0]) && p.includes(n[n.length - 1])); };
  let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  const limite = Date.now() - 15 * 86400000;
  msgs = msgs.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 30)
    .filter(m => !m.created_at || new Date(m.created_at).getTime() >= limite);
  const clienteComp = msgs.some(m => { const t = _nzGanho(m.text); return m.sender === 'contact' && !_anulados.has(_chave(m)) && _provaArquivo(t) && !pagadorEhNosso(t); });
  const _ext = base.output || base;
  if (_ext.conversa_comercial === false) ganhoBloqueado = 'conversa nao e comercial (assunto pessoal)';
  else if (!clienteComp) ganhoBloqueado = 'sem foto ou arquivo do cliente que comprove o pagamento';
  if (ganhoBloqueado) { stageIdAprovado = idxAtual < 0 && funilId ? `${funilId}-0` : ''; reativou = false; }
}

// === REGRAS DE MOVIMENTO: a IA so move por fato objetivo; perda e desqualificacao sao decisao do vendedor ===
let perdaSugerida = '', porFato = '';
{
  const _perda = n => /(desqualific|perdid|descart|nao\s*qualific)/.test(_nz(n));
  const _idx = () => stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
  if (_idx() >= 0 && _perda(etapas[_idx()])) { perdaSugerida = etapas[_idx()]; stageIdAprovado = idxAtual < 0 ? `${funilId}-0` : ''; reativou = false; }
  const _ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
  const nossos = [_ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _ler('Buscar Colaborador da Sessao', 'nome'), _ler('Contexto da Empresa', 'empresa_nome')].map(n => _nz(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
  const nosso = t => { const m = t.match(/pagador:? ([^;)\]\n]{1,60})/); if (!m) return false; const p = m[1].split(/\s+/); return nossos.some(n => p.includes(n[0]) && p.includes(n[n.length - 1])); };
  let ms = []; try { ms = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  ms = ms.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 30);
  let pago = false, estorno = false, preco = false, cliente = false;
  const PEDE_CHAVE = /\b(qual|quais)\b[^.!?\n]{0,25}\b(chave|pix)\b|\bme (passa|passar|passe|manda|mandar|mande|envia|enviar|envie|informa|informar|informe)\b[^.!?\n]{0,15}\b(chave|pix)\b|\b(passa|passar|passe|manda|mandar|mande|envia|enviar|envie|informa|informar|informe)\b[^.!?\n]{0,10}\b(sua|tua|seu|teu) (chave|pix)\b|\bpreciso (da|do) (sua|tua|seu|teu) (chave|pix)\b/g;
  for (const m of ms) {
    const idade = m.created_at ? (Date.now() - new Date(m.created_at).getTime()) / 86400000 : 0;
    if (idade > 15) continue;
    const t = _nz(m.text);
    if (m.sender === 'contact') {
      cliente = true;
      if (/estorn|reembols|devolv\w* (o |meu )?(dinheiro|valor|pix)|cancel\w* (a |o |minha |meu )?(compra|inscricao|pedido)/.test(t)) estorno = true;
      if (idade <= 3 && !_anulados.has(_chave(m)) && _provaArquivo(t) && !nosso(t)) pago = true;
    } else {
      if (!/\[comprovante:|comprovante de pagamento/.test(t) && /r\$\s*\d|\b\d+([.,]\d{1,2})?\s*reais\b|\ba partir de\s*(r\$\s*)?\d|\b\d{2,}(\.\d{3})*,(00|50|90|99)\b|chave pix|link de pagamento|^\[documento\][^\n]*(orcamento|proposta)/.test(t.replace(PEDE_CHAVE, ' '))) preco = true;
    }
  }
  const comercial = (base.output || base).conversa_comercial !== false;
  const idxG = etapas.findIndex(e => /\bganho\b|\bganha\b|fechad[oa]|convertid[oa]/.test(_nz(e)));
  // Preço enviado: Orçamento; sem essa etapa, a equivalente do funil, nesta ordem.
  let idxO = -1;
  for (const r of [/orcamento/, /propost|prosposta/, /cotac/, /oferta/, /preco/, /negocia/]) { idxO = etapas.findIndex(e => !_perda(_nz(e)) && r.test(_nz(e))); if (idxO >= 0) break; }
  // Vale também para lead novo (ainda sem etapa).
  const aberto = !_espiao && !etapaAtualEhGanho && comercial && funilId;
  if (aberto && pago && !estorno && idxG >= 0 && (idxAtual < idxG || _perda(_nz(base.etapa_atual_nome)))) { stageIdAprovado = `${funilId}-${idxG}`; porFato = 'pagamento confirmado'; }
  else if (aberto && preco && cliente && idxO > 0 && idxAtual < idxO && !_perda(_nz(base.etapa_atual_nome)) && _idx() < idxO) { stageIdAprovado = `${funilId}-${idxO}`; porFato = 'preco ou orcamento enviado'; }
}


// === ORGANIZACAO: Desqualificado so volta se perguntar preco ou quiser comprar; Novo Lead so sai se perguntou de produto, preco ou servico ===
let segurado = '';
{
  const _PRECO = /\bquanto\s+(que\s+)?(custa|e|fica|ficaria|ta|esta|sai|seria|cobra|vai ficar|deu|ficou|vale)\b|\bqual\s+(e\s+)?(o\s+)?(valor|preco)\b|\bquais\s+(sao\s+)?(os\s+)?(valores|precos)\b|\b(valor|valores|preco|precos)\b[^.!?\n]{0,25}\?|^\s*(e\s+)?(o\s+)?(valor|preco)\s*[?.!]*$|\b(passa|passar|manda|mandar|envia|enviar|informa|saber|ver|quero|queria|gostaria|preciso|faz|fazer|fazem)\b[^.!?\n]{0,20}\b(valor|valores|preco|precos|orcamento|tabela|cotacao)\b|\borcamento\b[^.!?\n]{0,15}\?/;
  const _COMPRA = /\b(quero|queria|vou querer|gostaria de|preciso|precisando|precisamos|procurando)\s+(muito\s+)?(comprar|contratar|fechar|adquirir|encomendar|pedir|levar|reservar|um|uma|uns|umas|de|do|da|dos|das)\b|\b(vamos|vamo|bora)\s+(avancar|fechar|fazer)\b|\bpode\s+(fechar|separar|fazer o pedido|mandar entregar|entregar|reservar)\b|\bmanda(r)? entregar\b|\bchave\b[^.!?\n]{0,10}\?|\bchave (do )?pix\b|\b(qual|manda|passa)[^.!?\n]{0,15}\bpix\b|\b(vai ser|vou pagar|pago)\s+(no|em|por|via|com)\b|\bcomprovante\b|\befetua\w* o pagamento\b|\bformas? de pagamento\b|\bparcel\w+|\btenho interesse\b|\bme interess\w+|\bfechado\b|\bfechar negocio\b|\bvou levar\b|\bquero (esse|essa|este|esta)\b|\b(eu pego|vou pegar|vou buscar)\b|\b(quero|vou|gostaria de|queria|preciso)\s+(\w+\s+){0,2}?(comprar|agendar|marcar|contratar|mudar|fazer (um |uma )?(pedido|maquiagem|cabelo|reserva|inscricao))\b|\bfez um pedido\b|\b(me )?(separa|traz|reserva)\s+(\w+\s+)?(um|uma|uns|umas|\d+)\b|\bcotando\b|\bcotar\b/;
  const _PRODUTO = /\b(voces|vcs|vc|voce)\s+(tem|tens|vende|vendem|faz|fazem|trabalha|trabalham)\b|\btem\s+(disponivel|em estoque|pra venda|para venda)\b|\bcomo funciona\b|\b(saber|informacoes|informacao|detalhes|duvida)\b[^.!?\n]{0,15}\b(sobre|do|da|dos|das|de)\b|\bmais informac|\bquais?\s+(sao\s+)?(as\s+|os\s+)?(marcas|modelos|tamanhos|cores|opcoes|planos|servicos|produtos)\b|\btem\b[^.!\n]{0,60}\?|^\s*(\[audio\]\s*)?tem\s+(?!que\b|como\b|nada\b|problema\b)\w{3,}|\b(tu|vc|voces?)\s+(ai\s+)?tem\b|\bpromocao\b|\bdisponibilidade\b|\bpossibilidade\b|\bmais detalhes\b|\bme informa\w*\b[^.!?\n]{0,20}\b(sobre|quando)\b/;
  const _semNegacao = t => t.replace(/\b(nao|nunca|nem)\s+(\w+\s+){0,2}?(quero|queria|preciso|precisando|tenho|vou|vai precisar|gostaria)\b[^.!?\n,]*/g, ' ').replace(/\bsem interesse\b/g, ' ');
  let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  const falasCliente = desde => msgs.filter(m => m.sender === 'contact' && (!m.created_at || new Date(m.created_at).getTime() >= desde))
    .map(m => _semNegacao(_nz(m.text))).filter(t => t.trim() && !/^\s*\[(imagem|documento|video|figurinha)/.test(t));
  const comercial = (base.output || base).conversa_comercial !== false;
  const atualNome = _nz(base.etapa_atual_nome);
  const idxAlvo = stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
  if (!_espiao && idxAtual >= 0 && /desqualific|nao\s*qualific/.test(atualNome) && porFato !== 'pagamento confirmado') {
    // So contam as falas novas: depois da ultima alteracao do lead (com 10 min de folga) e no maximo 48 h.
    let alterado = 0; try { alterado = new Date($('Buscar Lead Existente').first().json.updated_at || 0).getTime() || 0; } catch (e) {}
    const desde = Math.max(alterado ? alterado - 600000 : Date.now() - 86400000, Date.now() - 2 * 86400000);
    const quer = comercial && falasCliente(desde).some(t => _PRECO.test(t) || _COMPRA.test(t));
    if (!quer) { segurado = 'desqualificado: sem pergunta de preco nem intencao de compra'; stageIdAprovado = ''; reativou = false; porFato = ''; }
    else if (!stageIdAprovado && funilId) { stageIdAprovado = `${funilId}-0`; reativou = true; nomeReativ = etapas[0]; }
  } else if (!porFato && funilId && idxAtual <= 0 && idxAlvo > 0) {
    const falas = falasCliente(Date.now() - 15 * 86400000);
    const semResposta = /nao\s*respond|repescag/.test(_nz(etapas[idxAlvo])) && !msgs.some(m => m.sender === 'contact');
    const produto = String(base.productIds_csv || '').trim() !== '';
    const intencao = String((base.output || base).intencao || '');
    const perguntou = comercial && (produto || (/^quer_(comprar|proposta)$/.test(intencao) && falas.length > 0) || falas.some(t => _PRECO.test(t) || _COMPRA.test(t) || _PRODUTO.test(t)));
    if (!semResposta && !perguntou) { segurado = 'novo lead: ainda nao perguntou de produto, preco ou servico'; stageIdAprovado = idxAtual < 0 ? `${funilId}-0` : ''; reativou = false; }
  }
}

return [{
  json: {
    ...base,
    espiao_lock: _espiao,
    ganho_pre: etapaAtualEhGanho,
    stageId_aprovado: stageIdAprovado,
    etapa_mudou: !!porFato || (!segurado && !ganhoBloqueado && !perdaSugerida && (mudouDeVerdade || reativou)),
    etapa_segurada: segurado,
    desqualificado_mantido: segurado.startsWith('desqualificado'),
    perda_sugerida: porFato ? '' : perdaSugerida,
    etapa_nova_nome: porFato ? etapas[parseInt(stageIdAprovado.slice(funilId.length + 1), 10)] : (segurado || ganhoBloqueado || perdaSugerida) ? '' : (reativou ? nomeReativ : (mudouDeVerdade ? etapas[idxNovo] : '')),
    ganho_bloqueado: ganhoBloqueado,
    motivo_transicao: porFato ? porFato : (segurado || ganhoBloqueado || perdaSugerida) ? '' : (reativou ? 'cliente voltou a conversar' : (out.motivo || ''))
  }
}];