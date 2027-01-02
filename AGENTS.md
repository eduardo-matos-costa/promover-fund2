# AGENTS.md — Instruções Obrigatórias para Agentes de IA e Desenvolvedores

> **PARE E LEIA ANTES DE EDITAR QUALQUER ARQUIVO.**  
> Este é o repositório **`promover-fund2`** — a plataforma **Promover Fundamental II (6º ao 9º ano · BNCC · 1 Repo-Base + N Instâncias Isoladas / White-Label)**.  
> Ele é **100% separado** do projeto **`ciclo2`** (Promover ENEM). Nunca misture código, chaves, banco Supabase ou deploy entre os dois.

---

## Ordem obrigatória de leitura

Antes de planejar, criar arquivos ou mexer em banco/conteúdo, leia nesta ordem:

1. **`AGENTS.md`** *(este arquivo)* — regras inegociáveis e checklist anti-erro.
2. **`agente.md`** — arquitetura completa, papéis, fluxo white-label, login sem e-mail e especificação do Relatório Diagnóstico.
3. **`ESPECIFICACAO_CONTEUDO.md`** — contrato JSON oficial dos assuntos BNCC, SVGs, 15 questões e deltas de edição do professor.
4. **`BANCO_DE_DADOS.md`** — schema Postgres multi-tenant, RLS, Edge Functions e orçamento do Supabase Free.
5. **`ROADMAP_EXECUCAO.md`** — etapas 0 a 5, critérios de pronto e ordem correta de construção.
6. **`GUIA_VISUAL.md`** + pranchas em **`docs/design/*.png`** — tokens CSS white-label, design system e referências visuais obrigatórias de todas as telas.
7. **`PLANO_CONTEUDO_BNCC.md`** e **`CODEX_TRABALHO.md`** — grade curricular fechada (Lotes 1–8) e manual de escopo seguro para produção de conteúdo com o **OpenAI Codex**.
8. **`docs/MANUAL_ESCOLA.md`** e **`docs/PROVISIONAR_ESCOLA.md`** — manual operacional da escola e roteiro de provisionamento de nova instância isolada (`ESCOLA_FIXA=true`).
9. **`RASTREABILIDADE.md`** — requisitos (`RF`, `RNF`, `SEC`), decisões arquiteturais (`ADR`) e histórico de versões.

---

## Regras inegociáveis (NUNCA quebre)

1. **Custo fixo R$ 0:** use **exclusivamente** **Cloudflare Pages Free** + **Supabase Free**. Não adicione planos pagos, cartão, add-ons, Vercel Hobby (proibido para uso comercial), Firebase ou troca de provedor sem aprovação explícita do dono do projeto.
2. **Isolamento total de `ciclo2`:** este projeto terá seu **próprio projeto Supabase**, seu **próprio deploy Cloudflare Pages** e seu **próprio repositório privado no GitHub**. Nunca altere `ciclo2` ao trabalhar aqui.
3. **Privacidade do repositório:** **nunca** altere a visibilidade do repositório no GitHub sem autorização explícita do dono do projeto (deve voltar a `PRIVATE` antes da entrada de escolas parceiras externas).
4. **Zero segredos no front-end e no Git:** `js/config-cloud.js` contém apenas `url`, `anonKey` e `escolaFixa` públicos (e fica listado no `.gitignore`; em produção é gerado por `scripts/build-pages.js` via env vars). **`service_role` nunca entra em HTML, JS do cliente ou commits.**
5. **LGPD de menores (11–14 anos):** **nunca** peça e-mail pessoal, CPF, endereço ou WhatsApp pessoal do aluno. Em instâncias dedicadas (`ESCOLA_FIXA=true`), o login do aluno tem apenas **2 campos (`usuario/matrícula + senha`)**; no modo multi-escola (`ESCOLA_FIXA=false`), exibe também `codigo_escola`.
6. **Modelo Base Estática + Delta (otimização de egresso):**
   - Conteúdo oficial BNCC vive em `conteudo/ef06..ef09/*.json` (servido pela Cloudflare Pages Free, banda ilimitada).
   - Edições de professor (teoria, imagem, questão editada/adicionada/oculta) salvam **apenas a diferença** em `public.conteudo_deltas` no escopo **escola (`escola_id + assunto_id`)**. Nunca duplique o assunto inteiro no Supabase.
