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


// === TRAVA DE GANHO (deterministica): so vira Ganho com prova de que o CLIENTE pagou ou fechou com a empresa ===
let ganhoBloqueado = '';
const _idxAlvo = stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
const _ehGanho = n => /\bganho\b|\bganha\b|fechad[oa]|convertid[oa]/.test(_nzGanho(n));
if (!etapaAtualEhGanho && _idxAlvo >= 0 && _ehGanho(etapas[_idxAlvo])) {
  const _ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
  const nossos = [_ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _ler('Buscar Colaborador da Sessao', 'nome'), _ler('Contexto da Empresa', 'empresa_nome')]
    .map(n => _nzGanho(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
  const pagadorEhNosso = t => { const m = _nzGanho(t).match(/pagador ([^;)\]]+)/); if (!m) return false; const p = m[1].split(/\s+/); return nossos.some(n => p.includes(n[0]) && p.includes(n[n.length - 1])); };
  let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  const limite = Date.now() - 15 * 86400000;
  msgs = msgs.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 30)
    .filter(m => !m.created_at || new Date(m.created_at).getTime() >= limite);
  const COMP = /\[comprovante:|comprovante de pagamento/;
  const RECIBO = /https?:\/\/\S*(recibo|receipt|comprovante|statements)\S*/;
  const CLIENTE_PAGOU = /\b(fiz o pix|fiz o pagamento|pix (feito|enviado|realizado)|paguei|pagamento (feito|efetuado|realizado)|segue o comprovante|assinei o contrato|contrato assinado|pode fechar|vamos fechar|quero fechar|fechamos entao|aceito a proposta|pode mandar o contrato|quero contratar)\b/;
  const NEGA = /\b(nao|ainda nao|nunca)\b[^.!?\n]{0,25}\b(paguei|fiz|fechar|contratar|assinei|aceito)\b/;
  const CONFIRMOU = /\b(recebi (o |seu |teu )?(pagamento|pix|comprovante)|pagamento (recebido|confirmado|aprovado)|pix (recebido|confirmado)|contrato assinado)\b/;
  let clienteComp = false, clienteDisse = false, confirmado = false, saida = false;
  for (const m of msgs) {
    const t = _nzGanho(m.text);
    if (m.sender === 'contact') {
      if (COMP.test(t)) { if (pagadorEhNosso(t)) saida = true; else clienteComp = true; }
      else if (CLIENTE_PAGOU.test(t) && !NEGA.test(t)) clienteDisse = true;
    } else {
      if (COMP.test(t) || RECIBO.test(t)) saida = true;
      if (CONFIRMOU.test(t)) confirmado = true;
    }
  }
  const _ext = base.output || base;
  if (_ext.conversa_comercial === false) ganhoBloqueado = 'conversa nao e comercial (assunto pessoal)';
  else if (!(clienteComp || confirmado || (clienteDisse && !saida))) ganhoBloqueado = saida ? 'comprovante enviado por nos (pagamento de saida), sem pagamento do cliente' : 'sem prova de pagamento ou fechamento por parte do cliente';
  if (ganhoBloqueado) { stageIdAprovado = idxAtual < 0 && funilId ? `${funilId}-0` : ''; reativou = false; }
}

