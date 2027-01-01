# PLANO_CONTEUDO_BNCC.md — Grade Curricular Oficial (`promover-fund2`)

> **Objetivo:** dar ao **OpenAI Codex** (ou qualquer autor/IA de conteúdo) a lista **fechada** de assuntos, IDs imutáveis, códigos BNCC válidos, pré-requisitos (`prereqs`) e sugestões de SVG didático para o **1º Bimestre (6º ao 9º ano)** — eliminando improvisos e duplicações.
>
> **Regra de ritmo:** produza **1 mini-lote por vez** (**3 assuntos = 1 série × 1 área**), atualize `conteudo/mapa-bncc.json` (incluindo `temas_aluno`) e rode `node scripts/validar.js` até dar `"status": "OK"`.

---

## Lote 1 — 1º Bimestre · 6º e 7º ano (36 assuntos)

> *Prioridade máxima: valida o piloto presencial da Promover.*

### 6º Ano (`ef06` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Sugestão de SVG didático (`viewBox`) |
|---|---|---|---|---|---|
| `por` | `ef06-por-b1-01` | Leitura, gênero notícia e fato vs. opinião | `EF06LP01`, `EF06LP02` | `[]` | Esquema visual de pirâmide invertida da notícia (Manchete → Lide → Corpo) |
| `por` | `ef06-por-b1-02` | Substantivos, adjetivos e construção de sentido | `EF06LP04`, `EF06LP05` | `[]` | Mapa mental simples ligando substantivo + adjetivos que mudam o sentido |
| `por` | `ef06-por-b1-03` | Coesão, pontuação e produção de relato | `EF69LP07`, `EF06LP11` | `["ef06-por-b1-02"]` | Linha do tempo do relato pessoal destacando conectores e pontuação |
| `mat` | `ef06-mat-b1-01` | Sistema de numeração decimal e números naturais | `EF06MA01`, `EF06MA02` | `[]` | Quadro posicional (Milhar · Centena · Dezena · Unidade) colorido |
| `mat` | `ef06-mat-b1-02` | Adição, subtração, multiplicação e divisão de naturais | `EF06MA03` | `["ef06-mat-b1-01"]` | Diagrama das 4 operações inversas com exemplo numérico simples |
| `mat` | `ef06-mat-b1-03` | Múltiplos, divisores, divisibilidade e números primos | `EF06MA05`, `EF06MA06` | `["ef06-mat-b1-02"]` | Crivo visual simples de 1 a 30 destacando múltiplos e números primos |
| `cie` | `ef06-cie-b1-01` | Misturas homogêneas, heterogêneas e separação | `EF06CI01`, `EF06CI03` | `[]` | Esquema de filtração e decantação com rótulos grandes |
| `cie` | `ef06-cie-b1-02` | Transformações físicas e químicas no dia a dia | `EF06CI02` | `["ef06-cie-b1-01"]` | Comparativo lado a lado: gelo derretendo vs. papel queimando |
| `cie` | `ef06-cie-b1-03` | A célula como unidade da vida e níveis de organização | `EF06CI05`, `EF06CI06` | `[]` | Escada visual: Célula → Tecido → Órgão → Sistema → Organismo |
| `his` | `ef06-his-b1-01` | Tempo histórico, calendários e fontes históricas | `EF06HI01`, `EF06HI02` | `[]` | Linha do tempo mostrando a.C. / d.C., décadas e séculos |
| `his` | `ef06-his-b1-02` | Origem da humanidade, Pré-História e povoamento da América | `EF06HI03`, `EF06HI04` | `["ef06-his-b1-01"]` | Linha do tempo Paleolítico → Neolítico → Idade dos Metais |
| `his` | `ef06-his-b1-03` | Primeiras civilizações: Mesopotâmia e Egito Antigo | `EF06HI07` | `["ef06-his-b1-02"]` | Mapa esquemático do Crescente Fértil (Nilo, Tigre e Eufrates) |
| `geo` | `ef06-geo-b1-01` | Paisagem, lugar e espaço geográfico | `EF06GE01`, `EF06GE02` | `[]` | Diagrama comparando paisagem natural vs. paisagem humanizada |
| `geo` | `ef06-geo-b1-02` | Orientação, pontos cardeais e coordenadas geográficas | `EF06GE08` | `[]` | Rosa dos ventos limpa (N, S, L, O + colaterais) e grade lat/lon |
| `geo` | `ef06-geo-b1-03` | Movimentos da Terra, fusos horários e estações do ano | `EF06GE03` | `["ef06-geo-b1-02"]` | Esquema de rotação (dia/noite) e translação (estações) |
| `ing` | `ef06-ing-b1-01` | Cumprimentos, apresentações e informações pessoais | `EF06LI01`, `EF06LI02` | `[]` | Quadro de balões de diálogo curto (*Hi / My name is / Nice to meet you*) |
| `ing` | `ef06-ing-b1-02` | Verbo To Be no presente (afirmativa, negativa e perguntas) | `EF06LI19` | `["ef06-ing-b1-01"]` | Tabela visual colorida ligando `I/You/He/She/It/We/They` a `am/is/are` |
| `ing` | `ef06-ing-b1-03` | Vocabulário escolar, números e dias da semana | `EF06LI07`, `EF06LI16` | `[]` | Card visual de mochila escolar + calendário semanal em inglês |

