// node testes.js
const fs = require('fs'), path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const F = Function;
const filtro = msgs => new F('$input', ler('filtro_novo.js'))({ all: () => msgs.map(json => ({ json })) }).map(o => o);
let ok = 0, falhas = 0; const t = (n, c) => { if (c) ok++; else { falhas++; console.log('FALHOU:', n); } };
const um = text => { const r = filtro([{ sender: 'contact', text }])[0].json; return r.so_robo ? 'robo' : r.so_auto ? 'auto' : ''; };

// ROBO (textos reais)
for (const x of [
  'Olá, *Gustavo*. Sou a TAIS, assistente virtual da TIM. 🤖 Identificamos um *débito para o Plano contratado no seu CPF*',
  'Oi, YASMIN Identificamos que você faz parte do Pé-de-Meia. Seu pagamento foi enviado',
  '*Olá! Bem-vindo(a) ao WhatsApp da CAIXA!* 🙂 📌 *Protocolo de atendimento:* _6112719563748675_ Para atendimento *Pessoa Física*, digite seu *CPF*.',
  'Olá, eu sou o Assistente virtual da Claro 😊! Esse é o nosso *canal oficial no Whatsapp* ✅',
  'É *hoje*! Sua primeira aula começa às 20h. No canal oficial você encontra todas as informações do curso.',
  'Olá *Maria*, aqui é o atendente virtual do *Ei Pizza - Palmas* Vim te avisar que seu pedido foi *realizado com sucesso',
  'Olá, GUSTAVO Informamos que, conforme nossos registros, ISAAC ainda não completou o esquema vacinal',
  'Olá, Gustavo! Tudo bem? Vimos que você ainda não concluiu sua inscrição na Formação Consultor de IA',
  'Olá! Obrigado por falar com a Marabyte. Por favor, digite o número do que você precisa para direcionarmos seu atendimento: 1 - Assistência',
  'Olá! Sou o assistente virtual de IA do Espaço Giovanna. Recebi sua mensagem',
  'Sua inscrição no Curso 7 do Estabilidade Não Existe já está confirmada! O tema deste curso',
]) t('robo: ' + x.slice(0, 50), um(x) === 'robo');
// AUTO (saudacao/ausencia reais)
for (const x of [
  'Agradecemos o contato. Um representante falará com você em breve.',
  'Agradecemos sua mensagem. Não estamos disponíveis no momento, mas responderemos assim que possível.',
  'climafrio Refrigeraçao agradece seu contato. Como podemos ajudar?',
  '🎂💗 Bem-vindo(a) ao Ateliê Doce Vitória! 🎉 VAMOS ORGANIZAR SUA COMEMORAÇÃO?',
  'Bem vindo à ENIGMA ENERGIA SOLAR, eu sabia que você iria querer economizar também, em instantes iremos te atender',
  'Michel Lima agradece sua mensagem',
  'Olá! Seja muito bem-vinda ao Studio Erika Pinheiro Hair! Sou a Marjory',
  'Olá, espero que esteja bem! Não estou disponível no momento, mas entrarei em contato assim que possível.',
  'Olá, obrigado por entrar em contato com a PÃES ALIANÇA, sou o FRANCISCO. Em que posso ajudar? Te retorno assim que possível!',
]) t('auto: ' + x.slice(0, 50), um(x) === 'auto');
// GENTE (nao pode filtrar)
for (const x of [
  'Olá! Posso ter mais informações sobre isso?', 'Quero um atendente virtual para minha loja', 'Sou dono de uma clínica e quero um assistente virtual',
  'Vocês fazem atendente virtual? Qual o valor?', 'Preciso da mensagem automática com os valores de make e cabelo', 'No momento não Muito obrigada por entrar em contato',
  'Agradecemos o contato mas não temos interesse', 'Obrigada por entrar em contato, quero saber o valor', 'Em breve vamos fechar com vocês',
  'Te retorno assim que possível', 'Bom dia', 'Como posso te ajudar?', 'Esse é o canal oficial de vocês?', 'Manda a chave pix', 'Quanto custa a camisa?',
  'Seja bem-vindo!', 'Vou pensar e te falo', 'Qual o horário de funcionamento?', '[Imagem] COMPROVANTE DE PAGAMENTO - valor R$ 10,00. Agradecemos o contato',
  '[Áudio] Seja bem-vindo à sua próxima fase, Duda.', 'Digite aí o valor pra mim', 'O protocolo de atendimento ficou comigo',
]) t('gente: ' + x.slice(0, 50), um(x) === '');

