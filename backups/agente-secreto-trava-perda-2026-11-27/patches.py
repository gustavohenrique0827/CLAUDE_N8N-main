import json
VALIDAR_DE = "\n\nreturn [{\n  json: {\n    ...base,"
VALIDAR_NOVO = r"""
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
"""
VALIDAR = [
  (VALIDAR_DE, "\n" + VALIDAR_NOVO + VALIDAR_DE),
  ("    etapa_mudou: !ganhoBloqueado && (mudouDeVerdade || reativou),", "    etapa_mudou: !!ganhoPorPagamento || (!ganhoBloqueado && !perdaBloqueada && (mudouDeVerdade || reativou)),"),
  ("    etapa_nova_nome: ganhoBloqueado ? '' : ", "    perda_bloqueada: perdaBloqueada,\n    etapa_nova_nome: ganhoPorPagamento ? ganhoPorPagamento : (ganhoBloqueado || perdaBloqueada) ? '' : "),
  ("    motivo_transicao: ganhoBloqueado ? '' : ", "    motivo_transicao: ganhoPorPagamento ? 'cliente pagou (comprovante ou confirmacao do pagamento)' : (ganhoBloqueado || perdaBloqueada) ? '' : "),
]
EXTRAIR = [(
 "if (_ehComercial && _semSinalDeProduto) { const _nzEt",
 r"""/* quem pagou ou esta comprando nunca e desqualificado por falta de produto no catalogo */ const _comprando = _intencaoForte.has(s.limpo.intencao) || (() => { try { return $('Buscar Mensagens Recentes').all().map(i => i.json).some(m => m && m.sender === 'contact' && /\[comprovante:|comprovante de pagamento|\b(fiz o pix|fiz o pagamento|pix (feito|enviado|realizado|mandado)|paguei|mandei o pix|pagamento (feito|efetuado|realizado)|segue o comprovante|ta pago|acabei de pagar|transferi)\b/.test(String(m.text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())); } catch (e) { return false; } })(); if (_ehComercial && _semSinalDeProduto && !_comprando) { const _nzEt""")]
PATCH_DE1 = "const merged = {\n"
PATCH_TRAVA = r"""// TRAVA (Agente Secreto): usa o estado lido AGORA do banco; analise antiga reprocessada nao desfaz Ganho nem joga quem pagou em perda.
const _doAgente = String(trigger.iaSummary || '').startsWith('[Agente Secreto]') || (!!trigger.scoreIA && /^(nenhuma|interesse|quer_reuniao|quer_proposta|quer_comprar|pediu_humano|sem_interesse)$/.test(String(trigger.intencao || '')));
let _stage = trigger.stageId || found.stageId;
if (_doAgente && trigger.stageId && trigger.stageId !== found.stageId) {
  let funis = []; try { funis = $('Buscar Funis (trava)').all().map(i => i.json); } catch (e) {}
  const nome = sid => { const s = String(sid || ''); const f = funis.find(x => x && x.id && s.startsWith(x.id + '-')); return f ? String((f.etapas || [])[Number(s.slice(f.id.length + 1))] || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() : ''; };
  const jaGanho = /^fechado$/i.test(String(found.status || '')) || /\bganh[oa]\b|fechad[oa]|convertid[oa]/.test(nome(found.stageId));
  const jaPagou = !!(found.customFields && Array.isArray(found.customFields.comprovantes) && found.customFields.comprovantes.length);
  const vaiParaPerda = /(desqualific|perdid|descart|nao\s*respond|nao\s*qualific)/.test(nome(trigger.stageId));
  if (jaGanho || (jaPagou && vaiParaPerda)) _stage = found.stageId;
}
"""
TOOL = [
  ("const found = $input.first().json;", "const found = $('Buscar Lead Atual').first().json;"),
  (PATCH_DE1, PATCH_TRAVA + PATCH_DE1),
  ("stageId: trigger.stageId || found.stageId,", "stageId: _stage,"),
]
def aplicar(codigo, trocas):
    for de, para in trocas:
        assert codigo.count(de) == 1, ('trecho', de[:60], codigo.count(de))
        codigo = codigo.replace(de, para)
    return codigo
