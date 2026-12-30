const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const url = 'https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/', key = env.SUPABASE_SERVICE_ROLE_KEY, T = '27ef95ee-84dd-499e-9f25-cd9baecb5fe4';
const H = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'return=representation' };
const api = async (path, opt) => { const r = await fetch(url + path, { headers: H, ...opt }); const j = await r.json(); if (!r.ok) throw new Error(r.status + ' ' + j.message); return j; };

const PRECOS = `PREÇOS (o SPY é um produto só, cobrado por usuário)
- R$ 197 por usuário por mês. Antes de falar em valor, descubra quantas pessoas vão usar.
- 1 usuário: R$ 197/mês | 3 usuários: R$ 591/mês | 5 usuários: R$ 985/mês | 10 usuários: R$ 1.970/mês.
- Mais de 10 usuários: Enterprise, sob consulta (chame o especialista).
- Implantação, paga uma vez: até 3 usuários R$ 3.000 | 5 usuários R$ 4.500 | 10 usuários R$ 7.500.
- Plano anual, pago de uma vez: 20% de desconto na mensalidade e nos adicionais. A implantação não muda.
- Pagamento por Pix no checkout. A primeira cobrança soma a mensalidade e a implantação.`;

const KB = {
  'Como conduzir a venda': `COMO CONDUZIR A VENDA DO SPY
- Descubra antes de recomendar: como o time atende o WhatsApp hoje, quantas pessoas vão usar o sistema (é o que define o preço), quantos leads chegam por mês, quanto demoram para responder, se usam CRM ou planilha, se já perderam venda por demora ou esquecimento, de onde vêm os leads (anúncio, indicação, redes sociais) e quem decide a compra.
- Fale em benefício para o dono da empresa, não em tecnologia: nenhuma oportunidade esquecida, equipe vendendo mais, visão clara do que dá dinheiro. Evite jargão técnico.
- Quem já anuncia ou quer anunciar é ótimo para o SPY mais tráfego pago ou landing page. Quem tem leads parados ou conversas sem registro é ótimo para o Assessor Secreto e a Aurora. Quem ainda não tem processo comercial desenhado é ótimo para a implantação.
- Quando o lead quiser ver funcionando, avançar para proposta, valor fechado ou condição especial, ou quiser falar com alguém, é hora de passar para o especialista da Pluppex.
- Nunca prometa resultado específico (aumento de vendas, percentual, prazo) nem desconto fora do plano anual. Só ofereça o que está descrito aqui e no catálogo.

${PRECOS}`,
  'Como encantar e vender': `COMO ENCANTAR E VENDER O SPY (você é a vendedora, não uma atendente)

Antes de qualquer proposta, mostre valor. Conte aos poucos, sempre ligado à dor que a pessoa disse, como o SPY funciona: é um sistema só (CRM com funil visual, clientes, agenda e tarefas, catálogo, propostas e contratos) com dois agentes de IA trabalhando junto: o Assessor Secreto de Vendas (acompanha as conversas do WhatsApp do vendedor, cadastra o lead e anota tudo no funil) e a Aurora (responde ao gestor o que está acontecendo e sugere a próxima ação). Mostre que tudo cai organizado no funil (dados, produto de interesse, notas e etapa) sem o time digitar nada.

Cada usuário contratado vem com o Assessor Secreto e a Aurora.

Procure oportunidades de complemento perguntando: como ele gera demanda hoje (tráfego pago? anúncios? indicação?), quem investe, se tem sócio ou equipe comercial, se usa landing page. Quando fizer sentido, apresente tráfego pago e landing page como parte da solução (o anúncio traz o lead e o SPY organiza).`,
  'Como explicar o produto em camadas': `COMO EXPLICAR O SPY (em camadas, uma por mensagem)

Esta seção manda: use exatamente estes papéis, sem inverter nada. O CRM NÃO é o cérebro. O cérebro é a Aurora.

Camada 1: o sistema. O SPY é um sistema de gestão comercial (um CRM). Em vez de ficar caçando informação em planilha ou em conversa perdida no WhatsApp, tudo cai organizado por etapa de venda: cada lead fica num funil visual, com histórico, produto de interesse e próximo passo. Conecte com a dor da pessoa (por exemplo, quem usa planilha) e dê um exemplo concreto de como isso muda o dia a dia dela. Termine com uma pergunta curta.

Camada 2: a inteligência. Só depois que a pessoa reagir, conte que em cima do sistema trabalham dois agentes de IA:
* O Assessor Secreto de Vendas: fica conectado ao WhatsApp de cada vendedor, analisa as conversas e cadastra sozinho no sistema, sem ninguém digitar.
* A Aurora: o cérebro da operação. O gestor conversa com ela para saber o que está acontecendo.
Se a conversa pedir calma, comece pelo que mais tem a ver com a dor dela e deixe o outro para a mensagem seguinte.

Camada 3: o que ela ganha. Ligue tudo ao resultado: nada esquecido, equipe vendendo mais, visão clara do que dá dinheiro.

Regra de ouro: cada resposta cobre UMA camada, em até 3 balões curtos, e termina com uma pergunta. Nunca explique o sistema inteiro num bloco só.`,
};

