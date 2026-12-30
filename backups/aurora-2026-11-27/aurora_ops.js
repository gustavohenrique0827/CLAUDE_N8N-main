// Correcoes da Aurora (2026-11-27). Mesma funcao para a Core, o modelo e as copias.
function transformar(w) {
  const rel = { id: w.id, contexto: 0, voz: 0, telefone: 0, mensagens: 0, tarefas: 0, recorte: 0 };
  const N = Object.fromEntries(w.nodes.map(n => [n.name, n]));
  const trocar = (s, a, b, chave) => { const c = s.split(a).length - 1; if (c > 1) throw new Error(w.id + ': trecho repetido em ' + chave); if (c === 1) rel[chave]++; return s.split(a).join(b); };

  // 1) ferramentas leem o contexto com .first(): .item voltava vazio depois de uma chamada de ferramenta
  const andar = v => {
    if (typeof v === 'string') { const p = v.split("$('Resolver Contexto Aurora').item."); rel.contexto += p.length - 1; return p.join("$('Resolver Contexto Aurora').first()."); }
    if (Array.isArray(v)) return v.map(andar);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, andar(x)]));
    return v;
  };
  for (const n of w.nodes) if (/tool/i.test(n.type)) n.parameters = andar(n.parameters);

  // 2) voz: uma tentativa de 20 s no Gemini antes do reserva (eram 3 de 30 s)
  const voz = N['Gerar Voz (TTS)'];
  if (voz) { voz.retryOnFail = false; voz.parameters.options.timeout = 20000; rel.voz++; }

  // 3) telefone salvo com espaco ou hifen passa a ser reconhecido; a comparacao exata continua nos 8 ultimos digitos
  const busca = N['Buscar Colaborador por Telefone'], norm = N['Normalizar Colaborador'];
  if (busca && norm) {
    const cond = busca.parameters.filters.conditions[0];
    if (cond.keyValue === "={{ '*' + $json.phone.slice(-8) + '*' }}") {
      const linha = 'const rows = $input.all().map(i => i.json).filter(r => r && r.id);';
      const codigo = norm.parameters.jsCode;
      if (codigo.split(linha).length === 2) {
        cond.keyValue = "={{ '*' + $json.phone.slice(-4) + '*' }}";
        busca.parameters.limit = 200;
        norm.parameters.jsCode = codigo.split(linha).join(
          "const _digitos = v => Array.from(String(v || '')).filter(c => c >= '0' && c <= '9').join('');\n" +
          "const _fim = _digitos($('Extrair Payload WAHA Vendedor').first().json.phone).slice(-8);\n" +
          'const rows = $input.all().map(i => i.json).filter(r => r && r.id && _fim.length === 8 && _digitos(r.phone).slice(-8) === _fim);');
        rel.telefone++;
      }
    }
  }

  // 4) resposta em poucas mensagens (antes: uma por paragrafo)
  const env = N['Enviar Resposta WAHA Vendedor (Humanizada)'];
  if (env) {
    const c = env.parameters.jsCode, i = c.indexOf('function splitMessage(text) {'), j = c.indexOf('const chunks = splitMessage(texto);');
    if (i >= 0 && j > i) {
      env.parameters.jsCode = c.slice(0, i) + [
        'function splitMessage(text) {',
        '  const MAX = 1500;',
        '  const t = String(text || \'\').trim();',
        '  if (t.length <= MAX) return [t];',
        '  const quebra = String.fromCharCode(10);',
        '  const partes = [];',
        '  let atual = \'\';',
        '  for (const linha of t.split(quebra)) {',
        '    if (atual && (atual.length + linha.length + 1) > MAX) { partes.push(atual.trim()); atual = \'\'; }',
        '    atual += (atual ? quebra : \'\') + linha;',
        '    while (atual.length > MAX) { partes.push(atual.slice(0, MAX)); atual = atual.slice(MAX); }',
        '  }',
        '  if (atual.trim()) partes.push(atual.trim());',
        '  return partes;',
        '}',
        '', ''
      ].join('\n') + c.slice(j);
      rel.mensagens++;
    }
  }

  // 5) instrucoes
  for (const nome of ['Aurora']) {
    const a = N[nome]; if (!a || !a.parameters.options || !a.parameters.options.systemMessage) continue;
    let s = a.parameters.options.systemMessage;
    s = trocar(s, 'IMPORTANTE: hoje você NÃO tem um sistema de tarefas persistente conectado (nenhum Todoist/Notion/Google Tasks integrado) — quando estruturar uma tarefa, deixe claro que ela existe apenas nesta conversa a menos que o sistema de memória de longo prazo já esteja ativo, e nesse caso registre nele.',
      'As tarefas do SPY são reais e persistentes: consulte e registre com as ferramentas de tarefa do SPY (criar só depois de confirmar). Nunca diga que não há sistema de tarefas.', 'tarefas');
    const marca = 'Uma unica chamada resolve: nao consulte dashboards nem liste registros para conferir.';
    if (!s.includes('RECORTE DO PEDIDO:')) s = trocar(s, marca, marca + '\nRECORTE DO PEDIDO: confira se o relatorio responde exatamente o que foi perguntado. "Leads novos" ou "quantos entraram" em um periodo = area vendas com data_inicio e data_fim do periodo (traz Leads novos). A area funil mostra o que esta em aberto em TODOS os periodos e nao responde quantos entraram. Se nenhum relatorio trouxer o recorte pedido (ex.: a etapa dos leads que entraram hoje), diga o que voce tem e o que falta; nunca entregue outro numero como se fosse a resposta.', 'recorte');
    a.parameters.options.systemMessage = s;
  }
  return rel;
}
if (typeof module !== 'undefined') module.exports = { transformar };
