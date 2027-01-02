/* Empacotador estático seguro para Cloudflare Pages Free — Promover Fundamental II
   Zero dependências externas. Gera dist/ apenas com arquivos públicos de runtime.
   - Em CI/Cloudflare Pages: lê SUPABASE_URL, SUPABASE_ANON_KEY e ESCOLA_PADRAO (env vars).
   - Localmente (com --local): pode usar js/config-cloud.js (fora do Git) se env vars não existirem.
   Uso:
     node scripts/build-pages.js
     node scripts/build-pages.js --local */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const isLocal = process.argv.includes('--local');

function fail(msg) {
  console.error('ERRO build-pages:', msg);
  process.exit(1);
}

function copyFileSafe(relSrc, relDest = relSrc) {
  const src = path.join(root, relSrc);
  const dest = path.join(dist, relDest);
  if (!fs.existsSync(src)) fail('Arquivo ausente: ' + relSrc);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDirFiltered(relSrc, filterFn) {
  const srcRoot = path.join(root, relSrc);
  if (!fs.existsSync(srcRoot)) return 0;
  let count = 0;
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      const rel = path.relative(root, full).replace(/\\/g, '/');
      if (ent.isDirectory()) {
        if (!filterFn || filterFn(rel, true)) walk(full);
      } else {
        if (!filterFn || filterFn(rel, false)) {
          copyFileSafe(rel);
          count++;
        }
      }
    }
  }
  walk(srcRoot);
  return count;
}

function extrairConfigLocal() {
  const cfgPath = path.join(root, 'js', 'config-cloud.js');
  if (!fs.existsSync(cfgPath)) return null;
  const txt = fs.readFileSync(cfgPath, 'utf8');
  const urlMatch = txt.match(/\burl\s*:\s*['"]([^'"]+)['"]/);
  const keyMatch = txt.match(/\banonKey\s*:\s*['"]([^'"]+)['"]/);
  const escMatch = txt.match(/\bescolaPadrao\s*:\s*['"]([^'"]+)['"]/);
  const fixaMatch = txt.match(/\bescolaFixa\s*:\s*(true|false)\b/);
  if (!urlMatch || !keyMatch) return null;
  return {
    url: urlMatch[1].trim(),
    anonKey: keyMatch[1].trim(),
    escolaPadrao: escMatch ? escMatch[1].trim() : 'promover',
    escolaFixa: fixaMatch ? fixaMatch[1] === 'true' : undefined
  };
}

function validarChavePublica(url, anonKey) {
  if (!url || !anonKey) {
    fail('SUPABASE_URL e SUPABASE_ANON_KEY são obrigatórias.');
  }
  if (!/^https:\/\/[a-z0-9.-]+/i.test(url)) {
    fail('SUPABASE_URL deve começar com https://.');
  }
  const lower = anonKey.toLowerCase();
  const forbiddenRole = 'service_' + 'role';
  if (lower.includes(forbiddenRole) || lower.startsWith('sb_secret_')) {
    fail('Chave privada detectada em SUPABASE_ANON_KEY. Use apenas a chave pública/publishable.');
  }
  // Se for JWT legado, decodifica o payload para garantir que não é chave privilegiada
  if (anonKey.split('.').length === 3) {
    try {
      const payloadB64 = anonKey.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = payloadB64 + '='.repeat((4 - (payloadB64.length % 4)) % 4);
      const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
      if (payload && String(payload.role || '').toLowerCase() === forbiddenRole) {
        fail('JWT com papel privilegiado detectado em SUPABASE_ANON_KEY. Operação abortada.');
      }
    } catch {
      // ignora caso não seja JWT base64 padrão
    }
  }
}

// 1. Resolver configuração pública
let url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
let anonKey = String(process.env.SUPABASE_ANON_KEY || '').trim();
let escolaPadrao = String(process.env.ESCOLA_PADRAO || '').trim();
const envFixaRaw = String(process.env.ESCOLA_FIXA || '').trim().toLowerCase();
let escolaFixa = envFixaRaw === 'true' || envFixaRaw === '1'
  ? true
  : (envFixaRaw === 'false' || envFixaRaw === '0' ? false : undefined);

if ((!url || !anonKey || escolaFixa === undefined) && isLocal) {
  const localCfg = extrairConfigLocal();
  if (localCfg) {
    url = url || localCfg.url.replace(/\/+$/, '');
    anonKey = anonKey || localCfg.anonKey;
    escolaPadrao = escolaPadrao || localCfg.escolaPadrao;
    if (escolaFixa === undefined && localCfg.escolaFixa !== undefined) {
      escolaFixa = localCfg.escolaFixa;
    }
  }
}

escolaPadrao = escolaPadrao || 'promover';
escolaFixa = Boolean(escolaFixa);
validarChavePublica(url, anonKey);

// 2. Recriar dist/
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// 3. Copiar arquivos raiz públicos
const rootFiles = [
  'index.html',
  'professor.html',
  'escola.html',
  'admin.html',
  'manifest.json',
  'manifest-prof.json',
  'sw.js',
  '_headers'
];
rootFiles.forEach((f) => copyFileSafe(f));

// 4. Copiar pastas públicas (sem exemplos, docs, scripts, supabase ou markdown)
const cssCount = copyDirFiltered('css');
const imgCount = copyDirFiltered('img');
const jsCount = copyDirFiltered('js', (rel, isDir) => {
  if (isDir) return true;
  if (rel === 'js/config-cloud.js' || rel === 'js/config-cloud.example.js') return false;
  return rel.endsWith('.js');
});

copyFileSafe('conteudo/mapa-bncc.json');
let conteudoCount = 1;
['ef06', 'ef07', 'ef08', 'ef09'].forEach((serie) => {
  conteudoCount += copyDirFiltered(`conteudo/${serie}`, (rel, isDir) => isDir || rel.endsWith('.json'));
});

// 5. Gerar dist/js/config-cloud.js apenas com variáveis públicas
const configOut = [
  '/* Gerado por scripts/build-pages.js — apenas valores públicos (sem segredos). */',
  'window.CONFIG_CLOUD = {',
  `  url: ${JSON.stringify(url)},`,
  `  anonKey: ${JSON.stringify(anonKey)},`,
  `  escolaPadrao: ${JSON.stringify(escolaPadrao)},`,
  `  escolaFixa: ${escolaFixa},`,
  '  versaoSchema: 1',
  '};',
  ''
].join('\n');

fs.mkdirSync(path.join(dist, 'js'), { recursive: true });
fs.writeFileSync(path.join(dist, 'js', 'config-cloud.js'), configOut, 'utf8');

console.log(JSON.stringify({
  status: 'OK',
  saida: 'dist/',
  modo: isLocal ? 'local' : 'env',
  escolaPadrao,
  escolaFixa,
  arquivos: {
    raiz: rootFiles.length,
    css: cssCount,
    img: imgCount,
    js: jsCount + 1,
    conteudo: conteudoCount
  }
}, null, 2));
