let s = 7; const r = (n) => { s = (s * 16807) % 2147483647; return s % n; };
export function fixture(agora = Date.now()) {
  const dia = (d) => new Date(agora - d * 86400000).toISOString();
  const T = 't1', etapas = ['Novo Lead','Qualificação','Proposta','Negociação','Ganho','Perdido'];
  const funis = [{ id: 'f1', tenant_id: T, nome: 'Comercial', tipo: 'comercial', ativo: true, etapas }];
  const nomes = ['LUIZ HENRIQUE','Maria Souza','Carlos Lima', ''];
  const origens = ['WhatsApp','Instagram','Indicação','Site'];
  const leads = Array.from({ length: 160 }, (_, i) => {
    const st = ['Novo','Novo','Novo','Fechado','Perdido','Em Aberto'][r(6)];
    const criado = r(70);
    return { id: 'l' + i, tenant_id: T, name: 'Cliente ' + i, clientName: 'Cliente ' + (i % 60), company: r(3) ? '' : 'Empresa ' + i, status: st,
      stageId: 'f1-' + r(6), value: r(3) ? 100 + r(9000) + r(100) / 100 : 0, seller: nomes[r(4)], source: origens[r(4)], phone: '63999' + (100000 + i),
      created_at: dia(criado), updated_at: dia(Math.min(criado, r(45))), closed_at: st === 'Fechado' ? dia(r(Math.max(criado,1))) : null,
      scoreIA: r(101), lost_reason: st === 'Perdido' ? ['preço','sem resposta','concorrente'][r(3)] : null, productIds: r(2) ? ['p' + r(6)] : [] };
  });
  const products = Array.from({ length: 8 }, (_, i) => ({ id: 'p' + i, tenant_id: T, name: 'Produto ' + i, price: 50 + i * 37, cost: 20 + i, active: i !== 7, currentStock: r(6), stockMin: r(5), stockMax: 10, margin: 20 + i }));
  const proposals = Array.from({ length: 24 }, (_, i) => ({ id: 'q' + i, tenant_id: T, lead_id: 'l' + r(160), titulo: 'Proposta ' + i, cliente: 'Cliente ' + r(60), valor: 200 + r(5000), status: ['Enviada','Aceita','Recusada'][r(3)], created_at: dia(r(40)), vendedor: nomes[r(3)] }));
  const proposalItems = proposals.flatMap((p, i) => [{ id: 'i' + i, proposal_id: p.id, product_id: 'p' + r(6), product_name: 'Produto ' + r(6), quantidade: 1 + r(3), preco_unitario: 30 + r(400) }]);
  const contracts = Array.from({ length: 14 }, (_, i) => ({ id: 'c' + i, tenant_id: T, title: 'Plano ' + (i % 3) + ' - Cliente ' + i, value: 500 + r(4000), mrr_value: 50 + r(900), status: ['Ativo','Ativo','Inadimplente','Cancelado'][r(4)], signed_date: dia(r(80)).slice(0, 10), cancelled_at: dia(r(25)), cancel_reason: ['preço','mudou de empresa'][r(2)] }));
  const atividades = Array.from({ length: 220 }, (_, i) => { const l = r(160); return { id: 'a' + i, tenant_id: T, lead_id: 'l' + l, type: ['whatsapp','nota','ligação','mensagem'][r(4)], title: r(2) ? 'Mensagem recebida' : 'Mensagem enviada', description: 'quanto custa?', created_at: dia(r(30)), date: dia(r(30)) }; });
  const clientes = Array.from({ length: 40 }, (_, i) => ({ id: 'k' + i, name: 'Cliente ' + (i + 30), industry: ['Varejo','Obra'][r(2)] }));
  return { leads, contracts, proposals, proposalItems, products, clientes, atividades, funis, colaboradores: [{ id: 'v1', nome: 'LUIZ HENRIQUE', cargo: 'Vendedor', cargos: ['Vendedor'], meta_mensal: 20000, status: 'Ativo', departamento: 'Vendas' }], cargos: [] };
}
