// Funil com o método S.P.Y. ligado: quem move o lead é a função spy_agente do banco (no fim do fluxo).
// Aqui só se impede a gravação direta da etapa e do status. Funil sem o método passa sem nenhuma mudança.
const j = JSON.parse(JSON.stringify($input.first().json));
const out = j.output || j;
let funis = []; try { funis = $('Buscar Funil Workshop').all().map(i => i.json); } catch (e) {}
const doMetodo = sid => { const s = String(sid || ''); return funis.find(f => f && f.id && f.metodo_ativo === true && s.startsWith(f.id + '-') && /^\d+$/.test(s.slice(String(f.id).length + 1))) || null; };
let banco = {}; try { banco = $('Buscar Lead (banco)').first().json || {}; } catch (e) {}
let novo = true; try { novo = !$('Buscar Lead Existente').first().json.id; } catch (e) {}
const funil = doMetodo(banco.stageId) || (novo ? doMetodo(j.stageId_aprovado || (j.funil_id_escolhido ? j.funil_id_escolhido + '-0' : '')) : null);
if (funil) {
  const lista = Array.isArray(funil.etapas_config) ? funil.etapas_config : [];
  const tipoDe = sid => doMetodo(sid) === funil ? (lista[Number(String(sid).slice(String(funil.id).length + 1))] || {}).tipo : undefined;
  if (novo) {
    const i = lista.findIndex(e => e && e.tipo === 'novo_lead');
    j.stageId_aprovado = i >= 0 ? `${funil.id}-${i}` : '';
  } else if (!(tipoDe(banco.stageId) && tipoDe(j.stageId_aprovado) === tipoDe(banco.stageId))) {
    j.stageId_aprovado = ''; // só entre colunas com o mesmo significado (ex.: Proposta → Negociação) o fluxo grava direto
  }
  j.metodo_funil = funil.id;
  j.etapa_mudou = !novo && !!j.stageId_aprovado && j.stageId_aprovado !== banco.stageId;
  out.status_conversa = '';
}
return [{ json: j }];
