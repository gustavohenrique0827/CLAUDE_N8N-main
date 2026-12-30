# Troca so o motor (inicio do codigo de "Executar Motor") no rascunho atual.
import json, importlib.util
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
WID = 'dB608makeQsbO8MP'
w = a.api('GET', f'/workflows/{WID}')
assert w['settings'].get('availableInMCP') is True and not w['active'] and w['versionId'].startswith('fb2258cb'), w['versionId']
N = {n['name']: n for n in w['nodes']}
c = N['Executar Motor']['parameters']['jsCode']; marca = "const msg = $('Normalizar Mensagem').first().json;"
novo = open('chatbot-engine.n8n.js').read().strip() + '\n\n' + c[c.index(marca):]
N['Executar Motor']['parameters']['jsCode'] = novo
a.api('PUT', f'/workflows/{WID}', {'name': w['name'], 'nodes': w['nodes'], 'connections': w['connections'], 'settings': {k: v for k, v in w['settings'].items() if k in ACEITAS}})
d = a.api('GET', f'/workflows/{WID}')
D = {n['name']: n for n in d['nodes']}
print('rascunho', w['versionId'][:8], '->', d['versionId'][:8], 'ativo:', d['active'], 'OK' if D['Executar Motor']['parameters']['jsCode'] == novo and d['connections'] == w['connections'] else 'CONFERIR')
m = json.load(open('motor_novo.json'))
for n in m['nodes']:
    if n['name'] == 'Executar Motor': n['parameters']['jsCode'] = novo
json.dump(m, open('motor_novo.json', 'w'), ensure_ascii=False)
