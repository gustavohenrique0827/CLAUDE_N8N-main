# Workflow: Correção de Bug

## Quando usar

Algo que já funcionava (ou deveria funcionar conforme especificado) está se comportando de forma
incorreta — um agente N8N responde errado ou falha, um dashboard mostra dado errado, o backend
retorna erro, o build quebrou. Se a mudança que você está prestes a fazer não é para corrigir um
comportamento incorreto, você está em `refactoring.md` ou `new-feature.md`, não aqui.

## Pré-requisitos

- Você consegue reproduzir o problema ou tem evidência concreta dele (execução falhada no N8N,
  log do backend, erro de build, print de tela). Nunca "corrija" um bug hipotético.
- Você sabe em qual camada o bug vive: N8N (`n8n_list_executions`/`n8n_get_execution` via MCP),
  `jarvis-os/backend` (logs `pino`), `jarvis-os/frontend` (console do navegador), ou na
  integração entre eles (webhook, credencial, variável de ambiente).

## Passo a passo

1. **Isolar a camada antes de tocar em código.** Pergunta central: o dado errado nasce no N8N
   (agente raciocinou errado, ferramenta retornou algo inesperado, credencial errada) ou nasce em
   `jarvis-os/` (bug de relay, de renderização, de estado)? Misturar as duas investigações é a
   forma mais comum de perder tempo neste projeto.
2. **Reproduzir com a menor entrada possível.**
   - N8N: execute o workflow manualmente via MCP (`n8n_test_workflow`/execução manual) com uma
     entrada mínima que reproduza o erro, nunca direto em produção sem necessidade.
     `n8n_get_execution` mostra o payload real de cada nó — comece pelo primeiro nó com saída
     errada, não pelo sintoma final.
   - `jarvis-os/`: reproduza localmente (`npm run dev:backend` / `npm run dev:frontend`) antes de
     suspeitar do ambiente de deploy — a maioria dos bugs de UI/API reproduz localmente.
3. **Formular uma hipótese sobre a causa raiz**, não sobre o sintoma. Um agente que "responde
   errado" pode ser prompt mal escrito, ferramenta mal configurada, dado da fonte (Axis) vazio ou
   desatualizado, ou modelo alucinando por falta de contexto — cada um tem correção diferente.
4. **Consultar a skill de investigação.** Use `[[../skills/debugging/SKILL]]` para o processo
   sistemático de isolar causa raiz. Se o erro for uma mensagem de validação do N8N
   (`validate_node`/`validate_workflow`), consulte a skill global `n8n-validation-expert` antes
   de assumir que é um bug real — parte dos avisos de validação são falsos positivos conhecidos.
5. **Corrigir a causa, não o sintoma, e nada além disso.** Regra fixa do projeto: uma correção de
   bug não é oportunidade para refatorar código ao redor "já que você está ali" — se a
   refatoração for necessária, ela é uma tarefa separada (`refactoring.md`), comunicada como tal.
6. **Se a correção toca um workflow N8N já ativo em produção** (ex: `Autonomous Daily Briefing`),
   siga a regra de `context/coding-standards.md`: desative antes de editar, edite, valide, e só
   reative depois de confirmar a correção — nunca edite um workflow ativo "ao vivo".
7. **Validar a correção com o mesmo caso mínimo do passo 2**, depois com um caso adjacente para
   garantir que não quebrou um caminho vizinho (ex: corrigir o handoff direto ao CTO sem quebrar
   o fan-out para a diretoria inteira).
8. **Checar efeitos colaterais óbvios**: se o bug envolvia dado do Axis, confirmar que o filtro
   `tenant_id` continua hardcoded (D4) e que a correção não abriu uma exceção nele.
9. **Reportar**: causa raiz encontrada, o que mudou, e como o usuário pode confirmar que o bug
   sumiu (comando, tela, ou pergunta específica para testar o agente).

## Skills envolvidas

- `[[../skills/debugging/SKILL]]` — lidera qualquer bug fix, processo de isolamento de causa raiz.
- `[[../skills/qa/SKILL]]` — desenho do caso de teste mínimo que comprova a correção.
- `[[../skills/backend/SKILL]]` / `[[../skills/react/SKILL]]` — conforme a camada do bug em
  `jarvis-os/`.
- `[[../skills/automation/SKILL]]`, `[[../skills/agents/SKILL]]` — bugs de comportamento de
  agente N8N.
- `[[../skills/security/SKILL]]` — se o bug expôs um segredo, uma credencial, ou um caminho que
  vaza dado de outro tenant.
- Skills globais `n8n-validation-expert`, `n8n-error-handling`, `n8n-expression-syntax` — causa
  raiz comum de bug em workflow N8N é expressão mal escrita ou erro não tratado.

## Critérios de conclusão

- A causa raiz foi identificada e documentada (mesmo que brevemente) no relatório ao usuário —
  não apenas "parei de ver o erro".
- O caso mínimo de reprodução do passo 2 agora passa.
- Nenhum comportamento não relacionado ao bug mudou.
- Se o workflow estava ativo, ele foi reativado após a correção confirmada.
- Se a correção revelou uma decisão arquitetural mal registrada (ex: um assumption errado sobre
  qual credencial Supabase usar), isso foi anotado em `context/decisions.md`.

## Armadilhas comuns

- Investigar um "agente respondendo errado" só pelo prompt, sem checar se a ferramenta
  (`supabaseTool`, `toolWorkflow`) retornou o dado esperado — no JARVIS, boa parte dos "erros de
  raciocínio" são na verdade dado vazio ou tabela ainda sem registro real (várias tabelas do Axis
  existem no schema mas estão vazias hoje).
- Confundir a credencial "Supabase account" (`mtsBMHFu2WxeGRXL`, provavelmente
  Target-Agrotech-CRM) com "Supabase account 2" (`LlnyeTaPkOeKrk1N`, Axis) ao depurar um problema
  de dado — verificar sempre qual credencial o nó com bug está realmente usando.
- Corrigir editando um workflow ativo diretamente sem desativar primeiro.
- Achar que um aviso do `validate_workflow`/`validate_node` é sempre um bug real — checar
  `n8n-validation-expert` primeiro evita "correções" que na verdade pioram o workflow.
- Expandir o escopo da correção para "aproveitar e melhorar" código ao lado — vira uma
  refatoração não comunicada, proibida por `context/coding-standards.md`.
