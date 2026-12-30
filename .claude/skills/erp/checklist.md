# Checklist — ERP Specialist

## Antes de desenhar
- [ ] Módulos envolvidos e suas dependências reais mapeados.
- [ ] Fonte única de verdade identificada para todo dado compartilhado.

## Durante o desenho
- [ ] Nenhum dado duplicado entre módulos sem sincronização garantida.
- [ ] Consistência transacional considerada (o que acontece se um módulo falha no meio do
  processo).
- [ ] Isolamento de tenant mantido entre módulos.

## Antes de ativar
- [ ] Cenário de falha parcial testado — sistema alerta, não fica inconsistente silenciosamente.
- [ ] Testado com dado real controlado ponta a ponta.

## Pós-ativação
- [ ] Divergência entre módulos monitorada periodicamente.
