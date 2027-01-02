# agente.md — Manual Técnico de Arquitetura (`promover-fund2`)

> **Versão:** `v1.0.3` (`?v=0.5.3`) · **Data:** 02/01/2027 · **Público:** desenvolvedores e agentes de IA.  
> Antes deste arquivo, leia [`AGENTS.md`](./AGENTS.md).

---

## 1. Visão do produto

O **Promover Fundamental II (`promover-fund2`)** é uma plataforma web/PWA educacional **white-label** para alunos do **6º ao 9º ano** (11–14 anos), alinhada integralmente à **BNCC**, organizada em **4 bimestres fixos** (padrão Ceará), abrangendo **6 áreas desde o início** e operada no modelo **1 Repo-Base + N Instâncias Isoladas (`ADR-11` · `ESCOLA_FIXA=true`)**:

| Código | Área | Cor fixa | Sigla |
|---|---|---|---|
| `por` | Língua Portuguesa | `#E4572E` | `LP` |
| `mat` | Matemática | `#3D5A98` | `MA` |
| `cie` | Ciências | `#2A9D8F` | `CI` |
| `his` | História | `#E8A33D` | `HI` |
| `geo` | Geografia | `#B86B35` | `GE` |
| `ing` | Língua Inglesa | `#8E5BB5` | `LI` |

A própria **Promover** opera como **Escola #1 (`slug = 'promover'`)** para validar o produto com alunos presenciais antes de fechar parcerias com escolas externas.

---

## 2. Arquitetura (Custo Fixo R$ 0)

| Camada | Tecnologia | Custo | Papel |
|---|---|---|---|
| Front-end / PWA | HTML/CSS/JS vanilla (zero-build, **Mobile-First real**) + `sw.js` | R$ 0 | Interface pensada primeiro para celular (`360px–430px`) e expandida para tablet/PC (`@media min-width`), offline-first |
| Hospedagem + Conteúdo oficial | **Cloudflare Pages Free** (`scripts/build-pages.js` → `dist/`) | R$ 0 | Banda ilimitada para HTML/CSS/JS, logos estáticas e **todo o banco BNCC oficial** (`conteudo/ef06..ef09/*.json`), isolando `docs/`, `scripts/` e `supabase/` |
| Banco + Auth + Storage + Functions | **Supabase Free** (`sa-east-1`, 1 projeto por escola parceira) | R$ 0 | Isolamento físico por escola (cota cheia individual), progresso (`salvar_progresso_aluno` `SECURITY INVOKER`), diagnósticos e **deltas de edição** |
| Keepalive anti-pausa | **GitHub Actions Free** (`.github/workflows/keepalive-supabase.yml`) | R$ 0 | Ping automático a cada 4 dias em todas as instâncias cadastradas em `INSTANCES` (evita pausa após 7 dias) |
| Gráficos | `Chart.js` local (`js/vendor/chart.umd.min.js`) | R$ 0 | Evolução por bimestre e barras por habilidade BNCC sem depender de CDN externo |
| Relatório para pais | Renderização no cliente (`window.print()` + texto WhatsApp) | R$ 0 | Zero custo de geração de PDF em servidor |

### Princípio-chave: Base Estática + Camada de Edição (Delta)

O maior risco do Supabase Free é estourar o tráfego (*egress*) servindo teoria e imagens para centenas de alunos. Por isso:

1. **Conteúdo oficial** (`conteudo/ef06..ef09/*.json`) fica na **Cloudflare Pages Free** → **0 byte de egresso no Supabase**.
2. Quando um professor **edita** teoria, adiciona imagem ou altera/adiciona/remove questão, o sistema grava em `public.conteudo_deltas` **apenas a diferença (`delta_json`)** para o par **`(escola_id, assunto_id)`**.
3. O front-end aplica em tempo real:
   `assuntoFinal = aplicarDelta(baseOficialJson, deltaDaEscola)`
   com cache local por `versao` do delta (só baixa novamente do Supabase quando `updated_at` ou `versao` mudar).
4. **Decisão de escopo das edições (escola × turma):**
   - Padrão do produto: **nível de escola (`escola_id + assunto_id`)**, pois nas escolas parceiras da região (Ceará) normalmente há **1 professor por disciplina do 6º ao 9º ano**. Isso evita duplicar registros e imagens por turma e mantém o banco gratuito muito leve.
   - O professor **pode** personalizar a ordem/ativação de assuntos por turma via `public.tarefas_turma` (qual assunto é tarefa da semana, prazo, se está visível para o 7º A e não para o 7º B) — sem duplicar conteúdo nem gastar armazenamento.

