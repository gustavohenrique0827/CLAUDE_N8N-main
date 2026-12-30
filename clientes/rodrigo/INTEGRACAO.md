# Integração Rodrigo Avulso → Agente de Implementação

Quando o sistema do Rodrigo cadastrar uma clínica nova, ele chama este webhook.
O n8n duplica o Agente Secreto para essa clínica e cria a sessão WhatsApp (WAHA).

## Configuração no sistema do Rodrigo

Guardar o token do webhook de implantação na variável de ambiente `IMPLEMENTACAO_TOKEN`
e enviá-lo, sem prefixo, no header `Authorization`. Não colocar o valor no código.

## Chamada

    POST https://n8n.spycrm.com.br/webhook/rodrigo-implementacao
    Authorization: ${IMPLEMENTACAO_TOKEN}   (valor enviado separadamente, NÃO está neste arquivo)
    Content-Type: application/json

    {
      "nome_cliente": "Clínica Exemplo",
      "telefone_admin": "11999999999",
      "openai_api_key": "sk-proj-...",
      "clinic_id": "id da clínica no sistema dele",
      "openai_organization_id": "org-... (opcional)"
    }

Obrigatórios: nome_cliente, telefone_admin (com DDD), openai_api_key (chave do projeto OpenAI da clínica).
Também aceito: nome, telefone, id.

## Respostas

- 200 `{ ok: true, workflow_id, workflow_nome, waha_session, webhook_url, proximo_passo }`
- 400 `{ ok: false, erros: [...] }` dado faltando
- 409 `{ ok: false, erro: "Cliente ja implantado" }`
- 403 token errado

## O que acontece no n8n

1. Cria a credencial OpenAI da clínica (a chave não é guardada em histórico de execução).
2. Duplica o Agente Secreto como `[Clínica / Rodrigo] Agente Secreto`, na pasta Cliente Específico → Rodrigo.
3. Cria a sessão WAHA `rodrigo-<clinica>`; a clínica escaneia o QR.
4. A cópia nasce INATIVA e sem ligação ao CRM; o CRM do Rodrigo é conectado depois e só então ativada.
