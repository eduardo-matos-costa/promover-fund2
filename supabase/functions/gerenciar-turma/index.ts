import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {
  UUID_RE,
  calcularFaixa,
  createAdminClient,
  erroRes,
  gerarSenhaCurta,
  handleOptions,
  jsonRes,
  lerJsonBody,
  requireCaller,
  selectAllPaginado,
} from '../_shared/common.ts';

async function verificarAcessoTurma(
  admin: ReturnType<typeof createAdminClient>,
  perfil: { user_id: string; role: string; escola_id: string },
  turmaId: string,
): Promise<{ ok: true; escola_id: string; turma: { id: string; serie: number; nome: string; ano_letivo: number } } | { response: Response }> {
  const { data: turma } = await admin
    .from('turmas')
    .select('id, escola_id, serie, nome, ano_letivo')
    .eq('id', turmaId)
    .maybeSingle();

  if (!turma) return { response: erroRes('Turma não encontrada.', 404, 'TURMA_NOT_FOUND') };

  if (perfil.role === 'super_admin') {
    return { ok: true, escola_id: turma.escola_id, turma };
  }

  if (turma.escola_id !== perfil.escola_id) {
    return { response: erroRes('Acesso negado a turma de outra escola.', 403, 'CROSS_TENANT_DENIED') };
  }

  if (perfil.role === 'coordenador') {
    return { ok: true, escola_id: turma.escola_id, turma };
  }

  const { data: vinculo } = await admin
    .from('turma_professores')
    .select('turma_id')
    .eq('turma_id', turmaId)
    .eq('professor_id', perfil.user_id)
    .limit(1)
    .maybeSingle();

  if (!vinculo) {
    return { response: erroRes('Você não está vinculado a esta turma.', 403, 'NOT_TURMA_TEACHER') };
  }

  return { ok: true, escola_id: turma.escola_id, turma };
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

    const action = String(body.action ?? '');

    if (action === 'resetar_senha_aluno') {
      const alunoId = String(body.aluno_id ?? body.user_id ?? '');
      if (!UUID_RE.test(alunoId)) return erroRes('aluno_id inválido.', 400);

      const { data: aluno } = await admin
        .from('perfis')
        .select('user_id, escola_id, turma_id, role, nome, usuario_login')
        .eq('user_id', alunoId)
        .maybeSingle();

      if (!aluno || aluno.role !== 'aluno') {
        return erroRes('Aluno não encontrado.', 404);
      }

      if (perfil.role !== 'super_admin' && aluno.escola_id !== perfil.escola_id) {
        return erroRes('Acesso negado a aluno de outra escola.', 403, 'CROSS_TENANT_DENIED');
      }

      if (perfil.role === 'professor') {
        if (!aluno.turma_id) {
          return erroRes('Aluno sem turma vinculada.', 403);
        }
        const check = await verificarAcessoTurma(admin, perfil, aluno.turma_id);
        if ('response' in check) return check.response;
      }

      const senhaTemporaria = gerarSenhaCurta(6);
      const { error: updAuthErr } = await admin.auth.admin.updateUserById(alunoId, {
        password: senhaTemporaria,
      });
      if (updAuthErr) {
        console.error('resetar_senha_aluno auth error:', updAuthErr);
        return erroRes('Erro ao atualizar senha do aluno.', 500, 'AUTH_ERROR');
      }

      await admin
        .from('perfis')
        .update({ precisa_trocar_senha: true })
        .eq('user_id', alunoId);

      return jsonRes({
        ok: true,
        aluno_id: aluno.user_id,
        nome: aluno.nome,
        usuario_login: aluno.usuario_login,
        senha_temporaria: senhaTemporaria,
      });
    }

    if (action === 'relatorio_turma') {
      const turmaId = String(body.turma_id ?? '');
      if (!UUID_RE.test(turmaId)) return erroRes('turma_id inválido.', 400);

      const check = await verificarAcessoTurma(admin, perfil, turmaId);
      if ('response' in check) return check.response;

      const bimRaw = body.bimestre !== undefined && body.bimestre !== null && body.bimestre !== ''
        ? Number(body.bimestre)
        : null;
      const bimestre = bimRaw !== null && Number.isInteger(bimRaw) && bimRaw >= 1 && bimRaw <= 4
        ? bimRaw
        : null;

      const [alunosRes, diagsRes, tarefasRes] = await Promise.all([
        selectAllPaginado<{ user_id: string; nome: string; usuario_login: string | null; status_acesso: string }>((from, to) =>
          admin
            .from('perfis')
            .select('user_id, nome, usuario_login, status_acesso')
            .eq('escola_id', check.escola_id)
            .eq('turma_id', turmaId)
            .eq('role', 'aluno')
            .neq('status_acesso', 'arquivado')
            .order('nome', { ascending: true })
            .range(from, to)
        ),
        selectAllPaginado<{
          user_id: string;
          assunto_id: string;
          tentativa: number;
          acertos: number;
          total: number;
          faixa: number;
          por_nivel: Record<string, unknown>;
          por_habilidade: Record<string, unknown>;
          motivos_erro: Record<string, unknown>;
          concluido_em: string;
        }>((from, to) => {
          let q = admin
            .from('diagnosticos_assuntos')
            .select('user_id, assunto_id, tentativa, acertos, total, faixa, por_nivel, por_habilidade, motivos_erro, concluido_em')
            .eq('escola_id', check.escola_id)
            .eq('turma_id', turmaId);
          if (bimestre !== null) {
            q = q.like('assunto_id', `%-b${bimestre}-%`);
          }
          return q.order('concluido_em', { ascending: false }).range(from, to);
        }),
        (() => {
          let qt = admin
            .from('tarefas_turma')
            .select('id, assunto_id, bimestre, titulo_extra, prazo, visivel')
            .eq('escola_id', check.escola_id)
            .eq('turma_id', turmaId);
          if (bimestre !== null) qt = qt.eq('bimestre', bimestre);
          return qt.order('bimestre', { ascending: true });
        })(),
      ]);

      if (alunosRes.error || diagsRes.error || tarefasRes.error) {
        console.error('relatorio_turma error:', alunosRes.error || diagsRes.error || tarefasRes.error);
        return erroRes('Erro ao gerar relatório da turma.', 500, 'DB_ERROR');
      }

      const alunos = alunosRes.data;
      const diags = diagsRes.data;
      const tarefas = tarefasRes.data;

      // Mantém tentativa mais recente por (user_id, assunto_id)
      const ultimoDiag = new Map<string, typeof diags extends (infer T)[] | null ? T : never>();
      for (const d of (diags ?? [])) {
        const chave = `${d.user_id}::${d.assunto_id}`;
        if (!ultimoDiag.has(chave)) ultimoDiag.set(chave, d);
      }

      const faixas: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
      const habMap = new Map<string, { acertos: number; total: number; registros: number }>();
      const porAluno = new Map<string, Array<{ assunto_id: string; acertos: number; total: number; percentual: number; faixa: number; concluido_em: string }>>();

      for (const d of ultimoDiag.values()) {
        if (d.faixa >= 1 && d.faixa <= 4) {
          faixas[d.faixa as 1 | 2 | 3 | 4]++;
        }

        const pct = d.total > 0 ? Math.round((d.acertos / d.total) * 100) : 0;
        const arr = porAluno.get(d.user_id) ?? [];
        arr.push({
          assunto_id: d.assunto_id,
          acertos: d.acertos,
          total: d.total,
          percentual: pct,
          faixa: d.faixa,
          concluido_em: d.concluido_em,
        });
        porAluno.set(d.user_id, arr);

        const porHab = d.por_habilidade && typeof d.por_habilidade === 'object'
          ? (d.por_habilidade as Record<string, { acertos?: number; total?: number }>)
          : {};
        for (const [cod, stats] of Object.entries(porHab)) {
          const ac = Number(stats?.acertos ?? 0);
          const tot = Number(stats?.total ?? 0);
          if (!Number.isFinite(ac) || !Number.isFinite(tot) || tot <= 0) continue;
          const prev = habMap.get(cod) ?? { acertos: 0, total: 0, registros: 0 };
          prev.acertos += ac;
          prev.total += tot;
          prev.registros += 1;
          habMap.set(cod, prev);
        }
      }

      const mapaCalor = [...habMap.entries()]
        .map(([codigo, s]) => {
          const percentual = s.total > 0 ? Math.round((s.acertos / s.total) * 100) : 0;
          return {
            codigo,
            acertos: s.acertos,
            total: s.total,
            registros: s.registros,
            percentual,
            faixa: calcularFaixa(s.acertos, s.total),
          };
        })
        .sort((a, b) => a.percentual - b.percentual);

      const alunosResumo = (alunos ?? []).map((al) => {
        const resultados = porAluno.get(al.user_id) ?? [];
        const somaAcertos = resultados.reduce((acc, r) => acc + r.acertos, 0);
        const somaTotal = resultados.reduce((acc, r) => acc + r.total, 0);
        const media = somaTotal > 0 ? Math.round((somaAcertos / somaTotal) * 100) : null;
        const assuntosAlerta = resultados.filter((r) => r.faixa === 1 || r.percentual < 33).length;
        return {
          user_id: al.user_id,
          nome: al.nome,
          usuario_login: al.usuario_login,
          status_acesso: al.status_acesso,
          assuntos_concluidos: resultados.length,
          media_percentual: media,
          assuntos_alerta: assuntosAlerta,
          em_alerta: assuntosAlerta > 0 || (media !== null && media < 33),
          resultados,
        };
      });

      const alertas = alunosResumo.filter((a) => a.em_alerta);

      return jsonRes({
        ok: true,
        turma: check.turma,
        resumo: {
          total_alunos: alunosResumo.length,
          total_diagnosticos: ultimoDiag.size,
          faixas,
          total_alertas: alertas.length,
        },
        mapa_calor_bncc: mapaCalor,
        alertas,
        alunos: alunosResumo,
        tarefas: tarefas ?? [],
      });
    }

    return erroRes('Ação desconhecida.', 400, 'UNKNOWN_ACTION');
  } catch (err) {
    console.error('gerenciar-turma unexpected error:', err);
    return erroRes('Erro interno na gestão da turma.', 500, 'INTERNAL_ERROR');
  }
});
