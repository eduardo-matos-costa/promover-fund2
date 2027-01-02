import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {
  ASSUNTO_ID_RE,
  BNCC_RE,
  UUID_RE,
  XSS_RE,
  createAdminClient,
  erroRes,
  handleOptions,
  jsonRes,
  lerJsonBody,
  requireCaller,
} from '../_shared/common.ts';

const CHAVES_DELTA_PERMITIDAS = new Set([
  'versao_base',
  'teoria_patches',
  'imagens_extras',
  'questoes_editadas',
  'questoes_ocultas',
  'questoes_adicionadas',
]);

const ALTS_ESPERADAS = ['A', 'B', 'C', 'D'];
const Q_OFICIAL_RE = /^q(0[1-9]|1[0-5])$/;
const Q_CUSTOM_RE = /^c[0-9]{2}$/;
const MAX_DELTA_BYTES = 80 * 1024;

function contemXssRecursivo(val: unknown): boolean {
  if (typeof val === 'string') return XSS_RE.test(val);
  if (Array.isArray(val)) return val.some(contemXssRecursivo);
  if (val && typeof val === 'object') {
    return Object.values(val as Record<string, unknown>).some(contemXssRecursivo);
  }
  return false;
}

function validarDelta(
  delta: unknown,
  escolaId: string,
  assuntoId: string,
): string | null {
  if (!delta || typeof delta !== 'object' || Array.isArray(delta)) {
    return 'delta_json deve ser um objeto JSON.';
  }

  const serializado = JSON.stringify(delta);
  const bytes = new TextEncoder().encode(serializado).byteLength;
  if (bytes > MAX_DELTA_BYTES) {
    return `Delta excede o limite de 80 KB (${Math.ceil(bytes / 1024)} KB).`;
  }

  const obj = delta as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (!CHAVES_DELTA_PERMITIDAS.has(key)) {
      return `Chave não permitida no delta: ${key}.`;
    }
  }

  if (contemXssRecursivo(obj)) {
    return 'Conteúdo potencialmente inseguro detectado no delta.';
  }

  if (obj.versao_base !== undefined) {
    if (!Number.isInteger(obj.versao_base) || (obj.versao_base as number) < 1) {
      return 'versao_base deve ser um inteiro >= 1.';
    }
  }

  if (obj.imagens_extras !== undefined) {
    if (!Array.isArray(obj.imagens_extras)) return 'imagens_extras deve ser um array.';
    const prefixoEsperado = `escola-assets/${escolaId}/${assuntoId}/`;
    for (const img of obj.imagens_extras) {
      if (!img || typeof img !== 'object' || Array.isArray(img)) {
        return 'Item inválido em imagens_extras.';
      }
      const item = img as Record<string, unknown>;
      const path = String(item.path ?? '');
      const tamanhoKb = Number(item.tamanho_kb ?? 0);
      if (!path.startsWith(prefixoEsperado) || path.includes('..') || !path.toLowerCase().endsWith('.webp')) {
        return 'Caminho de imagem inválido (use WebP da própria escola e assunto).';
      }
      if (!Number.isFinite(tamanhoKb) || tamanhoKb <= 0 || tamanhoKb > 150) {
        return 'Imagem extra deve ter tamanho_kb entre 1 e 150 KB.';
      }
    }
  }

  if (obj.teoria_patches !== undefined) {
    if (!obj.teoria_patches || typeof obj.teoria_patches !== 'object' || Array.isArray(obj.teoria_patches)) {
      return 'teoria_patches deve ser um objeto.';
    }
  }

  if (obj.questoes_editadas !== undefined) {
    if (!obj.questoes_editadas || typeof obj.questoes_editadas !== 'object' || Array.isArray(obj.questoes_editadas)) {
      return 'questoes_editadas deve ser um objeto.';
    }
    for (const qid of Object.keys(obj.questoes_editadas as Record<string, unknown>)) {
      if (!Q_OFICIAL_RE.test(qid)) {
        return `ID inválido em questoes_editadas: ${qid} (use q01..q15).`;
      }
    }
  }

  let qtdOcultas = 0;
  if (obj.questoes_ocultas !== undefined) {
    if (!Array.isArray(obj.questoes_ocultas)) return 'questoes_ocultas deve ser um array.';
    const seen = new Set<string>();
    for (const qid of obj.questoes_ocultas) {
      const s = String(qid);
      if (!Q_OFICIAL_RE.test(s)) {
        return `ID inválido em questoes_ocultas: ${s} (use q01..q15).`;
      }
      seen.add(s);
    }
    qtdOcultas = seen.size;
  }

  let qtdAdicionadas = 0;
  if (obj.questoes_adicionadas !== undefined) {
    if (!Array.isArray(obj.questoes_adicionadas)) return 'questoes_adicionadas deve ser um array.';
    const seen = new Set<string>();
    for (const qRaw of obj.questoes_adicionadas) {
      if (!qRaw || typeof qRaw !== 'object' || Array.isArray(qRaw)) {
        return 'Item inválido em questoes_adicionadas.';
      }
      const q = qRaw as Record<string, unknown>;
      const id = String(q.id ?? '');
      if (!Q_CUSTOM_RE.test(id)) return `ID customizado inválido: ${id} (use c01..c99).`;
      if (seen.has(id)) return `ID duplicado em questoes_adicionadas: ${id}.`;
      seen.add(id);

      const nivel = Number(q.nivel);
      if (![1, 2, 3].includes(nivel)) return `Questão ${id}: nivel deve ser 1, 2 ou 3.`;

      const hab = String(q.habilidade ?? '');
      if (!BNCC_RE.test(hab)) return `Questão ${id}: habilidade BNCC inválida (${hab}).`;

      const enun = String(q.enunciado ?? '').trim();
      if (enun.length < 15) return `Questão ${id}: enunciado deve ter ao menos 15 caracteres.`;

      const alts = q.alternativas as Record<string, unknown> | undefined;
      if (!alts || typeof alts !== 'object' || Array.isArray(alts)) {
        return `Questão ${id}: alternativas devem ser um objeto A..D.`;
      }
      for (const k of ALTS_ESPERADAS) {
        if (!String(alts[k] ?? '').trim()) {
          return `Questão ${id}: alternativa ${k} vazia.`;
        }
      }
      if (Object.keys(alts).length !== 4) {
        return `Questão ${id}: deve ter exatamente 4 alternativas (A, B, C, D).`;
      }

      const correta = String(q.correta ?? '');
      if (!ALTS_ESPERADAS.includes(correta)) {
        return `Questão ${id}: correta deve ser A, B, C ou D.`;
      }

      const comentario = String(q.comentario ?? '').trim();
      if (comentario.length < 15) {
        return `Questão ${id}: comentário deve ter ao menos 15 caracteres.`;
      }
    }
    qtdAdicionadas = seen.size;
  }

  if (15 - qtdOcultas + qtdAdicionadas < 1) {
    return 'O assunto deve manter pelo menos 1 questão ativa.';
  }

  return null;
}

