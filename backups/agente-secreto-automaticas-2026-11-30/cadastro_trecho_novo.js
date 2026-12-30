if (String(t.direcao) !== 'cliente' || !t.tenant_id) return [];
// Mensagem de robo (banco, operadora, propaganda, atendente virtual) nao cria card.
const _tr = String(t.texto || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[*_~\u200e\u200f\u200b]/g, '').replace(/\s+/g, ' ').trim();
const _ROBO = [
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
const _GENTE = /\b(nao (tenho|temos) interesse|sem interesse|no momento nao (?!estamos|estou)|(quero|queria|gostaria de) (comprar|fechar|contratar|participar|saber)|vou (querer|comprar|participar|fechar)|quanto (custa|fica|ta|esta)|qual (e )?(o )?(valor|preco))\b/;
if (!_GENTE.test(_tr) && _ROBO.some(r => r.test(_tr))) return [];
