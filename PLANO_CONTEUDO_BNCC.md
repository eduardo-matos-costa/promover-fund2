# PLANO_CONTEUDO_BNCC.md — Grade Curricular Oficial (`promover-fund2`)

> **Objetivo:** dar ao **OpenAI Codex** (ou qualquer autor/IA de conteúdo) a lista **fechada** de assuntos, IDs imutáveis, códigos BNCC válidos, pré-requisitos (`prereqs`), necessidade real de ilustrações SVG e orientação de frações na vertical (`[[frac:NUM|DEN]]`) para os **4 bimestres (6º ao 9º ano — 288 assuntos)** — eliminando improvisos e duplicações.
>
> **Regra de ritmo:** produza **1 mini-lote por vez** (**3 assuntos = 1 série × 1 área × 1 bimestre**), atualize `conteudo/mapa-bncc.json` (incluindo `temas_aluno`) e rode `node scripts/validar.js` até dar `"status": "OK"`.

---

## Resumo Geral de Progresso

| Lote | Bimestre | Séries | Assuntos | Status |
|---|---|---|---|---|
| **Lote 1** | 1º Bimestre | 6º e 7º ano | 36 | ✅ **Aprovado e concluído** |
| **Lote 2** | 1º Bimestre | 8º e 9º ano | 36 | ✅ **Aprovado e concluído** |
| **Lote 3** | 2º Bimestre | 6º e 7º ano | 36 | ⏳ **Próximo (liberar ao Codex)** |
| **Lote 4** | 2º Bimestre | 8º e 9º ano | 36 | ⏳ Pendente |
| **Lote 5** | 3º Bimestre | 6º e 7º ano | 36 | ⏳ Pendente |
| **Lote 6** | 3º Bimestre | 8º e 9º ano | 36 | ⏳ Pendente |
| **Lote 7** | 4º Bimestre | 6º e 7º ano | 36 | ⏳ Pendente |
| **Lote 8** | 4º Bimestre | 8º e 9º ano | 36 | ⏳ Pendente |
| **Total** | **4 bimestres** | **6º ao 9º ano** | **288** | **72/288 aprovados (25%)** |

> **Legenda da coluna `Ilustração SVG / Frações`:**
> - **Opcional:** crie SVG somente se realmente facilitar a compreensão; texto claro e tabelas HTML já resolvem bem.
> - **Recomendada (1 SVG):** 1 esquema visual objetivo melhora bastante a aprendizagem.
> - **Essencial (1–2 SVGs) / Essencial (2+ SVGs):** conteúdo visualmente dependente — incluir 1, 2 ou mais SVGs didáticos (na `teoria[]` e, quando útil, também em `questoes[].svg`).
> - **`[[frac:NUM|DEN]]`:** usar frações **na vertical** em `teoria`, `dicas`, `enunciado`, `alternativas` e `comentario` (e desenhar frações na vertical dentro dos SVGs).

---

## Lote 1 — 1º Bimestre · 6º e 7º ano (36 assuntos) — ✅ APROVADO E CONCLUÍDO

### 6º Ano (`ef06` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef06-por-b1-01` | Leitura, gênero notícia e fato vs. opinião | `EF06LP01`, `EF06LP02` | `[]` | Recomendada (1 SVG): pirâmide invertida da notícia (Manchete → Lide → Corpo) |
| `por` | `ef06-por-b1-02` | Substantivos, adjetivos e construção de sentido | `EF06LP04`, `EF06LP05` | `[]` | Opcional: mapa mental ligando substantivo + adjetivos |
| `por` | `ef06-por-b1-03` | Coesão, pontuação e produção de relato | `EF69LP07`, `EF06LP11` | `["ef06-por-b1-02"]` | Opcional: linha do tempo do relato com conectores |
| `mat` | `ef06-mat-b1-01` | Sistema de numeração decimal e números naturais | `EF06MA01`, `EF06MA02` | `[]` | Essencial (1 SVG): quadro posicional (Milhar · Centena · Dezena · Unidade) |
| `mat` | `ef06-mat-b1-02` | Adição, subtração, multiplicação e divisão de naturais | `EF06MA03` | `["ef06-mat-b1-01"]` | Recomendada (1 SVG): diagrama das 4 operações inversas |
| `mat` | `ef06-mat-b1-03` | Múltiplos, divisores, divisibilidade e números primos | `EF06MA05`, `EF06MA06` | `["ef06-mat-b1-02"]` | Recomendada (1 SVG): crivo simples de 1 a 30 |
| `cie` | `ef06-cie-b1-01` | Misturas homogêneas, heterogêneas e separação | `EF06CI01`, `EF06CI03` | `[]` | Essencial (1–2 SVGs): filtração e decantação rotuladas |
| `cie` | `ef06-cie-b1-02` | Transformações físicas e químicas no dia a dia | `EF06CI02` | `["ef06-cie-b1-01"]` | Recomendada (1 SVG): gelo derretendo vs. papel queimando |
| `cie` | `ef06-cie-b1-03` | A célula como unidade da vida e níveis de organização | `EF06CI05`, `EF06CI06` | `[]` | Essencial (1–2 SVGs): escada Célula → Tecido → Órgão → Sistema → Organismo |
| `his` | `ef06-his-b1-01` | Tempo histórico, calendários e fontes históricas | `EF06HI01`, `EF06HI02` | `[]` | Essencial (1 SVG): linha do tempo a.C. / d.C., décadas e séculos |
| `his` | `ef06-his-b1-02` | Origem da humanidade, Pré-História e povoamento da América | `EF06HI03`, `EF06HI04` | `["ef06-his-b1-01"]` | Recomendada (1 SVG): linha do tempo Paleolítico → Neolítico → Metais |
| `his` | `ef06-his-b1-03` | Primeiras civilizações: Mesopotâmia e Egito Antigo | `EF06HI07` | `["ef06-his-b1-02"]` | Essencial (1 SVG): mapa esquemático do Crescente Fértil |
| `geo` | `ef06-geo-b1-01` | Paisagem, lugar e espaço geográfico | `EF06GE01`, `EF06GE02` | `[]` | Recomendada (1 SVG): paisagem natural vs. humanizada |
| `geo` | `ef06-geo-b1-02` | Orientação, pontos cardeais e coordenadas geográficas | `EF06GE08` | `[]` | Essencial (1–2 SVGs): rosa dos ventos e grade lat/lon |
| `geo` | `ef06-geo-b1-03` | Movimentos da Terra, fusos horários e estações do ano | `EF06GE03` | `["ef06-geo-b1-02"]` | Essencial (1–2 SVGs): rotação (dia/noite) e translação (estações) |
| `ing` | `ef06-ing-b1-01` | Cumprimentos, apresentações e informações pessoais | `EF06LI01`, `EF06LI02` | `[]` | Opcional: balões de diálogo curto |
| `ing` | `ef06-ing-b1-02` | Verbo To Be no presente (afirmativa, negativa e perguntas) | `EF06LI19` | `["ef06-ing-b1-01"]` | Recomendada (1 SVG): tabela visual ligando pronomes a `am/is/are` |
| `ing` | `ef06-ing-b1-03` | Vocabulário escolar, números e dias da semana | `EF06LI07`, `EF06LI16` | `[]` | Opcional: card visual de mochila escolar + calendário semanal |

### 7º Ano (`ef07` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef07-por-b1-01` | Reportagem, notícia e checagem de informações | `EF69LP03`, `EF07LP01` | `["ef06-por-b1-01"]` | Opcional: comparativo Notícia vs. Reportagem |
| `por` | `ef07-por-b1-02` | Sujeito, predicado e concordância verbal básica | `EF07LP04`, `EF07LP06` | `["ef06-por-b1-02"]` | Recomendada (1 SVG): frase fatiada separando Sujeito, Verbo e Complemento |
| `por` | `ef07-por-b1-03` | Advérbios, preposições e coesão textual | `EF07LP09`, `EF07LP12` | `["ef07-por-b1-02"]` | Opcional: tabela de circunstâncias |
| `mat` | `ef07-mat-b1-01` | Números inteiros, reta numérica e operações básicas | `EF07MA03`, `EF07MA04` | `["ef06-mat-b1-02"]` | Essencial (1 SVG): reta numérica crescente |
| `mat` | `ef07-mat-b1-02` | Frações equivalentes, comparação e números racionais | `EF07MA08`, `EF07MA10` | `["ef06-mat-b1-03"]` | Essencial (2 SVGs) + `[[frac:NUM|DEN]]`: barras de frações equivalentes |
| `mat` | `ef07-mat-b1-03` | Operações com racionais e porcentagem no cotidiano | `EF07MA02`, `EF07MA12` | `["ef07-mat-b1-02"]` | Essencial (1–2 SVGs) + `[[frac:NUM|DEN]]`: barra percentual ligada a fração e decimal |
| `cie` | `ef07-cie-b1-01` | Máquinas simples: alavancas, roldanas e plano inclinado | `EF07CI01` | `[]` | Essencial (1–2 SVGs): 3 classes de alavanca (Apoio, Força, Resistência) |
| `cie` | `ef07-cie-b1-02` | Temperatura, calor e formas de propagação térmica | `EF07CI02`, `EF07CI03` | `[]` | Essencial (1 SVG): Condução, Convecção e Irradiação numa panela |
| `cie` | `ef07-cie-b1-03` | Equilíbrio termodinâmico e combustíveis no cotidiano | `EF07CI04`, `EF07CI05` | `["ef07-cie-b1-02"]` | Recomendada (1 SVG): gráfico de dois corpos atingindo equilíbrio térmico |
| `his` | `ef07-his-b1-01` | Idade Moderna e Renascimento Cultural | `EF07HI01`, `EF07HI04` | `[]` | Opcional: comparativo Teocentrismo vs. Antropocentrismo |
| `his` | `ef07-his-b1-02` | Reformas Religiosas e formação das monarquias europeias | `EF07HI05`, `EF07HI07` | `["ef07-his-b1-01"]` | Recomendada (1 SVG): linha do tempo 1517 → Contrarreforma |
| `his` | `ef07-his-b1-03` | Grandes Navegações e o encontro de mundos | `EF07HI02`, `EF07HI06` | `["ef07-his-b1-01"]` | Essencial (1 SVG): mapa esquemático das rotas marítimas ibéricas |
| `geo` | `ef07-geo-b1-01` | Formação territorial do Brasil e suas fronteiras | `EF07GE01`, `EF07GE02` | `["ef06-geo-b1-02"]` | Essencial (1 SVG): evolução Tordesilhas → Madri → Atual |
| `geo` | `ef07-geo-b1-02` | Regionalização do Brasil: IBGE e regiões geoeconômicas | `EF07GE04` | `["ef07-geo-b1-01"]` | Essencial (1 SVG): 5 regiões IBGE vs. 3 complexos regionais |
| `geo` | `ef07-geo-b1-03` | Domínios morfoclimáticos e biomas brasileiros (destaque Caatinga) | `EF07GE11` | `["ef07-geo-b1-02"]` | Essencial (1 SVG): 6 biomas brasileiros destacando a Caatinga (Ceará) |
| `ing` | `ef07-ing-b1-01` | Simple Past: verbos regulares e rotina no passado | `EF07LI15`, `EF07LI16` | `["ef06-ing-b1-02"]` | Opcional: tabela visual `-ed`, `-d`, `-ied` |
| `ing` | `ef07-ing-b1-02` | Simple Past: verbos irregulares e biografias curtas | `EF07LI04`, `EF07LI16` | `["ef07-ing-b1-01"]` | Opcional: cartões Base → Past |
| `ing` | `ef07-ing-b1-03` | Conectores temporais e compreensão de textos narrativos | `EF07LI07`, `EF07LI18` | `["ef07-ing-b1-02"]` | Opcional: linha do tempo *First, Then, After that, Finally* |

