# Examples — Mobile Strategy

## 1. Escolher entre nativo, Flutter e React Native
Cenário: cliente da G-TECH pede um app de agendamento simples com poucas telas. **Ruim**:
começar por Swift+Kotlin nativo dobrando o esforço de desenvolvimento sem necessidade de
performance nativa extrema. **Bom**: avaliar Flutter (ver `[[../flutter/SKILL]]`) primeiro para
esse perfil de app — cobre as duas plataformas com uma base de código, com performance suficiente
para o caso de uso.

## 2. PWA como alternativa mais barata
Para um MVP que só precisa de acesso via navegador com alguma capacidade offline, uma PWA pode
resolver sem publicação em loja — economiza tempo de aprovação e manutenção de duas builds
nativas.

## 3. Push notification como decisão de infraestrutura, não só de UI
Antes de prometer push notification a um cliente, confirmar que o backend tem capacidade real de
enviar (APNs/FCM configurado) — nunca prometer uma capacidade que ainda não existe, mesmo
princípio de honestidade usado no `jarvis-os/` (`[[../../context/product.md]]`).

## 4. Deep linking para automação disparada por WhatsApp
Como o projeto já usa WAHA para WhatsApp, um app mobile que recebe notificação/link de uma
automação deveria usar deep link para abrir a tela certa, não só abrir o app na home.
