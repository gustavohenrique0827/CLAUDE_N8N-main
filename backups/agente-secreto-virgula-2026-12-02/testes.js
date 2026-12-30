// node testes.js  -> roda o codigo novo dos nos com dados de mentira
const fs = require('fs'), path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const AsyncF = Object.getPrototypeOf(async () => {}).constructor;
const run = (arquivo, entrada, nos, json) => {
  const $ = n => {
    if (!(n in nos)) throw new Error('no nao executado: ' + n);
    const itens = [].concat(nos[n]).map(x => (x.json || x.binary ? x : { json: x }));
    return { first: () => itens[0], all: () => itens };
  };
  const $input = { first: () => ({ json: entrada }), all: () => [].concat(entrada).map(j => ({ json: j })) };
  const ctx = { helpers: { prepareBinaryData: async (b, nome, mime) => ({ fileName: nome, mimeType: mime, bytes: b.length }) } };
  return new AsyncF('$', '$input', '$json', ler(arquivo)).call(ctx, $, $input, json || entrada);
};
let ok = 0, falhas = 0;
const t = (nome, cond) => { if (cond) ok++; else { falhas++; console.log('FALHOU:', nome); } };

(async () => {
  const P = { tenant_id: 'T', message_id: 'false_1@lid_ABC', direcao: 'cliente', mimetype: 'image/jpeg' };
  const comp = { texto_imagem: 'COMPROVANTE DE PAGAMENTO - valor R$ 10,00.' };
  const b64 = Buffer.from('abc').toString('base64');
  let r = (await run('prep_novo.js', comp, { 'Converter Imagem Base64': { imagemBase64: b64 }, 'Extrair Payload e Direcao': P }))[0];
  t('foto guarda jpg', r.json.comp_path === 'T/comprovantes/false_1lid_ABC.jpg' && r.json.comp_mime === 'image/jpeg' && r.binary.data.bytes === 3);
  r = (await run('prep_novo.js', comp, { 'Usar Imagem do PDF': { imagemBase64: b64 }, 'Imagem do PDF': { json: {}, binary: { data: { id: 'x', mimeType: 'application/pdf' } } }, 'Extrair Payload e Direcao': { ...P, mimetype: 'application/pdf' } }))[0];
  t('pdf imagem guarda o pdf', r.json.comp_path.endsWith('.pdf') && r.json.comp_mime === 'application/pdf' && r.binary.data.id === 'x');
  r = (await run('prep_novo.js', { texto_imagem: 'uma camisa azul' }, { 'Converter Imagem Base64': { imagemBase64: b64 }, 'Extrair Payload e Direcao': P }))[0];
  t('foto comum nao guarda', r.json.comp_path === '' && !r.binary);
  r = (await run('prep_novo.js', comp, { 'Extrair Payload e Direcao': P }))[0];
  t('sem arquivo nao guarda', r.json.comp_path === '');

  const nosPdf = { 'Imagem do PDF': { json: {}, binary: { data: { id: 'y' } } }, 'Extrair Payload e Direcao': P };
  const doc = { texto_documento: 'COMPROVANTE DE PAGAMENTO - valor R$ 10,00 (documento PDF). x' };
  r = (await run('prep_pdf_novo.js', doc, nosPdf))[0];
  t('pdf texto guarda', r.json.comp_path === 'T/comprovantes/false_1lid_ABC.pdf' && r.binary.data.id === 'y' && r.json.texto_documento === doc.texto_documento);
  r = (await run('prep_pdf_novo.js', { texto_documento: 'orcamento r$ 10' }, nosPdf))[0];
  t('orcamento nao guarda', r.json.comp_path === '' && r.json.texto_documento === 'orcamento r$ 10');
  r = (await run('prep_pdf_novo.js', doc, { ...nosPdf, 'Extrair Payload e Direcao': { ...P, direcao: 'responsavel' } }))[0];
  t('pdf nosso nao guarda', r.json.comp_path === '');
  const prep = { texto_documento: 'abc', comp_path: 'T/comprovantes/a.pdf' };
  r = (await run('anexar_pdf_novo.js', { Key: 'finance/x' }, { 'Preparar PDF Comprovante': prep }))[0];
  t('anexa quando envia', r.json.comp_path === prep.comp_path);
  r = (await run('anexar_pdf_novo.js', { error: 'falhou' }, { 'Preparar PDF Comprovante': prep }))[0];
  t('sem link se envio falha', r.json.comp_path === '' && r.json.texto_documento === 'abc');

  const agora = new Date().toISOString();
  const msg = (text, sender = 'contact', id = 'm1') => ({ text, sender, wa_message_id: id, created_at: agora });
  const rec = '[Documento] COMPROVANTE DE PAGAMENTO - valor R$ 100,00 (documento PDF). x [comprovante:T/comprovantes/m1.pdf]';
  const det = (lead, msgs, extra = {}) => run('detectar_novo.js', lead, {
    'Buscar Mensagens Recentes': msgs, 'Buscar Lead Existente': extra.pre || {},
    'Montar Contexto Classificador Etapa': { funil_id_escolhido: 'f', etapas_funil: ['Novo Lead', 'Orcamento', 'Repescagem', 'Ganho', 'Perdido'], etapa_atual_nome: extra.etapaPre || 'Orcamento' },
    'IA - Extrair Dados Lead': { conversa_comercial: extra.comercial !== false }, 'Validar Transicao Etapa': { espiao_lock: !!extra.espiao },
  });
  const lead = (status, idx, cf = {}) => ({ id: 'L', status, stageId: 'f-' + idx, value: 0, customFields: cf });
  r = await det(lead('Novo', 3), [msg(rec)]);
  t('ganho com recibo vira Fechado', r[0].json.status_final === 'Fechado' && r[0].json.path === 'T/comprovantes/m1.pdf' && r[0].json.valor_final === 100);
  r = await det(lead('Novo', 1), [msg(rec)]);
  t('orcamento nao fecha', !r.some(o => o.json.status_final));
  r = await det(lead('Novo', 3), [msg('paguei r$ 100')]);
  t('ganho sem arquivo nao fecha', !r.some(o => o.json.status_final));
  r = await det(lead('Novo', 3), [msg(rec, 'human')]);
  t('recibo nosso nao fecha', !r.some(o => o.json.status_final));
  r = await det(lead('Fechado', 3), [msg(rec)]);
  t('ja fechado nao mexe no status', !r.some(o => o.json.status_final));
  const antigo = { comprovantes: [{ origem: 'agente_secreto', valor: 100, mensagem_id: 'm1', somado_ao_valor: true }] };
  r = await det(lead('Novo', 3, antigo), [msg(rec)]);
  t('recibo ja registrado conserta status', r.length === 1 && r[0].json.kind === 'ajuste' && r[0].json.status_final === 'Fechado');
  r = await det(lead('Perdido', 3, antigo), [msg(rec)]);
  t('perdido sem recibo novo fica', !r.some(o => o.json.status_final));
  r = await det(lead('Novo', 3, antigo), [msg(rec), msg('estornei o dinheiro', 'human', 'm2')]);
  t('estornado nao fecha', !r.some(o => o.json.status_final));
  r = await det(lead('Novo', 3), [msg(rec)], { comercial: false });
  t('pessoal nao fecha', !r.some(o => o.json.status_final));
  r = await det(lead('Novo', 3), [msg(rec)], { espiao: true });
  t('tag espiao nao fecha', !r.some(o => o.json.status_final));


  // virgula perdida na leitura
  const fat = msg('Segue faturas em aberto no valor R$ 293,45 para pagamento', 'human', 'f1');
  const lido = msg('[Imagem] COMPROVANTE DE PAGAMENTO - valor R$ 29.345,00. Pix [comprovante:T/comprovantes/x.jpg]', 'contact', 'm9');
  r = await det(lead('Novo', 3), [fat, lido]);
  t('corrige virgula pela fatura', r[0].json.valor === 293.45 && r[0].json.valor_final === 293.45);
  r = await det(lead('Novo', 3), [lido]);
  t('sem referencia mantem o lido', r[0].json.valor === 29345);
  r = await det(lead('Novo', 3), [msg('frete R$ 5,00', 'human', 'f2'), msg('[Imagem] COMPROVANTE DE PAGAMENTO - valor R$ 500,00', 'contact', 'm8')]);
  t('valor redondo pequeno nao muda', r[0].json.valor === 500);
  r = await det(lead('Novo', 3), [fat, msg('total R$ 29.345,00', 'human', 'f3'), lido]);
  t('se o grande foi dito, mantem', r[0].json.valor === 29345);
  r = await det(lead('Novo', 3), [fat, msg('[Imagem] COMPROVANTE DE PAGAMENTO - valor R$ 293,45', 'contact', 'm7')]);
  t('leitura certa fica', r[0].json.valor === 293.45);

  const cru = msg('[Imagem] COMPROVANTE DE PAGAMENTO - valor nao legivel (lido sem virgula 29345). Pix [comprovante:T/comprovantes/y.jpg]', 'contact', 'm6');
  r = await det(lead('Novo', 3), [fat, cru]);
  t('sem virgula: conversa confirma centavos', r[0].json.valor === 293.45 && r[0].json.valor_final === 293.45);
  r = await det(lead('Novo', 3), [msg('fica R$ 29.345 no total', 'human', 'f4'), cru]);
  t('sem virgula: conversa confirma inteiro', r[0].json.valor === 29345);
  r = await det(lead('Novo', 3), [cru]);
  t('sem virgula e sem referencia: nao chuta valor, mas fecha', r[0].json.valor === null && r[0].json.valor_final === undefined && r[0].json.status_final === 'Fechado');
  const monta = (d) => run('montarcf_novo.js', [{ signedURL: '/object/sign/x' }], { 'Detectar Comprovantes': d });
  r = (await monta([{ kind: 'comp', lead_id: 'L', path: 'p', valor: 1, cf_atual: {}, status_final: 'Fechado', valor_final: 1 }]))[0];
  t('grava status e arquivo', r.json.status === 'Fechado' && r.json.customFields.comprovantes[0].path === 'p' && r.json.value === 1);
  r = (await monta([{ kind: 'ajuste', lead_id: 'L', path: '-', cf_atual: { a: 1 }, status_final: 'Fechado' }]))[0];
  t('ajuste grava so status', r.json.status === 'Fechado' && r.json.customFields.a === 1 && r.json.value === undefined);
  r = (await monta([{ kind: 'comp', lead_id: 'L', path: '-', valor: 1, cf_atual: {} }]))[0];
  t('sem status quando nao marcado', !('status' in r.json));
  console.log(ok, 'ok,', falhas, 'falhas');
  process.exit(falhas ? 1 : 0);
})();
