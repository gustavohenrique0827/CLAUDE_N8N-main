// Roda o codigo real e inteiro de "IA - Extrair Dados Lead" com um $ simulado.
const fs = require('fs');
const CAT = ['Criação de landing page', 'Evento', 'Implementação S.P.Y. | 3 usuários', 'S.P.Y. | Módulo Energia Solar', 'S.P.Y. | Módulo Financeiro', 'Trafego Pago | Mensal', 'Sistema de gestão de lançamento'].map((name, i) => ({ id: 'p' + i, name, price: i }));
const msg = (sender, text, horas) => ({ sender, text, created_at: new Date(Date.parse('2026-11-27T22:36:00Z') - horas * 3600e3).toISOString() });
const C = (t, h = 0.1) => msg('contact', t, h), L = (t, h = 0.2) => msg('human', t, h);
const FREDERICO = [
  C('No meio do evento', 800), C('[Áudio] Era pra mim pegar, mas eu não tô mais com tempo. Aquele outro LED queimou. Então eu vou comprar outro agora.', 500), L('[Documento] Impacto Empresarial DEZ/2026 · Proposta Criativa', 320),
  C('[Áudio] Preciso conhecer conhecedor do seu tempo também.', 82),
  L('[Áudio] Fala, minha joia. Bom dia, boa noite. Como é que você tá? Eu queria entender uma situação que tá me preocupando. Eu tô achando a tua comunicação um pouco distante, avisando as coisas em cima da hora.', 0.1),
  C('[Áudio] Como assim? Não tô te entendendo não. Quais são as coisas aí que você tá achando que tá fora?', 0.09), C('[Áudio] E última hora, o que foi de última hora que eu avisei?', 0.08),
  L('[Áudio] Não, é porque eu tô achando tudo um pouco distante, no contexto geral, entende? Ontem tu falou que hoje não poderia. Se tem alguma coisa que eu posso fazer e te ajudar, eu vou conversar mesmo, entendeu?', 0),
];
function rodar(arq, msgs, { comercial = false, produto = 'Evento', intencao = '', card = { id: 'L1' } } = {}) {
  const nos = {
    'Montar Prompt Extracao': { funil_id_escolhido: 'abc', etapas_funil: ['Novo Lead', 'Ganho', 'Desqualificado'], prompt_text: '' },
    'Preparar Chamada IA': { ollama_body: { messages: [{}, { content: 'Conversa:\n' + msgs.slice(-12).map(m => `[${m.sender === 'contact' ? 'Cliente' : 'Responsavel'}]: ${m.text}`).join('\n') + '\nData e hora atuais: x' }] } },
    'Buscar Mensagens Recentes': msgs.slice().reverse(), 'Buscar Produtos Tenant': CAT, 'Buscar Lead Existente': {},
    ...(card === null ? {} : { 'Buscar Lead (banco)': card }),
  };
  const wrap = itens => ({ first: () => itens[0], all: () => itens, item: itens[0] });
  const $ = n => { if (!(n in nos)) throw new Error('no ausente: ' + n); const v = nos[n]; return wrap((Array.isArray(v) ? v : [v]).map(json => ({ json }))); };
  const o = { conversa_comercial: comercial, nome_lead: 'Frederico', intencao, produto_interesse: produto, interesse: '', titulo_oportunidade: '', resumo_conversas: 'Conversa entre Gustavo e Frederico.', produto_ids_interesse: [], titulo_tarefa: 'Acompanhar Frederico' };
  const $input = wrap([{ json: { ok: true, output: o, origem: 'ollama' } }]);
  const r = new Function('$', '$input', '$json', fs.readFileSync(__dirname + '/' + arq, 'utf8'))($, $input, $input.first().json);
  return r[0].json.output;
}
const arq = process.argv[2] || 'extrair_novo.js';
let ok = 0, falhas = 0;
const conferir = (nome, msgs, esperadoIgnorar, opts) => { const r = rodar(arq, msgs, opts); if (r.ignorar === esperadoIgnorar) ok++; else { falhas++; console.log('FALHOU:', nome, '| ignorar', r.ignorar, '| intencao', r.intencao, '| produtos', r.produto_ids_interesse); } return r; };
const r = conferir('caso real Frederico: pessoal', FREDERICO, true);
if (r.ignorar && r.intencao === 'nenhuma' && !r.produto_ids_interesse.length && !(r._produtos_novos || []).length && r.produto_interesse === '') ok++; else { falhas++; console.log('FALHOU limpeza', r.intencao, r.produto_ids_interesse, r.produto_interesse); }
const papo = [C('Oi mano, cheguei em casa'), L('Beleza, depois a gente se fala'), C('Combinado, abraço')];
conferir('papo pessoal', papo, true, { produto: '' });
conferir('IA inventa produto sem fala recente', papo, true, { produto: 'Evento' });
conferir('IA diz quer comprar sem fala recente', papo, true, { produto: '', intencao: 'quer_comprar' });
conferir('cumprimento', [C('Boa tarde'), L('Boa tarde')], true, { produto: '' });
conferir('frase de compra antiga', [C('vou comprar outro', 100), ...papo], true, { produto: '' });
conferir('preco antigo', [L('fica R$ 50', 100), ...papo], true, { produto: '' });
// sinal recente mantem como negocio mesmo se a IA disser que nao
conferir('pergunta preco', [...papo, C('quanto custa o módulo?')], false, { produto: '' });
conferir('vendedor manda preco', [...papo, L('fica R$ 197 por mês')], false, { produto: '' });
conferir('quer comprar agora', [...papo, C('quero contratar')], false, { produto: '' });
conferir('produto citado agora', [...papo, C('me fala do módulo energia solar')], false, { produto: '' });
conferir('evento citado agora', [...papo, C('vou no evento sábado')], false, { produto: '' });
conferir('comprovante', [...papo, C('[Documento] Comprovante de pagamento Pix R$ 90,00')], false, { produto: '' });
conferir('mais informacoes', [C('Olá! Posso ter mais informações sobre isso?')], false, { produto: '' });
// conversa de negocio segue como antes
conferir('IA diz negocio', papo, false, { comercial: true, produto: '' });
conferir('IA diz negocio com produto', FREDERICO, false, { comercial: true });

