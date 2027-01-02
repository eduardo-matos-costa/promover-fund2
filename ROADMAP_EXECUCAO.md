# ROADMAP_EXECUCAO.md — Plano em Etapas (`promover-fund2`)

> Cada etapa termina com `node scripts/validar.js` → `"status": "OK"` e um commit limpo em `main`.

---

## Pendências Ativas do Piloto Promover (Checklist do Dono)

- [ ] **Limpeza física QA (30s):** rodar no SQL Editor do Supabase (`yowucenrhmwscpfolwyq`) `delete from auth.users where email in ('qa.admin.etapa5@promover.local', 'aluno.qa5@promover.aluno.promover.local');` *(contas já banidas e arquivadas)*.
- [ ] **Professores reais (`escola.html`):** cadastrar os docentes da Promover e vincular às turmas criadas (`6º A`, `7º A`, `8º A`, `9º A` · 2027).
- [ ] **Alunos reais via CSV sem e-mail (`escola.html`):** enviar/importar a lista das 4 turmas e imprimir/entregar os **Cartões QR**.
- [ ] **Primeiras Tarefas da Semana (`professor.html`):** ativar os assuntos iniciais do 1º Bimestre em `6º A`–`9º A`.
- [ ] **Rotina operacional Free:** testar o 1º **Backup Global `.json`** em `admin.html` (agendar toda sexta) e manter lembrete da pausa de 7 dias do Supabase Free.
- [ ] **Revisão contínua do Codex (Lotes 3–8):** auditar visualmente (frações `[[frac:]]` + `questoes[].svg`) e commitar/publicar cada mini-lote fechado.
- [ ] **Privacidade do GitHub:** alternar `eduardo-matos-costa/promover-fund2` de `Public` para `Private` antes de abrir para escolas parceiras externas.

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

## Ondas Futuras (Pós-Piloto)

1. **`v1.0.1`–`v1.0.3` — Hardening, `ESCOLA_FIXA` & Alinhamento *(CONCLUÍDAS — `?v=0.5.3`)*:** paginação `.range()` em `backup_global` e `relatorio_turma` (com filtro de bimestre), fluxo **"Alterar minha senha"**, upload direto de logo WebP em `escola.html` (com logo no preview ao vivo), header `360px`, filtro `arquivado`, reimpressão de Cartões QR, keepalive multi-instância anti-pausa de 7 dias, `scripts/restaurar-backup.js`, **modelo 1 Repo-Base + N Instâncias Isoladas (`ESCOLA_FIXA=true`, login de 2 campos, `scripts/provisionar-escola.js`, `docs/PROVISIONAR_ESCOLA.md`)** e alinhamento completo de UI e documentação.
2. **`v1.1` — Conteúdo 100% + Piloto Real Promover:** concluir Lotes 3–8 (288/288 assuntos · 4.320 questões) com o OpenAI Codex, validar 2–4 semanas com as 4 turmas reais (`6º A`–`9º A`), fechar o repositório para `Private` e conectar domínio próprio na Cloudflare Pages Free.
3. **`v1.2` — Diferenciais "Fecha-Contrato" para Escolas Parceiras:** painel macro da coordenação comparando turmas e Top 5 habilidades BNCC críticas em PDF A4, Simulado Bimestral integrado (formato SAEB/SPAECE), Modo Projetor para sala de aula e monitor de cotas/backups no `admin.html`.
4. **`v2.0` — Escala Comercial & Ecossistema Promover:** ponte pedagógica 9º ano → Promover ENEM (`ciclo2`, mantendo isolamento técnico total), escola Sandbox `demo` para apresentações comerciais ao vivo (White-Label instantâneo) e gatilho financeiro claro para eventual upgrade ao Supabase Pro.
