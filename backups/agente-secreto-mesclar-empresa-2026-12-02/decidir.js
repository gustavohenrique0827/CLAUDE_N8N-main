// Pessoa nova que e usuario de uma empresa cliente entra no card ganho dessa empresa (so no CRM da SPY | IA).
const SPY = '27ef95ee-84dd-499e-9f25-cd9baecb5fe4';
const base = $('Montar Lead').first().json;
const p = $('Preparar Dados').first().json;
const nao = [{ json: { ...base, vinculo: null } }];
if (!base.lead || p.tenant_id !== SPY) return nao;
const lista = n => { try { return $(n).all().map(i => i.json); } catch (e) { return []; } };
const chave = v => { let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('55') && d.length >= 12) d = d.slice(2); return d.length >= 10 ? d.slice(0, 2) + d.slice(-8) : ''; };
const nome = v => String(v || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const eu = chave(p.phone);
const usuarios = lista('Buscar Usuarios').filter(u => u.tenant_id && chave(u.phone));
if (!eu || usuarios.some(u => u.tenant_id === SPY && chave(u.phone) === eu)) return nao;
const meus = usuarios.filter(u => u.tenant_id !== SPY && chave(u.phone) === eu);
const empresas = [...new Set(meus.map(u => u.tenant_id))];
if (empresas.length !== 1) return nao;
const empresa = lista('Buscar Empresas').find(t => t.id === empresas[0]);
const ganhos = lista('Buscar Cards Ganhos').filter(c => c.id);
const pessoas = lista('Buscar Pessoas dos Cards').filter(c => c.lead_id);
const fones = new Set(usuarios.filter(u => u.tenant_id === empresas[0]).map(u => chave(u.phone)));
let cards = ganhos.filter(c => fones.has(chave(c.phone)) || pessoas.some(x => x.lead_id === c.id && fones.has(chave(x.telefone))));
if (!cards.length && empresa) {
  const e = nome(empresa.name);
  cards = ganhos.filter(c => { const n = nome(c.company); return n.length >= 6 && (e.startsWith(n) || n.startsWith(e)); });
}
if (cards.length !== 1) return nao;
const pessoa = p.nome !== 'Lead WhatsApp' ? p.nome : (meus[0].nome || p.nome);
return [{ json: { ...base, vinculo: { lead_id: cards[0].id, tenant_id: SPY, nome: pessoa, telefone: p.phone, papel: 'Usuário ' + (empresa ? empresa.name : 'do cliente') }, card: cards[0].company } }];