---

## 3. Sistema White-Label (1 Repo-Base, N Instâncias Isoladas)

- Cada escola parceira roda em **projeto Cloudflare Pages próprio** conectado ao **mesmo repositório `promover-fund2`** com `ESCOLA_PADRAO=<slug>` e `ESCOLA_FIXA=true` (`scripts/provisionar-escola.js` e `docs/PROVISIONAR_ESCOLA.md`).
- No modo `ESCOLA_FIXA=false` (fallback legado), a identidade é carregada via `?escola=<slug>`.
- A coordenação pode enviar a **logo diretamente em PNG/JPG/WebP** em `escola.html` (compressão automática no navegador para WebP `≤ 150 KB`, `512 px`, salva em `escola-assets/<escola_id>/logo.webp`).
- Todas as cores de marca usam variáveis CSS dinâmicas:
  - `--escola-primaria` (padrão Promover: `#1D2A44`)
  - `--escola-destaque` (padrão Promover: `#FFD23F`)
  - `--escola-fundo` (padrão Promover: `#FBF7EF`)
- As **6 cores das áreas BNCC** e feedback certo/errado (`--verde: #2BA36B`, `--vermelho: #D64545`) permanecem fixas para consistência pedagógica.
- **Atribuição da Promover (`exibir_promover`):**
  - Começa **`true`** por padrão → exibe discretamente *"Powered by Promover"* no rodapé e na tela de login de escolas parceiras.
  - Futuramente pode virar `false` por escola em 1 campo do banco (white-label 100% puro), sem alterar código.
- **Logo mãe da Promover:** salva em `img/logo-promover-claro.svg` e `img/logo-promover-escuro.svg`.
- **Ícones oficiais da frente Fund. II (Opção F1 — "Hexágono 6 áreas BNCC"):**
  - **Aluno:** `img/icon.svg`, `img/icon-192.png`, `img/icon-512.png` e `img/apple-touch-icon.png` (fundo `#FBF7EF`).
  - **Professor / Gestão:** `img/icon-prof.svg`, `img/icon-prof-192.png`, `img/icon-prof-512.png` e `img/apple-touch-icon-prof.png` (fundo `#1D2A44` com selo `✓`).

---

## 4. Os 4 perfis do sistema (`role`)

| Papel | Quem é | O que enxerga | O que pode fazer |
|---|---|---|---|
| `super_admin` | Equipe Promover | Todas as escolas | Criar/pausar escolas, definir branding/flag `exibir_promover`, gerar acessos iniciais da coordenação, exportar backup global |
| `coordenador` | Direção / Coordenação da escola | Apenas a própria `escola_id` | Editar logo/cores da escola, criar/arquivar turmas (`6º A`, `7º B`…), cadastrar professores e alunos em lote (CSV), ver **Mapa de Calor BNCC** da escola |
| `professor` | Professor da matéria | Apenas turmas vinculadas (`turma_professores`) | Enviar missões/tarefas da semana (`tarefas_turma`), editar conteúdo por delta (`conteudo_deltas`), ver diagnóstico por turma/habilidade e gerar resumo para pais |
| `aluno` | Estudante (11–14 anos) | Apenas os próprios dados + conteúdo da escola | Estudar teoria + SVGs + dicas, responder as 15 questões, ver o **Relatório Diagnóstico**, revisar erros e acompanhar evolução por bimestre |

---

## 5. Login sem e-mail para alunos (LGPD)

Crianças e adolescentes de 11–14 anos **não** precisam informar e-mail pessoal, CPF, endereço ou WhatsApp pessoal.

- **Tela de login do aluno:**
  - **Modo padrão em instância dedicada (`ESCOLA_FIXA=true`):** apenas **2 campos** — **Usuário ou matrícula** + **Senha ou PIN** (com faixa discreta `.escola-fixa-banner` identificando a escola).
  - **Modo multi-escola (`ESCOLA_FIXA=false`):** 3 campos (Código da escola + Usuário + Senha).
- **Mapeamento interno (Edge Function `auth-aluno`):**
  - O servidor normaliza o usuário (`[a-z0-9._-]`) e gera o identificador sintético:
    `<usuario>@<slug>.aluno.promover.local`
  - Cria/autentica no Supabase Auth **sem depender de SMTP** (`email_confirm: true`).
  - **Staff (`super_admin`, `coordenador`, `professor`)** entra com e-mail real normalmente.
