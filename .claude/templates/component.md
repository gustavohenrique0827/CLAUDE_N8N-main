# Template: Componente React (`jarvis-os/frontend`)

Use ao criar um componente novo em `@jarvis/frontend`, seguindo `workflows/new-screen.md` quando o
componente é uma tela inteira, ou isoladamente para um componente menor dentro de uma tela já
existente. Todo dado de fonte externa passa por `DataState<T>` — sem exceção por tamanho do
componente.

```tsx
// frontend/src/components/{{Categoria}}/{{NomeDoComponente}}.tsx
import { FC } from 'react';
import type { DataState } from '@jarvis/shared';

interface {{NomeDoComponente}}Props {
  data: DataState<{{TipoDeDado}}>;
  {{outraProp}}: {{tipo}};
}

export const {{NomeDoComponente}}: FC<{{NomeDoComponente}}Props> = ({ data, {{outraProp}} }) => {
  switch (data.status) {
    case 'live':
      return <div className="{{classes-tailwind}}">{{render com data.data}}</div>;
    case 'stale':
      return (
        <div className="{{classes-tailwind}} opacity-75">
          {{render com data.data}}
          <span className="text-xs text-amber-500">dado em cache</span>
        </div>
      );
    case 'error':
      return <p className="text-sm text-red-400">Não foi possível carregar {{descrição}}.</p>;
    case 'unavailable':
      return <p className="text-sm text-neutral-500">{{descrição}} ainda não configurado(a).</p>;
  }
};
```

## Checklist antes de considerar pronto
- [ ] Os 4 estados de `DataState<T>` renderizados explicitamente — nenhum caminho devolve um
      número/texto fabricado.
- [ ] Tipos vindos de `packages/shared`, sem duplicação local.
- [ ] Estilo via Tailwind consistente com `context/design-system.md`.
- [ ] Acessível: contraste, foco visível, navegável por teclado (`[[../skills/accessibility/SKILL]]`).
- [ ] Sem chamada direta a N8N/Axis/WAHA — o componente só recebe dado já resolvido pelo backend.
