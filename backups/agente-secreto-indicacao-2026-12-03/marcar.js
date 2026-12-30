const pedidos = $('Montar Candidatos').all().map(i => i.json);
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const feitos = new Map();
$input.all().forEach((it, i) => {
  const lead = (Array.isArray(it.json.body) ? it.json.body : [])[0];
  const p = pedidos[i];
  if (!lead || !p) return;
  const campos = lead.customFields && typeof lead.customFields === 'object' && !Array.isArray(lead.customFields) ? lead.customFields : {};
  const atual = campos.indicacao;
  // cadastro no SPY vale mais que conversa; conversa nunca troca marcacao que ja existe
  if (atual && (!p.cadastrada || (atual.cadastrada && nz(atual.nome) === nz(p.nome)))) return;
  const ja = feitos.get(lead.id);
  if (ja && (ja.cadastrada || !p.cadastrada)) return;
  feitos.set(lead.id, { lead_id: lead.id, tenant_id: p.tenant_id, name: lead.name, phone: lead.phone, seller: lead.seller, cadastrada: p.cadastrada, customFields: { ...campos, indicacao: { nome: p.nome, cadastrada: p.cadastrada } } });
});
return [...feitos.values()].map(json => ({ json }));
