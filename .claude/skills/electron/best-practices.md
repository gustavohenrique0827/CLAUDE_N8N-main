# Best Practices — Electron

1. **`contextIsolation: true` sempre**, sem exceção, mesmo em protótipo.
2. **`preload` como única ponte** entre main e renderer, com API explícita e mínima.
3. **Segredo só no processo main** — nunca serializado para o renderer.
4. **Validar todo payload IPC** no processo que o recebe, como se viesse de fonte não confiável.
5. **Auto-update assinado e com fallback** caso a verificação falhe (nunca aplicar update não
   verificado).
6. **Testar em cada plataforma-alvo real** antes de lançar, não só na de desenvolvimento.
7. **Monitorar tamanho do pacote final** — dependência desnecessária é custo permanente de
   download/update para todo usuário.
8. **CSP restritiva no conteúdo carregado**, mesmo sendo um app "confiável" — defesa em
   profundidade.
9. **Crash reporting desde o primeiro release** — sem isso, bug em produção é invisível.
10. **Separar processo de UI de processo de trabalho pesado** (usar `utilityProcess`/worker
    quando uma tarefa bloquearia a interface).