### 7º Ano (`ef07` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Sugestão de SVG didático (`viewBox`) |
|---|---|---|---|---|---|
| `por` | `ef07-por-b1-01` | Reportagem, notícia e checagem de informações | `EF69LP03`, `EF07LP01` | `["ef06-por-b1-01"]` | Quadro comparativo Notícia vs. Reportagem + 3 passos de checagem |
| `por` | `ef07-por-b1-02` | Sujeito, predicado e concordância verbal básica | `EF07LP04`, `EF07LP06` | `["ef06-por-b1-02"]` | Frase fatiada com cores separando Sujeito, Verbo e Complemento |
| `por` | `ef07-por-b1-03` | Advérbios, preposições e coesão textual | `EF07LP09`, `EF07LP12` | `["ef07-por-b1-02"]` | Tabela visual de circunstâncias (tempo, lugar, modo, intensidade) |
| `mat` | `ef07-mat-b1-01` | Números inteiros, reta numérica e operações básicas *(já existe em `conteudo/exemplo/` — copiar para `conteudo/ef07/mat/` com `prereqs` abaixo)* | `EF07MA01`, `EF07MA02`, `EF07MA04` | `["ef06-mat-b1-02"]` | Reta numérica real já pronta no exemplo |
| `mat` | `ef07-mat-b1-02` | Frações equivalentes, comparação e números racionais | `EF07MA08`, `EF07MA10` | `["ef06-mat-b1-03"]` | Barras de frações equivalentes (`1/2 = 2/4 = 4/8`) |
| `mat` | `ef07-mat-b1-03` | Operações com racionais e porcentagem no cotidiano | `EF07MA02`, `EF07MA12` | `["ef07-mat-b1-02"]` | Barra percentual (`25%`, `50%`, `75%`, `100%`) ligada a fração e decimal |
| `cie` | `ef07-cie-b1-01` | Máquinas simples: alavancas, roldanas e plano inclinado | `EF07CI01` | `[]` | Esquema das 3 classes de alavanca (Apoio, Força, Resistência) |
| `cie` | `ef07-cie-b1-02` | Temperatura, calor e formas de propagação térmica | `EF07CI02`, `EF07CI03` | `[]` | Diagrama visual: Condução, Convecção e Irradiação numa panela |
| `cie` | `ef07-cie-b1-03` | Equilíbrio termodinâmico e combustíveis no cotidiano | `EF07CI04`, `EF07CI05` | `["ef07-cie-b1-02"]` | Gráfico simples de dois corpos atingindo a mesma temperatura |
| `his` | `ef07-his-b1-01` | Idade Moderna e Renascimento Cultural | `EF07HI01`, `EF07HI04` | `[]` | Comparativo visual: Teocentrismo medieval vs. Antropocentrismo moderno |
| `his` | `ef07-his-b1-02` | Reformas Religiosas e formação das monarquias europeias | `EF07HI05`, `EF07HI07` | `["ef07-his-b1-01"]` | Linha do tempo (1517 Reforma Protestante → Contrarreforma) |
| `his` | `ef07-his-b1-03` | Grandes Navegações e o encontro de mundos | `EF07HI02`, `EF07HI06` | `["ef07-his-b1-01"]` | Mapa esquemático das rotas marítimas ibéricas no Atlântico |
| `geo` | `ef07-geo-b1-01` | Formação territorial do Brasil e suas fronteiras | `EF07GE01`, `EF07GE02` | `["ef06-geo-b1-02"]` | Linha do tempo esquemática: Tordesilhas → Tratado de Madri → Atual |
| `geo` | `ef07-geo-b1-02` | Regionalização do Brasil: IBGE e regiões geoeconômicas | `EF07GE04` | `["ef07-geo-b1-01"]` | Diagrama lado a lado das 5 regiões do IBGE vs. 3 complexos regionais |
| `geo` | `ef07-geo-b1-03` | Domínios morfoclimáticos e biomas brasileiros (destaque Caatinga) | `EF07GE11` | `["ef07-geo-b1-02"]` | Cartões visuais de 6 biomas brasileiros destacando a Caatinga (Ceará) |
| `ing` | `ef07-ing-b1-01` | Simple Past: verbos regulares e rotina no passado | `EF07LI15`, `EF07LI16` | `["ef06-ing-b1-02"]` | Tabela visual das terminações `-ed`, `-d`, `-ied` com exemplos curtos |
| `ing` | `ef07-ing-b1-02` | Simple Past: verbos irregulares e biografias curtas | `EF07LI04`, `EF07LI16` | `["ef07-ing-b1-01"]` | Cartões Base → Past dos 10 verbos irregulares mais comuns |
| `ing` | `ef07-ing-b1-03` | Conectores temporais e compreensão de textos narrativos | `EF07LI07`, `EF07LI18` | `["ef07-ing-b1-02"]` | Linha do tempo usando *First, Then, After that, Finally* |

