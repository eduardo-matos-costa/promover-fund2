# ROADMAP_EXECUCAO.md — Plano em Etapas (`promover-fund2`)

> Cada etapa termina com `node scripts/validar.js` → `"status": "OK"` e um commit limpo em `main`.

---

## Etapa 0 — Blueprint e Repositório Base *(CONCLUÍDA — `v0.1.0-blueprint`)*
- [x] Estrutura de pastas criada e isolada de `ciclo2`.
- [x] Marca-mãe Promover copiada para `img/`.
- [x] Documentação completa (`AGENTS.md`, `agente.md`, `ESPECIFICACAO_CONTEUDO.md`, `BANCO_DE_DADOS.md`, `ROADMAP_EXECUCAO.md`, `RASTREABILIDADE.md`).
- [x] `supabase/schema.sql` pronto (multi-tenant, schema `private`, RLS, trigger, RPC, seed Escola #1 `promover`).
- [x] `conteudo/mapa-bncc.json` e exemplo completo `conteudo/exemplo/ef07-mat-b1-01.exemplo.json` (15 questões + SVG).
- [x] `scripts/validar.js` executável e aprovado.
- [x] Repositório privado `eduardo-matos-costa/promover-fund2` criado no GitHub.
- [x] Guia visual Mobile-First (`GUIA_VISUAL.md`) com Mapa de Rotas, Estados de UI e **16 pranchas PNG** de referência (`docs/design/01-*.png` .. `16-*.png`).

---

## Etapa 1 — Infraestrutura Supabase + Login sem E-mail *(CONCLUÍDA — `86c1c12`)*
**Entregas:**
1. [x] Novo projeto **Supabase Free** (`sa-east-1` São Paulo, `yowucenrhmwscpfolwyq`) exclusivo para `promover-fund2`.
2. [x] `supabase/schema.sql` executado com seed da Escola #1 (`promover`).
3. [x] `Allow new users to sign up` desligado em Authentication.
4. [x] Conta do `super_admin` criada e promovida em `public.perfis`.
5. [x] 5 Edge Functions publicadas: `auth-aluno` (`verify_jwt: false`), `admin-promover`, `gerenciar-escola`, `gerenciar-turma` e `salvar-delta` (`verify_jwt: true`).
6. [x] `js/config-cloud.js` local criado (fora do Git) a partir de `js/config-cloud.example.js`.

**Critério de pronto:** login do aluno (`promover` + usuário + senha, sem e-mail) e login do `super_admin` validados ao vivo; advisors sem alertas críticos (apenas `auth_leaked_password_protection`, exclusivo do plano Pro).

---

## Etapa 2 — Shell White-Label + Painéis (`super_admin`, Coordenação e Professor) *(CONCLUÍDA — `177673e`)*
> **Referência visual obrigatória (Mobile-First):** `GUIA_VISUAL.md` + pranchas **`09`, `11`, `14`, `15`** e `01` primeiro; depois expansão desktop (`02`, `03`, `07`).

**Entregas:**
1. [x] `index.html`, `escola.html` (Coordenação), `professor.html`, `admin.html`, `manifest.json`, `manifest-prof.json` e `sw.js`.
2. [x] `css/style.css` com variáveis CSS white-label (`--escola-primaria`, `--escola-destaque`, `--escola-fundo`) e flag `exibir_promover`.
3. [x] Cadastro de turmas (`6º A`… `9º D`), professores e importação de alunos em lote (CSV) com senhas iniciais e Cartões QR.
4. [x] Atribuição de tarefas por bimestre/turma (`tarefas_turma`).

**Critério de pronto:** Escola #1 (`Promover`) ativa, turmas/alunos sem e-mail e branding white-label validados.

---

## Etapa 3 — Motor do Aluno + 15 Questões + Relatório Diagnóstico *(CONCLUÍDA — `f8c4522`)*
> **Referência visual obrigatória (Mobile-First):** `GUIA_VISUAL.md` + pranchas mobile **`12`, `16`, `10`, `13`, `11`** primeiro; depois expansão desktop/A4 (`04`, `05`, `06`, `07`).

**Entregas:**
1. [x] Leitor de assunto mesclando `Base Oficial (Cloudflare)` + `Delta da Escola (Supabase)`.
2. [x] Renderização segura de teoria + SVGs didáticos + Dicas rápidas + frações verticais `[[frac:NUM|DEN]]` + `questoes[].svg` + 15 questões (`A–D` fixas, motivo do erro opcional).
3. [x] **Relatório Diagnóstico Final** completo (4 faixas SAEB/SPAECE, raio-x 5/6/4, barras amigáveis sem código BNCC, pré-requisito, impressão A4/PDF e resumo copiável para pais no WhatsApp).
4. [x] **Mapa de Calor BNCC** no painel do professor e da coordenação usando `diagnosticos_assuntos`.
5. [x] Sincronização otimista via `salvar_progresso_aluno` (`SECURITY INVOKER`) + cache local isolado por `<escola_slug>:<user_id>`.

**Critério de pronto:** fluxo completo validado ponta a ponta com persistência no Supabase e Mapa de Calor no painel do professor.

---

## Etapa 4 — Editor do Professor (Delta + Upload WebP) *(CONCLUÍDA — `fd27f59`)*
> **Referência visual obrigatória:** `GUIA_VISUAL.md` + prancha `08` em `docs/design/`.

**Entregas:**
1. [x] Interface **"Personalizar para minha escola"** para professores/coordenadores (`teoria_patches`, restaurar original, upload WebP `<= 150 KB` / `1200 px`, `questoes_editadas`, `questoes_ocultas` e `questoes_adicionadas`).
2. [x] Cache inteligente por `versao` do delta (zero egresso repetido).
3. [x] Bucket `escola-assets` no Supabase Storage com policies RLS por `escola_id`.

**Critério de pronto:** professor altera teoria/questão e adiciona imagem; aluno vê imediatamente com isolamento multi-escola.

---

## Etapa 5 — Publicação Cloudflare Pages Free + Auditoria Pré-Piloto + Onboarding *(CONCLUÍDA — `v1.0.0-piloto` / `?v=0.5.0`)*
**Entregas:**
1. [x] **Lotes 1 e 2** (1º Bimestre · 6º–9º ano, 72 assuntos, 1.080 questões oficiais) aprovados e validados (`ccc7cec`). *(Lotes 3–8 em produção contínua pelo OpenAI Codex em `conteudo/`.)*
2. [x] `_headers` (segurança + cache Cloudflare Pages) e empacotador seguro `scripts/build-pages.js` gerando `dist/` apenas com runtime público e `js/config-cloud.js` via variáveis de ambiente.
3. [x] PWA refinado (`manifest.json`, `manifest-prof.json`, `sw.js` `v0.5.0`, ícones `F1` separados `any`/`maskable`), meta tags mobile e trava de sincronia `?v=` em `scripts/validar.js`.
4. [x] Hardening `public.salvar_progresso_aluno` → `SECURITY INVOKER` + auditoria `get_advisors` (`performance`: 0 lints).
5. [x] Kit de Onboarding em [`docs/MANUAL_ESCOLA.md`](./docs/MANUAL_ESCOLA.md) (coordenação, professor, CSV/QR, Editor Delta, backup semanal `.json` e lembrete de pausa 7 dias).
6. [x] Auditoria E2E completa (`admin.html` → `escola.html` → `professor.html` → `index.html`) e publicação na **Cloudflare Pages Free** (`promover-fund2`).

---

## Prompt pronto para iniciar a Etapa 1 na próxima semana

> Abra a pasta `promover-fund2` no Antigravity e envie:
>
> ```text
> Leia AGENTS.md, agente.md, ESPECIFICACAO_CONTEUDO.md, BANCO_DE_DADOS.md, GUIA_VISUAL.md (Mobile-First: pranchas 09–13, 16 + 01 primeiro, depois 02–08, 14–15 em docs/design/) e ROADMAP_EXECUCAO.md.
> Confirme que entendeu todas as regras inegociáveis (custo R$ 0, isolamento total de ciclo2, login sem e-mail para menores, delta por escola, 4 bimestres fixos, 15 questões A–D).
> Vamos iniciar a Etapa 1 do ROADMAP_EXECUCAO.md: preparar as 5 Edge Functions (auth-aluno, admin-promover, gerenciar-escola, gerenciar-turma, salvar-delta) e me guiar passo a passo na criação do novo projeto Supabase Free e execução do supabase/schema.sql.
> ```
