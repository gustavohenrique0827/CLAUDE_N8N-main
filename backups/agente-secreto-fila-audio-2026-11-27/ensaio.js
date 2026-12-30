const fs = require('fs');
const { VERSOES, ops, aplicar } = require('./ops.js');
const AsyncF = Object.getPrototypeOf(async function () {}).constructor;
for (const [id, versao] of Object.entries(VERSOES)) {
  const w = aplicar(JSON.parse(fs.readFileSync(__dirname + '/' + id + '_antes.json')), { versao, ops });
  const N = Object.fromEntries(w.nodes.map(n => [n.name, n]));
  new AsyncF(N['Preparar Chamada IA'].parameters.jsCode);
  const expr = N['If - Tem Conteudo Util?'].parameters.conditions.conditions[0].leftValue.replace(/^=\{\{/, '').replace(/\}\}$/, '');
  const util = t => new Function('$', 'return ' + expr)(() => ({ item: { json: { accumulated: t } } }));
  const casos = [
    ['Olá! Posso ter mais informações sobre isso?', false],
    ['Olá! Tenho interesse e queria mais informações, por favor.', false],
    ['Posso saber mais sobre isso?', false],
    ['Oi, bom dia', false],
    ['Olá! Posso ter mais informações sobre isso?\n\n[Áudio] Qual o valor dessa camisa?', true],
    ['Olá! Posso ter mais informações sobre isso?\n\nQuanto custa?', true],
    ['Posso ter mais informações sobre o plano anual?', true],
    ['Quanto custa a camisa do Flamengo?', true],
    ['Vou fechar, manda o pix', true],
    ['[Áudio recebido - transcrição indisponível no momento]', false]
  ];
  const errados = casos.filter(([t, esperado]) => util(t) !== esperado).map(([t]) => t);
  const interp = N['Interpretar Ollama (extracao)'].parameters.jsCode;
  const saida = new Function('$input', '$', interp)({ first: () => ({ json: { message: { content: JSON.stringify({ intencao: 'nenhuma', nome_lead: 'Marcos', titulo_tarefa: 'N/A', data_hora_agendamento: 'n/a', empresa: 'Não informado', interesse: 'camisa' }) } } }) }, () => { throw new Error('sem contexto'); })[0].json.output;
  if (JSON.stringify(Object.keys(saida)) !== JSON.stringify(['intencao', 'nome_lead', 'interesse'])) throw new Error('limpeza N/A: ' + JSON.stringify(saida));
  console.log(id, 'ok | casos do filtro:', casos.length - errados.length + '/' + casos.length, errados.length ? errados : '');
}
