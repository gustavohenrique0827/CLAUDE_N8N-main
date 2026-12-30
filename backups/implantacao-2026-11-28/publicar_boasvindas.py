# Agente de Implementacao: boas-vindas curtas, sem calendario (o cadastro ja foi feito na conversa).
import json, sys, copy, importlib.util
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
WID = 'VFS5s1Seitg4USSv'
w = a.api('GET', f'/workflows/{WID}')
assert w['active'] and w['versionId'] == w.get('activeVersionId'), 'inativo ou com rascunho'
assert w['versionId'].startswith('aaebbfac'), 'mudou de versao: ' + w['versionId']
st = w.get('settings') or {}; assert st.get('availableInMCP') is not False
nos = copy.deepcopy(w['nodes']); N = {n['name']: n for n in nos}
p = N['Montar Mensagem Boas Vindas Modal']['parameters']; c = p['jsCode']
ini = c.index('Vou te ajudar') if 'Vou te ajudar' in c else c.index('Nossa equipe ja recebe')
fim = c.index('Se faltar algum dado, pode mandar por aqui.') + len('Se faltar algum dado, pode mandar por aqui.')
p['jsCode'] = c[:ini] + 'Qualquer duvida, e so chamar por aqui.' + c[fim:]
json.dump(w, open('antes_boasvindas.json', 'w'), ensure_ascii=False)
a.api('PUT', f'/workflows/{WID}', {'name': w['name'], 'nodes': nos, 'connections': w['connections'], 'settings': {k: v for k, v in st.items() if k in ACEITAS}})
d = a.api('GET', f'/workflows/{WID}')
A = {n['name']: n for n in w['nodes']}; D = {n['name']: n for n in d['nodes']}
difs = [k for k in set(A) | set(D) if A.get(k) != D.get(k)]
print(w['versionId'][:8], '->', d['versionId'][:8], difs, 'OK' if difs == ['Montar Mensagem Boas Vindas Modal'] and d['active'] and d['connections'] == w['connections'] and d.get('settings') == w.get('settings') else 'CONFERIR')
print([l for l in D['Montar Mensagem Boas Vindas Modal']['parameters']['jsCode'].split('\n') if 'const texto' in l])
