# Correcoes do metodo S.P.Y. nos Agentes Secretos. Gera os codigos novos (para teste) e o patches.json (para publicar).
import json

PEDE = r"""const PEDE_CHAVE = /\b(qual|quais)\b[^.!?\n]{0,25}\b(chave|pix)\b|\bme (passa|passar|passe|manda|mandar|mande|envia|enviar|envie|informa|informar|informe)\b[^.!?\n]{0,15}\b(chave|pix)\b|\b(passa|passar|passe|manda|mandar|mande|envia|enviar|envie|informa|informar|informe)\b[^.!?\n]{0,10}\b(sua|tua|seu|teu) (chave|pix)\b|\bpreciso (da|do) (sua|tua|seu|teu) (chave|pix)\b/g;"""
MIDIA = r"""/^\[(imagem|documento|video|figurinha|comprovante)/"""

LEITURA = [
    ["if (!msgs.length) return [];\n",
     r"""if (!msgs.length) return [];
// Só conversa de negócio move o lead. Na dúvida (campo ausente), não é.
const _o = prep.output || prep;
const comercial = _o.conversa_comercial === true || /^(true|sim|s)$/i.test(String(_o.conversa_comercial || '').trim());
let funis = []; try { funis = $('Buscar Funil Workshop').all().map(i => i.json); } catch (e) {}
const funil = funis.find(f => f && f.id === prep.metodo_funil) || {};
const lista = Array.isArray(funil.etapas_config) ? funil.etapas_config : [];
const sid = String(lead.stageId || '');
const tipo = sid.startsWith(prep.metodo_funil + '-') ? ((lista[Number(sid.slice(String(prep.metodo_funil).length + 1))] || {}).tipo || '') : '';
// Conversa que não é de negócio não mexe em lead perdido ou desqualificado (nem avisa que ele voltou a falar).
if (!comercial && (tipo === 'perdido' || tipo === 'desqualificado')) return [];
const etapa_perda = (lista.find(e => e && e.tipo === 'perdido') || {}).nome || 'Perdido';
"""],
    ["return [{ json: { lead_id: lead.id, tenant_id: tenant, ollama_url: classif.ollama_url,\n",
     "return [{ json: { lead_id: lead.id, tenant_id: tenant, comercial, tipo_etapa: tipo, etapa_perda, resumo_atual: String(lead.iaSummary || ''), ollama_url: classif.ollama_url,\n"],
]

FATOS = [
    ["const preco = daLoja.find(",
     "// Loja perguntando a chave Pix do contato não é cobrança.\n" + PEDE + "\n// Imagem ou documento enviado por nós (ex.: recibo) não confirma pagamento do cliente.\nconst MIDIA = " + MIDIA + ";\n\nconst preco = daLoja.find("],
    ["COBRANCA.test(nz(m.text)));", "COBRANCA.test(nz(m.text).replace(PEDE_CHAVE, ' ')));"],
    [r"  return /\b(recebi", "  if (MIDIA.test(t)) return false;\n" + r"  return /\b(recebi"],
    ["return [{ json: { p_lead: base.lead_id, p_tenant: base.tenant_id, p_fatos: fatos } }];",
     r"""// Recusa lida pela IA nunca move o lead: vira só uma sugestão para o vendedor confirmar.
let sugerir_perda = false;
if (fatos.recusa) {
  delete fatos.recusa;
  if (!fatos.pago) {
    sugerir_perda = ['novo_lead', 'atendimento', 'orcamento', 'aguardando_pagamento', 'repescagem'].includes(base.tipo_etapa);
    // Sem a fala do cliente, o banco não o reativa por ter respondido "não quero".
    if (['repescagem', 'perdido', 'desqualificado'].includes(base.tipo_etapa)) delete fatos.cliente_em;
  }
}
// Conversa que não é de negócio só registra quem falou por último.
if (base.comercial !== true) { for (const k of ['preco', 'cobranca', 'pago', 'repescagem', 'nota']) delete fatos[k]; sugerir_perda = false; }
return [{ json: { p_lead: base.lead_id, p_tenant: base.tenant_id, p_fatos: fatos, sugerir_perda } }];"""],
]