---

## Lote 2 — 1º Bimestre · 8º e 9º ano (36 assuntos)

### 8º Ano (`ef08` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Sugestão de SVG didático (`viewBox`) |
|---|---|---|---|---|---|
| `por` | `ef08-por-b1-01` | Texto de opinião, tese e argumentos | `EF69LP03`, `EF08LP03` | `["ef07-por-b1-01"]` | Estrutura visual: Tese → Argumentos → Exemplos → Conclusão |
| `por` | `ef08-por-b1-02` | Transitividade verbal e complementos (OD e OI) | `EF08LP07`, `EF08LP09` | `["ef07-por-b1-02"]` | Fluxograma rápido: "Quem?" (sujeito) → "O quê? / A quem?" (objeto) |
| `por` | `ef08-por-b1-03` | Voz ativa, voz passiva e efeitos de sentido | `EF08LP08` | `["ef08-por-b1-02"]` | Diagrama com setas mostrando sujeito agente vs. paciente |
| `mat` | `ef08-mat-b1-01` | Potenciação, raízes e notação científica | `EF08MA01`, `EF08MA02` | `["ef07-mat-b1-01"]` | Escala de potências de 10 (do microscópico ao astronômico) |
| `mat` | `ef08-mat-b1-02` | Expressões algébricas, monômios e valor numérico | `EF08MA06` | `["ef07-mat-b1-01"]` | Esquema visual de "máquina de função" trocando `x` por número |
| `mat` | `ef08-mat-b1-03` | Porcentagem, acréscimos e descontos sucessivos | `EF08MA04` | `["ef07-mat-b1-03"]` | Barra comparando aumento de 10% + 10% vs. 20% |
| `cie` | `ef08-cie-b1-01` | Fontes de energia renováveis e não renováveis | `EF08CI01`, `EF08CI05` | `["ef07-cie-b1-03"]` | Quadro visual comparando Solar/Eólica (forte no Ceará) vs. Fósseis |
| `cie` | `ef08-cie-b1-02` | Circuitos elétricos básicos, corrente e potência | `EF08CI02`, `EF08CI03` | `[]` | Circuito simples em série e paralelo com pilha, fio e lâmpada |
| `cie` | `ef08-cie-b1-03` | Consumo de energia elétrica em kWh e economia em casa | `EF08CI04` | `["ef08-cie-b1-02"]` | Gráfico de barras comparando chuveiro, geladeira, ventilador e TV |
| `his` | `ef08-his-b1-01` | Iluminismo e crítica ao Antigo Regime | `EF08HI01` | `["ef07-his-b1-02"]` | Quadro comparativo: Absolutismo vs. Ideias iluministas |
| `his` | `ef08-his-b1-02` | Revolução Industrial e mudanças no trabalho | `EF08HI03` | `["ef08-his-b1-01"]` | Linha do tempo: Artesanato → Manufatura → Maquinofatura |
| `his` | `ef08-his-b1-03` | Independência dos Estados Unidos e Revolução Francesa | `EF08HI02`, `EF08HI04` | `["ef08-his-b1-01"]` | Linha do tempo 1776 → 1789 destacando Direitos do Cidadão |
| `geo` | `ef08-geo-b1-01` | População mundial: crescimento, pirâmides e migrações | `EF08GE01`, `EF08GE03` | `[]` | Pirâmide etária esquemática jovem vs. envelhecida |
| `geo` | `ef08-geo-b1-02` | Regionalização do mundo: continentes, Norte/Sul e desenvolvimento | `EF08GE05`, `EF08GE06` | `["ef07-geo-b1-02"]` | Comparativo visual de indicadores (IDH, renda e expectativa de vida) |
| `geo` | `ef08-geo-b1-03` | América Latina: território, economia e desigualdades | `EF08GE09`, `EF08GE10` | `["ef08-geo-b1-02"]` | Mapa esquemático simples dividindo América do Norte, Central e Sul |
| `ing` | `ef08-ing-b1-01` | Futuro com *Will* e *Going to* | `EF08LI14` | `["ef07-ing-b1-01"]` | Quadro visual: decisão na hora (*will*) vs. plano feito (*going to*) |
| `ing` | `ef08-ing-b1-02` | Comparativos e superlativos em inglês | `EF08LI15` | `[]` | Escada visual de 3 degraus (*big → bigger → the biggest*) |
| `ing` | `ef08-ing-b1-03` | Estratégias de leitura em inglês (skimming e scanning) | `EF08LI06`, `EF08LI07` | `[]` | Mini-infográfico: olhar título/cognatos → buscar dado exato |

