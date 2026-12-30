# Motor do chatbot: engine novo, contexto do SPY, gravacao dos dados, isolamento por empresa e modulo. Gera e (com --publicar) grava.
import json, sys, copy, uuid, importlib.util
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
WID = 'dB608makeQsbO8MP'
w = a.api('GET', f'/workflows/{WID}')
assert (w.get('settings') or {}).get('availableInMCP') is True, 'acesso por MCP desligado: parar'
assert w['versionId'].startswith('234b1d17') and not w['active'], 'mudou desde a leitura: ' + w['versionId']
nos = copy.deepcopy(w['nodes']); N = {n['name']: n for n in nos}; con = copy.deepcopy(w['connections'])
def troca(t, x, y):
    assert t.count(x) == 1, x[:70]; return t.replace(x, y)

# ── Executar Motor: engine novo + contexto + blocos ja gravados
c = N['Executar Motor']['parameters']['jsCode']
glue = c[c.index("const msg = $('Normalizar Mensagem').first().json;"):]
engine = open('chatbot-engine.n8n.js').read().strip()
glue = troca(glue, "const leadCreated = vars._lead === '1';\ndelete vars._lead;\nconst session = hasRow ? { status: row.status, current_node: row.current_node, vars, lead_created: leadCreated, last_input_at: row.last_input_at } : null;\nconst r = ChatbotEngine.runChatbot({ flow: bot.flow, settings: bot.settings, session, text: msg.text, phone: msg.phone, now: Date.now() });",
"""const leadCreated = vars._lead === '1';
// Passos "Salvar dados" ja executados nesta conversa (para nao gravar de novo a cada mensagem).
const gravados = String(vars._saved || '').split(',').filter(Boolean);
delete vars._lead;
delete vars._saved;
const session = hasRow ? { status: row.status, current_node: row.current_node, vars, lead_created: leadCreated, saved_nodes: gravados, last_input_at: row.last_input_at } : null;
// No comeco (ou recomeco) da conversa, pergunta ao SPY o que ele ja sabe do contato: nome do bot, formulario e checkout.
const ajustes = ChatbotEngine.mergeSettings(bot.settings);
const parado = hasRow && row.last_input_at ? Date.now() - Date.parse(row.last_input_at) : 0;
const comAtendente = hasRow && row.status === 'handoff' && parado <= ajustes.handoff_timeout_hours * 3600000;
const comeca = !hasRow || row.status !== 'active' || parado > ajustes.session_timeout_minutes * 60000 || ajustes.restart_keywords.includes(ChatbotEngine.normalizeText(msg.text));
let seed = null;
if (comeca && !comAtendente) {
  try {
    const resposta = await this.helpers.httpRequest({ method: 'POST', url: 'https://www.spycrm.com.br/api/chatbot/context', headers: { 'X-Webhook-Secret': msg.secret }, body: { session: msg.session, phone: msg.phone }, json: true, timeout: 10000 });
    seed = (resposta && resposta.vars) || null;
  } catch (e) { seed = null; } // sem contexto o bot so pergunta tudo: a conversa nao trava
}
if (comeca) seed = Object.assign({ bot_nome: bot.name }, seed || {});
const r = ChatbotEngine.runChatbot({ flow: bot.flow, settings: bot.settings, session, text: msg.text, phone: msg.phone, now: Date.now(), seed });""")
glue = troca(glue, "if (s.lead_created) outVars._lead = '1';", "if (s.lead_created) outVars._lead = '1';\nif (s.saved_nodes && s.saved_nodes.length) outVars._saved = s.saved_nodes.join(',');")
glue = troca(glue, "const effects = r.actions.filter((a) => a.kind === 'create_lead' || a.kind === 'handoff');", "const effects = r.actions.filter((a) => a.kind === 'create_lead' || a.kind === 'handoff' || a.kind === 'save_data');")
N['Executar Motor']['parameters']['jsCode'] = engine + '\n\n' + glue
c = N['Montar Efeitos']['parameters']['jsCode']
N['Montar Efeitos']['parameters']['jsCode'] = troca(c, "vars: e.vars || {} }) }));", "vars: e.vars || {}, target: e.target || null, map: e.map || [], provision: e.provision === true }) }));")
c = N['Montar Lead']['parameters']['jsCode']
c = troca(c, "const ctx = $('Montar Efeitos').first().json;", "const ctx = $('IF - E Lead?').first().json;")
N['Montar Lead']['parameters']['jsCode'] = troca(c, "const known = ['nome', 'email', 'telefone'];", "const known = ['nome', 'email', 'telefone', 'bot_nome', 'motivo_contato', 'proximo_acesso'];")

# ── Isolamento: o chatbot tem de ser da MESMA empresa da conexao, com o nome de sessao que so ele gera
N['Buscar Chatbot']['parameters']['filters']['conditions'].append({'keyName': 'tenant_id', 'condition': 'eq', 'keyValue': "={{ $('Buscar Instancia WAHA').first().json.tenant_id }}"})
N['IF - Chatbot Ativo?']['parameters']['conditions']['conditions'].append({'id': 'a2', 'leftValue': "={{ $json.whatsapp_session === 'chatbot-' + String($json.id || '').replace(/-/g, '').slice(0, 12) }}", 'rightValue': '', 'operator': {'type': 'boolean', 'operation': 'true', 'singleValue': True}})

