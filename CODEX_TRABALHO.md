# CODEX_TRABALHO.md — Manual de Escopo Seguro para o OpenAI Codex

> **Leia antes de executar qualquer tarefa.**  
> Seu papel neste repositório (`promover-fund2`) é **exclusivamente criar conteúdo pedagógico BNCC** em JSON + ilustrações SVG didáticas quando pedagogicamente necessárias. Você **NÃO** é responsável por banco de dados, segurança, autenticação, interface ou deploy.

---

## 1. Zona PERMITIDA vs. Zona PROIBIDA

### ✅ VOCÊ SÓ PODE CRIAR OU EDITAR:
- `conteudo/ef06/<area>/<id>.json`
- `conteudo/ef07/<area>/<id>.json`
- `conteudo/ef08/<area>/<id>.json`
- `conteudo/ef09/<area>/<id>.json`
- `conteudo/mapa-bncc.json` *(apenas adicionar/atualizar entradas de assuntos)*
- `img/bncc/<assunto-id>/*.svg` *(opcional, se preferir SVG em arquivo externo)*

### ⛔ VOCÊ É PROIBIDO DE TOCAR EM:
- `supabase/**` *(schema SQL, RLS, Edge Functions)*
- `scripts/**` *(não altere nem enfraqueça `validar.js`)*
- `AGENTS.md`, `agente.md`, `BANCO_DE_DADOS.md`, `GUIA_VISUAL.md`, `ESPECIFICACAO_CONTEUDO.md`, `ROADMAP_EXECUCAO.md`, `RASTREABILIDADE.md`, `README.md`, `PLANO_CONTEUDO_BNCC.md`, `CODEX_TRABALHO.md`
- `js/**`, `css/**`, `*.html`, `docs/**`, `img/*.png`, `img/*.svg` *(logos oficiais)*
- **Nunca execute `git push`**, nunca troque visibilidade do repositório e **nunca** acesse ou edite a pasta `ciclo2`.

---

## 2. Como trabalhar em cada turno (mini-lotes de 3 assuntos)

1. Leia o exemplo oficial [`conteudo/exemplo/ef07-mat-b1-01.exemplo.json`](./conteudo/exemplo/ef07-mat-b1-01.exemplo.json) e a tabela de [`PLANO_CONTEUDO_BNCC.md`](./PLANO_CONTEUDO_BNCC.md) (**Lotes 1 e 2 já foram aprovados — comece pelo Lote 3**).
2. Produza **no máximo 3 assuntos por vez** (1 série × 1 área × 1 bimestre) — isso mantém alta qualidade pedagógica e facilita a revisão humana.
3. Salve cada arquivo no caminho exato: `conteudo/<serie>/<area>/<id>.json`.
4. Atualize `conteudo/mapa-bncc.json` registrando cada assunto com:
   - `id`, `serie`, `area`, `bimestre`, `ordem`, `titulo`, `habilidades_bncc`, `prereqs`, `minutos`, `status: "ativo"`, `arquivo`, e **`temas_aluno`** (array de **3 a 6 termos cotidianos** sem código BNCC, ex.: `["Reta numérica", "Saldo e temperatura", "Números negativos"]`).
5. Rode o validador oficial:
   ```powershell
   & "C:\Program Files\nodejs\node.exe" scripts/validar.js
   ```
   *(ou `node scripts/validar.js` se estiver no PATH).*
6. Só entregue sua resposta quando `scripts/validar.js` retornar **`"status": "OK"`** e **`"erros": 0`**.
7. No final, informe apenas: arquivos criados, contagem de questões/SVGs (explicando onde o SVG foi necessário e onde não foi), se usou frações verticais (`[[frac:NUM|DEN]]`), e qualquer dúvida pedagógica para revisão humana.

---

## 3. Qualidade Pedagógica das 15 Questões (`q01`..`q15`) — REGRAS OBRIGATÓRIAS

Cada assunto deve ter **exatamente 15 questões** (`q01`..`q15`): **5 Básicas** (`nivel: 1`), **6 Intermediárias** (`nivel: 2`) e **4 Desafio** (`nivel: 3`).  
As alternativas são fixas **`A`, `B`, `C`, `D`**, nunca duplicadas, e cada letra deve aparecer entre **2 e 6 vezes** no gabarito das 15 questões.