const robo = 'Sou a TAIS, assistente virtual da TIM.', auto = 'Agradecemos o contato. Um representante falará com você em breve.';
let r = filtro([{ sender: 'contact', text: 'Quanto custa?' }, { sender: 'contact', text: auto }, { sender: 'human', text: 'Oi' }]);
t('tira so a automatica e mantem a ordem', r.length === 2 && r[0].json.text === 'Quanto custa?' && r[1].pairedItem.item === 2 && !r[0].json.so_auto && r[0].json.automaticas === 1);
r = filtro([{ sender: 'contact', text: robo }]);
t('so robo deixa item neutro', r.length === 1 && r[0].json.sender === 'sistema' && r[0].json.so_robo && !r[0].json.tem_loja);
r = filtro([{ sender: 'contact', text: auto }, { sender: 'human', text: 'Fica R$ 100' }]);
t('auto com nossa conversa', r.length === 1 && r[0].json.so_auto && !r[0].json.so_robo && r[0].json.tem_loja);
r = filtro([{ sender: 'human', text: auto }]);
t('saudacao nossa fica', r.length === 1 && r[0].json.text === auto && !r[0].json.so_auto);
r = filtro([{ sender: 'contact', text: robo }, { sender: 'contact', text: '[Imagem] foto' }]);
t('robo com foto nao e so robo', !r[0].json.so_robo);
t('vazio nao quebra', filtro([{}]).length === 1);

// bloco novo da IA
const bloco = ler('ia_novo.js').split('/*AUTOMATICAS*/')[1].split('return [{ json: { ...raw')[0];
const ia = m => { const s = { limpo: {}, log: [] }; new F('$', 's', bloco)(() => ({ first: () => ({ json: m }) }), s); return !!s.limpo.ignorar; };
t('ignora robo', ia({ so_auto: true, so_robo: true, tem_loja: true })); t('ignora auto sem loja', ia({ so_auto: true, tem_loja: false }));
t('segue auto com loja', !ia({ so_auto: true, tem_loja: true })); t('segue normal', !ia({}));

// desqualificacao
const lead = { id: 'L', tenant_id: 'T', status: 'Novo', stageId: 'f-0', name: 'X', value: 0, customFields: { cadastro_rapido: true, cadastro_rapido_etapa: 'f-0', cadastro_rapido_nome: 'X' } };
const desq = (msgs, { l = lead, log = [], out = {} } = {}) => {
  const nos = { 'IA - Extrair Dados Lead': [{ output: out, _correcoes: log }], 'Buscar Lead (banco)': [l], 'Checar Tag Espiao': [{}], 'Buscar Mensagens Recentes': msgs, 'Buscar Funil Workshop': [{ id: 'f', etapas: ['Novo Lead', 'Ganho', 'Desqualificado'] }] };
  return new F('$', ler('desq_novo.js'))(n => ({ first: () => ({ json: nos[n][0] }), all: () => nos[n].map(json => ({ json })) }));
};
const rr = filtro([{ sender: 'contact', text: robo }]).map(o => o.json);
r = desq(rr); t('robo vai para desqualificado', r.length === 1 && r[0].json.etapa_depois === 'f-2' && /robô/.test(r[0].json.iaSummary));
t('robo com valor fica', desq(rr, { l: { ...lead, value: 10 } }).length === 0);
t('robo ja analisado fica', desq(rr, { l: { ...lead, iaSummary: 'x' } }).length === 0);
t('robo movido por alguem fica', desq(rr, { l: { ...lead, stageId: 'f-1' } }).length === 0);
t('gente sem log fica', desq([{ sender: 'contact', text: 'oi' }]).length === 0);
const pessoal = [['contact', 'mae ja almocei hoje'], ['human', 'que bom filha'], ['contact', 'vou dormir cedo hoje'], ['contact', 'amanha te ligo mae']].map(([sender, text]) => ({ sender, text }));
t('pessoal continua indo', desq(pessoal, { log: ['conversa nao comercial: ignorada'], out: { conversa_comercial: false } }).length === 1);
t('pessoal curto continua ficando', desq(pessoal.slice(0, 2), { log: ['conversa nao comercial: ignorada'], out: { conversa_comercial: false } }).length === 0);

// figurinha
const ext = payload => new F('$', ler('extrair_novo.js'))(n => ({ first: () => ({ json: n === 'Resolver Instancia WhatsApp' ? { tenant_id: 'T', id: 'I' } : { payload } }) }))[0].json;
const base = { from: '5563999990000@c.us', hasMedia: true, id: 'm' };
t('figurinha ignorada', ext({ ...base, media: { mimetype: 'image/webp' }, _data: { Info: { MediaType: 'sticker' } } }).has_media === false);
t('figurinha por mensagem', ext({ ...base, media: { mimetype: 'application/was' }, _data: { Message: { lottieStickerMessage: {} } } }).has_media === false);
t('foto segue', ext({ ...base, media: { mimetype: 'image/jpeg' }, _data: { Info: { MediaType: 'image' } } }).has_media === true);
t('texto segue', ext({ from: base.from, body: 'oi' }).texto === 'oi');
console.log(ok, 'ok,', falhas, 'falhas'); process.exit(falhas ? 1 : 0);