- **Isolamento em computadores compartilhados (laboratório):**
  - Chaves de `localStorage` **sempre** usam prefixo `<escola_slug>:<user_id>`.
  - Tela de boas-vindas exibe troca rápida: *"Continuar como [Nome] · Não sou [Nome] / Trocar aluno"*.
  - Botão **Sair** limpa o estado da sessão atual para o próximo aluno não ver dados do colega.

---

## 6. Experiência do aluno e duração dos blocos

- Cada assunto foi pensado para **15–25 minutos** (linguagem clara, direta e respeitosa para 11–14 anos — sem infantilizar e sem jargão de cursinho pré-vestibular).
- Fluxo de cada assunto:
  1. **Abertura** (o que vai aprender + temas/objetivos em linguagem simples, **sem códigos BNCC técnicos** + pré-requisito)
  2. **Teoria didática** (blocos curtos + exemplos cotidianos + **ilustrações SVG** leves)
  3. **Dicas rápidas** ("atalhos e pegadinhas comuns")
  4. **15 questões comentadas** (`q01`..`q15`: 5 Básicas → 6 Intermediárias → 4 Desafio, alternativas `A–D` fixas, explicação imediata)
  5. **Relatório Diagnóstico Final** *(especificação completa abaixo)*
- **Busca instantânea de assuntos (custo R$ 0 / offline):** acessível em **1 toque pela lupa `🔍` na topbar do `Início`** ou pela **barra fixa no topo de `Matérias`** (`#/buscar`). Pesquisa **100% no cliente** sobre `conteudo/mapa-bncc.json` (zero consultas ao Supabase), ignorando acentos/maiúsculas, varrendo os 4 bimestres da série do aluno e permitindo expandir para séries anteriores (`6º–9º ano`) para reforço de base — sem exibir códigos técnicos BNCC.
- **Checkpoints & salvamento questão a questão:** a cada resposta nas 15 questões, salva automaticamente (nunca perde progresso se a internet cair ou o celular fechar) e celebra a passagem de nível (`5 Básicas ✓ → 6 Intermediárias → 4 Desafio`).
- **Acessibilidade de leitura (`A- / A+`):** controle discreto de tamanho de fonte na tela de Teoria e Questões para facilitar leitura em celulares pequenos ou por alunos com dislexia.
- **Motivação saudável (herdando os aprendizados do ENEM):** sem XP vazio, com constância semanal leve, medalhas por assunto/bimestre concluído e destaque positivo para superação de erros.

---

## 7. Especificação oficial do Relatório Diagnóstico Final

Como o usuário não tinha o modelo antigo em mãos, fica definida abaixo a especificação oficial para implementação na Etapa 3 — gerada **100% no navegador** (custo R$ 0), exibida ao aluno ao terminar as 15 questões e disponível também no painel do professor/coordenação (com opção de impressão em A4/PDF e resumo copiável para os pais).

### 7.1 Classificação em 4 faixas (inspirada em SAEB / SPAECE — Ceará)

| Faixa | Acerto nas 15 questões | Cor | Rótulo para o aluno | Ação automática sugerida |
|---|---|---|---|---|
| 1 | `0–4` (`0%–27%`) | `#D64545` | **Abaixo do esperado · Reforçar base** | Reler teoria + revisar pré-requisito (mesmo de série anterior!) e refazer questões Básicas |
| 2 | `5–8` (`33%–53%`) | `#E8A33D` | **Em desenvolvimento · Quase lá** | Revisar Dicas rápidas + refazer somente as questões erradas em 3 dias |
| 3 | `9–12` (`60%–80%`) | `#3D5A98` | **Adequado · Bom domínio** | Avançar no bimestre e focar nas questões de Desafio que errou |
| 4 | `13–15` (`87%–100%`) | `#2BA36B` | **Avançado · Assunto dominado** | Liberado para desafios extras e monitoria/ajuda aos colegas |

> *Obs.: se o professor adicionou ou ocultou questões via delta, as faixas são calculadas proporcionalmente por `%` de acerto sobre o total ativo.*

### 7.2 Os 6 blocos obrigatórios do relatório

