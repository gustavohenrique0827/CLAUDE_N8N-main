# Insere o bloco da Repescagem em "Validar Transicao Etapa" (antes do return) e anexa a linha "Motivo:" ao resumo.
import json

def ler(n): return open(n, encoding="utf-8").read()

MARCA = "return [{\n  json: {\n    ...base,\n"
PARA_DENTRO = ("return [{\n  json: {\n    ...base,\n"
               "    // linha com o motivo da repescagem no resumo do lead\n"
               "    ...(repescagemLinha && base.output && base.output.resumo_ia ? { output: { ...base.output, resumo_ia: base.output.resumo_ia + '\\n' + repescagemLinha } } : {}),\n"
               "    repescagem_motivo_linha: repescagemLinha,\n")

if __name__ == "__main__":
    c = ler("validar_antes.js"); bloco = ler("bloco.js")
    assert c.count(MARCA) == 1
    novo = c.replace(MARCA, bloco + PARA_DENTRO)
    open("validar_novo.js", "w", encoding="utf-8").write(novo)
    json.dump({"bloco": bloco, "de": MARCA, "para": PARA_DENTRO}, open("patches.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("ok", len(c), "->", len(novo))
