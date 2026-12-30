# Examples — Strategic Planning & Market Research

## 1. Piloto CMO antes de replicar para 9 departamentos
O JARVIS OS V3 tem escopo de 100+ agentes em 9 departamentos — decisão real foi pilotar CMO
primeiro (ver `[[../../context/roadmap.md]]`). **Por quê é bom planejamento**: valida o padrão
(especialistas + event bus + memória) em um só lugar antes de multiplicar o custo de manutenção
por 9, aprendendo com o piloto antes de escalar.

## 2. Ruim vs. bom — resposta a spec grande
**Ruim**: tratar um prompt dump completo como backlog aprovado e começar a construir tudo.
**Bom**: capturar como roadmap (`[[../../context/roadmap.md]]`), confirmar escopo e sequenciar em
lotes antes de qualquer construção — ver `[[../../context/decisions.md]]`, decisão D9.

## 3. Bloqueio real vs. falta de priorização
Distinguir "Financial Intelligence não construído porque falta dado real conectado" (bloqueio de
infraestrutura) de "não construído porque não foi priorizado ainda" (decisão de sequenciamento)
— os dois exigem tratamento de planejamento diferente.

## 4. Análise competitiva com dado real
Um Robô Pesquisa Comercial/Tecnológica com busca web real (ver `[[../../context/architecture.md]]`)
poderia alimentar análise competitiva com dado real, em vez de suposição sobre concorrentes.
