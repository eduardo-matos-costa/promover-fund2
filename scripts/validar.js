/* Validador permanente de QA — Promover Fundamental II (BNCC · Multi-Escola)
   Uso: node scripts/validar.js */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const erros = [];
function fail(msg) {
  erros.push(msg);
  console.error('ERRO:', msg);
  process.exitCode = 1;
}

const BNCC_RE = /^EF(0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}$/;
const BNCC_TEXT_RE = /\bEF(0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}\b/i;
const XSS_RE = /<script|<foreignObject|\bon[a-z]+\s*=/i;
const ASSUNTO_ID_RE = /^ef0[6-9]-(por|mat|cie|his|geo|ing)-b[1-4]-\d{2}$/;
const AREAS_VALIDAS = new Set(['por', 'mat', 'cie', 'his', 'geo', 'ing']);
const SERIES_VALIDAS = new Set(['ef06', 'ef07', 'ef08', 'ef09']);
const ALTS_ESPERADAS = ['A', 'B', 'C', 'D'];

// 1. Documentos, logos e artefatos obrigatórios
const obrigatorios = [
  'AGENTS.md',
  'agente.md',
  'ESPECIFICACAO_CONTEUDO.md',
  'BANCO_DE_DADOS.md',
  'GUIA_VISUAL.md',
  'CODEX_TRABALHO.md',
  'PLANO_CONTEUDO_BNCC.md',
  'ROADMAP_EXECUCAO.md',
  'RASTREABILIDADE.md',
  'README.md',
  '.gitignore',
  '_headers',
  'manifest.json',
  'manifest-prof.json',
  'sw.js',
  'scripts/build-pages.js',
  'scripts/provisionar-escola.js',
  'scripts/restaurar-backup.js',
  '.github/workflows/keepalive-supabase.yml',
  'docs/MANUAL_ESCOLA.md',
  'docs/PROVISIONAR_ESCOLA.md',
  'docs/design/01-design-system-tokens.png',
  'docs/design/02-login-e-whitelabel.png',
  'docs/design/03-aluno-home-desktop-mobile.png',
  'docs/design/04-aluno-teoria-e-dicas.png',
  'docs/design/05-aluno-questoes-15.png',
  'docs/design/06-relatorio-diagnostico.png',
  'docs/design/07-painel-professor-mapa-calor.png',
  'docs/design/08-editor-delta-professor.png',
  'docs/design/09-mobile-aluno-entrada-navegacao.png',
  'docs/design/10-mobile-aluno-estudo-questoes.png',
  'docs/design/11-mobile-diagnostico-e-professor.png',
  'docs/design/12-mobile-materias-e-abertura.png',
  'docs/design/13-mobile-tarefas-boletim-revisao.png',
  'docs/design/14-professor-tarefas-e-alunos-csv.png',
  'docs/design/15-coordenacao-whitelabel-e-superadmin.png',
  'docs/design/16-mobile-busca-assuntos.png',
  'js/config-cloud.example.js',
  'img/logo-promover-claro.svg',
  'img/logo-promover-escuro.svg',
  'img/icon.svg',
  'img/icon-prof.svg',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/apple-touch-icon.png',
  'img/icon-prof-192.png',
  'img/icon-prof-512.png',
  'img/apple-touch-icon-prof.png',
  'conteudo/mapa-bncc.json',
  'supabase/schema.sql'
];
obrigatorios.forEach((rel) => {
  if (!fs.existsSync(path.join(root, rel))) fail('Arquivo obrigatório ausente: ' + rel);
});

// 2. Varredura básica contra vazamento de segredos em arquivos públicos
const publicDirs = ['js', 'css', 'conteudo', 'img'];
const checkSecret = (fp) => {
  const txt = fs.readFileSync(fp, 'utf8');
  if (/SUPABASE_SERVICE_ROLE_KEY|service_role\s*[:=]\s*['"]eyJ/i.test(txt)) {
    fail('Possível segredo service_role em arquivo público: ' + path.relative(root, fp));
  }
};
const walkFiles = (dir, exts) => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full, exts));
    else if (!exts || exts.some((e) => ent.name.toLowerCase().endsWith(e))) out.push(full);
  }
  return out;
};
publicDirs.forEach((d) => walkFiles(path.join(root, d), ['.js', '.json', '.html', '.svg']).forEach(checkSecret));
['index.html', 'professor.html', 'escola.html', 'admin.html', 'sw.js', '_headers', 'scripts/build-pages.js', 'scripts/provisionar-escola.js', 'scripts/restaurar-backup.js'].forEach((rel) => {
  const fp = path.join(root, rel);
  if (fs.existsSync(fp)) checkSecret(fp);
});

