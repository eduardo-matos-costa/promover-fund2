# GUIA_VISUAL.md — Sistema Visual Mobile-First "Caderno Vivo BNCC" (`promover-fund2`)

> [!IMPORTANT]
> **Estratégia obrigatória: MOBILE-FIRST REAL (`360px–430px` primeiro).**  
> Alunos do 6º–9º ano e professores usam a plataforma majoritariamente pelo **celular**. Todo HTML/CSS deve nascer para **`360px–430px`** e crescer para tablet/desktop **exclusivamente com `@media (min-width: 768px)` e `@media (min-width: 1024px)`** — nunca escreva CSS desktop-first usando `max-width` para espremer o mobile.

> **Público:** desenvolvedores e agentes de IA que trabalham no **Promover Fundamental II (6º ao 9º ano · BNCC · 1 Repo-Base + N Instâncias Isoladas / White-Label)**.  
> **Linguagem visual:** neo-editorial tátil ("Caderno Vivo BNCC") — papel quente pontilhado, bordas de `2px`, sombras deslocadas sólidas e marca-texto editorial. Herdada do DNA do *Promover ENEM*, calibrada para estudantes de **11 a 14 anos** (clara, moderna e acolhedora — sem infantilizar e sem cara de cursinho pré-vestibular).

---

## 1. Pranchas de Referência Visual (`docs/design/` — 16 pranchas · Cobertura 100%)

### Prioridade 1 — Fluxo Mobile-First (OBRIGATÓRIO começar por aqui)

| Prancha | Arquivo | Fluxo mobile coberto (`360px–430px`) | Etapa |
|---|---|---|---|
| **01** | [`docs/design/01-design-system-tokens.png`](./docs/design/01-design-system-tokens.png) | Design System, tokens white-label, 6 cores BNCC, 4 faixas SAEB/SPAECE, tipografia e componentes | Etapa 2+ |
| **09** | [`docs/design/09-mobile-aluno-entrada-navegacao.png`](./docs/design/09-mobile-aluno-entrada-navegacao.png) | **Mobile 1:** Login sem e-mail (LGPD) → Home (4 bimestres + 6 áreas + lupa `🔍`) → Lista de Assuntos | Etapa 2–3 |
| **12** | [`docs/design/12-mobile-materias-e-abertura.png`](./docs/design/12-mobile-materias-e-abertura.png) | **Mobile 2:** Aba `Matérias` (com barra de busca) → Clicou em `Matemática` (4 estados) → Abertura do Assunto | Etapa 3 |
| **16** | [`docs/design/16-mobile-busca-assuntos.png`](./docs/design/16-mobile-busca-assuntos.png) | **Mobile 3:** Busca instantânea (`#/buscar`): aberta → resultados sem acento (`"frac"`) → sem resultados | Etapa 3 |
| **10** | [`docs/design/10-mobile-aluno-estudo-questoes.png`](./docs/design/10-mobile-aluno-estudo-questoes.png) | **Mobile 4:** Teoria + SVG real (1 coluna) → Dicas rápidas → Questão `A–D` (Errou + motivo em 1 toque) | Etapa 3 |
| **13** | [`docs/design/13-mobile-tarefas-boletim-revisao.png`](./docs/design/13-mobile-tarefas-boletim-revisao.png) | **Mobile 5:** Aba `Tarefas` → Aba `Boletim` (evolução + conquistas) → Modo *"Refazer só os erros"* | Etapa 3 |
| **11** | [`docs/design/11-mobile-diagnostico-e-professor.png`](./docs/design/11-mobile-diagnostico-e-professor.png) | **Mobile 6:** Relatório Diagnóstico mobile → Alertas mobile do Professor → Mapa de Calor em cards | Etapa 2–3 |

### Prioridade 2 — Gestão, White-Label & Expansão Progressiva Desktop

