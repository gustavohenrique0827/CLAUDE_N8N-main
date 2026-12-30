# So leitura: acompanha os 8 agentes depois da publicacao ate 3 execucoes passarem pelo trecho novo, ou ate surgir falha (maximo ~45 min).
import importlib.util, time
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
DESDE = {n: '2026-11-28T17:35' for n in a.WF}; DESDE['Pluppex'] = '2026-11-28T17:04:50'; DESDE['Luminar'] = '2026-11-28T17:26:55'
vistos, tot = set(), dict(execucoes=0, validar=0, montar=0, motivos=0, gravou=0)
falhas, fim = [], time.time() + 45 * 60
while time.time() < fim and tot['montar'] < 3 and not falhas:
    for n, w in a.WF.items():
        lista = a.api('GET', f'/executions?workflowId={w}&limit=20')['data']
        for e in lista:
            if e['id'] in vistos or e['startedAt'] < DESDE[n] or not e.get('stoppedAt') or e.get('status') in ('running','waiting','new'): continue
            vistos.add(e['id'])
            x = a.api('GET', f'/executions/{e["id"]}?includeData=true')
            res = ((x.get('data') or {}).get('resultData') or {}); rd = res.get('runData') or {}
            tot['execucoes'] += 1
            if e.get('status') != 'success': falhas.append((n, 'execucao', str((res.get('error') or {}).get('message'))[:200]))
            if 'Validar Transicao Etapa' in rd: tot['validar'] += 1
            for no, chave in (('Montar Motivo de Perda', 'montar'), ('Gravar Motivo de Perda', 'gravou')):
                for run in rd.get(no, []):
                    tot[chave] += 1
                    itens = ((run.get('data') or {}).get('main') or [[]])[0] or []
                    if run.get('error'): falhas.append((n, no, str(run['error'].get('message'))[:200]))
                    for it in itens:
                        if it.get('json', {}).get('error'): falhas.append((n, no, str(it['json']['error'])[:250]))
                    if no == 'Montar Motivo de Perda': tot['motivos'] += sum(1 for it in itens if it.get('json', {}).get('lost_reason'))
    time.sleep(40)
print(tot); print('falhas:', falhas)
