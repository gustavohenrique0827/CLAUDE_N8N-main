// Junta o que é certo pelas mensagens (preço, cobrança, pagamento) com o sinal lido pela IA, que só vale com a fala do cliente.
const base = $('Metodo - Montar Leitura').first().json;
const r = $input.first().json || {};
let ia = {}; try { ia = JSON.parse((r.message && r.message.content) || '{}') || {}; } catch (e) {}
const nz = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
const msgs = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.created_at)
  .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 30);
const dias = m => (Date.now() - new Date(m.created_at).getTime()) / 86400000;
const doCliente = msgs.filter(m => m.sender === 'contact');
const daLoja = msgs.filter(m => m.sender !== 'contact');
const fatos = {};
if (doCliente[0]) fatos.cliente_em = doCliente[0].created_at;
if (daLoja[0]) fatos.vendedor_em = daLoja[0].created_at;
const numero = s => { let x = String(s); if (x.includes(',')) x = x.replace(/[.]/g, '').replace(',', '.'); else if (/^\d{1,3}([.]\d{3})+$/.test(x)) x = x.replace(/[.]/g, ''); const n = parseFloat(x); return n > 0 ? Math.round(n * 100) / 100 : undefined; };
const valorEm = t => { const m = t.match(/r\$\s*(\d{1,3}(?:[.]\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/); return m ? numero(m[1]) : undefined; };
const COMPROVANTE = /\[comprovante:|comprovante de pagamento/;
const COBRANCA = /chave pix|pix copia e cola|00020126\d|link (de|para) (o )?pagamento|segue o (boleto|link de pagamento)|boleto (segue|em anexo)|mpago\.la|pag\.ae|link\.mercadopago/;
const PRECO = /r\$\s*\d|\b\d+([.,]\d{1,2})?\s*reais\b|\ba partir de\s*(r\$\s*)?\d|\b\d{2,}(\.\d{3})*,(00|50|90|99)\b|^\[documento\].*(orcamento|proposta)/;

// Loja perguntando a chave Pix do contato não é cobrança.
const PEDE_CHAVE = /\b(qual|quais)\b[^.!?\n]{0,25}\b(chave|pix)\b|\bme (passa|passar|passe|manda|mandar|mande|envia|enviar|envie|informa|informar|informe)\b[^.!?\n]{0,15}\b(chave|pix)\b|\b(passa|passar|passe|manda|mandar|mande|envia|enviar|envie|informa|informar|informe)\b[^.!?\n]{0,10}\b(sua|tua|seu|teu) (chave|pix)\b|\bpreciso (da|do) (sua|tua|seu|teu) (chave|pix)\b/g;
// Imagem ou documento enviado por nós (ex.: recibo) não confirma pagamento do cliente.
const MIDIA = /^\[(imagem|documento|video|figurinha|comprovante)/;

const preco = daLoja.find(m => dias(m) <= 3 && !COMPROVANTE.test(nz(m.text)) && PRECO.test(nz(m.text)));
if (preco) fatos.preco = { em: preco.created_at };

const cob = daLoja.find(m => dias(m) <= 1 && !COMPROVANTE.test(nz(m.text)) && COBRANCA.test(nz(m.text).replace(PEDE_CHAVE, ' ')));
if (cob) { const t = nz(cob.text); fatos.cobranca = { em: cob.created_at, metodo: /boleto/.test(t) ? 'boleto' : /pix|00020126/.test(t) ? 'pix' : 'link', valor: valorEm(t) }; }

// Pagamento: comprovante do cliente (que não seja nosso) ou a loja confirmando que recebeu. Estorno anula.
const ler = (no, campo) => { try { return String($(no).first().json[campo] || ''); } catch (e) { return ''; } };
const nossos = [ler('Derivar Nome Vendedor', 'vendedor_nome_sessao'), ler('Buscar Colaborador da Sessao', 'nome'), ler('Contexto da Empresa', 'empresa_nome')].map(n => nz(n).split(' ').filter(Boolean)).filter(t => t.length);
const nosso = t => { const m = t.match(/pagador ([^;)\]]+)/); if (!m) return false; const p = m[1].split(' '); return nossos.some(n => p.includes(n[0]) && p.includes(n[n.length - 1])); };
const estorno = doCliente.some(m => /estorn|reembols|devolv\w* (o |meu )?(dinheiro|valor|pix)|cancel\w* (a |o |minha |meu )?(compra|inscricao|pedido)/.test(nz(m.text)));
const pago = msgs.find(m => {
  if (dias(m) > 3) return false;
  const t = nz(m.text);
  if (m.sender === 'contact') return /\[comprovante:|\]\s*comprovante de pagamento - valor/.test(t) && !nosso(t);
  if (MIDIA.test(t)) return false;
  return /\b(recebi (o |seu |teu )?(pagamento|pix|comprovante)|pagamento (recebido|confirmado|aprovado)|pix (recebido|confirmado|caiu)|caiu (o|seu|teu) pix)\b/.test(t) && !/\b(nao|quando|assim que|apos|depois|se|caso)\b/.test(t);
});
if (pago && !estorno) fatos.pago = { em: pago.created_at, valor: valorEm(nz(pago.text)), metodo: /pix/.test(nz(pago.text)) ? 'pix' : undefined };

const evid = nz(ia.evidencia).replace(/^["'\[]+|["'.!\]]+$/g, '');
const prova = evid.length >= 6 ? doCliente.find(m => dias(m) <= 3 && nz(m.text).includes(evid)) : null;
if (prova) {
  const extras = {};
  if (Number(ia.valor_esperado) > 0) extras.valor_esperado = Number(ia.valor_esperado);
  if (String(ia.concorrente || '').trim()) extras.concorrente = String(ia.concorrente).trim().slice(0, 120);
  const motivo = { vai_pesquisar: 'pesquisando', achou_caro: 'preco', pediu_para_depois: 'adiou', sem_estoque: 'sem_estoque' }[ia.sinal];
  if (motivo) fatos.repescagem = { em: prova.created_at, motivo, ...extras, ...(/^\d{4}-\d{2}-\d{2}$/.test(ia.data_retorno || '') ? { data_retorno: ia.data_retorno } : {}) };
  if (ia.sinal === 'recusou') fatos.recusa = { em: prova.created_at, motivo: ia.motivo_recusa || 'desistiu', ...extras };
}
let resumo = ''; try { resumo = String($('Buscar Lead Apos Escrita').first().json.iaSummary || ''); } catch (e) {}
const nota = String(ia.nota || '').trim() || resumo.replace(/^\[Agente Secreto\]\s*/, '').slice(0, 600);
if (nota) fatos.nota = nota;
// Recusa lida pela IA nunca move o lead: vira só uma sugestão para o vendedor confirmar.
let sugerir_perda = false;
if (fatos.recusa) {
  delete fatos.recusa;
  if (!fatos.pago) {
    sugerir_perda = ['novo_lead', 'atendimento', 'orcamento', 'aguardando_pagamento', 'repescagem'].includes(base.tipo_etapa);
    // Sem a fala do cliente, o banco não o reativa por ter respondido "não quero".
    if (['repescagem', 'perdido', 'desqualificado'].includes(base.tipo_etapa)) delete fatos.cliente_em;
  }
}
// Conversa que não é de negócio só registra quem falou por último.
if (base.comercial !== true) { for (const k of ['preco', 'cobranca', 'pago', 'repescagem', 'nota']) delete fatos[k]; sugerir_perda = false; }
return [{ json: { p_lead: base.lead_id, p_tenant: base.tenant_id, p_fatos: fatos, sugerir_perda } }];
