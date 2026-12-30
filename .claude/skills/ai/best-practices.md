# Best Practices — AI Engineer / Prompt Engineer

1. **System prompt separado de instrução de turno.** Persona, limites e "ESTADO ATUAL" (o que o
   agente realmente tem acesso) vivem no system prompt; a pergunta do usuário nunca deveria
   precisar repetir essas regras. Ver `[[../../templates/prompt]]` e o padrão real usado nos
   agentes do JARVIS.
2. **Declarar explicitamente o que não está conectado.** Um agente que diz "ainda não tenho
   acesso a X" é sempre preferível a um que finge — princípio central deste projeto (ver
   `[[../../context/product.md]]`).
3. **Testar com adversarial prompting antes de confiar.** Tentar quebrar o próprio prompt
   (injeção, jailbreak, pedido fora de escopo) antes de considerar pronto.
4. **Poucos exemplos bem escolhidos > muitos exemplos redundantes** em few-shot — exemplos
   redundantes consomem contexto sem melhorar a generalização.
5. **Temperatura baixa para tarefas determinísticas**, mais alta apenas quando criatividade é o
   objetivo explícito — nunca usar alta temperatura "por padrão".
6. **Versionar prompt como código.** Mudança de system prompt de um agente em produção (ex: CFO
   AI) é uma mudança de comportamento — documentar como decisão, não editar silenciosamente.
7. **Medir antes de trocar de modelo.** Upgrade de modelo por achismo de "vai ficar melhor" sem
   comparação lado a lado é desperdício de custo e risco de regressão silenciosa.
8. **Separar raciocínio de saída estruturada** quando a saída alimenta outro sistema — usar
   parser de saída estruturada em vez de regex sobre texto livre.
9. **Colocar a instrução mais importante no início e no fim do prompt** (efeito de primazia e
   recência) para prompts longos.
10. **Nunca colocar segredo ou credencial dentro do prompt** — nem mesmo em exemplo — o modelo
    pode ecoar de volta em contextos inesperados.
