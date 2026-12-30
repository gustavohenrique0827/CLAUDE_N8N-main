// ===== Regras determinísticas pós-IA (Agente Secreto) — mesmas regras validadas em teste =====
const _sa = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const RX_COMPRA = /comprovante|chave pix|nosso pix|pix (e|é) o nosso|bem-vind[oa] ao|inscricao (confirmada|validad)|ja (fiz|enviei|paguei)/;
const RX_PEDIU_VALOR = /(gostaria|queria|quero|preciso) (de )?saber (qual|quanto)|qual (e |seria )?(o )?(valor|preco|investimento)|quanto (custa|fica|e)\b|em ate quantas vezes|da pra parcelar|\bpreco\?/;
const RX_CLI_COMPRA = /vou (fechar|garantir|comprar|me inscrever|pagar)|quero (comprar|fechar|me inscrever|garantir (a )?(minha )?(vaga|participacao)|contratar|reservar)|pode (reservar|me inscrever|fechar|mandar (o )?(pix|link|boleto|dados (de )?pagamento))|me (manda|envia|passa) (o )?(pix|link|boleto|dados (de )?pagamento)|como (eu )?pago\b|pode (cobrar|emitir)/;
const RX_CLI_REUNIAO = /pode ser (hoje|amanha|as|a partir)\b|podemos (marcar|agendar)|vamos (marcar|agendar)|me (liga|ligue|chama)\b|video ?chamada|chamada de video|(ligacao|reuniao|call) (as|hoje|amanha)/;
const ORDEM_INT = ['nenhuma', 'interesse', 'quer_reuniao', 'quer_proposta', 'quer_comprar'];
function linhasConversa(promptUsuario) {
  const m = String(promptUsuario || '').match(/Conversa:\n([\s\S]*?)(?:\nAgora:|\nData e hora atuais)/);
  return (m ? m[1] : '').split('\n').filter(l => l.trim() && !/transcri/i.test(l));
}
// intenção: sem fala real do Cliente => nenhuma; só SOBE com evidência explícita; nunca desce; sem_interesse/pediu_humano intocados
function ajustarIntencao(intencao, linhas) {
  const L = linhas.map(_sa);
  const _SAUD = new Set(['oi','ola','opa','ai','bom','boa','dia','tarde','noite','tudo','bem','joia','como','vai','voce','senhor','ok','okay','obrigado','obrigada','valeu','e','o','a']);
  const soSaudacao = l => { const w = _sa(l.replace(/^\[Cliente\]:\s*/, '')).split(/[^a-z0-9]+/).filter(Boolean); return w.length > 0 && w.every(x => _SAUD.has(x)); };   // "Boa tarde, tudo bem?" / "ok" / "obrigado" nao demonstram interesse
  const cli = linhas.filter(l => l.startsWith('[Cliente]:') && !/selecione uma das op|agradece seu contato/i.test(l) && l.trim() !== '[Cliente]:' && !soSaudacao(l));
  if (!cli.length) return { v: 'nenhuma', motivo: 'cliente nao falou' };
  if (intencao === 'sem_interesse' || intencao === 'pediu_humano') return { v: intencao, motivo: '' };
  const cliN = cli.map(_sa);
  let sug = null;
  if (L.some(l => RX_COMPRA.test(l)) || cliN.some(l => RX_CLI_COMPRA.test(l))) sug = 'quer_comprar'; else if (cliN.some(l => RX_PEDIU_VALOR.test(l))) sug = 'quer_proposta'; else if (cliN.some(l => RX_CLI_REUNIAO.test(l))) sug = 'quer_reuniao';
  if (sug && ORDEM_INT.includes(intencao) && ORDEM_INT.indexOf(sug) > ORDEM_INT.indexOf(intencao)) return { v: sug, motivo: 'evidencia explicita (' + intencao + ' -> ' + sug + ')' };
  return { v: intencao, motivo: '' };
}
// funil: palavras-chave POR CLIENTE. Se a conversa casa com UM único funil, ele vence o palpite do modelo.
function funilPorPalavras(textoConversa, nomesFunis, palavras) {
  const t = _sa(textoConversa), casam = [];
  for (const nome of nomesFunis) { const pal = palavras[_sa(nome)]; if (pal && pal.some(p => new RegExp(p).test(t))) casam.push(nome); }
  return casam.length === 1 ? casam[0] : null;
}
// lê "palavras: termo1, termo2" do contexto_ia de cada funil (cadastrado no SPY) e junta com PALAVRAS_FUNIL fixas
function palavrasDosFunis(funis, fixas) {
  const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const out = {};
  for (const [k, v] of Object.entries(fixas || {})) out[k] = v.slice();
  for (const f of (funis || [])) { const m = String(f.contexto_ia || '').match(/palavras?\s*:\s*([^\n]+)/i); if (!m) continue;
    const termos = m[1].split(/[,;|]/).map(x => _sa(x).trim()).filter(x => x.length >= 3).map(x => '\\b' + esc(x) + '\\b'); if (!termos.length) continue;
    const k = _sa(f.nome); out[k] = (out[k] || []).concat(termos); }
  return out;
}
// ---- palavras AUTOMÁTICAS a partir do nome/tipo do funil (zero configuração): serve a qualquer cliente que cadastre um novo funil ----
const _STOP_FUNIL = new Set(['funil','funis','comercial','vendas','venda','cliente','clientes','interno','interna','base','organizar','total','leads','lead','entrada','etapa','geral','novo','nova','principal','processo','atendimento','kommo','pipeline','padrao','default','para','sobre','todos','todas','mais','menos','ganha','perdida','ganho','perdido','contato','inicial','servicos','empresa']);
function palavrasAuto(funis) {
  const out = {};
  for (const f of (funis || [])) {
    const fonte = _sa(String(f.nome || '') + ' ' + (/^comercial$/i.test(String(f.tipo || '').trim()) ? '' : String(f.tipo || '')));
    const toks = [...new Set(fonte.split(/[^a-z0-9]+/).filter(t => t.length >= 5 && !_STOP_FUNIL.has(t)).map(t => t.replace(/s$/, '')))];
    if (toks.length) out[_sa(f.nome)] = toks;
  }
  return out;
}
// decide por palavras do CLIENTE (nunca do vendedor, para não confundir com fala de venda); só vale se exatamente UM funil casar
function funilAutoPorNome(linhasCliente, funis) {
  const t = _sa(linhasCliente.join(' ')), P = palavrasAuto(funis), casam = [];
  for (const f of funis) { const pal = P[_sa(f.nome)]; if (pal && pal.some(p => new RegExp('\\b' + p + 's?\\b').test(t))) casam.push(f.nome); }
  return casam.length === 1 ? casam[0] : null;
}

