# RASTREABILIDADE.md — Requisitos, Segurança, Decisões e Versões (`promover-fund2`)

> **Última atualização:** 02/01/2027 · **Versão atual:** `v1.0.3` (`?v=0.5.3`) · **Repositório:** `eduardo-matos-costa/promover-fund2` (`Public` temporário; fechar para `Private` antes de escolas parceiras)

---

## 1. Histórico de versões

| # | Versão | Resumo | Status |
|---|---|---|---|
| 1 | `v0.1.0-blueprint` | Estrutura inicial completa, governança anti-erro para humanos e IAs, `supabase/schema.sql` multi-tenant, `mapa-bncc.json`, exemplo completo `ef07-mat-b1-01` (15 questões + SVG) e `scripts/validar.js` | Base concluída |
| 2 | `main` (`logo-f1`) | Aplicação dos ícones oficiais **F1 ("Hexágono 6 áreas BNCC")** — aluno e professor (`img/icon*.svg`, `192/512` e `apple-touch-icon` `180×180`) prontos para os manifests/HTMLs da Etapa 2 | Concluído |
| 3 | `main` (`design-system`) | Criação do `GUIA_VISUAL.md` ("Caderno Vivo BNCC") e das 8 pranchas PNG iniciais (`01`–`08`) em `docs/design/` | Concluído |
| 4 | `main` (`mobile-first`) | Reforço da arquitetura **Mobile-First real** (`@media min-width`, zona do polegar, bottom-nav aluno/professor) + 3 pranchas mobile dedicadas (`09`–`11`) | Concluído |
| 5 | `main` (`linguagem-aluno`) | Remoção de códigos técnicos BNCC (`EF07MAxx`) e IDs internos da visão do aluno/pais, adotando `titulo_aluno` amigável (pranchas `01`, `03`–`06`, `09`–`11`); códigos mantidos só no painel docente | Concluído |
| 6 | `main` (`cobertura-100`) | Adicionadas pranchas **`12`–`15`** (`Matérias` → `Assunto` → `Abertura`, `Tarefas`, `Boletim`, `Refazer erros`, `CSV + QR`, `escola.html` e `admin.html`) + Mapa Completo de Rotas e Estados de UI em `GUIA_VISUAL.md` | Concluído |
| 7 | `main` (`busca-assuntos`) | Adicionada busca instantânea de assuntos client-side/offline (lupa no `Início` em `03`/`09`, barra fixa em `Matérias` em `12` e nova prancha **`16-mobile-busca-assuntos.png`**) | Concluído |
| 8 | `main` (`codex-ready`) | Análise profunda de UX + preparação segura para o **OpenAI Codex**: `CODEX_TRABALHO.md`, `PLANO_CONTEUDO_BNCC.md` (72 assuntos), `temas_aluno`, 7 novas travas em `scripts/validar.js` | Concluído |
| 9 | `v0.1.0` (`86c1c12`) | Etapa 1: projeto Supabase Free (`yowucenrhmwscpfolwyq`, `sa-east-1`), `schema.sql` aplicado e 5 Edge Functions publicadas | Concluído |
| 10 | `v0.2.0` (`177673e`) | Etapa 2: shell White-Label Mobile-First, login LGPD sem e-mail e painéis `admin.html`, `escola.html` e `professor.html` | Concluído |
| 11 | `v0.3.0` (`f8c4522`) | Etapa 3: motor do aluno, 15 questões, Relatório Diagnóstico, WhatsApp sem código BNCC e sync otimista | Concluído |
| 12 | `v0.4.0` (`fd27f59`) | Etapa 4: Editor Delta do professor, upload WebP `<= 150 KB` e bucket `escola-assets` com policies RLS | Concluído |
| 13 | `v0.4.1` (`ccc7cec`) | Lotes 1 e 2 (72 assuntos · 1º Bimestre) aprovados, grade Lotes 3–8 fechada, frações verticais `[[frac:NUM|DEN]]` e `questoes[].svg` | Concluído |
| 14 | `v1.0.0-piloto` (`?v=0.5.0`) | Etapa 5: `_headers`, `scripts/build-pages.js` → `dist/`, hardening `salvar_progresso_aluno` (`SECURITY INVOKER`), PWA refinado, `docs/MANUAL_ESCOLA.md`, auditoria E2E e deploy Cloudflare Pages Free | Concluído |
| 15 | `v1.0.1` (`?v=0.5.1`) | Onda 1 Hardening: paginação `.range()` em `admin-promover` e `gerenciar-turma` (+ filtro de bimestre), fluxo **Alterar minha senha**, upload direto de logo WebP em `escola.html`, header `360px`, filtro `arquivado`, reimpressão de Cartões QR, keepalive anti-pausa 7 dias e `scripts/restaurar-backup.js` | Concluído |
| 16 | `v1.0.2` (`?v=0.5.2`) | Modelo **1 Repo-Base + N Instâncias Isoladas**: modo `ESCOLA_FIXA` (login de 2 campos sem código da escola + URL/QR limpos), `scripts/provisionar-escola.js`, `docs/PROVISIONAR_ESCOLA.md` e keepalive multi-instância | Concluído |
| 17 | `v1.0.3` (`?v=0.5.3`) | Alinhamento total de UI, visual e docs ao modelo de instância dedicada (`admin.html`/`admin.js`, `.escola-fixa-banner`, preview WL com logo real, `escola.js`/`professor.js`, `AGENTS.md`, `agente.md`, `BANCO_DE_DADOS.md`, `GUIA_VISUAL.md`, `MANUAL_ESCOLA.md`, `README.md` e travas em `scripts/validar.js`) | **Atual** |

