/* Gerador de roteiro de provisionamento — Nova Escola Isolada (1 Repo-Base + N Instâncias)
   Zero dependências externas. Não executa alterações remotas e nunca grava segredos.

   Uso:
     node scripts/provisionar-escola.js --slug colegio-sol --nome "Colégio Sol" \
       [--primaria "#1D2A44"] [--destaque "#FFD23F"] [--fundo "#FBF7EF"] \
       [--exibir-promover true] [--supabase-url "https://xxxx.supabase.co"] \
       [--anon-key "sb_publishable_..."] */
'use strict';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,40}$/;
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

function fail(msg) {
  console.error('ERRO provisionar-escola:', msg);
  process.exit(1);
}

function getArg(flag, fallback) {
  const args = process.argv.slice(2);
  const idx = args.indexOf(flag);
  if (idx === -1) return fallback;
  const val = args[idx + 1];
  if (val === undefined || val.startsWith('--')) return 'true';
  return val;
}

function sqlQuote(str) {
  return "'" + String(str).replace(/'/g, "''") + "'";
}

function validarChavePublicaOpcional(key) {
  if (!key) return;
  const lower = key.toLowerCase();
  const forbidden = 'service_' + 'role';
  if (lower.includes(forbidden) || lower.startsWith('sb_secret_')) {
    fail('Chave privada detectada em --anon-key. Informe apenas a chave pública/publishable.');
  }
}

const slug = String(getArg('--slug', '')).trim().toLowerCase();
const nome = String(getArg('--nome', '')).trim();
const primaria = String(getArg('--primaria', '#1D2A44')).trim().toUpperCase();
const destaque = String(getArg('--destaque', '#FFD23F')).trim().toUpperCase();
const fundo = String(getArg('--fundo', '#FBF7EF')).trim().toUpperCase();
const exibirPromover = String(getArg('--exibir-promover', 'true')).trim().toLowerCase() !== 'false';
const supabaseUrl = String(getArg('--supabase-url', '')).trim().replace(/\/+$/, '');
const anonKey = String(getArg('--anon-key', '')).trim();

if (!SLUG_RE.test(slug)) {
  fail('Informe --slug válido (ex.: colegio-sol; apenas minúsculas, números e hífen, 2..41 chars).');
}
if (nome.length < 2 || nome.length > 120) {
  fail('Informe --nome válido (entre 2 e 120 caracteres).');
}
if (!HEX_RE.test(primaria) || !HEX_RE.test(destaque) || !HEX_RE.test(fundo)) {
  fail('Cores devem estar no formato hexadecimal #RRGGBB.');
}
if (supabaseUrl && !/^https:\/\/[a-z0-9.-]+/i.test(supabaseUrl)) {
  fail('--supabase-url deve começar com https://.');
}
validarChavePublicaOpcional(anonKey);

const urlFinal = supabaseUrl || 'https://<PROJECT_REF>.supabase.co';
const keyFinal = anonKey || '<PUBLISHABLE_ANON_KEY>';
const projectRefMatch = supabaseUrl.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co/i);
const projectRef = projectRefMatch ? projectRefMatch[1] : '<PROJECT_REF>';
const removeSeedPromover = slug !== 'promover'
  ? `-- (Opcional) Remover seed padrão 'promover' se esta instância for 100% exclusiva:\n-- delete from public.escolas where slug = 'promover' and not exists (select 1 from public.perfis p join public.escolas e on e.id = p.escola_id where e.slug = 'promover');\n`
  : '';

console.log(`====================================================================
ROTEIRO DE PROVISIONAMENTO ISOLADO — ${nome} (${slug})
Arquitetura: 1 Repo-Base (promover-fund2) + Instância Dedicada
====================================================================

1) SQL DE SEED DA ESCOLA (execute após rodar supabase/schema.sql no novo Supabase)
--------------------------------------------------------------------
insert into public.escolas (slug, nome, cor_primaria, cor_destaque, cor_fundo, exibir_promover, ativa)
values (${sqlQuote(slug)}, ${sqlQuote(nome)}, ${sqlQuote(primaria)}, ${sqlQuote(destaque)}, ${sqlQuote(fundo)}, ${exibirPromover}, true)
on conflict (slug) do update set
  nome = excluded.nome,
  cor_primaria = excluded.cor_primaria,
  cor_destaque = excluded.cor_destaque,
  cor_fundo = excluded.cor_fundo,
  exibir_promover = excluded.exibir_promover,
  ativa = true;
${removeSeedPromover}
2) DEPLOY DAS 5 EDGE FUNCTIONS (Supabase CLI na pasta raiz do repo)
--------------------------------------------------------------------
supabase functions deploy auth-aluno --project-ref ${projectRef} --no-verify-jwt
supabase functions deploy admin-promover --project-ref ${projectRef}
supabase functions deploy gerenciar-escola --project-ref ${projectRef}
supabase functions deploy gerenciar-turma --project-ref ${projectRef}
supabase functions deploy salvar-delta --project-ref ${projectRef}

3) NOVO PROJETO NA CLOUDFLARE PAGES FREE (conectado ao MESMO repo promover-fund2)
--------------------------------------------------------------------
Project name:       promover-fund2-${slug}
Production branch:  main
Build command:      node scripts/build-pages.js
Output directory:   dist
Root directory:     (vazio)

Variáveis de ambiente (Production e Preview):
  SUPABASE_URL      = ${urlFinal}
  SUPABASE_ANON_KEY = ${keyFinal}
  ESCOLA_PADRAO     = ${slug}
  ESCOLA_FIXA       = true

4) KEEPALIVE ANTI-PAUSA (7 DIAS)
--------------------------------------------------------------------
Adicione esta linha em .github/workflows/keepalive-supabase.yml (bloco INSTANCES):
  ${urlFinal}|${slug}

5) CHECKLIST FINAL
--------------------------------------------------------------------
[ ] Desligar "Allow new users to sign up" em Authentication no novo Supabase.
[ ] Criar 1º coordenador / super_admin da escola em auth.users + public.perfis.
[ ] Abrir https://promover-fund2-${slug}.pages.dev/ e confirmar login de 2 campos (sem código da escola).
[ ] Em escola.html, enviar a logo da escola em WebP e importar os alunos via CSV sem e-mail.
[ ] Validar backup semanal .json no admin.html (ou agendar com a coordenação).
`);
