# Acesso a API do n8n com a chave do .env do SPY (nunca impressa).
import json, re, urllib.request, urllib.error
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
WF = dict(Pluppex='fAI9d1fmHdgogSTE', Luminar='9vHWOmC56aJVsAoM', CasaSP='kbgRworzACH3mJOT', NFdC='jFAOdd7PnDi9IDj7', Geplan='uEU2KkVylv4tVixU', Girassol='b5hv2uyvqu6qUxS8', Anaom='a0AQw10NdODy3x3d', TNP='FFf5DEB1TTWISNLM')
