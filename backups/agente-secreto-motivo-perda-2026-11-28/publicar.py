# Publica o motivo da perda (PUT em fluxo ativo publica na hora). Pluppex primeiro; confere antes e depois; para no primeiro problema.
import json, sys, copy, uuid, importlib.util
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
ANTES_BODY = '={{ JSON.stringify({ stageId: $json.etapa_depois, iaSummary: $json.iaSummary }) }}'
NOVO_BODY = "={{ JSON.stringify({ stageId: $json.etapa_depois, iaSummary: $json.iaSummary, lost_reason: 'Fora do perfil' }) }}"
codigo = open('motivo_no.js').read()
ensaio = '--publicar' not in sys.argv
so = [x for x in sys.argv[1:] if not x.startswith('--')]
for nome, wid in a.WF.items():
    if so and nome not in so: continue
    guardado = json.load(open(f'antes/{nome}.json'))
    w = a.api('GET', f'/workflows/{wid}')
    assert w['active'] and w['versionId'] == w.get('activeVersionId'), nome + ': inativo ou com rascunho'
    assert w['versionId'] == guardado['versionId'], nome + ' mudou de versao: ' + w['versionId']
    st = w.get('settings') or {}
    assert st.get('availableInMCP') is not False, nome + ': acesso por MCP desligado'
    nos = copy.deepcopy(w['nodes']); N = {n['name']: n for n in nos}
    assert 'Montar Motivo de Perda' not in N and 'Gravar Motivo de Perda' not in N
    marcar = N['Marcar Contato Pessoal']
    assert marcar['parameters']['jsonBody'] == ANTES_BODY, nome + ': corpo da desqualificacao mudou'
    marcar['parameters']['jsonBody'] = NOVO_BODY
    x, y = N['Validar Transicao Etapa']['position']
    nos.append({'id': str(uuid.uuid5(uuid.NAMESPACE_URL, wid + '/montar-motivo')), 'name': 'Montar Motivo de Perda', 'type': 'n8n-nodes-base.code', 'typeVersion': 2,
                'position': [x + 224, y + 288], 'onError': 'continueRegularOutput', 'parameters': {'jsCode': codigo}})
    nos.append({'id': str(uuid.uuid5(uuid.NAMESPACE_URL, wid + '/gravar-motivo')), 'name': 'Gravar Motivo de Perda', 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': marcar['typeVersion'],
                'position': [x + 448, y + 288], 'onError': 'continueRegularOutput', 'credentials': copy.deepcopy(marcar['credentials']),
                'parameters': {'method': 'PATCH', 'url': '=' + marcar['parameters']['url'][1:].split('/rest/v1/')[0] + '/rest/v1/leads?id=eq.{{ $json.lead_id }}&tenant_id=eq.{{ $json.tenant_id }}&status=not.in.(Fechado,Ganho,Ganhou)&or=(lost_reason.is.null,status.not.in.(Perdido,Desqualificado))',
                    'authentication': 'genericCredentialType', 'genericAuthType': 'httpHeaderAuth', 'sendHeaders': True, 'headerParameters': {'parameters': [{'name': 'Prefer', 'value': 'return=minimal'}]},
                    'sendBody': True, 'specifyBody': 'json', 'jsonBody': '={{ JSON.stringify({ lost_reason: $json.lost_reason }) }}', 'options': {'timeout': 30000}}})
    con = copy.deepcopy(w['connections'])
    saida = con['Validar Transicao Etapa']['main'][0]
    assert [t['node'] for t in saida] == ['Validar Vendedor Final']
    saida.append({'node': 'Montar Motivo de Perda', 'type': 'main', 'index': 0})
    con['Montar Motivo de Perda'] = {'main': [[{'node': 'Gravar Motivo de Perda', 'type': 'main', 'index': 0}]]}
    print(nome, w['versionId'][:8], 'ok para publicar; nos', len(w['nodes']), '->', len(nos))
    if ensaio: continue
    a.api('PUT', f'/workflows/{wid}', {'name': w['name'], 'nodes': nos, 'connections': con, 'settings': {k: v for k, v in st.items() if k in ACEITAS}})
    d = a.api('GET', f'/workflows/{wid}')
    A = {n['name']: n for n in w['nodes']}; B = {n['name']: n for n in d['nodes']}
    difs = sorted(k for k in set(A) | set(B) if A.get(k) != B.get(k))
    ok = (difs == ['Gravar Motivo de Perda', 'Marcar Contato Pessoal', 'Montar Motivo de Perda'] and d['connections'] == con and d.get('settings') == w.get('settings')
          and d['active'] and d['versionId'] == d.get('activeVersionId') and B['Montar Motivo de Perda']['parameters']['jsCode'] == codigo)
    print('  ', nome, w['versionId'][:8], '->', d['versionId'][:8], 'alterados', difs, 'OK' if ok else 'CONFERIR')
    if not ok: raise SystemExit('parei em ' + nome)
