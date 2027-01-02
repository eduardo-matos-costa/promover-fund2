# ESPECIFICACAO_CONTEUDO.md — Contrato BNCC, SVGs, 15 Questões e Deltas

> Qualquer humano ou IA que criar ou editar conteúdo pedagógico em `conteudo/` **DEVE** seguir este contrato. O script `node scripts/validar.js` valida automaticamente cada regra abaixo.

---

## 1. Convenção de IDs (Imutáveis)

- **Série:** `ef06`, `ef07`, `ef08`, `ef09`
- **Área (6 fixas):** `por`, `mat`, `cie`, `his`, `geo`, `ing`
- **Bimestre (4 fixos):** `b1`, `b2`, `b3`, `b4`
- **ID do assunto:** `<serie>-<area>-<bimestre>-<ordem2digitos>`
  - Exemplos: `ef06-por-b1-01`, `ef07-mat-b1-01`, `ef08-cie-b3-04`, `ef09-ing-b4-02`
- **Caminho do arquivo oficial:**
  `conteudo/<serie>/<area>/<id>.json`
  *(O arquivo modelo em `conteudo/exemplo/ef07-mat-b1-01.exemplo.json` serve apenas como referência viva.)*
- **IDs das questões oficiais:** **`q01` até `q15`** (imutáveis após publicação; nunca renumere nem exclua).
- **IDs das questões criadas pelo professor (delta):** **`c01`, `c02`, `c03`…** (prefixo `c` = custom).
- **Códigos BNCC:** regex oficial `^EF(0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}$`
  - Exemplos válidos: `EF07MA01`, `EF06LP04`, `EF69LP03`, `EF67LP12`, `EF89LP02`, `EF08CI05`, `EF09HI10`, `EF07GE03`, `EF06LI08`.

---

## 2. Estrutura JSON de um assunto oficial (`conteudo/**/*.json`)

Consulte o exemplo completo e validado em [`conteudo/exemplo/ef07-mat-b1-01.exemplo.json`](./conteudo/exemplo/ef07-mat-b1-01.exemplo.json).

Campos obrigatórios:

| Campo | Tipo | Regra |
|---|---|---|
| `versao` | `number` | Inteiro incremental (`1`, `2`…) |
| `id` | `string` | Mesmo ID do nome do arquivo e de `mapa-bncc.json` |
| `serie` | `string` | `ef06` \| `ef07` \| `ef08` \| `ef09` |
| `area` | `string` | `por` \| `mat` \| `cie` \| `his` \| `geo` \| `ing` |
| `bimestre` | `number` | `1` \| `2` \| `3` \| `4` |
| `titulo` | `string` | Claro e direto (até 90 caracteres) |
| `subtitulo` | `string` | Frase curta explicando o objetivo para o aluno |
| `minutos` | `number` | Tempo estimado (recomendado `15–25`) |
| `habilidades_bncc` | `array` | Lista de `{ codigo, titulo_aluno, descricao_aluno, descricao_oficial? }` — **`titulo_aluno` (2–4 palavras, máx. 40 chars)** e `descricao_aluno` são exibidos ao aluno e aos pais; `codigo` (`EF07MAxx`) é exclusivo do painel do professor/coordenação |
| `prereqs` | `string[]` | IDs de assuntos anteriores (pode ser outra série!) |
| `teoria` | `array` | Mínimo **3 blocos** `{ id, titulo, html, guarde, svg? }` |
| `dicas` | `array` | Mínimo **3 dicas** `{ titulo, texto }` |
| `questoes` | `array` | **Exatamente 15 questões** (`q01`..`q15`) |

---

## 3. Regras das 15 questões (`q01`..`q15`)

- **Distribuição obrigatória de dificuldade:**
  - **5 Básicas** (`nivel: 1`) — `q01` a `q05` (exigem **compreensão** do conteúdo)
  - **6 Intermediárias** (`nivel: 2`) — `q06` a `q11` (exigem **interpretação e aplicação**)
  - **4 Desafio** (`nivel: 3`) — `q12` a `q15` (exigem **raciocínio, comparação e análise**)
- **Alternativas:** exatamente **`A`, `B`, `C`, `D`** (padrão adequado para Fundamental II). **Nunca embaralhe.**
- **Qualidade pedagógica das alternativas (obrigatório):**
  - Tamanhos, estruturas gramaticais e níveis de detalhamento equilibrados (nunca entregar a correta pelo comprimento ou por justificativa exclusiva).
  - Distratores plausíveis baseados em **erros reais de aprendizagem** (zero alternativas absurdas/infantis ou eliminação superficial).
  - Uma única resposta inequivocamente correta, todas dentro do contexto da pergunta. Detalhes e exemplos em [`CODEX_TRABALHO.md`](./CODEX_TRABALHO.md).
