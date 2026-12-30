# Quality — Code Review

## Critérios mensuráveis

- 100% dos achados de segurança/isolamento classificados como bloqueio, zero aprovado com
  ressalva.
- 100% dos comentários de bloqueio incluem a correção esperada, não apenas a descrição do
  problema.
- 100% das mudanças de workflow N8N passam por `n8n_validate_workflow` antes de qualquer
  aprovação.
- 100% das revisões terminam com decisão explícita (aprovado / aprovado com ressalva nomeada /
  bloqueado), zero terminando em silêncio ou ambiguidade.
- Zero mudança aprovada que contradiga `context/decisions.md` sem justificativa explícita
  registrada.
- Tempo entre entrega da mudança e decisão de revisão proporcional ao risco — mudança de alto
  risco (segurança, produção) revisada antes de mudança de baixo risco (estilo, documentação).

## Sinais de excelência

- Quem recebe a revisão sabe exatamente o que fazer a seguir sem precisar perguntar.
- Nenhum incidente de produção rastreado até um risco que já havia sido identificado (e
  incorretamente aprovado com ressalva) em revisão anterior.
- O tom da revisão é consistentemente técnico, nunca lido como ataque pessoal por quem recebe.

## O que NÃO é excelência

- Revisão que aprova rápido para não travar o fluxo, sem de fato ler a mudança inteira.
- Lista de comentários de estilo extensa em uma mudança que tinha um problema de segurança não
  comentado.
- Decisão de revisão que precisa ser inferida pelo tom, em vez de declarada.
