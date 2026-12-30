// === REPESCAGEM: entra quando o cliente diz com clareza por que parou; volta quando ele responde. Anota o motivo. ===
let repescagemLinha = '';
{
  const _atual = _nz(base.etapa_atual_nome);
  const _ehRep = n => /repescag|follow|nao\s*respond/.test(_nz(n));
  const _idxDe = r => etapas.findIndex(e => r.test(_nz(e)));
  const idxR = _idxDe(/repescag/) >= 0 ? _idxDe(/repescag/) : _idxDe(/follow/);
  let idxO = -1;
  for (const r of [/orcamento/, /propost|prosposta/, /cotac/, /oferta/, /preco/, /negocia/]) { idxO = _idxDe(r); if (idxO >= 0) break; }
  const comercial = (base.output || base).conversa_comercial !== false;
  const livre = !_espiao && !etapaAtualEhGanho && comercial && funilId && idxAtual >= 0 && porFato !== 'pagamento confirmado' && !/desqualific|perdid|descart|nao\s*qualific/.test(_atual);
  let banco = {}; try { banco = $('Buscar Lead Existente').first().json || {}; } catch (e) {}
  const alterado = new Date(banco.updated_at || 0).getTime() || 0;
  const hora = m => new Date(m.created_at || 0).getTime();
  const limpo = m => _nz(m.text).replace(/^\[audio\]\s*/, '').replace(/\s+/g, ' ').trim();
  const CONFIRMA = new Set('ok okay blz beleza obrigado obrigada obg valeu vlw bom boa dia tarde noite oi ola tudo bem sim nao certo ta entao show top joia de nada perfeito combinado ate logo mais k kk kkk rs rsrs'.split(' '));
  // fala que diz alguma coisa (não é só cumprimento, "ok" ou figurinha)
  const diz = m => { const t = limpo(m); if (!t || /^\[(figurinha|sticker|reacao)/.test(t)) return false; if (/^\[/.test(t)) return true; return t.split(/[^a-z0-9]+/).filter(w => w && !CONFIRMA.has(w)).length > 0; };
  const COMPRA = /\bpode (separar|fechar|mandar|entregar|reservar)\b|\bvou (querer|levar|ficar com|pegar)\b|\bquero (esse|essa|este|esta|comprar|fechar|um|uma|o|a)\b|\bfechado\b|\bmanda (o|a) (pix|link|chave)\b/;
  const RECUSA = /\bnao (quero|vou querer|preciso)\b|\bsem interesse\b|\bnao tenho (mais )?interesse\b|\bja comprei\b|\bcomprei (em|no|na) outr|\bdesisti\b|\bpode cancelar\b|\bpara de\b|\bnao me (chame|mande)\b/;
  const ADIOU = /\b(me )?(chama|chame|liga|ligue|procura|procure|retorna|fala comigo|manda mensagem)\b[^.!?\n]{0,30}\b(semana que vem|proxima semana|mes que vem|proximo mes|dia \d{1,2}|mais pra frente|depois do dia)|\b(semana que vem|proxima semana|mes que vem|proximo mes|quando (eu )?receber|so (no )?dia \d{1,2}|depois do pagamento)\b[^.!?\n]{0,40}\b(eu )?(compro|pego|fecho|volto|vejo|resolvo|te chamo|te falo|falo|chamo|vou ai|passo)\b|\b(vou deixar|vai ficar|deixa)\b[^.!?\n]{0,20}\b(pra|para)\b[^.!?\n]{0,12}\b(depois|semana que vem|mes que vem|proximo mes|mais pra frente)\b/;
  const PRECO_ALTO = /(?<!nao )(?<!nem )\b(ta|esta|achei|ficou|e|muito|bem|meio)\s+(muito\s+|um pouco\s+|meio\s+)?(caro|puxado|salgado)\b|\bfora do (meu )?orcamento\b|\bsem (condicao|condicoes|dinheiro|grana)\b|\bagora nao (consigo|posso|da pra|da para|tenho como) (comprar|pagar|fechar|investir|gastar)\b|\bnao (vou conseguir|consigo|posso) (pagar|comprar|fechar)\b/;
  const NEGOCIA = /\bdesconto\b|\bparcel|\bfaz (por|mais barato)\b|\bconsegue (fazer|por|melhorar)\b|\bmelhora\b|\bmenos\b/;
  const PESQUISA = /\bvou (dar uma )?(pensar|pesquisar|analisar|avaliar|comparar|cotar|orcar)\b|\bvou (ver|olhar|pesquisar) (em )?outr[oa]s?\b|\b(preciso|deixa eu|deixe eu|vou ter que) (pensar|pesquisar|analisar|avaliar)\b|\bvou ver (aqui )?(e )?(te )(falo|aviso|chamo|retorno)\b/;
  const SEM_ESTOQUE = /\bsem estoque\b|\bem falta\b|\besgot(ou|ado|ada)\b|\bacabou o estoque\b|\bnao (temos|tenho|tem|vou ter) (mais )?(em estoque|disponivel|no momento)\b|\b(esse|essa) (modelo|numero|tamanho|cor|produto|peca)\b[^.!?\n]{0,25}\b(acabou|nao tem mais|nao temos mais)\b|\b(acabou|nao temos mais) (esse|essa)\b/;
  const ALTERNATIVA = /(?<!nao )\bvou ter\b|(?<!nao )\b(tenho|temos) (a|o|um|uma|no|na)\b|\bvai estar com\b|\bdesconto\b|\blembra\b|\bmas (tenho|temos|tem|posso)\b|\boutr[oa]s? (modelo|opc|cor|numero|marca|tamanho)|\bposso te (mandar|mostrar|oferecer)\b/;
  const motivoCliente = t => RECUSA.test(t) || COMPRA.test(t) ? '' : ADIOU.test(t) ? 'adiou' : (PRECO_ALTO.test(t) && !NEGOCIA.test(t)) ? 'preço' : PESQUISA.test(t) ? 'vai pesquisar' : '';

  let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); } catch (e) {}
  msgs = msgs.slice().sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  const recente = m => Date.now() - hora(m) <= 2 * 86400000;
  const nova = m => recente(m) && hora(m) >= alterado - 600000;
  const falas = msgs.filter(m => m.sender === 'contact' && diz(m));
  const ultima = falas[falas.length - 1];
  const daLoja = msgs.filter(m => m.sender !== 'contact');
  const jaTeveePreco = (idxO > 0 && idxAtual >= idxO) || daLoja.some(m => /r\$\s*\d|\b\d+([.,]\d{1,2})?\s*reais\b|chave pix|link de pagamento|^\[documento\][^\n]*(orcamento|proposta)/.test(_nz(m.text)));

  let motivo = '', prova = null;
  if (ultima && recente(ultima)) { const m = motivoCliente(limpo(ultima)); if (m && jaTeveePreco) { motivo = m; prova = ultima; } }
  if (!motivo) {
    const loja = daLoja.filter(m => !/^\[(imagem|documento|video)/.test(_nz(m.text))).filter(m => SEM_ESTOQUE.test(limpo(m)) && !ALTERNATIVA.test(limpo(m))).pop();
    if (loja && recente(loja) && falas.length && !falas.some(f => hora(f) > hora(loja))) { motivo = 'sem estoque'; prova = loja; }
  }
  const anotar = () => {
    const t = limpo(prova);
    const quando = motivo === 'adiou' ? (t.match(/semana que vem|proxima semana|mes que vem|proximo mes|dia \d{1,2}|mais pra frente|quando (eu )?receber|depois do pagamento/) || [''])[0] : '';
    const esperado = motivo === 'preço' ? (t.match(/\b(?:so tenho|tenho|consigo pagar|fecho por|fecho em|pago ate)\s*(?:r\$\s*)?(\d{2,6}(?:,\d{2})?)\b(?!\s*(x|vezes|dias))/) || [])[1] : '';
    const dito = String(prova.text).replace(/^\[[^\]]*\]\s*/, '').replace(/\s+/g, ' ').trim().slice(0, 120);
    return 'Motivo: ' + motivo + (quando ? ' · Retorno: ' + quando : '') + (esperado ? ' · Esperava: R$ ' + esperado : '') + ' · ' + (prova.sender === 'contact' ? 'Cliente' : 'Loja') + ' disse: "' + dito + '"';
  };
  const idxAlvoAtual = () => stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
  const anterior = (String(banco.iaSummary || '').match(/^Motivo: .*$/m) || [''])[0];

  if (livre && idxR >= 0) {
    const emRep = _ehRep(base.etapa_atual_nome);
    const respostas = alterado ? falas.filter(m => recente(m) && hora(m) > alterado) : [];
    // "Não Respondeu" só conta como repescagem para a volta quando o preço já tinha sido enviado.
    const podeVoltar = emRep && idxO >= 0 && idxO !== idxAtual && (!/nao\s*respond/.test(_atual) || jaTeveePreco);
    if (emRep) {
      const voltou = respostas.length && !motivo && !respostas.some(m => RECUSA.test(limpo(m)));
      if (voltou && podeVoltar) { stageIdAprovado = `${funilId}-${idxO}`; porFato = 'cliente respondeu na repescagem'; segurado = ''; reativou = false; }
      else {
        // Continua em repescagem: a IA não tira o lead daqui por conta própria.
        if (!/nao\s*respond/.test(_atual) && idxAlvoAtual() >= 0 && idxAlvoAtual() !== idxAtual) { stageIdAprovado = ''; porFato = ''; reativou = false; segurado = 'repescagem: aguardando o cliente responder'; }
        repescagemLinha = motivo && nova(prova) ? anotar() : anterior;
      }
    } else if (motivo && nova(prova)) {
      stageIdAprovado = `${funilId}-${idxR}`; porFato = 'repescagem: ' + motivo; segurado = ''; reativou = false;
      repescagemLinha = anotar();
    }
  }
  // Sem frase clara, a IA não manda para a Repescagem quem está conversando (quem nunca respondeu continua podendo ir).
  const alvo = idxAlvoAtual();
  if (!porFato && alvo >= 0 && alvo !== idxAtual && msgs.some(m => m.sender === 'contact') && /repescag|follow/.test(_nz(etapas[alvo]))) {
    stageIdAprovado = idxAtual < 0 && funilId ? `${funilId}-0` : ''; reativou = false; segurado = 'repescagem: sem frase clara do cliente';
  }
}

