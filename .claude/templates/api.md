# Template: Rota do Backend (`jarvis-os/backend`)

Use ao criar uma rota nova em `@jarvis/backend` (Express), seguindo `workflows/new-api.md`. O
contrato de tipos (`Request`/`Response`) deve ser espelhado em `packages/shared` antes de
implementar — este template cobre o arquivo de rota em si.

```typescript
// {{caminho}}/routes/{{nome-da-rota}}.ts
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { logger } from '../logger'; // pino
import type { DataState } from '@jarvis/shared';

const router = Router();

// 1. Contrato de entrada — nunca confiar em tipagem TS sozinha para dado de rede
const {{nome}}RequestSchema = z.object({
  {{campo}}: z.string(),
});

// 2. Handler — relay puro; nenhuma lógica de IA aqui (isso vive no N8N)
router.{{get|post}}('/{{caminho-da-rota}}', async (req: Request, res: Response) => {
  const parsed = {{nome}}RequestSchema.safeParse(req.{{body|query}});
  if (!parsed.success) {
    return res.status(400).json({ error: 'invalid_request', details: parsed.error.flatten() });
  }

  try {
    const upstream = await {{chamada ao N8N / Axis / WAHA}};

    // 3. Envelopar em DataState<T> — nunca devolver o dado cru de fonte externa
    const result: DataState<{{TipoDeRetorno}}> = {
      status: 'live',
      data: upstream,
      fetchedAt: new Date().toISOString(),
    };
    return res.json(result);
  } catch (err) {
    logger.error({ err }, '{{nome-da-rota}} failed'); // nunca logar segredo
    const result: DataState<{{TipoDeRetorno}}> = {
      status: 'error',
      data: null,
      error: 'upstream_unavailable',
    };
    return res.status(502).json(result);
  }
});

export default router;
```

## Checklist antes de considerar pronto
- [ ] Tipo em `packages/shared` reflete exatamente este shape.
- [ ] Toda entrada validada via `zod`.
- [ ] Toda saída de fonte externa é `DataState<T>` (`live | stale | error | unavailable`).
- [ ] Nenhum segredo (`N8N_API_KEY`, `AXIS_SUPABASE_ANON_KEY`, `WAHA_API_KEY`) logado ou devolvido.
- [ ] Rota atrás do middleware de autenticação, se expõe dado sensível.
