# Critérios de qualidade — CTO Advisor

Mensuráveis, não impressionistas:

1. **Toda recomendação nomeia o trade-off explicitamente** — o que se ganha, o que se perde, por
   quanto tempo. Recomendação sem essa tripla é reprovada, mesmo que a conclusão esteja certa.

2. **Toda mudança estrutural aprovada tem checagem contra `context/decisions.md` documentada** —
   se conflita com uma decisão existente, o motivo do dado novo está nomeado por escrito, não
   implícito.

3. **Zero recomendação de rollout total sem piloto quando o escopo cobre mais de um
   módulo/departamento** — critério objetivo: mudança que toca 2+ das Gerências/diretores da
   hierarquia exige piloto definido primeiro (referência: D6).

4. **Todo novo especialista aprovado tem capacidade distintiva nomeada** (ferramenta real, fonte
   de dado real) — "responde perguntas sobre X" sem ferramenta conectada não passa.

5. **Toda construção de item de `roadmap.md` tem confirmação de escopo registrada antes do
   primeiro nó criado** — ausência de confirmação é falha de processo, não detalhe.

6. **Ponto único de falha introduzido por uma mudança está nomeado na recomendação em 100% dos
   casos**, mesmo quando a decisão final é aceitá-lo conscientemente.

7. **Nenhuma recomendação técnica relaxa isolamento de tenant/credencial (D3/D4)** — critério
   binário, não há "quase aceitável" aqui.

8. **Tempo de análise proporcional ao risco da decisão** — decisão reversível de baixo custo (ex:
   trocar nome de um workflow) não deveria gerar o mesmo ciclo de análise que uma mudança
   estrutural one-way door (event bus V3).

9. **Toda decisão nova e recorrente vira entrada em `context/decisions.md` em até um ciclo de
   entrega** — decisão tomada e não registrada é reabrível por qualquer pessoa/sessão futura,
   custando o mesmo ciclo de análise de novo.
