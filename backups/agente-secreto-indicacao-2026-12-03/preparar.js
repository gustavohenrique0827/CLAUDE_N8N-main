// Cadastra como parceiro + indicacao (comissao zero, Pendente) o que acabou de ser marcado e ainda nao tem cadastro.
const marcados = $('Marcar Indicacao').all().map(i => i.json);
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const ler = n => $(n).all().map(i => i.json).filter(x => x && x.tenant_id);
const jaTem = new Set(ler('Todas Indicacoes').map(i => String(i.lead_id)));
const parceiros = ler('Todos Parceiros');
const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
const afiliados = [], indicacoes = [];
const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
for (const m of marcados) {
  if (!m.lead_id || !m.tenant_id || jaTem.has(String(m.lead_id))) continue;
  const nome = String(m.customFields.indicacao.nome).trim();
  const mesmo = p => p.tenant_id === m.tenant_id && nz(p.name) === nz(nome);
  let p = parceiros.find(mesmo) || afiliados.find(mesmo);
  if (p && p.arquivado_em) continue; // parceiro arquivado por alguem: nao recria
  if (!p) {
    const base = nz(nome).split(' ')[0].replace(/[^a-z0-9]/g, '').slice(0, 20) || 'parceiro';
    p = { id: uuid(), tenant_id: m.tenant_id, name: nome, code: base + '-' + uuid().slice(0, 5), commission_type: 'fixo', commission_rate: 0, status: 'Ativo', vendedor_nome: m.seller || null };
    afiliados.push(p);
  }
  jaTem.add(String(m.lead_id));
  indicacoes.push({ id: uuid(), tenant_id: m.tenant_id, affiliate_id: p.id, affiliate_code: p.code, referrer_type: 'afiliado', referrer_name: p.name, referred_name: m.name || 'Lead WhatsApp', referred_contact: m.phone || null, commission_value: 0, status: 'Pendente', date_indicated: hoje, vendedor_nome: m.seller || null, lead_id: m.lead_id, notes: 'Cadastrado automaticamente pelo Assessor Secreto a partir da conversa. Comissão a definir.' });
}
return indicacoes.length ? [{ json: { afiliados, indicacoes } }] : [];
