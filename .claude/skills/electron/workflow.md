# Workflow — Electron

## 1. Definir fronteira de responsabilidade main/renderer
O que precisa de acesso a sistema (main) vs. o que é puramente interface (renderer).

## 2. Configurar segurança desde o início
`contextIsolation: true`, `nodeIntegration: false`, CSP — nunca "configurar depois".

## 3. Desenhar a API do `preload`
Mínima, explícita, cada função validada no lado main.

## 4. Implementar a UI no renderer
Como uma aplicação web comum, sem acesso direto a Node.js.

## 5. Implementar lógica sensível no main
Segredos, acesso a sistema de arquivos, rede autenticada.

## 6. Configurar auto-update assinado
Antes do primeiro release, não depois.

## 7. Testar em cada plataforma-alvo
Empacotamento, atalhos, comportamento nativo.

## 8. Configurar crash reporting e validar contra `[[checklist]]`