### 3.1 Alternativas com tamanhos equilibrados
- **Evitar** que a resposta correta seja identificável pelo comprimento (ex.: a mais longa ou a mais detalhada).
- **Manter** estruturas gramaticais, tempo verbal e níveis de detalhamento semelhantes nas 4 alternativas (`A`, `B`, `C`, `D`).
- **Evitar** que somente a alternativa correta apresente justificativa, explicação ou ressalva (ex.: *"..., pois isso garante..."*).

### 3.2 Alternativas erradas plausíveis (distratores reais)
Os distratores devem representar **erros reais de aprendizagem** (confusão de sinal, troca de conceito próximo, inversão de causa e efeito, erro típico de leitura ou etapa pulada na conta).

❌ **Exemplo ruim:**
> Qual efeito a perspectiva linear produz em uma pintura?
> - A) Perfume.
> - B) Movimento mecânico.
> - C) Som.
> - D) Sensação de profundidade.

✅ **Exemplo melhorado:**
> Qual é a principal finalidade da perspectiva linear em uma pintura?
> - A) Intensificar o contraste entre cores.
> - B) Destacar a textura das superfícies.
> - C) Equilibrar a iluminação da cena.
> - D) Representar a profundidade do espaço.

### 3.3 Dificuldade pedagógica verdadeira
- **Básicas (`q01`–`q05`, `nivel: 1`):** exigem **compreensão** do conteúdo (identificar conceito, ler representação simples, aplicar ideia direta).
- **Intermediárias (`q06`–`q11`, `nivel: 2`):** exigem **interpretação e aplicação** (resolver situação-problema do cotidiano, interpretar texto/gráfico/imagem, conectar etapas).
- **Desafio (`q12`–`q15`, `nivel: 3`):** exigem **raciocínio, comparação e análise** (integrar mais de uma ideia, comparar cenários, avaliar afirmações, justificar escolha ou resolver problema em múltiplas etapas).

### 3.4 Critérios adicionais obrigatórios
- **Evitar** alternativas absurdas, cômicas ou infantis.
- **Evitar** pistas involuntárias (concordância de gênero/número que entrega a certa, repetição de palavra-chave do enunciado apenas na correta, uso mecânico de *"sempre"*, *"nunca"*, *"todas as anteriores"*).
- **Evitar** respostas previsíveis por eliminação superficial.
- **Garantir** uma **única resposta inequivocamente correta**.
- **Utilizar** erros conceituais comuns como distratores.
- **Manter** todas as alternativas dentro do contexto da pergunta.
- **`comentario` obrigatório (`>= 30` chars):** explique o passo a passo de forma clara e acolhedora, e quando ajudar, mencione brevemente por que o erro mais comum não funciona (nunca escreva apenas *"A resposta é B"*).

---

## 4. Frações na Vertical (`[[frac:NUM|DEN]]`) — OBRIGATÓRIO

Alunos do 6º ao 9º ano compreendem **muito melhor** frações escritas na **vertical** (numerador sobre traço horizontal sobre denominador), e **não** na horizontal (`3/4`, `(x+1)/2`).

A plataforma renderiza automaticamente a sintaxe nativa **`[[frac:NUM|DEN]]`** na vertical em **todos os campos de texto**: `teoria[].html`, `teoria[].guarde`, `dicas[].titulo`, `dicas[].texto`, `questoes[].enunciado`, `questoes[].alternativas[A..D]` e `questoes[].comentario`.

**Exemplos corretos:**
- `[[frac:3|4]]` → três quartos na vertical
- `[[frac:1|2]] + [[frac:1|4]] = [[frac:3|4]]`
- `[[frac:x + 1|2]] = 5`
- `v = [[frac:Δs|Δt]]`
- `[[frac:casos favoráveis|casos possíveis]]`
- `Escala [[frac:1|100 000]]`