1. **Cabeçalho:** Logo da escola (ou Promover), nome do aluno, turma, série, bimestre, disciplina, título do assunto, data e selo da faixa (ex.: `Adequado · 11/15 · 73%`).
2. **Raio-X por Nível (3 indicadores):**
   - **Básicas** (`x/5`) — se `< 4/5`, dispara alerta prioritário de base.
   - **Intermediárias** (`x/6`)
   - **Desafio** (`x/4`)
3. **Desempenho por Assunto / Habilidade:**
   - **Visão do Aluno e dos Pais:** exibe apenas o **nome amigável** (`titulo_aluno` + `descricao_aluno`), ex.: **`Reta numérica — 4/5 (80%)`**, **`Saldo e temperatura — 2/5 (40%)`**, **`Regra dos sinais — 5/5 (100%)`** — **sem códigos técnicos `EF07MAxx`**.
   - **Visão do Professor / Coordenação:** pode exibir o código oficial BNCC ao lado do nome amigável para planejamento pedagógico e Mapa de Calor.
4. **Diagnóstico dos Erros (por que errou):**
   - Ao errar uma questão, o aluno (opcionalmente e em 1 toque) marca o motivo: `Faltou conteúdo`, `Interpretação`, `Desatenção / conta` ou `Pressa`.
   - O relatório consolida qual causa apareceu mais vezes para orientar a revisão em sala.
5. **Próximo Passo Recomendado (automático):**
   - Se errou pré-requisito estrutural (mapeado em `prereqs` no `mapa-bncc.json`), aponta o assunto anterior — inclusive de **outra série** (ex.: aluno do 8º ano com lacuna em frações → recomenda revisar `ef06-mat-b2-01`).
   - Lista as questões erradas com botão **Refazer só os erros**.
6. **Ações do Relatório (custo R$ 0):**
   - **Baixar / Imprimir PDF** (CSS `@media print` limpo em 1 folha A4).
   - **Copiar resumo para pais (WhatsApp):** gera um texto curto e acolhedor com nota, faixa, ponto forte e ponto para reforçar em casa (**sem códigos BNCC** e sem expor notas de outros alunos).

### 7.3 Visão agregada para Professor e Coordenação (Mapa de Calor BNCC)

A partir da tabela `public.diagnosticos_assuntos` (apenas números compactos por aluno × assunto), o painel gera:
- **Mapa de calor por turma:** linhas = habilidades BNCC, colunas = % de domínio da turma (ex.: *"7º B: `EF07MA02` com 38% de acerto — revisar em sala"*).
- **Lista de alunos em alerta:** destaca quem está na faixa *Abaixo do esperado* (`< 33%`) ou com mais de 2 tarefas atrasadas.

---

## 8. Editor do Professor (Delta no nível da Escola)

O professor entra no assunto pelo painel e clica em **Personalizar para minha escola**:
- **Editar teoria:** modifica qualquer bloco por `bloco_id` (mostra selo *"Personalizado pela escola"* + botão *"Restaurar original Promover"*).
- **Adicionar imagem:** upload passa por compressão automática no `<canvas>` do navegador para **WebP** (`largura máx. 1200 px`, qualidade `0.78`, limite rígido `<= 150 KB`) antes de subir ao Supabase Storage (`escola-assets/<escola_id>/<assunto_id>/`).
- **Editar / ocultar / adicionar questões:**
  - Editar questão oficial `q01`..`q15` → salva patch em `delta_json.questoes_editadas[qid]`.
  - Ocultar questão oficial → adiciona `qid` em `delta_json.questoes_ocultas[]` (nunca apaga a base).
  - Adicionar questão própria → cria ID `c01`, `c02`… em `delta_json.questoes_adicionadas[]`.
- Toda edição é salva pela Edge Function `salvar-delta` (valida vínculo do professor à escola e impede JSON malformado/pesado) e incrementa `versao` para invalidar o cache local dos alunos automaticamente.

---

## 9. Boas práticas herdadas de `ciclo2` (Promover ENEM)

1. **`?v=` sincronizado** em todos os HTMLs e em `sw.js` (inclusive `CACHE`).
2. **Validador permanente `scripts/validar.js`** obrigatório antes de todo commit.
3. **Alternativas fixas** (nunca embaralhar) e **IDs de questão imutáveis** (*append-only*).
4. **Lock otimista `FOR UPDATE`** na sincronização de progresso (`salvar_progresso_aluno`).
5. **Backup completo `.json` manual semanal** pelo `super_admin` (o Supabase Free não faz backup automático).
6. **Lembrete de pausa do Supabase Free:** o plano Free pausa após 7 dias sem uso (basta reativar no painel).
