# Examples — Motion Design

## 1. Esfera holográfica reagindo a volume de microfone
A esfera R3F central do `jarvis-os/` muda de comportamento visual conforme volume de
microfone, modo e humor (ver `[[../../context/architecture.md]]`). **Por quê é bom exemplo**: o
movimento comunica estado real do sistema, não é decoração — o usuário sabe, olhando, que o
JARVIS está "ouvindo" ou "processando".

## 2. Ruim vs. bom — transição de painel
**Ruim**: fade genérico de 300ms aplicado em toda transição, sem relação com a importância da
mudança. **Bom**: transição rápida (150ms) para trocas frequentes de baixo impacto, mais
elaborada para mudanças de contexto maior (ex: entrar em um painel de diretor).

## 3. `prefers-reduced-motion` respeitado
Usuário com sensibilidade a movimento configurada no sistema operacional deveria ver a mesma
informação sem a animação completa (crossfade simples em vez de movimento complexo).

## 4. Animação como feedback de erro
Um estado `error` no dashboard (`DataState<T>`) pode usar uma pequena animação (shake sutil,
pulso) para chamar atenção sem ser irritante — desde que a intensidade seja proporcional à
gravidade do problema.
