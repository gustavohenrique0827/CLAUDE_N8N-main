// Contato que nunca falou de negócio (pessoal, equipe, engano) sai do Novo Lead para Desqualificado. Na dúvida, não mexe.
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
let ia = {}; try { ia = $('IA - Extrair Dados Lead').first().json || {}; } catch (e) { return []; }
const log = (ia._correcoes || []).join(' | ');
// Só robô falando (banco, operadora, propaganda, atendente virtual): não precisa dos outros critérios.
let robo = false; try { robo = $('Buscar Mensagens Recentes').first().json.so_robo === true; } catch (e) {}
const out = ia.output || ia;
if (!robo) {
  if (!/conversa nao comercial: ignorada/.test(log) || /automacao de terceiros/.test(log)) return [];
  if (!(out.conversa_comercial === false || /^(false|nao|n)$/.test(nz(out.conversa_comercial)))) return [];
  if (!['', 'nenhuma'].includes(nz(out.intencao))) return [];
}
let lead = {}; try { lead = $('Buscar Lead (banco)').first().json || {}; } catch (e) {}
let cf = lead.customFields; if (typeof cf === 'string') { try { cf = JSON.parse(cf); } catch (e) { cf = null; } }
// Só card criado pelo cadastro rápido e parado como nasceu: sem análise de negócio, valor, produto ou mexida de alguém.
if (!lead.id || !cf || cf.cadastro_rapido !== true) return [];
if (String(lead.iaSummary || '').trim() || Number(lead.value) > 0 || (Array.isArray(lead.productIds) && lead.productIds.filter(Boolean).length)) return [];
if (String(lead.status || '') !== 'Novo' || String(lead.stageId || '') !== String(cf.cadastro_rapido_etapa || '') || String(lead.name || '') !== String(cf.cadastro_rapido_nome || '')) return [];
let espiao = false; try { espiao = $('Checar Tag Espiao').all().some(i => i.json && i.json.tag_id); } catch (e) {}
if (espiao) return [];
let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); } catch (e) {}
if (!robo) {
if (!msgs.length || msgs.length >= 300) return [];
const textos = msgs.map(m => nz(m.text));
// Áudio ou arquivo que não deu para ler: não dá para saber do que se falou.
if (textos.some(t => /^\[(audio|imagem|documento|video)[^\]]*(recebid|indisponivel)|transcricao indisponivel|nao foi possivel (analisar|transcrever)/.test(t))) return [];
const NEGOCIO = /r\$|\breais\b|\bprec[oi]|\bvalor|\bquanto|\bcust|orcament|propost|prosposta|\bcompr|\bvend[aeio]|\bpag[aoue]|\bpix\b|boleto|cartao|parcel|desconto|promoc|produto|servico|modelo|tamanho|\bcor(es)?\b|estoque|disponi|entreg|\bfrete|pedido|encomend|reserv|agend|horario|reuniao|visita|consulta|\bcurso|evento|ingresso|inscri|workshop|imersao|palestra|mentoria|treinamento|contrato|nota fiscal|\bnf\b|interess|informac|\bloja|atendiment|\bsite\b|instagram|anuncio|redes sociais|garantia|\btroca|seguro|contabil|imposto|\bcnpj|\bempresa|\bcliente|\brua\b|\bavenida\b|\bsetor\b|\bquadra\b|\bcep\b|endereco|localizacao|\btem\b[^.!]{0,60}\?|\bvoces?\b[^.!?]{0,30}\b(tem|fazem|vendem|trabalham)\b/;
if (textos.some(t => NEGOCIO.test(t))) return [];
// Precisa haver conversa de verdade: o contato disse pelo menos 3 vezes algo além de cumprimento, e alguém respondeu.
const SAUDACAO = new Set('oi oie ola opa eai e ai bom boa dia tarde noite tudo bem como vai voce vc ta esta ok okay sim nao blz beleza obrigado obrigada valeu vlw de nada certo entao isso ne ei hey'.split(' '));
const comConteudo = msgs.filter(m => m.sender === 'contact' && nz(m.text).replace(/^\[[a-z ]+\]/, '').split(/[^a-z0-9]+/).filter(w => w && !SAUDACAO.has(w) && !/^(k+|(ha)+h?|(rs)+)$/.test(w)).length >= 2);
if (comConteudo.length < 3 || !msgs.some(m => m.sender !== 'contact')) return [];
}
let funis = []; try { funis = $('Buscar Funil Workshop').all().map(i => i.json); } catch (e) {}
const sid = String(lead.stageId || '');
const f = funis.find(x => x && x.id && sid.startsWith(x.id + '-'));
const etapas = f && Array.isArray(f.etapas) ? f.etapas : [];
const i = etapas.findIndex(e => /desqualific|nao\s*qualific/.test(nz(e)));
if (i < 0) return [];
const destino = `${f.id}-${i}`;
if (destino === sid) return [];
return [{ json: { lead_id: lead.id, tenant_id: lead.tenant_id, funil_id: f.id, etapa_antes: sid, etapa_depois: destino,
  iaSummary: '[Agente Secreto] ' + (robo ? 'Só mensagem automática (robô ou propaganda)' : 'Contato sem assunto de negócio na conversa') + ': movido para ' + etapas[i] + '. Volta se perguntar preço ou quiser comprar.' } }];
