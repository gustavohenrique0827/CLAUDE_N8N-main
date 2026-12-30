# Produto — JARVIS

## O produto, definido em uma frase

Um sistema operacional de IA multi-agente que dá a Gustavo um único ponto de conversa (JARVIS
CORE) capaz de rotear para qualquer especialista da estrutura executiva da G-TECH, mais uma
interface web própria para conversar, ver e monitorar esse sistema.

## Usuário

Um único usuário: Gustavo Henrique. Não há personas múltiplas, não há segmentação de usuário —
toda decisão de produto é otimizada para a forma como ele especificamente trabalha (prompt dumps
grandes, dois modos de vida — empresarial e pessoal — no mesmo assistente). Ver [[business]] para
o contexto da empresa por trás.

## Superfícies do produto

1. **Chat via N8N** (canal original) — qualquer cliente de chat que fale com o webhook do
   JARVIS CORE.
2. **`jarvis-os/`** (interface oficial) — esfera holográfica, voz, chat completo, dashboard
   operacional, painéis por diretor. Ver [[architecture]] e [[design-system]].

## Fluxos-chave já implementados

- **Conversa direta**: usuário fala com JARVIS CORE, que decide se responde diretamente ou
  delega (handoff "fale com o CTO" ou fan-out "reúna a diretoria").
- **Painel por diretor** (`jarvis-os/`): rota que conversa com um diretor específico, reusando o
  mesmo padrão de delegação do JARVIS CORE em vez de duplicar lógica.
- **Dashboard operacional**: contagem de workflows ativos/inativos e última execução (N8N REST
  API), KPIs e linhas recentes do Axis (Supabase), status de sessão do WAHA — sempre como
  `DataState<T>`, nunca fabricado.
- **Briefing diário autônomo**: entrega proativa via WhatsApp (WAHA) às 8h, sem input do usuário.

## Fluxos planejados, não implementados

Ver [[roadmap]] para a lista completa com bloqueios (Memory System, CRM Intelligence com dado
próprio, monitoramento proativo real, RAG sobre documentos, etc.) e [[vision]] para a visão de
produto de longo prazo ("Autonomous Company").

## Princípio de produto não negociável

**Honestidade de estado sobre completude aparente.** Um agente ou painel que diz "ainda não
tenho acesso a isso" é sempre a escolha certa sobre fabricar uma resposta plausível. Isso está
implementado tecnicamente (`DataState<T>` no dashboard) e é esperado como princípio de prompt em
todo agente novo — ver a seção "ESTADO ATUAL" já usada nos agentes de inteligência de dados em
[[architecture]] como referência de tom.

## Métricas de sucesso do produto (como Gustavo mede se está funcionando)

Não existe hoje instrumentação formal de analytics de uso do JARVIS — isso é, em si, uma lacuna
conhecida (não confundir com o Marketing/Product Intelligence do roadmap, que é sobre dado do
negócio, não sobre uso do próprio JARVIS). Ao propor uma feature nova, considerar se vale a pena
também propor como medir se ela está sendo útil, mas sem assumir que instrumentação já existe.
