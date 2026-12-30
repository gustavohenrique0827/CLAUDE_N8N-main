# Examples — Electron

## 1. Segredo vive só no processo main, nunca no renderer
Padrão análogo ao `jarvis-os/backend`, que é o único lugar com segredos no stack web deste
projeto (ver `[[../../context/architecture.md]]`). Em Electron, o mesmo princípio se traduz em:
API key/token só existe no processo main; o renderer (UI) nunca tem acesso direto a `fs`,
`child_process` ou rede com credencial.

## 2. Ruim vs. bom — IPC
**Ruim**: `nodeIntegration: true` no `BrowserWindow`, expondo Node.js inteiro ao renderer —
qualquer script injetado (XSS) ganha acesso ao sistema de arquivos. **Bom**:
`contextIsolation: true` + `preload` script expondo uma API mínima e tipada via
`contextBridge.exposeInMainWorld`, com o processo main validando cada chamada.

## 3. Auto-update assinado
Um app desktop que se atualiza sozinho sem verificar assinatura do pacote é um vetor de ataque
de supply chain — sempre usar atualização assinada e verificada (ex: `electron-updater` com
assinatura de código).

## 4. Empacotamento multiplataforma sem assumir paridade de UX
Atalhos de teclado, comportamento de menu e notificação nativa diferem entre Windows/macOS/
Linux — testar em cada plataforma-alvo, não assumir que funciona igual.
