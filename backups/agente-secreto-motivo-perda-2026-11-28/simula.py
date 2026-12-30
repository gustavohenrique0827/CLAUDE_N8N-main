# So leitura: (1) o banco aceita o filtro do PATCH; (2) o no novo roda sobre os dados de execucoes reais.
import json, re, urllib.request, importlib.util, subprocess, os
s = importlib.util.spec_from_file_location('api', 'api.py'); a = importlib.util.module_from_spec(s); s.loader.exec_module(a)
env = {}
for l in open('/Users/gustavohenriqueportilhogodoi/dev/SPY/.env'):
    m = re.match(r'(VITE_SUPABASE_URL|SUPABASE_URL|SUPABASE_SERVICE_ROLE_KEY)=(.*)', l.strip())
    if m: env[m[1]] = m[2].strip().strip('"\'')
base = (env.get('SUPABASE_URL') or env['VITE_SUPABASE_URL']).rstrip('/'); k = env['SUPABASE_SERVICE_ROLE_KEY']
u = base + '/rest/v1/leads?select=id&limit=1&status=not.in.(Fechado,Ganho,Ganhou)&or=(lost_reason.is.null,status.not.in.(Perdido,Desqualificado))'
r = urllib.request.urlopen(urllib.request.Request(u, headers={'apikey': k, 'Authorization': 'Bearer ' + k}), timeout=60)
print('filtro aceito pelo banco:', r.status, len(json.load(r)))
casos = []
for nome in ('NFdC', 'Pluppex', 'Luminar'):
    d = a.api('GET', f'/executions?workflowId={a.WF[nome]}&limit=15&includeData=true')['data']
    for e in d:
        rd = ((e.get('data') or {}).get('resultData') or {}).get('runData') or {}
        if 'Validar Transicao Etapa' not in rd: continue
        def itens(no):
            try: return [i['json'] for i in rd[no][0]['data']['main'][0]]
            except Exception: return []
        casos.append({'entrada': itens('Validar Transicao Etapa'), 'nos': {n: itens(n) for n in ('Buscar Lead Existente', 'Buscar Mensagens Recentes', 'Consolidar Contato')}, 'quando': e['startedAt']})
tmp = '/private/tmp/claude-501/-Users-gustavohenriqueportilhogodoi-dev-SPY/9831a0b1-420c-4bae-9913-18c30935776b/scratchpad/casos.json'
json.dump(casos, open(tmp, 'w'))
js = '''
const fs=require('fs'); const code=fs.readFileSync('motivo_no.js','utf8'); const casos=JSON.parse(fs.readFileSync(process.argv[1]));
const fn=new Function('$','$input','Date',code); let rodou=0,saiu=0,erro=0; const motivos={};
for(const c of casos){ const quando=Date.parse(c.quando); class D extends Date{ static now(){return quando} }
 const $=(n)=>{const it=(c.nos[n]||[]).map(json=>({json})); if(!c.nos[n]||!it.length) throw new Error('sem '+n); return {first:()=>it[0],all:()=>it,item:it[0]}};
 try{const out=fn($,{first:()=>({json:c.entrada[0]||{}})},D); rodou++; for(const o of out){saiu++; motivos[o.json.lost_reason]=(motivos[o.json.lost_reason]||0)+1; if(!o.json.lead_id||!o.json.tenant_id) erro++}}catch(e){erro++; console.log(e.message)}}
console.log({execucoes:casos.length,rodou,motivos_encontrados:saiu,erro,motivos});
'''
print(subprocess.run(['node', '-e', js, tmp], capture_output=True, text=True).stdout)
os.remove(tmp)
