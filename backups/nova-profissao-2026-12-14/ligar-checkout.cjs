// Liga a inscricao de A Nova Profissao ao checkout da HeroSpark (pagina em rascunho).
const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const url = 'https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/marketing_landing_pages';
const H = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };
(async () => {
  const [p] = await (await fetch(url + '?url=eq.negocioforadacurva.spycrm.com.br/nova-profissao-inscricao&deleted_at=is.null&select=id,status,conteudo', { headers: H })).json();
  const html = p.conteudo.html.replace(/\s*<p id="prev" hidden[^>]*>[\s\S]*?<\/p>/, '').replace(/if \(ck === '#'\) \{ document\.getElementById\('prev'\)\.hidden = false; return; \}/, "if (ck === '#') return;");
  if (html === p.conteudo.html) throw new Error('aviso de pre-visualizacao nao encontrado');
  const r = await fetch(url + '?id=eq.' + p.id, { method: 'PATCH', headers: H, body: JSON.stringify({ conteudo: { ...p.conteudo, html, irAposEnvio: 'https://pay.herospark.com/a-nova-profissao-estrategista-comercial-553833' }, updated_at: new Date().toISOString() }) });
  const [n] = await r.json();
  console.log(r.status, n.status, n.conteudo.irAposEnvio, n.conteudo.html.includes('Pré-visualização'));
})().catch(e => { console.error(e.message); process.exit(1); });
