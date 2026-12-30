# Examples — QA

## 1. "Build limpo" não é "testado"

**Ruim**: `npm run build` passa nos três workspaces e a mudança é declarada "testada" — mas build
limpo só prova ausência de erro de tipo/sintaxe, nada sobre comportamento em tempo de execução.
**Bom**: além do build, um smoke test manual força um upstream inacessível (N8N desligado, Axis
sem resposta) e confirma que o dashboard mostra `status: "error", data: null` — nunca um número
fabricado. **Por quê importa**: é exatamente o comportamento que D8
([[../../context/decisions]]) exige, e é o tipo de regressão que passaria despercebido só com
build limpo.

## 2. Ativar workflow sem `n8n_test_workflow`

**Ruim**: `n8n_validate_workflow` não acusa erro estrutural, e o workflow é ativado direto.
Validação estrutural não prova que o Agent responde como esperado com dado real, nem que o
caminho de erro (ex: OpenAI fora do ar) produz uma saída aceitável. **Bom**: depois da validação
estrutural, rodar `n8n_test_workflow` ou uma execução manual com um caso de teste representativo
(pergunta típica de negócio) e um caso de erro (dependência indisponível) antes de considerar
pronto para ativação — que ainda assim exige confirmação explícita do usuário
([[../../checklists/deploy]]).

## 3. Por que `DataState<T>` é o primeiro candidato a teste automatizado

O `jarvis-os/` não tem suite hoje. Entre todo o código, a lógica de `DataState<T>` é a que mais
provavelmente quebra silenciosamente (um upstream lento vira "parece live mas está desatualizado")
e cujo bug tem o maior custo de confiança — o princípio de produto é justamente nunca mostrar
número fabricado (D8). **Priorização correta**: escrever primeiro um teste unitário que simula
cada uma das 4 transições (`live`→`stale`, upstream indisponível →`error`, sem conexão configurada
→`unavailable`) antes de qualquer teste de componente de UI que não carregue esse risco.

## 4. Teste dependente de rede real

**Ruim**: um teste (hipotético, a ser escrito) chama a API real do N8N/Axis para validar o
comportamento do backend — passa ou falha dependendo se a instância está no ar naquele momento,
não do código em si. **Bom**: mockar a chamada HTTP na fronteira (ex: `axios` interceptado) para
testar a lógica do backend isoladamente, reservando a chamada real para um smoke test manual
separado e explicitamente rotulado como dependente de ambiente.

## 5. Corrigir bug sem teste de regressão

**Ruim**: um bug é corrigido (ex: `DataState<T>` retornando `live` quando deveria retornar
`stale`) e o fix é validado só reproduzindo manualmente uma vez. **Bom**: o fix vem acompanhado de
um teste que reproduz exatamente a condição do bug — garantindo que uma regressão futura seja
pega automaticamente, não dependente de alguém lembrar de testar manualmente de novo.

## 6. QA manual ignorando estados não-felizes do dashboard

**Ruim**: o roteiro de teste manual do dashboard só verifica que os números aparecem quando tudo
está funcionando (`live`). **Bom**: o roteiro inclui deliberadamente desconectar/derrubar um
upstream e confirmar que o estado correspondente (`stale`/`error`/`unavailable`) aparece
corretamente na UI — sem isso, a garantia central do produto (D8) nunca é de fato verificada.