### 9º Ano (`ef09` — 18 assuntos)

| Área | ID imutável | Título do assunto | BNCC (só interno/prof) | `prereqs` | Sugestão de SVG didático (`viewBox`) |
|---|---|---|---|---|---|
| `por` | `ef09-por-b1-01` | Artigo de opinião, contra-argumentação e posicionamento crítico | `EF89LP03`, `EF89LP04` | `["ef08-por-b1-01"]` | Balança argumentativa: argumento + contra-argumento + refutação |
| `por` | `ef09-por-b1-02` | Orações subordinadas adverbiais e sentido das conjunções | `EF09LP08`, `EF09LP11` | `["ef08-por-b1-02"]` | Tabela colorida: causa, consequência, condição, oposição, tempo |
| `por` | `ef09-por-b1-03` | Concordância nominal, verbal e regência essencial | `EF09LP04`, `EF09LP07` | `["ef08-por-b1-02"]` | Card de "3 pegadinhas mais cobradas" com certo vs. errado |
| `mat` | `ef09-mat-b1-01` | Números reais, irracionais e radicais na reta numérica | `EF09MA02`, `EF09MA03` | `["ef08-mat-b1-01"]` | Diagrama de Venn dos conjuntos `ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ` + irracionais |
| `mat` | `ef09-mat-b1-02` | Produtos notáveis e fatoração básica | `EF09MA09` | `["ef08-mat-b1-02"]` | Quadrado geométrico provando `(a + b)² = a² + 2ab + b²` |
| `mat` | `ef09-mat-b1-03` | Equações do 2º grau e fórmula de Bhaskara | `EF09MA09` | `["ef09-mat-b1-02"]` | Fluxograma dos 3 passos: identificar `a, b, c` → calcular `Δ` → raízes |
| `cie` | `ef09-cie-b1-01` | Estados físicos da matéria e estrutura do átomo | `EF09CI01`, `EF09CI03` | `["ef06-cie-b1-02"]` | Esquema das partículas (sólido, líquido, gasoso) + núcleo/eletrosfera |
| `cie` | `ef09-cie-b1-02` | Tabela periódica e transformações químicas balanceadas | `EF09CI02`, `EF09CI03` | `["ef09-cie-b1-01"]` | Bloco visual explicando número atômico, massa e reação química |
| `cie` | `ef09-cie-b1-03` | Ondas sonoras, luz e espectro eletromagnético | `EF09CI05`, `EF09CI06` | `[]` | Desenho de onda marcando crista, vale, amplitude e comprimento |
| `his` | `ef09-his-b1-01` | Proclamação da República e Primeira República no Brasil | `EF09HI01`, `EF09HI02` | `[]` | Linha do tempo (1889–1930) com eventos-chave e coronelismo |
| `his` | `ef09-his-b1-02` | Primeira Guerra Mundial e crise de 1929 | `EF09HI10`, `EF09HI12` | `["ef08-his-b1-02"]` | Diagrama das alianças (Entente vs. Tríplice Aliança) e causas |
| `his` | `ef09-his-b1-03` | Era Vargas e industrialização brasileira | `EF09HI06` | `["ef09-his-b1-01"]` | Linha do tempo das 3 fases (Provisório · Constitucional · Estado Novo) |
| `geo` | `ef09-geo-b1-01` | Globalização, tecnologia e redes de circulação | `EF09GE02`, `EF09GE05` | `["ef08-geo-b1-02"]` | Mapa conceitual ligando transportes, internet e comércio global |
| `geo` | `ef09-geo-b1-02` | Europa: diversidade, economia e União Europeia | `EF09GE09`, `EF09GE10` | `["ef08-geo-b1-02"]` | Quadro visual: características, moeda euro e desafios atuais |
| `geo` | `ef09-geo-b1-03` | Ásia e Oceania: potências econômicas e demografia | `EF09GE09`, `EF09GE11` | `["ef08-geo-b1-01"]` | Gráfico de barras simples comparando população/economia |
| `ing` | `ef09-ing-b1-01` | Conectores argumentativos (*Although, However, Therefore*) | `EF09LI14` | `["ef08-ing-b1-03"]` | Tabela visual de ligação: contraste, adição, causa e conclusão |
| `ing` | `ef09-ing-b1-02` | Verbos modais (*should, must, have to, can*) | `EF09LI16` | `[]` | Escala visual de força: permissão → conselho → obrigação |
| `ing` | `ef09-ing-b1-03` | Orações condicionais (*First Conditional* — `if + present, will`) | `EF09LI15` | `["ef08-ing-b1-01"]` | Esquema de causa e efeito (`If it rains` → `I will stay home`) |

---

## Próximos lotes (após Lote 1 e Lote 2 aprovados)
- **Lotes 3 a 8:** 2º, 3º e 4º Bimestres (6º–9º ano), seguindo exatamente os mesmos padrões.
