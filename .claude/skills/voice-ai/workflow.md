# Workflow — Voice AI

## 1. Levantar plataformas-alvo e suas limitações reais
STT/TTS variam significativamente entre Chrome/Edge/Firefox/Safari — testar cada um antes de
prometer.

## 2. Desenhar o fluxo com fallback manual desde o início
Nunca adicionar o botão manual "depois" — ele é parte do design principal.

## 3. Definir tratamento de erro de reconhecimento
Timeout, silêncio, ruído — cada caso com comportamento explícito.

## 4. Implementar indicação de estado
Ouvindo/processando/falando, visível e inequívoco.

## 5. Testar em ambiente ruidoso real e em cada navegador
Não validar só em condição ideal de escritório silencioso.

## 6. Medir latência ponta a ponta
Ajustar se estiver fora do aceitável para conversação.

## 7. Documentar limitação conhecida
Comunicar claramente ao usuário o que funciona e o que não funciona em cada plataforma.
