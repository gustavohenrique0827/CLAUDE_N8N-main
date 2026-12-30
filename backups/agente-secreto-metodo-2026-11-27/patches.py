FIM_VALIDAR = "\n\nreturn [{\n  json: {\n    ...base,"
BLOCO = r"""
// === METODO S.P.Y.: a IA so move por fato objetivo; perda e desqualificacao sao decisao do vendedor ===
let perdaSugerida = '', porFato = '';
{
  const _perda = n => /(desqualific|perdid|descart|nao\s*qualific)/.test(_nz(n));
  const _idx = () => stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
  if (_idx() >= 0 && _perda(etapas[_idx()])) { perdaSugerida = etapas[_idx()]; stageIdAprovado = idxAtual < 0 ? `${funilId}-0` : ''; reativou = false; }
  const _ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
  const nossos = [_ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), _ler('Buscar Colaborador da Sessao', 'nome'), _ler('Contexto da Empresa', 'empresa_nome')].map(n => _nz(n).split(/\s+/).filter(Boolean)).filter(t => t.length);
  const nosso = t => { const m = t.match(/pagador ([^;)\]]+)/); if (!m) return false; const p = m[1].split(/\s+/); return nossos.some(n => p.includes(n[0]) && p.includes(n[n.length - 1])); };
  let ms = []; try { ms = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  ms = ms.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 30);
  let pago = false, estorno = false, preco = false, cliente = false;
  for (const m of ms) {
    const idade = m.created_at ? (Date.now() - new Date(m.created_at).getTime()) / 86400000 : 0;
    if (idade > 15) continue;
    const t = _nz(m.text);
    if (m.sender === 'contact') {
      cliente = true;
      if (/estorn|reembols|devolv\w* (o |meu )?(dinheiro|valor|pix)|cancel\w* (a |o |minha |meu )?(compra|inscricao|pedido)/.test(t)) estorno = true;
      if (idade <= 3 && /\[comprovante:|\]\s*comprovante de pagamento - valor/.test(t) && !nosso(t)) pago = true;
    } else {
      if (idade <= 3 && /\b(recebi (o |seu |teu )?(pagamento|pix|comprovante)|pagamento (recebido|confirmado|aprovado)|pix (recebido|confirmado|caiu)|caiu (o|seu|teu) pix)\b/.test(t) && !/\b(nao|quando|assim que|apos|depois|se|caso)\b/.test(t)) pago = true;
      if (!/\[comprovante:|comprovante de pagamento/.test(t) && /r\$\s*\d|\b\d+([.,]\d{1,2})?\s*reais\b|\ba partir de\s*(r\$\s*)?\d|\b\d{2,}(\.\d{3})*,(00|50|90|99)\b|chave pix|link de pagamento|^\[documento\][^\n]*(orcamento|proposta)/.test(t)) preco = true;
    }
  }
  const comercial = (base.output || base).conversa_comercial !== false;
  const livre = !_espiao && !etapaAtualEhGanho && comercial && funilId && idxAtual >= 0;
  const idxG = etapas.findIndex(e => /\bganho\b|\bganha\b|fechad[oa]|convertid[oa]/.test(_nz(e)));
  const idxO = etapas.findIndex(e => /orcamento|propost|prosposta|oferta|preco/.test(_nz(e)));
  if (livre && pago && !estorno && idxG >= 0 && (idxAtual < idxG || _perda(base.etapa_atual_nome))) { stageIdAprovado = `${funilId}-${idxG}`; porFato = 'pagamento confirmado'; }
  else if (livre && preco && cliente && idxAtual === 0 && idxO > 0 && _idx() < idxO && !/^(kommo|maxdata)-/.test(funilId)) { stageIdAprovado = `${funilId}-${idxO}`; porFato = 'preco ou orcamento enviado'; }
}
"""
VALIDAR = [
  (FIM_VALIDAR, "\n" + BLOCO + FIM_VALIDAR),
  ("    etapa_mudou: !ganhoBloqueado && (mudouDeVerdade || reativou),", "    etapa_mudou: !!porFato || (!ganhoBloqueado && !perdaSugerida && (mudouDeVerdade || reativou)),"),
  ("    etapa_nova_nome: ganhoBloqueado ? '' : ", "    perda_sugerida: porFato ? '' : perdaSugerida,\n    etapa_nova_nome: porFato ? etapas[parseInt(stageIdAprovado.slice(funilId.length + 1), 10)] : (ganhoBloqueado || perdaSugerida) ? '' : "),
  ("    motivo_transicao: ganhoBloqueado ? '' : ", "    motivo_transicao: porFato ? porFato : (ganhoBloqueado || perdaSugerida) ? '' : "),
]
EXTRAIR = [("if (_ehComercial && _semSinalDeProduto) { const _nzEt", "/* metodo S.P.Y.: produto fora do catalogo nao desqualifica nem descarta conversa comercial */ if (false && _ehComercial && _semSinalDeProduto) { const _nzEt")]
REGRAS = [("return [{ json: j }];", "if (j.perda_sugerida && out.resumo_ia) out.resumo_ia += '\\nSugestao da IA (confirme): avaliar mover para ' + j.perda_sugerida + '.';\nreturn [{ json: j }];")]
TRAVA = r"""// TRAVA (Agente Secreto): confere o estado lido AGORA do banco; analise antiga reprocessada nao desfaz Ganho nem joga lead em perda.
const _doAgente = String(trigger.iaSummary || '').startsWith('[Agente Secreto]') || (!!trigger.scoreIA && /^(nenhuma|interesse|quer_reuniao|quer_proposta|quer_comprar|pediu_humano|sem_interesse)$/.test(String(trigger.intencao || '')));
let _stage = trigger.stageId || found.stageId;
if (_doAgente && trigger.stageId && trigger.stageId !== found.stageId) {
  let funis = []; try { funis = $('Buscar Funis (trava)').all().map(i => i.json); } catch (e) {}
  const nome = sid => { const s = String(sid || ''); const f = funis.find(x => x && x.id && s.startsWith(x.id + '-')); return f ? String((f.etapas || [])[Number(s.slice(f.id.length + 1))] || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() : ''; };
  const jaGanho = /^fechado$/i.test(String(found.status || '')) || /\bganh[oa]\b|fechad[oa]|convertid[oa]/.test(nome(found.stageId));
  if (jaGanho || /(desqualific|perdid|descart|nao\s*qualific)/.test(nome(trigger.stageId))) _stage = found.stageId;
}
"""
TOOL = [
  ("const found = $input.first().json;", "const found = $('Buscar Lead Atual').first().json;"),
  ("const merged = {\n", TRAVA + "const merged = {\n"),
  ("stageId: trigger.stageId || found.stageId,", "stageId: _stage,"),
  ("return [{ json: { erro: true,", "return [{ pairedItem: { item: 0 }, json: { erro: true,"),
  ("return [{ json: { erro: false,", "return [{ pairedItem: { item: 0 }, json: { erro: false,"),
]
def aplicar(codigo, trocas):
    for de, para in trocas:
        assert codigo.count(de) == 1, ('trecho', de[:60], codigo.count(de))
        codigo = codigo.replace(de, para)
    return codigo