// === TRAVA DE PERDA (deterministica): quem pagou ou esta comprando nunca vai para Perdido/Desqualificado ===
let perdaBloqueada = '', ganhoPorPagamento = '';
{
  const _perda = n => /(desqualific|perdid|descart|nao\s*respond|nao\s*qualific)/.test(_nz(n));
  const _lerT = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
  const _nossosT = [_lerT('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _lerT('Buscar Colaborador da Sessao', 'nome'), _lerT('Contexto da Empresa', 'empresa_nome')].map(n => _nz(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
  const _pagadorNosso = t => { const m = t.match(/pagador ([^;)\]]+)/); if (!m) return false; const p = m[1].split(/\s+/); return _nossosT.some(n => p.includes(n[0]) && p.includes(n[n.length - 1])); };
  const PAGOU = /\b(fiz o pix|fiz o pagamento|pix (feito|enviado|realizado|mandado)|paguei|mandei o pix|ja (fiz|enviei|mandei) o (pix|pagamento)|pagamento (feito|efetuado|realizado)|segue o comprovante|ta pago|acabei de pagar|transferi)\b/;
  const NEGOU = /\b(nao|ainda nao|nunca|nem)\b[^.!?\n]{0,25}\b(paguei|pago|fiz|mandei|transferi|enviei|realizado|efetuado)\b/;
  const CONFIRMA = /\b(recebi (o |seu |teu )?(pagamento|pix|comprovante)|pagamento (recebido|confirmado|aprovado)|pix (recebido|confirmado|caiu)|caiu (o|seu|teu) pix)\b/;
  const ESTORNO = /estorn|reembols|devolv\w* (o |meu )?(dinheiro|valor|pix)|cancel\w* (a |o |minha |meu )?(compra|inscricao|pedido)/;
  let _ms = []; try { _ms = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  _ms = _ms.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 30);
  let sinal = false, provaRecente = false, estorno = false;
  for (const m of _ms) {
    const idade = m.created_at ? (Date.now() - new Date(m.created_at).getTime()) / 86400000 : 0;
    if (idade > 15) continue;
    const t = _nz(m.text);
    if (m.sender === 'contact') {
      if (ESTORNO.test(t)) estorno = true;
      if (_pagadorNosso(t)) continue;
      if (/\[comprovante:|comprovante de pagamento/.test(t)) { sinal = true; if (idade <= 3 && /\[comprovante:|\]\s*comprovante de pagamento - valor/.test(t)) provaRecente = true; }
      else if (PAGOU.test(t) && !NEGOU.test(t)) sinal = true;
    } else if (CONFIRMA.test(t) && !/\b(nao|quando|assim que|apos|depois|se|caso)\b/.test(t)) { sinal = true; if (idade <= 3) provaRecente = true; }
  }
  try { let cf = $('Buscar Lead Existente').first().json.customFields; if (typeof cf === 'string') cf = JSON.parse(cf); if (cf && Array.isArray(cf.comprovantes) && cf.comprovantes.length) sinal = true; } catch (e) {}
  const _extT = base.output || base;
  const querComprar = _extT.intencao === 'quer_comprar';
  const idxAlvoT = stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
  const alvoPerda = idxAlvoT >= 0 && _perda(etapas[idxAlvoT]);
  if (!_espiao && !etapaAtualEhGanho && !estorno && funilId) {
    if (alvoPerda && (sinal || querComprar)) {
      perdaBloqueada = sinal ? 'cliente pagou ou enviou comprovante' : 'cliente quer comprar';
      stageIdAprovado = idxAtual < 0 ? `${funilId}-0` : ''; reativou = false;
    }
    const idxG = etapas.findIndex(e => /\bganho\b|\bganha\b|fechad[oa]|convertid[oa]/.test(_nz(e)));
    if (provaRecente && _extT.conversa_comercial !== false && idxG >= 0 && (alvoPerda || _perda(base.etapa_atual_nome))) {
      stageIdAprovado = `${funilId}-${idxG}`; ganhoPorPagamento = etapas[idxG];
    }
  }
}


return [{
  json: {
    ...base,
    espiao_lock: _espiao,
    ganho_pre: etapaAtualEhGanho,
    stageId_aprovado: stageIdAprovado,
    etapa_mudou: !!ganhoPorPagamento || (!ganhoBloqueado && !perdaBloqueada && (mudouDeVerdade || reativou)),
    perda_bloqueada: perdaBloqueada,
    etapa_nova_nome: ganhoPorPagamento ? ganhoPorPagamento : (ganhoBloqueado || perdaBloqueada) ? '' : (reativou ? nomeReativ : (mudouDeVerdade ? etapas[idxNovo] : '')),
    ganho_bloqueado: ganhoBloqueado,
    motivo_transicao: ganhoPorPagamento ? 'cliente pagou (comprovante ou confirmacao do pagamento)' : (ganhoBloqueado || perdaBloqueada) ? '' : (reativou ? 'cliente voltou a conversar' : (out.motivo || ''))
  }
}];