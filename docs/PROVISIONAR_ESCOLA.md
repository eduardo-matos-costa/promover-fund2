# Provisionamento de Nova Escola Isolada (`1 Repo-Base + N Instâncias`)

> **Modelo oficial (`ADR-11`):** em vez de clonar o repositório em várias contas GitHub (o que quebra atualizações de código e lotes do Codex), mantemos **1 único repositório-base (`promover-fund2`)** e subimos **1 instância isolada** (Supabase próprio da escola + projeto Cloudflare Pages próprio) para cada escola parceira.

```text
1 Repositório Git (promover-fund2: código + 288 assuntos BNCC)
   ├── Cloudflare Pages: promover-fund2.pages.dev     ──► Supabase da Promover
   ├── Cloudflare Pages: promover-fund2-sol.pages.dev ──► Supabase do Colégio Sol
   └── Cloudflare Pages: promover-fund2-x.pages.dev   ──► Supabase da Escola X
```

**Benefícios diretos:**
- **Isolamento físico total (LGPD):** cada escola tem seu próprio banco, storage, backup e URL.
- **1 único `git push` atualiza todas as escolas:** novos lotes BNCC do Codex e correções chegam automaticamente sem retrabalho.
- **Login de 2 campos (`ESCOLA_FIXA=true`):** o aluno entra apenas com **Usuário + Senha** (sem precisar digitar código da escola).
- **100% dentro dos Termos de Uso:** cada escola parceira é dona da própria conta Supabase Free (e cada escola ganha cota cheia: `500 MB` DB, `1 GB` Storage, `5 GB/mês` egress).

---

## Passo a Passo (~10 minutos por escola)

### 1. Criar o Supabase Free na conta da própria escola
1. Peça para a escola criar uma conta gratuita em https://supabase.com/dashboard com o e-mail institucional dela e adicionar você como membro da organização durante o setup.
2. Crie um novo projeto Free na região **`sa-east-1` (São Paulo)**.
3. Em **Authentication → Sign In / Providers**, desligue **`Allow new users to sign up`**.
4. Anote apenas:
   - **Project URL** (`https://<PROJECT_REF>.supabase.co`)
   - **Publishable / Anon Key** *(nunca copie a chave secreta/service_role para o front-end)*

### 2. Gerar o roteiro automático pronto
Rode localmente (zero alterações remotas, apenas imprime os comandos exatos):

```powershell
node scripts/provisionar-escola.js `
  --slug colegio-sol `
  --nome "Colégio Sol" `
  --primaria "#1D2A44" `
  --destaque "#FFD23F" `
  --fundo "#FBF7EF" `
  --supabase-url "https://<PROJECT_REF>.supabase.co" `
  --anon-key "<PUBLISHABLE_ANON_KEY>"
```

### 3. Aplicar schema, seed e Edge Functions no Supabase da escola
1. Cole e execute [`supabase/schema.sql`](../supabase/schema.sql) no **SQL Editor** do novo projeto.
2. Execute o SQL de seed gerado pelo script (etapa `1)`).
3. Crie a conta do 1º `super_admin` / `coordenador` em `auth.users` + `public.perfis`.
4. Publique as 5 Edge Functions (comandos prontos da etapa `2)` do script):
   - `auth-aluno` (`--no-verify-jwt`)
   - `admin-promover`, `gerenciar-escola`, `gerenciar-turma`, `salvar-delta` (`verify_jwt: true`)

### 4. Subir novo projeto na Cloudflare Pages Free (MESMO repo)
Na sua conta Cloudflare (pode hospedar várias escolas na mesma conta Free):
1. Crie um novo projeto Pages conectado ao **mesmo repositório `eduardo-matos-costa/promover-fund2`**.
2. Preencha:
   - **Project name:** `promover-fund2-<slug>`
   - **Production branch:** `main`
   - **Build command:** `node scripts/build-pages.js`
   - **Output directory:** `dist`
3. Adicione as **4 variáveis de ambiente** (em **Production** e **Preview**):
   - `SUPABASE_URL` = `https://<PROJECT_REF>.supabase.co`
   - `SUPABASE_ANON_KEY` = `<PUBLISHABLE_ANON_KEY>`
   - `ESCOLA_PADRAO` = `<slug>`
   - `ESCOLA_FIXA` = `true`

### 5. Ativar o keepalive anti-pausa (7 dias)
Adicione 1 linha no bloco `INSTANCES` de [`.github/workflows/keepalive-supabase.yml`](../.github/workflows/keepalive-supabase.yml):

```text
https://<PROJECT_REF>.supabase.co|<slug>
```

### 6. Checklist rápido de entrega para a escola
- [ ] Abrir `https://promover-fund2-<slug>.pages.dev/` e confirmar **login de 2 campos** (`1. Usuário ou matrícula` e `2. Senha ou PIN`).
- [ ] Em `escola.html`, enviar a logo da escola (compressão automática WebP ≤ 150 KB).
- [ ] Criar as turmas (`6º`–`9º`), cadastrar professores e importar os alunos via CSV sem e-mail (Cartões QR já saem sem linha redundante de código da escola).
- [ ] Passar o [`MANUAL_ESCOLA.md`](./MANUAL_ESCOLA.md) para a coordenação.
