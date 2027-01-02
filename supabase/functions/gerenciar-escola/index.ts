import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {
  AREAS_VALIDAS,
  EMAIL_RE,
  HEX_COLOR_RE,
  USUARIO_RE,
  UUID_RE,
  createAdminClient,
  emailSinteticoAluno,
  erroRes,
  gerarSenhaCurta,
  handleOptions,
  jsonRes,
  lerJsonBody,
  normalizarUsuario,
  requireCaller,
  sanitizarLogoUrl,
} from '../_shared/common.ts';

Deno.serve(async (req: Request) => {
  const opt = handleOptions(req);
  if (opt) return opt;

  if (req.method !== 'POST') {
    return erroRes('Método não permitido.', 405, 'METHOD_NOT_ALLOWED');
  }

  try {
    const admin = createAdminClient();
    const auth = await requireCaller(req, admin, ['coordenador', 'super_admin']);
    if ('response' in auth) return auth.response;
    const { perfil } = auth;

    const body = await lerJsonBody(req);
    if (!body) return erroRes('Corpo da requisição inválido.', 400, 'INVALID_JSON');

    let escolaId = perfil.escola_id;
    if (body.escola_id !== undefined && body.escola_id !== null && body.escola_id !== '') {
      const requested = String(body.escola_id);
      if (!UUID_RE.test(requested)) return erroRes('escola_id inválido.', 400);
      if (perfil.role !== 'super_admin' && requested !== perfil.escola_id) {
        return erroRes('Acesso negado a outra escola.', 403, 'CROSS_TENANT_DENIED');
      }
      escolaId = requested;
    }

    const { data: escola, error: escErr } = await admin
      .from('escolas')
      .select('id, slug, nome, ativa')
      .eq('id', escolaId)
      .maybeSingle();
    if (escErr || !escola) return erroRes('Escola não encontrada.', 404);

    const action = String(body.action ?? '');

    if (action === 'atualizar_branding') {
      // Coordenador nunca altera slug, ativa ou exibir_promover
      const patch: Record<string, unknown> = {};
      if (body.nome !== undefined) {
        const nome = String(body.nome).trim();
        if (nome.length < 2 || nome.length > 120) return erroRes('Nome da escola inválido.', 400);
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
      if (body.whatsapp_contato !== undefined) {
        patch.whatsapp_contato = String(body.whatsapp_contato).trim().slice(0, 30);
      }

      if (Object.keys(patch).length === 0) return erroRes('Nenhum campo informado.', 400);

      const { data, error } = await admin
        .from('escolas')
        .update(patch)
        .eq('id', escolaId)
        .select('id, slug, nome, logo_url, cor_primaria, cor_destaque, cor_fundo, exibir_promover, whatsapp_contato, ativa')
        .single();

      if (error) {
        console.error('atualizar_branding error:', error);
        return erroRes('Erro ao atualizar identidade visual.', 500, 'DB_ERROR');
      }
      return jsonRes({ ok: true, escola: data });
    }

    if (action === 'criar_turma') {
      const serie = Number(body.serie);
      const nome = String(body.nome ?? '').trim();
      const anoLetivo = body.ano_letivo !== undefined
        ? Number(body.ano_letivo)
        : new Date().getFullYear();

      if (!Number.isInteger(serie) || serie < 6 || serie > 9) {
        return erroRes('Série deve ser entre 6 e 9.', 400);
      }
      if (nome.length < 1 || nome.length > 40) return erroRes('Nome da turma inválido.', 400);
      if (!Number.isInteger(anoLetivo) || anoLetivo < 2025 || anoLetivo > 2100) {
        return erroRes('Ano letivo inválido.', 400);
      }

      const { data, error } = await admin
        .from('turmas')
        .insert({ escola_id: escolaId, serie, nome, ano_letivo: anoLetivo, ativa: true })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') return erroRes('Esta turma já existe neste ano letivo.', 409);
        console.error('criar_turma error:', error);
        return erroRes('Erro ao criar turma.', 500, 'DB_ERROR');
      }
      return jsonRes({ ok: true, turma: data }, 201);
    }

    if (action === 'editar_turma') {
      const turmaId = String(body.turma_id ?? '');
      if (!UUID_RE.test(turmaId)) return erroRes('turma_id inválido.', 400);

      const patch: Record<string, unknown> = {};
      if (body.serie !== undefined) {
        const serie = Number(body.serie);
        if (!Number.isInteger(serie) || serie < 6 || serie > 9) return erroRes('Série inválida.', 400);
        patch.serie = serie;
      }
      if (body.nome !== undefined) {
        const nome = String(body.nome).trim();
        if (nome.length < 1 || nome.length > 40) return erroRes('Nome inválido.', 400);
        patch.nome = nome;
      }
      if (body.ativa !== undefined) patch.ativa = Boolean(body.ativa);

      if (Object.keys(patch).length === 0) return erroRes('Nenhum campo para atualizar.', 400);

      const { data, error } = await admin
        .from('turmas')
        .update(patch)
        .eq('id', turmaId)
        .eq('escola_id', escolaId)
        .select('*')
        .maybeSingle();

      if (error) return erroRes('Erro ao atualizar turma.', 500, 'DB_ERROR');
      if (!data) return erroRes('Turma não encontrada nesta escola.', 404);
      return jsonRes({ ok: true, turma: data });
    }

    if (action === 'arquivar_turma') {
      const turmaId = String(body.turma_id ?? '');
      if (!UUID_RE.test(turmaId)) return erroRes('turma_id inválido.', 400);

      const { data, error } = await admin
        .from('turmas')
        .update({ ativa: false })
        .eq('id', turmaId)
        .eq('escola_id', escolaId)
        .select('*')
        .maybeSingle();

      if (error) return erroRes('Erro ao arquivar turma.', 500, 'DB_ERROR');
      if (!data) return erroRes('Turma não encontrada nesta escola.', 404);
      return jsonRes({ ok: true, turma: data });
    }

    if (action === 'cadastrar_professor') {
      const nome = String(body.nome ?? '').trim();
      const email = String(body.email ?? '').trim().toLowerCase();
      const senhaInicial = typeof body.senha === 'string' && body.senha.length >= 6
        ? body.senha
        : gerarSenhaCurta(8);

      if (nome.length < 2 || nome.length > 120) return erroRes('Nome inválido.', 400);
      if (!EMAIL_RE.test(email)) return erroRes('E-mail inválido.', 400);

      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password: senhaInicial,
        email_confirm: true,
        app_metadata: { role: 'professor', escola_id: escolaId },
      });

      if (createErr || !created?.user) {
        return erroRes('Já existe uma conta com este e-mail ou erro ao criar.', 409, 'AUTH_CREATE_FAILED');
      }

      const { error: perfilErr } = await admin.from('perfis').insert({
        user_id: created.user.id,
        escola_id: escolaId,
        role: 'professor',
        nome,
        email_contato: email,
        status_acesso: 'ativo',
        precisa_trocar_senha: true,
      });

      if (perfilErr) {
        await admin.auth.admin.deleteUser(created.user.id);
        return erroRes('Erro ao salvar perfil do professor.', 500, 'DB_ERROR');
      }

      let vinculoCriado: Record<string, unknown> | null = null;
      if (body.turma_id && body.area) {
        const turmaId = String(body.turma_id);
        const area = String(body.area).trim().toLowerCase();
        if (UUID_RE.test(turmaId) && AREAS_VALIDAS.has(area)) {
          const { data: turma } = await admin
            .from('turmas')
            .select('id')
            .eq('id', turmaId)
            .eq('escola_id', escolaId)
            .maybeSingle();
          if (turma) {
            const { data: v } = await admin
              .from('turma_professores')
              .insert({ turma_id: turmaId, professor_id: created.user.id, escola_id: escolaId, area })
              .select('*')
              .maybeSingle();
            vinculoCriado = v ?? null;
          }
        }
      }

      return jsonRes({
        ok: true,
        professor: {
          user_id: created.user.id,
          nome,
          email,
          senha_inicial: senhaInicial,
          vinculo: vinculoCriado,
        },
      }, 201);
    }

    if (action === 'vincular_professor_turma' || action === 'desvincular_professor_turma') {
      const turmaId = String(body.turma_id ?? '');
      const professorId = String(body.professor_id ?? '');
      const area = String(body.area ?? '').trim().toLowerCase();

      if (!UUID_RE.test(turmaId) || !UUID_RE.test(professorId)) {
        return erroRes('turma_id e professor_id inválidos.', 400);
      }
      if (!AREAS_VALIDAS.has(area)) return erroRes('Área inválida.', 400);

      const [{ data: turma }, { data: prof }] = await Promise.all([
        admin.from('turmas').select('id').eq('id', turmaId).eq('escola_id', escolaId).maybeSingle(),
        admin
          .from('perfis')
          .select('user_id, role')
          .eq('user_id', professorId)
          .eq('escola_id', escolaId)
          .in('role', ['professor', 'coordenador'])
          .maybeSingle(),
      ]);

      if (!turma) return erroRes('Turma não pertence a esta escola.', 404);
      if (!prof) return erroRes('Professor não encontrado nesta escola.', 404);

      if (action === 'vincular_professor_turma') {
        const { error } = await admin
          .from('turma_professores')
          .upsert(
            { turma_id: turmaId, professor_id: professorId, escola_id: escolaId, area },
            { onConflict: 'turma_id,professor_id,area' },
          );
        if (error) return erroRes('Erro ao vincular professor à turma.', 500, 'DB_ERROR');
        return jsonRes({ ok: true, vinculado: true });
      }

      const { error } = await admin
        .from('turma_professores')
        .delete()
        .eq('turma_id', turmaId)
        .eq('professor_id', professorId)
        .eq('escola_id', escolaId)
        .eq('area', area);
      if (error) return erroRes('Erro ao desvincular professor.', 500, 'DB_ERROR');
      return jsonRes({ ok: true, desvinculado: true });
    }

    if (action === 'cadastrar_alunos_lote') {
      const turmaId = String(body.turma_id ?? '');
      const alunos = Array.isArray(body.alunos) ? body.alunos : null;

      if (!UUID_RE.test(turmaId)) return erroRes('turma_id inválido.', 400);
      if (!alunos || alunos.length === 0) return erroRes('Envie ao menos 1 aluno.', 400);
      if (alunos.length > 60) return erroRes('Limite máximo de 60 alunos por lote.', 400);

      const { data: turma } = await admin
        .from('turmas')
        .select('id, serie, nome')
        .eq('id', turmaId)
        .eq('escola_id', escolaId)
        .maybeSingle();
      if (!turma) return erroRes('Turma não encontrada nesta escola.', 404);

      const { data: existentes } = await admin
        .from('perfis')
        .select('usuario_login')
        .eq('escola_id', escolaId)
        .not('usuario_login', 'is', null);

      const usados = new Set<string>(
        (existentes ?? []).map((e) => String(e.usuario_login).toLowerCase()),
      );

      const criados: Array<{ user_id: string; nome: string; usuario_login: string; senha_inicial: string }> = [];
      const erros: Array<{ indice: number; nome: string; erro: string }> = [];

      for (let i = 0; i < alunos.length; i++) {
        const item = alunos[i] as Record<string, unknown>;
        const nome = String(item?.nome ?? '').trim();
        if (nome.length < 2 || nome.length > 120) {
          erros.push({ indice: i, nome, erro: 'Nome deve ter entre 2 e 120 caracteres.' });
          continue;
        }

        let baseUser = normalizarUsuario(item?.usuario_login ?? item?.usuario ?? '');
        if (!baseUser) {
          const partes = normalizarUsuario(nome).split('.').filter(Boolean);
          baseUser = partes.length >= 2 ? `${partes[0]}.${partes[partes.length - 1]}` : (partes[0] || 'aluno');
          baseUser = baseUser.slice(0, 32);
        }
        if (baseUser.length < 2) baseUser = `aluno${i + 1}`;

        let usuarioFinal = baseUser.slice(0, 40);
        let sufixo = 2;
        while (usados.has(usuarioFinal) || !USUARIO_RE.test(usuarioFinal)) {
          const suf = String(sufixo++);
          usuarioFinal = `${baseUser.slice(0, 40 - suf.length)}${suf}`;
        }

        const senhaInicial = typeof item?.senha === 'string' && item.senha.length >= 6
          ? item.senha
          : gerarSenhaCurta(6);
        const emailSintetico = emailSinteticoAluno(usuarioFinal, escola.slug);

        const { data: created, error: createErr } = await admin.auth.admin.createUser({
          email: emailSintetico,
          password: senhaInicial,
          email_confirm: true,
          app_metadata: { role: 'aluno', escola_id: escolaId },
        });

        if (createErr || !created?.user) {
          erros.push({ indice: i, nome, erro: 'Não foi possível criar login único.' });
          continue;
        }

        const { error: pErr } = await admin.from('perfis').insert({
          user_id: created.user.id,
          escola_id: escolaId,
          turma_id: turmaId,
          role: 'aluno',
          nome,
          usuario_login: usuarioFinal,
          email_contato: '', // LGPD: nunca armazenar e-mail pessoal de menor
          status_acesso: 'ativo',
          precisa_trocar_senha: true,
        });

        if (pErr) {
          await admin.auth.admin.deleteUser(created.user.id);
          erros.push({ indice: i, nome, erro: 'Falha ao salvar perfil.' });
          continue;
        }

        usados.add(usuarioFinal);
        criados.push({
          user_id: created.user.id,
          nome,
          usuario_login: usuarioFinal,
          senha_inicial: senhaInicial,
        });
      }

      return jsonRes({ ok: true, turma, criados, erros });
    }

    if (action === 'atualizar_status_usuario') {
      const userId = String(body.user_id ?? '');
      const statusAcesso = String(body.status_acesso ?? '');

      if (!UUID_RE.test(userId)) return erroRes('user_id inválido.', 400);
      if (!['ativo', 'pausado', 'arquivado'].includes(statusAcesso)) {
        return erroRes('status_acesso deve ser ativo, pausado ou arquivado.', 400);
      }

      const { data: alvo } = await admin
        .from('perfis')
        .select('user_id, role, escola_id')
        .eq('user_id', userId)
        .eq('escola_id', escolaId)
        .maybeSingle();

      if (!alvo) return erroRes('Usuário não encontrado nesta escola.', 404);
      if (alvo.role === 'super_admin') {
        return erroRes('Não é permitido alterar o status de um super_admin.', 403);
      }

      const { data, error } = await admin
        .from('perfis')
        .update({ status_acesso: statusAcesso })
        .eq('user_id', userId)
        .eq('escola_id', escolaId)
        .select('user_id, nome, role, status_acesso')
        .single();

      if (error) return erroRes('Erro ao atualizar status.', 500, 'DB_ERROR');
      return jsonRes({ ok: true, usuario: data });
    }

    return erroRes('Ação desconhecida.', 400, 'UNKNOWN_ACTION');
  } catch (err) {
    console.error('gerenciar-escola unexpected error:', err);
    return erroRes('Erro interno na gestão da escola.', 500, 'INTERNAL_ERROR');
  }
});