---

## Lote 2 — 1º Bimestre · 8º e 9º ano (36 assuntos) — ✅ APROVADO E CONCLUÍDO

### 8º Ano (`ef08` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef08-por-b1-01` | Texto de opinião, tese e argumentos | `EF69LP03`, `EF08LP03` | `["ef07-por-b1-01"]` | Opcional: esquema Tese → Argumentos → Exemplos → Conclusão |
| `por` | `ef08-por-b1-02` | Transitividade verbal e complementos (OD e OI) | `EF08LP07`, `EF08LP09` | `["ef07-por-b1-02"]` | Recomendada (1 SVG): fluxograma "Quem? → O quê? / A quem?" |
| `por` | `ef08-por-b1-03` | Voz ativa, voz passiva e efeitos de sentido | `EF08LP08` | `["ef08-por-b1-02"]` | Recomendada (1 SVG): setas sujeito agente vs. paciente |
| `mat` | `ef08-mat-b1-01` | Potenciação, raízes e notação científica | `EF08MA01`, `EF08MA02` | `["ef07-mat-b1-01"]` | Essencial (1 SVG) + `[[frac:NUM|DEN]]`: escala de potências de 10 |
| `mat` | `ef08-mat-b1-02` | Expressões algébricas, monômios e valor numérico | `EF08MA06` | `["ef07-mat-b1-01"]` | Recomendada (1 SVG) + `[[frac:NUM|DEN]]`: máquina de substituição de `x` |
| `mat` | `ef08-mat-b1-03` | Porcentagem, acréscimos e descontos sucessivos | `EF08MA04` | `["ef07-mat-b1-03"]` | Essencial (1 SVG) + `[[frac:NUM|DEN]]`: barra 10% + 10% vs. 20% |
| `cie` | `ef08-cie-b1-01` | Fontes de energia renováveis e não renováveis | `EF08CI01`, `EF08CI05` | `["ef07-cie-b1-03"]` | Recomendada (1 SVG): Solar/Eólica (forte no Ceará) vs. Fósseis |
| `cie` | `ef08-cie-b1-02` | Circuitos elétricos básicos, corrente e potência | `EF08CI02`, `EF08CI03` | `[]` | Essencial (2 SVGs): circuito em série e circuito em paralelo |
| `cie` | `ef08-cie-b1-03` | Consumo de energia elétrica em kWh e economia em casa | `EF08CI04` | `["ef08-cie-b1-02"]` | Recomendada (1 SVG) + `[[frac:NUM|DEN]]`: gráfico de consumo em kWh |
| `his` | `ef08-his-b1-01` | Iluminismo e crítica ao Antigo Regime | `EF08HI01` | `["ef07-his-b1-02"]` | Opcional: comparativo Absolutismo vs. Iluminismo |
| `his` | `ef08-his-b1-02` | Revolução Industrial e mudanças no trabalho | `EF08HI03` | `["ef08-his-b1-01"]` | Recomendada (1 SVG): Artesanato → Manufatura → Maquinofatura |
| `his` | `ef08-his-b1-03` | Independência dos Estados Unidos e Revolução Francesa | `EF08HI02`, `EF08HI04` | `["ef08-his-b1-01"]` | Recomendada (1 SVG): linha do tempo 1776 → 1789 |
| `geo` | `ef08-geo-b1-01` | População mundial: crescimento, pirâmides e migrações | `EF08GE01`, `EF08GE03` | `[]` | Essencial (1–2 SVGs): pirâmide etária jovem vs. envelhecida |
| `geo` | `ef08-geo-b1-02` | Regionalização do mundo: continentes, Norte/Sul e desenvolvimento | `EF08GE05`, `EF08GE06` | `["ef07-geo-b1-02"]` | Recomendada (1 SVG): comparativo de IDH, renda e expectativa de vida |
| `geo` | `ef08-geo-b1-03` | América Latina: território, economia e desigualdades | `EF08GE09`, `EF08GE10` | `["ef08-geo-b1-02"]` | Essencial (1 SVG): mapa esquemático das Américas |
| `ing` | `ef08-ing-b1-01` | Futuro com *Will* e *Going to* | `EF08LI14` | `["ef07-ing-b1-01"]` | Opcional: quadro decisão na hora vs. plano feito |
| `ing` | `ef08-ing-b1-02` | Comparativos e superlativos em inglês | `EF08LI15` | `[]` | Opcional: escada *big → bigger → the biggest* |
| `ing` | `ef08-ing-b1-03` | Estratégias de leitura em inglês (skimming e scanning) | `EF08LI06`, `EF08LI07` | `[]` | Opcional: infográfico rápido de leitura |

### 9º Ano (`ef09` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef09-por-b1-01` | Artigo de opinião, contra-argumentação e posicionamento crítico | `EF89LP03`, `EF89LP04` | `["ef08-por-b1-01"]` | Opcional: balança argumentativa |
| `por` | `ef09-por-b1-02` | Orações subordinadas adverbiais e sentido das conjunções | `EF09LP08`, `EF09LP11` | `["ef08-por-b1-02"]` | Opcional: tabela colorida de sentidos |
| `por` | `ef09-por-b1-03` | Concordância nominal, verbal e regência essencial | `EF09LP04`, `EF09LP07` | `["ef08-por-b1-02"]` | Opcional: card de pegadinhas certo vs. errado |
| `mat` | `ef09-mat-b1-01` | Números reais, irracionais e radicais na reta numérica | `EF09MA02`, `EF09MA03` | `["ef08-mat-b1-01"]` | Essencial (2 SVGs) + `[[frac:NUM|DEN]]`: diagrama de Venn + reta com raízes |
| `mat` | `ef09-mat-b1-02` | Produtos notáveis e fatoração básica | `EF09MA09` | `["ef08-mat-b1-02"]` | Essencial (1–2 SVGs) + `[[frac:NUM|DEN]]`: quadrado geométrico `(a + b)²` |
| `mat` | `ef09-mat-b1-03` | Equações do 2º grau e fórmula de Bhaskara | `EF09MA09` | `["ef09-mat-b1-02"]` | Essencial (1 SVG) + `[[frac:NUM|DEN]]`: fluxograma `a, b, c → Δ → raízes` |
| `cie` | `ef09-cie-b1-01` | Estados físicos da matéria e estrutura do átomo | `EF09CI01`, `EF09CI03` | `["ef06-cie-b1-02"]` | Essencial (2 SVGs): partículas sólido/líquido/gasoso + átomo |
| `cie` | `ef09-cie-b1-02` | Tabela periódica e transformações químicas balanceadas | `EF09CI02`, `EF09CI03` | `["ef09-cie-b1-01"]` | Essencial (1 SVG): ficha do elemento + balanceamento visual |
| `cie` | `ef09-cie-b1-03` | Ondas sonoras, luz e espectro eletromagnético | `EF09CI05`, `EF09CI06` | `[]` | Essencial (2 SVGs): anatomia da onda + espectro eletromagnético |
| `his` | `ef09-his-b1-01` | Proclamação da República e Primeira República no Brasil | `EF09HI01`, `EF09HI02` | `[]` | Recomendada (1 SVG): linha do tempo 1889–1930 |
| `his` | `ef09-his-b1-02` | Primeira Guerra Mundial e crise de 1929 | `EF09HI10`, `EF09HI12` | `["ef08-his-b1-02"]` | Recomendada (1 SVG): diagrama das alianças |
| `his` | `ef09-his-b1-03` | Era Vargas e industrialização brasileira | `EF09HI06` | `["ef09-his-b1-01"]` | Recomendada (1 SVG): 3 fases (Provisório · Constitucional · Estado Novo) |
| `geo` | `ef09-geo-b1-01` | Globalização, tecnologia e redes de circulação | `EF09GE02`, `EF09GE05` | `["ef08-geo-b1-02"]` | Opcional: mapa conceitual de redes |
| `geo` | `ef09-geo-b1-02` | Europa: diversidade, economia e União Europeia | `EF09GE09`, `EF09GE10` | `["ef08-geo-b1-02"]` | Recomendada (1 SVG): esquema da UE, euro e desafios |
| `geo` | `ef09-geo-b1-03` | Ásia e Oceania: potências econômicas e demografia | `EF09GE09`, `EF09GE11` | `["ef08-geo-b1-01"]` | Recomendada (1 SVG): gráfico comparativo de população/economia |
| `ing` | `ef09-ing-b1-01` | Conectores argumentativos (*Although, However, Therefore*) | `EF09LI14` | `["ef08-ing-b1-03"]` | Opcional: tabela de ligação lógica |
| `ing` | `ef09-ing-b1-02` | Verbos modais (*should, must, have to, can*) | `EF09LI16` | `[]` | Recomendada (1 SVG): escala de força permissão → obrigação |
| `ing` | `ef09-ing-b1-03` | Orações condicionais (*First Conditional* — `if + present, will`) | `EF09LI15` | `["ef08-ing-b1-01"]` | Opcional: esquema causa → efeito |

