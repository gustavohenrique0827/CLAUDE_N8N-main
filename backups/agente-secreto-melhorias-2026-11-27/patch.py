# Melhorias 1 e 3 e estorno/engano sobre o codigo no ar de "Validar Transicao Etapa" e "Aplicar Regras Lead".
import json
BLOCO = r"""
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

"""
ANULADOS = r"""// Pagamento devolvido ou enviado por engano não vale: cada aviso (da loja ou do cliente) anula o último comprovante do cliente antes dele (até 48h).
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

"""

def um(c, a, b):
    assert c.count(a) == 1, a[:70]
    return c.replace(a, b)

def validar(c):
    c = um(c, "\n\nreturn [{\n  json: {\n    ...base,", "\n" + BLOCO + "return [{\n  json: {\n    ...base,")
    c = um(c, "etapa_mudou: !!porFato || (!ganhoBloqueado && !perdaSugerida && (mudouDeVerdade || reativou)),",
              "etapa_mudou: !!porFato || (!segurado && !ganhoBloqueado && !perdaSugerida && (mudouDeVerdade || reativou)),\n    etapa_segurada: segurado,\n    desqualificado_mantido: segurado.startsWith('desqualificado'),")
    c = um(c, "etapa_nova_nome: porFato ? etapas[parseInt(stageIdAprovado.slice(funilId.length + 1), 10)] : (ganhoBloqueado || perdaSugerida) ? ''",
              "etapa_nova_nome: porFato ? etapas[parseInt(stageIdAprovado.slice(funilId.length + 1), 10)] : (segurado || ganhoBloqueado || perdaSugerida) ? ''")
    c = um(c, "motivo_transicao: porFato ? porFato : (ganhoBloqueado || perdaSugerida) ? ''",
              "motivo_transicao: porFato ? porFato : (segurado || ganhoBloqueado || perdaSugerida) ? ''")
    c = um(c, "// === TRAVA DE GANHO", ANULADOS + "// === TRAVA DE GANHO")
    c = um(c, "return m.sender === 'contact' && _provaArquivo(t) && !pagadorEhNosso(t); });", "return m.sender === 'contact' && !_anulados.has(_chave(m)) && _provaArquivo(t) && !pagadorEhNosso(t); });")
    c = um(c, "if (idade <= 3 && _provaArquivo(t) && !nosso(t)) pago = true;", "if (idade <= 3 && !_anulados.has(_chave(m)) && _provaArquivo(t) && !nosso(t)) pago = true;")
    return c

def regras(c):
    return um(c, "if (ganho) out.orcamento_numerico = '';",
                 "if (ganho) out.orcamento_numerico = '';\nif (j.desqualificado_mantido === true) out.status_conversa = '';")

if __name__ == '__main__':
    cod = json.load(open('codigo_Pluppex.json'))
    open('validar_novo.js', 'w').write(validar(cod['Validar Transicao Etapa']))
    open('regras_novo.js', 'w').write(regras(cod['Aplicar Regras Lead']))
    open('validar_antes.js', 'w').write(cod['Validar Transicao Etapa'])
    print('ok')
