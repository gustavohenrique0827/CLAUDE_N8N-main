# So leitura: execucoes depois da publicacao; mostra status, se os nos novos rodaram e quantos motivos sairam (sem dados de clientes).
import sys, importlib.util, time
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
desde, nomes, minimo = sys.argv[1], sys.argv[2].split(','), int(sys.argv[3])
for tent in range(18):
    resumo = {}
    for nome in nomes:
        d = a.api('GET', f'/executions?workflowId={a.WF[nome]}&limit=15&includeData=true')['data']
        novas = [e for e in d if e['startedAt'] >= desde and e.get('stoppedAt')]
        r = dict(total=len(novas), erros=0, validar=0, montar=0, motivos=0, gravou=0, falhas=[])
        for e in novas:
            rd = ((e.get('data') or {}).get('resultData') or {}).get('runData') or {}
            if e.get('status') != 'success': r['erros'] += 1; r['falhas'].append(str(((e.get('data') or {}).get('resultData') or {}).get('error', {}).get('message'))[:150])
            if 'Validar Transicao Etapa' in rd: r['validar'] += 1
            for no, chave in (('Montar Motivo de Perda','montar'), ('Gravar Motivo de Perda','gravou')):
                for run in rd.get(no, []):
                    r[chave] += 1
                    if run.get('error'): r['falhas'].append(no + ': ' + str(run['error'].get('message'))[:200])
                    if no == 'Montar Motivo de Perda': r['motivos'] += len(((run.get('data') or {}).get('main') or [[]])[0] or [])
                    if no == 'Gravar Motivo de Perda':
                        itens = ((run.get('data') or {}).get('main') or [[]])[0] or []
                        for it in itens:
                            if it.get('json', {}).get('error'): r['falhas'].append('PATCH: ' + str(it['json']['error'])[:250])
        resumo[nome] = r
    if sum(r['validar'] for r in resumo.values()) >= minimo or any(r['falhas'] for r in resumo.values()): break
    time.sleep(20)
print(resumo)
