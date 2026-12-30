const base = 'https://snwkzvgompfgqoqbpihe.supabase.co/storage/v1';
const det = $('Detectar Comprovantes').all().map(i => i.json);
const sig = $input.all().map(i => i.json);
if (!det.length) return [];
const cf = JSON.parse(JSON.stringify(det[0].cf_atual || {}));
const lista = Array.isArray(cf.comprovantes) ? cf.comprovantes.slice() : [];
const nc = Array.isArray(cf.produtos_nao_cadastrados) ? cf.produtos_nao_cadastrados.slice() : [];
const pg = Array.isArray(cf.pagamentos) ? cf.pagamentos.slice() : [];
let mudou = false; let valorFinal;
det.forEach((d, i) => {
  if (d.valor_final !== undefined && valorFinal === undefined) valorFinal = d.valor_final;
  if (d.kind === 'ajuste') { mudou = true; return; }
  if (d.kind === 'meta') {
    (d.nao_cadastrados || []).forEach(n => { nc.push(n); mudou = true; });
    (d.pagamentos || []).forEach(p => { pg.push(p); mudou = true; });
    return;
  }
  const s = sig[i] && sig[i].signedURL; // sem arquivo guardado, o comprovante e registrado sem link
  lista.push({ ...(s ? { url: base + s, path: d.path, bucket: 'finance' } : {}), quando: d.quando, valor: d.valor, data: d.data, pagador: d.pagador, destinatario: d.destinatario, mensagem_id: d.mensagem_id, criado_em: d.criado_em || new Date().toISOString(), origem: 'agente_secreto', somado_ao_valor: !!d.somado, estornado: !!d.estornado });
  mudou = true;
});
if (!mudou) return [];
if (lista.length) cf.comprovantes = lista;
if (nc.length) cf.produtos_nao_cadastrados = nc;
if (pg.length) cf.pagamentos = pg;
const res = { lead_id: det[0].lead_id, customFields: cf };
if (valorFinal !== undefined) res.value = valorFinal;
if (det.some(d => d.status_final === 'Fechado')) res.status = 'Fechado';
return [{ json: res }];