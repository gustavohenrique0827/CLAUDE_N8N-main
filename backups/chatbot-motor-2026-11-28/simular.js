// Roda o codigo novo dos nos (o mesmo que vai para o n8n) numa conversa completa, sem rede.
const fs = require('fs');
const fluxo = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const motor = JSON.parse(fs.readFileSync('motor_novo.json', 'utf8'));
const codigo = (n) => motor.nodes.find((x) => x.name === n).parameters.jsCode;
const AsyncFn = Object.getPrototypeOf(async () => {}).constructor;
Object.defineProperty = () => { throw new Error("bloqueado, como no n8n"); };
const bot = { id: 'a139ca52-078f-46cb-adea-9a63fce9d90a', tenant_id: 'T', name: 'Gustavo', flow: fluxo, settings: {} };
let linha = {}, contexto = 0, mid = 0;
async function mensagem(texto) {
  const msg = { session: 'chatbot-a139ca52078f', chat_id: '5563999998888@c.us', phone: '5563999998888', phone_key: '5563999998888', text: texto, message_id: 'm' + ++mid, secret: 's' };
  const $ = (n) => ({ first: () => ({ json: n === 'Normalizar Mensagem' ? msg : n === 'Buscar Chatbot' ? bot : {} }) });
  const helpers = { httpRequest: async (o) => { contexto++; if (!o.url.endsWith('/api/chatbot/context') || o.headers['X-Webhook-Secret'] !== 's') throw new Error('chamada errada'); return { vars: { motivo_contato: 'Vi que voce comecou o nosso checkout.', nome_fantasia: 'Loja Sol', cnpj: '11.222.333/0001-81', proximo_acesso: 'Acesso ja enviado.' } }; } };
  const [{ json }] = await new AsyncFn('$', '$input', codigo('Executar Motor')).call({ helpers }, $, { first: () => ({ json: linha }) });
  if (!json.skip) linha = Object.assign({ id: 'row' }, json.session_row);
  return { json, msg };
}
(async () => {
  const r = { boas_vindas: 'pode sim', razao_social: 'Sol Ltda', endereco: 'Rua 1, Palmas', resp_nome: 'Ana', resp_email: 'ana@sol.com', conferir: 'tudo certo', estrutura: 'uma so', tem_tecnico: 'nao', estilo_venda: 'rapida', importar_base: 'nao', whats_usa: 'sim', whats_tipo: 'do celular', meta_usa: 'nao', google_usa: 'nao', pag_gateway: 'asaas', pag_conta_criada: 'sim', email_usa: 'nao', tem_dominio: 'nao', agenda_usa: 'nao', maxdata_usa: 'nao', fin_cobranca_auto: 'nao', fin_formas: 'pix', fin_importar: 'nao', ia_usar: 'nao' };
  let { json } = await mensagem('oi'); const falas = [], salvos = [];
  for (let i = 0; i < 90; i++) {
    for (const s of json.sends) falas.push(s.body.text);
    const itens = new Function('$', codigo('Montar Efeitos'))((n) => ({ first: () => ({ json }) }));
    salvos.push(...itens.map((x) => x.json).filter((x) => x.kind === 'save_data'));
    if (linha.status !== 'active') break;
    ({ json } = await mensagem(r[linha.current_node] ?? 'nao sei'));
  }
  const ok = (nome, v) => { if (!v) { console.log('ERRO', nome); process.exitCode = 1; } };
  ok('terminou', linha.status === 'finished');
  ok('contexto uma vez', contexto === 1);
  ok('nome do bot e checkout', /Aqui é Gustavo/.test(falas[0]) && /checkout/.test(falas[0]));
  ok('sem lista numerada', !falas.some((f) => /^\s*1\. /m.test(f)));
  ok('quatro gravacoes, so a ultima cria ambiente', salvos.length === 4 && salvos.map((s) => s.provision).join() === 'false,false,false,true');
  ok('campos da gravacao', salvos[3] && salvos[3].target === 'implementation' && salvos[3].map.length > 50 && salvos[3].vars.estilo_venda === 'Vendas rápidas' && salvos[3].vars.razao_social === 'Sol Ltda' && salvos[3].waha_session === 'chatbot-a139ca52078f');
  ok('blocos gravados guardados na conversa', String(linha.vars._saved).split(',').length === 4);
  console.log({ mensagens_do_bot: falas.length, respostas: mid - 1, gravacoes: salvos.length, falhas: process.exitCode ? 'sim' : 'nenhuma' });
})();