const PALAVRAS_FUNIL = {};  // palavras-chave por funil: configuracao deste cliente
// ---- Sanitizacao deterministica da saida da IA (nada invalido chega ao CRM) ----
const UFS = new Set(['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']);
const VAZIOS = new Set(['null','undefined','n/a','na','nao informado','não informado','nao mencionado','não mencionado','nenhum','nenhuma','vazio','-','—','desconhecido','sem informacao','sem informação']);
function sanitizarSaida(out, etapas, agora) {
  const log = [];
  const limpo = { ...out };
  const str = (k, max) => {
    let v = limpo[k];
    if (v === null || v === undefined) { limpo[k] = ''; return ''; }
    if (typeof v !== 'string') v = String(v);
    v = v.replace(/\s+/g, ' ').trim();
    if (VAZIOS.has(v.toLowerCase())) { if (v) log.push(k + ': valor vazio descartado'); v = ''; }
    if (max && v.length > max) { v = v.slice(0, max); log.push(k + ': cortado'); }
    limpo[k] = v; return v;
  };
  ['nome_lead','apelido','interesse','empresa','cnpj','email','cidade','estado','titulo_oportunidade','cargo_decisor','etapa_funil','status_conversa','intencao','origem_citada','data_hora_agendamento','observacoes','titulo_tarefa','descricao_tarefa','prazo_tarefa','produto_interesse','orcamento','necessidade','autoridade','urgencia','objecao','quebra_objecao','proximo_passo','resumo_conversas'].forEach(k => str(k, k === 'resumo_conversas' ? 1800 : (k === 'observacoes' || k === 'descricao_tarefa' || k === 'proximo_passo' ? 600 : 200)));
  // nome: nunca generico
  if (/^(cliente|lead|contato|responsavel|responsável|usuario|usuário)$/i.test(limpo.nome_lead)) { limpo.nome_lead = ''; log.push('nome_lead: generico descartado'); }
  if (/\d{6,}/.test(limpo.nome_lead)) { limpo.nome_lead = ''; log.push('nome_lead: parecia telefone'); }
  // email
  if (limpo.email) { const m = limpo.email.match(/[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}/); if (m) limpo.email = m[0].toLowerCase(); else { limpo.email = ''; log.push('email: invalido'); } }
  // cnpj com digitos verificadores
  if (limpo.cnpj) {
    const d = limpo.cnpj.replace(/\D/g, '');
    const calc = (b, pesos) => { let s = 0; for (let i = 0; i < pesos.length; i++) s += Number(b[i]) * pesos[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
    let ok = d.length === 14 && !/^(\d)\1+$/.test(d);
    if (ok) { const d1 = calc(d, [5,4,3,2,9,8,7,6,5,4,3,2]); const d2 = calc(d, [6,5,4,3,2,9,8,7,6,5,4,3,2]); ok = d1 === Number(d[12]) && d2 === Number(d[13]); }
    if (ok) limpo.cnpj = d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5'); else { limpo.cnpj = ''; log.push('cnpj: invalido descartado'); }
  }
  // UF
  if (limpo.estado) { const uf = limpo.estado.toUpperCase().replace(/[^A-Z]/g, ''); if (UFS.has(uf)) limpo.estado = uf; else { limpo.estado = ''; log.push('estado: UF invalida'); } }
  // enums
  const intents = ['nenhuma','interesse','quer_reuniao','quer_proposta','quer_comprar','pediu_humano','sem_interesse'];
  const it = limpo.intencao.toLowerCase().replace(/[\s-]+/g, '_');
  limpo.intencao = intents.includes(it) ? it : 'nenhuma'; if (it && !intents.includes(it)) log.push('intencao: fora da lista');
  const stat = ['Novo','Em Negociacao','Agendado','Confirmado','Cancelado'];
  const sn = stat.find(s => s.toLowerCase() === limpo.status_conversa.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''));
  limpo.status_conversa = sn || ''; if (limpo.status_conversa === '' && out.status_conversa) log.push('status_conversa: fora da lista');
  const ur = limpo.urgencia.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  limpo.urgencia = ur.startsWith('alt') ? 'Alta' : ur.startsWith('med') ? 'Media' : ur.startsWith('bai') ? 'Baixa' : ''; 
  // etapa so se existir na lista do SPY
  if (limpo.etapa_funil) {
    const alvo = limpo.etapa_funil.toLowerCase().trim();
    const e = (etapas || []).find(x => String(x).toLowerCase().trim() === alvo);
    if (e) limpo.etapa_funil = e; else { limpo.etapa_funil = ''; log.push('etapa_funil: nao existe no funil'); }
  }
  // datas
  const dataValida = (k, tolerancia) => {
    let v = limpo[k]; if (!v) return;
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) { limpo[k] = ''; log.push(k + ': formato invalido'); return; }
    if (!/(Z|[+-]\d{2}:?\d{2})$/.test(v)) v = v.replace(/(\.\d+)?$/, '') + (v.length === 16 ? ':00' : '') + '-03:00';
    const t = new Date(v).getTime();
    if (!Number.isFinite(t)) { limpo[k] = ''; log.push(k + ': data invalida'); return; }
    if (t < agora.getTime() - tolerancia) { limpo[k] = ''; log.push(k + ': data no passado descartada'); return; }
    limpo[k] = v;
  };
  dataValida('data_hora_agendamento', 36 * 3600 * 1000);
  dataValida('prazo_tarefa', 36 * 3600 * 1000);
  if (!limpo.titulo_tarefa) { limpo.descricao_tarefa = ''; limpo.prazo_tarefa = ''; }
  return { limpo, log };
}
// ---- Resolver produtos pelo catalogo do SPY (sem nada fixo por empresa) ----
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const stem = t => t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t;
const STOP = new Set(['de','do','da','dos','das','para','com','sem','por','que','uma','uns','umas','como','mais','muito','curso','cursos','servico','servicos','produto','produtos','plano','planos','solucao','tipo','sobre','quero','gostaria','saber','valor','preco','investimento','tenho','estou','voce','voces','bom','boa','dia','tarde','noite']);
const toks = s => norm(s).split(' ').map(stem).filter(t => t.length >= 4 && !STOP.has(t));

const _ATRIB = new Set('masculino masculina feminino feminina unissex infantil adulto adulta juvenil preto preta branco branca azul verde vermelho vermelha amarelo amarela rosa cinza roxo roxa laranja marrom bege dourado dourada prata tamanho modelo original premium basico basica novo nova unidade pack'.split(' '));
// Item de varejo (nome com cor/genero ou todo em maiusculas) so vale se o tipo da peca (1a palavra) ou o nome inteiro for dito: cor, genero ou marca sozinhos nao bastam.
const _bateItem = (nome, tCli, tMod, textoCliente, campos) => { const t = toks(nome); const varejo = t.some(x => _ATRIB.has(x)) || (String(nome) === String(nome).toUpperCase() && /[A-Z]{4}/.test(nome)); if (!varejo) return true; const nn = norm(nome); if (nn.length >= 6 && (norm(textoCliente).includes(nn) || norm(campos.join(' ')).includes(nn))) return true; const tipo = t.find(x => !_ATRIB.has(x)); return !!tipo && (tCli.includes(tipo) || tMod.includes(tipo)); };
function resolverProdutos(catalogo, textoCliente, camposModelo, idsModelo) {
  const prods = catalogo.filter(p => p && p.id && p.name);
  const validos = new Set(prods.map(p => String(p.id)));
  // ids do modelo: so vale o que existe no catalogo
  const ids = new Set((idsModelo || []).map(String).filter(i => validos.has(i)));
  // frequencia de cada token no catalogo: token que so aparece em UM produto identifica esse produto
  const freq = {};
  const nomeToks = prods.map(p => new Set(toks(p.name)));
  nomeToks.forEach(set => set.forEach(t => { freq[t] = (freq[t] || 0) + 1; }));
  const textoMod = toks(camposModelo.join(' '));
  const textoCli = toks(textoCliente);
  const placar = prods.map((p, i) => {
    let s = 0;
    nomeToks[i].forEach(t => {
      if (freq[t] !== 1 || _ATRIB.has(t)) return;                       // token nao distintivo
      if (textoMod.includes(t)) s += 3;                // o modelo ja citou
      if (textoCli.includes(t)) s += 2;                // o cliente disse
    });
    // nome completo do produto dito literalmente
    const nn = norm(p.name);
    if (nn.length >= 6 && (norm(textoCliente).includes(nn) || norm(camposModelo.join(' ')).includes(nn))) s += 5;
    return { id: String(p.id), name: p.name, s };
  }).filter(x => x.s > 0 && _bateItem(x.name, textoCli, textoMod, textoCliente, camposModelo)).sort((a, b) => b.s - a.s);
  const achados = [];
  if (placar.length) {
    const topo = placar[0].s;
    placar.filter(x => x.s === topo || x.s >= topo - 1).slice(0, 3).forEach(x => { ids.add(x.id); achados.push(x.name); });
  }
  return { ids: [...ids].slice(0, 3), achados };
}