| Prancha | Arquivo | Tela / Assunto coberto | Etapa |
|---|---|---|---|
| **02** | [`docs/design/02-login-e-whitelabel.png`](./docs/design/02-login-e-whitelabel.png) | Login Desktop Escola #1 (`Promover`) + comparativo com 2 escolas parceiras (`exibir_promover: true/false`) | Etapa 2 |
| **03** | [`docs/design/03-aluno-home-desktop-mobile.png`](./docs/design/03-aluno-home-desktop-mobile.png) | Expansão Desktop + Mobile lado a lado da Home do Aluno (grid `3×2` no desktop) | Etapa 2–3 |
| **04** | [`docs/design/04-aluno-teoria-e-dicas.png`](./docs/design/04-aluno-teoria-e-dicas.png) | Expansão Desktop da tela de Estudo (2 colunas: Teoria+SVG à esquerda, Dicas+CTA à direita) | Etapa 3 |
| **05** | [`docs/design/05-aluno-questoes-15.png`](./docs/design/05-aluno-questoes-15.png) | Expansão Desktop (`Errou + motivo`) e Mobile (`Acertou`) do motor das 15 questões | Etapa 3 |
| **06** | [`docs/design/06-relatorio-diagnostico.png`](./docs/design/06-relatorio-diagnostico.png) | Versão completa A4/PDF (`@media print`) do Relatório Diagnóstico + preview do WhatsApp para pais | Etapa 3 |
| **07** | [`docs/design/07-painel-professor-mapa-calor.png`](./docs/design/07-painel-professor-mapa-calor.png) | Expansão Desktop do Painel Docente / Coordenação com tabela completa do Mapa de Calor BNCC | Etapa 2–3 |
| **08** | [`docs/design/08-editor-delta-professor.png`](./docs/design/08-editor-delta-professor.png) | Editor *"Personalizar para minha escola"* no Desktop (delta JSON, upload WebP `≤ 150 KB` e preview) | Etapa 4 |
| **14** | [`docs/design/14-professor-tarefas-e-alunos-csv.png`](./docs/design/14-professor-tarefas-e-alunos-csv.png) | `Tarefas da Turma` (mobile professor) + Gestão de Alunos, importação CSV sem e-mail e Cartão QR imprimível | Etapa 2 |
| **15** | [`docs/design/15-coordenacao-whitelabel-e-superadmin.png`](./docs/design/15-coordenacao-whitelabel-e-superadmin.png) | `escola.html` (Coordenação White-Label + contraste WCAG) & `admin.html` (Super Admin + Backup `.json`) | Etapa 2 |

---

## 2. Identidade de Marca (Frente Fundamental II)

- **Marca-mãe:** `img/logo-promover-claro.svg` e `img/logo-promover-escuro.svg`.
- **Ícone Oficial Aluno (`F1 — Hexágono 6 áreas BNCC`, fundo claro):** `img/icon.svg`, `img/icon-192.png`, `img/icon-512.png`, `img/apple-touch-icon.png`.
- **Ícone Oficial Professor / Gestão (`F1`, fundo `#1D2A44` com selo `✓`):** `img/icon-prof.svg`, `img/icon-prof-192.png`, `img/icon-prof-512.png`, `img/apple-touch-icon-prof.png`.
- **Diferenciação visual imediata:**
  - **Área do Aluno** usa barra superior clara (`--escola-fundo`) + ícone `icon.svg`.
  - **Painel Professor / Coordenação / Admin** usa barra superior escura (`--escola-primaria`) + ícone `icon-prof.svg` + menu lateral fixo no desktop.
- **Padrões visuais adicionados na `v1.0.1`–`v1.0.3`:**
  - **Login em instância dedicada (`ESCOLA_FIXA=true`):** substitui o campo visível *"Código da escola"* pela faixa `.escola-fixa-banner` (`--papel2`, borda tracejada, selo `✓ <Escola>`) e mantém apenas **2 campos** (`1. Usuário ou matrícula` e `2. Senha ou PIN`).
  - **Headers mobile `360px`:** truncamento com reticências garantido no `.topbar-prof` e `.topbar-aluno` (gap mínimo sem encostar nos botões da direita).
  - **Preview White-Label (`escola.html`):** exibe a **logo real da escola** (upload direto WebP `≤ 150 KB`) ao lado do nome na barra superior do preview ao vivo.

---

## 3. Bloco CSS `:root` Oficial (pronto para `css/style.css`)

