# Best Practices — ERP Specialist

1. **Fonte única de verdade para todo dado compartilhado entre módulos.**
2. **Mapear dependência real entre módulos antes de automatizar.**
3. **Consistência transacional** — tratar falha parcial explicitamente, com alerta.
4. **Nunca duplicar dado sem sincronização garantida.**
5. **Isolamento de tenant mantido através de todos os módulos.**
6. **Automatizar processo entre módulos** que hoje depende de passo manual sujeito a
   esquecimento.
7. **Testar cenário de falha parcial** antes de considerar a integração pronta.
8. **Monitorar divergência entre módulos** continuamente, não só na implementação inicial.
