// As 6 paginas do evento com o texto do bonus igual ao da pasta a-nova-profissao-site (1o lote, ate 20/12).
const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const url = 'https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/marketing_landing_pages';
const H = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };
const trocas = [['Bônus para todos os participantes', 'Bônus do 1º lote'], ['Liberada para quem garantir a vaga.', 'Só para quem comprar até 20/12.'], ['Pagamento seguro · Garantia de 7 dias</div>', 'O bônus do 1º lote acaba em 20/12. Pagamento seguro · Garantia de 7 dias</div>']];
(async () => {
  const todas = await (await fetch(url + '?url=like.negocioforadacurva.spycrm.com.br/nova-profissao*&deleted_at=is.null&select=id,url,status,conteudo&order=url', { headers: H })).json();
  const seis = todas.filter(p => /\/nova-profissao(-v[1-5])?$/.test(p.url));
  if (seis.length !== 6) throw new Error('esperava 6, veio ' + seis.length);
  const novos = seis.map(p => { let html = p.conteudo.html; for (const [de, para] of trocas) { const n = html.split(de).length - 1; if (n !== 1) throw new Error(p.url + ': "' + de + '" aparece ' + n + 'x'); html = html.replace(de, para); } return { p, html }; });
  const copia = __dirname + '/seis-antes-do-bonus.json';
  if (!fs.existsSync(copia)) fs.writeFileSync(copia, JSON.stringify(seis));
  for (const { p, html } of novos) {
    const [n] = await (await fetch(url + '?id=eq.' + p.id, { method: 'PATCH', headers: H, body: JSON.stringify({ conteudo: { ...p.conteudo, html }, updated_at: new Date().toISOString() }) })).json();
    console.log(n.url.split('/').pop(), n.status, n.conteudo.html.includes('Bônus do 1º lote'));
  }
})().catch(e => { console.error(e.message); process.exit(1); });
