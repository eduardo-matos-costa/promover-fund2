import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {
  SLUG_RE,
  USUARIO_RE,
  createAdminClient,
  createPublicClient,
  emailSinteticoAluno,
  erroRes,
  handleOptions,
  jsonRes,
  lerJsonBody,
  normalizarSlug,
  normalizarUsuario,
} from '../_shared/common.ts';

async function buscarBranding(slugRaw: unknown): Promise<Response> {
  const slug = normalizarSlug(slugRaw);
  if (!SLUG_RE.test(slug)) {
    return erroRes('Código da escola inválido.', 400, 'INVALID_SLUG');
  }

  const admin = createAdminClient();
  const { data: escola, error } = await admin
    .from('escolas')
    .select('slug, nome, logo_url, cor_primaria, cor_destaque, cor_fundo, exibir_promover, whatsapp_contato, ativa')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('auth-aluno branding error:', error);
    return erroRes('Não foi possível consultar a escola agora.', 500, 'DB_ERROR');
  }

  if (!escola) {
    return erroRes('Escola não encontrada. Confira o código informado.', 404, 'SCHOOL_NOT_FOUND');
  }

  return jsonRes({ ok: true, escola });
}

Deno.serve(async (req: Request) => {
  const opt = handleOptions(req);
  if (opt) return opt;

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const slug = url.searchParams.get('escola') || url.searchParams.get('slug') || '';
      return await buscarBranding(slug);
    }

    if (req.method !== 'POST') {
      return erroRes('Método não permitido.', 405, 'METHOD_NOT_ALLOWED');
    }

    const body = await lerJsonBody(req);
    if (!body) {
      return erroRes('Corpo da requisição inválido.', 400, 'INVALID_JSON');
    }

    if (body.action === 'branding') {
      return await buscarBranding(body.escola_slug ?? body.escola);
    }

    const slug = normalizarSlug(body.escola_slug ?? body.escola);
    const usuario = normalizarUsuario(body.usuario ?? body.usuario_login);
    const senha = typeof body.senha === 'string' ? body.senha : '';

    if (!SLUG_RE.test(slug)) {
      return erroRes('Informe um código de escola válido.', 400, 'INVALID_SLUG');
    }
    if (!USUARIO_RE.test(usuario)) {
      return erroRes('Informe um usuário ou matrícula válido.', 400, 'INVALID_USERNAME');
    }
    if (senha.length < 4 || senha.length > 128) {
      return erroRes('Informe sua senha.', 400, 'INVALID_PASSWORD');
    }

    const admin = createAdminClient();
    const { data: escola, error: escolaErr } = await admin
      .from('escolas')
      .select('id, slug, nome, logo_url, cor_primaria, cor_destaque, cor_fundo, exibir_promover, whatsapp_contato, ativa')
      .eq('slug', slug)
      .maybeSingle();

    if (escolaErr) {
      console.error('auth-aluno escola lookup error:', escolaErr);
      return erroRes('Erro ao validar escola.', 500, 'DB_ERROR');
    }

    if (!escola) {
      return erroRes('Escola não encontrada. Confira o código informado.', 404, 'SCHOOL_NOT_FOUND');
    }

    if (!escola.ativa) {
      return erroRes('Esta escola está temporariamente pausada. Fale com a coordenação.', 403, 'SCHOOL_INACTIVE');
    }

    const email = emailSinteticoAluno(usuario, slug);
    const pubClient = createPublicClient();
    const { data: authData, error: authErr } = await pubClient.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (authErr || !authData?.session || !authData?.user) {
      return erroRes('Usuário ou senha incorretos.', 401, 'INVALID_CREDENTIALS');
    }

    const { data: perfil, error: perfilErr } = await admin
      .from('perfis')
      .select('user_id, escola_id, turma_id, role, nome, usuario_login, status_acesso, precisa_trocar_senha')
      .eq('user_id', authData.user.id)
      .maybeSingle();

    if (perfilErr || !perfil) {
      return erroRes('Perfil do aluno não encontrado. Fale com a escola.', 403, 'PROFILE_NOT_FOUND');
    }

    if (perfil.escola_id !== escola.id || perfil.role !== 'aluno') {
      return erroRes('Esta conta não pertence à área do aluno desta escola.', 403, 'ROLE_MISMATCH');
    }

    if (perfil.status_acesso !== 'ativo') {
      return erroRes('Seu acesso está pausado. Procure a coordenação da escola.', 403, 'ACCOUNT_INACTIVE');
    }

    let turma: { id: string; serie: number; nome: string; ano_letivo: number } | null = null;
    if (perfil.turma_id) {
      const { data: t } = await admin
        .from('turmas')
        .select('id, serie, nome, ano_letivo')
        .eq('id', perfil.turma_id)
        .eq('escola_id', escola.id)
        .maybeSingle();
      if (t) turma = t;
    }

    return jsonRes({
      ok: true,
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_in: authData.session.expires_in,
        expires_at: authData.session.expires_at,
        token_type: authData.session.token_type,
      },
      user: {
        user_id: perfil.user_id,
        nome: perfil.nome,
        usuario_login: perfil.usuario_login,
        role: perfil.role,
        escola_id: perfil.escola_id,
        turma_id: perfil.turma_id,
        precisa_trocar_senha: perfil.precisa_trocar_senha,
      },
      turma,
      escola: {
        slug: escola.slug,
        nome: escola.nome,
        logo_url: escola.logo_url,
        cor_primaria: escola.cor_primaria,
        cor_destaque: escola.cor_destaque,
        cor_fundo: escola.cor_fundo,
        exibir_promover: escola.exibir_promover,
        whatsapp_contato: escola.whatsapp_contato,
        ativa: escola.ativa,
      },
    });
  } catch (err) {
    console.error('auth-aluno unexpected error:', err);
    return erroRes('Erro interno no login.', 500, 'INTERNAL_ERROR');
  }
});
