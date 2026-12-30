# Anti-Patterns — Electron

1. **`nodeIntegration: true` no renderer.** Sintoma: XSS vira RCE (acesso total ao sistema).
   Correção: `contextIsolation` + `preload` com API mínima.
2. **Segredo/token armazenado ou acessível no processo renderer.** Correção: manter no processo
   main, análogo ao princípio do backend do `jarvis-os/`.
3. **Auto-update sem verificação de assinatura.** Correção: usar mecanismo de update assinado
   (ex: `electron-updater`).
4. **IPC sem validação no processo main** — confiar cegamente no payload vindo do renderer.
   Correção: tratar toda mensagem IPC como entrada não confiável.
5. **Empacotar com dependências de desenvolvimento incluídas** — infla o tamanho do app
   desnecessariamente.
6. **Assumir paridade de comportamento entre plataformas** sem testar em cada uma.
7. **Múltiplas janelas sem gestão clara de ciclo de vida** — vazamento de processo/memória.
8. **Ignorar CSP no conteúdo carregado**, abrindo espaço para injeção de script remoto.
