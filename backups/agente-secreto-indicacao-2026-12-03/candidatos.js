// Junta as indicacoes cadastradas no SPY e as citadas em conversa. Nunca cria indicacao nem comissao.
const lista = n => { try { return $(n).all().map(i => i.json).filter(x => x && x.tenant_id); } catch (e) { return []; } };
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const parceiros = lista('Buscar Parceiros');
const contatos = new Map(lista('Buscar Contatos').map(c => [c.id, c]));
const saida = new Map();
const fim = t => String(t || '').replace(/\D/g, '').slice(-8);
const busca = d => '*' + d.slice(0, 4) + '*' + d.slice(4) + '*';
for (const i of lista('Buscar Indicacoes')) {
  const d = fim(String(i.referred_contact || '').split('·')[0]);
  if (!i.referrer_name || (!i.lead_id && d.length < 8)) continue;
  saida.set(i.tenant_id + '|' + (i.lead_id || d), { tenant_id: i.tenant_id, filtro: i.lead_id ? 'id=eq.' + i.lead_id : 'phone_busca=ilike.' + busca(d), nome: i.referrer_name.trim(), cadastrada: true });
}
const NOME = "(\\p{L}{3,}(?: \\p{Lu}\\p{L}+)?)";
const PADROES = [
  new RegExp('[Ii]ndica[çc][ãa]o (?:aqui )?(?:d[oa]|de) (?:[Ss]eu |[Dd]ona |[Dd]r\\.? |[Dd]ra\\.? )?' + NOME, 'u'),
  new RegExp('[Ii]ndicad[oa] (?:por|pelo|pela) (?:[Ss]eu |[Dd]ona )?' + NOME, 'u'),
  new RegExp(NOME + ' (?:que )?(?:me |te |nos )?indicou', 'u'),
  new RegExp(NOME + ' (?:que )?(?:me )?passou (?:o )?(?:seu|teu|esse|o) (?:contato|n[uú]mero)', 'u'),
  new RegExp('[Qq]uem (?:me )?passou (?:o )?(?:seu|teu|esse) (?:contato|n[uú]mero) foi (?:[oa] )?' + NOME, 'u'),
];
const equipe = lista('Buscar Equipe');
const NAO = new Set('uso produto produtos voces voce uma um uns ele ela eles quem alguem amigo amiga cliente clientes medico medica dentista pessoa pessoal gente empresa loja vendedor vendedora nao sim que ninguem outro outra mesmo aqui isso esse essa meu minha seu sua nos sistema google instagram facebook whatsapp internet deus gostaria quero oque como'.split(' '));
for (const m of lista('Buscar Mensagens')) {
  const c = contatos.get(m.contact_id);
  const d = c ? fim(c.phone) : '';
  if (d.length < 8 || /\?\s*$/.test(String(m.text))) continue;
  const doParceiro = parceiros.filter(p => p.tenant_id === m.tenant_id);
  for (const [n, re] of PADROES.entries()) {
    const r = re.exec(String(m.text));
    if (!r) continue;
    const nome = r[1].trim();
    const primeiro = nz(nome.split(' ')[0]);
    if (NAO.has(primeiro)) continue;
    // aceita apelido ("Fred" = Frederico) quando so um parceiro combina
    const iguais = doParceiro.filter(x => nz(x.name).split(' ')[0] === primeiro);
    const parecidos = iguais.length ? iguais : doParceiro.filter(x => primeiro.length >= 4 && nz(x.name).startsWith(primeiro));
    const p = parecidos.length === 1 ? parecidos[0] : null;
    if (!p && nome[0] !== nome[0].toUpperCase()) continue;
    // colega de equipe passando o contato nao e indicacao
    if (!p && n >= 3 && equipe.some(x => x.tenant_id === m.tenant_id && nz(x.nome).split(' ')[0] === primeiro)) continue;
    const chave = m.tenant_id + '|' + d;
    if (!saida.has(chave)) saida.set(chave, { tenant_id: m.tenant_id, filtro: 'phone_busca=ilike.' + busca(d), nome: p ? p.name : nome[0].toUpperCase() + nome.slice(1), cadastrada: !!p });
    break;
  }
}
return [...saida.values()].map(json => ({ json }));