- **Gabarito (`correta`):** uma das chaves `'A' | 'B' | 'C' | 'D'`, **equilibrado** (cada letra entre **2 e 6 vezes** nas 15 questões, sem alternativas duplicadas).
- **Frações na vertical (`[[frac:NUM|DEN]]`):** sempre que houver fração ou razão matemática em `teoria`, `guarde`, `dicas`, `enunciado`, `alternativas` ou `comentario`, use a sintaxe nativa **`[[frac:NUM|DEN]]`** (ex.: `[[frac:3|4]]`, `[[frac:x + 1|2]]`), em vez de frações horizontais (`3/4`).
- **Ilustrações SVG sob necessidade pedagógica:** inclua **0, 1 ou mais SVGs** (`teoria[].svg` e, quando uma questão depender de figura, `questoes[].svg`) — somente onde ajudar de verdade a compreender o conteúdo (sem SVG decorativo forçado).
- **Busca offline (`temas_aluno`):** cada entrada em `conteudo/mapa-bncc.json` deve trazer `temas_aluno` com **2 ou mais termos cotidianos** (sem código BNCC) para alimentar `#/buscar`.
- **Leitura mobile:** parágrafos curtos (2–4 linhas em telas de `360px`).
- **Habilidade (`habilidade`):** deve pertencer à lista `habilidades_bncc` do próprio assunto.
- **Comentário (`comentario`):** explicação clara, passo a passo e acolhedora (não apenas "a resposta é B").
- **Enunciado (`enunciado`):** linguagem adequada a 11–14 anos, contextualizada no cotidiano quando possível, sem erros de `pt-BR`.

---

## 4. Regras de ilustrações SVG didáticas

- Podem ficar inline no campo `svg` do bloco de teoria (`teoria[].svg`) **ou** da questão (`questoes[].svg`) **ou** em arquivo externo em `img/bncc/<assunto-id>/<nome>.svg`.
- **Tamanho máximo:** `<= 25 KB` por SVG.
- **Segurança obrigatória:** proibido `<script>`, `<foreignObject>`, handlers inline (`onload`, `onclick`, `onerror`…), referências a URLs externas (`http://`, `https://`) e vazamento de códigos BNCC.
- **Legibilidade:** sempre usar `viewBox` explícito, texto legível em celular (`font-size >= 13` no `viewBox`) e cores compatíveis com o fundo claro `#FFFFFF` / `#FBF7EF`.
- **Frações dentro de SVGs:** desenhe sempre na **vertical** (`<text>` numerador + `<line>` horizontal + `<text>` denominador) — não use `[[frac:...]]` nem `3/4` horizontal dentro do SVG.
- **Critério pedagógico:** use SVGs quando o visual for essencial ou claramente útil (frações, retas numéricas, ângulos, triângulos, gráficos, plano cartesiano, óptica, circuitos, sistemas do corpo, escalas/mapas, linhas do tempo). Quando o assunto for mais bem explicado por texto e tabela HTML, o SVG é opcional.

---

## 5. Contrato do Delta de Edição do Professor (`public.conteudo_deltas.delta_json`)

Quando o professor personaliza um assunto **para a escola**, o Supabase salva **apenas o que mudou**:

```json
{
  "versao_base": 1,
  "teoria_patches": {
    "t1": {
      "titulo": "Título ajustado pelo professor",
      "html": "<p>Texto adaptado para a turma...</p>",
      "guarde": "Resumo personalizado"
    }
  },
  "imagens_extras": [
    {
      "id": "img-01",
      "alvo": "teoria:t2",
      "path": "escola-assets/<escola_id>/<assunto_id>/img-01.webp",
      "legenda": "Esquema feito no quadro em 12/02",
      "largura": 960,
      "altura": 540,
      "tamanho_kb": 78
    }
  ],
  "questoes_editadas": {
    "q03": {
      "enunciado": "Enunciado adaptado...",
      "comentario": "Dica que o professor deu em sala..."
    }
  },
  "questoes_ocultas": ["q14"],
  "questoes_adicionadas": [
    {
      "id": "c01",
      "nivel": 2,
      "habilidade": "EF07MA04",
      "enunciado": "Questão criada pelo professor...",
      "alternativas": { "A": "...", "B": "...", "C": "...", "D": "..." },
      "correta": "B",
      "comentario": "Explicação passo a passo."
    }
  ]
}
```

### Regra de mesclagem (client-side)
1. Carrega o JSON oficial da Cloudflare Pages (`conteudo/.../*.json`).
2. Se houver delta com `versao` mais nova que o cache local, baixa `delta_json` do Supabase.
3. Aplica na ordem: `teoria_patches` → `imagens_extras` → `questoes_editadas` → remove `questoes_ocultas` → adiciona `questoes_adicionadas`.
4. **Resetar para o original:** apagar/zerar o delta devolve instantaneamente o conteúdo oficial da Promover sem perder histórico de diagnósticos antigos.

---

## 6. Regras de compressão de imagens do professor

- Aceitar upload de `image/jpeg`, `image/png` e `image/webp`.
- Redimensionar no navegador (`<canvas>`) para largura máxima de **`1200 px`**.
- Converter para **`WebP`**, qualidade `0.78` (se passar de `150 KB`, reduzir gradualmente até `0.55`).
- Recusar upload se ainda exceder **`150 KB`** (exibir aviso claro ao professor).
- **Meta:** 100 imagens de professores ocupam apenas **~8–12 MB** no Supabase Storage Free (limite gratuito: 1 GB).

---

## 7. Como produzir conteúdo em lote sem quebrar nada

1. Escolha **1 bimestre × 1 série** ou **1 bimestre × todas as 6 áreas** por vez.
2. Cadastre cada novo assunto em `conteudo/mapa-bncc.json`.
3. Crie `conteudo/<serie>/<area>/<id>.json` copiando a estrutura de `conteudo/exemplo/ef07-mat-b1-01.exemplo.json`.
4. Rode `node scripts/validar.js` até retornar `"status": "OK"`.
5. Faça commit pequeno por lote (facilita revisão pedagógica).
