# Anti-Patterns — Voice AI

1. **Wake-word como único gatilho, sem botão manual.** Correção: sempre oferecer ativação manual.
2. **Prometer suporte universal de navegador sem testar.** Correção: documentar limitação real por
   navegador (ex: Firefox sem STT via Web Speech API).
3. **Ignorar estado de erro de reconhecimento.** Sintoma: app trava silenciosamente quando o
   microfone não capta nada. Correção: timeout e mensagem clara.
4. **Forçar streaming de resposta sem validar robustez** do provedor/infraestrutura. Correção:
   modo não-streaming como padrão confiável, streaming como opt-in com fallback.
5. **Sem indicação de estado visual** — usuário não sabe se está sendo ouvido.
6. **Processar áudio em servidor quando não é necessário**, aumentando latência e custo
   desnecessariamente.
7. **Testar só em ambiente silencioso** — quebra em uso real com ruído de fundo.
8. **Voz como único canal de acesso a uma funcionalidade crítica**, sem equivalente por texto.
