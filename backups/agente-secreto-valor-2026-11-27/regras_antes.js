const j = JSON.parse(JSON.stringify($json));
const out = j.output || j;
let st = ''; try { st = String($('Buscar Lead Existente').first().json.status || ''); } catch (e) {}
const ganho = j.ganho_pre === true || /^fechado$/i.test(st);
if (j.espiao_lock === true || ganho) {
  j.stageId_aprovado = ''; j.etapa_mudou = false;
  out.status_conversa = '';
}
if (ganho) out.orcamento_numerico = '';
// Valor automatico pelo produto: se ainda nao e Ganho e falou de produto sem citar valor, usa o preco do catalogo.
try {
  if (!ganho && j.espiao_lock !== true && String(out.orcamento_numerico || '').trim() === '') {
    const cat = {}; $('Buscar Produtos Tenant').all().forEach(i => { const p = i.json; if (p && p.id) cat[String(p.id)] = Number(p.price) || 0; });
    const soma = ids => Math.round([...new Set(ids.map(String))].reduce((a, id) => a + (cat[id] || 0), 0) * 100) / 100;
    const novos = String(j.productIds_csv || '').split(',').map(s => s.trim()).filter(Boolean);
    let L = {}; try { L = $('Buscar Lead Existente').first().json || {}; } catch (e) {}
    const cur = Number(L.value) || 0;
    const antes = soma(Array.isArray(L.productIds) ? L.productIds.filter(Boolean) : []);
    const novo = soma(novos);
    if (novo > 0 && (cur === 0 || Math.abs(cur - antes) < 0.01) && Math.abs(cur - novo) >= 0.01) out.orcamento_numerico = String(novo);
  }
} catch (e) {}
if (j.perda_sugerida && out.resumo_ia) out.resumo_ia += '\nSugestao da IA (confirme): avaliar mover para ' + j.perda_sugerida + '.';
return [{ json: j }];