---

## Lote 3 — 2º Bimestre · 6º e 7º ano (36 assuntos) — ⏳ PRÓXIMO

### 6º Ano (`ef06` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef06-por-b2-01` | Conto, fábula e elementos da narrativa | `EF69LP47`, `EF06LP30` | `["ef06-por-b1-03"]` | Recomendada (1 SVG): esquema de enredo (Situação inicial → Conflito → Clímax → Desfecho) |
| `por` | `ef06-por-b2-02` | Artigos, numerais, pronomes e coesão referencial | `EF06LP04`, `EF06LP06` | `["ef06-por-b1-02"]` | Opcional: tabela visual de pronomes substituindo substantivos |
| `por` | `ef06-por-b2-03` | Tempos verbais básicos e concordância nominal | `EF06LP05`, `EF06LP06` | `["ef06-por-b2-02"]` | Recomendada (1 SVG): linha do tempo Passado · Presente · Futuro |
| `mat` | `ef06-mat-b2-01` | Frações: ideia de parte-todo, leitura e representação | `EF06MA07`, `EF06MA08` | `["ef06-mat-b1-03"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: círculos e barras divididas em partes iguais + reta numérica com frações |
| `mat` | `ef06-mat-b2-02` | Frações equivalentes, simplificação e comparação | `EF06MA07`, `EF06MA09` | `["ef06-mat-b2-01"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: tiras comparando frações equivalentes e maiores/menores (incluir `q.svg` em questões visuais) |
| `mat` | `ef06-mat-b2-03` | Adição e subtração de frações no cotidiano | `EF06MA10` | `["ef06-mat-b2-02"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: soma visual de fatias com mesmo denominador e denominadores diferentes |
| `cie` | `ef06-cie-b2-01` | Sistema nervoso: órgãos, sentidos e reflexos | `EF06CI07` | `["ef06-cie-b1-03"]` | **Essencial (1–2 SVGs)**: encéfalo, medula e nervos + arco reflexo simples |
| `cie` | `ef06-cie-b2-02` | Visão, lentes corretivas e interação com a luz | `EF06CI08` | `["ef06-cie-b2-01"]` | **Essencial (2 SVGs)**: anatomia do olho humano + formação de imagem (miopia/hipermetropia) |
| `cie` | `ef06-cie-b2-03` | Ossos, músculos, movimento e prevenção de acidentes | `EF06CI09`, `EF06CI10` | `["ef06-cie-b2-01"]` | Recomendada (1 SVG): atuação conjunta de músculo bíceps/tríceps e articulação |
| `his` | `ef06-his-b2-01` | Grécia Antiga: polis, Atenas e Esparta | `EF06HI09`, `EF06HI10` | `["ef06-his-b1-03"]` | Recomendada (1 SVG): quadro comparativo Atenas vs. Esparta + mapa esquemático do Mediterrâneo |
| `his` | `ef06-his-b2-02` | Roma Antiga: República, Império e cidadania | `EF06HI11`, `EF06HI12` | `["ef06-his-b2-01"]` | Recomendada (1 SVG): linha do tempo Monarquia → República → Império |
| `his` | `ef06-his-b2-03` | Legado greco-romano e vida cotidiana na Antiguidade | `EF06HI12`, `EF06HI15` | `["ef06-his-b2-02"]` | Opcional: infográfico conectando heranças (democracia, direito, idiomas) |
| `geo` | `ef06-geo-b2-01` | Mapas, legendas, escalas cartográficas e projeções | `EF06GE08`, `EF06GE09` | `["ef06-geo-b1-02"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: escala gráfica vs. numérica (`[[frac:1|100 000]]`) e elementos obrigatórios do mapa |
| `geo` | `ef06-geo-b2-02` | Relevo terrestre, agentes internos e externos | `EF06GE05`, `EF06GE06` | `["ef06-geo-b1-01"]` | **Essencial (1–2 SVGs)**: corte de montanha, planalto, planície e depressão |
| `geo` | `ef06-geo-b2-03` | Água no planeta, bacias hidrográficas e uso sustentável | `EF06GE04`, `EF06GE12` | `["ef06-geo-b2-02"]` | **Essencial (1–2 SVGs)**: partes de uma bacia hidrográfica e ciclo da água |
| `ing` | `ef06-ing-b2-01` | Família, rotinas e *Simple Present* (afirmativa) | `EF06LI19`, `EF06LI20` | `["ef06-ing-b1-02"]` | Opcional: árvore genealógica curta + regra do `-s/-es` na 3ª pessoa |
| `ing` | `ef06-ing-b2-02` | *Simple Present*: negativa e perguntas com *do/does* | `EF06LI20`, `EF06LI21` | `["ef06-ing-b2-01"]` | Recomendada (1 SVG): esquema visual ligando pronomes a `do/don't` e `does/doesn't` |
| `ing` | `ef06-ing-b2-03` | Horas, lugares da cidade e *there is / there are* | `EF06LI16`, `EF06LI18` | `["ef06-ing-b1-03"]` | Recomendada (1 SVG): relógio analógico com *o'clock / half past / quarter* |

### 7º Ano (`ef07` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef07-por-b2-01` | Crônica, humor, ironia e efeito de sentido | `EF69LP47`, `EF07LP03` | `["ef07-por-b1-01"]` | Opcional: texto curto e exemplos anotados em HTML |
| `por` | `ef07-por-b2-02` | Verbos transitivos, intransitivos e predicativo | `EF07LP05`, `EF07LP07` | `["ef07-por-b1-02"]` | Recomendada (1 SVG): frase colorida ligando verbo ao complemento |
| `por` | `ef07-por-b2-03` | Pontuação expressiva, diálogo e discurso direto/indireto | `EF07LP08`, `EF07LP11` | `["ef07-por-b1-03"]` | Opcional: comparativo fala direta vs. indireta |
| `mat` | `ef07-mat-b2-01` | Razão, proporção e grandeza diretamente proporcional | `EF07MA17` | `["ef07-mat-b1-02"]` | **Essencial (1–2 SVGs) + `[[frac:NUM|DEN]]`**: tabela proporcional + igualdade entre razões verticais |
| `mat` | `ef07-mat-b2-02` | Grandezas inversamente proporcionais e regra de três simples | `EF07MA17` | `["ef07-mat-b2-01"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: setas no mesmo sentido (direta) vs. sentidos opostos (inversa) |
| `mat` | `ef07-mat-b2-03` | Linguagem algébrica e equações do 1º grau | `EF07MA13`, `EF07MA18` | `["ef07-mat-b1-01"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: balança de dois pratos equilibrando a equação |
| `cie` | `ef07-cie-b2-01` | Ecossistemas brasileiros, cadeias alimentares e adaptações | `EF07CI07` | `["ef06-cie-b1-03"]` | **Essencial (1–2 SVGs)**: teia alimentar com produtores, consumidores e decompositores |
| `cie` | `ef07-cie-b2-02` | Impactos ambientais, extinção e conservação da Caatinga | `EF07CI08` | `["ef07-cie-b2-01"]` | Recomendada (1 SVG): cadeia de causa e efeito (desmatamento → solo → biodiversidade) |
| `cie` | `ef07-cie-b2-03` | Vacinação, saúde pública e indicadores sanitários | `EF07CI09`, `EF07CI10` | `["ef07-cie-b2-01"]` | Recomendada (1 SVG) + `[[frac:NUM|DEN]]`: gráfico de queda de doenças após campanhas de vacinação |
| `his` | `ef07-his-b2-01` | Povos indígenas do Brasil e diversidade cultural | `EF07HI08`, `EF07HI09` | `["ef07-his-b1-03"]` | Recomendada (1 SVG): mapa esquemático dos grandes troncos linguísticos |
| `his` | `ef07-his-b2-02` | Colonização portuguesa: açúcar, engenho e trabalho escravizado | `EF07HI10`, `EF07HI13` | `["ef07-his-b2-01"]` | Recomendada (1 SVG): esquema espacial do engenho colonial (casa-grande, senzala, moenda) |
| `his` | `ef07-his-b2-03` | Povos africanos, diáspora e resistências (quilombos) | `EF07HI14`, `EF07HI15` | `["ef07-his-b2-02"]` | Essencial (1 SVG): mapa esquemático das rotas do tráfico atlântico e focos de resistência |
| `geo` | `ef07-geo-b2-01` | População brasileira: densidade, migrações e diversidade | `EF07GE03`, `EF07GE04` | `["ef07-geo-b1-02"]` | Recomendada (1 SVG) + `[[frac:NUM|DEN]]`: mapa de fluxos migratórios e fórmula densidade = `[[frac:habitantes|área]]` |
| `geo` | `ef07-geo-b2-02` | Urbanização brasileira, metrópoles e mobilidade | `EF07GE04`, `EF07GE07` | `["ef07-geo-b2-01"]` | Recomendada (1 SVG): gráfico campo × cidade (1950–2020) |
| `geo` | `ef07-geo-b2-03` | Agropecuária, indústria e economia do Nordeste | `EF07GE06`, `EF07GE08` | `["ef07-geo-b1-03"]` | Recomendada (1 SVG): mapa esquemático das zonas do Nordeste (Zona da Mata, Agreste, Sertão) |
| `ing` | `ef07-ing-b2-01` | *Past Continuous* vs. *Simple Past* | `EF07LI15`, `EF07LI16` | `["ef07-ing-b1-02"]` | Recomendada (1 SVG): linha do tempo mostrando ação longa interrompida |
| `ing` | `ef07-ing-b2-02` | *Can / Could* para habilidades, pedidos e possibilidades | `EF07LI20` | `["ef07-ing-b1-01"]` | Opcional: quadro comparativo presente vs. passado/educação |
| `ing` | `ef07-ing-b2-03` | Leitura de notícias e infográficos em inglês | `EF07LI07`, `EF07LI08` | `["ef07-ing-b1-03"]` | Opcional: mininews anotada com palavras cognatas |

---

## Lote 4 — 2º Bimestre · 8º e 9º ano (36 assuntos) — ⏳ Pendente

### 8º Ano (`ef08` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef08-por-b2-01` | Resenha crítica, comentário e avaliação fundamentada | `EF69LP03`, `EF08LP03` | `["ef08-por-b1-01"]` | Opcional: quadro Resumo vs. Opinião com argumentos |
| `por` | `ef08-por-b2-02` | Período composto por coordenação e conjunções | `EF08LP11`, `EF08LP12` | `["ef08-por-b1-02"]` | Opcional: tabela dos 5 tipos de orações coordenadas |
| `por` | `ef08-por-b2-03` | Aposto, vocativo e uso da vírgula com precisão | `EF08LP10`, `EF08LP13` | `["ef08-por-b1-02"]` | Recomendada (1 SVG): frases anotadas destacando pausas corretas |
| `mat` | `ef08-mat-b2-01` | Equações e sistemas lineares do 1º grau com 2 incógnitas | `EF08MA07`, `EF08MA08` | `["ef07-mat-b2-03"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: duas retas se cruzando no plano cartesiano (solução do sistema) |
| `mat` | `ef08-mat-b2-02` | Plano cartesiano, gráficos de variação e proporcionalidade | `EF08MA07`, `EF08MA13` | `["ef08-mat-b2-01"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: plano cartesiano com quadrantes, pares `(x, y)` e reta |
| `mat` | `ef08-mat-b2-03` | Ângulos, polígonos regulares, mediatriz e bissetriz | `EF08MA15`, `EF08MA17` | `["ef07-mat-b2-01"]` | **Essencial (2+ SVGs)**: soma de ângulos internos, diagonais e construções com régua/compasso |
| `cie` | `ef08-cie-b2-01` | Reprodução humana, puberdade e sistemas reprodutores | `EF08CI07`, `EF08CI08` | `["ef06-cie-b1-03"]` | **Essencial (1–2 SVGs)**: esquemas didáticos dos sistemas reprodutores e ciclo menstrual |
| `cie` | `ef08-cie-b2-02` | Métodos contraceptivos e prevenção de ISTs | `EF08CI09`, `EF08CI10` | `["ef08-cie-b2-01"]` | Opcional: quadro comparativo de eficácia e proteção contra ISTs |
| `cie` | `ef08-cie-b2-03` | Reprodução sexuada, assexuada e hereditariedade básica | `EF08CI07` | `["ef08-cie-b2-01"]` | Recomendada (1 SVG): comparativo visual brotamento/bipartição vs. fusão de gametas |
| `his` | `ef08-his-b2-01` | Independências na América Latina e papel de líderes locais | `EF08HI07`, `EF08HI08` | `["ef08-his-b1-03"]` | Recomendada (1 SVG): mapa esquemático das independências hispano-americanas |
| `his` | `ef08-his-b2-02` | Brasil Imperial: Primeiro Reinado e Período Regencial | `EF08HI15`, `EF08HI16` | `["ef07-his-b2-02"]` | Recomendada (1 SVG): linha do tempo 1822 → 1831 → 1840 e revoltas regenciais |
| `his` | `ef08-his-b2-03` | Segundo Reinado, economia cafeeira e fim da escravidão | `EF08HI17`, `EF08HI19` | `["ef08-his-b2-02"]` | Recomendada (1 SVG): linha do tempo das leis abolicionistas (1850–1888) |
| `geo` | `ef08-geo-b2-01` | África: diversidade natural, cultura e herança colonial | `EF08GE05`, `EF08GE19` | `["ef08-geo-b1-02"]` | **Essencial (1 SVG)**: mapa esquemático das grandes regiões e biomas africanos |
| `geo` | `ef08-geo-b2-02` | Recursos naturais, conflitos e desenvolvimento na África | `EF08GE18`, `EF08GE20` | `["ef08-geo-b2-01"]` | Opcional: gráfico de indicadores ou mapa conceitual de recursos |
| `geo` | `ef08-geo-b2-03` | Estados Unidos e Canadá: economia, espaço e influência global | `EF08GE08`, `EF08GE12` | `["ef08-geo-b1-03"]` | Recomendada (1 SVG): esquema dos cinturões agrícolas/industriais da América do Norte |
| `ing` | `ef08-ing-b2-01` | Quantificadores (*much, many, a lot of, some, any*) | `EF08LI16` | `["ef06-ing-b2-01"]` | Opcional: tabela contáveis vs. incontáveis |
| `ing` | `ef08-ing-b2-02` | Prefixos, sufixos e formação de palavras em inglês | `EF08LI13` | `["ef08-ing-b1-03"]` | Opcional: mapa de famílias de palavras (*happy → unhappy → happiness*) |
| `ing` | `ef08-ing-b2-03` | Voz e opinião em textos digitais e podcasts | `EF08LI05`, `EF08LI08` | `["ef08-ing-b1-03"]` | Opcional: diálogo anotado com expressões de opinião |

### 9º Ano (`ef09` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef09-por-b2-01` | Texto dissertativo-argumentativo e progressão temática | `EF89LP03`, `EF89LP06` | `["ef09-por-b1-01"]` | Recomendada (1 SVG): arquitetura Introdução → D1 → D2 → Conclusão |
| `por` | `ef09-por-b2-02` | Orações subordinadas substantivas e adjetivas | `EF09LP08`, `EF09LP09` | `["ef09-por-b1-02"]` | Opcional: quadro comparativo restritiva vs. explicativa |
| `por` | `ef09-por-b2-03` | Figuras de linguagem, polissemia e ironia crítica | `EF89LP33`, `EF09LP12` | `["ef09-por-b1-01"]` | Opcional: pares de exemplos comentados |
| `mat` | `ef09-mat-b2-01` | Funções: conceito, domínio, imagem e gráficos | `EF09MA06` | `["ef08-mat-b2-02"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: diagrama de flechas + gráfico linear/afim no plano cartesiano |
| `mat` | `ef09-mat-b2-02` | Razão, proporção, escala e Teorema de Tales | `EF09MA07`, `EF09MA10` | `["ef07-mat-b2-01"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: feixe de paralelas cortadas por transversais + razões verticais |
| `mat` | `ef09-mat-b2-03` | Semelhança de triângulos e Teorema de Pitágoras | `EF09MA12`, `EF09MA13` | `["ef09-mat-b2-02"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: triângulo retângulo com quadrados sobre catetos e hipotenusa (`a² = b² + c²`) |
| `cie` | `ef09-cie-b2-01` | Genética básica: DNA, genes, cromossomos e leis de Mendel | `EF09CI08`, `EF09CI09` | `["ef08-cie-b2-03"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: quadro de Punnett com proporções `[[frac:3|4]]` e `[[frac:1|4]]` |
| `cie` | `ef09-cie-b2-02` | Evolução das espécies: seleção natural e evidências | `EF09CI10`, `EF09CI11` | `["ef09-cie-b2-01"]` | Recomendada (1 SVG): esquema seleção natural ao longo das gerações |
| `cie` | `ef09-cie-b2-03` | Biodiversidade, unidades de conservação e sustentabilidade | `EF09CI12`, `EF09CI13` | `["ef09-cie-b2-02"]` | Opcional: diagrama conectando conservação e equilíbrio ambiental |
| `his` | `ef09-his-b2-01` | Regimes totalitários e Segunda Guerra Mundial | `EF09HI13` | `["ef09-his-b1-02"]` | Recomendada (1 SVG): linha do tempo 1933–1945 com principais frentes |
| `his` | `ef09-his-b2-02` | Guerra Fria: mundo bipolar e corrida espacial | `EF09HI28`, `EF09HI29` | `["ef09-his-b2-01"]` | **Essencial (1 SVG)**: esquema comparativo EUA (Capitalismo) vs. URSS (Socialismo) |
| `his` | `ef09-his-b2-03` | Descolonização da África e da Ásia e o mundo pós-guerra | `EF09HI31` | `["ef09-his-b2-02"]` | Recomendada (1 SVG): linha do tempo 1947–1975 |
| `geo` | `ef09-geo-b2-01` | Fontes de energia no mundo e transição energética | `EF09GE13`, `EF09GE18` | `["ef08-cie-b1-01"]` | Recomendada (1 SVG): matriz energética mundial vs. brasileira |
| `geo` | `ef09-geo-b2-02` | Conflitos geopolíticos, fronteiras e organismos internacionais | `EF09GE08`, `EF09GE09` | `["ef09-geo-b1-02"]` | Recomendada (1 SVG): esquema ONU, conselhos e funções |
| `geo` | `ef09-geo-b2-03` | Urbanização global, megacidades e desigualdades socioespaciais | `EF09GE10`, `EF09GE11` | `["ef09-geo-b1-01"]` | Recomendada (1 SVG): gráfico comparativo de crescimento urbano |
| `ing` | `ef09-ing-b2-01` | *Present Perfect* (experiências e ligação passado–presente) | `EF09LI15`, `EF09LI16` | `["ef07-ing-b1-02"]` | Recomendada (1 SVG): linha do tempo *Simple Past* vs. *Present Perfect* |
| `ing` | `ef09-ing-b2-02` | Voz passiva em inglês em notícias e textos científicos | `EF09LI07`, `EF09LI14` | `["ef09-ing-b2-01"]` | Opcional: diagrama *Active → Passive* |
| `ing` | `ef09-ing-b2-03` | Análise de textos persuasivos, anúncios e fake news | `EF09LI06`, `EF09LI07` | `["ef09-ing-b1-01"]` | Opcional: checklist de leitura crítica |

---

## Lote 5 — 3º Bimestre · 6º e 7º ano (36 assuntos) — ⏳ Pendente

### 6º Ano (`ef06` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef06-por-b3-01` | Poema, ritmo, rima e imagens poéticas | `EF69LP48`, `EF06LP31` | `["ef06-por-b2-01"]` | Opcional: estrofe anotada com versos, rimas e estrofes |
| `por` | `ef06-por-b3-02` | Tirinhas, charges e leitura de linguagem verbal e não verbal | `EF69LP05`, `EF06LP01` | `["ef06-por-b1-01"]` | Recomendada (1 SVG): anatomia de quadro de HQ (balão de fala, pensamento, onomatopeia) |
| `por` | `ef06-por-b3-03` | Ortografia, acentuação básica e uso do dicionário | `EF06LP11`, `EF06LP12` | `["ef06-por-b2-03"]` | Opcional: quadro oxítona, paroxítona, proparoxítona |
| `mat` | `ef06-mat-b3-01` | Números decimais: leitura, reta numérica e comparação | `EF06MA01`, `EF06MA08` | `["ef06-mat-b2-01"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: quadro de décimos/centésimos/milésimos + fração decimal vertical |
| `mat` | `ef06-mat-b3-02` | Operações com números decimais no dinheiro e medidas | `EF06MA11` | `["ef06-mat-b3-01"]` | Recomendada (1 SVG): alinhamento vírgula abaixo de vírgula em soma/subtração |
| `mat` | `ef06-mat-b3-03` | Ângulos, polígonos, triângulos e quadriláteros | `EF06MA18`, `EF06MA25` | `["ef06-mat-b1-01"]` | **Essencial (2+ SVGs)**: agudo, reto, obtuso e raso + classificação de triângulos e quadriláteros |
| `cie` | `ef06-cie-b3-01` | Camadas da Terra: crosta, manto e núcleo | `EF06CI11` | `["ef06-geo-b2-02"]` | **Essencial (1 SVG)**: corte em fatia da Terra com camadas e profundidades |
| `cie` | `ef06-cie-b3-02` | Rochas, minerais, fósseis e história geológica | `EF06CI12` | `["ef06-cie-b3-01"]` | **Essencial (1 SVG)**: ciclo das rochas (magmática, sedimentar, metamórfica) |
| `cie` | `ef06-cie-b3-03` | Formato esférico da Terra, sombras e observação do céu | `EF06CI13`, `EF06CI14` | `["ef06-geo-b1-03"]` | **Essencial (1–2 SVGs)**: gnômon e variação da sombra ao longo do dia |
| `his` | `ef06-his-b3-01` | Idade Média: feudalismo e sociedade estamental | `EF06HI14`, `EF06HI16` | `["ef06-his-b2-02"]` | Recomendada (1 SVG): pirâmide social feudal (Clero, Nobreza, Servos) |
| `his` | `ef06-his-b3-02` | Império Bizantino, mundo islâmico e trocas culturais | `EF06HI15`, `EF06HI17` | `["ef06-his-b3-01"]` | Recomendada (1 SVG): mapa esquemático das rotas comerciais entre Oriente e Europa |
| `his` | `ef06-his-b3-03` | Reinos africanos antigos: Mali, Gana e comércio transaariano | `EF06HI14`, `EF06HI17` | `["ef06-his-b1-03"]` | Essencial (1 SVG): mapa esquemático das rotas de ouro e sal pelo Saara |
| `geo` | `ef06-geo-b3-01` | Tempo atmosférico, clima e fatores climáticos | `EF06GE05`, `EF06GE13` | `["ef06-geo-b1-03"]` | Recomendada (1 SVG): zonas térmicas da Terra (polar, temperada, tropical) |
| `geo` | `ef06-geo-b3-02` | Vegetação mundial e relação com clima e relevo | `EF06GE05`, `EF06GE11` | `["ef06-geo-b3-01"]` | Recomendada (1 SVG): comparativo floresta tropical, savana, deserto, tundra |
| `geo` | `ef06-geo-b3-03` | Atividades econômicas: setores primário, secundário e terciário | `EF06GE06`, `EF06GE07` | `["ef06-geo-b1-01"]` | Opcional: fluxo da matéria-prima → indústria → comércio |
| `ing` | `ef06-ing-b3-01` | *Present Continuous* (ações acontecendo agora) | `EF06LI20` | `["ef06-ing-b1-02"]` | Opcional: tabela visual `am/is/are + verb-ing` |
| `ing` | `ef06-ing-b3-02` | Preposições de lugar (*in, on, under, next to, between*) | `EF06LI21` | `["ef06-ing-b1-03"]` | **Essencial (1 SVG)**: bolinha e caixa demonstrando cada preposição visualmente |
| `ing` | `ef06-ing-b3-03` | Adjetivos possessivos e descrição de objetos e pessoas | `EF06LI23` | `["ef06-ing-b2-01"]` | Opcional: tabela ligando `I → my`, `he → his`, `she → her`, `they → their` |

### 7º Ano (`ef07` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef07-por-b3-01` | Carta do leitor, reclamação e argumentação cotidiana | `EF69LP03`, `EF07LP01` | `["ef07-por-b1-01"]` | Opcional: estrutura visual da carta (cabeçalho, saudação, argumento, despedida) |
| `por` | `ef07-por-b3-02` | Vozes verbais e sujeito indeterminado/oração sem sujeito | `EF07LP06`, `EF07LP07` | `["ef07-por-b2-02"]` | Opcional: exemplos comparados em tabela HTML |
| `por` | `ef07-por-b3-03` | Coerência, referenciação e uso de conectivos | `EF07LP12`, `EF07LP13` | `["ef07-por-b1-03"]` | Opcional: mapa de conectores de adição, contraste e conclusão |
| `mat` | `ef07-mat-b3-01` | Ângulos complementares, suplementares e opostos pelo vértice | `EF07MA23` | `["ef06-mat-b3-03"]` | **Essencial (2+ SVGs)**: pares de ângulos em retas concorrentes e soma `90°`/`180°` |
| `mat` | `ef07-mat-b3-02` | Triângulos: soma dos ângulos internos e desigualdade triangular | `EF07MA24`, `EF07MA25` | `["ef07-mat-b3-01"]` | **Essencial (2+ SVGs)**: triângulo com ângulos coloridos somando `180°` e condição de existência |
| `mat` | `ef07-mat-b3-03` | Simetria de translação, reflexão e rotação no plano | `EF07MA19`, `EF07MA20` | `["ef07-mat-b3-01"]` | **Essencial (2 SVGs)**: malha quadriculada mostrando reflexão, translação e rotação |
| `cie` | `ef07-cie-b3-01` | Atmosfera terrestre: composição, camadas e efeito estufa | `EF07CI12`, `EF07CI13` | `["ef06-cie-b3-01"]` | **Essencial (1–2 SVGs)**: camadas da atmosfera + esquema do efeito estufa natural/intensificado |
| `cie` | `ef07-cie-b3-02` | Camada de ozônio, radiação solar e poluição do ar | `EF07CI14` | `["ef07-cie-b3-01"]` | Recomendada (1 SVG): filtro de raios UV pela camada de ozônio |
| `cie` | `ef07-cie-b3-03` | Placas tectônicas, terremotos, vulcões e deriva continental | `EF07CI15`, `EF07CI16` | `["ef06-cie-b3-02"]` | **Essencial (2 SVGs)**: limites convergente, divergente e transformante |
| `his` | `ef07-his-b3-01` | Economia mineradora, ouro e sociedade colonial no século XVIII | `EF07HI13`, `EF07HI16` | `["ef07-his-b2-02"]` | Recomendada (1 SVG): mapa esquemático das Minas Gerais e rotas do ouro |
| `his` | `ef07-his-b3-02` | Expansão territorial: bandeirantes, pecuária e ocupação do interior | `EF07HI11`, `EF07HI12` | `["ef07-geo-b1-01"]` | Recomendada (1 SVG): mapa esquemático dos caminhos da pecuária no Nordeste/Ceará |
| `his` | `ef07-his-b3-03` | Inconfidência Mineira, Conjuração Baiana e crises do sistema colonial | `EF07HI16`, `EF07HI17` | `["ef07-his-b3-01"]` | Opcional: comparativo das duas revoltas (líderes, ideias, desfecho) |
| `geo` | `ef07-geo-b3-01` | Industrialização brasileira e concentração/desconcentração | `EF07GE05`, `EF07GE08` | `["ef07-geo-b2-02"]` | Recomendada (1 SVG): linha do tempo da industrialização (1930 → atual) |
| `geo` | `ef07-geo-b3-02` | Transportes, comunicação e integração do território brasileiro | `EF07GE07` | `["ef07-geo-b3-01"]` | Recomendada (1 SVG): gráfico comparando modais rodoviário, ferroviário e hidroviário |
| `geo` | `ef07-geo-b3-03` | Questão ambiental no Brasil: desmatamento, queimadas e água | `EF07GE11`, `EF07GE12` | `["ef07-geo-b1-03"]` | Opcional: esquema causas × impactos × soluções |
| `ing` | `ef07-ing-b3-01` | Advérbios de frequência e rotina (*always, usually, never*) | `EF07LI15` | `["ef06-ing-b2-02"]` | Recomendada (1 SVG): barra percentual de frequência (0% *never* → 100% *always*) |
| `ing` | `ef07-ing-b3-02` | Comparação de objetos e lugares com *more / -er* | `EF07LI17` | `["ef07-ing-b1-01"]` | Opcional: tabela adjetivos curtos vs. longos |
| `ing` | `ef07-ing-b3-03` | Compreensão de histórias em quadrinhos e diálogos culturais | `EF07LI07`, `EF07LI10` | `["ef07-ing-b1-03"]` | Opcional: mini-diálogo anotado com expressões idiomáticas simples |

---

## Lote 6 — 3º Bimestre · 8º e 9º ano (36 assuntos) — ⏳ Pendente

### 8º Ano (`ef08` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef08-por-b3-01` | Notícia, fake news, checagem de fontes e responsabilidade digital | `EF69LP03`, `EF08LP01` | `["ef08-por-b1-01"]` | Opcional: checklist de 4 passos de verificação |
| `por` | `ef08-por-b3-02` | Regência verbal básica e uso da crase | `EF08LP07`, `EF08LP14` | `["ef08-por-b1-02"]` | Opcional: esquema `a (prep.) + a (art.) = à` |
| `por` | `ef08-por-b3-03` | Concordância verbal com casos especiais e sujeito composto | `EF08LP06`, `EF08LP07` | `["ef08-por-b2-02"]` | Opcional: quadro certo vs. errado comentado |
| `mat` | `ef08-mat-b3-01` | Congruência de triângulos e propriedades dos quadriláteros | `EF08MA14` | `["ef07-mat-b3-02"]` | **Essencial (2+ SVGs)**: casos LAL, ALA, LLL e famílias de quadriláteros |
| `mat` | `ef08-mat-b3-02` | Área de figuras planas, comprimento e área do círculo | `EF08MA19` | `["ef08-mat-b2-03"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: fórmulas visuais de triângulo (`[[frac:b × h|2]]`), trapézio (`[[frac:(B + b) × h|2]]`) e círculo |
| `mat` | `ef08-mat-b3-03` | Volume de blocos retangulares, cilindros e capacidade (L) | `EF08MA20`, `EF08MA21` | `["ef08-mat-b3-02"]` | **Essencial (2 SVGs)**: paralelepípedo e cilindro com dimensões + conversão `1 m³ = 1000 L` |
| `cie` | `ef08-cie-b3-01` | Sistema Sol-Terra-Lua: fases da Lua e eclipses | `EF08CI12` | `["ef06-cie-b3-03"]` | **Essencial (2 SVGs)**: 4 fases da Lua + alinhamento de eclipse solar e lunar |
| `cie` | `ef08-cie-b3-02` | Movimentos da Terra, inclinação do eixo e estações do ano | `EF08CI13` | `["ef08-cie-b3-01"]` | **Essencial (1–2 SVGs)**: eixo inclinado 23,5° em solstícios e equinócios |
| `cie` | `ef08-cie-b3-03` | Clima regional, previsão do tempo e correntes oceânicas | `EF08CI14`, `EF08CI15` | `["ef06-geo-b3-01"]` | Recomendada (1 SVG): circulação atmosférica e formação de nuvens/chuva |
| `his` | `ef08-his-b3-01` | Imperialismo europeu e partilha da África e da Ásia | `EF08HI23`, `EF08HI24` | `["ef08-his-b1-02"]` | Essencial (1 SVG): mapa esquemático da partilha colonial no séc. XIX |
| `his` | `ef08-his-b3-02` | Resistências anticoloniais e mudanças no mundo contemporâneo | `EF08HI25`, `EF08HI26` | `["ef08-his-b3-01"]` | Opcional: quadro de causas × resistências × consequências |
| `his` | `ef08-his-b3-03` | Movimentos sociais no Brasil do fim do século XIX (Canudos e imigração) | `EF08HI20`, `EF08HI22` | `["ef08-his-b2-03"]` | Recomendada (1 SVG): linha do tempo 1888–1897 contextualizando o sertão |
| `geo` | `ef08-geo-b3-01` | Ásia Meridional e Leste Asiático: contrastes e cultura | `EF08GE06`, `EF08GE13` | `["ef08-geo-b1-02"]` | Recomendada (1 SVG): esquema das monções ou comparativo Índia × China × Japão |
| `geo` | `ef08-geo-b3-02` | Antártida: características, ciência e preservação | `EF08GE21` | `["ef08-geo-b1-02"]` | Opcional: esquema sobre o Tratado da Antártida |
| `geo` | `ef08-geo-b3-03` | Blocos econômicos das Américas (Mercosul, USMCA) | `EF08GE08`, `EF08GE12` | `["ef08-geo-b1-03"]` | Recomendada (1 SVG): mapa esquemático dos blocos econômicos |
| `ing` | `ef08-ing-b3-01` | Pronomes relativos (*who, which, that, where*) | `EF08LI17` | `["ef08-ing-b1-01"]` | Opcional: tabela pessoa / objeto / lugar |
| `ing` | `ef08-ing-b3-02` | *Should / Must / Don't have to* para regras e conselhos | `EF08LI14`, `EF08LI15` | `["ef08-ing-b1-01"]` | Recomendada (1 SVG): escala conselho → proibição/obrigação |
| `ing` | `ef08-ing-b3-03` | Biografias curtas e leitura de timeline em inglês | `EF08LI07`, `EF08LI08` | `["ef08-ing-b1-03"]` | Opcional: timeline biográfica de exemplo |

### 9º Ano (`ef09` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef09-por-b3-01` | Reportagem multimídia, infográficos e análise de dados no texto | `EF89LP02`, `EF89LP03` | `["ef09-por-b2-01"]` | Recomendada (1 SVG): exemplo de infográfico para leitura crítica |
| `por` | `ef09-por-b3-02` | Crase, pontuação e paralelismo sintático | `EF09LP04`, `EF09LP07` | `["ef09-por-b1-03"]` | Opcional: quadro de casos obrigatórios e proibidos |
| `por` | `ef09-por-b3-03` | Intertextualidade, paródia e diálogo entre textos | `EF89LP32`, `EF89LP33` | `["ef09-por-b2-03"]` | Opcional: comparativo texto-base × releitura |
| `mat` | `ef09-mat-b3-01` | Relações métricas e trigonometria no triângulo retângulo | `EF09MA13`, `EF09MA14` | `["ef09-mat-b2-03"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: seno (`[[frac:CO|H]]`), cosseno (`[[frac:CA|H]]`), tangente (`[[frac:CO|CA]]`) com ângulos notáveis |
| `mat` | `ef09-mat-b3-02` | Circunferência: arcos, ângulos centrais e inscritos | `EF09MA11` | `["ef08-mat-b3-02"]` | **Essencial (2+ SVGs)**: ângulo central × inscrito, corda, diâmetro e raio |
| `mat` | `ef09-mat-b3-03` | Prismas e cilindros: planificação e cálculo de volume | `EF09MA19` | `["ef08-mat-b3-03"]` | **Essencial (2 SVGs)**: sólido 3D ao lado da sua planificação |
| `cie` | `ef09-cie-b3-01` | Composição do Universo: estrelas, galáxias e distâncias | `EF09CI14`, `EF09CI15` | `["ef08-cie-b3-01"]` | Recomendada (1 SVG): hierarquia Planeta → Sistema Solar → Via Láctea → Universo |
| `cie` | `ef09-cie-b3-02` | Ciclo de vida das estrelas e origem dos elementos químicos | `EF09CI16`, `EF09CI17` | `["ef09-cie-b3-01"]` | **Essencial (1 SVG)**: fluxograma nebulosa → estrela → gigante/anã/supernova |
| `cie` | `ef09-cie-b3-03` | Radiações no cotidiano: raio X, micro-ondas, Wi-Fi e segurança | `EF09CI06`, `EF09CI07` | `["ef09-cie-b1-03"]` | Recomendada (1 SVG): escala ionizante vs. não ionizante |
| `his` | `ef09-his-b3-01` | Brasil entre 1945 e 1964: democracia, JK e Brasília | `EF09HI17`, `EF09HI18` | `["ef09-his-b1-03"]` | Recomendada (1 SVG): linha do tempo 1945–1964 |
| `his` | `ef09-his-b3-02` | Ditadura Civil-Militar no Brasil (1964–1985) e resistências | `EF09HI19`, `EF09HI20` | `["ef09-his-b3-01"]` | Recomendada (1 SVG): linha do tempo dos Atos Institucionais à abertura |
| `his` | `ef09-his-b3-03` | Redemocratização, Diretas Já e Constituição de 1988 | `EF09HI22`, `EF09HI23` | `["ef09-his-b3-02"]` | Opcional: diagrama dos direitos sociais conquistados em 1988 |
| `geo` | `ef09-geo-b3-01` | China, Índia e Tigres Asiáticos na economia global | `EF09GE11`, `EF09GE12` | `["ef09-geo-b1-03"]` | Recomendada (1 SVG): gráfico comparativo de crescimento industrial |
| `geo` | `ef09-geo-b3-02` | Oriente Médio: petróleo, água e tensões geopolíticas | `EF09GE08`, `EF09GE09` | `["ef09-geo-b2-02"]` | **Essencial (1 SVG)**: mapa esquemático das principais bacias e reservas |
| `geo` | `ef09-geo-b3-03` | Meio ambiente global: mudanças climáticas e acordos internacionais | `EF09GE18` | `["ef09-geo-b2-01"]` | Recomendada (1 SVG): linha do tempo dos acordos (Rio-92 → Kyoto → Paris) |
| `ing` | `ef09-ing-b3-01` | *Second Conditional* (`if + past, would`) | `EF09LI15` | `["ef09-ing-b1-03"]` | Opcional: comparativo *First* (real) vs. *Second* (hipotético) |
| `ing` | `ef09-ing-b3-02` | Discurso indireto (*Reported Speech*) em mensagens | `EF09LI14` | `["ef09-ing-b2-01"]` | Opcional: tabela de mudança de tempos verbais |
| `ing` | `ef09-ing-b3-03` | Leitura crítica de textos de ciência e tecnologia em inglês | `EF09LI06`, `EF09LI07` | `["ef09-ing-b2-03"]` | Opcional: glossário visual de falsos cognatos comuns |

---

## Lote 7 — 4º Bimestre · 6º e 7º ano (36 assuntos) — ⏳ Pendente

### 6º Ano (`ef06` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef06-por-b4-01` | Textos instrucionais, receitas e manuais do dia a dia | `EF69LP07`, `EF06LP11` | `["ef06-por-b1-03"]` | Opcional: checklist de partes de um texto instrucional |
| `por` | `ef06-por-b4-02` | Modo imperativo, orientação e tom comunicativo | `EF06LP04`, `EF06LP05` | `["ef06-por-b2-03"]` | Opcional: exemplos imperativo afirmativo × negativo |
| `por` | `ef06-por-b4-03` | Revisão final: leitura crítica, sinônimos e antônimos | `EF06LP01`, `EF06LP12` | `["ef06-por-b3-03"]` | Opcional: mapa de revisão dos gêneros do ano |
| `mat` | `ef06-mat-b4-01` | Perímetro e área de quadrados e retângulos em malha | `EF06MA24`, `EF06MA29` | `["ef06-mat-b3-03"]` | **Essencial (2+ SVGs)**: malha quadriculada diferenciando contorno (perímetro) vs. preenchimento (área) |
| `mat` | `ef06-mat-b4-02` | Unidades de medida: comprimento, massa, tempo e capacidade | `EF06MA24` | `["ef06-mat-b3-02"]` | **Essencial (1 SVG)**: escada de conversão `km → m → cm → mm` e `kg ↔ g` |
| `mat` | `ef06-mat-b4-03` | Gráficos de barras, colunas, tabelas e média simples | `EF06MA31`, `EF06MA32` | `["ef06-mat-b3-02"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: gráfico de colunas rotulado + média `[[frac:soma|quantidade]]` |
| `cie` | `ef06-cie-b4-01` | Ecossistemas, solo e decomposição da matéria | `EF06CI01`, `EF06CI05` | `["ef06-cie-b1-03"]` | Recomendada (1 SVG): ciclo da matéria orgânica no solo |
| `cie` | `ef06-cie-b4-02` | Poluição da água, do ar e consumo consciente de plástico | `EF06CI04` | `["ef06-cie-b1-01"]` | Opcional: esquema dos 5 Rs (Repensar, Recusar, Reduzir, Reutilizar, Reciclar) |
| `cie` | `ef06-cie-b4-03` | Saúde dos sentidos, postura e uso equilibrado de telas | `EF06CI08`, `EF06CI10` | `["ef06-cie-b2-02"]` | Opcional: postura correta ao sentar/estudar |
| `his` | `ef06-his-b4-01` | Américas antigas: Maias, Astecas e Incas | `EF06HI08` | `["ef06-his-b1-02"]` | **Essencial (1 SVG)**: mapa esquemático localizando Maias, Astecas e Incas |
| `his` | `ef06-his-b4-02` | Papel das mulheres, infância e cotidiano na Antiguidade | `EF06HI19` | `["ef06-his-b2-03"]` | Opcional: quadro comparativo de papéis sociais |
| `his` | `ef06-his-b4-03` | Patrimônio cultural, memória e preservação histórica | `EF06HI02`, `EF06HI18` | `["ef06-his-b1-01"]` | Opcional: patrimônio material vs. imaterial |
| `geo` | `ef06-geo-b4-01` | Impactos ambientais urbanos e rurais no cotidiano | `EF06GE10`, `EF06GE11` | `["ef06-geo-b3-03"]` | Recomendada (1 SVG): comparativo ilha de calor / enchentes × áreas verdes |
| `geo` | `ef06-geo-b4-02` | Produção, lixo urbano, reciclagem e coleta seletiva | `EF06GE11`, `EF06GE12` | `["ef06-geo-b4-01"]` | Opcional: quadro colorido das lixeiras de coleta seletiva |
| `geo` | `ef06-geo-b4-03` | Transformação das cidades e mobilidade no Ceará | `EF06GE01`, `EF06GE07` | `["ef06-geo-b2-01"]` | Opcional: diagrama conectando bairro, transporte e serviços |
| `ing` | `ef06-ing-b4-01` | Comidas, bebidas e *likes / dislikes* | `EF06LI16`, `EF06LI17` | `["ef06-ing-b2-02"]` | Opcional: menu simples em inglês anotado |
| `ing` | `ef06-ing-b4-02` | Animais, clima e estações do ano em inglês | `EF06LI17`, `EF06LI23` | `["ef06-ing-b3-03"]` | Opcional: cartões de clima (*sunny, rainy, cloudy, windy*) |
| `ing` | `ef06-ing-b4-03` | Revisão do ano: leitura de cartões, convites e mensagens curtas | `EF06LI08`, `EF06LI09` | `["ef06-ing-b3-01"]` | Opcional: exemplo de convite anotado |

### 7º Ano (`ef07` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef07-por-b4-01` | Peça teatral, texto dramático e rubricas | `EF69LP50`, `EF07LP03` | `["ef07-por-b2-01"]` | Opcional: trecho de roteiro teatral anotado |
| `por` | `ef07-por-b4-02` | Concordância verbal com sujeito simples e locuções verbais | `EF07LP04`, `EF07LP06` | `["ef07-por-b3-02"]` | Opcional: exemplos em tabela HTML |
| `por` | `ef07-por-b4-03` | Síntese, resumo e leitura de textos de divulgação científica | `EF69LP29`, `EF07LP12` | `["ef07-por-b3-03"]` | Opcional: esquema 3 passos para resumir |
| `mat` | `ef07-mat-b4-01` | Probabilidade básica e espaço amostral | `EF07MA34` | `["ef07-mat-b1-02"]` | **Essencial (1–2 SVGs) + `[[frac:NUM|DEN]]`**: dado/moeda/urna e fórmula `[[frac:casos favoráveis|casos possíveis]]` |
| `mat` | `ef07-mat-b4-02` | Estatística: média aritmética, gráficos de setores e tabelas | `EF07MA35`, `EF07MA37` | `["ef06-mat-b4-03"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: gráfico de setores (pizza) com percentuais e frações verticais |
| `mat` | `ef07-mat-b4-03` | Volume de cubos e paralelepípedos e aplicações | `EF07MA30` | `["ef06-mat-b4-01"]` | **Essencial (2 SVGs)**: cubo unitário empilhado formando um bloco retangular |
| `cie` | `ef07-cie-b4-01` | Termodinâmica no dia a dia: geladeira, garrafa térmica e motor | `EF07CI03`, `EF07CI06` | `["ef07-cie-b1-03"]` | **Essencial (1 SVG)**: corte esquemático da garrafa térmica (vácuo, espelhamento, tampa) |
| `cie` | `ef07-cie-b4-02` | Tecnologia, máquinas térmicas e energia no Ceará | `EF07CI05`, `EF07CI06` | `["ef07-cie-b4-01"]` | Opcional: cadeia transformação de energia (calor → movimento → eletricidade) |
| `cie` | `ef07-cie-b4-03` | Biodiversidade, saúde preventiva e saneamento básico | `EF07CI09`, `EF07CI11` | `["ef07-cie-b2-03"]` | Opcional: fluxograma água tratada → saúde comunitária |
| `his` | `ef07-his-b4-01` | Renascimento científico e novas visões de mundo | `EF07HI04` | `["ef07-his-b1-01"]` | Opcional: esquema Geocentrismo × Heliocentrismo |
| `his` | `ef07-his-b4-02` | América espanhola e inglesa: modelos distintos de colonização | `EF07HI10`, `EF07HI11` | `["ef07-his-b2-02"]` | Opcional: tabela comparativa América Portuguesa × Espanhola × Inglesa |
| `his` | `ef07-his-b4-03` | Cultura afro-brasileira, indígena e formação do povo brasileiro | `EF07HI08`, `EF07HI14` | `["ef07-his-b2-03"]` | Opcional: diagrama das três matrizes culturais |
| `geo` | `ef07-geo-b4-01` | Recursos hídricos do Brasil e bacias hidrográficas | `EF07GE11` | `["ef06-geo-b2-03"]` | **Essencial (1 SVG)**: mapa esquemático destacando Amazônica, São Francisco e Paraná |
| `geo` | `ef07-geo-b4-02` | Energia e sustentabilidade no território brasileiro | `EF07GE06`, `EF07GE12` | `["ef07-geo-b3-03"]` | Recomendada (1 SVG): gráfico da matriz elétrica brasileira |
| `geo` | `ef07-geo-b4-03` | Regionalização, desigualdades e indicadores sociais no Brasil | `EF07GE03`, `EF07GE09` | `["ef07-geo-b2-01"]` | Recomendada (1 SVG): gráfico de barras comparando IDH regional |
| `ing` | `ef07-ing-b4-01` | Perguntas com *Wh-words* no passado e presente | `EF07LI15`, `EF07LI19` | `["ef07-ing-b2-01"]` | Opcional: roda visual *Who, What, When, Where, Why, How* |
| `ing` | `ef07-ing-b4-02` | Verbos no futuro informal e planos de fim de semana | `EF07LI16`, `EF07LI18` | `["ef07-ing-b2-02"]` | Opcional: diálogo curto de planejamento |
| `ing` | `ef07-ing-b4-03` | Revisão do ano: leitura de pôsteres, campanhas e notícias | `EF07LI07`, `EF07LI09` | `["ef07-ing-b2-03"]` | Opcional: exemplo de pôster anotado |

---

## Lote 8 — 4º Bimestre · 8º e 9º ano (36 assuntos) — ⏳ Pendente

### 8º Ano (`ef08` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef08-por-b4-01` | Crônica argumentativa e crítica social | `EF69LP03`, `EF08LP03` | `["ef08-por-b3-01"]` | Opcional: texto curto anotado |
| `por` | `ef08-por-b4-02` | Figuras de pensamento (hipérbole, ironia, antítese) | `EF69LP47`, `EF08LP04` | `["ef08-por-b1-03"]` | Opcional: exemplos em pares contrastantes |
| `por` | `ef08-por-b4-03` | Produção e revisão de textos opinativos (coesão e clareza) | `EF08LP03`, `EF08LP12` | `["ef08-por-b3-03"]` | Opcional: checklist de revisão textual |
| `mat` | `ef08-mat-b4-01` | Probabilidade e princípio multiplicativo de contagem | `EF08MA03`, `EF08MA22` | `["ef07-mat-b4-01"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: árvore de possibilidades + frações de probabilidade verticais |
| `mat` | `ef08-mat-b4-02` | Estatística: média, moda, mediana e amplitude | `EF08MA25` | `["ef07-mat-b4-02"]` | Recomendada (1 SVG) + `[[frac:NUM|DEN]]`: reta numérica marcando média, moda e mediana |
| `mat` | `ef08-mat-b4-03` | Gráficos estatísticos e leitura crítica de pesquisas | `EF08MA23`, `EF08MA24` | `["ef08-mat-b4-02"]` | **Essencial (2 SVGs)**: gráfico adequado vs. gráfico com eixo truncado (enganação visual) |
| `cie` | `ef08-cie-b4-01` | Magnetismo, eletromagnetismo e motores simples | `EF08CI02`, `EF08CI03` | `["ef08-cie-b1-02"]` | **Essencial (1–2 SVGs)**: ímã com polos N/S e linhas de campo |
| `cie` | `ef08-cie-b4-02` | Mudanças climáticas, energia limpa e mitigação | `EF08CI05`, `EF08CI15` | `["ef08-cie-b3-03"]` | Recomendada (1 SVG): comparativo emissões fósseis vs. renováveis |
| `cie` | `ef08-cie-b4-03` | Saúde do adolescente, sono, alimentação e bem-estar | `EF08CI08`, `EF08CI11` | `["ef08-cie-b2-02"]` | Opcional: quadro equilibrado de hábitos diários |
| `his` | `ef08-his-b4-01` | América Latina no século XIX: economia e cidadania | `EF08HI14`, `EF08HI21` | `["ef08-his-b2-01"]` | Opcional: tabela comparativa exportações e desafios políticos |
| `his` | `ef08-his-b4-02` | Ciência, tecnologia e cultura na passagem para o século XX | `EF08HI26` | `["ef08-his-b3-01"]` | Opcional: linha do tempo das invenções (eletricidade, telefone, cinema) |
| `his` | `ef08-his-b4-03` | Cidadania, trabalho e heranças da escravidão no Brasil | `EF08HI19`, `EF08HI27` | `["ef08-his-b3-03"]` | Opcional: esquema causas históricas × desigualdades atuais |
| `geo` | `ef08-geo-b4-01` | Cidades globais, tecnologia e redes de transporte | `EF08GE06`, `EF08GE14` | `["ef08-geo-b3-03"]` | Opcional: esquema conectando portos, aeroportos e cabos submarinos |
| `geo` | `ef08-geo-b4-02` | Desigualdades socioespaciais nas Américas | `EF08GE10`, `EF08GE17` | `["ef08-geo-b1-03"]` | Recomendada (1 SVG): gráfico de barras comparando IDH/renda |
| `geo` | `ef08-geo-b4-03` | América Latina e Brasil: integração e meio ambiente | `EF08GE16`, `EF08GE18` | `["ef08-geo-b4-02"]` | Opcional: mapa conceitual de cooperação regional |
| `ing` | `ef08-ing-b4-01` | *Used to* e mudanças de hábitos no passado | `EF08LI14`, `EF08LI15` | `["ef07-ing-b1-02"]` | Opcional: antes × agora em balões curtos |
| `ing` | `ef08-ing-b4-02` | Escrita de e-mail, mensagem e convite formal/informal | `EF08LI10`, `EF08LI11` | `["ef08-ing-b2-03"]` | Opcional: modelo comparativo formal vs. informal |
| `ing` | `ef08-ing-b4-03` | Revisão do ano: interpretação de artigos e gráficos em inglês | `EF08LI06`, `EF08LI07` | `["ef08-ing-b3-03"]` | Opcional: mini-gráfico anotado em inglês |

### 9º Ano (`ef09` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Ilustração SVG / Frações |
|---|---|---|---|---|---|
| `por` | `ef09-por-b4-01` | Debate regrado, oratória e argumentos com dados | `EF89LP03`, `EF89LP12` | `["ef09-por-b3-01"]` | Opcional: fluxo de réplica e tréplica |
| `por` | `ef09-por-b4-02` | Revisão sintática integrada: período simples e composto | `EF09LP08`, `EF09LP11` | `["ef09-por-b2-02"]` | Opcional: mapa resumo de orações |
| `por` | `ef09-por-b4-03` | Leitura e interpretação estilo SPAECE/SAEB (preparação Ensino Médio) | `EF89LP03`, `EF89LP04` | `["ef09-por-b3-03"]` | Opcional: checklist de leitura de questões longas |
| `mat` | `ef09-mat-b4-01` | Função quadrática: parábola, vértice e raízes | `EF09MA06`, `EF09MA09` | `["ef09-mat-b2-01", "ef09-mat-b1-03"]` | **Essencial (2+ SVGs) + `[[frac:NUM|DEN]]`**: parábolas (`a > 0` e `a < 0`) marcando raízes e vértice `[[frac:-b|2a]]` |
| `mat` | `ef09-mat-b4-02` | Probabilidade de eventos independentes e dependentes | `EF09MA20` | `["ef08-mat-b4-01"]` | **Essencial (1–2 SVGs) + `[[frac:NUM|DEN]]`**: diagrama em árvore multiplicando frações verticais |
| `mat` | `ef09-mat-b4-03` | Estatística avançada e problemas integrados (SAEB/SPAECE) | `EF09MA21`, `EF09MA22` | `["ef08-mat-b4-03"]` | **Essencial (2 SVGs) + `[[frac:NUM|DEN]]`**: histograma/boxplot simplificado e leitura crítica de médias |
| `cie` | `ef09-cie-b4-01` | Reações químicas do cotidiano: ácidos, bases, combustão e pH | `EF09CI02`, `EF09CI03` | `["ef09-cie-b1-02"]` | **Essencial (1 SVG)**: escala de pH de 0 a 14 com exemplos do dia a dia |
| `cie` | `ef09-cie-b4-02` | Energia elétrica, geração limpa e futuro sustentável | `EF09CI13` | `["ef09-cie-b2-03"]` | Opcional: diagrama comparativo hidrelétrica, solar e eólica |
| `cie` | `ef09-cie-b4-03` | Revisão integrada de Ciências da Natureza (Física, Química e Biologia) | `EF09CI01`, `EF09CI08`, `EF09CI14` | `["ef09-cie-b3-03"]` | Opcional: mapa mental das 3 grandes frentes |
| `his` | `ef09-his-b4-01` | Brasil contemporâneo: economia, tecnologia e cidadania | `EF09HI25`, `EF09HI27` | `["ef09-his-b3-03"]` | Opcional: linha do tempo 1990–2025 |
| `his` | `ef09-his-b4-02` | Mundo pós-Guerra Fria: globalização e novos conflitos | `EF09HI32`, `EF09HI35` | `["ef09-his-b2-03"]` | Opcional: linha do tempo 1989–atual |
| `his` | `ef09-his-b4-03` | Direitos humanos, diversidade e memória histórica | `EF09HI26`, `EF09HI36` | `["ef09-his-b4-01"]` | Opcional: esquema conectando Declaração Universal e Constituição de 1988 |
| `geo` | `ef09-geo-b4-01` | Economia digital, trabalho e inovação no século XXI | `EF09GE02`, `EF09GE06` | `["ef09-geo-b1-01"]` | Opcional: esquema cadeia global de tecnologia |
| `geo` | `ef09-geo-b4-02` | Comércio internacional, tarifas e cadeias produtivas | `EF09GE05`, `EF09GE12` | `["ef09-geo-b3-01"]` | Recomendada (1 SVG): fluxo simples de exportação e importação |
| `geo` | `ef09-geo-b4-03` | Sustentabilidade urbana, consumo consciente e desafios do clima | `EF09GE15`, `EF09GE18` | `["ef09-geo-b3-03"]` | Opcional: ciclo urbano sustentável (energia, mobilidade, água, resíduos) |
| `ing` | `ef09-ing-b4-01` | Argumentação em inglês: concordar, discordar e propor soluções | `EF09LI01`, `EF09LI02` | `["ef09-ing-b1-01"]` | Opcional: quadro de expressões úteis de debate |
| `ing` | `ef09-ing-b4-02` | Estratégias de prova: leitura de textos longos e inferência | `EF09LI06`, `EF09LI07` | `["ef09-ing-b3-03"]` | Opcional: passo a passo de eliminação por contexto |
| `ing` | `ef09-ing-b4-03` | Revisão final de inglês para o Ensino Médio | `EF09LI14`, `EF09LI16` | `["ef09-ing-b4-02"]` | Opcional: mapa resumo dos tempos verbais |
