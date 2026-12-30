const fs = require('fs'), path = require('path');
const ler = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const M = new Function(ler('comum.js') + ler('selecionar.js') + ler('decidir.js') + 'return { selecionar, decidir, PLUPPEX };')();
let ok = 0, total = 0;
const confere = (nome, cond) => { total++; if (cond) ok++; else console.log('FALHOU:', nome); };
const AGORA = Date.parse('2026-11-30T13:00:00Z');
const ha = (d) => new Date(AGORA - d * 86400000).toISOString();
const base = () => ({
  funis: [{ tenant_id: 't1', id: 'f1', etapas: ['Novo Lead', 'Orçamento', 'Repescagem', 'Ganho'], tenants: { name: 'Loja Teste' } },
    { tenant_id: M.PLUPPEX, id: 'funil-comercial-default', etapas: ['Novo Lead', 'Follow-Up', 'Proposta'], tenants: { name: 'SPY' } },
    { tenant_id: 't3', id: 'f3', etapas: ['Novo', 'Follow-Up'], tenants: { name: 'Outra' } }],
  settings: [], log: [], contatos: [], mensagens: [],
  colaboradores: [{ tenant_id: 't1', nome: 'LUIZ HENRIQUE', phone: '(63) 98111-2222', role: 'Vendedor' }, { tenant_id: M.PLUPPEX, nome: 'GUSTAVO OLIVEIRA', phone: '63983334444', role: 'ADMINISTRADOR' }],
  leads: [{ id: 'l1', tenant_id: 't1', stageId: 'f1-2', status: 'Em Aberto', clientName: 'MARIA SOUZA', phone: '+55 63 99999-0001', seller: 'LUIZ HENRIQUE', updated_at: ha(5), lead_interesse_cliente: 'fio de 4mm.' }]
});
let d = base(); let r = M.selecionar(d, AGORA);
confere('chama lead parado na repescagem', r.pedidos.length === 1 && r.pedidos[0].para === '5563981112222');
confere('texto com nome, vendedor e interesse', r.pedidos[0].registro.details.texto.includes('Oi, Maria!') && r.pedidos[0].registro.details.texto.includes('assistente de Luiz na Loja Teste') && r.pedidos[0].registro.details.texto.includes('por fio de 4mm. Se ainda tiver interesse, chame Luiz por aqui: https://wa.me/5563981112222 . Este número não recebe respostas.'));
confere('aviso pede aprovacao', r.pedidos[0].aviso.includes('*ENVIAR ' + r.pedidos[0].registro.details.codigo + '*'));
d = base(); d.leads[0].stageId = 'f1-1'; confere('fora da repescagem nao chama', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.leads[0].status = 'Fechado'; confere('ganho nao chama', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.leads[0].status = 'Perdido'; confere('perdido nao chama', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.contatos = [{ id: 'c1', tenant_id: 't1', phone: '+5563 99999-0001', last_message_at: ha(1) }]; confere('conversa de ontem nao chama', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.contatos = [{ id: 'c1', tenant_id: 't1', phone: '5563999990001' }]; d.mensagens = [{ contact_id: 'c1', created_at: ha(0.5), sender: 'human' }]; confere('mensagem nossa recente nao chama', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.leads[0].updated_at = ha(1); confere('sem historico usa data do lead', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.log = [{ tenant_id: 't1', action: 'repescagem_cancelada', created_at: ha(40), details: { codigo: '1111', lead_id: 'l1', cliente_phone: '5563999990001' } }]; confere('uma unica vez', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.leads[0].phone = ''; confere('sem telefone nao chama', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.leads[0].phone = '63981112222'; confere('nao chama a propria equipe', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.leads = Array.from({ length: 9 }, (_, i) => Object.assign({}, base().leads[0], { id: 'x' + i, phone: '6399999100' + i })); confere('no maximo 5 por pessoa por dia', M.selecionar(d, AGORA).pedidos.length === 5);
d = base(); d.leads = [{ id: 'p1', tenant_id: M.PLUPPEX, stageId: '2', status: 'Em Aberto', name: 'Lead sem nome 5', phone: '63999992222', seller: 'GUSTAVO OLIVEIRA DA SILVA', updated_at: ha(3) }];
r = M.selecionar(d, AGORA); confere('Pluppex usa Follow-Up e nome parecido de vendedor', r.pedidos.length === 1 && r.pedidos[0].registro.details.vendedor_nome === 'Gustavo' && r.pedidos[0].registro.details.texto.startsWith('Oi!'));
d = base(); d.leads = [{ id: 'o1', tenant_id: 't3', stageId: 'f3-1', status: 'Em Aberto', phone: '63999993333', updated_at: ha(9) }]; confere('Follow-Up de outra empresa nao conta', M.selecionar(d, AGORA).pedidos.length === 0);
d = base(); d.settings = [{ tenant_id: 't1', value: { ativo: false } }]; confere('empresa desligada', M.selecionar(d, AGORA).pedidos.length === 0);

// mensagens recebidas
const comPedido = (estado, extra) => { const x = base(); const det = { codigo: '4821', lead_id: 'l1', cliente: 'Maria Souza', cliente_phone: '5563999990001', empresa: 'Loja Teste', vendedor_nome: 'Luiz', vendedor_phone: '5563981112222', texto: 'Oi, Maria! Sugestao' };
  x.log = [{ tenant_id: 't1', action: 'repescagem_pendente', created_at: ha(1), details: det }]; if (estado) x.log.push({ tenant_id: 't1', action: 'repescagem_' + estado, created_at: ha(0.5), details: Object.assign({}, det, extra) }); return x; };
const vend = (t) => ({ phone: '556381112222', chatId: 'v@c.us', text: t }), cli = (t) => ({ phone: '556399990001', chatId: 'c@c.us', text: t });
let s = M.decidir(vend('Enviar 4821'), comPedido(), AGORA);
confere('vendedor aprova: envia ao cliente', s.tratado && s.envios.length === 1 && s.envios[0].principal && s.envios[0].para === '5563999990001' && s.envios[0].texto === 'Oi, Maria! Sugestao' && s.envios[0].ok.registro.action === 'repescagem_enviada');
s = M.decidir(vend('TROCAR 4821: Oi Maria, chegou o fio. Quer reservar?'), comPedido(), AGORA); confere('trocar texto', s.envios[0].texto === 'Oi Maria, chegou o fio. Quer reservar?');
s = M.decidir(vend('não 4821'), comPedido(), AGORA); confere('recusa nao envia ao cliente', s.tratado && s.envios.every((e) => !e.principal && e.para !== '5563999990001') && s.registros[0].action === 'repescagem_cancelada');
s = M.decidir(vend('enviar 4821 mas muda o preco'), comPedido(), AGORA); confere('enviar com ressalva nao envia', s.envios.every((e) => !e.principal));
s = M.decidir(vend('enviar 9999'), comPedido(), AGORA); confere('codigo inexistente', s.tratado && s.envios.every((e) => !e.principal));
s = M.decidir({ phone: '5563970000000', text: 'enviar 4821' }, comPedido(), AGORA); confere('estranho nao aprova', !s.tratado && !s.envios.length);
s = M.decidir(vend('enviar 4821'), comPedido('enviada'), AGORA); confere('nao envia duas vezes', s.envios.every((e) => !e.principal));
d = comPedido(); d.log[0].created_at = ha(4); s = M.decidir(vend('enviar 4821'), d, AGORA); confere('pedido vencido', s.envios.every((e) => !e.principal) && s.registros[0].details.motivo === 'prazo');
d = comPedido(); d.leads[0].stageId = 'f1-1'; s = M.decidir(vend('enviar 4821'), d, AGORA); confere('saiu da repescagem: nao envia', s.envios.every((e) => !e.principal));
d = comPedido(); d.contatos = [{ id: 'c1', tenant_id: 't1', phone: '5563999990001' }]; d.mensagens = [{ contact_id: 'c1', sender: 'contact', created_at: ha(0.2) }]; s = M.decidir(vend('enviar 4821'), d, AGORA); confere('cliente voltou: nao envia', s.envios.every((e) => !e.principal));
s = M.decidir(vend('quantos leads temos?'), comPedido(), AGORA); confere('pergunta normal do vendedor segue para a Aurora', !s.tratado);
s = M.decidir(cli('quero sim'), comPedido('enviada'), AGORA); confere('cliente chamado escreve: silencio', s.tratado && !s.envios.length && !s.registros.length);
s = M.decidir(cli(''), comPedido('enviada'), AGORA); confere('audio do cliente chamado: silencio', s.tratado && !s.envios.length);
d = comPedido('enviada'); d.log[1].created_at = ha(120); s = M.decidir(cli('oi'), d, AGORA); confere('continua em silencio meses depois', s.tratado && !s.envios.length);
s = M.decidir(cli('oi'), comPedido(), AGORA); confere('cliente antes do envio segue caminho normal', !s.tratado);
s = M.decidir(cli('oi'), comPedido('cancelada'), AGORA); confere('cliente nunca chamado segue caminho normal', !s.tratado);
s = M.decidir(cli('oi'), base(), AGORA); confere('sem pedidos nao faz nada', !s.tratado);
console.log(ok + '/' + total);
