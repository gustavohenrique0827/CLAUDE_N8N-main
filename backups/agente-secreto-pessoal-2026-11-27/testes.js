// Roda o codigo real de "Montar Desqualificacao Pessoal" com um $ simulado.
const fs = require('fs');
const codigo = fs.readFileSync(__dirname + '/pessoal.js', 'utf8');
const C = t => ({ sender: 'contact', text: t }), L = t => ({ sender: 'human', text: t });
const PESSOAL = [C('Oi mãe, cheguei agora em casa'), L('Que bom filho'), C('Vou jantar e dormir cedo hoje'), C('Amanhã te ligo para contar do jogo'), L('Está bem, beijo')];
function rodar({ msgs = PESSOAL, lead = {}, cf = {}, ia = {}, log = ['conversa nao comercial: ignorada'], espiao = false, etapas = ['Novo Lead', 'Orçamento', 'Ganho', 'Perdido', 'Desqualificado'] } = {}) {
  const banco = { id: 'L1', tenant_id: 'T1', name: 'Ana', status: 'Novo', stageId: 'abc-0', value: 0, productIds: [], iaSummary: '', customFields: { cadastro_rapido: true, cadastro_rapido_nome: 'Ana', cadastro_rapido_etapa: 'abc-0', ...cf }, ...lead };
  const nos = { 'IA - Extrair Dados Lead': { _correcoes: log, output: { conversa_comercial: false, intencao: '', ...ia } }, 'Buscar Lead (banco)': banco, 'Checar Tag Espiao': [espiao ? { tag_id: 1 } : {}], 'Buscar Mensagens Recentes': msgs, 'Buscar Funil Workshop': [{ id: 'abc', etapas }] };
  const wrap = itens => ({ first: () => itens[0], all: () => itens });
  const $ = n => { if (!(n in nos)) throw new Error('no ausente: ' + n); const v = nos[n]; return wrap((Array.isArray(v) ? v : [v]).map(json => ({ json }))); };
  return new Function('$', codigo)($);
}
let ok = 0, falhas = 0;
const conferir = (nome, opts, move) => { const r = rodar(opts); if ((r.length === 1) === move) ok++; else { falhas++; console.log('FALHOU:', nome); } };
conferir('conversa pessoal move', {}, true);
const r = rodar()[0].json;
if (r.etapa_depois === 'abc-4' && r.etapa_antes === 'abc-0' && r.lead_id === 'L1' && r.iaSummary.startsWith('[Agente Secreto]')) ok++; else { falhas++; console.log('FALHOU saida', r); }
const nao = {
  'so cumprimento': [C('Oi'), C('Boa tarde'), C('Tudo bem?'), L('Boa tarde, posso ajudar?')],
  'anuncio': [C('Olá! Posso ter mais informações sobre isso?'), C('obrigada pela atenção moça'), C('fico no aguardo então viu'), L('oi')],
  'pergunta de produto': [...PESSOAL, C('Tem camisa do Flamengo feminina?')],
  'tem algo?': [...PESSOAL, C('tem moletom aí?')],
  'preco do vendedor': [...PESSOAL, L('fica R$ 50')],
  'valor sem cifrao': [...PESSOAL, C('quanto ficou aquilo')],
  'pagamento': [...PESSOAL, C('te paguei ontem')],
  'comprovante': [...PESSOAL, C('[Documento] COMPROVANTE DE PAGAMENTO - valor R$ 10,00')],
  'endereco para entrega': [...PESSOAL, C('Av Ataíde Pedro Borges número 1670'), L('setor sol')],
  'audio ilegivel': [...PESSOAL, C('[Áudio recebido - transcrição indisponível no momento]')],
  'imagem ilegivel': [...PESSOAL, C('[Imagem recebida - nao foi possivel analisar]')],
  'ninguem respondeu': PESSOAL.filter(m => m.sender === 'contact'),
  'pouca conversa': [C('Cheguei agora em casa'), L('ok')],
  'sem mensagens': [],
  'contrato': [C('[Áudio] Passa o contrato aí pra mim companheiro'), C('Pra mim ligar pro cara hoje'), C('me avisa quando puder irmão'), L('ok')],
  'reuniao': [...PESSOAL, C('vamos marcar uma reunião')],
};
for (const [nome, msgs] of Object.entries(nao)) conferir(nome, { msgs }, false);
conferir('IA diz comercial', { ia: { conversa_comercial: true } }, false);
conferir('IA nao informou', { ia: { conversa_comercial: undefined } }, false);
conferir('intencao de compra', { ia: { intencao: 'quer_comprar' } }, false);
conferir('intencao interesse', { ia: { intencao: 'interesse' } }, false);
conferir('intencao nenhuma ok', { ia: { intencao: 'nenhuma' } }, true);
conferir('nao foi ignorada', { log: [] }, false);
conferir('automacao de terceiros', { log: ['conversa nao comercial: ignorada', 'automacao de terceiros'] }, false);
conferir('lead criado a mao', { cf: { cadastro_rapido: false } }, false);
conferir('ja teve analise', { lead: { iaSummary: '[Agente Secreto] perguntou preço' } }, false);
conferir('com valor', { lead: { value: 10 } }, false);
conferir('com produto', { lead: { productIds: ['p'] } }, false);
conferir('mudou de etapa', { lead: { stageId: 'abc-1' } }, false);
conferir('renomeado', { lead: { name: 'Ana Souza' } }, false);
conferir('status mudou', { lead: { status: 'Em Aberto' } }, false);
conferir('tag espiao', { espiao: true }, false);
conferir('lead inexistente', { lead: { id: null } }, false);
conferir('funil sem desqualificado', { etapas: ['Novo Lead', 'Ganho'] }, false);
console.log(ok, 'ok,', falhas, 'falhas');
process.exit(falhas ? 1 : 0);
