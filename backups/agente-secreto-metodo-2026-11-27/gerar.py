import json,glob,sys
sys.dont_write_bytecode=True; sys.path.insert(0,'.'); import patches as P
for f in sorted(glob.glob('????????????????.json')):
    N={n['name']:n for n in json.load(open(f))['workflow']['nodes']}
    for nome,tr in [('Validar Transicao Etapa',P.VALIDAR),('IA - Extrair Dados Lead',P.EXTRAIR),('Aplicar Regras Lead',P.REGRAS)]:
        P.aplicar(N[nome]['parameters']['jsCode'],tr)
    print('ok', f)
for nome,arq,tr in [('Validar Transicao Etapa','validar',P.VALIDAR),('IA - Extrair Dados Lead','extrair',P.EXTRAIR),('Aplicar Regras Lead','regras',P.REGRAS)]:
    c=N[nome]['parameters']['jsCode']; open(arq+'_antes.js','w').write(c); open(arq+'_novo.js','w').write(P.aplicar(c,tr))
open('trava.js','w').write(P.TRAVA)
