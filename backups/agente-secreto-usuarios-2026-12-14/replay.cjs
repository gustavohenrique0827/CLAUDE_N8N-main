// Le (sem gravar) as mensagens reais da SPY e mostra o que a regra pegaria.
const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const { usuariosDaConversa } = new Function(fs.readFileSync(__dirname + '/detectar.js', 'utf8') + '; return { usuariosDaConversa };')();
const url = 'https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/', key = env.SUPABASE_SERVICE_ROLE_KEY;
(async () => {
  let todas = [];
  for (let i = 0; i < 60; i++) {
    const r = await fetch(`${url}${process.argv[2]}?tenant_id=eq.27ef95ee-84dd-499e-9f25-cd9baecb5fe4&select=*&order=created_at.desc&limit=1000&offset=${i * 1000}`, { headers: { apikey: key, Authorization: 'Bearer ' + key } });
    const p = await r.json(); if (!Array.isArray(p)) return console.log(r.status, p.message); todas = todas.concat(p); if (p.length < 1000) break;
  }
  const por = {};
  for (const m of todas) (por[m.contact_id || m.conversation_id || m.phone] ||= []).push(m);
  console.log('mensagens', todas.length, 'conversas', Object.keys(por).length);
  for (const msgs of Object.values(por)) { const n = usuariosDaConversa(msgs); if (!n) continue;
    const ord = msgs.sort((a, b) => a.created_at.localeCompare(b.created_at));
    const provas = ord.filter((m, i) => m.sender === 'contact' && usuariosDaConversa([...(i ? [ord[i - 1]] : []), m])).map(m => String(m.text).slice(0, 110));
    console.log(n, '<=', JSON.stringify(provas.slice(-2))); }
})();
