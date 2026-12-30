# Resources — Electron

## Referências internas
- `[[../security/SKILL]]` — princípios de segurança aplicados ao contexto desktop.
- `[[../frontend/SKILL]]`, `[[../react/SKILL]]` — a camada de UI dentro do renderer.
- `[[../../context/architecture.md]]` — padrão de "segredo só no processo com privilégio"
  já usado no backend do `jarvis-os/`, análogo ao processo main do Electron.

## Ferramentas
- `electron-builder` ou `electron-forge` para empacotamento multiplataforma.
- `electron-updater` para auto-update assinado.
- `contextBridge`/`ipcMain`/`ipcRenderer` para comunicação seguro entre processos.

## Leitura de referência
- Documentação oficial de segurança do Electron ("Security" na doc oficial) — checklist mantido
  pelo próprio time do projeto.
- OWASP Electron security cheat sheet.