---

## 2. Matriz de Requisitos Funcionais (`RF`)

| ID | Requisito | Onde é especificado / implementado | Critério de verificação |
|---|---|---|---|
| `RF-01` | Arquitetura White-Label **1 Repo-Base + N Instâncias Isoladas** (`ESCOLA_FIXA=true`) com escola `promover` na instância #1 | `public.escolas`, `agente.md §3`, `docs/PROVISIONAR_ESCOLA.md` | Concluído (`v1.0.2`/`v1.0.3`) |
| `RF-02` | Flag `exibir_promover` configurável por escola (`true` por padrão) | `public.escolas.exibir_promover` | Rodapé/login mostra *"Powered by Promover"* quando `true` |
| `RF-03` | 6 áreas BNCC desde o início (Port, Mat, Ciên, Hist, Geog, Ing) × 4 séries (6º–9º) × 4 bimestres fixos (Ceará) | `conteudo/mapa-bncc.json`, `ESPECIFICACAO_CONTEUDO.md` | `node scripts/validar.js` |
| `RF-04` | Conteúdo completo por assunto: teoria didática + SVGs + dicas + 15 questões (`A–D`, 5/6/4) | `conteudo/exemplo/ef07-mat-b1-01.exemplo.json`, `scripts/validar.js` | `node scripts/validar.js` |
| `RF-05` | Relatório Diagnóstico Final (4 faixas SAEB/SPAECE, raio-x 5/6/4, barras BNCC, motivos de erro, pré-requisito, PDF/WhatsApp pais) | `agente.md §7`, `public.diagnosticos_assuntos` | Concluído (`v0.3.0`) · E2E Etapa 5 |
| `RF-06` | Mapa de Calor BNCC por turma/escola para professor e coordenação | `public.diagnosticos_assuntos`, `BANCO_DE_DADOS.md` | Concluído (`v0.3.0`) · E2E Etapa 5 |
| `RF-07` | Login sem e-mail para alunos (2 campos `usuario + senha` em `ESCOLA_FIXA=true`; 3 campos no modo legado) | `agente.md §5`, Edge Function `auth-aluno` | Concluído (`v1.0.2`) · validado ao vivo |
| `RF-08` | Edição pelo professor por Delta (teoria, imagem WebP, editar/ocultar/adicionar questão + SVG) no escopo escola | `public.conteudo_deltas`, `ESPECIFICACAO_CONTEUDO.md §5`, Edge Function `salvar-delta` | Concluído (`v0.4.0`/`v0.5.0`) · E2E Etapa 5 |
| `RF-09` | Tarefas da semana e visibilidade por turma sem duplicar conteúdo | `public.tarefas_turma` | Concluído (`v0.2.0`) · E2E Etapa 5 |
| `RF-10` | Sincronização de progresso local-first com lock otimista | `public.progresso_alunos`, RPC `salvar_progresso_aluno` (`SECURITY INVOKER`) | Concluído (`v0.3.0`/`v0.5.0`) · E2E Etapa 5 |
| `RF-11` | Busca instantânea de assuntos pelo aluno (client-side sobre `mapa-bncc.json`, sem acento-sensível, offline, 4 bimestres + séries anteriores, sem código BNCC) | `agente.md §6`, `GUIA_VISUAL.md`, Prancha `16` | Concluído (`v0.3.0`) · E2E Etapa 5 |

---

## 3. Requisitos Não Funcionais (`RNF`) e Segurança (`SEC`)

