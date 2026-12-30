# Checklist — Electron

## Segurança (antes de qualquer outra coisa)
- [ ] `contextIsolation: true` habilitado.
- [ ] `nodeIntegration: false` no renderer.
- [ ] `preload` expõe apenas API mínima necessária via `contextBridge`.
- [ ] Nenhum segredo/credencial acessível pelo renderer.
- [ ] CSP (Content Security Policy) configurada para o conteúdo carregado.

## Durante o desenvolvimento
- [ ] IPC validado nos dois lados (main valida payload recebido do renderer).
- [ ] Processos main/renderer com responsabilidade clara e documentada.
- [ ] Atualização automática configurada com verificação de assinatura.

## Antes de empacotar
- [ ] Testado nas plataformas-alvo reais (não só a de desenvolvimento).
- [ ] Tamanho do pacote revisado (dependências desnecessárias removidas).
- [ ] Ícone, menu e atalhos nativos por plataforma revisados.

## Pós-lançamento
- [ ] Canal de auto-update monitorado.
- [ ] Crash reporting configurado.
