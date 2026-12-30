// === USUARIOS: quantas pessoas o cliente disse que vao usar o sistema. So frases claras; na duvida, nada. ===
const PALAVRAS = { um:1, uma:1, dois:2, duas:2, tres:3, quatro:4, cinco:5, seis:6, sete:7, oito:8, nove:9, dez:10, onze:11, doze:12, treze:13, quatorze:14, catorze:14, quinze:15, vinte:20, trinta:30 };
const N = '([0-9]{1,3}|' + Object.keys(PALAVRAS).join('|') + ')';
const USO = '(?:usuarios?|vendedor(?:es|as|a)?|atendentes?|consultor(?:es|as|a)?|acessos?|licencas?)';
const limpa = t => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/^\[audio\]\s*/, '').replace(/\s+/g, ' ').trim();
const valor = x => { const n = PALAVRAS[x] ?? Number(x); return n >= 1 && n <= 200 ? n : 0; };
const perguntouQuantos = t => /\bquant[oa]s?\b[^?.!]{0,60}\b(usuarios?|vendedor\w*|atendentes?|pessoas|consultor\w*|acessos?|vao usar|iriam usar|usariam)\b/.test(t);

function numeroDaFala(texto, respondendo) {
  const t = limpa(texto);
  if (!t || t.length > 600 || /^\[/.test(t)) return 0;
  if (/r\$ ?[0-9]|por usuario|cada usuario/.test(t) && !new RegExp('\\b' + N + ' ' + USO).test(t)) return 0;
  let m = t.match(new RegExp('\\beu (?:e )?mais ' + N + '(?: ' + USO + '| pessoas)?\\b'));
  if (m && (respondendo || new RegExp(USO + '|vao usar|vai usar|somos|equipe|time').test(t))) return valor(m[1]) ? valor(m[1]) + 1 : 0;
  if (/\b(sou so eu|so eu (mesm[oa] )?(vou usar|que (atendo|vendo|uso))|trabalho sozinh[oa]|somente eu (vou usar|que (atendo|vendo)))\b/.test(t)) return 1;
  if (respondendo && /^(e )?(so|somente|apenas) eu( mesm[oa])?\b/.test(t)) return 1;
  // "mais 2 usuarios" e acrescimo, nao o total.
  const semAcrescimo = t.replace(new RegExp('\\bmais ' + N + ' (?:' + USO + '|pessoas)', 'g'), ' ');
  m = semAcrescimo.match(new RegExp('\\b(?:de )?' + N + ' (?:a|ou|ate) ' + N + ' (?:' + USO + '|pessoas)\\b'));
  if (m && (respondendo || !/pessoas$/.test(m[0]))) return Math.max(valor(m[1]), valor(m[2]));
  // "um vendedor"/"uma pessoa" costuma ser artigo: so vale com numero ou respondendo.
  const art = x => (x === 'um' || x === 'uma') && !respondendo;
  m = semAcrescimo.match(new RegExp('\\b' + N + ' (?:' + USO + ')\\b'));
  if (m && !art(m[1]) && !/\b(contratar|contratando|demiti|perdi|saiu|vaga)\b/.test(t)) return valor(m[1]);
  m = semAcrescimo.match(new RegExp('\\b(?:somos|seremos|seriam|seria para|seria pra|para|pra|vao usar|vai ser para|vai ser pra) (?:uns |umas |em )?' + N + ' pessoas\\b'));
  if (m && !art(m[1]) && (respondendo || /\b(usar|usando|usuario|sistema|plano|vend|atend|equipe|time)\w*/.test(t))) return valor(m[1]);
  if (respondendo && t.length <= 60) {
    m = t.match(new RegExp('^(?:(?:sao|somos|seriam|seria|uns|umas|hoje|aqui|no momento|por enquanto|acho que)[ ,]+)*' + N + '(?![0-9:/.,]*[0-9])(?! ?(?:mil|reais|%|x\\b|h\\b|hora|dia|mes|ano|semana|min|leads?|clientes?|lojas?))\\b'));
    if (m) return valor(m[1]);
  }
  return 0;
}

// Vale a fala mais nova do CLIENTE com numero claro. Resposta = veio logo depois da pergunta.
function usuariosDaConversa(mensagens) {
  const lista = (mensagens || []).filter(m => m && m.text).slice().sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  let pergunta = false, achado = 0;
  for (const m of lista) {
    if (m.sender !== 'contact') { pergunta = perguntouQuantos(limpa(m.text)); continue; }
    const n = numeroDaFala(m.text, pergunta);
    if (n) { achado = n; pergunta = false; }
  }
  return achado;
}

// So na empresa SPY (e ela que vende por usuario).
const lead = $input.first().json || {};
const c = $('Consolidar Contato').first().json;
if (!lead.id || c.tenant_id !== '27ef95ee-84dd-499e-9f25-cd9baecb5fe4') return [];
let msgs = []; try { msgs = $('Buscar Mensagens Recentes').all().map(i => i.json); } catch (e) { return []; }
const qtd = usuariosDaConversa(msgs);
return qtd ? [{ json: { lead_id: lead.id, tenant_id: c.tenant_id, qtd } }] : [];