| ID | Controle / Requisito | Implementação |
|---|---|---|
| `RNF-01` | Custo fixo R$ 0 | Cloudflare Pages Free + Supabase Free + gráficos/PDF no cliente |
| `RNF-02` | Baixo consumo (egress) | Base estática na Cloudflare Pages + deltas compactos + compressão WebP `<= 150 KB` |
| `RNF-03` | Zero-build / PWA offline-first | HTML/CSS/JS vanilla + `sw.js` com `?v=` sincronizado |
| `RNF-04` | Consistência visual anti-alucinação para humanos e IAs | `GUIA_VISUAL.md` (Mapa de Rotas + Estados de UI) + **16 pranchas PNG** em `docs/design/` verificadas por `scripts/validar.js` |
| `SEC-01` | Isolamento total entre escolas (multi-tenancy) | RLS em todas as tabelas usando funções `private.*` com `(select auth.uid())` |
| `SEC-02` | LGPD de menores (11–14 anos) | Sem e-mail pessoal, CPF, endereço ou WhatsApp do aluno |
| `SEC-03` | Proteção contra escalação de privilégio | Trigger `proteger_colunas_perfil()` + sign-up público desligado |
| `SEC-04` | Zero segredos no front-end/Git | `js/config-cloud.js` no `.gitignore`; checagem no `scripts/validar.js` |
| `SEC-05` | SVGs seguros | `scripts/validar.js` bloqueia `<script>`, `<foreignObject>`, handlers inline e URLs externas |

---

## 4. Decisões Arquiteturais (`ADR`)

| ID | Decisão | Motivo | Trade-off |
|---|---|---|---|
| `ADR-01` | Repositório e Supabase separados de `ciclo2` (Promover ENEM) | Evitar qualquer risco ao app ENEM em produção e separar escopos/equipes | Duas contas/projetos gratuitos para manter (lembrar backup semanal de ambos) |
| `ADR-02` | Base Estática (Cloudflare) + Delta (Supabase) | Permite conteúdo completo + edição por professor sem estourar egress do Supabase Free | Exige lógica de mesclagem `base + delta` e versionamento de cache |
| `ADR-03` | Delta no nível da **escola** (`escola_id + assunto_id`) | Nas escolas do Ceará normalmente há 1 professor por disciplina (6º–9º); economiza banco/storage | Se dois professores da mesma escola divergirem no mesmo assunto, usam `tarefas_turma` ou combinam a versão da escola |
| `ADR-04` | **4 bimestres fixos** (padrão Ceará) | Simplifica UI, banco e relatórios na v1 | Trimestres ficam para evolução futura caso escolas de fora solicitem |
| `ADR-05` | Login sem e-mail para alunos (`<usuario>@<slug>.aluno.promover.local`) | Adequado à LGPD de menores (11–14 anos) e elimina dependência de SMTP | Recuperação de senha é feita pelo professor/coordenação (senha temporária) |
| `ADR-06` | `exibir_promover = true` por padrão (co-branded) | Constrói autoridade da marca Promover enquanto a opção white-label pura fica pronta em 1 campo | Basta mudar para `false` por escola em contrato futuro |
| `ADR-07` | 15 questões com alternativas `A–D` fixas (*append-only*) | Equilíbrio ideal para 11–14 anos e preserva índices em diagnósticos e deltas | Requer curadoria rigorosa na criação de cada lote |
| `ADR-08` | **Mobile-First real** (`360px–430px` como CSS base + `@media min-width`) com pranchas mobile `09`–`11` | Alunos (11–14 anos) e professores acessam majoritariamente pelo celular; evita tabelas quebradas e garante zona do polegar | Exige construir primeiro as telas mobile e expandir progressivamente para desktop |
| `ADR-09` | **Ocultar códigos BNCC na visão do aluno e dos pais** (`titulo_aluno` obrigatório) | Estudantes de 11–14 anos e famílias não entendem siglas como `EF07MA01`, mas compreendem *"Reta numérica"* e *"Saldo e temperatura"* | Códigos oficiais continuam obrigatórios no JSON e visíveis apenas para professor/coordenação |
| `ADR-10` | **Build estático seguro (`scripts/build-pages.js` → `dist/`) na Cloudflare Pages Free** | Mantém `js/config-cloud.js` no `.gitignore`, gera apenas chaves públicas a partir de env vars da Cloudflare (com trava anti-`service_role`) e impede a exposição pública de `docs/`, `scripts/`, `supabase/` e `*.md` | Desenvolvimento local continua zero-build (abre os arquivos direto); deploy executa `node scripts/build-pages.js` em < 1 s |
| `ADR-11` | **Modelo 1 Repo-Base + N Instâncias Isoladas (`ESCOLA_FIXA=true`)** | Garante isolamento físico total por escola (LGPD), cota Free individual na conta Supabase da própria escola e login de 2 campos para alunos — sem clonar o repositório em várias contas e mantendo 1 único `git push` para atualizar todas | Cada nova escola exige provisionar seu Supabase Free (~10 min via `scripts/provisionar-escola.js` e `docs/PROVISIONAR_ESCOLA.md`) + 1 projeto Pages Free apontando para o mesmo repo |
