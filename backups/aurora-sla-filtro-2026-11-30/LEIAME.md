# Filtro "e cliente?" no aviso Cliente esperando resposta (2026-11-30)

Workflow: FmncJ6Y565COnGD6 (SLA - Cliente Esperando (Empresa))
Versao ANTES: fed2f406-bde8-483c-b7ff-6f48c206a7fb
Voltar: restaurar essa versao no historico do n8n e publicar.
Antes desta mudanca a ligacao era Somente Novos -> Montar Envios.
Versao DEPOIS: c456c5fb-c14f-4cd7-b62d-5be742b9cde0 (publicada)
Nos novos: Dados da Empresa, Produtos da Empresa, Montar Pergunta, Conferir se e Cliente (OpenAI - Pluppex, gpt-4o-mini; escolha do usuario), Filtrar Clientes, Separar Ignorados, Registrar Ignorados.
Vale so com a opcao "somente leads" ligada. IA sem resposta = avisa como antes (sla_sem_conferencia).
Teste com 34 contatos avisados nos 3 dias: 29 passaram, 5 barrados (2 equipe, 2 propaganda, 1 pessoal). Execucoes simuladas 514114 e 514117.

## Ajuste (2026-11-30, 17:08)
Versao publicada: d7158866-a823-4cf5-9c63-af85ee3dac00
Contato que so mandou resposta automatica (lista AUTO em Montar Pergunta) nao gera aviso; representante oferecendo servico = fornecedor.
Reteste com 39 contatos: 30 passam, 9 barrados (3 automaticas, 2 equipe, 2 propaganda, 2 pessoal; Aldair em pessoal e duvidoso). Simulacao 516150.

## Ajuste (2026-11-30, 18:09)
Barra robo: texto >= 100 caracteres em ate 30 s apos mensagem da empresa com >= 200, quando o contato nao escreveu mais nada.
Conferido em 5 dias de conversas das empresas com aviso ligado: pega so o robo das 16:39. Simulacao 518514 (robo barrado, 2 clientes passam).
