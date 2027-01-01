# GUIA_VISUAL.md — Sistema Visual "Caderno Vivo BNCC" (`promover-fund2`)

> **Público:** desenvolvedores e agentes de IA que forem construir as Etapas 2, 3 e 4 do **Promover Fundamental II (6º ao 9º ano · BNCC · Multi-Escola / White-Label)**.  
> **Linguagem visual:** neo-editorial tátil ("Caderno Vivo BNCC") — papel quente pontilhado, bordas de `2px`, sombras deslocadas sólidas e marca-texto editorial. Herdada do DNA do *Promover ENEM*, calibrada para estudantes de **11 a 14 anos** (clara, moderna e acolhedora — sem infantilizar e sem cara de cursinho pré-vestibular).

---

## 1. Pranchas de Referência Visual (`docs/design/`)

Consulte **obrigatoriamente** a prancha correspondente antes de escrever qualquer HTML ou CSS da etapa:

| Prancha | Arquivo | Tela / Assunto coberto | Etapa |
|---|---|---|---|
| **01** | [`docs/design/01-design-system-tokens.png`](./docs/design/01-design-system-tokens.png) | Folha de Design System, tokens white-label, 6 cores BNCC, 4 faixas SAEB/SPAECE, tipografia e componentes | Etapa 2+ |
| **02** | [`docs/design/02-login-e-whitelabel.png`](./docs/design/02-login-e-whitelabel.png) | Login sem e-mail (LGPD) da Escola #1 (`Promover`) + comparativo com 2 escolas parceiras (`exibir_promover: true/false`) | Etapa 2 |
| **03** | [`docs/design/03-aluno-home-desktop-mobile.png`](./docs/design/03-aluno-home-desktop-mobile.png) | Home do Aluno (Desktop + Mobile com bottom-nav de 4 abas), 4 bimestres fixos e grid das 6 áreas BNCC | Etapa 2–3 |
| **04** | [`docs/design/04-aluno-teoria-e-dicas.png`](./docs/design/04-aluno-teoria-e-dicas.png) | Tela de Estudo: teoria didática, ilustração SVG real (`ef07-mat-b1-01`), caixa *"Guarde isso!"* e Dicas rápidas | Etapa 3 |
| **05** | [`docs/design/05-aluno-questoes-15.png`](./docs/design/05-aluno-questoes-15.png) | Motor das 15 questões (`A–D` fixas, 5/6/4): Desktop no estado *Errou + motivo* e Mobile no estado *Acertou* | Etapa 3 |
| **06** | [`docs/design/06-relatorio-diagnostico.png`](./docs/design/06-relatorio-diagnostico.png) | Relatório Diagnóstico Final (6 blocos SAEB/SPAECE, pronto para `@media print` A4) + preview do resumo WhatsApp para pais | Etapa 3 |
| **07** | [`docs/design/07-painel-professor-mapa-calor.png`](./docs/design/07-painel-professor-mapa-calor.png) | Painel Docente / Coordenação (`professor.html` / `escola.html`): barra escura, KPIs, Mapa de Calor BNCC e alunos em alerta | Etapa 2–3 |
| **08** | [`docs/design/08-editor-delta-professor.png`](./docs/design/08-editor-delta-professor.png) | Editor *"Personalizar para minha escola"* (delta JSON, upload WebP `≤ 150 KB`, ocultar/editar/adicionar questão e preview) | Etapa 4 |

---

## 2. Identidade de Marca (Frente Fundamental II)

- **Marca-mãe:** `img/logo-promover-claro.svg` e `img/logo-promover-escuro.svg`.
- **Ícone Oficial Aluno (`F1 — Hexágono 6 áreas BNCC`, fundo claro):** `img/icon.svg`, `img/icon-192.png`, `img/icon-512.png`, `img/apple-touch-icon.png`.
- **Ícone Oficial Professor / Gestão (`F1`, fundo `#1D2A44` com selo `✓`):** `img/icon-prof.svg`, `img/icon-prof-192.png`, `img/icon-prof-512.png`, `img/apple-touch-icon-prof.png`.
- **Diferenciação visual imediata:**
  - **Área do Aluno** usa barra superior clara (`--escola-fundo`) + ícone `icon.svg`.
  - **Painel Professor / Coordenação / Admin** usa barra superior escura (`--escola-primaria`) + ícone `icon-prof.svg` + menu lateral fixo no desktop.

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
| `--escola-primaria`, `--escola-destaque`, `--escola-fundo` | **Sim** | Carregadas de `public.escolas` via `?escola=<slug>` |
| Logo e nome exibido no cabeçalho/login/relatório | **Sim** | `logo_url` + `nome` da escola (fallback: Promover) |
| Rodapé *"Powered by Promover"* | **Configurável** | Controlado por `exibir_promover` (`true` por padrão) |
| `--escola-destaque-tinta` | **Automático** | Calcular luminância relativa de `--escola-destaque`: se `L > 0.52`, usar `#1D2A44`; senão, usar `#FFFFFF` |
| 6 cores das áreas BNCC (`por`..`ing`) | **Não (fixas)** | Consistência pedagógica e ligação direta com o ícone **F1** |
| 4 cores das faixas SAEB/SPAECE | **Não (fixas)** | Leitura rápida em gráficos, relatórios e Mapa de Calor |

---

## 5. Responsividade, Toque e Navegação

- **Desktop (`>= 1024px`):**
  - Aluno: topbar horizontal fixa (`Início`, `Matérias`, `Tarefas`, `Boletim`), `max-width: 1120px`, grid `3×2` para as 6 áreas BNCC.
  - Professor / Gestão: topbar escura + sidebar fixa (`228px`) à esquerda.
- **Tablet (`768px – 1023px`):**
  - Grid de matérias `2×3`; tabelas do Mapa de Calor com rolagem horizontal suave (`overflow-x: auto`).
- **Mobile (`<= 767px`, testado até `360px`):**
  - Aluno: topbar compacta (`ícone + título + constância + série`) + **Bottom Nav fixa** com **4 abas** (`Início`, `Matérias`, `Tarefas`, `Boletim`).
  - Seletor dos **4 bimestres fixos** em barra segmentada horizontal única (`1º Bim | 2º Bim | 3º Bim | 4º Bim`).
  - Botões, alternativas `A–D` e chips de motivo de erro com **área de toque mínima de `44×44 px`**.

---

## 6. Checklist Visual para IAs antes de concluir qualquer Etapa

- [ ] A tela segue fielmente a prancha correspondente em `docs/design/`?
- [ ] Todas as cores de marca usam variáveis `--escola-*` (zero `#1D2A44` ou `#FFD23F` hardcoded onde deveria adaptar ao white-label)?
- [ ] Contraste WCAG AA (`>= 4.5:1`) preservado em botões, badges BNCC e células do Mapa de Calor?
- [ ] Layout mobile verificado em `360px` sem sobreposição de texto ou overflow horizontal?
- [ ] Alternativas das questões exibidas na ordem fixa **`A`, `B`, `C`, `D`** (nunca embaralhadas)?
- [ ] Selo discreto *"Personalizado pela escola"* aparece apenas quando existe delta aplicado?
- [ ] Rodapé *"Powered by Promover"* respeita a flag `exibir_promover`?
- [ ] SVGs didáticos `<= 25 KB`, sem `<script>`, sem links externos e legíveis em fundo claro?
- [ ] Imagens de upload passam por compressão **WebP (`<= 150 KB`, máx. `1200 px`)**?
- [ ] Relatório Diagnóstico imprime limpo em **1 folha A4** via `window.print()`?
