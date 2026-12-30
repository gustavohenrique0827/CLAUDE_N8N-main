const d = $('Detectar Empresa na Conversa').first().json;
const card = $input.first().json || {};
if (!card.id) return [];
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
// card que ja e da empresa nao precisa de aviso
if (nz(card.company) && nz(card.company).includes(d.alias.replace(/ /g, ''))) return [];
const agora = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date()).replace(',', '');
return [{ json: { id: 'parece-empresa-' + card.id + '-' + d.empresa_id, tenant_id: '27ef95ee-84dd-499e-9f25-cd9baecb5fe4', lead_id: card.id, type: 'Outro', title: 'Atenção: parece ser da ' + d.empresa, description: 'O contato disse: "' + d.trecho + '". Confira e, se for da ' + d.empresa + ', use "Mesclar cards" no card dessa empresa.', date: agora, seller: 'Agente Secreto' } }];
