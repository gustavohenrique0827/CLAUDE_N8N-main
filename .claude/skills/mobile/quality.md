# Quality — Mobile Strategy

## Critérios mensuráveis
- Decisão de stack documentada com o critério usado (não "porque sim") — rastreável como uma
  entrada de decisão (ver `[[../../templates/adr]]`).
- App testado em pelo menos um dispositivo de gama média real por plataforma antes do
  lançamento.
- Taxa de crash em produção abaixo de um limiar aceitável, monitorada continuamente.
- Tempo entre release e disponibilidade nas lojas dentro do esperado (folga de revisão
  considerada no planejamento).

## Sinais de excelência
- A escolha de stack é justificável e revisitável se o requisito mudar.
- Nenhuma promessa de feature (push, deep link) feita sem confirmação de infraestrutura real.
- Usuário em rede/dispositivo modesto tem experiência aceitável, não só quem tem o aparelho mais
  recente.

## O que NÃO é excelência
- App nativo duplicado (iOS+Android) para um caso de uso que não precisava de performance nativa
  extrema.
- Feature de push/notificação anunciada e depois descoberta como não funcional em produção.
