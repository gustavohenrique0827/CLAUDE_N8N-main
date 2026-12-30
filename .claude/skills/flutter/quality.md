# Quality — Flutter

## Critérios mensuráveis

- **Jank**: sem frames acima de 16ms (60fps) em interações principais, medido via DevTools —
  qualquer dropped frame recorrente em lista/scroll é um bug de performance, não um detalhe.
- **Cobertura de teste de widget** nos fluxos críticos (login, submissão de formulário, navegação
  principal) — não cobertura total, mas os caminhos que quebram o app se falharem.
- **Tamanho do app (APK/IPA)** dentro de um orçamento definido — dependências desnecessárias
  inflam o tamanho sem benefício.
- **Tempo de cold start** medido em dispositivo real de gama média, não só emulador/topo de linha.
- **Zero warnings de `flutter analyze`** em código novo.

## Sinais de excelência

- Widget reconstruído apenas quando o dado que ele exibe muda de verdade (verificável no
  DevTools Performance tab).
- Estado de erro e loading tratados explicitamente em toda tela que depende de rede.
- Código organizado por feature (não por tipo de arquivo) em apps de médio/grande porte.

## O que NÃO é excelência

- App que "funciona no emulador" sem nunca ter sido testado em device real de gama média.
- Gerenciamento de estado sofisticado aplicado a uma tela simples que não precisava dele.
