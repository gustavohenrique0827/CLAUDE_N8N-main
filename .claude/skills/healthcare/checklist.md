# Checklist — Healthcare Specialist

## Antes de desenhar
- [ ] Processo administrativo (não clínico) claramente delimitado.
- [ ] Dado mínimo necessário identificado para cada comunicação (minimização de dado).

## Durante o desenho
- [ ] Nenhuma mensagem automatizada expõe diagnóstico ou dado clínico sensível desnecessário.
- [ ] Controle de acesso ao dado de saúde revisado com rigor extra (RLS + filtro hardcoded).
- [ ] Nenhum agente de IA emite opinião ou decisão clínica.

## Antes de ativar
- [ ] Testado que mensagens automatizadas não vazam dado sensível.
- [ ] Validado com o cliente (clínica) antes de produção.

## Pós-ativação
- [ ] Auditoria periódica de privacidade das comunicações automatizadas.
