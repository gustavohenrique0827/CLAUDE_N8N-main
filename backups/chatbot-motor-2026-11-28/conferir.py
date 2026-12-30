import importlib.util, time
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
WID = 'dB608makeQsbO8MP'
w = a.api('GET', f'/workflows/{WID}')
print('ativo:', w['active'], '| versao no ar:', str(w.get('activeVersionId'))[:8], '| rascunho:', w['versionId'][:8], '| MCP:', w['settings'].get('availableInMCP'))
for _ in range(10):
    d = [e for e in a.api('GET', f'/executions?workflowId={WID}&limit=5')['data'] if e.get('mode') != 'manual']
    if d: break
    time.sleep(3)
for e in d[:2]:
    x = a.api('GET', f'/executions/{e["id"]}?includeData=true'); r = (x.get('data') or {}).get('resultData') or {}
    print(e['id'], e['status'], e['startedAt'][11:19], 'parou em:', r.get('lastNodeExecuted'), '| enviou algo:', 'Enviar pelo WAHA' in (r.get('runData') or {}), '| gravou algo:', any(k in (r.get('runData') or {}) for k in ('Salvar Sessao', 'Salvar Dados no SPY', 'Criar Lead')))
