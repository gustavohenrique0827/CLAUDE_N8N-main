// uso: node testes.js [arquivo_de_documentos.json]
const fs = require('fs'); const path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const proc = src => t => new Function('$json', src)({ text: t })[0].json.texto_documento;
const antes = proc(ler('processar_antes.js')), novo = proc(ler('processar_novo.js'));
const marcado = s => /^COMPROVANTE DE PAGAMENTO/.test(s);
const valor = s => (s.match(/^COMPROVANTE DE PAGAMENTO - valor (R\$ [\d.,]+\d|nao legivel)/) || [])[1];
let ok = 0, falha = 0;
const eq = (nome, a, b) => { if (a === b) ok++; else { falha++; console.log('FALHOU', nome, '->', a, 'esperado', b); } };
const casos = [
  ['link de pagamento', 'Compra aprovada\nR$399,90\n30 nov 2026\nVendido por LOJA EXEMPLO LTDA\nTotal R$399,90\nPagamento Meio Apple Pay Parcelamento 4x\nPagamento processado por https://exemplo', 'R$ 399,90'],
  ['bradesco', 'Fale Conosco Ouvidoria\nDescricao: R$ 425,00\nValor: Dados da Transferencia 85383-3 Instituicao Destino: Dados de quem recebeu\nConfirmacao de Operacao\nTransferir', 'R$ 425,00'],
  ['sicredi', 'Cooperativa/Conta 0911 Tipo da movimentacao Pagamento Pix\nComprovante pagamento Pix\nEmitido em 30/11/2026\nValor\nR$ 890,00\nConcluido Se a movimentacao estiver agendada, ela vai ser feita', 'R$ 890,00'],
  ['comprovante do pix', 'Comprovante do Pix 28/11/2026\nValor pago\nR$ 2.500,00\nDados do recebedor', 'R$ 2.500,00'],
  ['modelo antigo', 'Comprovante de Pagamento Pix\nValor: R$ 440,00', 'R$ 440,00'],
  ['orcamento', 'ORCAMENTO\nTotal R$ 500,00\nEnvie o comprovante do pix para confirmar', undefined],
  ['auxiliar', 'DOCUMENTO AUXILIAR DE VENDA NAO COMPROVA PAGAMENTO comprovante do pix R$ 55,00', undefined],
  ['contrato', 'CONTRATO de prestacao. O cliente envia o comprovante do pix. Valor R$ 900,00', undefined],
  ['agendado', 'Comprovante do Pix\nPix agendado para 01/12\nValor R$ 100,00', undefined],
  ['aprovada sem prova', 'Sua proposta foi aprovada. Credito pagamento aprovado R$ 10.000,00', undefined],
  ['sem valor', 'Compra aprovada Vendido por X', undefined],
  ['catalogo', 'Tabela de precos R$ 10,00 R$ 20,00 formas: pix', undefined],
  ['vazio', '', undefined],
];
for (const [n, t, v] of casos) eq(n, valor(novo(t)), v);
console.log('casos:', ok, 'ok,', falha, 'falhas');
if (process.argv[2]) {
  const bruto = fs.readFileSync(process.argv[2], 'utf8');
  let s = bruto; try { s = JSON.parse(bruto).result || bruto; } catch (e) {}
  const m = s.match(/\[\{"docs":[\s\S]*\}\]\s*(?=\n<\/untrusted)/);
  const docs = JSON.parse(m[0])[0].docs;
  const limpo = t => t.replace(/^\[Documento\] /, '').replace(/^COMPROVANTE DE PAGAMENTO - valor (R\$ [\d.,]+\d|nao legivel) \(documento PDF\)\. /, '');
  let igual = 0; const mud = [];
  for (const d of docs) {
    const t = limpo(d.t); const a = antes(t), b = novo(t);
    if (a === b) igual++; else mud.push(`${d.e} | ${d.s} | ${d.c} | ${valor(a) || '-'} => ${valor(b) || '-'} | ${t.replace(/\s+/g, ' ').slice(0, 90)}`);
    if (marcado(a) && a !== b) { falha++; console.log('REGRESSAO', d.id); }
  }
  console.log('reais:', docs.length, 'documentos,', igual, 'iguais,', mud.length, 'mudaram'); mud.forEach(x => console.log(x));
}
process.exit(falha ? 1 : 0);
