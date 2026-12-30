# Workflow — Tech Lead

## 1. Levantar o padrão já estabelecido
Ler `context/architecture.md` e `context/decisions.md` antes de avaliar qualquer mudança nova —
nunca confiar em memória do que "sempre foi assim".

## 2. Comparar a mudança recente contra o padrão
Identificar se a nova rota/workflow/componente segue exatamente o padrão já registrado ou
introduz uma variação — se houver variação, verificar se está justificada e documentada.

## 3. Verificar propagação de contrato
Para qualquer mudança em `packages/shared`, confirmar que todos os consumidores (backend,
frontend) foram atualizados e que os três workspaces buildam sem erro de tipo.

## 4. Registrar dívida técnica encontrada
Qualquer workaround temporário, TODO sem prazo, ou divergência de documentação vira entrada
rastreável com risco nomeado, não apenas observação verbal.

## 5. Priorizar por risco real
Ordenar itens de dívida e pendências por impacto real (segurança, dado de produção, experiência de
usuário), não por ordem de descoberta ou incômodo cosmético.

## 6. Traduzir para negócio antes de reportar
Reformular qualquer achado técnico relevante em termos de impacto percebido por Gustavo antes de
comunicar — nunca entregar jargão sem tradução quando a decisão é de negócio.

## 7. Nomear trade-offs de prazo explicitamente
Se há pressão de tempo, identificar o que seria sacrificado e comunicar isso antes de aceitar o
prazo — nunca absorver o corte silenciosamente.

## 8. Quebrar spec grande em lotes antes de construir
Para qualquer spec extensa recebida, propor o critério de fase e o plano de lotes antes do
primeiro commit — seguindo a regra de ouro do projeto.

## 9. Atualizar a documentação viva
Garantir que `context/decisions.md` e `context/roadmap.md` reflitam qualquer decisão nova ou
dívida registrada — a documentação é o instrumento de coordenação central deste projeto.

## 10. Revisitar periodicamente
Repetir a auditoria de consistência e o rastreio de dívida em intervalos regulares, não apenas uma
vez por entrega grande.
