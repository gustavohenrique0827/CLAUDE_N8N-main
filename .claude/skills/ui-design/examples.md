# Examples — UI Design & Design System

## 1. `DataState<T>` como especificação visual, não só técnica
Cada painel do dashboard `jarvis-os/` precisa de tratamento visual distinto para
`live/stale/error/unavailable` — ver `[[../../context/design-system.md]]`. **Por quê é bom
exemplo**: a regra técnica (nunca dado fabricado) se traduz diretamente em requisito de design
(4 estados visuais obrigatórios), não é só uma preocupação de backend.

## 2. Ruim vs. bom — cor hardcoded
**Ruim**: `color: #1a1a2e` espalhado em vários componentes. **Bom**: token
`--color-background-primary` definido uma vez, usado em todo lugar — mudança de tema exige uma
edição, não uma busca-e-substituição arriscada.

## 3. Esfera holográfica como elemento de identidade
A esfera R3F central não é decoração — ela comunica estado (reage a volume de microfone, modo,
humor). Um elemento visual central do produto deveria sempre carregar informação, não só
estética.

## 4. Consistência de tom dual (empresarial/pessoal)
Se o JARVIS tem dois modos de operação, a interface deveria sinalizar visualmente em qual modo
está — evita ambiguidade sobre "que persona está respondendo agora".
