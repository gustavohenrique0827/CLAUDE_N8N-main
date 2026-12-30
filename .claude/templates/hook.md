# Template: Custom Hook React (`jarvis-os/frontend`)

Use ao extrair lógica de estado/efeito reutilizável entre componentes do frontend — ex: conexão de
socket, polling de um endpoint de dashboard, controle de sessão de voz. Se o hook busca dado de
fonte externa via o backend, ele devolve `DataState<T>`, igual a qualquer outro caminho de dado
externo no `jarvis-os/`.

```typescript
// frontend/src/hooks/use{{NomeDoHook}}.ts
import { useEffect, useState, useCallback } from 'react';
import type { DataState } from '@jarvis/shared';

export function use{{NomeDoHook}}({{args}}): {
  data: DataState<{{TipoDeDado}}>;
  refetch: () => void;
} {
  const [data, setData] = useState<DataState<{{TipoDeDado}}>>({
    status: 'unavailable',
    data: null,
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/{{caminho}}');
      if (!res.ok) {
        setData({ status: 'error', data: null, error: `http_${res.status}` });
        return;
      }
      const json: DataState<{{TipoDeDado}}> = await res.json();
      setData(json); // backend já envelopou em DataState<T> — o hook não reinventa isso
    } catch {
      setData({ status: 'error', data: null, error: 'network_error' });
    }
  }, [{{deps}}]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, refetch: fetchData };
}
```

## Checklist antes de considerar pronto
- [ ] O hook consome uma rota do backend (`templates/api.md`), nunca N8N/Axis/WAHA diretamente.
- [ ] `data` é sempre `DataState<T>` — nenhum estado local "cru" escapando esse contrato.
- [ ] Erro de rede tratado (`catch`), não deixado subir como exceção não capturada no componente.
- [ ] Se o hook é usado por mais de um componente, ele vive em `hooks/`, não duplicado inline.