REGISTRAR_BODY = "={{ JSON.stringify({ p_lead: $json.p_lead, p_tenant: $json.p_tenant, p_fatos: $json.p_fatos }) }}"

SUGESTAO = r"""// Grava no resumo do lead a sugestão de perda para o vendedor confirmar. Não muda etapa nem status.
const f = $input.first().json || {};
if (f.sugerir_perda !== true) return [];
const base = $('Metodo - Montar Leitura').first().json;
const atual = String(base.resumo_atual || '');
if (atual.includes('Sugestao da IA (confirme)')) return [];
return [{ json: { lead_id: base.lead_id, tenant_id: base.tenant_id, iaSummary: (atual + '\nSugestao da IA (confirme): avaliar mover para ' + base.etapa_perda + '.').trim() } }];
"""

VALIDAR = [
    ["if (CONFIRMOU.test(t)) confirmado = true;",
     "if (CONFIRMOU.test(t) && !" + MIDIA + ".test(t)) confirmado = true;"],
    [r"if (idade <= 3 && /\b(recebi", "if (idade <= 3 && !" + MIDIA + r".test(t) && /\b(recebi"],
    ["let pago = false, estorno = false, preco = false, cliente = false;",
     "let pago = false, estorno = false, preco = false, cliente = false;\n  " + PEDE],
    [".test(t)) preco = true;", ".test(t.replace(PEDE_CHAVE, ' '))) preco = true;"],
]

NOS_NOVOS = {
    "se": {"id": "7d1c0b5e-2a41-4c0e-9d0a-5f1b2c3d4e01", "name": "Metodo - Conversa Comercial?", "type": "n8n-nodes-base.if", "typeVersion": 2.2,
           "parameters": {"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "loose", "version": 2},
                          "conditions": [{"id": "mc1", "leftValue": "={{ $json.comercial }}", "rightValue": True, "operator": {"type": "boolean", "operation": "equals"}}], "combinator": "and"}, "options": {}}},
    "montar_sugestao": {"id": "7d1c0b5e-2a41-4c0e-9d0a-5f1b2c3d4e02", "name": "Metodo - Montar Sugestao", "type": "n8n-nodes-base.code", "typeVersion": 2,
                        "onError": "continueRegularOutput", "parameters": {"jsCode": SUGESTAO}},
    "gravar_sugestao": {"id": "7d1c0b5e-2a41-4c0e-9d0a-5f1b2c3d4e03", "name": "Metodo - Gravar Sugestao", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4.4,
                        "onError": "continueRegularOutput",
                        "parameters": {"method": "PATCH", "url": "=https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/leads?id=eq.{{ $json.lead_id }}&tenant_id=eq.{{ $json.tenant_id }}",
                                       "authentication": "genericCredentialType", "genericAuthType": "httpHeaderAuth", "sendBody": True, "specifyBody": "json",
                                       "jsonBody": "={{ JSON.stringify({ iaSummary: $json.iaSummary }) }}", "options": {"timeout": 30000}},
                        "credentials": {"httpHeaderAuth": {"id": "5ek4MaGIr0aPSUCv", "name": "Supabase Service Key (HTTP Request)"}}},
}


def aplicar(codigo, trocas):
    for de, para in trocas:
        n = codigo.count(de)
        assert n == 1, f"trecho encontrado {n} vezes: {de[:60]!r}"
        codigo = codigo.replace(de, para)
    return codigo


if __name__ == "__main__":
    for nome, trocas in [("leitura", LEITURA), ("fatos", FATOS), ("validar", VALIDAR)]:
        novo = aplicar(open(nome + "_antes.js", encoding="utf-8").read(), trocas)
        open(nome + "_novo.js", "w", encoding="utf-8").write(novo)
    open("sugestao_novo.js", "w", encoding="utf-8").write(SUGESTAO)
    json.dump({"leitura": LEITURA, "fatos": FATOS, "validar": VALIDAR, "registrar": REGISTRAR_BODY, "nos": NOS_NOVOS},
              open("patches.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("ok")
