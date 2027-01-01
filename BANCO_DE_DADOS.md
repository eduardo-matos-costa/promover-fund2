# BANCO_DE_DADOS.md — Schema Multi-Tenant, RLS, Edge Functions e Orçamento Free

> O SQL oficial executável está em [`supabase/schema.sql`](./supabase/schema.sql).  
> Este projeto exige um **NOVO projeto Supabase Free** (região `sa-east-1` — São Paulo), **100% separado** do Supabase de `ciclo2` (Promover ENEM).

---

## 1. Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    escolas ||--o{ turmas : possui
    escolas ||--o{ perfis : vincula
    escolas ||--o{ conteudo_deltas : personaliza
    turmas ||--o{ turma_professores : tem
    perfis ||--o{ turma_professores : leciona
    turmas ||--o{ perfis : matricula_aluno
    turmas ||--o{ tarefas_turma : recebe
    perfis ||--o{ progresso_alunos : salva
    perfis ||--o{ diagnosticos_assuntos : gera
    turmas ||--o{ diagnosticos_assuntos : agrega

    escolas {
        uuid id PK
        text slug UK
        text nome
        text logo_url
        text cor_primaria
        text cor_destaque
        text cor_fundo
        boolean exibir_promover
        boolean ativa
    }
    turmas {
        uuid id PK
        uuid escola_id FK
        int serie
        text nome
        int ano_letivo
        boolean ativa
    }
    perfis {
        uuid user_id PK
        uuid escola_id FK
        uuid turma_id FK
        text role
        text nome
        text usuario_login
        text email_contato
        text status_acesso
    }
    conteudo_deltas {
        uuid id PK
        uuid escola_id FK
        text assunto_id
        int versao
        jsonb delta_json
    }
    tarefas_turma {
        uuid id PK
        uuid escola_id FK
        uuid turma_id FK
        text assunto_id
        int bimestre
        date prazo
    }
    progresso_alunos {
        uuid user_id PK
        uuid escola_id FK
        int versao
        text conteudo_hash
        jsonb estado_json
    }
    diagnosticos_assuntos {
        uuid id PK
        uuid escola_id FK
        uuid turma_id FK
        uuid user_id FK
        text assunto_id
        int acertos
        int total
        int faixa
        jsonb por_nivel
        jsonb por_habilidade
        jsonb motivos_erro
    }
```

---

## 2. Segurança e Isolamento Multi-Escola (RLS)

Seguindo as boas práticas oficiais do Supabase Postgres:

- **Schema `private` não exposto pela API:** todas as funções auxiliares (`private.minha_escola_id()`, `private.meu_papel()`, `private.eh_super_admin()`, `private.eh_staff_escola()`, `private.eh_coord_escola()`, `private.professor_da_turma()`) ficam no schema `private` com `SECURITY DEFINER`, `set search_path = ''`, `(select auth.uid())` explícito e `revoke execute` de `PUBLIC` / `anon`.
- **Policies otimizadas:**
  - Sempre usam `TO authenticated` (nunca `auth.role()`).
  - Sempre envolvem funções em `(select ...)` para cache por consulta (5–100× mais rápido).
  - Todas as policies de `UPDATE` têm `USING` **e** `WITH CHECK`.
  - **Índices obrigatórios** em todas as foreign keys e colunas usadas nas policies (`escola_id`, `turma_id`, `user_id`, `assunto_id`).
- **Proteção contra escalação de privilégio:** trigger `public.proteger_colunas_perfil()` impede que qualquer usuário altere seu próprio `role`, `escola_id`, `status_acesso`, `turma_id` ou `usuario_login` via API REST.
- **Sign-up público desligado no Supabase Auth:** `Allow new users to sign up = OFF`. Toda criação de conta passa pelas Edge Functions autorizadas.

---

## 3. Contrato das 5 Edge Functions (a criar na Etapa 1)

| Função | `verify_jwt` | Quem chama | Responsabilidade |
|---|---|---|---|
| `auth-aluno` | `false` *(pública)* | Tela de login do aluno | Recebe `{ escola_slug, usuario, senha }`, resolve `<usuario>@<slug>.aluno.promover.local`, verifica se a escola está `ativa` e autentica devolvendo sessão JWT |
| `admin-promover` | `true` | Painel `super_admin` | Criar/editar/pausar escolas, trocar flag `exibir_promover`, criar primeiro `coordenador`, backup global `.json` |
| `gerenciar-escola` | `true` | `coordenador` / `super_admin` | Editar branding (logo/cores), criar/arquivar turmas, vincular professores em `turma_professores`, cadastrar alunos em lote (sem e-mail) |
| `gerenciar-turma` | `true` | `professor` / `coordenador` | Resetar senha de aluno (gera senha curta temporária), exportar relatório agregado da turma |
| `salvar-delta` | `true` | `professor` / `coordenador` | Valida tamanho e estrutura do `delta_json`, confirma vínculo do usuário à `escola_id`, salva em `conteudo_deltas` incrementando `versao` |

> **Regra:** nenhuma Edge Function aceita `escola_id` vindo do corpo da requisição sem conferir se o usuário autenticado pertence àquela escola (exceto `super_admin`).

---

## 4. Bucket de Storage (Etapa 4)

- Nome: `escola-assets`
- Estrutura de caminhos:
  - Logo da escola: `escola-assets/<escola_id>/logo.webp`
  - Imagem adicionada pelo professor: `escola-assets/<escola_id>/<assunto_id>/<arquivo>.webp`
- Limites recomendados: `file_size_limit = 200 KB` (front-end comprime para `<= 150 KB` WebP), tipos permitidos `image/webp`, `image/png`, `image/jpeg`, `image/svg+xml` *(SVG apenas para logo de escola enviada por coordenador/super_admin)*.

---

## 5. Orçamento estimado no Supabase Free

Limites do plano **Free** (sujeitos à política vigente do Supabase): **500 MB** Postgres · **1 GB** Storage · **5 GB/mês** egress (5 GB uncached).

| Recurso | 1 escola (150 alunos) | 5 escolas (750 alunos) |
|---|---|---|
| Conteúdo oficial BNCC (Cloudflare) | **0 MB** no Supabase | **0 MB** no Supabase |
| `perfis` + `turmas` + `escolas` | ~0,2 MB | ~1 MB |
| `progresso_alunos` (~8 KB/aluno) | ~1,2 MB | ~6 MB |
| `diagnosticos_assuntos` (~0,5 KB × 25 assuntos/aluno) | ~1,9 MB | ~9,5 MB |
| `conteudo_deltas` (~10 KB × 40 assuntos editados/escola) | ~0,4 MB | ~2 MB |
| Imagens WebP (`<= 120 KB`, ~50/escola) | ~6 MB | ~30 MB |
| **Total banco + storage** | **~10 MB** *(~1%)* | **~49 MB** *(~5%)* |

**Regras para manter egress perto de zero:**
1. Checar `versao` remota antes de baixar `estado_json` ou `delta_json` (padrão já validado no `ciclo2`).
2. `tarefas_turma` e `conteudo_deltas` ficam em cache no `localStorage` por escola.
3. Relatórios e gráficos dos professores usam `diagnosticos_assuntos` (números leves), nunca baixam `estado_json` de todos os alunos de uma vez.
4. **Lembrete:** Supabase Free pausa após **7 dias sem uso** e **não tem backup automático** → o `super_admin` deve baixar o backup `.json` semanalmente.
