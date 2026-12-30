# Examples — Voice AI

## 1. Wake-word como melhor esforço, nunca único caminho (caso real do `jarvis-os/`)
A wake-word "Jarvis" pode parar sozinha após silêncio, exige aba aberta, e consome rede (o
reconhecimento do Chrome é via nuvem). **Por quê é bem desenhado**: desligada por padrão, sempre
com botão de microfone manual disponível — ver `[[../../context/stack.md]]`.

## 2. Ruim vs. bom — suporte de navegador
**Ruim**: prometer "funciona em qualquer navegador" sem testar. **Bom**: documentar
explicitamente que STT funciona bem em Chrome/Edge, não funciona no Firefox, é inconsistente no
Safari — e garantir que o chat por texto funciona em qualquer navegador como alternativa
completa.

## 3. Streaming de resposta falada vs. não-streaming
O modo `responseMode: streaming` do N8N é historicamente inconsistente em nós LangChain
community (ver `[[../../context/stack.md]]`). Decisão correta: modo padrão não-streaming
confiável, streaming como opt-in com fallback automático — não forçar streaming "porque parece
mais moderno" sem validar robustez.

## 4. Indicação de estado clara
Usuário precisa saber se o sistema está "ouvindo", "processando" ou "falando" — ambiguidade de
estado em voz gera repetição desnecessária de fala ou interrupção no momento errado.