// 3. Validar segurança e tamanho de todos os SVGs em img/
walkFiles(path.join(root, 'img'), ['.svg']).forEach((fp) => {
  const stat = fs.statSync(fp);
  if (stat.size > 25 * 1024) fail('SVG acima de 25 KB: ' + path.relative(root, fp) + ' (' + stat.size + ' B)');
  const svg = fs.readFileSync(fp, 'utf8');
  const svgCheck = svg.replace(/xmlns\s*=\s*['"]http:\/\/www\.w3\.org\/2000\/svg['"]/gi, '');
  if (/<script|<foreignObject|\bon[a-z]+\s*=|https?:\/\//i.test(svgCheck)) {
    fail('SVG com conteúdo inseguro/externo: ' + path.relative(root, fp));
  }
});

// 3b. Validar peso máximo (2 MB) dos PNGs de referência visual em docs/design/
walkFiles(path.join(root, 'docs', 'design'), ['.png']).forEach((fp) => {
  const stat = fs.statSync(fp);
  if (stat.size > 2 * 1024 * 1024) {
    fail('Prancha PNG acima de 2 MB: ' + path.relative(root, fp) + ' (' + stat.size + ' B)');
  }
});

// 4. Validar mapa-bncc.json
let mapa = null;
try {
  mapa = JSON.parse(fs.readFileSync(path.join(root, 'conteudo/mapa-bncc.json'), 'utf8'));
} catch (e) {
  fail('mapa-bncc.json inválido: ' + e.message);
}

let totalAssuntosMapa = 0;
let totalArquivosAssunto = 0;
let totalQuestoes = 0;
let totalSvgs = 0;

function validarSvg(svgStr, contexto) {
  if (Buffer.byteLength(svgStr, 'utf8') > 25 * 1024) fail(contexto + ': svg > 25 KB');
  if (!/\bviewBox\s*=/i.test(svgStr)) fail(contexto + ': svg sem viewBox explícito');
  const svgCheck = svgStr.replace(/xmlns\s*=\s*['"]http:\/\/www\.w3\.org\/2000\/svg['"]/gi, '');
  if (/<script|<foreignObject|\bon[a-z]+\s*=|https?:\/\//i.test(svgCheck)) {
    fail(contexto + ': svg com conteúdo inseguro/externo');
  }
  if (BNCC_TEXT_RE.test(svgStr)) {
    fail(contexto + ': código BNCC vazou dentro do SVG');
  }
  if (/\[\[frac:/i.test(svgStr)) {
    fail(contexto + ': não use [[frac:...]] dentro de SVG (desenhe a fração vertical com <text> e <line>)');
  }
  totalSvgs++;
}

function validarFracoes(texto, contexto) {
  const s = String(texto || '');
  if (!s.includes('[[frac:')) return;
  let pos = 0;
  while (true) {
    const start = s.indexOf('[[frac:', pos);
    if (start === -1) break;
    const end = s.indexOf(']]', start);
    if (end === -1) {
      fail(contexto + ': marcador [[frac:... sem fechamento ]] (use [[frac:NUM|DEN]])');
      break;
    }
    const inner = s.slice(start + 7, end);
    const parts = inner.split('|');
    if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim() || inner.includes('[[') || inner.includes(']]')) {
      fail(contexto + ': fração malformada "[[frac:' + inner + ']]" (use [[frac:NUM|DEN]])');
    }
    pos = end + 2;
  }
}

if (mapa) {
  if (mapa.divisaoAno !== 'bimestre' || JSON.stringify(mapa.bimestres) !== '[1,2,3,4]') {
    fail('mapa-bncc.json: divisaoAno deve ser "bimestre" com [1,2,3,4]');
  }
  const areasMapa = new Set((mapa.areas || []).map((a) => a.id));
  if (areasMapa.size !== 6 || ![...AREAS_VALIDAS].every((x) => areasMapa.has(x))) {
    fail('mapa-bncc.json: deve conter exatamente as 6 áreas (por, mat, cie, his, geo, ing)');
  }
  const seriesMapa = new Set((mapa.series || []).map((s) => s.id));
  if (seriesMapa.size !== 4 || ![...SERIES_VALIDAS].every((x) => seriesMapa.has(x))) {
    fail('mapa-bncc.json: deve conter exatamente as 4 séries (ef06..ef09)');
  }

  const idsMapa = new Set();
  const arquivosMapa = new Map();
  for (const a of (mapa.assuntos || [])) {
    totalAssuntosMapa++;
    if (!ASSUNTO_ID_RE.test(a.id)) fail('mapa-bncc.json: ID inválido ' + a.id);
    if (idsMapa.has(a.id)) fail('mapa-bncc.json: ID duplicado ' + a.id);
    idsMapa.add(a.id);
    if (!SERIES_VALIDAS.has(a.serie) || !AREAS_VALIDAS.has(a.area)) fail('mapa-bncc.json: serie/area inválida em ' + a.id);
    if (![1, 2, 3, 4].includes(a.bimestre)) fail('mapa-bncc.json: bimestre inválido em ' + a.id);
    if (!Array.isArray(a.habilidades_bncc) || !a.habilidades_bncc.length) {
      fail('mapa-bncc.json: sem habilidades_bncc em ' + a.id);
    } else {
      a.habilidades_bncc.forEach((h) => { if (!BNCC_RE.test(h)) fail('mapa-bncc.json: código BNCC inválido ' + h + ' em ' + a.id); });
    }
    if (!Array.isArray(a.temas_aluno) || a.temas_aluno.length < 2) {
      fail('mapa-bncc.json: temas_aluno deve ter >= 2 itens em ' + a.id);
    } else {
      a.temas_aluno.forEach((t) => {
        if (typeof t !== 'string' || !t.trim()) fail('mapa-bncc.json: tema_aluno vazio em ' + a.id);
        if (BNCC_TEXT_RE.test(String(t))) fail('mapa-bncc.json: código BNCC vazou em temas_aluno de ' + a.id);
      });
    }
    if (a.arquivo) {
      const norm = a.arquivo.replace(/\\/g, '/');
      arquivosMapa.set(norm, a.id);
      if (!fs.existsSync(path.join(root, a.arquivo))) {
        fail('mapa-bncc.json: arquivo ausente ' + a.arquivo);
      }
    }
  }

  // Verificar sincronia de arquivos oficiais em conteudo/ef06..ef09/
  assuntoFilesSyncCheck(arquivosMapa, idsMapa);
}

function assuntoFilesSyncCheck(arquivosMapa, idsMapa) {
  ['ef06', 'ef07', 'ef08', 'ef09'].forEach((s) => {
    walkFiles(path.join(root, 'conteudo', s), ['.json']).forEach((fp) => {
      const rel = path.relative(root, fp).replace(/\\/g, '/');
      if (!arquivosMapa.has(rel)) fail('Assunto fora do mapa-bncc.json: ' + rel);
      const idBase = path.basename(fp, '.json');
      if (!idsMapa.has(idBase)) fail('ID do assunto ausente em mapa-bncc.json: ' + rel);
    });
  });
}

// 5. Validar todos os arquivos de assunto em conteudo/**/*.json (exceto mapa-bncc.json)
const assuntoFiles = walkFiles(path.join(root, 'conteudo'), ['.json'])
  .filter((fp) => path.basename(fp) !== 'mapa-bncc.json');

assuntoFiles.forEach((fp) => {
  const rel = path.relative(root, fp);
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch (e) {
    fail(rel + ': JSON inválido (' + e.message + ')');
    return;
  }
  totalArquivosAssunto++;
  if (!ASSUNTO_ID_RE.test(doc.id)) fail(rel + ': id inválido ' + doc.id);
  if (!SERIES_VALIDAS.has(doc.serie)) fail(rel + ': serie inválida ' + doc.serie);
  if (!AREAS_VALIDAS.has(doc.area)) fail(rel + ': area inválida ' + doc.area);
  if (![1, 2, 3, 4].includes(doc.bimestre)) fail(rel + ': bimestre inválido ' + doc.bimestre);

  // Caminho oficial obrigatório para arquivos fora de conteudo/exemplo/
  const relNorm = rel.replace(/\\/g, '/');
  if (!relNorm.startsWith('conteudo/exemplo/')) {
    const expectedPath = `conteudo/${doc.serie}/${doc.area}/${doc.id}.json`;
    if (relNorm !== expectedPath) fail(rel + ': caminho oficial deve ser ' + expectedPath);
  }

  // Anti-vazamento BNCC no cabeçalho do aluno
  if (BNCC_TEXT_RE.test(String(doc.titulo || '')) || BNCC_TEXT_RE.test(String(doc.subtitulo || ''))) {
    fail(rel + ': código BNCC não pode aparecer em titulo/subtitulo visíveis ao aluno');
  }

  const habs = new Set();
  if (!Array.isArray(doc.habilidades_bncc) || !doc.habilidades_bncc.length) {
    fail(rel + ': habilidades_bncc ausente');
  } else {
    doc.habilidades_bncc.forEach((h) => {
      if (!h || !BNCC_RE.test(h.codigo)) fail(rel + ': código BNCC inválido ' + (h && h.codigo));
      if (!h || typeof h.titulo_aluno !== 'string' || !h.titulo_aluno.trim() || h.titulo_aluno.trim().length > 40) {
        fail(rel + ': habilidade sem titulo_aluno válido (1..40 chars) ' + (h && h.codigo));
      }
      if (BNCC_TEXT_RE.test(String(h && h.titulo_aluno || '')) || BNCC_TEXT_RE.test(String(h && h.descricao_aluno || ''))) {
        fail(rel + ': código BNCC vazou em titulo_aluno/descricao_aluno de ' + (h && h.codigo));
      }
      if (!h || !h.descricao_aluno) fail(rel + ': habilidade sem descricao_aluno ' + (h && h.codigo));
      if (h && h.codigo) habs.add(h.codigo);
    });
  }

  if (!Array.isArray(doc.teoria) || doc.teoria.length < 3) fail(rel + ': teoria deve ter >= 3 blocos');
  (doc.teoria || []).forEach((t, i) => {
    if (!t.id || !t.titulo || !t.html || !t.guarde) fail(rel + ' teoria[' + i + ']: campo obrigatório ausente');
    if (XSS_RE.test(String(t.html || '')) || XSS_RE.test(String(t.guarde || '')) || XSS_RE.test(String(t.titulo || ''))) {
      fail(rel + ' teoria[' + i + ']: HTML/handler inseguro detectado');
    }
    if (BNCC_TEXT_RE.test(String(t.titulo || '')) || BNCC_TEXT_RE.test(String(t.html || '')) || BNCC_TEXT_RE.test(String(t.guarde || ''))) {
      fail(rel + ' teoria[' + i + ']: código BNCC vazou em texto visível ao aluno');
    }
    validarFracoes(t.html, rel + ' teoria[' + i + '].html');
    validarFracoes(t.guarde, rel + ' teoria[' + i + '].guarde');
    if (t.svg) {
      validarSvg(String(t.svg), rel + ' teoria[' + i + ']');
    }
  });

  if (!Array.isArray(doc.dicas) || doc.dicas.length < 3) fail(rel + ': dicas deve ter >= 3 itens');
  (doc.dicas || []).forEach((d, i) => {
    if (!d || !d.titulo || !d.texto) fail(rel + ' dicas[' + i + ']: titulo/texto ausente');
    if (XSS_RE.test(String(d && d.titulo || '')) || XSS_RE.test(String(d && d.texto || ''))) {
      fail(rel + ' dicas[' + i + ']: HTML/handler inseguro detectado');
    }
    if (BNCC_TEXT_RE.test(String(d && d.titulo || '')) || BNCC_TEXT_RE.test(String(d && d.texto || ''))) {
      fail(rel + ' dicas[' + i + ']: código BNCC vazou em dicas visíveis ao aluno');
    }
    validarFracoes(d && d.titulo, rel + ' dicas[' + i + '].titulo');
    validarFracoes(d && d.texto, rel + ' dicas[' + i + '].texto');
  });

  const qs = doc.questoes || [];
  if (!Array.isArray(qs) || qs.length !== 15) {
    fail(rel + ': esperado exatamente 15 questões, encontrado ' + qs.length);
  } else {
    const niveis = { 1: 0, 2: 0, 3: 0 };
    const distGabarito = { A: 0, B: 0, C: 0, D: 0 };
    qs.forEach((q, idx) => {
      totalQuestoes++;
      const expectedId = 'q' + String(idx + 1).padStart(2, '0');
      if (q.id !== expectedId) fail(rel + ': esperado id ' + expectedId + ', encontrado ' + q.id);
      if (![1, 2, 3].includes(q.nivel)) fail(rel + ' ' + q.id + ': nivel inválido');
      else niveis[q.nivel]++;
      if (!habs.has(q.habilidade)) fail(rel + ' ' + q.id + ': habilidade fora do assunto (' + q.habilidade + ')');
      const keys = Object.keys(q.alternativas || {});
      if (JSON.stringify(keys) !== JSON.stringify(ALTS_ESPERADAS)) {
        fail(rel + ' ' + q.id + ': alternativas devem ser exatamente A, B, C, D');
      } else {
        const normAlts = keys.map((k) => String(q.alternativas[k] || '').trim().toLowerCase());
        if (normAlts.some((v) => !v)) fail(rel + ' ' + q.id + ': alternativa vazia');
        if (new Set(normAlts).size !== 4) fail(rel + ' ' + q.id + ': alternativas duplicadas');
      }
      if (!ALTS_ESPERADAS.includes(q.correta)) fail(rel + ' ' + q.id + ': gabarito inválido');
      else distGabarito[q.correta]++;
      const enun = String(q.enunciado || '').trim();
      const com = String(q.comentario || '').trim();
      if (enun.length < 15) fail(rel + ' ' + q.id + ': enunciado curto demais (< 15 chars)');
      if (com.length < 30) fail(rel + ' ' + q.id + ': comentario curto demais (< 30 chars)');
      if (XSS_RE.test(enun) || XSS_RE.test(com)) fail(rel + ' ' + q.id + ': HTML/handler inseguro em questão');
      if (BNCC_TEXT_RE.test(enun) || BNCC_TEXT_RE.test(com)) {
        fail(rel + ' ' + q.id + ': código BNCC vazou em enunciado/comentario visíveis ao aluno');
      }
      validarFracoes(enun, rel + ' ' + q.id + '.enunciado');
      validarFracoes(com, rel + ' ' + q.id + '.comentario');
      ALTS_ESPERADAS.forEach((k) => {
        if (q.alternativas && q.alternativas[k] !== undefined) {
          validarFracoes(q.alternativas[k], rel + ' ' + q.id + '.alternativas.' + k);
        }
      });
      if (q.svg) {
        validarSvg(String(q.svg), rel + ' ' + q.id);
      }
    });
    if (niveis[1] !== 5 || niveis[2] !== 6 || niveis[3] !== 4) {
      fail(rel + ': distribuição de níveis deve ser 5/6/4 (encontrado ' + niveis[1] + '/' + niveis[2] + '/' + niveis[3] + ')');
    }
    ALTS_ESPERADAS.forEach((l) => {
      if (distGabarito[l] < 2 || distGabarito[l] > 6) {
        fail(rel + ': gabarito desequilibrado (letra ' + l + ' aparece ' + distGabarito[l] + 'x; esperado 2..6)');
      }
    });
  }
});

// 6. Checagem rápida de segurança no supabase/schema.sql
const sqlPath = path.join(root, 'supabase/schema.sql');
if (fs.existsSync(sqlPath)) {
  const sql = fs.readFileSync(sqlPath, 'utf8');
  if (!/enable row level security/i.test(sql)) fail('schema.sql sem ENABLE ROW LEVEL SECURITY');
  if (!/create schema if not exists private/i.test(sql)) fail('schema.sql sem schema private');
  if (/auth\.role\(\)/i.test(sql)) fail('schema.sql usa auth.role() depreciado');
}

// 7. Checagem de sincronia de versão (?v=) entre sw.js, js/api.js e HTMLs
const swPath = path.join(root, 'sw.js');
const apiPath = path.join(root, 'js/api.js');
if (fs.existsSync(swPath) && fs.existsSync(apiPath)) {
  const swTxt = fs.readFileSync(swPath, 'utf8');
  const apiTxt = fs.readFileSync(apiPath, 'utf8');
  const swVer = (swTxt.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/) || [])[1];
  const swCache = (swTxt.match(/const\s+CACHE\s*=\s*['"]([^'"]+)['"]/) || [])[1];
  const apiVer = (apiTxt.match(/const\s+APP_VERSION\s*=\s*['"]([^'"]+)['"]/) || [])[1];
  if (!swVer) fail('sw.js: constante VERSION não encontrada');
  if (swVer && swCache !== 'promover-fund2-v' + swVer) {
    fail('sw.js: CACHE (' + swCache + ') dessincronizado de VERSION (' + swVer + ')');
  }
  if (swVer && apiVer !== swVer) {
    fail('js/api.js: APP_VERSION (' + apiVer + ') dessincronizado de sw.js VERSION (' + swVer + ')');
  }
  if (swVer) {
    ['index.html', 'professor.html', 'escola.html', 'admin.html', 'sw.js'].forEach((rel) => {
      const fp = path.join(root, rel);
      if (!fs.existsSync(fp)) return;
      const txt = fs.readFileSync(fp, 'utf8');
      const matches = [...txt.matchAll(/\?v=([0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?)/gi)];
      matches.forEach((m) => {
        if (m[1] !== swVer) {
          fail(rel + ': parâmetro ?v=' + m[1] + ' dessincronizado de VERSION ' + swVer);
        }
      });
    });
  }
}

console.log(JSON.stringify({
  status: erros.length ? 'FAIL' : 'OK',
  erros: erros.length,
  totalAssuntosMapa,
  totalArquivosAssunto,
  totalQuestoes,
  totalSvgs,
  versao: mapa ? mapa.versao : null
}, null, 2));
