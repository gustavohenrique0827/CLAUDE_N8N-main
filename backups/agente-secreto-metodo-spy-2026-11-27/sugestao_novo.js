// Grava no resumo do lead a sugestão de perda para o vendedor confirmar. Não muda etapa nem status.
const f = $input.first().json || {};
if (f.sugerir_perda !== true) return [];
const base = $('Metodo - Montar Leitura').first().json;
const atual = String(base.resumo_atual || '');
if (atual.includes('Sugestao da IA (confirme)')) return [];
return [{ json: { lead_id: base.lead_id, tenant_id: base.tenant_id, iaSummary: (atual + '\nSugestao da IA (confirme): avaliar mover para ' + base.etapa_perda + '.').trim() } }];
