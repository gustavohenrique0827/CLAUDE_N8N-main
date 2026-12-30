import json,difflib,re
def h(s):
    x=0x811c9dc5
    u=s.encode('utf-16-le')
    for i in range(0,len(u),2):
        x^=u[i]|(u[i+1]<<8); x=(x*0x01000193)&0xffffffff
    return f'{x:08x}:{len(u)//2}'
ler=lambda f:open(f).read()
P={'cod':[]}
for nome,f in [('Extrair Payload e Direcao','extrair'),('IA - Extrair Dados Lead','ia'),('Montar Desqualificacao Pessoal','desq')]:
    a=ler(f+'_antes.js'); b=ler(f+'_novo.js')
    al=a.split('\n'); bl=b.split('\n')
    trocas=[]; cur=a
    # de baixo para cima, para cada trecho continuar unico
    ops=[o for o in difflib.SequenceMatcher(None,al,bl,autojunk=False).get_opcodes() if o[0]!='equal']
    juntos=[]
    for tag,i1,i2,j1,j2 in ops:
        if juntos and i1-juntos[-1][1]<=6: juntos[-1][1]=i2; juntos[-1][3]=j2
        else: juntos.append([i1,i2,j1,j2])
    for i1,i2,j1,j2 in reversed(juntos):
        while True:
            de='\n'.join(al[i1:i2]); para='\n'.join(bl[j1:j2])
            if i2>i1 and de.strip() and cur.count(de)==1 and len(de)>12: break
            if i2<len(al) and j2<len(bl) and al[i2]==bl[j2] and len(al[i2])<400: i2+=1; j2+=1
            else: i1-=1; j1-=1
        assert cur.count(de)==1,(nome,de[:80])
        cur=cur.replace(de,para); trocas.append([de,para])
    assert cur==b,nome
    P['cod'].append({'n':nome,'a':h(a),'d':h(b),'t':trocas})
s=ler('filtro_novo.js').rstrip('\n'); P['filtro']=s; P['h_filtro']=h(s)
f=ler('filtro_novo.js')
robo=re.search(r'const ROBO = \[\n.*?\n\];',f,re.S).group(0).replace('const ROBO','const _ROBO')
gente=re.search(r'const GENTE = .*?;\n',f).group(0).replace('const GENTE','const _GENTE').strip()
ancora="if (String(t.direcao) !== 'cliente' || !t.tenant_id) return [];"
novo=ancora+"\n// Mensagem de robo (banco, operadora, propaganda, atendente virtual) nao cria card.\nconst _tr = String(t.texto || '').normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase().replace(/[*_~\\u200e\\u200f\\u200b]/g, '').replace(/\\s+/g, ' ').trim();\n"+robo+"\n"+gente+"\nif (!_GENTE.test(_tr) && _ROBO.some(r => r.test(_tr))) return [];"
P['cad']=[ancora,novo]; P['h_cad']=h(novo); open('cadastro_trecho_novo.js','w').write(novo+'\n')
P['alvos']=[['fAI9d1fmHdgogSTE','b877a48b'],['9vHWOmC56aJVsAoM','fe86881e'],['FFf5DEB1TTWISNLM','7433f422'],['a0AQw10NdODy3x3d','13f975ce'],['b5hv2uyvqu6qUxS8','038832ef'],['jFAOdd7PnDi9IDj7','2579b889'],['kbgRworzACH3mJOT','6fa85ea0'],['uEU2KkVylv4tVixU','0821a0c9'],['PK1QQvp9BxWDtAao','69a1cd8b']]
json.dump(P,open('patch.json','w'),ensure_ascii=False,separators=(',',':'))
out=json.dumps(P,ensure_ascii=False,separators=(',',':')); print(len(out)); print(out)