```css
:root {
  /* ===== 1. Tokens WHITE-LABEL (injetados por escola via JS) ===== */
  --escola-primaria: #1D2A44;        /* Tinta principal, bordas 2px, sombras, topo prof */
  --escola-destaque: #FFD23F;        /* CTA principal, marca-texto editorial, foco */
  --escola-destaque-tinta: #1D2A44;  /* Texto sobre --escola-destaque (WCAG AA) */
  --escola-fundo: #FBF7EF;           /* Papel quente + grade pontilhada */

  /* Superfícies derivadas */
  --papel2: #F3ECDD;
  --branco: #FFFFFF;
  --tinta2: #4A5672;
  --ponto-bg: rgba(29, 42, 68, 0.055);
  --borda-traco: rgba(29, 42, 68, 0.25);

  /* ===== 2. 6 Cores das Áreas BNCC (FIXAS — nunca mudam no white-label) ===== */
  --por: #E4572E;  /* LP · Língua Portuguesa */
  --mat: #3D5A98;  /* MA · Matemática */
  --cie: #2A9D8F;  /* CI · Ciências */
  --his: #E8A33D;  /* HI · História */
  --geo: #B86B35;  /* GE · Geografia */
  --ing: #8E5BB5;  /* LI · Língua Inglesa */

  /* ===== 3. 4 Faixas SAEB/SPAECE & Feedback (FIXAS) ===== */
  --vermelho: #D64545; --no-bg: #FBE1E1;   --no-fg: #8F1D1D;   /* Faixa 1 · 0–27%  */
  --ambar: #E8A33D;    --warn-bg: #FFF0C2; --warn-fg: #7A4F01; /* Faixa 2 · 33–53% */
  --azul: #3D5A98;     --adeq-bg: #E6EEFA; --adeq-fg: #1E3A5F; /* Faixa 3 · 60–80% */
  --verde: #2BA36B;    --ok-bg: #D9F2E5;   --ok-fg: #14532D;   /* Faixa 4 · 87–100% */

  /* ===== 4. Geometria, Sombras e Tipografia ===== */
  --raio-card: 18px;
  --raio-btn: 12px;
  --raio-input: 11px;
  --borda: 2px solid var(--escola-primaria);
  --sombra-card: 4px 4px 0 var(--escola-primaria);
  --sombra-btn: 3px 3px 0 var(--escola-primaria);
  --sombra-sm: 2px 2px 0 var(--escola-primaria);

  --fonte: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
}

body {
  margin: 0;
  font-family: var(--fonte);
  color: var(--escola-primaria);
  background-color: var(--escola-fundo);
  background-image: radial-gradient(var(--ponto-bg) 1px, transparent 1px);
  background-size: 22px 22px;
  line-height: 1.55;
}

.marca-texto {
  background: linear-gradient(transparent 58%, var(--escola-destaque) 58%);
  padding: 0 3px;
}

/* Impressão A4 limpa do Relatório Diagnóstico (custo R$ 0) */
@media print {
  @page { size: A4 portrait; margin: 12mm; }
  body { background: #FFFFFF !important; background-image: none !important; }
  .nao-imprimir, .topbar-aluno, .topbar-prof, .bottom-nav, .sidebar { display: none !important; }
  .relatorio-print { box-shadow: none !important; border: 1.5px solid #1D2A44 !important; break-inside: avoid; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
```

---

## 4. Regras de White-Label

| Elemento | Muda por escola? | Regra |
|---|---|---|
| `--escola-primaria`, `--escola-destaque`, `--escola-fundo` | **Sim** | Carregadas de `public.escolas` pela instância (`ESCOLA_PADRAO` com `ESCOLA_FIXA=true`; `?escola=<slug>` no modo legado) |
| Logo e nome exibido no cabeçalho/login/relatório | **Sim** | `logo_url` + `nome` da escola (fallback: Promover) |
| Rodapé *"Powered by Promover"* | **Configurável** | Controlado por `exibir_promover` (`true` por padrão) |
| `--escola-destaque-tinta` | **Automático** | Calcular luminância relativa de `--escola-destaque`: se `L > 0.52`, usar `#1D2A44`; senão, usar `#FFFFFF` |
| 6 cores das áreas BNCC (`por`..`ing`) | **Não (fixas)** | Consistência pedagógica e ligação direta com o ícone **F1** |
| 4 cores das faixas SAEB/SPAECE | **Não (fixas)** | Leitura rápida em gráficos, relatórios e Mapa de Calor |

