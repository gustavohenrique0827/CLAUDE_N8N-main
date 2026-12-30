// Liga a Aurora Core ao chat do SPY (porta interna), sem tocar no caminho do WhatsApp.
const w = $('Ler').first().json;
const NL = String.fromCharCode(10);
const erro = (m) => { throw new Error(m); };
const N = Object.fromEntries(w.nodes.map((n) => [n.name, n]));
if (N['Gatilho - Chat do SPY']) erro('ja aplicado');
if (!N['Resolver Contexto Aurora'] || !N['IF - Perfil Completo?']) erro('nos esperados nao encontrados');
const trocar = (s, marca, novo) => { if (s.split(marca).length !== 2) erro('marca nao encontrada uma unica vez: ' + marca); return s.split(marca).join(novo); };

w.nodes.push({ id: 'a7d1c0b2-5b1e-4c55-9c3e-5f1a2b3c4d51', name: 'Gatilho - Chat do SPY', type: 'n8n-nodes-base.webhook', typeVersion: 2.1, position: [2240, 2320], webhookId: 'a7d1c0b2-5b1e-4c55-9c3e-5f1a2b3c4d52',
  parameters: { httpMethod: 'POST', path: 'aurora-spy-interno', authentication: 'headerAuth', responseMode: 'lastNode', options: {} },
  credentials: { httpHeaderAuth: { id: 'm7rRAgV7hGddv5n0', name: 'Aurora WhatsApp Vendedores Webhook Auth' } } });
const codigo = [
  'const b = $input.first().json.body || {};',
  'const c = b.aurora_context || {};',
  "if (!b.chatInput || !b.sessionId || !c.tenant_id || c.canal !== 'chat_spy' || typeof c.is_platform_admin !== 'boolean') throw new Error('Pedido do chat do SPY incompleto');",
  'return [{ json: { chatInput: b.chatInput, sessionId: b.sessionId, acesso_total: b.acesso_total === true, aurora_context: c } }];'
].join(NL);
w.nodes.push({ id: 'a7d1c0b2-5b1e-4c55-9c3e-5f1a2b3c4d53', name: 'Entrada Chat SPY', type: 'n8n-nodes-base.code', typeVersion: 2, position: [2464, 2320], parameters: { jsCode: codigo } });
w.connections['Gatilho - Chat do SPY'] = { main: [[{ node: 'Entrada Chat SPY', type: 'main', index: 0 }]] };
w.connections['Entrada Chat SPY'] = { main: [[{ node: 'Resolver Contexto Aurora', type: 'main', index: 0 }]] };

const cond = N['IF - Perfil Completo?'].parameters.conditions.conditions[0];
const antes = "={{ !$('Gatilho - WhatsApp Vendedores').isExecuted || ($('Decidir Acesso').isExecuted && $('Decidir Acesso').first().json.acesso_total === true) }}";
if (cond.leftValue !== antes) erro('condicao de perfil mudou');
cond.leftValue = "={{ $('Gatilho - Chat do SPY').isExecuted ? $('Entrada Chat SPY').first().json.acesso_total === true : (!$('Gatilho - WhatsApp Vendedores').isExecuted || ($('Decidir Acesso').isExecuted && $('Decidir Acesso').first().json.acesso_total === true)) }}";

const a = N['Aurora'].parameters.options;
const quem = "{{ $json.aurora_context && $json.aurora_context.canal === 'chat_spy' ? '# QUEM ESTA FALANDO AGORA (vale acima do resto deste documento): ' + $json.aurora_context.colaborador_nome + ', pelo chat dentro do SPY. Trate essa pessoa sempre pelo primeiro nome dela, sem Senhor/Senhora e sem nome completo (ignore a regra de estilo que pede isso). Onde este documento fala em Gustavo como a pessoa da conversa, entenda essa pessoa, e nunca a chame de Gustavo se o nome dela for outro. A agenda do Google, o Spotify e o WhatsApp pessoal sao do Gustavo: so use se quem estiver falando for o Gustavo.' : '' }}";
a.systemMessage = trocar(a.systemMessage, '# NOME DO SISTEMA', quem + NL + NL + '# NOME DO SISTEMA');
const e = N['Aurora Equipe'].parameters.options;
e.systemMessage = trocar(e.systemMessage, '# UNICA FONTE DE DADOS', "# QUEM ESTA FALANDO" + NL + "{{ ($json.aurora_context && $json.aurora_context.colaborador_nome) || 'um colaborador' }}. Trate pelo primeiro nome." + NL + NL + '# UNICA FONTE DE DADOS');

return [{ json: { name: w.name, nodes: w.nodes, connections: w.connections, settings: w.settings, versaoAntes: w.versionId || null } }];
