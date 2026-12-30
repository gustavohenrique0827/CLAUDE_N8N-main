# Examples — Legal Advisor

## 1. Isolamento de dado como requisito legal, não só técnico
A separação entre o projeto Supabase Axis (dado interno G-TECH) e Target-Agrotech-CRM (dado de
cliente) — ver `[[../../context/decisions.md]]`, decisão D3 — não é só boa arquitetura, é
obrigação legal/contratual de não misturar dado de clientes diferentes.

## 2. Ruim vs. bom — responsabilidade de agente autônomo
**Ruim**: agente de IA decide e executa ação irreversível (ex: cancelar contrato, enviar
cobrança) sem supervisão humana. **Bom**: agente prepara a ação e aguarda confirmação explícita —
ver a regra do `CLAUDE.md` raiz sobre nunca executar ação irreversível sem confirmação.

## 3. LGPD em automação de vertical sensível
`[[../healthcare/SKILL]]` já aplica minimização de dado por exigência prática — o General
Counsel/Legal Advisor é quem formaliza essa exigência como requisito legal explícito, não apenas
bom senso técnico.

## 4. Contrato como registro de expectativa
`contracts`/`proposals` no Axis servem como registro formal do que foi prometido — um Legal
Advisor revisaria se a automação entregue corresponde ao que está juridicamente registrado.
