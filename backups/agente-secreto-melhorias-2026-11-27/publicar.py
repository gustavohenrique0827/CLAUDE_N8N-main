# Publica as duas alteracoes de codigo pela API do n8n (PUT em fluxo ativo publica na hora).
# Pluppex primeiro; confere antes e depois; guarda o JSON anterior; para no primeiro problema.
import json, re, sys, os, urllib.request, urllib.error, importlib.util
def mod(n, p):
    s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
patch = mod('patch', 'patch.py')
env = {}
for l in open('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env'):
    m = re.match(r'(N8N_API_URL|N8N_API_KEY)=(.*)', l.strip())
    if m: env[m[1]] = m[2].strip().strip('"\'')
base = env['N8N_API_URL'].rstrip('/'); base += '' if base.endswith('/api/v1') else '/api/v1'
def api(metodo, p, corpo=None):
    r = urllib.request.Request(base + p, method=metodo, data=json.dumps(corpo).encode() if corpo else None,
        headers={'X-N8N-API-KEY': env['N8N_API_KEY'], 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=90))
    except urllib.error.HTTPError as e: raise SystemExit(f'{metodo} {p}: HTTP {e.code} {e.read()[:300]}')
src = open('buscar.py').read(); WF = eval(src[src.index('WF = ') + 5:src.index('\nNOS')])
ESPERADO = dict(Pluppex='98c9e1b1', Luminar='5d10497d', CasaSP='2acf0b20', NFdC='49ac0b77', Geplan='266d5a9e', Girassol='5876a1e9', Anaom='56dcd333', TNP='a652850d')
ALVOS = {'Validar Transicao Etapa': patch.validar, 'Aplicar Regras Lead': patch.regras}
# Chaves de settings aceitas pela API publica
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
os.makedirs('antes', exist_ok=True)
ensaio = '--publicar' not in sys.argv
SO = [a for a in sys.argv[1:] if not a.startswith('--')]
for nome, wid in WF.items():
    if SO and nome not in SO: continue
    w = api('GET', f'/workflows/{wid}')
    assert w['active'], nome + ' inativo'
    assert w['versionId'] == w.get('activeVersionId'), nome + ' tem rascunho pendente'
    assert w['versionId'].startswith(ESPERADO[nome]), nome + ' mudou de versao: ' + w['versionId']
    st = w.get('settings') or {}
    fora = sorted(set(st) - ACEITAS)
    print(nome, 'MCP', st.get('availableInMCP'), '| settings', sorted(st), '| nao aceitas', fora)
    if ensaio: continue
    assert st.get('availableInMCP') is not False, nome + ': acesso por MCP desligado'
    json.dump(w, open(f'antes/{nome}.json', 'w'), ensure_ascii=False)
    nos = json.loads(json.dumps(w['nodes']))
    mudou = 0
    for n in nos:
        if n['name'] in ALVOS:
            n['parameters']['jsCode'] = ALVOS[n['name']](n['parameters']['jsCode']); mudou += 1
    assert mudou == 2
    api('PUT', f'/workflows/{wid}', {'name': w['name'], 'nodes': nos, 'connections': w['connections'], 'settings': {k: v for k, v in st.items() if k in ACEITAS}})
    d = api('GET', f'/workflows/{wid}')
    a = {n['name']: n for n in w['nodes']}; b = {n['name']: n for n in d['nodes']}
    difs = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k))
    ok = (difs == sorted(ALVOS) and d['connections'] == w['connections'] and d.get('settings') == w.get('settings') and d['active']
          and d['versionId'] == d.get('activeVersionId') and all(b[k]['parameters']['jsCode'] == [n for n in nos if n['name'] == k][0]['parameters']['jsCode'] for k in ALVOS))
    print('  ', nome, w['versionId'][:8], '->', d['versionId'][:8], 'publicada', str(d.get('activeVersionId'))[:8], 'nos alterados', difs, 'OK' if ok else 'CONFERIR')
    if not ok: raise SystemExit('parei em ' + nome + ' | settings antes x depois: ' + str(w.get('settings')) + ' x ' + str(d.get('settings')))