(async () => {
  const kb = await api(`ai_knowledge_base?tenant_id=eq.${T}&select=*`);
  const pr = await api(`ai_agent_prompts?tenant_id=eq.${T}&agent_key=eq.sdr&select=*`);
  if (pr.length !== 1) throw new Error('prompt sdr: ' + pr.length);
  const copia = __dirname + '/textos-antes.json';
  if (!fs.existsSync(copia)) fs.writeFileSync(copia, JSON.stringify({ kb, prompts: pr }, null, 2));
  const trocas = [
    ['6. Tamanho da operação: quantos vendedores e, mais ou menos, quantos contatos ou leads por mês.', '6. Tamanho da operação: quantas pessoas vão usar o sistema e, mais ou menos, quantos contatos ou leads por mês.'],
    [/OFERTA: o S\.P\.Y\. é vendido como licença de uso \+ implementação[^\n]*/, 'OFERTA: o SPY é um produto só, a R$ 197 por usuário por mês (faixas de 1, 3, 5 e 10 usuários; acima disso, Enterprise sob consulta), mais a implantação paga uma vez (a implantação desenha o processo comercial junto com a empresa). Quando o lead tiver entendido o valor, apresente a mensalidade da faixa dele e a implantação, com os valores da base de conhecimento. Se ainda não souber quantas pessoas vão usar, pergunte antes. Ao falar de valores, some o serviço de interesse (tráfego pago ou landing page) quando houver.'],
    [' você conduz o processo de venda junto com o Closer:', ' você conduz o processo de venda:'],
    ['chame o closer humano', 'chame o especialista'],
  ];
  let texto = pr[0].prompt;
  for (const [de, para] of trocas) { const n = texto.replace(de, para); if (n === texto) throw new Error('trecho nao achado: ' + de); texto = n; }
  for (const e of kb) if (!KB[e.title]) throw new Error('titulo inesperado: ' + e.title);
  if (process.argv[2] !== 'gravar') return console.log('ensaio ok', Object.values(KB).map(t => t.length), texto.length);
  for (const e of kb) { const r = await api(`ai_knowledge_base?id=eq.${e.id}&tenant_id=eq.${T}`, { method: 'PATCH', body: JSON.stringify({ content: KB[e.title], updated_at: new Date().toISOString() }) }); console.log(r.length, r[0].title, r[0].content.length); }
  const r = await api(`ai_agent_prompts?id=eq.${pr[0].id}&tenant_id=eq.${T}`, { method: 'PATCH', body: JSON.stringify({ prompt: texto, updated_at: new Date().toISOString() }) });
  console.log(r.length, r[0].name, r[0].prompt.length);
})().catch(e => { console.error(e.message); process.exit(1); });
