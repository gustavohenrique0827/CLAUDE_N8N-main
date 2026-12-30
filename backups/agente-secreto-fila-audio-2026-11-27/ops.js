const VERSOES = {
  fAI9d1fmHdgogSTE: '5ad70bb5-4872-42a9-b8c2-5403cd0dbe27',
  '9vHWOmC56aJVsAoM': 'f48fffff-78fb-4cf6-a88e-384fb6b77f9f',
  FFf5DEB1TTWISNLM: '91905dac-b83f-4c26-abea-b0ac3c4fc6bb',
  a0AQw10NdODy3x3d: 'c08d2768-92eb-4d67-a298-a53718872c7c',
  b5hv2uyvqu6qUxS8: '07ceb6e3-f73c-43a9-9987-fb226bfa894e',
  jFAOdd7PnDi9IDj7: 'ffe403a3-4df4-4cd2-956a-e1b188750d27',
  kbgRworzACH3mJOT: '825b3149-ba1d-4f5e-811f-9331cef78785',
  uEU2KkVylv4tVixU: 'dd6d7559-e484-44f1-839f-4cfdf8e3cb8b'
};
const B = String.fromCharCode(92); // barra invertida
const IA = 'Preparar Chamada IA', CODE = 'parameters.jsCode';
const ops = [
  // 1) texto mais curto
  { node: IA, path: CODE, find: 'em 4 a 6 frases: atualize o resumo anterior com o que e novo, sem perder o que ja foi combinado), ', repl: 'em 2 a 3 frases curtas: atualize o resumo anterior com o que e novo, sem perder o que ja foi combinado; chame o lead e o vendedor pelos nomes dos Participantes), ' },
  { node: IA, path: CODE, find: 'interacao (um resumo narrado em 2 a 4 frases, em 3a pessoa, contando como foi a conversa: o lead entrou em contato, demonstrou interesse e foi indicando suas necessidades/dores ao longo da conversa; chame o lead e o vendedor pelos nomes dos Participantes; ex.: O lead entrou em contato demonstrando interesse no CRM, e durante a conversa foi indicando que precisa de uma solucao urgente para organizar os atendimentos da equipe), ', repl: '' },
  { node: IA, path: CODE, find: 'observacoes (objecoes e compromissos), ', repl: 'observacoes (1 frase curta: objecoes e compromissos), ' },
  { node: IA, path: CODE, find: 'resumo_conversas: _Sx, interacao: _Sx, ', repl: 'resumo_conversas: _Sx, ' },
  // 1b) o modelo as vezes escreve "N/A" num campo vazio: descarta
  { node: 'Interpretar Ollama (extracao)', path: CODE, find: '// Pedido para falar com uma pessoa nao e objecao de venda.', repl: ("for (const k of Object.keys(out)) if (typeof out[k] === 'string' && /^(n~/?a|n[aã]o informado|null|-)$/i.test(out[k].trim())) delete out[k];" + String.fromCharCode(10) + '// Pedido para falar com uma pessoa nao e objecao de venda.').split('~').join(B) },
  // 2) analisa so depois de 3 minutos sem mensagem nova
  { node: 'Wait - Debounce 10s', path: 'parameters.amount', expect: 20, value: 180 },
  { node: 'Redis - Debounce Set', path: 'parameters.ttl', expect: 150, value: 360 },
  // 3) frase padrao de anuncio, sozinha, nao chama a IA
  { node: 'If - Tem Conteudo Util?', path: 'parameters.conditions.conditions.0.leftValue', find: '.some(l => nz(l)', repl: ('.filter(l => !/^(ola |oi )?(tenho interesse e queria mais informacoes( por favor)?|(posso|gostaria de) (ter|obter|saber|receber) mais( informacoes| detalhes)?( sobre (isso|este produto))?)$/.test(nz(l).replace(/[^a-z0-9~s]/g, " ").replace(/~s+/g, " ").trim())).some(l => nz(l)').split('~').join(B) },
  // 4) uma tentativa com prazo maior (repetir a chamada so aumentava a fila)
  { node: 'Ollama - Extrair', path: 'retryOnFail', expect: true, value: false },
  { node: 'Ollama - Extrair', path: 'parameters.options.timeout', expect: 900000, value: 2400000 },
  { node: 'Ollama - Classificar', path: 'retryOnFail', expect: true, value: false },
  { node: 'Ollama - Classificar', path: 'parameters.options.timeout', expect: 300000, value: 1200000 },
  { node: 'Ollama - Analisar Imagem', path: 'retryOnFail', expect: true, value: false },
  { node: 'Ollama - Analisar Imagem', path: 'parameters.options.timeout', expect: 240000, value: 1500000 },
  // 5) audio: uma tentativa longa; se falhar, a execucao falha e a fila noturna transcreve depois
  { node: 'Transcrever Audio (Whisper)', path: 'retryOnFail', expect: true, value: false },
  { node: 'Transcrever Audio (Whisper)', path: 'parameters.options.timeout', expect: 600000, value: 1500000 },
  { node: 'Transcrever Audio (Whisper)', path: 'onError', expect: 'continueRegularOutput', value: 'stopWorkflow' },
  { node: 'Baixar Audio (WAHA)', path: 'onError', expect: 'continueRegularOutput', value: 'stopWorkflow' },
  // 6) mensagem gravada com o horario em que foi enviada (nao o da gravacao)
  { node: 'Gravar Mensagem', path: 'parameters.fieldsUi.fieldValues', push: { fieldId: 'created_at', fieldValue: '={{ !isNaN(Date.parse($json.timestamp)) ? new Date($json.timestamp).toISOString() : $now.toISO() }}' } }
];

function aplicar(w, plano) {
  if (plano.versao && w.versionId !== plano.versao) throw new Error(w.id + ': versao mudou desde o backup (' + w.versionId + ')');
  for (const op of plano.ops) {
    const n = w.nodes.find(x => x.name === op.node); if (!n) throw new Error(w.id + ': no ausente ' + op.node);
    const parts = op.path.split('.'); const last = parts.pop(); let o = n; for (const k of parts) o = o[k];
    if (op.find !== undefined) {
      const c = o[last].split(op.find).length - 1; if (c !== 1) throw new Error(w.id + ': ' + op.node + ' trecho encontrado ' + c + 'x: ' + op.find.slice(0, 50));
      o[last] = o[last].split(op.find).join(op.repl);
    } else if (op.push !== undefined) {
      if (o[last].some(f => f.fieldId === op.push.fieldId)) throw new Error(w.id + ': campo ja existe ' + op.push.fieldId);
      o[last].push(op.push);
    } else {
      if ('expect' in op && JSON.stringify(o[last]) !== JSON.stringify(op.expect)) throw new Error(w.id + ': ' + op.node + ' ' + op.path + ' valor inesperado ' + JSON.stringify(o[last]));
      o[last] = op.value;
    }
  }
  return w;
}
if (typeof module !== 'undefined') module.exports = { VERSOES, ops, aplicar };
