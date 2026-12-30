# Checklist — Voice AI

## Antes de implementar
- [ ] Navegadores/plataformas-alvo listados com limitação real de cada um documentada.
- [ ] Fallback manual (botão) desenhado junto com o recurso automático, não depois.
- [ ] Comportamento de erro de reconhecimento definido (timeout, silêncio, ruído).

## Durante a implementação
- [ ] Indicação visual de estado (ouvindo/processando/falando) implementada.
- [ ] Latência de resposta medida e dentro do aceitável para conversação.
- [ ] Wake-word (se houver) desligada por padrão, com botão manual sempre visível.

## Antes de entregar
- [ ] Testado em ambiente ruidoso real, não só silêncio de escritório.
- [ ] Testado em cada navegador/plataforma-alvo real.
- [ ] Alternativa por texto/botão cobre 100% do que a voz cobre.

## Pós-entrega
- [ ] Limitação conhecida comunicada ao usuário de forma clara (não escondida).
- [ ] Taxa de erro de reconhecimento monitorada se houver instrumentação.
