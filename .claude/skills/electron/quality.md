# Quality — Electron

## Critérios mensuráveis
- Zero acesso do renderer a API Node.js sem passar pelo `preload`/`contextBridge`.
- 100% dos updates aplicados apenas após verificação de assinatura bem-sucedida.
- Tempo de inicialização do app dentro de um orçamento definido (usuário não espera mais que
  o razoável para uma ferramenta desktop).
- Tamanho do instalador dentro de um orçamento definido, sem dependência supérflua.

## Sinais de excelência
- Um pentest básico (tentar acessar `require` do renderer) falha porque o isolamento está
  corretamente configurado.
- App se comporta de forma nativa e consistente em cada plataforma-alvo (atalhos, menu,
  notificação).
- Crash em produção é visível via relatório, não descoberto por reclamação de usuário.

## O que NÃO é excelência
- App que "funciona" mas com `nodeIntegration` habilitado por conveniência de desenvolvimento
  esquecido em produção.
- Update automático sem nenhuma verificação de integridade.