Deno.serve(async (req: Request) => {
  const opt = handleOptions(req);
  if (opt) return opt;

  if (req.method !== 'POST') {
    return erroRes('Método não permitido.', 405, 'METHOD_NOT_ALLOWED');
  }

  try {
    const admin = createAdminClient();
    const auth = await requireCaller(req, admin, ['professor', 'coordenador', 'super_admin']);
    if ('response' in auth) return auth.response;
    const { perfil } = auth;

    const body = await lerJsonBody(req);
    if (!body) return erroRes('Corpo da requisição inválido.', 400, 'INVALID_JSON');

    let escolaId = perfil.escola_id;
    if (body.escola_id !== undefined && body.escola_id !== null && body.escola_id !== '') {
      const requested = String(body.escola_id);
      if (!UUID_RE.test(requested)) return erroRes('escola_id inválido.', 400);
      if (perfil.role !== 'super_admin' && requested !== perfil.escola_id) {
        return erroRes('Acesso negado a delta de outra escola.', 403, 'CROSS_TENANT_DENIED');
      }
      escolaId = requested;
    }

    const assuntoId = String(body.assunto_id ?? '').trim();
    if (!ASSUNTO_ID_RE.test(assuntoId)) {
      return erroRes('assunto_id inválido.', 400, 'INVALID_ASSUNTO_ID');
    }

    const action = String(body.action ?? 'salvar');

    if (action === 'restaurar') {
      const { error } = await admin
        .from('conteudo_deltas')
        .delete()
        .eq('escola_id', escolaId)
        .eq('assunto_id', assuntoId);

      if (error) {
        console.error('salvar-delta restaurar error:', error);
        return erroRes('Erro ao restaurar conteúdo original.', 500, 'DB_ERROR');
      }
      return jsonRes({ ok: true, restaurado: true, assunto_id: assuntoId });
    }

    if (action !== 'salvar') {
      return erroRes('Ação inválida (use salvar ou restaurar).', 400, 'UNKNOWN_ACTION');
    }

    const deltaErro = validarDelta(body.delta_json, escolaId, assuntoId);
    if (deltaErro) {
      return erroRes(deltaErro, 400, 'INVALID_DELTA');
    }

    const { data: atual } = await admin
      .from('conteudo_deltas')
      .select('id, versao')
      .eq('escola_id', escolaId)
      .eq('assunto_id', assuntoId)
      .maybeSingle();

    const novaVersao = atual ? atual.versao + 1 : 1;

    const { data: salvo, error: saveErr } = await admin
      .from('conteudo_deltas')
      .upsert(
        {
          escola_id: escolaId,
          assunto_id: assuntoId,
          versao: novaVersao,
          delta_json: body.delta_json,
          atualizado_por: perfil.user_id,
        },
        { onConflict: 'escola_id,assunto_id' },
      )
      .select('id, escola_id, assunto_id, versao, updated_at')
      .single();

    if (saveErr) {
      console.error('salvar-delta upsert error:', saveErr);
      return erroRes('Erro ao salvar personalização.', 500, 'DB_ERROR');
    }

    return jsonRes({ ok: true, delta: salvo });
  } catch (err) {
    console.error('salvar-delta unexpected error:', err);
    return erroRes('Erro interno ao salvar delta.', 500, 'INTERNAL_ERROR');
  }
});
