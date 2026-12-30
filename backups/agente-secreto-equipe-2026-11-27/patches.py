# Conversa antiga nao cria venda: intencao so pela fala recente; contato sem card so entra com sinal recente.
import json

P = [
 ("if (_aj.v !== s.limpo.intencao) {",
  r"""/* Subir a intencao exige evidencia nas falas das ultimas 48 h. */ if (_aj.v !== s.limpo.intencao && (_aj.v === 'nenhuma' || ajustarIntencao(s.limpo.intencao || 'nenhuma', (() => { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text).sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || ''))); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); return ms.filter(m => !m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000).map(m => (m.sender === 'contact' ? '[Cliente]: ' : '[Responsavel]: ') + String(m.text).replace(/\s+/g, ' ')); })()).v === _aj.v)) {"""),
 ("for (const [k, re] of R) if (re.test(C)) {",
  r"""/* So a fala RECENTE (48 h) define a intencao: frase antiga nao vira venda. */ const _Cr = (() => { try { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); return nz(ms.filter(m => m.sender === 'contact' && (!m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000)).map(m => m.text).join(' . ')); } catch (e) { return C; } })(); for (const [k, re] of R) if (re.test(_Cr)) {"""),
 ("s.limpo.ignorar = !_ehComercial && (_sinalRecente === null ? _semSinalDeProduto && !_intencaoForte.has(s.limpo.intencao) : _sinalRecente === '');",
  r"""/* Contato sem card no CRM (novo ou apagado) so entra com sinal recente, mesmo que a IA diga que e negocio. */ const _semCard = (() => { try { const b = $('Buscar Lead (banco)').first().json; return !(b && b.id); } catch (e) { return false; } })(); const _perguntaNova = (() => { try { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); const x = ms.filter(m => m.sender === 'contact' && (!m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000)).map(m => String(m.text)).join(' . ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); return /como funciona|me interessa|gostaria de saber (mais|sobre)|voces? (tem|trabalham?)\b/.test(x); } catch (e) { return false; } })(); s.limpo.ignorar = (!_ehComercial || (_semCard && !_perguntaNova)) && (_sinalRecente === null ? _semSinalDeProduto && !_intencaoForte.has(s.limpo.intencao) : _sinalRecente === '');"""),
]

if __name__ == "__main__":
    c = open("extrair_antes.js", encoding="utf-8").read()
    for de, para in P:
        assert c.count(de) == 1, (c.count(de), de)
        c = c.replace(de, para)
    open("extrair_novo.js", "w", encoding="utf-8").write(c)
    json.dump([{"de": d, "para": p} for d, p in P], open("patches.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("ok")
