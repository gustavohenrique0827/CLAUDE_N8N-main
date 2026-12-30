// Só para lead de funil com o método ligado: pede à IA o que o CLIENTE sinalizou e a nota. Nos demais o ramo para aqui.
let prep = {}; try { prep = $('Metodo - Preparar').first().json; } catch (e) {}
if (!prep.metodo_funil) return [];
let espiao = false; try { espiao = $('Validar Transicao Etapa').first().json.espiao_lock === true; } catch (e) {}
const lead = $('Buscar Lead Apos Escrita').first().json || {};
if (espiao || !lead.id) return [];
const msgs = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text && m.created_at)
  .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
if (!msgs.length) return [];
const hora = d => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
const conversa = msgs.slice(0, 20).reverse().map(m => `[${hora(m.created_at)}] ${m.sender === 'contact' ? 'Cliente' : 'Loja'}: ${String(m.text).slice(0, 300)}`).join('\n');
const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const SYS = [
  'Voce le uma conversa de WhatsApp entre uma loja e um cliente e registra o que aconteceu, para o CRM. Voce nao responde a ninguem.',
  'sinal: considere SO as ultimas falas do Cliente.',
  '- vai_pesquisar: o cliente disse que vai pensar, pesquisar ou comparar antes de decidir.',
  '- achou_caro: o cliente disse que NAO vai fechar agora por causa do preco ou da condicao. Pedir desconto ou parcelamento e negociacao: vale "nenhum".',
  '- pediu_para_depois: o cliente pediu para a loja retornar em outro momento.',
  '- sem_estoque: o cliente quer o produto e a loja disse que esta em falta.',
  '- recusou: o cliente disse com clareza que nao quer comprar. Silencio, duvida ou reclamacao NAO sao recusa.',
  '- nenhum: qualquer outro caso. Na duvida, nenhum.',
  'evidencia: copie exatamente o trecho da fala do Cliente que prova o sinal (vazio se nenhum).',
  'motivo_recusa: so quando recusou: preco, concorrente, desistiu ou fora_area.',
  'data_retorno: AAAA-MM-DD, so se o cliente deu data ou prazo.',
  'valor_esperado e concorrente: so se o cliente citou.',
  'nota: de 2 a 4 frases em portugues com o que o cliente precisa, o que foi oferecido, objecoes e o que ficou combinado. Nao invente.',
  'Responda somente com o JSON pedido.'
].join('\n');
const schema = { type: 'object', properties: {
  sinal: { type: 'string', enum: ['nenhum', 'vai_pesquisar', 'achou_caro', 'pediu_para_depois', 'sem_estoque', 'recusou'] },
  evidencia: { type: 'string' }, motivo_recusa: { type: 'string', enum: ['', 'preco', 'concorrente', 'desistiu', 'fora_area'] },
  data_retorno: { type: 'string' }, valor_esperado: { type: 'number' }, concorrente: { type: 'string' }, nota: { type: 'string' }
}, required: ['sinal', 'evidencia', 'nota'] };
const classif = $('Preparar Chamada Classif').first().json;
let tenant = ''; try { tenant = $('Consolidar Contato').first().json.tenant_id; } catch (e) {}
return [{ json: { lead_id: lead.id, tenant_id: tenant, ollama_url: classif.ollama_url,
  ollama_body: { model: classif.ollama_body.model, think: false, messages: [{ role: 'system', content: SYS }, { role: 'user', content: `Hoje: ${hoje}\n\nConversa:\n${conversa}` }], stream: false, format: schema, keep_alive: '24h', options: { temperature: 0, num_thread: classif.ollama_body.options.num_thread, num_predict: 400, num_ctx: 4096 } },
} }];
