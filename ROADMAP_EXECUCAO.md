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

## Etapa 1 — Infraestrutura Supabase + Login sem E-mail *(próxima semana)*
**Entregas:**
1. Criar novo projeto **Supabase Free** (`sa-east-1` São Paulo) exclusivo para `promover-fund2`.
2. Executar `supabase/schema.sql` no SQL Editor e confirmar seed da Escola #1 (`promover`).
3. Desligar `Allow new users to sign up` em Authentication.
4. Criar conta do `super_admin` (dono da Promover) e promover em `public.perfis`.
5. Implementar e publicar as Edge Functions: `auth-aluno` (`verify_jwt: false`), `admin-promover`, `gerenciar-escola`, `gerenciar-turma` e `salvar-delta` (`verify_jwt: true`).
6. Criar `js/config-cloud.js` (fora do Git) a partir de `js/config-cloud.example.js`.

**Critério de pronto:** login do aluno (`promover` + usuário + senha, sem e-mail) e login do `super_admin` testados ao vivo; advisors do Supabase sem alertas críticos de RLS.

---

## Etapa 2 — Shell White-Label + Painéis (`super_admin`, Coordenação e Professor)
> **Referência visual obrigatória (Mobile-First):** `GUIA_VISUAL.md` + pranchas **`09`, `11`, `14`, `15`** e `01` primeiro; depois expansão desktop (`02`, `03`, `07`).

**Entregas:**
1. `index.html`, `escola.html` (Coordenação), `professor.html`, `admin.html`, `manifest.json` e `sw.js`.
2. `css/style.css` com variáveis CSS white-label (`--escola-primaria`, `--escola-destaque`, `--escola-fundo`) e flag `exibir_promover`.
3. Cadastro de turmas (`6º A`… `9º D`), professores e importação de alunos em lote (CSV) com geração de senhas iniciais.
4. Atribuição de tarefas por bimestre/turma (`tarefas_turma`).

**Critério de pronto:** cadastrar a Escola #1 (`Promover`), criar uma turma de teste e um aluno sem e-mail, entrar como aluno e ver a logo/cores aplicadas corretamente.

---

## Etapa 3 — Motor do Aluno + 15 Questões + Relatório Diagnóstico
> **Referência visual obrigatória (Mobile-First):** `GUIA_VISUAL.md` + pranchas mobile **`12`, `16`, `10`, `13`, `11`** primeiro; depois expansão desktop/A4 (`04`, `05`, `06`, `07`).

**Entregas:**
1. Leitor de assunto mesclando `Base Oficial (Cloudflare)` + `Delta da Escola (Supabase)`.
2. Renderização segura de teoria + SVGs didáticos + Dicas rápidas + 15 questões (`A–D` fixas, motivo do erro opcional).
3. **Relatório Diagnóstico Final** completo (4 faixas SAEB/SPAECE, raio-x 5/6/4, barras por habilidade BNCC, sugestão de pré-requisito inclusive de série anterior, impressão A4/PDF e resumo copiável para pais no WhatsApp).
4. **Mapa de Calor BNCC** no painel do professor e da coordenação usando `diagnosticos_assuntos`.
5. Sincronização otimista via `salvar_progresso_aluno` + cache local isolado por `<escola_slug>:<user_id>`.

**Critério de pronto:** rodar o assunto exemplo `ef07-mat-b1-01` do início ao fim, gerar o Relatório Diagnóstico, validar persistência no Supabase e conferir o Mapa de Calor no painel do professor.

---

## Etapa 4 — Editor do Professor (Delta + Upload WebP)
> **Referência visual obrigatória:** `GUIA_VISUAL.md` + prancha `08` em `docs/design/`.

**Entregas:**
1. Interface **"Personalizar para minha escola"** para professores/coordenadores:
   - editar blocos de teoria (`teoria_patches`) e restaurar original;
   - upload de imagem com compressão automática no navegador (`WebP <= 150 KB`, máx. `1200 px`);
   - editar questão oficial (`questoes_editadas`), ocultar (`questoes_ocultas`) e adicionar questão própria (`c01`..`cXX`).
2. Cache inteligente por `versao` do delta (zero egresso repetido).
3. Bucket `escola-assets` no Supabase Storage com policies por `escola_id`.

**Critério de pronto:** professor altera 1 questão e adiciona 1 imagem; aluno daquela escola vê a mudança imediatamente; uma segunda escola de teste continua vendo o conteúdo original intacto.

---

## Etapa 5 — Produção de Conteúdo BNCC em Lotes + Piloto Promover
**Ordem recomendada (6 áreas × 4 séries × 4 bimestres):**
1. **Lote 1:** 1º Bimestre completo das 6 áreas (`por`, `mat`, `cie`, `his`, `geo`, `ing`) no 6º e 7º ano → validar no piloto presencial da Promover.
2. **Lote 2:** 1º Bimestre completo do 8º e 9º ano.
3. **Lotes 3–6:** 2º, 3º e 4º Bimestres (todas as 6 áreas × 4 séries).
4. Publicação na **Cloudflare Pages Free** (repositório privado `promover-fund2`).
5. Preparar onboarding da 1ª escola parceira (kit de boas-vindas, manual da coordenação e backup semanal).

---

## Prompt pronto para iniciar a Etapa 1 na próxima semana

> Abra a pasta `promover-fund2` no Antigravity e envie:
>
> ```text
> Leia AGENTS.md, agente.md, ESPECIFICACAO_CONTEUDO.md, BANCO_DE_DADOS.md, GUIA_VISUAL.md (Mobile-First: pranchas 09–13, 16 + 01 primeiro, depois 02–08, 14–15 em docs/design/) e ROADMAP_EXECUCAO.md.
> Confirme que entendeu todas as regras inegociáveis (custo R$ 0, isolamento total de ciclo2, login sem e-mail para menores, delta por escola, 4 bimestres fixos, 15 questões A–D).
> Vamos iniciar a Etapa 1 do ROADMAP_EXECUCAO.md: preparar as 5 Edge Functions (auth-aluno, admin-promover, gerenciar-escola, gerenciar-turma, salvar-delta) e me guiar passo a passo na criação do novo projeto Supabase Free e execução do supabase/schema.sql.
> ```
