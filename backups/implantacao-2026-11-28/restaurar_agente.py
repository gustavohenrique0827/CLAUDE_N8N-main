# Agente de Implementacao: volta ao que era antes do pedido (0de1600f) e troca so a pergunta do funil pelo estilo de venda.
import json, sys, copy, importlib.util
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
WID = 'VFS5s1Seitg4USSv'
antes = json.load(open('antes_agente_implementacao.json'))
assert antes['versionId'].startswith('0de1600f')
w = a.api('GET', f'/workflows/{WID}')
assert w['active'] and w['versionId'] == w.get('activeVersionId') and w['versionId'].startswith('a81116e3'), 'versao no ar diferente: ' + w['versionId']
st = w.get('settings') or {}; assert st.get('availableInMCP') is not False
nos = copy.deepcopy(antes['nodes']); N = {n['name']: n for n in nos}
def troca(t, x, y): assert t.count(x) == 1, x[:60]; return t.replace(x, y)
c = N['Montar Proxima Pergunta']['parameters']['jsCode']
ini = c.index("  { id: 'etapas_funil',"); fim = c.index('\n', ini)
c = c[:ini] + "  { id: 'estilo_venda', label: 'qual e o estilo de venda de voces: vendas consultivas (venda mais longa, com reuniao e proposta) ou vendas rapidas (pedido, orcamento e retorno)' }," + c[fim:]
N['Montar Proxima Pergunta']['parameters']['jsCode'] = c
p = N['IA - Extrair Dados Implementacao']['parameters']; e = json.loads(p['inputSchema'])
assert 'estilo_venda' not in e['properties']
novas = {}
for k, v in e['properties'].items():
    if k == 'etapas_funil':
        novas['estilo_venda'] = {'type': 'string', 'description': 'Estilo de venda. Use exatamente "Vendas consultivas" ou "Vendas rápidas". Deixe vazio se nao mencionado.'}
    novas[k] = v
assert 'estilo_venda' in novas
e['properties'] = novas; p['inputSchema'] = json.dumps(e, ensure_ascii=False)
if '--publicar' not in sys.argv: print('ensaio ok'); raise SystemExit
json.dump(w, open('antes_restaurar.json', 'w'), ensure_ascii=False)
a.api('PUT', f'/workflows/{WID}', {'name': w['name'], 'nodes': nos, 'connections': antes['connections'], 'settings': {k: v for k, v in st.items() if k in ACEITAS}})
d = a.api('GET', f'/workflows/{WID}')
A = {n['name']: n for n in antes['nodes']}; D = {n['name']: n for n in d['nodes']}
difs = sorted(k for k in set(A) | set(D) if A.get(k) != D.get(k))
ok = difs == ['IA - Extrair Dados Implementacao', 'Montar Proxima Pergunta'] and d['connections'] == antes['connections'] and d.get('settings') == w.get('settings') and d['active'] and d['versionId'] == d.get('activeVersionId')
print(w['versionId'][:8], '->', d['versionId'][:8], '| diferencas para o original:', difs, 'OK' if ok else 'CONFERIR')