---

## 5. Responsividade Mobile-First (`min-width` obrigatório)

> **Regra de ouro:** o CSS **base** (sem `@media`) é sempre para **celular (`360px–430px`)**. Tablet e Desktop entram apenas como **expansão progressiva** via `@media (min-width: ...)`. **Proibido** escrever layout Desktop-First com `@media (max-width: ...)` para espremer o mobile.

- **Base Mobile (`360px–767px`, padrão — Pranchas `09`, `10`, `11`):**
  - Coluna única em Login, Teoria + SVG, Dicas, Questões, Relatório Diagnóstico e Painel Docente.
  - Botões principais **full-width** na **zona do polegar** (rodapé fixo ou base do card), área de toque mínima **`44×44 px`**.
  - **Bottom Nav fixa** com **4 abas**:
    - Aluno: `Início`, `Matérias`, `Tarefas`, `Boletim`.
    - Professor: `Alertas`, `Calor`, `Tarefas`, `Editar`.
  - Seletor dos **4 bimestres fixos** em barra segmentada única (`1º Bim | 2º Bim | 3º Bim | 4º Bim`).
  - Grid `2×3` para as 6 áreas BNCC na Home do Aluno.
  - **Mapa de Calor no celular:** **cards verticais por habilidade BNCC** (zero tabela horizontal quebrando a tela).
- **Expansão Tablet (`@media (min-width: 768px)`):**
  - Mais respiro lateral, alternativas `A–D` podem passar para grade `2×2`, tabelas do Mapa de Calor com rolagem horizontal suave (`overflow-x: auto`).
- **Expansão Desktop (`@media (min-width: 1024px)` — Pranchas `02`–`08`):**
  - Aluno: topbar horizontal fixa (`Início`, `Matérias`, `Tarefas`, `Boletim`), `max-width: 1120px`, grid `3×2` para as 6 áreas BNCC, Estudo em 2 colunas (Teoria+SVG / Dicas+CTA).
  - Professor / Gestão: topbar escura + sidebar fixa (`228px`) à esquerda, Mapa de Calor em tabela completa e Editor Delta lado a lado.

---

## 6. Mapa Completo de Telas e Rotas (Anti-Alucinação)

| Arquivo / Rota | Perfil | Prancha Mobile | Prancha Desktop | Códigos BNCC visíveis? |
|---|---|---|---|---|
| `index.html#/login` | Aluno / Entrada | `09` (tela 1) | `02` | **Não** |
| `index.html#/inicio` | Aluno | `09` (tela 2) | `03` | **Não** |
| `index.html#/materias` | Aluno | `12` (tela 1, com barra de busca) | `03` (grid `3×2`) | **Não** |
| `index.html#/buscar` | Aluno | `16` (lupa no Início / barra em Matérias) | modal/página central | **Não** |
| `index.html#/materia/:area` | Aluno | `12` (tela 2) · `09` (tela 3) | lista expandida | **Não** |
| `index.html#/assunto/:id` | Aluno | `12` (tela 3) | card central | **Não** |
| `index.html#/assunto/:id/teoria` | Aluno | `10` (telas 1–2) | `04` | **Não** |
| `index.html#/assunto/:id/questoes` | Aluno | `10` (tela 3) | `05` | **Não** |
| `index.html#/assunto/:id/diagnostico` | Aluno | `11` (tela 1) | `06` (A4/PDF + WhatsApp) | **Não** |
| `index.html#/assunto/:id/revisar-erros` | Aluno | `13` (tela 3) | `05` adaptado | **Não** |
| `index.html#/tarefas` | Aluno | `13` (tela 1) | grid 2 colunas | **Não** |
| `index.html#/boletim` | Aluno | `13` (tela 2) | `Chart.js` + cards | **Não** |
| `professor.html#/alertas` | Professor | `11` (tela 2) | `07` (seção alertas) | Sim |
| `professor.html#/calor` | Professor | `11` (tela 3, cards) | `07` (tabela) | Sim |
| `professor.html#/tarefas` | Professor | `14` (esquerda) | lista + modal | Sim |
| `professor.html#/alunos` | Prof / Coord. | cards com reset | `14` (direita, CSV + QR) | — |
| `professor.html#/editar/:id` | Professor | resumo + texto rápido | `08` (completo + WebP) | Sim |
| `escola.html` | Coordenação | 1 coluna | `15` (esquerda) | Sim (no calor) |
| `admin.html` | `super_admin` | 1 coluna | `15` (direita) | — |

