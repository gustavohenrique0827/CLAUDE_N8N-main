# Agente de Implementacao: perguntas de marketing, "nao" deixa de ser perguntado de novo e boas-vindas citam o cronograma.
import json, sys, copy, importlib.util
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
ACEITAS = {'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy','callerIds','timeSavedPerExecution','availableInMCP'}
WID = 'VFS5s1Seitg4USSv'
w = a.api('GET', f'/workflows/{WID}')
assert w['active'] and w['versionId'] == w.get('activeVersionId'), 'inativo ou com rascunho'
assert w['versionId'].startswith('0de1600f'), 'mudou de versao: ' + w['versionId']
st = w.get('settings') or {}
assert st.get('availableInMCP') is not False
nos = copy.deepcopy(w['nodes']); N = {n['name']: n for n in nos}
def troca(texto, antes, depois):
    assert texto.count(antes) == 1, antes[:60]; return texto.replace(antes, depois)
CAMPOS = [('mkt_usa','vamos cuidar do marketing de voces (redes sociais e anuncios)'),('mkt_redes','quais sao os perfis de voces nas redes sociais'),('mkt_publico','quem e o cliente ideal de voces'),
  ('mkt_regiao','que cidade ou regiao voces atendem'),('mkt_objetivo','qual o principal objetivo com o marketing (vender mais, gerar contatos, divulgar a marca ou fidelizar clientes)'),
  ('mkt_verba','quanto pretendem investir em anuncios por mes'),('mkt_ofertas','quais produtos ou ofertas querem divulgar'),('mkt_identidade','pode mandar o link da pasta com a logo e os materiais'),('mkt_aprovador','quem vai aprovar os conteudos')]
c = N['Montar Proxima Pergunta']['parameters']['jsCode']
linhas = ''.join("  { id: '%s', label: '%s'%s },\n" % (i, l, '' if i == 'mkt_usa' else ", gate: 'mkt_usa', gateMeans: true") for i, l in CAMPOS)
c = troca(c, "  { id: 'whats_usa',", linhas + "  { id: 'whats_usa',")
# resposta "nao" (false) conta como respondida
c = troca(c, "const ja = merged[c.id] && String(merged[c.id]).trim() !== '';", "const ja = merged[c.id] !== undefined && merged[c.id] !== null && String(merged[c.id]).trim() !== '';")
N['Montar Proxima Pergunta']['parameters']['jsCode'] = c
p = N['IA - Extrair Dados Implementacao']['parameters']
esquema = json.loads(p['inputSchema'])
assert not any(k.startswith('mkt_') for k in esquema['properties'])
for i, l in CAMPOS:
    extra = ' Responda sim ou nao.' if i == 'mkt_usa' else (' Use exatamente: Vender mais, Gerar contatos, Divulgar a marca ou Fidelizar clientes.' if i == 'mkt_objetivo' else '')
    esquema['properties'][i] = {'type': 'string', 'description': l[0].upper() + l[1:] + '.' + extra + ' Deixe vazio se nao mencionado.'}
p['inputSchema'] = json.dumps(esquema, ensure_ascii=False)
b = N['Montar Mensagem Boas Vindas Modal']['parameters']
b['jsCode'] = troca(b['jsCode'], 'Vou te ajudar a concluir a implementacao agora, pode ser?', 'Nossa equipe ja recebe o cronograma da implantacao: ambiente e funil primeiro, depois WhatsApp, marketing, financeiro e integracoes, treinamento e entrega. Se faltar algum dado, pode mandar por aqui.')
if '--publicar' not in sys.argv:
    json.dump({'w': w, 'novo': nos}, open('ensaio.json', 'w'), ensure_ascii=False); print('ensaio ok'); raise SystemExit
json.dump(w, open('antes_agente_implementacao.json', 'w'), ensure_ascii=False)
a.api('PUT', f'/workflows/{WID}', {'name': w['name'], 'nodes': nos, 'connections': w['connections'], 'settings': {k: v for k, v in st.items() if k in ACEITAS}})
d = a.api('GET', f'/workflows/{WID}')
A = {n['name']: n for n in w['nodes']}; D = {n['name']: n for n in d['nodes']}
difs = sorted(k for k in set(A) | set(D) if A.get(k) != D.get(k))
ok = difs == ['IA - Extrair Dados Implementacao', 'Montar Mensagem Boas Vindas Modal', 'Montar Proxima Pergunta'] and d['connections'] == w['connections'] and d.get('settings') == w.get('settings') and d['active'] and d['versionId'] == d.get('activeVersionId')
print(w['versionId'][:8], '->', d['versionId'][:8], difs, 'OK' if ok else 'CONFERIR')
