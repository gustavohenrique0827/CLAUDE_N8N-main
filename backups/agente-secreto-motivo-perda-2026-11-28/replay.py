# So leitura: passa as falas reais dos ultimos 30 dias pela regra e mostra o que ela marcaria (para achar falso positivo).
import json, re, subprocess, urllib.request
env={}
for l in open('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env'):
    m=re.match(r'(VITE_SUPABASE_URL|SUPABASE_URL|SUPABASE_SERVICE_ROLE_KEY)=(.*)',l.strip())
    if m: env[m[1]]=m[2].strip().strip('"\'')
base=(env.get('SUPABASE_URL') or env['VITE_SUPABASE_URL']).rstrip('/'); k=env['SUPABASE_SERVICE_ROLE_KEY']
out=[]
for off in range(0,60000,1000):
    u=base+'/rest/v1/chat_messages?select=text,created_at&sender=eq.contact&created_at=gte.2026-10-29&order=created_at.desc&limit=1000&offset=%d'%off
    d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'apikey':k,'Authorization':'Bearer '+k}),timeout=60))
    out+=d
    if len(d)<1000: break
open('/private/tmp/claude-501/-Users-gustavohenriqueportilhogodoi-dev-SPY/9831a0b1-420c-4bae-9913-18c30935776b/scratchpad/falas.json','w').write(json.dumps(out))
