// Separa mensagem automatica do contato (robo, propaganda, saudacao/ausencia): ela nao conta como fala do cliente.
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[*_~\u200e\u200f\u200b]/g, '').replace(/\s+/g, ' ').trim();
const ROBO = [
  /\b(sou|aqui e) (a |o )?([a-z]+[ ,]+){0,2}?(a |o |sua |seu )?(assistente|atendente) (virtual|digital)\b/,
  /\b(esta|essa) (e )?(uma )?mensagem (e )?automatica\b|^mensagem automatica\b/,
  /\bnao responda (a )?(esta|essa) mensagem\b/,
  /\b(esse|este) e o nosso canal oficial\b|\bno canal oficial voce encontra\b/,
  /\bdigite (o |seu |a )?(cpf|cnpj)\b|\bdigite o numero do que\b|\bdigite [0-9] (para|se)\b/,
  /\bprotocolo de atendimento\b[^a-z0-9]{0,8}\d{6}/,
  /\bconforme (os )?nossos registros\b/,
  /\bidentificamos (que voce|um debito)\b|\bvimos que voce (ainda )?nao (concluiu|finalizou|completou)\b/,
  /\bsua inscricao n[oa] .{0,80}\bconfirmada\b/,
];
const AUTO = [
  /\bagradece(mos)? (o |a |pelo |pela )?(seu |sua )?(contato|mensagem)\b/,
  /\bnao (estamos|estou) (disponivel|disponiveis) no momento\b/,
  /\bobrigad[oa] por (entrar em contato|sua mensagem)\b/,
  /\bem (instantes|breve)\b.{0,40}\b(atender|atenderemos|atendimento|responderemos)\b/,
  /\b(responderemos|retornaremos|entraremos em contato) (assim que|o mais|em breve)/,
  /^[^a-z0-9]*((ola|oi)[^a-z]{0,6})?(seja )?(muito )?bem[- ]?vind[oa].{20}/,
];
// Se junto vier recusa ou pergunta de compra, e gente falando: conta como fala normal.
const GENTE = /\b(nao (tenho|temos) interesse|sem interesse|no momento nao (?!estamos|estou)|(quero|queria|gostaria de) (comprar|fechar|contratar|participar|saber)|vou (querer|comprar|participar|fechar)|quanto (custa|fica|ta|esta)|qual (e )?(o )?(valor|preco))\b/;
const tipo = texto => {
  const t = nz(texto);
  if (!t || t.startsWith('[') || GENTE.test(t)) return '';
  if (ROBO.some(r => r.test(t))) return 'robo';
  return AUTO.some(r => r.test(t)) ? 'auto' : '';
};
const entrada = $input.all().map((it, i) => ({ m: it.json || {}, i }));
const contato = entrada.filter(x => x.m.sender === 'contact' && String(x.m.text || '').trim()).map(x => tipo(x.m.text));
const soAuto = contato.length > 0 && contato.every(Boolean);
const marcas = { so_auto: soAuto, so_robo: soAuto && contato.includes('robo'), tem_loja: entrada.some(x => x.m.sender && x.m.sender !== 'contact' && String(x.m.text || '').trim()), automaticas: contato.filter(Boolean).length };
let boas = entrada.filter(x => !(x.m.sender === 'contact' && tipo(x.m.text)));
if (!boas.length) boas = [{ m: { sender: 'sistema', text: '' }, i: 0 }];
return boas.map(x => ({ json: Object.assign({}, x.m, marcas), pairedItem: { item: x.i } }));
