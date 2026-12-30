# Conversa que a IA nao considerou de negocio so segue com sinal recente. Aplica o trecho em extrair_antes.js.
import json

DE = "s.limpo.ignorar = !_ehComercial && _semSinalDeProduto && !_intencaoForte.has(s.limpo.intencao); if (s.limpo.ignorar) s.log.push('conversa nao comercial: ignorada');"

PARA = r"""/* Conversa que a IA nao considerou de negocio so segue com sinal RECENTE (48 h): preco, pagamento, pedido do cliente ou produto. Frase antiga nao conta. */ const _sinalRecente = (() => { try { const ms = $('Buscar Mensagens Recentes').all().map(i => i.json).filter(m => m && m.text); const t0 = Math.max(0, ...ms.map(m => new Date(m.created_at || 0).getTime())); const rec = ms.filter(m => !m.created_at || t0 - new Date(m.created_at).getTime() <= 172800000); const nz = x => String(x || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' '); const cliR = rec.filter(m => m.sender === 'contact').map(m => String(m.text)).join(' . '); if (!cliR) return ''; const vendR = rec.filter(m => m.sender !== 'contact').map(m => String(m.text)).join(' . '); if (/r\$ ?\d|\b\d+([.,]\d{1,2})? ?reais\b|chave pix|link de pagamento|\bboleto\b|orcamento|comprovante de (pagamento|pix|transferencia)/.test(nz(cliR + ' . ' + vendR))) return 'preco ou pagamento'; if (/(quero|vou|queria|gostaria de) (comprar|contratar|assinar|encomendar)|manda o (link|pix|boleto)|quanto (custa|fica|sai)\b|qual (o )?(valor|preco)|\bprecos?\b|\bproposta\b|(agendar|marcar) (uma )?(reuniao|call|demonstracao)|mais informac|tenho interesse|\bencomend|disponivel/.test(nz(cliR))) return 'pedido do cliente'; if (resolverProdutos(cat, cliR + ' . ' + vendR, [], []).ids.length) return 'produto'; return ''; } catch (e) { return null; } })(); s.limpo.ignorar = !_ehComercial && (_sinalRecente === null ? _semSinalDeProduto && !_intencaoForte.has(s.limpo.intencao) : _sinalRecente === ''); if (s.limpo.ignorar) { s.limpo.intencao = 'nenhuma'; s.limpo.produto_ids_interesse = []; s.limpo.produto_interesse = ''; s.limpo._produtos_novos = []; s.log.push('conversa nao comercial: ignorada'); }"""

if __name__ == "__main__":
    c = open("extrair_antes.js", encoding="utf-8").read()
    assert c.count(DE) == 1, c.count(DE)
    open("extrair_novo.js", "w", encoding="utf-8").write(c.replace(DE, PARA))
    json.dump({"de": DE, "para": PARA}, open("patches.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("ok")
