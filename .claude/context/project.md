# Projeto — CLAUDE_N8N / G-TECH AI OS (JARVIS)

## O que é este repositório

`CLAUDE_N8N` é o diretório de trabalho onde Claude Code constrói e mantém o **G-TECH AI OS**,
codinome **JARVIS** — um sistema operacional de IA multi-agente para a empresa **G-TECH SOLUÇÕES
DIGITAIS**, de propriedade de **Gustavo Henrique** (CEO). O sistema roda inteiramente sobre uma
instância N8N self-hosted (`https://automacao-target-n8n.vr4mar.easypanel.host`), orquestrado via
o N8N MCP, e é acessado por uma interface web própria (`jarvis-os/`) construída neste mesmo
diretório.

Não é um projeto de software genérico: é a infraestrutura de operação de uma empresa real, com
dados reais (financeiro, projetos, leads) em produção. Erros aqui têm custo de negócio, não
apenas técnico.

## As duas entregas deste repositório

1. **A inteligência (N8N)** — 24+ workflows ativos/planejados hospedados no N8N, prefixados
   `[G-TECH AI OS] ...`. Todo o raciocínio de IA vive aqui. Ver [[architecture]] para o mapa
   completo de hierarquia e IDs de workflow.
2. **A interface (`jarvis-os/`)** — aplicação web full-stack (React + Node/Express/Socket.io) que
   dá a Gustavo uma esfera holográfica, voz, chat e dashboards operacionais para conversar com o
   JARVIS CORE e ver o estado real da empresa. **Nunca executa lógica de IA por conta própria** —
   é relay puro para o webhook do N8N. Ver [[stack]] para detalhes técnicos.

## Quem usa isto

Um único usuário: Gustavo Henrique, CEO da G-TECH. Não há multi-tenancy, não há outros usuários
autenticados no `jarvis-os/` (auth por token único). Isso está refletido em decisões técnicas
reais (sessão única, sem RBAC) — não adicione complexidade multi-usuário sem pedido explícito.

## Estado atual (checar [[roadmap]] para o detalhe vivo)

- Diretoria Executiva completa (10 agentes C-level) e 11 Gerências táticas já construídas e
  wired como ferramentas do JARVIS CORE.
- `jarvis-os/` com build/typecheck limpos localmente; ainda não deployado (falta preencher
  `.env`, ativar o workflow JARVIS CORE no N8N, e seguir `DEPLOY_EASYPANEL.md`).
- Módulos "100%" da visão (Memory System, Autonomous Agent System, Knowledge Engine, etc.) têm
  spec recebida do usuário mas **não estão construídos** — são roadmap, não trabalho pendente
  para começar sem confirmação.

## Regra de ouro deste projeto

Gustavo envia specs completas em "prompt dumps" grandes (às vezes com um bloco "PROMPT MASTER")
descrevendo um estado-alvo idealizado. Isso **não é um pedido implícito para construir tudo
agora** — é para ser capturado como visão/roadmap e confirmado módulo a módulo antes de
implementar. Ver [[decisions]] e a memória `feedback-confirm-before-consolidation`. Da mesma
forma, workflows de mensageria (WhatsApp/e-mail) só disparam para o número/conta do próprio
Gustavo, nunca em broadcast, salvo autorização explícita — ver `feedback-no-broadcast-without-authorization`.
