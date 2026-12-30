# Template: Serviço Backend (`jarvis-os/backend`)

Use ao extrair lógica reutilizável do backend Express para um módulo de serviço — ex: um cliente
dedicado para chamar o N8N, o Axis, ou o WAHA, consumido por múltiplas rotas. O serviço nunca
decide nada com IA (isso é do N8N); ele só encapsula a chamada externa e o mapeamento para
`DataState<T>`.

```typescript
// backend/src/services/{{nome-do-servico}}.ts
import axios from 'axios';
import { logger } from '../logger';
import type { DataState } from '@jarvis/shared';

interface {{NomeDoServico}}Config {
  baseUrl: string;
  apiKey: string; // vem de process.env, nunca hardcoded
}

export class {{NomeDoServico}} {
  constructor(private config: {{NomeDoServico}}Config) {}

  async {{metodo}}({{args}}): Promise<DataState<{{TipoDeRetorno}}>> {
    if (!this.config.baseUrl || !this.config.apiKey) {
      return { status: 'unavailable', data: null };
    }

    try {
      const response = await axios.{{get|post}}(
        `${this.config.baseUrl}/{{caminho}}`,
        {{body se aplicável,}}
        {
          headers: { {{header-de-auth}}: this.config.apiKey },
          timeout: {{ms, nunca infinito}},
        }
      );
      return { status: 'live', data: response.data, fetchedAt: new Date().toISOString() };
    } catch (err) {
      logger.error({ err: {{err sem incluir apiKey}} }, '{{nome-do-servico}} {{metodo}} failed');
      return { status: 'error', data: null, error: 'upstream_unavailable' };
    }
  }
}

// Instanciado uma vez a partir de env vars, nunca com segredo literal no código
export const {{nomeDaInstancia}} = new {{NomeDoServico}}({
  baseUrl: process.env.{{ENV_VAR_URL}} ?? '',
  apiKey: process.env.{{ENV_VAR_KEY}} ?? '',
});
```

## Checklist antes de considerar pronto
- [ ] `baseUrl`/`apiKey` vêm de `process.env`, nunca hardcoded ou logados.
- [ ] Retorno sempre `DataState<T>`, nunca o dado cru nem uma exceção não tratada.
- [ ] `unavailable` explícito quando a integração não está configurada — não confundir com `error`.
- [ ] Timeout definido explicitamente em toda chamada de rede.
- [ ] Consumido por rota(s) via `templates/api.md`, nunca duplicado inline em múltiplas rotas.