---

## 7. Estados de Interface Obrigatórios (Loading, Vazio, Offline, Erro)

| Estado | Visual | Texto padrão em `pt-BR` (Aluno) |
|---|---|---|
| **Carregando (*Loading*)** | Skeleton cards em `#F3ECDD` com pulso leve (sem spinner travando tela inteira) | *"Preparando seus estudos…"* |
| **Vazio — Tarefas** | Card com borda tracejada + ícone `check` verde | *"Tudo em dia por aqui! Você pode explorar qualquer matéria no seu ritmo."* |
| **Vazio — Busca sem resultados** | Card central com lupa + botão `Buscar em todas as séries (6º–9º)` | *"Nenhum assunto encontrado no [X]º Ano para '[termo]'."* |
| **Vazio — Assunto em breve** | Card pontilhado com opacidade `0.78` | *"Em preparação para este bimestre — disponível em breve."* |
| **Offline / Sem internet** | Banner discreto fixo no topo (`#FFF0C2`, borda `#9C6A00`) — nunca bloqueia leitura já baixada | *"Modo offline — seu progresso será salvo e enviado quando a internet voltar."* |
| **Erro de rede / servidor** | Card acolhedor `#FFF5F3` (borda `#D64545`) com botão `Tentar novamente` (sem stacktrace ou código HTTP cru) | *"Ops! Não conseguimos carregar agora. Confira sua internet e tente de novo."* |
| **Delta aplicado** | Selo amarelo discreto (`selo-escola`) no assunto/bloco editado | *"Personalizado pela escola"* |

---

## 8. Checklist Visual para IAs antes de concluir qualquer Etapa

- [ ] **Mobile-First real:** CSS base escrito para `360px–430px`, expandindo **apenas** com `@media (min-width: 768px)` / `1024px`?
- [ ] **Pranchas consultadas na ordem certa:** `01`, `09`, `10`, `11` (mobile) primeiro; `02`–`08` (desktop) como expansão?
- [ ] **Zona do polegar:** CTAs principais full-width e acessíveis, toque mínimo `44×44 px`, bottom-nav fixa de 4 abas no aluno e no professor?
- [ ] **Zero código BNCC na visão do aluno/pais:** telas do aluno e resumo WhatsApp usam apenas `titulo_aluno` / `descricao_aluno` (códigos `EF07MAxx` ficam restritos ao painel docente/coordenação)?
- [ ] **Sem tabela quebrada no mobile:** Mapa de Calor exibido em cards verticais em `< 768px`?
- [ ] Todas as cores de marca usam variáveis `--escola-*` (zero `#1D2A44` ou `#FFD23F` hardcoded onde deveria adaptar ao white-label)?
- [ ] Contraste WCAG AA (`>= 4.5:1`) preservado em botões, badges BNCC e células do Mapa de Calor?
- [ ] Layout mobile verificado em `360px` sem sobreposição de texto ou overflow horizontal?
- [ ] Alternativas das questões exibidas na ordem fixa **`A`, `B`, `C`, `D`** (nunca embaralhadas)?
- [ ] Selo discreto *"Personalizado pela escola"* aparece apenas quando existe delta aplicado?
- [ ] Rodapé *"Powered by Promover"* respeita a flag `exibir_promover`?
- [ ] SVGs didáticos `<= 25 KB`, sem `<script>`, sem links externos e legíveis em `360px`?
- [ ] Imagens de upload passam por compressão **WebP (`<= 150 KB`, máx. `1200 px`)**?
- [ ] Relatório Diagnóstico imprime limpo em **1 folha A4** via `window.print()`?
