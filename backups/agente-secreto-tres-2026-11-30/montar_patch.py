import json,difflib
def h(s):
    x=0x811c9dc5
    u=s.encode('utf-16-le')
    for i in range(0,len(u),2):
        x^=u[i]|(u[i+1]<<8); x=(x*0x01000193)&0xffffffff
    return f'{x:08x}:{len(u)//2}'
ler=lambda f:open(f).read()
P={'cod':[]}
for nome,f in [('Preparar Arquivo Comprovante','prep'),('Detectar Comprovantes','detectar'),('Montar CustomFields Comprovantes','montarcf')]:
    a=ler(f+'_antes.js'); b=ler(f+'_novo.js')
    al=a.split('\n'); bl=b.split('\n')
    ops=[o for o in difflib.SequenceMatcher(None,al,bl,autojunk=False).get_opcodes() if o[0]!='equal']
    trocas=[]; cur=a
    for tag,i1,i2,j1,j2 in ops:
        # amplia ate o trecho antigo ser unico
        while True:
            de='\n'.join(al[i1:i2]); para='\n'.join(bl[j1:j2])
            if de and cur.count(de)==1: break
            i1-=1; j1-=1
        cur=cur.replace(de,para); trocas.append([de,para])
    assert cur==b,nome
    P['cod'].append({'n':nome,'a':h(a),'d':h(b),'t':trocas})
for k,f in [('prepPdf','prep_pdf_novo.js'),('anexar','anexar_pdf_novo.js')]:
    s=ler(f).rstrip('\n'); P[k]=s; P['h_'+k]=h(s)
json.dump(P,open('patch.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(json.dumps(P,ensure_ascii=False))); print(json.dumps(P,ensure_ascii=False,separators=(',',':')))
