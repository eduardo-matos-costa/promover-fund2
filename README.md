# Promover Fundamental II · BNCC (White-Label · Instâncias Isoladas)

Plataforma web/PWA de apoio escolar para o **Ensino Fundamental II (6º ao 9º ano)** alinhada à **BNCC**, operada no modelo **1 Repo-Base + N Instâncias Isoladas** (`ESCOLA_FIXA=true`) para rodar com **custo fixo R$ 0** (**Cloudflare Pages Free + Supabase Free**).

A própria **Promover** atua como instância #1 (`promover`), e cada nova escola parceira recebe seu próprio projeto Supabase Free e projeto Cloudflare Pages conectado a **este mesmo repositório** — isolamento físico total (LGPD) com 1 único `git push` para atualizar todas.

> **Estado atual:** `v1.0.3` (`?v=0.5.3`) — UI, visual e documentação 100% alinhados ao modelo **1 Repo-Base + N Instâncias Isoladas** em https://promover-fund2.pages.dev, com Lotes 1–2 aprovados e Lotes 3–8 em produção contínua pelo OpenAI Codex em `conteudo/`.

---

## Como começar (para humanos e IAs)

1. Leia [`AGENTS.md`](./AGENTS.md) *(regras inegociáveis)*.
2. Leia [`agente.md`](./agente.md) *(arquitetura, papéis e Relatório Diagnóstico)*.
3. Leia [`ESPECIFICACAO_CONTEUDO.md`](./ESPECIFICACAO_CONTEUDO.md) *(formato BNCC, SVGs, 15 questões e deltas)*.
4. Leia [`BANCO_DE_DADOS.md`](./BANCO_DE_DADOS.md) *(tabelas, RLS, Edge Functions e limites gratuitos)*.
5. Consulte [`GUIA_VISUAL.md`](./GUIA_VISUAL.md) e as **16 pranchas** em `docs/design/` *(comece pelas Mobile-First **`09`–`13`, `16`** + `01`)*.
6. Para operação diária da escola e onboarding, use [`docs/MANUAL_ESCOLA.md`](./docs/MANUAL_ESCOLA.md).
7. Siga [`ROADMAP_EXECUCAO.md`](./ROADMAP_EXECUCAO.md) *(etapas 0 a 5)*.

## Validar e empacotar para Cloudflare Pages Free

```powershell
# Validar contrato, conteúdo BNCC, segurança e sincronia ?v=
node scripts/validar.js

# Testar o build estático seguro (gera dist/ usando js/config-cloud.js local)
node scripts/build-pages.js --local
```

> Na Cloudflare Pages Free, configure `build_command = node scripts/build-pages.js`, `destination_dir = dist` e as variáveis públicas `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ESCOLA_PADRAO` e `ESCOLA_FIXA=true` *(em instâncias dedicadas a 1 escola)*. Para subir uma nova escola isolada sem clonar o repositório, siga [`docs/PROVISIONAR_ESCOLA.md`](./docs/PROVISIONAR_ESCOLA.md). Nunca envie `service_role`.

## Estrutura de pastas

```text
promover-fund2/
├── AGENTS.md                     # Regras obrigatórias para agentes de IA
├── agente.md                     # Manual técnico de arquitetura e produto
├── ESPECIFICACAO_CONTEUDO.md     # Contrato JSON BNCC + SVGs + 15 questões + Delta
├── BANCO_DE_DADOS.md             # Schema ER, RLS, Edge Functions e consumo Free
├── GUIA_VISUAL.md                # Sistema visual "Caderno Vivo BNCC" e tokens CSS
├── CODEX_TRABALHO.md             # Trava de escopo segura para o OpenAI Codex (só conteúdo)
├── PLANO_CONTEUDO_BNCC.md        # Grade curricular fechada (Lotes 1 e 2 · 72 assuntos)
├── ROADMAP_EXECUCAO.md           # Plano de execução (Etapas 0–5) e prompts prontos
├── RASTREABILIDADE.md            # Requisitos (RF/RNF/SEC), ADRs e versões
├── README.md                     # Visão geral do projeto
├── docs/
│   ├── MANUAL_ESCOLA.md          # Kit de onboarding para coordenação, professor e admin
│   ├── PROVISIONAR_ESCOLA.md     # Guia 1 Repo-Base + N Instâncias Isoladas (~10 min)
│   └── design/                   # 16 pranchas PNG (09–13, 16 Mobile-First + 14–15 Gestão + 01–08)
├── _headers                      # Cabeçalhos de segurança e cache da Cloudflare Pages Free
├── index.html / professor.html / escola.html / admin.html
├── manifest.json / manifest-prof.json / sw.js
├── .gitignore                    # Ignora segredos, dist/, caches e node_modules
├── css/                          # Estilos Mobile-First e variáveis white-label
├── js/                           # Módulos client-side (zero libs externas)
│   └── config-cloud.example.js   # Modelo público de configuração Supabase
├── img/
│   ├── logo-promover-claro.svg   # Marca-mãe Promover (clara)
│   ├── logo-promover-escuro.svg  # Marca-mãe Promover (escura)
│   ├── icon.svg / icon-*.png     # Ícone F1 Aluno (Hexágono 6 áreas BNCC)
│   └── icon-prof.svg / *-prof*   # Ícone F1 Professor (com selo ✓)
├── conteudo/
│   ├── mapa-bncc.json            # 6 áreas × 4 séries × 4 bimestres (Ceará)
│   ├── exemplo/
│   │   └── ef07-mat-b1-01.exemplo.json  # Assunto modelo completo (15 questões + SVG)
│   └── ef06/ ef07/ ef08/ ef09/   # Conteúdo oficial por série (a produzir por lote)
├── supabase/
│   ├── schema.sql                # Schema Postgres multi-tenant + RLS + RPC + Seed
│   └── functions/                # Edge Functions (Etapa 1+)
├── .github/workflows/
│   └── keepalive-supabase.yml    # Ping automático a cada 4 dias (evita pausa 7 dias Free)
└── scripts/
    ├── build-pages.js            # Empacotador seguro dist/ para Cloudflare Pages Free
    ├── provisionar-escola.js     # Gerador de roteiro p/ nova instância isolada
    ├── restaurar-backup.js       # Validador (--dry-run) e restore de backup .json
    └── validar.js                # Validador permanente de QA, contratos e versão ?v=
```

## Regra de ouro

Este repositório é **privado** e totalmente independente de **`ciclo2`** (Promover ENEM). Nunca copie segredos nem misture bancos de dados entre os dois projetos.