// ---- conversa antiga nao cria venda; contato sem card
const ANTIGA = [C('vou comprar outro', 500), C('Oi mano, cheguei em casa'), L('Beleza, depois a gente se fala'), C('Combinado, abraço')];
const sem = { comercial: true, produto: '', card: {} };
conferir('sem card, so frase antiga e papo', ANTIGA, true, sem);
conferir('com card, IA diz negocio', ANTIGA, false, { comercial: true, produto: '' });
{ const x = rodar(arq, ANTIGA, { comercial: true, produto: '' }); if (!x.intencao || x.intencao === 'nenhuma') ok++; else { falhas++; console.log('FALHOU intencao antiga', x.intencao); } }
{ const x = rodar(arq, [...ANTIGA, C('quero contratar')], { comercial: true, produto: '' }); if (x.intencao === 'quer_comprar') ok++; else { falhas++; console.log('FALHOU intencao recente', x.intencao); } }
conferir('sem card, pergunta preco', [...ANTIGA, C('quanto custa o módulo?')], false, sem);
conferir('sem card, quer contratar', [...ANTIGA, C('quero contratar')], false, sem);
conferir('sem card, como funciona', [C('Oi, vi o anúncio. Como funciona?')], false, sem);
conferir('sem card, loja manda preco', [...ANTIGA, L('fica R$ 197 por mês')], false, sem);
conferir('sem card, cita produto agora', [...ANTIGA, C('me fala do módulo energia solar')], false, sem);
conferir('sem card, como funciona antigo', [C('como funciona?', 200), C('Boa noite'), L('Boa noite')], true, sem);
conferir('no de busca ausente nao trava', ANTIGA, false, { comercial: true, produto: '', card: null });
{ const x = rodar(arq, [...ANTIGA, C('quanto custa o módulo?')], { comercial: true, produto: '' }); if (x.intencao === 'quer_proposta') ok++; else { falhas++; console.log('FALHOU intencao preco recente', x.intencao); } }
{ const x = rodar(arq, ANTIGA, { comercial: true, produto: '', intencao: 'interesse' }); if (x.intencao === 'interesse') ok++; else { falhas++; console.log('FALHOU intencao da IA preservada', x.intencao); } }
console.log(arq, '=>', ok, 'ok,', falhas, 'falhas');
process.exit(falhas ? 1 : 0);
