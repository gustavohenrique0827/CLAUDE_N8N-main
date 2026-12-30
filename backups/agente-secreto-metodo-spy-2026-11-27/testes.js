// Roda o codigo real dos nos com um $ simulado. Nao toca em n8n nem no banco.
const fs = require('fs');
const AsyncFn = (async () => {}).constructor;
const codigo = n => fs.readFileSync(__dirname + '/' + n, 'utf8');
function rodar(arq, nos, entrada) {
  const wrap = itens => ({ first: () => itens[0], all: () => itens, item: itens[0] });
  const $ = nome => { if (!(nome in nos)) throw new Error('no ausente: ' + nome); const v = nos[nome]; return wrap((Array.isArray(v) ? v : [v]).map(json => ({ json }))); };
  const $input = wrap((entrada || [{}]).map(json => ({ json })));
  return new Function('$', '$input', '"use strict";\n' + codigo(arq))($, $input);
}
let ok = 0, falhas = 0;
const conferir = (nome, cond, extra) => { if (cond) ok++; else { falhas++; console.log('FALHOU:', nome, JSON.stringify(extra)); } };

const F = 'fx';
const ETAPAS = [['Novo Lead', 'novo_lead'], ['Diagnostico', 'atendimento'], ['Proposta', 'orcamento'], ['Follow-Up', 'repescagem'], ['Contrato', 'aguardando_pagamento'], ['Ganho', 'ganho'], ['Perdido', 'perdido'], ['Desqualificado', 'desqualificado']];
const funil = { id: F, metodo_ativo: true, etapas_config: ETAPAS.map(([nome, tipo]) => ({ nome, tipo })) };
let seq = 0;
const msg = (sender, text) => ({ sender, text, created_at: new Date(Date.now() - 3600e3 + (seq++) * 1000).toISOString() });
const C = t => msg('contact', t), L = t => msg('human', t);

// Fluxo do metodo: Montar Leitura -> (IF) -> Montar Fatos -> Montar Sugestao
function fluxo({ comercial = true, etapa = 2, msgs, ia = null, resumo = '[Agente Secreto] resumo', espiao = false, metodo = true }) {
  const nos = {
    'Metodo - Preparar': { metodo_funil: metodo ? F : undefined, output: comercial === null ? {} : { conversa_comercial: comercial } },
    'Validar Transicao Etapa': { espiao_lock: espiao },
    'Buscar Lead Apos Escrita': { id: 'L1', stageId: `${F}-${etapa}`, iaSummary: resumo },
    'Buscar Mensagens Recentes': msgs,
    'Buscar Funil Workshop': [funil],
    'Preparar Chamada Classif': { ollama_url: 'http://x', ollama_body: { model: 'm', options: { num_thread: 4 } } },
    'Consolidar Contato': { tenant_id: 'T1' },
    'Derivar Nome Vendedor': { vendedor_nome_sessao: 'Maria Souza' },
    'Buscar Colaborador da Sessao': { nome: '' },
    'Contexto da Empresa': { empresa_nome: 'Loja Teste' },
  };
  const leitura = rodar('leitura_novo.js', nos);
  if (!leitura.length) return { chamou: false };
  const base = leitura[0].json;
  nos['Metodo - Montar Leitura'] = base;
  const resposta = base.comercial ? { message: { content: JSON.stringify(ia || { sinal: 'nenhum', evidencia: '', nota: 'nota da ia' }) } } : base;
  const f = rodar('fatos_novo.js', nos, [resposta])[0].json;
  const s = rodar('sugestao_novo.js', nos, [f]);
  return { chamou: true, base, f: f.p_fatos, sug: s.length ? s[0].json : null, saida: f };
}
const recusou = frase => ({ sinal: 'recusou', evidencia: frase, motivo_recusa: 'desistiu', nota: 'Disse que não quer.' });

