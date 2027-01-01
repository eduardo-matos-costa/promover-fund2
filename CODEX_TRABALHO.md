# CODEX_TRABALHO.md — Manual de Escopo Seguro para o OpenAI Codex

> **Leia antes de executar qualquer tarefa.**  
> Seu papel neste repositório (`promover-fund2`) é **exclusivamente criar conteúdo pedagógico BNCC** em JSON + SVGs didáticos leves. Você **NÃO** é responsável por banco de dados, segurança, autenticação, interface ou deploy.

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
- `AGENTS.md`, `agente.md`, `BANCO_DE_DADOS.md`, `GUIA_VISUAL.md`, `ESPECIFICACAO_CONTEUDO.md`, `ROADMAP_EXECUCAO.md`, `RASTREABILIDADE.md`, `README.md`, `PLANO_CONTEUDO_BNCC.md`
- `js/**`, `css/**`, `*.html`, `docs/**`, `img/*.png`, `img/*.svg` *(logos oficiais)*
- **Nunca execute `git push`**, nunca troque visibilidade do repositório e **nunca** acesse ou edite a pasta `ciclo2`.

---

## 2. Como trabalhar em cada turno (mini-lotes de 3 assuntos)

1. Leia o exemplo oficial [`conteudo/exemplo/ef07-mat-b1-01.exemplo.json`](./conteudo/exemplo/ef07-mat-b1-01.exemplo.json) e a tabela de [`PLANO_CONTEUDO_BNCC.md`](./PLANO_CONTEUDO_BNCC.md).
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
7. No final, informe apenas: arquivos criados, contagem de questões/SVGs e qualquer dúvida pedagógica para revisão humana.

---

## 3. Checklist pedagógico anti-vício de IA (obrigatório)

1. **Linguagem para 11–14 anos (`pt-BR`):** clara, respeitosa, exemplos do dia a dia brasileiro/cearense (temperatura, cantina, futebol, ônibus, mercado, Caatinga, energia solar/eólica). Sem infantilizar e sem tom de cursinho pré-vestibular.
2. **Leitura confortável no celular:** parágrafos curtos (**2–4 linhas**), uso leve de `<strong>`, mínimo **3 blocos** de teoria (`t1`, `t2`, `t3`), cada um com caixa `guarde` objetiva.
3. **Pelo menos 1 SVG didático original por assunto:**
   - Sempre com `viewBox` explícito (ex.: `viewBox="0 0 600 180"`).
   - Fontes legíveis no celular (`font-size >= 13` no `viewBox`).
   - Peso `<= 25 KB`, cores compatíveis com fundo claro `#FBF7EF` / `#FFFFFF`.
   - **Proibido** `<script>`, `<foreignObject>`, handlers inline (`onload`, `onclick`…) e links externos (`http://`, `https://`).
4. **Exatamente 15 questões (`q01`..`q15`):**
   - **5 Básicas** (`nivel: 1`: `q01`–`q05`), **6 Intermediárias** (`nivel: 2`: `q06`–`q11`), **4 Desafio** (`nivel: 3`: `q12`–`q15`).
   - Alternativas fixas **`A`, `B`, `C`, `D`** — **nunca duplicadas**, tamanhos equilibrados (a alternativa correta não pode ser sempre a mais longa!).
   - **Gabarito equilibrado:** cada letra (`A`, `B`, `C`, `D`) deve aparecer entre **2 e 6 vezes** nas 15 questões.
   - **`comentario` obrigatório (`>= 30` chars):** explique o passo a passo de forma acolhedora (nunca escreva só *"A resposta é B"*).
5. **ZERO código BNCC visível ao aluno:** nunca escreva `EF07MA01`, `EF06LP04`, `ef07-mat-b1-01` etc. dentro de `titulo`, `subtitulo`, `titulo_aluno`, `descricao_aluno`, `teoria`, `dicas`, `enunciado` ou `comentario`. Use apenas **`titulo_aluno`** (`1..40` chars, ex.: `"Reta numérica"`) e **`descricao_aluno`**.
6. **Conferência factual:** revise toda conta matemática, data histórica, dado geográfico, regra gramatical e frase em inglês **antes** de salvar.
