import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {
  EMAIL_RE,
  HEX_COLOR_RE,
  SLUG_RE,
  UUID_RE,
  createAdminClient,
  erroRes,
  gerarSenhaCurta,
  handleOptions,
  jsonRes,
  lerJsonBody,
  normalizarSlug,
  requireCaller,
  sanitizarLogoUrl,
  selectAllPaginado,
} from '../_shared/common.ts';

Deno.serve(async (req: Request) => {
  const opt = handleOptions(req);
  if (opt) return opt;

  if (req.method !== 'POST') {
    return erroRes('Método não permitido.', 405, 'METHOD_NOT_ALLOWED');
  }

  try {
    const admin = createAdminClient();
    const auth = await requireCaller(req, admin, ['super_admin']);
    if ('response' in auth) return auth.response;

    const body = await lerJsonBody(req);
    if (!body) return erroRes('Corpo da requisição inválido.', 400, 'INVALID_JSON');

    const action = String(body.action ?? '');

    if (action === 'listar_escolas') {
      const [{ data: escolas, error: eErr }, turmasRes, perfisRes] = await Promise.all([
        admin
          .from('escolas')
          .select('id, slug, nome, logo_url, cor_primaria, cor_destaque, cor_fundo, exibir_promover, whatsapp_contato, ativa, created_at, updated_at')
          .order('created_at', { ascending: true }),
        selectAllPaginado<{ escola_id: string; ativa: boolean }>((from, to) =>
          admin.from('turmas').select('escola_id, ativa').range(from, to)
        ),
        selectAllPaginado<{ escola_id: string; role: string; status_acesso: string }>((from, to) =>
          admin.from('perfis').select('escola_id, role, status_acesso').range(from, to)
        ),
      ]);

      if (eErr || turmasRes.error || perfisRes.error) {
        console.error('listar_escolas error:', eErr || turmasRes.error || perfisRes.error);
        return erroRes('Erro ao listar escolas.', 500, 'DB_ERROR');
      }

      const turmas = turmasRes.data;
      const perfis = perfisRes.data;

      const lista = (escolas ?? []).map((esc) => {
        const ts = turmas.filter((t) => t.escola_id === esc.id && t.ativa);
        const ps = perfis.filter((p) => p.escola_id === esc.id && p.status_acesso !== 'arquivado');
        return {
          ...esc,
          totais: {
            turmas: ts.length,
            alunos: ps.filter((p) => p.role === 'aluno').length,
            professores: ps.filter((p) => p.role === 'professor').length,
            coordenadores: ps.filter((p) => p.role === 'coordenador').length,
          },
        };
      });

      return jsonRes({ ok: true, escolas: lista });
    }

    if (action === 'criar_escola') {
      const slug = normalizarSlug(body.slug);
      const nome = String(body.nome ?? '').trim();
      const corPrimaria = String(body.cor_primaria ?? '#1D2A44').trim();
      const corDestaque = String(body.cor_destaque ?? '#FFD23F').trim();
      const corFundo = String(body.cor_fundo ?? '#FBF7EF').trim();
      const logoUrl = sanitizarLogoUrl(body.logo_url ?? '');
      const whatsapp = String(body.whatsapp_contato ?? '').trim().slice(0, 30);
      const exibirPromover = body.exibir_promover !== false;

      if (!SLUG_RE.test(slug)) return erroRes('Slug inválido (use letras minúsculas, números e hífen).', 400);
      if (nome.length < 2 || nome.length > 120) return erroRes('Nome da escola deve ter entre 2 e 120 caracteres.', 400);
      if (!HEX_COLOR_RE.test(corPrimaria) || !HEX_COLOR_RE.test(corDestaque) || !HEX_COLOR_RE.test(corFundo)) {
        return erroRes('Cores devem estar no formato hexadecimal #RRGGBB.', 400);
      }
      if (logoUrl === null) return erroRes('URL da logo inválida.', 400);

      const { data, error } = await admin
        .from('escolas')
        .insert({
          slug,
          nome,
          logo_url: logoUrl,
          cor_primaria: corPrimaria,
          cor_destaque: corDestaque,
          cor_fundo: corFundo,
          exibir_promover: exibirPromover,
          whatsapp_contato: whatsapp,
          ativa: true,
        })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') return erroRes('Já existe uma escola com esse código (slug).', 409);
        console.error('criar_escola error:', error);
        return erroRes('Erro ao criar escola.', 500, 'DB_ERROR');
      }

      return jsonRes({ ok: true, escola: data }, 201);
    }

    if (action === 'editar_escola') {
      const escolaId = String(body.escola_id ?? '');
      if (!UUID_RE.test(escolaId)) return erroRes('escola_id inválido.', 400);

      const patch: Record<string, unknown> = {};
      if (body.nome !== undefined) {
        const nome = String(body.nome).trim();
        if (nome.length < 2 || nome.length > 120) return erroRes('Nome inválido.', 400);
        patch.nome = nome;
      }
      if (body.logo_url !== undefined) {
        const logoUrl = sanitizarLogoUrl(body.logo_url);
        if (logoUrl === null) return erroRes('URL da logo inválida.', 400);
        patch.logo_url = logoUrl;
      }
      for (const campo of ['cor_primaria', 'cor_destaque', 'cor_fundo'] as const) {
        if (body[campo] !== undefined) {
          const cor = String(body[campo]).trim();
          if (!HEX_COLOR_RE.test(cor)) return erroRes(`${campo} inválida.`, 400);
          patch[campo] = cor;
        }
      }
      if (body.exibir_promover !== undefined) patch.exibir_promover = Boolean(body.exibir_promover);
      if (body.ativa !== undefined) patch.ativa = Boolean(body.ativa);
      if (body.whatsapp_contato !== undefined) patch.whatsapp_contato = String(body.whatsapp_contato).trim().slice(0, 30);

      if (Object.keys(patch).length === 0) return erroRes('Nenhum campo informado para atualizar.', 400);

      const { data, error } = await admin
        .from('escolas')
        .update(patch)
        .eq('id', escolaId)
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('editar_escola error:', error);
        return erroRes('Erro ao atualizar escola.', 500, 'DB_ERROR');
      }
      if (!data) return erroRes('Escola não encontrada.', 404);

      return jsonRes({ ok: true, escola: data });
    }

    if (action === 'criar_coordenador') {
      const escolaId = String(body.escola_id ?? '');
      const nome = String(body.nome ?? '').trim();
      const email = String(body.email ?? '').trim().toLowerCase();
      const senhaInicial = typeof body.senha === 'string' && body.senha.length >= 6
        ? body.senha
        : gerarSenhaCurta(10);

      if (!UUID_RE.test(escolaId)) return erroRes('escola_id inválido.', 400);
      if (nome.length < 2 || nome.length > 120) return erroRes('Nome inválido.', 400);
      if (!EMAIL_RE.test(email)) return erroRes('E-mail inválido.', 400);

      const { data: escola } = await admin
        .from('escolas')
        .select('id, nome')
        .eq('id', escolaId)
        .maybeSingle();
      if (!escola) return erroRes('Escola não encontrada.', 404);

      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password: senhaInicial,
        email_confirm: true,
        app_metadata: { role: 'coordenador', escola_id: escolaId },
      });

      if (createErr || !created?.user) {
        const msg = createErr?.message?.toLowerCase().includes('already')
          ? 'Já existe uma conta com este e-mail.'
          : 'Erro ao criar usuário de coordenação.';
        return erroRes(msg, 409, 'AUTH_CREATE_FAILED');
      }

      const { error: perfilErr } = await admin.from('perfis').insert({
        user_id: created.user.id,
        escola_id: escolaId,
        role: 'coordenador',
        nome,
        email_contato: email,
        status_acesso: 'ativo',
        precisa_trocar_senha: true,
      });

      if (perfilErr) {
        await admin.auth.admin.deleteUser(created.user.id);
        console.error('criar_coordenador perfil error:', perfilErr);
        return erroRes('Erro ao gravar perfil do coordenador.', 500, 'DB_ERROR');
      }

      return jsonRes({
        ok: true,
        coordenador: {
          user_id: created.user.id,
          escola_id: escolaId,
          nome,
          email,
          senha_inicial: senhaInicial,
        },
      }, 201);
    }

    if (action === 'backup_global') {
      const tabelas = [
        'escolas',
        'turmas',
        'perfis',
        'turma_professores',
        'conteudo_deltas',
        'tarefas_turma',
        'progresso_alunos',
        'diagnosticos_assuntos',
      ] as const;

      const dados: Record<string, unknown[]> = {};
      const totaisPorTabela: Record<string, number> = {};
      let truncado = false;
      for (const tabela of tabelas) {
        const res = await selectAllPaginado((from, to) =>
          admin.from(tabela).select('*').range(from, to)
        );
        if (res.error) {
          console.error(`backup_global error (${tabela}):`, res.error);
          return erroRes(`Erro ao exportar tabela ${tabela}.`, 500, 'BACKUP_ERROR');
        }
        dados[tabela] = res.data;
        totaisPorTabela[tabela] = res.data.length;
        if (res.truncado) truncado = true;
      }

      return jsonRes({
        ok: true,
        versao_schema: 1,
        gerado_em: new Date().toISOString(),
        truncado,
        totais_por_tabela: totaisPorTabela,
        tabelas: dados,
      });
    }

    return erroRes('Ação desconhecida.', 400, 'UNKNOWN_ACTION');
  } catch (err) {
    console.error('admin-promover unexpected error:', err);
    return erroRes('Erro interno no painel administrativo.', 500, 'INTERNAL_ERROR');
  }
});
