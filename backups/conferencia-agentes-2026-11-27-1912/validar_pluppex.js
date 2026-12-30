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
  const clienteComp = msgs.some(m => { const t = _nzGanho(m.text); return m.sender === 'contact' && _provaArquivo(t) && !pagadorEhNosso(t); });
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
      if (idade <= 3 && _provaArquivo(t) && !nosso(t)) pago = true;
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


return [{
  json: {
    ...base,
    espiao_lock: _espiao,
    ganho_pre: etapaAtualEhGanho,
    stageId_aprovado: stageIdAprovado,
    etapa_mudou: !!porFato || (!ganhoBloqueado && !perdaSugerida && (mudouDeVerdade || reativou)),
    perda_sugerida: porFato ? '' : perdaSugerida,
    etapa_nova_nome: porFato ? etapas[parseInt(stageIdAprovado.slice(funilId.length + 1), 10)] : (ganhoBloqueado || perdaSugerida) ? '' : (reativou ? nomeReativ : (mudouDeVerdade ? etapas[idxNovo] : '')),
    ganho_bloqueado: ganhoBloqueado,
    motivo_transicao: porFato ? porFato : (ganhoBloqueado || perdaSugerida) ? '' : (reativou ? 'cliente voltou a conversar' : (out.motivo || ''))
  }
}];