**Regras:**
- ❌ **Não** escreva frações matemáticas na horizontal como `3/4`, `1/2`, `(a+b)/2`, `CO/H` quando for representar fração ou razão matemática — use sempre `[[frac:NUM|DEN]]`.
- ✅ Continue usando `/` normalmente apenas para **datas** (`15/03`), **placar/contagem** (`12/15 acertos`) ou **alternativas de texto** (`sim/não`, `certo/errado`).
- ❌ **Nunca** escreva sintaxe quebrada (`[[frac:3/4]]`, `[[frac:|4]]`, sem fechar `]]`). O `scripts/validar.js` bloqueia erros.
- ✅ Dentro de **ilustrações SVG**, desenhe frações na **vertical** usando `<text>` (numerador) + `<line>` horizontal + `<text>` (denominador) — nunca escreva `3/4` solto dentro do SVG nem `[[frac:...]]` dentro de tag `<svg>`.

---

## 5. Ilustrações SVG Didáticas — Somente Quando Necessário (0, 1 ou 2+)

- **Não crie SVG decorativo ou forçado:** se um assunto de Língua Portuguesa, História, Inglês ou Geografia for melhor explicado por texto curto, exemplos comentados e tabela HTML limpa, o SVG é **opcional** (pode ter `0` SVGs).
- **Onde a visualização é essencial, use quantas ilustrações forem necessárias (1, 2 ou mais SVGs!):**
  - Exemplos típicos: frações, comparação de partes, reta numérica, ângulos, triângulos, polígonos, áreas/volumes/planificações, plano cartesiano, sistemas de equações, gráficos de funções, Teorema de Tales/Pitágoras, parábola, árvores de probabilidade, circuitos elétricos, óptica/lentes, olho humano, sistema nervoso, cadeias alimentares, ondas, estrutura atômica, escala de pH, camadas da Terra, placas tectônicas, fases da Lua/eclipses, escalas/mapas/relevo/bacias hidrográficas, preposições de lugar em inglês.
- **Onde colocar os SVGs:**
  - Nos blocos de `teoria[].svg` (pode haver mais de um bloco com SVG no mesmo assunto!).
  - Quando uma **questão específica** precisar de figura para ser resolvida (ex.: ler ângulo num triângulo, interpretar gráfico de barras/setores, contar partes sombreadas de fração, analisar circuito), inclua o campo opcional **`svg`** diretamente na questão (`questoes[i].svg`).
- **Padrões técnicos obrigatórios para todo SVG:**
  - `viewBox` explícito (ex.: `viewBox="0 0 600 200"`).
  - Fontes legíveis no celular (`font-size >= 13` no `viewBox`).
  - Peso `<= 25 KB` por SVG, cores compatíveis com fundo claro `#FBF7EF` / `#FFFFFF` e alto contraste.
  - **Proibido** `<script>`, `<foreignObject>`, handlers inline (`onload`, `onclick`…) e links externos (`http://`, `https://`, exceto `xmlns="http://www.w3.org/2000/svg"`).
  - **Proibido** código BNCC ou ID interno dentro do SVG.

---

## 6. Linguagem, Leitura Mobile e Conferência Factual

1. **Linguagem para 11–14 anos (`pt-BR`):** clara, respeitosa, exemplos do dia a dia brasileiro/cearense (temperatura, cantina, futebol, ônibus, mercado, Caatinga, energia solar/eólica). Sem infantilizar e sem tom de cursinho pré-vestibular.
2. **Leitura confortável no celular:** parágrafos curtos (**2–4 linhas**), uso leve de `<strong>`, mínimo **3 blocos** de teoria (`t1`, `t2`, `t3`), cada um com caixa `guarde` objetiva.
3. **ZERO código BNCC visível ao aluno:** nunca escreva `EF07MA01`, `EF06LP04`, `ef07-mat-b1-01` etc. dentro de `titulo`, `subtitulo`, `titulo_aluno`, `descricao_aluno`, `teoria`, `dicas`, `enunciado`, `alternativas`, `comentario` ou textos de `svg`. Use apenas **`titulo_aluno`** (`1..40` chars, ex.: `"Reta numérica"`) e **`descricao_aluno`**.
4. **Conferência factual:** revise **toda** conta matemática, fração, sinal, data histórica, dado geográfico, regra gramatical e frase em inglês **antes** de salvar.