// ---- Fill-only-missing e deduplicacao (o agente so completa o que falta; nao repete tarefa/reuniao/nota) ----
const _norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const _tk = s => new Set(_norm(s).split(' ').filter(t => t.length >= 4));
const _contem = (a, b) => { // fracao dos tokens de a presentes em b
  const A = _tk(a), B = _tk(b); if (!A.size) return 0; let n = 0; A.forEach(t => { if (B.has(t)) n++; }); return n / A.size; };
function deduplicar(limpo, ctx, log) {
  const lead = ctx.lead || {};
  if (lead.id) {
    const cf = (lead.customFields && typeof lead.customFields === 'object') ? lead.customFields : {};
    const manter = (campo, atual) => { if (atual && String(atual).trim()) { if (limpo[campo]) log.push(campo + ': ja cadastrado, mantido'); limpo[campo] = ''; } };
    manter('empresa', lead.company); manter('cnpj', lead.cnpj); manter('email', lead.email);
    manter('cidade', lead.city); manter('estado', lead.state); manter('cargo_decisor', cf.currentRole); manter('origem_citada', cf.origemCitada);
  }
  // reuniao: nao cria outra se ja existe uma agendada perto do mesmo horario
  if (limpo.data_hora_agendamento) {
    const alvo = new Date(limpo.data_hora_agendamento).getTime();
    const dup = (ctx.reunioes || []).some(r => { const t = new Date(r.scheduledAt).getTime(); return Number.isFinite(t) && !/cancel/i.test(String(r.status || '')) && Math.abs(t - alvo) <= 90 * 60 * 1000; });
    if (dup) { limpo.data_hora_agendamento = ''; log.push('reuniao: ja existe uma neste horario'); }
  }
  // tarefa: nao repete follow-up parecido ainda aberto
  if (limpo.titulo_tarefa) {
    const dup = (ctx.tarefas || []).some(t => !/done|conclu|cancel/i.test(String(t.status || '')) && (_norm(t.title) === _norm(limpo.titulo_tarefa) || _contem(limpo.titulo_tarefa, t.title) >= 0.6 || _contem(t.title, limpo.titulo_tarefa) >= 0.8));
    if (dup) { limpo.titulo_tarefa = ''; limpo.descricao_tarefa = ''; limpo.prazo_tarefa = ''; log.push('tarefa: ja existe uma parecida em aberto'); }
  }
  // nota: nao repete a mesma observacao
  if (limpo.observacoes && lead.notes && _contem(limpo.observacoes, typeof lead.notes === 'string' ? lead.notes : JSON.stringify(lead.notes)) >= 0.8) { limpo.observacoes = ''; log.push('nota: observacao ja registrada'); }
  return limpo;
}


