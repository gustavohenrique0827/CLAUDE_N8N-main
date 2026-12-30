// Junta ao que ja esta no card. Numero digitado por uma pessoa nunca e trocado.
const alvo = $('Montar Usuarios do Lead').first().json;
const r = $input.first().json || {};
if (!r.id) return [];
let cf = r.customFields; if (typeof cf === 'string') { try { cf = JSON.parse(cf); } catch (e) { return []; } }
cf = cf && typeof cf === 'object' && !Array.isArray(cf) ? cf : {};
const atual = Number(cf.qtd_usuarios) || 0;
if (atual === alvo.qtd || (atual && cf.qtd_usuarios_origem !== 'assessor')) return [];
return [{ json: { lead_id: alvo.lead_id, tenant_id: alvo.tenant_id, customFields: { ...cf, qtd_usuarios: alvo.qtd, qtd_usuarios_origem: 'assessor' } } }];