// 1. conversa comercial: comportamento mantido
let r = fluxo({ msgs: [L('Fica R$ 100,00'), C('[Comprovante: R$ 100,00; pagador Joao Lima]')] });
conferir('comprovante do cliente vale', r.f.pago && r.f.pago.valor === 100, r.f);
conferir('preco da loja vale', !!r.f.preco, r.f);
conferir('corpo tem lead e empresa', r.saida.p_lead === 'L1' && r.saida.p_tenant === 'T1', r.saida);
r = fluxo({ msgs: [C('mandei'), L('Recebi seu pix, obrigado')] });
conferir('loja confirma por texto', !!r.f.pago, r.f);
r = fluxo({ msgs: [C('mandei'), L('[Áudio] Recebi o pix aqui')] });
conferir('loja confirma por audio', !!r.f.pago, r.f);

// 2. conversa nao comercial
for (const c of [false, null, 'nao']) {
  r = fluxo({ comercial: c, msgs: [L('te mandei R$ 50, chave pix 12345678900'), C('[Comprovante: R$ 50,00; pagador Ana]'), L('recebi o pix')] });
  conferir('nao comercial (' + c + ') nao move', r.chamou && !r.f.pago && !r.f.preco && !r.f.cobranca && !r.f.repescagem && !r.f.nota && r.f.cliente_em && r.f.vendedor_em && !r.sug, r.f);
}
for (const e of [6, 7]) conferir('nao comercial em etapa ' + e + ' nem chama', fluxo({ comercial: false, etapa: e, msgs: [C('oi, tudo bem?')] }).chamou === false);
conferir('comercial em desqualificado continua chamando', fluxo({ etapa: 7, msgs: [C('quero comprar')] }).chamou === true);

// 3. imagem ou documento nosso nao confirma pagamento
for (const t of ['[Imagem] Recibo: pagamento aprovado R$ 300,00', '[Documento] pagamento confirmado - InfinitePay', '[Imagem recebida - pix confirmado]']) {
  r = fluxo({ msgs: [C('ok'), L(t)] });
  conferir('midia nossa nao paga: ' + t, !r.f.pago, r.f);
}

// 4. chave pix
for (const t of ['Qual sua chave pix?', 'qual é a chave pix', 'Me passa sua chave pix por favor', 'pode me mandar a chave pix?', 'me envia o seu pix', 'preciso da sua chave pix para o estorno', 'Manda sua chave pix']) {
  r = fluxo({ etapa: 1, msgs: [C('oi'), L(t)] });
  conferir('pergunta de chave nao cobra: ' + t, !r.f.cobranca, r.f);
}
for (const t of ['Segue a chave pix: 12.345.678/0001-90', 'Nossa chave pix é loja@teste.com', 'Vou te mandar a chave pix', 'Segue o pix copia e cola', 'Qual forma prefere? Segue o link de pagamento', 'Qual sua chave pix? E segue o boleto']) {
  r = fluxo({ etapa: 1, msgs: [C('oi'), L(t)] });
  conferir('cobranca continua: ' + t, !!r.f.cobranca, r.f);
}

// 5. recusa so sugere
r = fluxo({ etapa: 2, msgs: [L('Fica R$ 100'), C('não quero mais, obrigado')], ia: recusou('não quero mais') });
conferir('recusa em orcamento nao vai', !r.f.recusa && r.f.cliente_em && r.sug, r);
conferir('texto da sugestao', r.sug && r.sug.iaSummary === '[Agente Secreto] resumo\nSugestao da IA (confirme): avaliar mover para Perdido.' && r.sug.lead_id === 'L1', r.sug);
r = fluxo({ etapa: 3, msgs: [L('e ai?'), C('não quero mais, obrigado')], ia: recusou('não quero mais') });
conferir('recusa na repescagem nao reativa', !r.f.recusa && !r.f.cliente_em && !r.f.repescagem && r.sug, r);
for (const e of [5, 6, 7]) {
  r = fluxo({ etapa: e, msgs: [C('não quero mais, obrigado')], ia: recusou('não quero mais') });
  conferir('recusa em etapa ' + e + ' sem sugestao', !r.f.recusa && !r.sug, r);
}
r = fluxo({ etapa: 2, msgs: [C('não quero mais, obrigado')], ia: recusou('não quero mais'), resumo: 'x\nSugestao da IA (confirme): avaliar mover para Perdido.' });
conferir('nao duplica sugestao', !r.sug, r.sug);
r = fluxo({ etapa: 2, msgs: [C('[Comprovante: R$ 80,00; pagador Joao]'), C('não quero o outro')], ia: recusou('não quero o outro') });
conferir('pagamento vence recusa', r.f.pago && !r.f.recusa && r.f.cliente_em && !r.sug, r);
r = fluxo({ etapa: 2, msgs: [C('vou pensar e te falo')], ia: { sinal: 'vai_pesquisar', evidencia: 'vou pensar', nota: 'n' } });
conferir('repescagem continua', r.f.repescagem && r.f.repescagem.motivo === 'pesquisando' && !r.sug, r);
conferir('funil sem metodo nao faz nada', fluxo({ metodo: false, msgs: [C('oi')] }).chamou === false);
conferir('tag espiao nao faz nada', fluxo({ espiao: true, msgs: [C('oi')] }).chamou === false);

