# Anti-Patterns — Mobile Strategy

1. **Escolher nativo puro por padrão** sem avaliar se Flutter/RN atende — dobra custo de
   manutenção sem necessidade real.
2. **Prometer push notification sem infraestrutura de backend confirmada.** Correção: validar
   capacidade real antes de comunicar ao cliente/usuário.
3. **Ignorar tempo de revisão de loja no planejamento** — Apple/Google podem levar dias;
   lançamento sem essa margem gera atraso de expectativa.
4. **Testar só em emulador/dispositivo topo de linha** — esconde problema de performance real em
   device de gama média, que é a maioria do público.
5. **Solicitar permissão excessiva** ("por via das dúvidas") — aumenta atrito de instalação e
   risco de rejeição em loja.
6. **Deep link não mapeado** para fluxos externos (notificação, link de WhatsApp) — usuário cai
   na home em vez do contexto esperado.
7. **PWA descartada sem avaliação** quando o caso de uso não precisa de recurso nativo — custo
   menor ignorado por hábito de "todo app precisa estar na loja".
8. **Sem plano de atualização forçada** para versões com bug crítico de segurança.
