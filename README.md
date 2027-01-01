# Promover Fundamental II · BNCC (Multi-Escola)

Plataforma web/PWA de apoio escolar para o **Ensino Fundamental II (6º ao 9º ano)** alinhada à **BNCC**, projetada desde o dia 1 como **multi-escola (white-label)** para rodar com **custo fixo R$ 0** (**Cloudflare Pages Free + Supabase Free**).

A própria **Promover** atua como **Escola #1** para validação com alunos presenciais antes da adoção por escolas parceiras (cada escola usa sua própria logo, cores, turmas e personalizações de conteúdo).

> **Estado atual:** `v0.1.0-blueprint` — toda a arquitetura, governança, schema SQL, contratos BNCC, exemplo completo (15 questões + SVG) e validador estão prontos para o início da implementação (Etapa 1).

---

## Como começar (para humanos e IAs)

1. Leia [`AGENTS.md`](./AGENTS.md) *(regras inegociáveis)*.
2. Leia [`agente.md`](./agente.md) *(arquitetura, papéis e Relatório Diagnóstico)*.
3. Leia [`ESPECIFICACAO_CONTEUDO.md`](./ESPECIFICACAO_CONTEUDO.md) *(formato BNCC, SVGs, 15 questões e deltas)*.
4. Leia [`BANCO_DE_DADOS.md`](./BANCO_DE_DADOS.md) *(tabelas, RLS, Edge Functions e limites gratuitos)*.
5. Consulte [`GUIA_VISUAL.md`](./GUIA_VISUAL.md) e as **16 pranchas** em `docs/design/` *(comece pelas Mobile-First **`09`–`13`, `16`** + `01`)*.
6. Siga [`ROADMAP_EXECUCAO.md`](./ROADMAP_EXECUCAO.md) *(etapas 0 a 5 e prompts prontos)*.

## Validar a integridade do projeto

```powershell
node scripts/validar.js
```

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
│   └── design/                   # 16 pranchas PNG (09–13, 16 Mobile-First + 14–15 Gestão + 01–08)
├── .gitignore                    # Ignora segredos, caches e node_modules
├── css/                          # Estilos globais e variáveis white-label (Etapa 2+)
├── js/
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
└── scripts/
    └── validar.js                # Validador permanente de QA e contratos
```

## Regra de ouro

Este repositório é **privado** e totalmente independente de **`ciclo2`** (Promover ENEM). Nunca copie segredos nem misture bancos de dados entre os dois projetos.
