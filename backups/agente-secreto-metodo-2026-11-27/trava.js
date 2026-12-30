// TRAVA (Agente Secreto): confere o estado lido AGORA do banco; analise antiga reprocessada nao desfaz Ganho nem joga lead em perda.
const _doAgente = String(trigger.iaSummary || '').startsWith('[Agente Secreto]') || (!!trigger.scoreIA && /^(nenhuma|interesse|quer_reuniao|quer_proposta|quer_comprar|pediu_humano|sem_interesse)$/.test(String(trigger.intencao || '')));
let _stage = trigger.stageId || found.stageId;
if (_doAgente && trigger.stageId && trigger.stageId !== found.stageId) {
  let funis = []; try { funis = $('Buscar Funis (trava)').all().map(i => i.json); } catch (e) {}
  const nome = sid => { const s = String(sid || ''); const f = funis.find(x => x && x.id && s.startsWith(x.id + '-')); return f ? String((f.etapas || [])[Number(s.slice(f.id.length + 1))] || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() : ''; };
  const jaGanho = /^fechado$/i.test(String(found.status || '')) || /\bganh[oa]\b|fechad[oa]|convertid[oa]/.test(nome(found.stageId));
  if (jaGanho || /(desqualific|perdid|descart|nao\s*qualific)/.test(nome(trigger.stageId))) _stage = found.stageId;
}
