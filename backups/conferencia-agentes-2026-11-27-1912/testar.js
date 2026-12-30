const fs = require('fs');
const code = fs.readFileSync('validar_pluppex.js', 'utf8');
const funil = ['Novo Lead', 'Orçamento', 'Repescagem', 'Ganho', 'Perdido', 'Desqualificado'];
const agora = m => ({ ...m, created_at: new Date(Date.now() - 60000).toISOString() });
const c = text => agora({ sender: 'contact', text }), v = text => agora({ sender: 'human', text });
const COMP = '[Imagem] COMPROVANTE DE PAGAMENTO - valor R$ 200,00';
function rodar({ atual = 'Orçamento', ia = null, msgs = [], comercial = true, espiao = false }) {
  const idx = funil.indexOf(atual);
  const base = { etapas_funil: funil, funil_id_escolhido: 'f', idx_atual: idx, etapa_atual_nome: atual || '', output: { conversa_comercial: comercial, intencao: 'interesse' } };
  const nos = { 'Montar Contexto Classificador Etapa': [base], 'Checar Tag Espiao': espiao ? [{ tag_id: 1 }] : [], 'Buscar Mensagens Recentes': msgs, 'Derivar Nome Vendedor': [{ vendedor_nome_sessao: 'Rafael Souza' }], 'Buscar Colaborador da Sessao': [{ nome: 'Rafael Souza' }], 'Contexto da Empresa': [{ empresa_nome: 'Loja Teste' }] };
  const $ = n => ({ first: () => ({ json: (nos[n] || [{}])[0] }), all: () => (nos[n] || []).map(json => ({ json })) });
  const r = new Function('$', '$input', code)($, { first: () => ({ json: { output: ia ? { nova_etapa: ia, mudou: true } : { mudou: false } } }) })[0].json;
  return r.stageId_aprovado ? funil[Number(r.stageId_aprovado.slice(2))] : '(sem mudança)';
}
const casos = [
  ['texto "paguei" do cliente, IA diz Ganho', { ia: 'Ganho', msgs: [c('paguei')] }, '(sem mudança)'],
  ['vendedor "recebi o pix", IA diz Ganho', { ia: 'Ganho', msgs: [v('recebi o pix'), c('ok')] }, '(sem mudança)'],
  ['comprovante em imagem do cliente', { msgs: [c(COMP)] }, 'Ganho'],
  ['comprovante enviado por nós', { ia: 'Ganho', msgs: [v(COMP), c('ok')] }, '(sem mudança)'],
  ['comprovante em conversa pessoal', { ia: 'Ganho', comercial: false, msgs: [c(COMP)] }, '(sem mudança)'],
  ['pix agendado não é prova', { ia: 'Ganho', msgs: [c('[Imagem] Pix agendado R$ 200,00 comprovante de pagamento')] }, '(sem mudança)'],
  ['pagador é o próprio vendedor', { ia: 'Ganho', msgs: [c(COMP + ' (pagador: Rafael Souza)')] }, '(sem mudança)'],
  ['IA sugere Perdido', { ia: 'Perdido', msgs: [c('nao quero')] }, '(sem mudança)'],
  ['IA sugere Desqualificado', { ia: 'Desqualificado', msgs: [c('era engano')] }, '(sem mudança)'],
  ['lead em Ganho, IA sugere Perdido', { atual: 'Ganho', ia: 'Perdido', msgs: [c('quero cancelar')] }, '(sem mudança)'],
  ['preço enviado a lead em Novo Lead', { atual: 'Novo Lead', msgs: [v('fica R$ 150'), c('quanto é?')] }, 'Orçamento'],
  ['preço enviado a lead sem etapa', { atual: null, msgs: [v('fica R$ 150'), c('quanto é?')] }, 'Orçamento'],
  ['etiqueta Espião com comprovante', { espiao: true, msgs: [c(COMP)] }, '(sem mudança)'],
];
let ok = 0;
for (const [nome, e, esperado] of casos) { const r = rodar(e); if (r === esperado) ok++; console.log(r === esperado ? 'ok ' : 'FALHOU', '|', nome, '->', r); }
console.log(ok + '/' + casos.length);
