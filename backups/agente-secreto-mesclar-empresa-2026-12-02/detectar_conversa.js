// O contato disse que e de uma empresa cliente? So avisa no card (nunca mescla pela conversa). So no CRM da SPY | IA.
const SPY = '27ef95ee-84dd-499e-9f25-cd9baecb5fe4';
const c = $('Consolidar Contato').first().json;
if (c.tenant_id !== SPY) return [];
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const GENERICO = /\b(sports|loja|eletrica|contabilidade|corretora de seguros|boliche|ltda)\b/g;
const empresas = $('Empresas Clientes').all().map(i => i.json)
  .filter(e => e.id && e.id !== SPY)
  .map(e => ({ id: e.id, nome: e.name, alias: nz(e.name).replace(GENERICO, ' ').replace(/\s+/g, ' ').trim() }))
  .filter(e => e.alias.length >= 5);
const falas = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m.sender === 'contact' && String(m.text || '').trim());
for (const e of empresas) {
  const a = e.alias.replace(/ /g, ' ?').replace('locserv', 'loc ?serv');
  const cargo = '(vendedor|vendedora|gerente|dono|dona|socio|socia|time|equipe|financeiro|atendente|supervisor|supervisora)';
  const re = new RegExp('\\b(sou|somos|aqui e|trabalho|falo|falando|faco parte|(sou|e) (o |a )?' + cargo + '|(aqui e|sou|me chamo|meu nome e) (o |a )?[a-z]+( [a-z]+)?) (aqui )?(da|do|na|no|pela|pelo) (empresa |loja |equipe d[ao] |time d[ao] )?' + a + '\\b');
  for (const m of falas) {
    const t = nz(m.text);
    const r = re.exec(t);
    if (r && !/\bnao $/.test(t.slice(0, r.index))) return [{ json: { empresa_id: e.id, empresa: e.nome, alias: e.alias, trecho: String(m.text).trim().slice(0, 160) } }];
  }
}
return [];
