# Ganho so com foto/arquivo que comprove; preco leva a Orcamento ou etapa equivalente.
# Aplica patches.json em validar_antes.js e gera validar_novo.js.
import json


def aplicar(c, ops):
    for op in ops:
        if op[0] == "um":
            assert c.count(op[1]) == 1, op[1][:60]
            c = c.replace(op[1], op[2])
        elif op[0] == "todos":
            assert c.count(op[1]) == op[3], op[1][:60]
            c = c.replace(op[1], op[2])
        else:
            assert c.count(op[1]) == 1, op[1][:60]
            a = c.index(op[1])
            b = c.index(op[2], a) + len(op[2])
            c = c[:a] + op[3] + c[b:]
    return c


if __name__ == "__main__":
    ops = json.load(open("patches.json", encoding="utf-8"))["ops"]
    open("validar_novo.js", "w", encoding="utf-8").write(aplicar(open("validar_antes.js", encoding="utf-8").read(), ops))
    print("ok")
