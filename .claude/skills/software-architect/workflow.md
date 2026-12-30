# Workflow — Software Architect

## 1. Entender o problema real
Reler o pedido original sem assumir a primeira interpretação. Ler `[[../../context/project.md]]`,
`[[../../context/architecture.md]]` e `[[../../context/decisions.md]]` para não propor algo que
já foi decidido ou descartado (ex: consolidar os workflows do JARVIS em um só já foi avaliado e
rejeitado — ver decisão D1 em `context/decisions.md`).

## 2. Levantar restrições reais antes de desenhar
Identificar restrições de plataforma (N8N não permite Agent chamando Agent como tool — força o
padrão sub-workflow), de dado (isolamento Axis vs. Target-Agrotech-CRM), e de produto
(honestidade de estado, `DataState<T>`). Uma arquitetura que ignora uma restrição real será
refeita mais tarde a um custo maior.

## 3. Gerar 2-3 alternativas antes de escolher
Nunca desenhar a primeira ideia como única opção. Esboçar ao menos duas abordagens plausíveis e
listar o trade-off de cada uma (ex: chamada direta `toolWorkflow` vs. barramento Redis pub/sub —
ver decisão D5).

## 4. Escrever a decisão antes de implementar
Se a decisão for estrutural, ela vira uma entrada em `[[../../context/decisions.md]]` ou um ADR
completo (`[[../../templates/adr]]`) — contexto, decisão, porquê — antes do primeiro commit.

## 5. Validar com o menor experimento possível
Preferir um spike pequeno e descartável a uma implementação completa quando a incerteza é alta.

## 6. Implementar incrementalmente
Quebrar a mudança em passos que mantêm o sistema funcional a cada etapa — nunca deixar o sistema
quebrado entre commits.

## 7. Revisar contra os critérios de qualidade
Usar `[[quality]]` e `[[checklist]]` antes de considerar pronto.

## 8. Comunicar a decisão
Resumir a decisão para quem mantém o sistema — no contexto deste projeto, isso é o próprio
Gustavo; ser direto sobre trade-offs aceitos, não só sobre o resultado.