def novo(nome, tipo, versao, pos, params, **extra):
    n = {'id': str(uuid.uuid5(uuid.NAMESPACE_URL, WID + '/' + nome)), 'name': nome, 'type': tipo, 'typeVersion': versao, 'position': pos, 'parameters': params}
    n.update(extra); nos.append(n); N[nome] = n
def se(nome, pos, esquerda):
    novo(nome, 'n8n-nodes-base.if', 2.3, pos, {'conditions': {'options': {'version': 2, 'leftValue': '', 'caseSensitive': True, 'typeValidation': 'loose'},
        'conditions': [{'id': 'c1', 'leftValue': esquerda, 'rightValue': '', 'operator': {'type': 'boolean', 'operation': 'true', 'singleValue': True}}], 'combinator': 'and'}, 'options': {}})
# Modulo contratado: desligou o modulo, o bot para de responder
empresa = copy.deepcopy(N['Buscar Instancia WAHA']['parameters']); empresa['tableId'] = 'tenants'
empresa['filters'] = {'conditions': [{'keyName': 'id', 'condition': 'eq', 'keyValue': "={{ $('Buscar Instancia WAHA').first().json.tenant_id }}"}]}
# abre espaco no desenho
for n in nos:
    if n['position'][0] >= 1320 and n['type'] != 'n8n-nodes-base.stickyNote': n['position'] = [n['position'][0] + 440, n['position'][1]]
novo('Buscar Empresa', 'n8n-nodes-base.supabase', 1, [1320, -80], empresa, alwaysOutputData=True, credentials=copy.deepcopy(N['Buscar Instancia WAHA']['credentials']))
se('IF - Modulo Chatbot?', [1540, -80], '={{ !!($json.modules && $json.modules.chatbot === true) }}')
con['IF - Chatbot Ativo?']['main'][0] = [{'node': 'Buscar Empresa', 'type': 'main', 'index': 0}]
con['Buscar Empresa'] = {'main': [[{'node': 'IF - Modulo Chatbot?', 'type': 'main', 'index': 0}]]}
con['IF - Modulo Chatbot?'] = {'main': [[{'node': 'Buscar Sessao da Conversa', 'type': 'main', 'index': 0}], []]}

# ── Gravar dados no SPY
lx, ly = N['IF - E Lead?']['position']
for n in nos:
    if n['position'][0] >= lx and n['type'] != 'n8n-nodes-base.stickyNote' and n['name'] not in ('Montar Envios', 'Enviar pelo WAHA'): n['position'] = [n['position'][0] + 220, n['position'][1]]
se('IF - E Salvar Dados?', [lx, ly], "={{ $json.kind === 'save_data' }}")
novo('Salvar Dados no SPY', 'n8n-nodes-base.httpRequest', 4.4, [lx + 220, ly - 260],
    {'method': 'POST', 'url': 'https://www.spycrm.com.br/api/chatbot/save-data', 'sendHeaders': True,
     'headerParameters': {'parameters': [{'name': 'X-Webhook-Secret', 'value': "={{ $('Normalizar Mensagem').first().json.secret }}"}]},
     'sendBody': True, 'specifyBody': 'json',
     'jsonBody': '={{ JSON.stringify({ session: $json.waha_session, target: $json.target, map: $json.map, vars: $json.vars, phone: $json.phone, provision: $json.provision }) }}',
     'options': {'timeout': 60000}}, onError='continueRegularOutput', retryOnFail=True, maxTries=3, waitBetweenTries=3000)
con['Montar Efeitos']['main'][0] = [{'node': 'IF - E Salvar Dados?', 'type': 'main', 'index': 0}]
con['IF - E Salvar Dados?'] = {'main': [[{'node': 'Salvar Dados no SPY', 'type': 'main', 'index': 0}], [{'node': 'IF - E Lead?', 'type': 'main', 'index': 0}]]}

nota = N['Nota - Visao Geral']['parameters']
nota['content'] = nota['content'].replace('**Envio:**', '**Empresas:** o chatbot precisa ser da mesma empresa da conexao, com a sessao `chatbot-<id>` e o modulo contratado.\n\n**SPY:** no comeco da conversa chama `/api/chatbot/context`; o passo "Salvar dados" chama `/api/chatbot/save-data` (mesmo segredo da sessao).\n\n**Envio:**')
saida = {'name': w['name'], 'nodes': nos, 'connections': con, 'settings': {k: v for k, v in w['settings'].items() if k in ACEITAS}}
json.dump(saida, open('motor_novo.json', 'w'), ensure_ascii=False)
if '--publicar' not in sys.argv: print('montado:', len(w['nodes']), '->', len(nos), 'nos (nada gravado)'); raise SystemExit
json.dump(w, open('motor_antes.json', 'w'), ensure_ascii=False)
a.api('PUT', f'/workflows/{WID}', saida)
d = a.api('GET', f'/workflows/{WID}')
A = {n['name']: n for n in nos}; D = {n['name']: n for n in d['nodes']}
ok = set(A) == set(D) and all(A[k]['parameters'] == D[k]['parameters'] for k in A) and d['connections'] == con and d['settings'].get('availableInMCP') is True and not d['active']
print('rascunho gravado', w['versionId'][:8], '->', d['versionId'][:8], 'ativo:', d['active'], 'OK' if ok else 'CONFERIR')