// Ancoragem: dado de contato so vale se aparece de fato na conversa (modelos pequenos inventam "cliente@empresa.com", "Empresa do Cliente"...).
function ancorar(L, texto, log) {
  const nz = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const T = nz(texto), Td = T.replace(/\D/g, '');
  const toks = s => nz(s).split(/[^a-z0-9]+/).filter(t => t.length >= 3);
  const presente = s => { const k = toks(s); if (!k.length) return false; return k.filter(t => T.includes(t)).length / k.length >= 0.6; };
  if (L.email && !T.includes(nz(L.email))) { log.push('email: nao aparece na conversa, descartado'); L.email = ''; }
  if (L.cnpj && !Td.includes(String(L.cnpj).replace(/\D/g, ''))) { log.push('cnpj: nao aparece na conversa, descartado'); L.cnpj = ''; }
  ['nome_lead', 'empresa', 'cidade'].forEach(k => { if (L[k] && !presente(L[k])) { log.push(k + ': nao aparece na conversa, descartado'); L[k] = ''; } });
  if (/^(nome do cliente|empresa do cliente|cliente|n\/a|nao informado)$/i.test(nz(L.nome_lead))) L.nome_lead = '';
  if (/^(nome do cliente|empresa do cliente|nao informado)$/i.test(nz(L.empresa))) L.empresa = '';
  return L;
}
// Evidencia: modelo pequeno inventa agendamento/tarefa/cargo a partir do proprio prompt (ex.: "Empresa XYZ", data de amanha). So vale o que a conversa sustenta.
function evidencia(L, texto, textoCliente, log) {
  const nz = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const T = nz(texto);
  const PLACEHOLDER = /\b(xyz|exemplo|fulano|ciclano|empresa x|cliente x|nome do cliente|empresa do cliente|lorem)\b/;
  ['titulo_tarefa', 'descricao_tarefa', 'titulo_oportunidade', 'observacoes', 'proximo_passo', 'resumo_conversas', 'necessidade', 'interesse', 'cargo_decisor', 'autoridade'].forEach(k => {
    if (L[k] && PLACEHOLDER.test(nz(L[k]))) { log.push(k + ': texto generico/inventado, descartado'); L[k] = ''; }
  });
  const toks = s => nz(s).split(/[^a-z0-9]+/).filter(t => t.length >= 4);
  ['cargo_decisor', 'autoridade', 'objecao', 'quebra_objecao'].forEach(k => {
    if (L[k]) { const t = toks(L[k]); if (t.length && t.filter(x => T.includes(x)).length / t.length < 0.6) { log.push(k + ': nao aparece na conversa, descartado'); L[k] = ''; } }
  });
  const temCliente = String(textoCliente || '').trim().length > 0;
  const temHorario = /(\d{1,2}\s*(h\b|hs\b|horas?\b|:\d{2})|amanha|hoje|depois de amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo|dia \d{1,2}|\d{1,2}\/\d{1,2}|semana que vem|proxima semana|mes que vem|as \d{1,2})/.test(T);
  if (!temCliente || !temHorario) {
    ['data_hora_agendamento', 'prazo_tarefa', 'titulo_tarefa', 'descricao_tarefa'].forEach(k => {
      if (L[k]) { log.push(k + ': sem ' + (!temCliente ? 'mensagem do cliente' : 'data/horario na conversa') + ', descartado'); L[k] = ''; }
    });
  }
  return L;
}
// Completa por codigo o que e facil e limpa o que o modelo pequeno devolve de enfeite ("Nao informado", objetos no lugar de texto).
function completar(L, textoCliente, log) {
  const nz = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const FILLER = /^(nao informad[oa]s?|nao especificad[oa]s?|n\/a|na|nenhum[a]?|desconhecid[oa]|sem informacao|null|undefined|-+)$/;
  Object.keys(L).forEach(k => { if (typeof L[k] === 'string' && FILLER.test(nz(L[k]))) L[k] = ''; });
  const nomeProd = p => typeof p === 'string' ? p : (p && (p.nome || p.name)) || '';
  if (Array.isArray(L.produto_interesse)) L.produto_interesse = L.produto_interesse.map(nomeProd).filter(Boolean).join(' | ');
  else if (L.produto_interesse && typeof L.produto_interesse === 'object') L.produto_interesse = String(nomeProd(L.produto_interesse));
  const t = String(textoCliente || '');
  if (!L.email) { const m = t.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/); if (m) { L.email = m[0].toLowerCase(); log.push('email: extraido do texto do cliente'); } }
  if (!L.cnpj) {
    const m = t.match(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/);
    if (m) {
      const d = m[0].replace(/\D/g, ''); const dv = n => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += +d[i] * p--; if (p < 2) p = 9; } const r = s % 11; return r < 2 ? 0 : 11 - r; };
      if (d.length === 14 && !/^(\d)\1+$/.test(d) && dv(12) === +d[12] && dv(13) === +d[13]) { L.cnpj = d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5'); log.push('cnpj: extraido do texto do cliente'); }
    }
  }
  return L;
}
// Enriquecimento por codigo: intencao por regra (quando o modelo diz "nenhuma"), CPF validado, area de atuacao e nome do decisor ancorados na conversa.
function enriquecer(L, raw, textoTodo, textoCliente, log) {
  const nz = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const C = nz(textoCliente), T = nz(textoTodo);
  if (!L.intencao || L.intencao === 'nenhuma') {
    const R = [['sem_interesse', /(nao tenho interesse|sem interesse|nao quero|pare de|para de me|nao me chame|descadastr)/], ['pediu_humano', /(falar com (um |uma )?(atendente|humano|pessoa|vendedor)|quero um humano)/],
      ['quer_comprar', /(quero (comprar|contratar|fechar|assinar)|vou (comprar|contratar|fechar)|pode fechar|manda o (link|pix|boleto)|fechamos|vamos fechar)/], ['quer_reuniao', /(reuniao|agendar|marcar (uma )?(conversa|call|reuniao)|podemos conversar|me liga|me ligue|chamada de video|videochamada)/],
      ['quer_proposta', /(proposta|orcamento|quanto custa|qual (o )?(valor|preco)|valores)/], ['interesse', /(tenho interesse|gostaria de saber|quero saber|me interessa|como funciona|quais (os )?(produtos|servicos|planos)|voces? (tem|trabalha)|que (voce|voces) (faz|fazem))/]];
    /* So a fala RECENTE (48 h) define a intencao: frase antiga nao vira venda. */ const _Cr = (() => { try { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); return nz(ms.filter(m => m.sender === 'contact' && (!m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000)).map(m => m.text).join(' . ')); } catch (e) { return C; } })(); for (const [k, re] of R) if (re.test(_Cr)) { L.intencao = k; log.push('intencao: inferida pela fala do cliente (' + k + ')'); break; }
  }
  const presente = s => { const k = nz(s).split(/[^a-z0-9]+/).filter(t => t.length >= 3); return k.length && k.filter(t => T.includes(t)).length / k.length >= 0.6; };
  L.interacao = (raw && typeof raw.interacao === 'string' && !/\b(xyz|exemplo|fulano)\b/.test(nz(raw.interacao))) ? raw.interacao.trim().slice(0, 500) : '';
  ['setor', 'decisor_nome'].forEach(k => {
    const v = raw && typeof raw[k] === 'string' ? raw[k].trim() : '';
    if (v && !/^(nao informad|n\/a|nenhum|null|-)/.test(nz(v)) && presente(v) && !/\b(xyz|exemplo|fulano)\b/.test(nz(v))) L[k] = v; else L[k] = '';
  });
  // Cliente pediu proposta/reuniao: garante a tarefa de acompanhamento (prazo: amanha 09h) mesmo sem data dita; a deduplicacao evita repetir.
  if (!L.titulo_tarefa && ['quer_proposta', 'quer_reuniao'].includes(L.intencao) && String(textoCliente || '').trim()) {
    const ymd = new Date(Date.now() + 86400000).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
    L.titulo_tarefa = (L.intencao === 'quer_proposta' ? 'Enviar proposta' : 'Agendar reuniao') + (L.nome_lead ? ' a ' + L.nome_lead : '');
    L.prazo_tarefa = L.prazo_tarefa || (ymd + 'T09:00:00-03:00'); log.push('tarefa: criada pelo pedido do cliente (' + L.intencao + ')');
  }
  if (!L.cpf) {
    const t = String(textoCliente || '').replace(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, ' ');
    const m = t.match(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/);
    if (m) {
      const d = m[0].replace(/\D/g, ''); const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
      if (d.length === 11 && !/^(\d)\1+$/.test(d) && dv(9) === +d[9] && dv(10) === +d[10]) { L.cpf = d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4'); log.push('cpf: extraido do texto do cliente'); }
    }
  }
  return L;
}
// Sanitiza a saida da IA e confere produtos contra o catalogo do SPY antes de qualquer gravacao.
const raw = $input.first().json; const o = raw.output || raw;
const pe = $('Montar Prompt Extracao').first().json;
const _normFunilSel = v => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
let _funilIdResolvido = pe.funil_id_escolhido || '';
let etapas = pe.etapas_funil || [];
const _funisDisp = Array.isArray(pe.funis_disponiveis) ? pe.funis_disponiveis : [];
// Lead ja existe: nunca troca de funil/pipeline por causa da conversa desta mensagem, so a etapa pode mudar. Usa o funil real do lead (prefixo do stageId dele) em vez de adivinhar pela conversa.
try {
  const _leadPin = $('Buscar Lead Existente').first().json || {};
  if (_leadPin && _leadPin.id && _leadPin.stageId) {
    const _stageStrPin = String(_leadPin.stageId);
    const _funilDoLead = _stageStrPin.replace(/-(\d+)$/, '');
    const _candidatosPin = _funisDisp.length ? _funisDisp.map(f => f.id) : (_funilIdResolvido ? [_funilIdResolvido] : []);
    if (_funilDoLead && _funilDoLead !== _stageStrPin && (!_candidatosPin.length || _candidatosPin.includes(_funilDoLead)) && _funilIdResolvido !== _funilDoLead) {
      _funilIdResolvido = _funilDoLead;
      const _fPin = _funisDisp.find(f => f.id === _funilDoLead);
      if (_fPin) etapas = _fPin.etapas || etapas;
    }
  }
} catch (e) {}
// regra por cliente: palavras-chave de funil vencem o palpite do modelo (so quando o funil ainda nao esta definido pelo lead)
try { const _PAL = palavrasDosFunis(_funisDisp, PALAVRAS_FUNIL); if (!_funilIdResolvido && _funisDisp.length) { const _convKw = linhasConversa((($('Preparar Chamada IA').first().json.ollama_body || {}).messages || [])[1] ? $('Preparar Chamada IA').first().json.ollama_body.messages[1].content : '').join(' '); const _linhasKw = linhasConversa(_convKw ? (($('Preparar Chamada IA').first().json.ollama_body || {}).messages || [])[1].content : ''); const _kw = funilPorPalavras(_convKw, _funisDisp.map(x => x.nome), _PAL) || funilAutoPorNome(_linhasKw.filter(l => l.startsWith('[Cliente]:')), _funisDisp); if (_kw && _normFunilSel(o.funil_escolhido) !== _normFunilSel(_kw)) { o._funil_modelo = o.funil_escolhido || ''; o.funil_escolhido = _kw; const _f2 = _funisDisp.find(x => _normFunilSel(x.nome) === _normFunilSel(_kw)); if (_f2 && o.etapa_funil && !(_f2.etapas || []).some(e => _normFunilSel(e) === _normFunilSel(o.etapa_funil))) o.etapa_funil = (_f2.etapas || [])[0] || ''; } } } catch (e) {}
if (!_funilIdResolvido && _funisDisp.length) {
  const _alvoFunil = _normFunilSel(o.funil_escolhido);
  let _f = _alvoFunil ? _funisDisp.find(x => _normFunilSel(x.nome) === _alvoFunil) : null;
  if (!_f) _f = _funisDisp.find(x => _normFunilSel(x.nome).includes('comercial')) || _funisDisp[0];
  _funilIdResolvido = _f.id; etapas = _f.etapas || [];
}
const s = sanitizarSaida(o, etapas, new Date());
try { const _aj = ajustarIntencao(s.limpo.intencao || 'nenhuma', linhasConversa((($('Preparar Chamada IA').first().json.ollama_body || {}).messages || [])[1] ? $('Preparar Chamada IA').first().json.ollama_body.messages[1].content : '')); /* Subir a intencao exige evidencia nas falas das ultimas 48 h. */ if (_aj.v !== s.limpo.intencao && (_aj.v === 'nenhuma' || ajustarIntencao(s.limpo.intencao || 'nenhuma', (() => { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text).sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || ''))); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); return ms.filter(m => !m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000).map(m => (m.sender === 'contact' ? '[Cliente]: ' : '[Responsavel]: ') + String(m.text).replace(/\s+/g, ' ')); })()).v === _aj.v)) { s.log.push('intencao: ' + s.limpo.intencao + ' -> ' + _aj.v + ' (' + _aj.motivo + ')'); s.limpo.intencao = _aj.v; } } catch (e) {}
let conversaTxt = ''; try { conversaTxt = $('Buscar Mensagens Recentes').all().map(i => String(i.json.text || '')).join(' \n '); } catch (e) {}
ancorar(s.limpo, conversaTxt, s.log);
let cat = []; try { cat = $('Buscar Produtos Tenant').all().map(i => i.json); } catch (e) {}
let cli = ''; try { cli = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m.sender === 'contact').map(m => m.text).join(' . '); } catch (e) {}
let leadAtual = {}; try { leadAtual = $('Buscar Lead Existente').first().json || {}; } catch (e) {}
let reunioesLead = []; try { reunioesLead = $('Buscar Reunioes do Lead (dedup)').all().map(i => i.json).filter(r => r && r.id); } catch (e) {}
let tarefasLead = []; try { tarefasLead = $('Buscar Tarefas do Lead (dedup)').all().map(i => i.json).filter(r => r && r.id); } catch (e) {}
completar(s.limpo, cli, s.log);
evidencia(s.limpo, conversaTxt, cli, s.log);
enriquecer(s.limpo, o, conversaTxt, cli, s.log);
// Valor do negocio: so aceita o valor extraido pela IA se ele bater com um valor monetario real encontrado via regex na propria conversa (R$/mil/k/reais com contexto de moeda por perto) - nunca so por digitos emprestados de telefone/CNPJ/data/CEP.
try {
  function _normValorBR(raw) {
    let s2 = String(raw || '').trim().toLowerCase().replace(/r\$\s*/g, '');
    let mult = 1;
    if (/\bmil\b/.test(s2)) { mult = 1000; s2 = s2.replace(/\bmil\b/g, '').trim(); }
    else if (/\d\s*k\b/.test(s2)) { mult = 1000; s2 = s2.replace(/k\b/g, '').trim(); }
    s2 = s2.replace(/[^\d.,]/g, '').trim();
    if (!s2) return null;
    if (s2.includes('.') && s2.includes(',')) s2 = s2.replace(/\./g, '').replace(',', '.');
    else if (s2.includes(',') && !s2.includes('.')) s2 = s2.replace(',', '.');
    const v = parseFloat(s2);
    return Number.isFinite(v) ? Math.round(v * mult * 100) / 100 : null;
  }
  function _candidatosValorBR(texto) {
    const t = String(texto || '');
    const out = [];
    [/r\$\s*\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?/gi, /r\$\s*\d+(?:[.,]\d{1,2})?/gi, /\d+(?:[.,]\d+)?\s*mil\b/gi, /\b\d+(?:[.,]\d+)?\s*k\b/gi, /\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?\s*reais\b/gi, /\d+(?:[.,]\d{1,2})?\s*reais\b/gi].forEach(re => { let m; while ((m = re.exec(t))) out.push(m[0]); });
    return out;
  }
  const _valorIA = _normValorBR(s.limpo.orcamento || '');
  let _valorNum = '';
  if (_valorIA !== null) {
    const _cands = _candidatosValorBR(conversaTxt).map(_normValorBR).filter(v => v !== null);
    const _bate = _cands.some(v => Math.abs(v - _valorIA) < 0.01);
    if (_bate) { _valorNum = String(_valorIA); s.log.push('orcamento_numerico: ' + _valorNum + ' confirmado por valor monetario real na conversa'); }
    else s.log.push('orcamento_numerico: "' + s.limpo.orcamento + '" nao bate com nenhum valor monetario real (R$/mil/k/reais) da conversa, descartado');
  }
  s.limpo.orcamento_numerico = _valorNum;

  // Comprovante de pagamento: o valor lido no comprovante SEMPRE prevalece sobre qualquer orcamento citado na conversa.
  const _rxComp = /COMPROVANTE DE PAGAMENTO - valor R\$ ([\d.]+,\d{2})/g;
  let _mc, _ultComp = null;
  while ((_mc = _rxComp.exec(conversaTxt))) _ultComp = _mc[1];
  if (_ultComp) {
    const _vc = _normValorBR(_ultComp);
    if (_vc !== null && _vc > 0) { s.limpo.orcamento_numerico = String(_vc); s.log.push('orcamento_numerico: ' + _vc + ' definido pelo COMPROVANTE DE PAGAMENTO'); }
  }
} catch (e) {}
deduplicar(s.limpo, { lead: leadAtual, reunioes: reunioesLead, tarefas: tarefasLead }, s.log);
// Nome do cliente pelo PERFIL DO WHATSAPP (digitado pelo proprio cliente): corrige nome que so aparece em AUDIO transcrito, onde o reconhecimento de voz erra a/o no fim (ex.: Patricio virava Patricia).
try {
  const _nzW = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const _wa = $('Buscar Nome do Contato (WAHA)').first().json || {};
  const _waNome = String(_wa.name || _wa.pushname || '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').replace(/ +/g, ' ').trim();
  const _waOk = _waNome.length >= 2 && /\p{L}{2,}/u.test(_waNome) && !/^\d+$/.test(_waNome.replace(/ /g, ''));
  if (_waOk) {
    const _msgsW = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text);
    const _digitado = _nzW(_msgsW.filter(m => !_nzW(String(m.text).trim()).startsWith('[audio')).map(m => m.text).join(' . '));
    const _atual = String(s.limpo.nome_lead || '').trim();
    const _toksA = _nzW(_atual).split(/[^a-z0-9]+/).filter(t => t.length >= 3);
    const _confiavel = _toksA.length > 0 && _toksA.every(t => _digitado.includes(t));
    const _genLead = !(leadAtual && leadAtual.name) || /^(lead whatsapp|novo contato|sem nome)$/i.test(String(leadAtual.name).trim());
    const _t1 = _nzW(_waNome).split(' ')[0], _t2 = _nzW(_atual).split(' ')[0];
    const _quaseIgual = _t1.length >= 4 && _t2.length >= 4 && _t1 !== _t2 && _t1.slice(0, -1) === _t2.slice(0, -1);
    if (_genLead && (!_confiavel || _quaseIgual) && _nzW(_waNome) !== _nzW(_atual)) {
      s.limpo.nome_lead = _waNome;
      const _antigo = (_atual.split(' ')[0] || '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, ''), _novo = _waNome.split(' ')[0] || '';
      if (_antigo.length >= 3 && _novo && _nzW(_antigo) !== _nzW(_novo)) {
        const _rxA = new RegExp('(?<![A-Za-zÀ-ÖØ-öø-ÿ])' + _antigo + '(?![A-Za-zÀ-ÖØ-öø-ÿ])', 'gi');
        ['resumo_conversas', 'interacao', 'observacoes', 'proximo_passo', 'necessidade', 'titulo_tarefa', 'descricao_tarefa', 'resumo_ia', 'titulo_oportunidade'].forEach(k => { if (typeof s.limpo[k] === 'string' && s.limpo[k]) s.limpo[k] = s.limpo[k].replace(_rxA, _novo); });
      }
      s.log.push('nome_lead: perfil do WhatsApp (' + _waNome + ') no lugar de ' + _atual + ' (audio transcrito erra a letra final do nome)');
    }
  }
} catch (e) {}
// Nome do cliente pela saudacao do vendedor (ex.: Oi Marcos): so quando o modelo nao trouxe e o lead ainda nao tem nome real.
try {
  const _nz1 = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const _gen = !(leadAtual && leadAtual.name) || /^(lead whatsapp|novo contato|sem nome)$/i.test(String(leadAtual.name).trim());
  if (!String(s.limpo.nome_lead || '').trim() && _gen) {
    const _txtVend = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.sender !== 'contact').map(m => String(m.text || '')).join(' . ');
    const _NOME_NAO = new Set(['tudo','td','bem','pessoal','gente','amigo','amiga','galera','equipe','time','prezado','prezada','senhor','senhora','doutor','doutora','voce','vc','sr','sra','dr','dra','obrigado','obrigada','estou','estamos','como','boa','bom','dia','tarde','noite','audio','tudo bem']);
    const _re = /(?:[Oo]i|[Oo]l[aá]|[Oo]pa|[Ee] a[ií]|[Ff]ala|[Bb]om dia|[Bb]oa tarde|[Bb]oa noite)[,!. ]+([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]{2,})(?: ([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]{2,}))?/g;
    let _m, _achado = '';
    while (!_achado && (_m = _re.exec(_txtVend))) {
      if (_NOME_NAO.has(_nz1(_m[1]))) continue;
      _achado = (_m[2] && !_NOME_NAO.has(_nz1(_m[2]))) ? _m[1] + ' ' + _m[2] : _m[1];
    }
    if (_achado) { s.limpo.nome_lead = _achado; s.log.push('nome_lead: extraido da saudacao do vendedor (' + _achado + ')'); }
  }
} catch (e) {}
// Lead novo sem etapa/status da IA: entra na primeira etapa do funil do SPY (nada fixo por empresa).
if (!(leadAtual && leadAtual.id)) {
  if (!s.limpo.etapa_funil && etapas.length) { s.limpo.etapa_funil = etapas[0]; s.log.push('etapa_funil: lead novo, primeira etapa do funil'); }
  if (!s.limpo.status_conversa) s.limpo.status_conversa = 'Novo';
}
let _vend = ''; try { _vend = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m.sender !== 'contact').map(m => m.text).join(' . '); } catch (e) {}
const cliVend = cli ? (cli + ' . ' + _vend) : cli; // produto citado pelo vendedor conta quando o cliente participou da conversa
const rp = resolverProdutos(cat, cliVend, [s.limpo.produto_interesse, s.limpo.interesse, s.limpo.titulo_oportunidade], Array.isArray(s.limpo.produto_ids_interesse) ? s.limpo.produto_ids_interesse : []);
s.limpo.produto_ids_interesse = rp.ids;
// Expande produtos combinados (ex.: licenca de CRM traz junto a implementacao), via products.linked_product_ids
{
  const _byId = new Map(cat.map(p => [String(p.id), p]));
  const _val = new Set(cat.map(p => String(p.id)));
  const _exp = new Set(s.limpo.produto_ids_interesse.map(String));
  s.limpo.produto_ids_interesse.forEach(id => {
    const p = _byId.get(String(id));
    const linked = Array.isArray(p && p.linked_product_ids) ? p.linked_product_ids : [];
    linked.forEach(lid => { if (_val.has(String(lid))) _exp.add(String(lid)); });
  });
  s.limpo.produto_ids_interesse = [..._exp];
}
// Interesse vem do catalogo do tenant (nome oficial do produto), nao do texto livre do modelo.
{ const _nomes = rp.ids.map(id => (cat.find(p => String(p.id) === String(id)) || {}).name).filter(Boolean); if (_nomes.length) s.limpo.produto_interesse = [...new Set(_nomes)].join(' + '); else if (!rp.ids.length) s.limpo.produto_interesse = ''; }
// Papo pessoal (familia, amigos) sem produto citado e sem pedido comercial: nao vira lead, nota nem tarefa.
{ const _asBool = v => v === true || /^s/i.test(String(v == null ? '' : v).trim()); const _ehComercial = _asBool(o && o.conversa_comercial); const _novosCand = (() => { try {
  const _forteN = ['quer_comprar','quer_proposta','quer_reuniao','pediu_humano'].includes(s.limpo.intencao);
  if (!_ehComercial && !_forteN) return [];
  const _GEN = /^(informacoes?|informativo|duvidas?|orcamentos?|valores?|precos?|informacoes?|atendimento|agendamento|reuniao|contato|geral|assunto|interesse|produtos?|servicos?|nenhum|nao informado)$/;
  const _PREF = /^(?:o cliente |cliente |ele |ela )?(?:quer(?:endo)?|gostaria de|queria|deseja|procura|precisa(?:ndo)? de|interesse (?:em|no|na|nos|nas)|interessad[oa] (?:em|no|na)|saber (?:sobre|mais sobre)|informa[cç][oõ]es? (?:sobre|de|do|da)|or[cç]amento (?:de|do|da|para)|valor(?:es)? (?:de|do|da|dos|das)|pre[cç]os? (?:de|do|da|dos|das)|fazer|contratar|comprar|agendar|marcar|um|uma|o|a)\s+/i;
  const _limpa = x => { let t = String(x || '').replace(/\s+/g, ' ').trim(); for (let i = 0; i < 3; i++) { const t2 = t.replace(_PREF, ''); if (t2 === t) break; t = t2; } t = t.replace(/[.?!]+$/, '').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; };
  const _fonte = [s.limpo.produto_interesse, s.limpo.interesse].map(v => String(v || '').trim()).filter(Boolean).join(' | ');
  const _brutos = [...new Set(_fonte.split(/\s*(?:\||,|;|\+|\be\b)\s*/i).map(_limpa).filter(x => x.length >= 3 && x.length <= 80 && !_GEN.test(norm(x))))];
  const _cliTok = new Set(toks(cli));
  const _vendTok = new Set(toks(_vend));
  let _esc = _brutos.filter(n => toks(n).some(t => _cliTok.has(t)));
  if (!_esc.length && _forteN && _brutos.length <= 2) _esc = _brutos.filter(n => toks(n).some(t => _vendTok.has(t)));
  return [...new Set(_esc)].filter(n => toks(n).length > 0 && !resolverProdutos(cat, '', [n], []).ids.length).slice(0, 3);
} catch (e) { return []; } })();
s.limpo._produtos_novos = _novosCand; if (_novosCand.length) s.log.push('produto fora do catalogo, sera cadastrado: ' + _novosCand.join(' | '));
const _temProduto = rp.ids.length > 0 || _novosCand.length > 0; const _STOPcat = new Set(['uso','com','sem','por','que','uma','uns','para','dos','das','de','do','da']); const _toksAmplo = s2 => String(s2 || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(t => t.length >= 3 && !_STOPcat.has(t)); const _textoCliAmplo = new Set(_toksAmplo(cliVend)); const _catAmbiguo = cat.filter(p => Array.isArray(p.linked_product_ids) && p.linked_product_ids.length > 0); const _mencionaCategoria = !_temProduto && _catAmbiguo.some(p => p && p.name && _toksAmplo(p.name).some(t => _textoCliAmplo.has(t))); const _semSinalDeProduto = !_temProduto && !_mencionaCategoria; const _intencaoForte = new Set(['quer_comprar','quer_proposta','quer_reuniao','pediu_humano']); /* Conversa que a IA nao considerou de negocio so segue com sinal RECENTE (48 h): preco, pagamento, pedido do cliente ou produto. Frase antiga nao conta. */ const _sinalRecente = (() => { try { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); const rec = ms.filter(m => !m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000); const nz = x => String(x || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' '); const cliR = rec.filter(m => m.sender === 'contact').map(m => String(m.text)).join(' . '); if (!cliR) return ''; const vendR = rec.filter(m => m.sender !== 'contact').map(m => String(m.text)).join(' . '); if (/r\$ ?\d|\b\d+([.,]\d{1,2})? ?reais\b|chave pix|link de pagamento|\bboleto\b|orcamento|comprovante de (pagamento|pix|transferencia)/.test(nz(cliR + ' . ' + vendR))) return 'preco ou pagamento'; if (/(quero|vou|queria|gostaria de) (comprar|contratar|assinar|encomendar)|manda o (link|pix|boleto)|quanto (custa|fica|sai)\b|qual (o )?(valor|preco)|\bprecos?\b|\bproposta\b|(agendar|marcar) (uma )?(reuniao|call|demonstracao)|mais informac|tenho interesse|\bencomend|disponivel/.test(nz(cliR))) return 'pedido do cliente'; if (resolverProdutos(cat, cliR + ' . ' + vendR, [], []).ids.length) return 'produto'; return ''; } catch (e) { return null; } })(); /* Contato sem card no CRM (novo ou apagado) so entra com sinal recente, mesmo que a IA diga que e negocio. */ const _semCard = (() => { try { const b = $('Buscar Lead (banco)').first().json; return !(b && b.id); } catch (e) { return false; } })(); const _perguntaNova = (() => { try { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); const x = ms.filter(m => m.sender === 'contact' && (!m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000)).map(m => String(m.text)).join(' . ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); return /como funciona|me interessa|gostaria de saber (mais|sobre)|voces? (tem|trabalham?)\b/.test(x); } catch (e) { return false; } })(); s.limpo.ignorar = (!_ehComercial || (_semCard && !_perguntaNova)) && (_sinalRecente === null ? _semSinalDeProduto && !_intencaoForte.has(s.limpo.intencao) : _sinalRecente === ''); if (s.limpo.ignorar) { s.limpo.intencao = 'nenhuma'; s.limpo.produto_ids_interesse = []; s.limpo.produto_interesse = ''; s.limpo._produtos_novos = []; s.log.push('conversa nao comercial: ignorada'); } /* metodo S.P.Y.: produto fora do catalogo nao desqualifica nem descarta conversa comercial */ if (false && _ehComercial && _semSinalDeProduto) { const _nzEt = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); const _etapaDesq = etapas.find(e => /desqualific|nao\s*qualific/.test(_nzEt(e))); if (_etapaDesq) { s.limpo.etapa_funil = _etapaDesq; s.limpo.forcar_desqualificado = true; s.limpo.ignorar = false; s.log.push('conversa comercial sem nenhum sinal de produto do catalogo: desqualificado (' + _etapaDesq + ')'); } else { s.limpo.ignorar = true; s.log.push('conversa comercial sem produto do catalogo identificado e sem etapa de desqualificacao no funil: ignorada, nao cria nem atualiza lead'); } } else if (_ehComercial && _mencionaCategoria) { s.log.push('conversa comercial cita o catalogo de forma generica (ambiguo entre produtos): mantido como lead normal, sem forcar desqualificacao'); } }
// Nome com acentuacao correta e iniciais maiusculas (o perfil do WhatsApp costuma vir sem acento: Patricio => Patrício).
try {
  const _ACENTOS = { patricio: 'Patrício', patricia: 'Patrícia', jose: 'José', antonio: 'Antônio', joao: 'João', julio: 'Júlio', marcio: 'Márcio', sergio: 'Sérgio', claudio: 'Cláudio', fabio: 'Fábio', flavio: 'Flávio', rogerio: 'Rogério', lucio: 'Lúcio', aurelio: 'Aurélio', candido: 'Cândido', ines: 'Inês', debora: 'Débora', monica: 'Mônica', jessica: 'Jéssica', barbara: 'Bárbara', veronica: 'Verônica', vitoria: 'Vitória', sebastiao: 'Sebastião', conceicao: 'Conceição', andre: 'André', luis: 'Luís', mario: 'Mário', julia: 'Júlia', lucia: 'Lúcia', sonia: 'Sônia', tania: 'Tânia', angela: 'Ângela', thaina: 'Thainá', jonatas: 'Jônatas', caua: 'Cauã', fatima: 'Fátima', lazaro: 'Lázaro', valeria: 'Valéria', vania: 'Vânia', gloria: 'Glória', eder: 'Éder', erica: 'Érica', elisangela: 'Elisângela', italo: 'Ítalo', otavio: 'Otávio', octavio: 'Octávio' };
  const _nzA = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const _PARTIC = new Set(['da', 'de', 'do', 'dos', 'das', 'e']);
  const _n0 = String(s.limpo.nome_lead || '').trim();
  if (_n0) {
    const _fix = _n0.split(' ').filter(Boolean).map((t, i) => {
      const k = _nzA(t);
      if (i > 0 && _PARTIC.has(k)) return k;
      let w = t;
      if (t.length > 3 && (t === t.toLowerCase() || t === t.toUpperCase())) w = t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
      return (_nzA(w) === w.toLowerCase() && _ACENTOS[k]) ? _ACENTOS[k] : w;
    }).join(' ');
    if (_fix !== _n0) {
      s.limpo.nome_lead = _fix; s.log.push('nome_lead: acentuacao/capitalizacao ajustada (' + _n0 + ' -> ' + _fix + ')');
      const _a1 = _n0.split(' ')[0].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, ''), _b1 = _fix.split(' ')[0];
      if (_a1.length >= 3 && _a1 !== _b1) {
        const _rxB = new RegExp('(?<![A-Za-zÀ-ÖØ-öø-ÿ])' + _a1 + '(?![A-Za-zÀ-ÖØ-öø-ÿ])', 'g');
        ['resumo_conversas', 'interacao', 'observacoes', 'proximo_passo', 'necessidade', 'titulo_tarefa', 'descricao_tarefa', 'resumo_ia', 'titulo_oportunidade'].forEach(k => { if (typeof s.limpo[k] === 'string' && s.limpo[k]) s.limpo[k] = s.limpo[k].replace(_rxB, _b1); });
      }
    }
  }
} catch (e) {}
// Titulo da oportunidade: se o modelo nao deu, monta por codigo (produto de interesse + nome do cliente).
if (!String(s.limpo.titulo_oportunidade || '').trim()) { const _p = String(s.limpo.produto_interesse || s.limpo.interesse || '').trim(); const _n = String(s.limpo.nome_lead || '').trim(); const _t = [_p, _n].filter(Boolean).join(' - '); if (_t) { s.limpo.titulo_oportunidade = _t.slice(0, 120); s.log.push('titulo_oportunidade: montado por codigo'); } }
// Nota no modelo da Julia: paragrafo narrando o que aconteceu nesta interacao + campos rotulados; nas notas seguintes so o que mudou + proximo passo. Nunca repete nota existente.
{
  const L = s.limpo;
  let _vendNome = 'Vendedor', _cliNome = 'Cliente', _fone = '';
  try { const _in = String((($('Resolver Instancia WhatsApp').first().json) || {}).name || '').replace(/agente|secreto/ig, ' ').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim(); if (_in) _vendNome = _in; } catch (e) {}
  try { const _cc = $('Consolidar Contato').first().json || {}; _fone = String(_cc.phone || '').replace(/^\+/, ''); _cliNome = L.nome_lead || ((leadAtual.name && !/^(lead whatsapp|novo contato)$/i.test(leadAtual.name)) ? leadAtual.name : '') || _cc.nome_whatsapp || _fone || 'Cliente'; } catch (e) {}
  const fmt = v => { try { return new Date(v).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return String(v); } };
  const jaTem = typeof leadAtual.notes === 'string' ? leadAtual.notes : JSON.stringify(leadAtual.notes || '');
  let primeira = true; try { const arr = Array.isArray(leadAtual.notes) ? leadAtual.notes : JSON.parse(leadAtual.notes || '[]'); primeira = !(Array.isArray(arr) && arr.some(n => n && /Agente Secreto/i.test(n.author || ''))); } catch (e) {}
  if (!L.resumo_conversas) { try { L.resumo_conversas = String(leadAtual.iaSummary || '').split('\n')[0].replace(/^\[Agente Secreto\]\s*/, '').slice(0, 900); } catch (e) {} }
  let narrativa = L.resumo_conversas || L.interacao || '';
  if (!narrativa) { try { const cm = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.sender === 'contact' && m.text).sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).slice(-1)[0]; if (cm) narrativa = 'O lead ' + _cliNome + ' escreveu: "' + String(cm.text).replace(/\s+/g, ' ').trim().slice(0, 200) + '".'; } catch (e) {} }
  const novo = v => v && !(jaTem && _norm(jaTem).includes(_norm(v)));
  const addItem = (rot, v, sempre) => (v && (sempre || novo(v))) ? (rot + ': ' + v) : null;
  const grupos = [];
  const addGrupo = (titulo, itens) => { const vs = itens.filter(Boolean); if (vs.length) grupos.push('**' + titulo + '**\n' + vs.map(x => '- ' + x).join('\n')); };
  addGrupo('Perfil do lead', [
    addItem('Prefere ser chamado de', L.apelido),
    addItem('Empresa', L.empresa),
    addItem('Setor', L.setor),
    addItem('Cidade/UF', [L.cidade, L.estado].filter(Boolean).join('/') || null),
    addItem('Contato', [L.email, L.cnpj && ('CNPJ ' + L.cnpj), L.cpf && ('CPF ' + L.cpf)].filter(Boolean).join(' | ') || null),
    addItem('Quem decide', [L.decisor_nome, L.cargo_decisor, L.autoridade].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' - ') || null),
  ]);
  addGrupo('Qualificação', [
    addItem('Origem', L.origem_citada),
    addItem('Produto de interesse', L.produto_interesse || L.interesse),
    addItem('Dor / necessidade', L.necessidade),
    addItem('Orçamento', L.orcamento),
    addItem('Urgência', L.urgencia),
    addItem('Objeção', L.objecao),
    addItem('Quebra de objeção', L.quebra_objecao),
    addItem('Intenção', (L.intencao && L.intencao !== 'nenhuma') ? L.intencao.replace(/_/g, ' ') : null),
  ]);
  addGrupo('Observações', [addItem('Observações', L.observacoes)]);
  const proximos = [];
  if (L.data_hora_agendamento) proximos.push('Agendamento: ' + fmt(L.data_hora_agendamento));
  if (L.titulo_tarefa) proximos.push('Tarefa: ' + L.titulo_tarefa + (L.prazo_tarefa ? ' (até ' + fmt(L.prazo_tarefa) + ')' : ''));
  if (L.proximo_passo) proximos.push('Próximo passo: ' + L.proximo_passo);
  addGrupo('Próximos passos', proximos);
  const corpo = ((primeira ? 'Primeiro contato pelo WhatsApp com Agente Secreto (IA). ' : '') + narrativa).trim();
  const informativo = !!(narrativa || grupos.length);
  if (informativo) L.resumo_ia = '[Agente Secreto] ' + (L.resumo_conversas || narrativa || '') + '\n' + [L.produto_interesse && ('Interesse: ' + L.produto_interesse), L.necessidade && ('Dor: ' + L.necessidade), L.orcamento && ('Orçamento: ' + L.orcamento), (L.decisor_nome || L.autoridade) && ('Decisor: ' + (L.decisor_nome || L.autoridade)), L.proximo_passo && ('Próximo passo: ' + L.proximo_passo)].filter(Boolean).join(' | ');
  const nota = [corpo].concat(grupos).filter(Boolean).join('\n\n');
  if (informativo && !(jaTem && _contem(nota, jaTem) >= 0.8)) L.observacoes = nota; else { if (jaTem && informativo) s.log.push('nota: conteudo ja registrado'); L.observacoes = ''; }
}

