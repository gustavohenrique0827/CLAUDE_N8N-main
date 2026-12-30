import json
def h(s):
    v=0x811c9dc5; u=s.encode('utf-16-le')
    for i in range(0,len(u),2): v^=u[i]|(u[i+1]<<8); v=(v*0x01000193)&0xffffffff
    return f'{v:08x}:{len(u)//2}'
mudancas={
 'Interpretar Analise Imagem':('interp',[
  ("const det = [];\n", "const det = [];\n// Numero sem virgula nem ponto (\"29345\") e leitura quebrada: nao vira valor; so a conversa pode confirmar.\nconst _cru = _fonte.replace(/r\\$\\s*/gi, '').trim();\nif (/^\\d{4,9}$/.test(_cru)) { t = 'COMPROVANTE DE PAGAMENTO - valor nao legivel'; det.push('lido sem virgula ' + _cru); }\n")]),
 'Preparar Analise Imagem':('prepimg',[
  ("nunca use numero de agencia", "o valor no Brasil tem centavos depois da virgula: escreva sempre com virgula e dois digitos (ex.: R$ 293,45) e nunca junte os centavos aos reais; nunca use numero de agencia")]),
 'Detectar Comprovantes':('det2',[
  ("const valorDe = t => {\n", "const valorDe = t => {\n  const sv = t.match(/lido sem virgula (\\d{4,9})/);\n  if (sv) { const n = Number(sv[1]); const ditos = new Set(); for (const m of msgs) { if (_provaArquivo(_nz(m.text).replace(/\\s+/g, ' '))) continue; for (const x of String(m.text || '').matchAll(/r\\$ ?(\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,(\\d{2}))?(?!\\d)/gi)) ditos.add(Number(x[1].replace(/\\./g, '') + '.' + (x[2] || '00'))); } const c = n / 100; return ditos.has(c) && !ditos.has(n) ? c : ditos.has(n) && !ditos.has(c) ? n : null; }\n")]),
}
P={'cod':[]}
for nome,(f,trocas) in mudancas.items():
    a=open(f+'_antes.js').read(); b=a
    for de,para in trocas:
        assert b.count(de)==1,(nome,de); b=b.replace(de,para)
    open(f+'_novo.js','w').write(b)
    P['cod'].append({'n':nome,'a':h(a),'d':h(b),'t':[list(x) for x in trocas]})
open('patch2.json','w').write(json.dumps(P,ensure_ascii=False,separators=(',',':')))
print(json.dumps(P,ensure_ascii=False,separators=(',',':')))