// 6. Validar Transicao Etapa (caminho antigo, todos os agentes)
function validar(msgs, { idx = 0, comercial = true, nova = null } = {}) {
  const etapas = ['Novo Lead', 'Orçamento', 'Repescagem', 'Ganho', 'Perdido', 'Desqualificado'];
  const nos = {
    'Montar Contexto Classificador Etapa': { etapas_funil: etapas, funil_id_escolhido: 'abc', idx_atual: idx, etapa_atual_nome: etapas[idx], output: { conversa_comercial: comercial } },
    'Checar Tag Espiao': [{}], 'Buscar Mensagens Recentes': msgs,
    'Derivar Nome Vendedor': { vendedor_nome_sessao: 'Maria Souza' }, 'Buscar Colaborador da Sessao': {}, 'Contexto da Empresa': { empresa_nome: 'Loja Teste' },
  };
  return rodar('validar_novo.js', nos, [{ output: nova ? { mudou: true, nova_etapa: nova } : { mudou: false } }])[0].json;
}
conferir('antigo: midia nossa nao vira ganho', validar([C('ok'), L('[Imagem] pagamento aprovado')], { idx: 1 }).stageId_aprovado !== 'abc-3');
conferir('antigo: midia nossa nao libera ganho da IA', validar([C('ok'), L('[Imagem] pagamento aprovado')], { idx: 1, nova: 'Ganho' }).stageId_aprovado !== 'abc-3');
conferir('antigo: texto nosso confirma', validar([C('ok'), L('Pagamento confirmado!')], { idx: 1 }).stageId_aprovado === 'abc-3');
conferir('antigo: comprovante do cliente', validar([C('[Comprovante: R$ 90,00; pagador Joao]')], { idx: 1 }).stageId_aprovado === 'abc-3');
conferir('antigo: pergunta de chave nao orca', validar([C('oi'), L('qual sua chave pix?')]).stageId_aprovado !== 'abc-1');
conferir('antigo: chave nossa orca', validar([C('oi'), L('segue a chave pix 123456789')]).stageId_aprovado === 'abc-1');
conferir('antigo: preco orca', validar([C('oi'), L('sai por R$ 50,00')]).stageId_aprovado === 'abc-1');

// 7. Preparar nao muda nada sem metodo
const entrada = { stageId_aprovado: 'abc-1', etapa_mudou: true, output: { status_conversa: 'x', conversa_comercial: true } };
const p = rodar('preparar.js', { 'Buscar Funil Workshop': [{ id: 'abc', metodo_ativo: false, etapas_config: [] }], 'Buscar Lead (banco)': { stageId: 'abc-0' }, 'Buscar Lead Existente': { id: 'L1' } }, [entrada]);
conferir('sem metodo passa igual', JSON.stringify(p[0].json) === JSON.stringify(entrada), p[0].json);

console.log(ok + ' ok, ' + falhas + ' falhas');
process.exit(falhas ? 1 : 0);