if (!(leadAtual && leadAtual.id) && etapas.length && s.limpo.etapa_funil !== etapas[0]) {
  s.log.push('etapa_funil: lead novo nunca nasce direto em outra etapa (era "' + s.limpo.etapa_funil + '"), forcado para a primeira etapa do funil - so muda numa mensagem seguinte, com a nota ja registrada');
  s.limpo.etapa_funil = etapas[0];
  s.limpo.forcar_desqualificado = false;
}

/*TERCEIROS*/
// Automacao de terceiros (cobranca/credito): so o contato escreve, o vendedor nunca respondeu e o texto bate com 2+ padroes de cobranca -> nao vira lead.
{ let _msgs = []; try { _msgs = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) {}
  const _nzT = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const _cliT = _nzT(_msgs.filter(m => m.sender === 'contact').map(m => m.text).join(' '));
  const _vendT = _msgs.filter(m => m.sender !== 'contact').map(m => m.text).join(' ').trim();
  const _padT = [/pendenc/, /regulariz/, /valor em aberto|debito|divida/, /negativ|serasa|\bspc\b|protesto/, /historico de credito|score de credito/, /quitac|parcelamento da divida|acordo (de|para) pagamento/];
  const _hitsT = _padT.filter(r => r.test(_cliT)).length;
  if (_msgs.length && !_vendT && _hitsT >= 2) { s.limpo.ignorar = true; s.limpo.forcar_desqualificado = false; s.log.push('automacao de terceiros (cobranca/credito, vendedor nunca respondeu): ignorada, nao cria nem atualiza lead'); } }

/*AUTOMATICAS*/
// So mensagem de robo (ou so resposta automatica sem conversa nossa): nao vira lead, nota nem tarefa.
{ let _m = null; try { _m = $('Buscar Mensagens Recentes').first().json; } catch (e) {}
  if (_m && (_m.so_robo || (_m.so_auto && !_m.tem_loja))) { s.limpo.ignorar = true; s.limpo.forcar_desqualificado = false; s.log.push(_m.so_robo ? 'mensagem automatica de robo: ignorada' : 'resposta automatica sem conversa: ignorada'); } }

return [{ json: { ...raw, output: s.limpo, _correcoes: s.log, funil_id_escolhido: _funilIdResolvido, etapas_funil: etapas } }];