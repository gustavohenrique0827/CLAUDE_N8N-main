# "Validar Transicao Etapa": a IA nao leva o lead para Orcamento (ou etapa posterior de negociacao) sem preco enviado pelo vendedor.
import json

def ler(n): return open(n, encoding="utf-8").read()

# Detector amplo, usado SO para a trava (a regra que move sozinha por preco continua igual).
SOLTO = r"""  // Preço escrito sem "R$" também conta na trava do Orçamento: "459.90", "499 por 399", "fica 185", "279", "cento e vinte reais".
  const PRECO_SOLTO = /\b\d{1,3}(\.\d{3})*[.,](00|50|90|99)\b(?!\s*(m\b|mm|cm|mts?\b|metros?|kg|litros?|cv\b|hp\b|%|pol))|\b\d{2,5}\s+por\s+(r\$\s*)?\d{2,5}\b(?!\s*(%|metros?|dias?|mes|horas?))|\b(fica|ficam|ficaria|sai|saem|custa|custam|valor|preco|por apenas)(\s+(e|de|fica|por|a|em))?\s*:?\s*(r\$\s*)?\d{2,5}\b(?!\s*(%|m\b|mm|cm|mts?\b|metros?|kg|v\b|w\b|cv\b|horas?|h\b|:|\/|anos?|dias?|unidades?|pecas?))|^\s*(\[audio\]\s*)?(r\$\s*)?\d{3,5}\s*[.!]?\s*$|^\s*(\[audio\]\s*)?por\s+(r\$\s*)?\d{2,5}\s*[.!]?\s*$|\b\d{2,5}\s+(ja\s+)?com\s+(o\s+)?desconto\b|\b(cinco|dez|quinze|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos|mil)(\s+e\s+\w+)*\s+(reais|conto)\b|\b(fica|ficaria|sai|custa)\s+(em\s+|por\s+)?(cem|cento|cinquenta|sessenta|setenta|oitenta|noventa|duzentos|trezentos|quatrocentos|quinhentos)\b/;
"""

TRAVA = r"""// === ORÇAMENTO SÓ COM PREÇO: sem fato objetivo, a conversa sozinha não leva o lead para Orçamento nem para etapa depois dele ===
{
  const alvo = stageIdAprovado && funilId ? parseInt(stageIdAprovado.slice(funilId.length + 1), 10) : -1;
  const _fim = /\bganho\b|\bganha\b|fechad[oa]|convertid[oa]|perdid|desqualific|descart|nao\s*qualific|repescag|follow|nao\s*respond/;
  if (!porFato && !temPreco && idxOrc > 0 && idxAtual < idxOrc && alvo >= idxOrc && !_fim.test(_nz(etapas[alvo]))) {
    stageIdAprovado = idxAtual < 0 ? `${funilId}-0` : ''; reativou = false; segurado = 'orcamento: o vendedor ainda nao enviou o preco';
  }
}

"""

TROCAS = [
    ("let perdaSugerida = '', porFato = '';\n", "let perdaSugerida = '', porFato = '', temPreco = false, idxOrc = -1;\n"),
    ("  for (const m of ms) {\n    const idade = m.created_at ?", SOLTO + "  for (const m of ms) {\n    const idade = m.created_at ?"),
    (".test(t.replace(PEDE_CHAVE, ' '))) preco = true;\n", ".test(t.replace(PEDE_CHAVE, ' '))) preco = true;\n      if (!/\\[comprovante:|comprovante de pagamento/.test(t) && PRECO_SOLTO.test(t)) temPreco = true;\n"),
    ("  // Vale também para lead novo (ainda sem etapa).\n", "  temPreco = temPreco || preco; idxOrc = idxO;\n  // Vale também para lead novo (ainda sem etapa).\n"),
    ("return [{\n  json: {\n    ...base,\n", TRAVA + "return [{\n  json: {\n    ...base,\n"),
]

if __name__ == "__main__":
    c = ler("validar_antes.js")
    for de, para in TROCAS:
        assert c.count(de) == 1, (de, c.count(de))
        c = c.replace(de, para)
    open("validar_novo.js", "w", encoding="utf-8").write(c)
    json.dump([{"de": d, "para": p} for d, p in TROCAS], open("patches.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("ok", len(ler("validar_antes.js")), "->", len(c))
