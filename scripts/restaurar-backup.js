/* Script local de validação e restauração de backup JSON — Promover Fundamental II
   Zero dependências externas.
   - Modo padrão (--dry-run): valida o arquivo JSON e exibe o resumo das 8 tabelas na ordem de FK.
   - Modo --aplicar: restaura via PostgREST com upsert em lotes de 200 registros usando
     variáveis de ambiente locais SUPABASE_URL e SUPABASE_ADMIN_KEY (nunca versione chaves!).

   Uso:
     node scripts/restaurar-backup.js caminho/backup.json
     node scripts/restaurar-backup.js caminho/backup.json --aplicar */
'use strict';

const fs = require('fs');
const path = require('path');

const ORDEM_TABELAS = [
  { nome: 'escolas', onConflict: 'id' },
  { nome: 'turmas', onConflict: 'id' },
  { nome: 'perfis', onConflict: 'user_id' },
  { nome: 'turma_professores', onConflict: 'turma_id,professor_id,area' },
  { nome: 'conteudo_deltas', onConflict: 'id' },
  { nome: 'tarefas_turma', onConflict: 'id' },
  { nome: 'progresso_alunos', onConflict: 'user_id' },
  { nome: 'diagnosticos_assuntos', onConflict: 'id' }
];

const LOTE = 200;

function fail(msg) {
  console.error('ERRO restaurar-backup:', msg);
  process.exit(1);
}

async function enviarLote(baseUrl, adminKey, tabela, onConflict, rows) {
  const url = `${baseUrl}/rest/v1/${tabela}?on_conflict=${encodeURIComponent(onConflict)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': adminKey,
      'Authorization': `Bearer ${adminKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify(rows)
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${tabela} HTTP ${res.status}: ${body.slice(0, 400)}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const aplicar = args.includes('--aplicar');
  const fileArg = args.find((a) => !a.startsWith('--'));
  if (!fileArg) {
    fail('Informe o caminho do arquivo .json de backup. Ex.: node scripts/restaurar-backup.js backup.json');
  }

  const fp = path.resolve(fileArg);
  if (!fs.existsSync(fp)) fail('Arquivo não encontrado: ' + fp);

  let backup;
  try {
    const raw = fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, '');
    backup = JSON.parse(raw);
  } catch (e) {
    fail('JSON inválido: ' + e.message);
  }

  if (!backup || typeof backup !== 'object' || !backup.tabelas || typeof backup.tabelas !== 'object') {
    fail('Formato inválido: propriedade "tabelas" ausente.');
  }

  const resumo = {};
  for (const t of ORDEM_TABELAS) {
    const rows = backup.tabelas[t.nome];
    if (rows !== undefined && !Array.isArray(rows)) {
      fail(`Tabela "${t.nome}" deve ser um array no JSON.`);
    }
    resumo[t.nome] = Array.isArray(rows) ? rows.length : 0;
  }

  console.log(JSON.stringify({
    modo: aplicar ? 'APLICAR' : 'DRY_RUN',
    versao_schema: backup.versao_schema || null,
    gerado_em: backup.gerado_em || null,
    truncado: Boolean(backup.truncado),
    totais: resumo,
    aviso: 'Em caso de restauração em projeto novo, recrie os usuários em auth.users mantendo os mesmos user_id antes de restaurar perfis.'
  }, null, 2));

  if (backup.truncado) {
    console.warn('ATENÇÃO: este backup foi marcado como truncado (alguma tabela atingiu o teto de paginação).');
  }

  if (!aplicar) return;

  const baseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const adminKey = String(process.env.SUPABASE_ADMIN_KEY || '').trim();
  if (!baseUrl || !adminKey) {
    fail('Para --aplicar, defina SUPABASE_URL e SUPABASE_ADMIN_KEY apenas no ambiente local.');
  }
  if (!/^https:\/\/[a-z0-9.-]+/i.test(baseUrl)) {
    fail('SUPABASE_URL inválida (deve começar com https://).');
  }

  for (const t of ORDEM_TABELAS) {
    const rows = Array.isArray(backup.tabelas[t.nome]) ? backup.tabelas[t.nome] : [];
    if (!rows.length) {
      console.log(`- ${t.nome}: 0 registros (ignorado)`);
      continue;
    }
    for (let i = 0; i < rows.length; i += LOTE) {
      const slice = rows.slice(i, i + LOTE);
      await enviarLote(baseUrl, adminKey, t.nome, t.onConflict, slice);
    }
    console.log(`- ${t.nome}: ${rows.length} registro(s) restaurado(s)`);
  }

  console.log('Restauração concluída com sucesso.');
}

main().catch((err) => fail(err && err.message ? err.message : String(err)));