7. **Bimestres fixos (padrão Ceará):** cada série (6º ao 9º ano) tem **4 bimestres fixos** (`1`, `2`, `3`, `4`). Não crie seletor de trimestre na v1.
8. **6 áreas BNCC desde o início:** `por` (Língua Portuguesa), `mat` (Matemática), `cie` (Ciências), `his` (História), `geo` (Geografia) e `ing` (Língua Inglesa), com cores fixas definidas em `conteudo/mapa-bncc.json`.
9. **Contrato rígido de conteúdo por assunto:**
   - Exatamente **15 questões** oficiais (`q01`..`q15`): **5 Básicas** (`nivel: 1`), **6 Intermediárias** (`nivel: 2`) e **4 Desafio** (`nivel: 3`).
   - Alternativas fixas **`A`, `B`, `C`, `D`** — **nunca embaralhe** as alternativas (isso quebra comentários e referências).
   - Questões oficiais são ***append-only*** após publicação (nunca apague nem renumere `q01`..`q15`, pois `diagnosticos_assuntos` e `conteudo_deltas` referenciam os IDs).
   - Códigos BNCC devem ser válidos no formato oficial (ex.: `EF07MA01`, `EF08CI04`).
   - SVGs didáticos: leves (`<= 25 KB`), sem `<script>`, sem handlers inline (`onload`, `onclick`) e sem links externos.
   - Imagens enviadas pelo professor: devem ser comprimidas no navegador para **WebP (`<= 150 KB`, largura máx. `1200 px`)** antes do upload.
10. **Stack zero-build + Mobile-First real (`360px–430px` primeiro):** HTML/CSS/JS vanilla sem framework obrigatório e sem `npm run build` para o site. Escreva o CSS base para **celular** (`360px–430px`, toque mín. `44×44 px`, bottom-nav de 4 abas, CTAs na zona do polegar) e expanda **apenas** com `@media (min-width: 768px)` e `@media (min-width: 1024px)`. Sempre que alterar CSS/JS, sincronize o mesmo `?v=<versao>` em todos os HTMLs e no `sw.js` (incluindo `CACHE`).
11. **White-label & Instância Isolada (`ADR-11`):** toda cor de marca deve usar variáveis CSS (`--escola-primaria`, `--escola-destaque`, etc.) seguindo **`GUIA_VISUAL.md`** e as **16 pranchas em `docs/design/`** (comece pelas Mobile-First **`09`, `12`, `16`, `10`, `13`, `11` + `01`**). Por padrão, `exibir_promover = true` (*"Powered by Promover"*), com upload direto de logo WebP (`≤ 150 KB`) em `escola.html`. Cada nova escola parceira usa **seu próprio Supabase Free + projeto Cloudflare Pages** apontando para este mesmo repositório com `ESCOLA_FIXA=true` (`docs/PROVISIONAR_ESCOLA.md`).
12. **Linguagem humana para alunos e pais:** **nunca** exiba códigos técnicos da BNCC (`EF07MA01`, `EF07MA02`…) nem IDs internos (`ef07-mat-b1-01`, `ef06-mat-b1-02`) nas telas do aluno ou no resumo WhatsApp para pais. Mostre sempre o nome amigável **`titulo_aluno`** e **`descricao_aluno`**. Códigos oficiais BNCC são **exclusivos** do painel do professor/coordenação e dos arquivos internos JSON.
13. **Validação obrigatória antes de qualquer commit:** rode `node scripts/validar.js` e confirme `"status": "OK"`.
14. **Idioma:** toda interface, documentação, comentários de código e respostas devem ser em **Português do Brasil (`pt-BR`)**.

---

## Erros comuns que você DEVE evitar

- Criar `auth.users` com e-mail real de criança → **proibido**; use o e-mail sintético `<usuario>@<slug>.aluno.promover.local` via Edge Function `auth-aluno`.
- Salvar uma cópia inteira do JSON do assunto no banco quando o professor muda uma vírgula → **proibido**; salve apenas o delta em `conteudo_deltas`.
- Usar `auth.uid()` solto em policies RLS sem `(select auth.uid())` ou colocar funções `SECURITY DEFINER` no schema `public` → **proibido**; mantenha auxiliares no schema `private` com `set search_path = ''` e `revoke execute` de `PUBLIC`.
- Misturar o `localStorage` de duas escolas/alunos no mesmo computador de laboratório escolar → **proibido**; isole as chaves por `<escola_slug>:<user_id>`.
- Criar conteúdo com menos ou mais de 15 questões ou com alternativa `E` fora do contrato → o `scripts/validar.js` vai reprovar.
- Escrever CSS desktop-first (`@media (max-width: ...)`) ou tabelas largas quebrando telas de `360px` → **proibido**; comece sempre pelo celular (`@media (min-width: ...)`) e renderize o Mapa de Calor em cards verticais no mobile.
- Mostrar códigos BNCC (`EF07MA01`) ou IDs internos (`ef07-mat-b1-01`) para o aluno ou no resumo WhatsApp para pais → **proibido**; exiba sempre `titulo_aluno` / `descricao_aluno` (códigos ficam só para professor/coordenação).
- Editar/mover arquivos de `ciclo2` (Promover ENEM) ao trabalhar aqui → **proibido**.

---

## Comandos rápidos

```powershell
# Validar contrato do projeto, docs, schema, mapa e assuntos BNCC
node scripts/validar.js
# (Se node não estiver no PATH do Windows:)
& "C:\Program Files\nodejs\node.exe" scripts/validar.js
```
