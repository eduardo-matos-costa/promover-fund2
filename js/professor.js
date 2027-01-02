/* Painel do Professor (professor.html) — Pranchas 07, 11 e 14
   Alertas + Mapa de Calor BNCC (cards mobile / tabela desktop) + CRUD Tarefas + Alunos / Reset senha.
   Nota: códigos BNCC são permitidos neste painel docente, mas NUNCA no resumo WhatsApp para pais.
   Versão: 0.5.3 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;
  const QR = window.PromoverQR;
  const Editor = window.PromoverEditorDelta;
  const esc = API.escapeHtml;

  const state = {
    sessao: API.getSessao('staff'),
    escola: null,
    turmas: [],
    turmaId: '',
    areaFiltro: 'todas',
    bimestreFiltro: 1,
    aba: 'alertas',
    editarAssuntoId: '',
    mapa: null,
    relatorio: null,
    buscaAluno: '',
    carregando: false,
    erro: ''
  };

  function temPermissao() {
    const r = state.sessao && state.sessao.perfil && state.sessao.perfil.role;
    return r === 'professor' || r === 'coordenador' || r === 'super_admin';
  }

  function parseRota() {
    const parts = (window.location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    const h = parts[0] || '';
    if (h === 'editar') return { aba: 'editar', assuntoId: parts[1] || '' };
    if (['alertas', 'calor', 'tarefas', 'alunos'].includes(h)) return { aba: h, assuntoId: '' };
    return { aba: 'alertas', assuntoId: '' };
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function openModal(html) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" id="modal-bg"><div class="modal-card" role="dialog" aria-modal="true">${html}</div></div>`;
    document.getElementById('modal-bg').addEventListener('click', (ev) => {
      if (ev.target.id === 'modal-bg') closeModal();
    });
    root.querySelectorAll('[data-acao="fechar-modal"]').forEach((b) => b.addEventListener('click', closeModal));
  }

  function turmaAtual() {
    return state.turmas.find((t) => t.id === state.turmaId) || null;
  }

  function serieTurmaAtual() {
    const t = turmaAtual();
    return t ? 'ef0' + t.serie : 'ef07';
  }

  function buscarAssunto(id) {
    if (!state.mapa || !Array.isArray(state.mapa.assuntos)) return null;
    return state.mapa.assuntos.find((a) => a.id === id) || null;
  }

  function descreverHabilidade(codigo) {
    if (!state.mapa || !Array.isArray(state.mapa.assuntos)) return '';
    const assunto = state.mapa.assuntos.find((a) => Array.isArray(a.habilidades_bncc) && a.habilidades_bncc.includes(codigo));
    return assunto ? assunto.titulo : '';
  }

  // Resumo WhatsApp para pais: acolhedor, SEM códigos BNCC técnicos
  function gerarResumoPais(aluno) {
    const t = turmaAtual();
    const escNome = (state.escola && state.escola.nome) || 'Escola';
    const mediaTxt = aluno.media_percentual !== null ? `${aluno.media_percentual}%` : 'em início';
    const faixa = aluno.media_percentual !== null ? Theme.faixaPorPercentual(aluno.media_percentual) : null;
    const pontos = (aluno.resultados || []).map((r) => {
      const a = buscarAssunto(r.assunto_id);
      return `- ${a ? a.titulo : 'Atividade'}: ${r.acertos}/${r.total} (${r.percentual}%)`;
    }).slice(0, 5).join('\n');

    return [
      `Olá! Segue um resumo pedagógico de ${aluno.nome} (${t ? t.nome : ''}) na plataforma ${escNome}:`,
      `Atividades concluídas: ${aluno.assuntos_concluidos} · Média atual: ${mediaTxt}${faixa ? ` (${faixa.rotulo})` : ''}.`,
      pontos ? `\nÚltimos assuntos:\n${pontos}` : '',
      aluno.em_alerta
        ? '\nSugestão: reservar 15 minutinhos em casa para revisar a teoria e refazer as questões com mais calma. Qualquer dúvida, estamos à disposição!'
        : '\nParabéns pelo acompanhamento e dedicação!'
    ].filter(Boolean).join('\n');
  }

  async function inicializar() {
    if (!temPermissao()) return;
    state.carregando = true;
    state.erro = '';
    render();
    try {
      const perfil = state.sessao.perfil;
      state.escola = Theme.aplicarTemaEscola(state.sessao.escola);
      const mapa = await API.carregarMapaBNCC();
      state.mapa = mapa;

      let turmas = [];
      if (perfil.role === 'professor') {
        const vincs = await API.rest(
          `turma_professores?professor_id=eq.${encodeURIComponent(perfil.user_id)}&select=turma_id,area`,
          {},
          'staff'
        );
        const ids = [...new Set((Array.isArray(vincs) ? vincs : []).map((v) => v.turma_id))];
        if (ids.length) {
          const lista = await API.rest(
            `turmas?id=in.(${ids.map(encodeURIComponent).join(',')})&ativa=eq.true&select=id,escola_id,serie,nome,ano_letivo,ativa&order=serie.asc,nome.asc`,
            {},
            'staff'
          );
          turmas = Array.isArray(lista) ? lista : [];
        }
      } else {
        const lista = await API.rest(
          `turmas?escola_id=eq.${encodeURIComponent(perfil.escola_id)}&ativa=eq.true&select=id,escola_id,serie,nome,ano_letivo,ativa&order=serie.asc,nome.asc`,
          {},
          'staff'
        );
        turmas = Array.isArray(lista) ? lista : [];
      }

      state.turmas = turmas;
      state.turmaId = turmas[0] ? turmas[0].id : '';
      if (state.turmaId) await carregarRelatorioTurma();
    } catch (err) {
      state.erro = (err && err.message) || 'Erro ao carregar turmas.';
    } finally {
      state.carregando = false;
      render();
    }
  }

  async function carregarRelatorioTurma() {
    if (!state.turmaId) { state.relatorio = null; return; }
    state.carregando = true;
    state.erro = '';
    render();
    try {
      const res = await API.callFunction('gerenciar-turma', {
        action: 'relatorio_turma',
        turma_id: state.turmaId,
        bimestre: state.bimestreFiltro
      }, 'staff');
      state.relatorio = res;
    } catch (err) {
      state.erro = (err && err.message) || 'Erro ao carregar relatório da turma.';
    } finally {
      state.carregando = false;
      render();
    }
  }

  function renderLogin() {
    const escLogin = Theme.getCachedBranding(Theme.lerSlugUrl()) || Theme.DEFAULT_ESCOLA;
    const aviso = state.sessao && state.sessao.perfil && !temPermissao()
      ? `<div class="card-aviso"><strong>Esta conta é de aluno.</strong> Acesse <a href="index.html"><strong>Área do Aluno</strong></a>. <button type="button" class="btn btn-ghost btn-sm" data-acao="sair">Sair</button></div>`
      : '';
    return `
      <div class="login-shell">
        <header class="topbar-prof">
          <div class="row" style="min-width:0;">
            ${Theme.renderLogoHtml(escLogin, 'prof')}
            <div style="min-width:0;">
              <div class="brand-title">${esc(escLogin.nome)} · Painel Docente</div>
              <div class="brand-sub">professor.html</div>
            </div>
          </div>
          <a href="index.html" class="btn btn-topbar">Área do Aluno</a>
        </header>
        <main class="login-main">
          <div class="login-hero">
            ${Theme.renderLogoHtml(escLogin, 'prof', 'lg')}
            <h1>Painel do <span class="marca-texto">Professor</span></h1>
            <p class="small muted mb-0">Alertas, Mapa de Calor BNCC, tarefas e senhas da turma.</p>
          </div>
          ${aviso}
          <section class="card">
            <form id="form-login-prof" class="stack" novalidate>
              <div class="field">
                <label class="label" for="pf-login-email">E-mail institucional</label>
                <input id="pf-login-email" type="email" class="input" autocomplete="email" required placeholder="professor@escola.com.br">
              </div>
              <div class="field">
                <label class="label" for="pf-login-senha">Senha</label>
                <input id="pf-login-senha" type="password" class="input" autocomplete="current-password" required placeholder="Digite sua senha">
              </div>
              <div id="pf-login-erro" class="erro-card hidden" role="alert"></div>
              <button type="submit" id="btn-pf-login" class="btn btn-primario btn-block">Entrar no Painel Docente →</button>
            </form>
          </section>
          <div class="text-center small muted">
            <a href="escola.html">Coordenação</a> · <a href="admin.html">Super Admin</a>
          </div>
        </main>
      </div>
    `;
  }

  function renderSemTurmas() {
    const isCoord = state.sessao.perfil.role === 'coordenador' || state.sessao.perfil.role === 'super_admin';
    return `
      <div class="card-dashed text-center stack-sm">
        <h2 class="h2">Nenhuma turma vinculada ainda</h2>
        <p class="small muted mb-0">${isCoord ? 'Crie sua primeira turma na Coordenação para acompanhar alunos e tarefas.' : 'Peça à coordenação da sua escola para vincular você a uma turma.'}</p>
        ${isCoord ? '<div><a href="escola.html#/turmas" class="btn btn-primario btn-sm">Ir para Turmas</a></div>' : ''}
      </div>
    `;
  }

  function renderFiltrosTopo() {
    return `
      <div class="filters-bar nao-imprimir">
        <div class="field">
          <label class="label" for="sel-turma">Turma</label>
          <select id="sel-turma" class="select">
            ${state.turmas.map((t) => `<option value="${esc(t.id)}" ${t.id === state.turmaId ? 'selected' : ''}>${esc(t.nome)} (${t.serie}º ano)</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="label" for="sel-area">Área BNCC</label>
          <select id="sel-area" class="select">
            <option value="todas" ${state.areaFiltro === 'todas' ? 'selected' : ''}>Todas as áreas</option>
            ${Theme.AREAS_BNCC.map((a) => `<option value="${a.id}" ${state.areaFiltro === a.id ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="label" for="sel-bim">Bimestre</label>
          <select id="sel-bim" class="select">
            ${[1, 2, 3, 4].map((b) => `<option value="${b}" ${state.bimestreFiltro === b ? 'selected' : ''}>${b}º Bimestre</option>`).join('')}
          </select>
        </div>
      </div>
    `;
  }

  function renderAlertas() {
    const rel = state.relatorio;
    if (!rel) return '<div class="skeleton skel-card"></div>';
    const r = rel.resumo || { total_alunos: 0, total_diagnosticos: 0, total_alertas: 0 };
    const critica = (rel.mapa_calor_bncc || []).find((h) => h.percentual < 60);
    const tarefas = (rel.tarefas || []).length;

    const cardsAlerta = (rel.alertas || []).length ? rel.alertas.map((a) => `
      <article class="item-card alerta">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <strong>${esc(a.nome)}</strong>
            <div class="xs muted mono">${esc(a.usuario_login || '—')} · ${a.assuntos_concluidos} assunto(s)</div>
          </div>
          <span class="badge badge-no">${a.media_percentual !== null ? `${a.media_percentual}%` : 'Atenção'}</span>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sucesso btn-sm" data-acao="resumo-pais" data-id="${esc(a.user_id)}">Resumo pais</button>
          <button type="button" class="btn btn-secundario btn-sm" data-acao="reset-senha" data-id="${esc(a.user_id)}">Nova senha</button>
        </div>
      </article>
    `).join('') : `
      <div class="card-dashed text-center small muted">Nenhum aluno em alerta nesta turma agora. Ótimo trabalho!</div>
    `;

    return `
      <div class="stack-lg">
        <section class="kpi-grid">
          <div class="kpi-card" style="--kpi-cor:#3D5A98;"><div class="kpi-val">${r.total_alunos}</div><div class="kpi-lbl">Alunos na turma</div></div>
          <div class="kpi-card" style="--kpi-cor:#2BA36B;"><div class="kpi-val">${r.total_diagnosticos}</div><div class="kpi-lbl">Diagnósticos</div></div>
          <div class="kpi-card" style="--kpi-cor:#D64545;"><div class="kpi-val">${r.total_alertas}</div><div class="kpi-lbl">Alunos em alerta</div></div>
          <div class="kpi-card" style="--kpi-cor:#E8A33D;"><div class="kpi-val">${tarefas}</div><div class="kpi-lbl">Tarefas ativas</div></div>
        </section>

        ${critica ? `
          <div class="card-aviso row-between" style="flex-wrap:wrap;">
            <span class="small"><strong>Ponto de atenção:</strong> <span class="mono">${esc(critica.codigo)}</span> está com <strong>${critica.percentual}%</strong> nesta turma.</span>
            <a href="#/tarefas" class="btn btn-primario btn-sm">Enviar revisão →</a>
          </div>
        ` : ''}

        <section class="stack-sm">
          <div class="row-between" style="flex-wrap:wrap;">
            <h2 class="h2">Alunos em alerta (${(rel.alertas || []).length})</h2>
            <div class="row-wrap">
              <span class="xs muted">Sem e-mail de menor</span>
              <a href="#/alunos" class="btn btn-secundario btn-sm">Alunos &amp; Senhas</a>
            </div>
          </div>
          <div class="stack">${cardsAlerta}</div>
        </section>
      </div>
    `;
  }

  function areaPorCodigoBNCC(codigo) {
    const m = String(codigo || '').match(/^EF(?:0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}$/i);
    if (!m) return '';
    const map = { LP: 'por', MA: 'mat', CI: 'cie', HI: 'his', GE: 'geo', LI: 'ing' };
    return map[m[1].toUpperCase()] || '';
  }

  function renderCalor() {
    const rel = state.relatorio;
    if (!rel) return '<div class="skeleton skel-card"></div>';
    const base = rel.mapa_calor_bncc || [];
    const lista = state.areaFiltro === 'todas'
      ? base
      : base.filter((h) => areaPorCodigoBNCC(h.codigo) === state.areaFiltro);

    if (!lista.length) {
      return `
        <div class="stack-lg">
          <div class="card-dashed text-center stack-sm">
            <h2 class="h2">${base.length ? 'Nenhuma habilidade nesta área selecionada' : 'Mapa de Calor BNCC vazio por enquanto'}</h2>
            <p class="small muted mb-0">${base.length ? 'Troque o filtro de Área BNCC acima para ver as demais habilidades avaliadas.' : 'Assim que os alunos desta turma concluírem assuntos e diagnósticos, o percentual por habilidade BNCC aparecerá aqui.'}</p>
          </div>
          <div class="card-info row-between" style="flex-wrap:wrap;">
            <span><strong>Personalizar conteúdo (Delta):</strong> adapte textos, envie imagens WebP (≤ 150 KB) ou crie questões próprias para sua escola.</span>
            <a href="#/editar" class="btn btn-primario btn-sm">Abrir Editor de Conteúdo →</a>
          </div>
        </div>
      `;
    }

    const cardsMobile = lista.map((h) => {
      const f = Theme.FAIXAS_SAEB[h.faixa] || Theme.FAIXAS_SAEB[1];
      const desc = descreverHabilidade(h.codigo);
      return `
        <article class="item-card ${h.percentual < 33 ? 'alerta' : ''}">
          <div class="row-between">
            <span class="badge-bncc">${esc(h.codigo)}</span>
            <span class="badge ${f.classe}">${h.percentual}% · ${esc(f.curto)}</span>
          </div>
          <div class="small"><strong>${esc(desc || 'Habilidade BNCC')}</strong></div>
          <div class="progress-track"><div class="progress-fill" style="width:${h.percentual}%; --fill-cor:${f.cor};"></div></div>
          <div class="xs muted">${h.acertos}/${h.total} acertos em ${h.registros} diagnóstico(s)</div>
        </article>
      `;
    }).join('');

    const rowsDesktop = lista.map((h) => {
      const f = Theme.FAIXAS_SAEB[h.faixa] || Theme.FAIXAS_SAEB[1];
      const desc = descreverHabilidade(h.codigo);
      return `
        <tr>
          <td><span class="badge-bncc">${esc(h.codigo)}</span></td>
          <td>${esc(desc || '—')}</td>
          <td class="mono">${h.acertos}/${h.total}</td>
          <td><span class="celula-pct ${f.classe}">${h.percentual}%</span></td>
          <td><span class="badge ${f.classe}">${esc(f.rotulo)}</span></td>
        </tr>
      `;
    }).join('');

    return `
      <div class="stack-lg">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <div class="eyebrow">Dados agregados por habilidade</div>
            <h2 class="h2">Mapa de Calor BNCC</h2>
          </div>
          <button type="button" class="btn btn-secundario btn-sm nao-imprimir" id="btn-print-calor">Imprimir tabela</button>
        </div>

        <div class="calor-cards">${cardsMobile}</div>

        <div class="card calor-table-wrap">
          <table class="tabela">
            <thead>
              <tr><th>BNCC</th><th>Assunto relacionado</th><th>Acertos</th><th>Domínio</th><th>Faixa SAEB/SPAECE</th></tr>
            </thead>
            <tbody>${rowsDesktop}</tbody>
          </table>
        </div>

        <div class="card-dashed row-between small" style="flex-wrap:wrap;">
          <span class="muted"><strong>Personalizar conteúdo (Delta):</strong> adapte teoria, imagens WebP e questões só para sua escola.</span>
          <a href="#/editar" class="btn btn-secundario btn-sm">Abrir Editor de Conteúdo →</a>
        </div>
      </div>
    `;
  }

  function renderTarefas() {
    const serie = serieTurmaAtual();
    const tAtual = turmaAtual();
    const turmasMesmaSerie = state.turmas.filter((t) => tAtual && t.serie === tAtual.serie);
    const assuntos = (state.mapa && Array.isArray(state.mapa.assuntos) ? state.mapa.assuntos : [])
      .filter((a) => a.serie === serie && a.bimestre === state.bimestreFiltro)
      .filter((a) => state.areaFiltro === 'todas' || a.area === state.areaFiltro);

    const tarefasLista = (state.relatorio && state.relatorio.tarefas) || [];

    const cards = tarefasLista.length ? tarefasLista.map((tf) => {
      const a = buscarAssunto(tf.assunto_id);
      const area = a ? Theme.AREAS_MAP[a.area] : null;
      return `
        <article class="item-card item-card-row">
          <div style="min-width:0;">
            <div class="row-wrap">
              <span class="eyebrow">${esc(area ? area.curto : '')} · ${tf.bimestre}º Bim</span>
              <span class="badge ${tf.visivel ? 'badge-ok' : 'chip-suave'}">${tf.visivel ? 'Visível' : 'Oculta'}</span>
              ${tf.prazo ? `<span class="badge badge-warn">Prazo: ${API.formatarDataBR(tf.prazo)}</span>` : ''}
            </div>
            <div class="mt-4"><strong>${esc(tf.titulo_extra || (a ? a.titulo : tf.assunto_id))}</strong></div>
            ${a && a.habilidades_bncc ? `<div class="xs mono muted mt-4">${esc(a.habilidades_bncc.join(', '))}</div>` : ''}
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secundario btn-sm" data-acao="toggle-tarefa" data-id="${esc(tf.id)}" data-vis="${tf.visivel ? '1' : '0'}">${tf.visivel ? 'Ocultar' : 'Mostrar'}</button>
            <button type="button" class="btn btn-perigo btn-sm" data-acao="excluir-tarefa" data-id="${esc(tf.id)}">Excluir</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="card-dashed text-center small muted">Nenhuma tarefa atribuída para esta turma ainda.</div>';

    return `
      <div class="stack-lg">
        <section class="card stack">
          <h2 class="h2">Atribuir tarefa da semana</h2>
          <form id="form-tarefa" class="stack">
            <div class="field">
              <label class="label" for="tf-assunto">Assunto (${state.bimestreFiltro}º Bimestre · ${tAtual ? `${tAtual.serie}º ano` : ''})</label>
              <select id="tf-assunto" class="select" required>
                ${assuntos.length ? assuntos.map((a) => `<option value="${esc(a.id)}">${esc(a.titulo)}${a.habilidades_bncc ? ` · ${esc(a.habilidades_bncc.join('/'))}` : ''}</option>`).join('') : '<option value="">Nenhum assunto neste filtro</option>'}
              </select>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label class="label" for="tf-titulo">Título extra / orientação (opcional)</label>
                <input id="tf-titulo" class="input" type="text" placeholder="ex.: Revisão para a prova">
              </div>
              <div class="field">
                <label class="label" for="tf-prazo">Prazo (opcional)</label>
                <input id="tf-prazo" class="input" type="date">
              </div>
            </div>

            <div class="field">
              <span class="label">Publicar para turma(s)</span>
              <div class="turmas-checks">
                ${turmasMesmaSerie.map((t) => `
                  <label class="turma-check ${t.id === state.turmaId ? 'selecionada' : ''}">
                    <input type="checkbox" name="tf-turmas" value="${esc(t.id)}" ${t.id === state.turmaId ? 'checked' : ''}>
                    <span>${esc(t.nome)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <label class="switch-row card card-compact">
              <span class="small"><strong>Visível para os alunos</strong></span>
              <input id="tf-visivel" type="checkbox" checked>
            </label>

            <button type="submit" id="btn-salvar-tarefa" class="btn btn-primario btn-block" ${assuntos.length ? '' : 'disabled'}>Salvar tarefa da turma</button>
          </form>
        </section>

        <section class="stack-sm">
          <h2 class="h2">Tarefas da turma (${tarefasLista.length})</h2>
          <div class="stack">${cards}</div>
        </section>

        <div class="card-dashed xs muted">Salva apenas 1 linha leve em <code>public.tarefas_turma</code> por turma — zero duplicação de conteúdo ou imagens no Supabase.</div>
      </div>
    `;
  }

  function renderAlunos() {
    const rel = state.relatorio;
    if (!rel) return '<div class="skeleton skel-card"></div>';
    const busca = API.normalizarBusca(state.buscaAluno);
    const lista = (rel.alunos || []).filter((a) => !busca || API.normalizarBusca(`${a.nome} ${a.usuario_login || ''}`).includes(busca));

    const cards = lista.length ? lista.map((a) => {
      const faixa = a.media_percentual !== null ? Theme.faixaPorPercentual(a.media_percentual) : null;
      return `
        <article class="item-card item-card-row">
          <div style="min-width:0;">
            <div class="row-wrap">
              <strong>${esc(a.nome)}</strong>
              ${faixa ? `<span class="badge ${faixa.classe}">${a.media_percentual}% · ${esc(faixa.curto)}</span>` : '<span class="badge chip-suave">A iniciar</span>'}
            </div>
            <div class="xs muted mono mt-4">usuário: ${esc(a.usuario_login || '—')} · ${a.assuntos_concluidos} concluído(s)</div>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-sucesso btn-sm" data-acao="resumo-pais" data-id="${esc(a.user_id)}">Resumo pais</button>
            <button type="button" class="btn btn-secundario btn-sm" data-acao="reset-senha" data-id="${esc(a.user_id)}">Gerar nova senha</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="card-dashed text-center small muted">Nenhum aluno encontrado nesta turma.</div>';

    return `
      <div class="stack-lg">
        <div class="row-between" style="flex-wrap:wrap;">
          <h2 class="h2">Alunos (${lista.length})</h2>
          <input id="pf-busca-aluno" class="input" type="search" placeholder="Buscar nome ou usuário..." value="${esc(state.buscaAluno)}" style="max-width:260px;">
        </div>
        <div class="stack">${cards}</div>
      </div>
    `;
  }

  function renderEditar() {
    if (!Editor) {
      return '<div class="erro-card">Módulo do editor não carregado. Recarregue a página.</div>';
    }
    const escObj = state.escola || (state.sessao && state.sessao.escola) || Theme.DEFAULT_ESCOLA;
    return `<div id="editor-delta-root">${Editor.renderHtml(escObj.nome)}</div>`;
  }

  function renderApp() {
    const escObj = state.escola || state.sessao.escola || Theme.DEFAULT_ESCOLA;
    const isCoord = state.sessao.perfil.role === 'coordenador' || state.sessao.perfil.role === 'super_admin';
    const bnav = [
      { id: 'alertas', label: 'Alertas' },
      { id: 'calor', label: 'Calor' },
      { id: 'tarefas', label: 'Tarefas' },
      { id: 'editar', label: 'Editar' }
    ];

    let conteudo = '';
    if (state.aba === 'editar') {
      conteudo = state.mapa ? renderEditar() : '<div class="skeleton skel-card"></div>';
    } else if (!state.turmas.length && !state.carregando) {
      conteudo = renderSemTurmas();
    } else if (state.turmas.length) {
      let body = '';
      if (state.aba === 'alertas') body = renderAlertas();
      else if (state.aba === 'calor') body = renderCalor();
      else if (state.aba === 'tarefas') body = renderTarefas();
      else if (state.aba === 'alunos') body = renderAlunos();
      conteudo = renderFiltrosTopo() + body;
    } else {
      conteudo = '<div class="skeleton skel-card"></div>';
    }

    return `
      <header class="topbar-prof">
        <div class="row" style="min-width:0;">
          ${Theme.renderLogoHtml(escObj, 'prof')}
          <div style="min-width:0;">
            <div class="brand-title">${esc(escObj.nome)} · Docente</div>
            <div class="brand-sub">${esc(state.sessao.perfil.nome)}</div>
          </div>
        </div>
        <div class="row">
          ${isCoord ? `<a href="${Theme.isEscolaFixa() ? 'escola.html' : `escola.html?escola=${encodeURIComponent(escObj.slug)}`}" class="btn btn-topbar">Coord.</a>` : ''}
          <button type="button" class="btn btn-topbar" data-acao="sair">Sair</button>
        </div>
      </header>

      <div class="staff-shell">
        <aside class="sidebar" aria-label="Menu docente">
          <a href="#/alertas" class="side-link ${state.aba === 'alertas' ? 'ativo' : ''}">Alertas</a>
          <a href="#/calor" class="side-link ${state.aba === 'calor' ? 'ativo' : ''}">Mapa de Calor BNCC</a>
          <a href="#/tarefas" class="side-link ${state.aba === 'tarefas' ? 'ativo' : ''}">Tarefas da Turma</a>
          <a href="#/alunos" class="side-link ${state.aba === 'alunos' ? 'ativo' : ''}">Alunos & Senhas</a>
          <a href="#/editar" class="side-link ${state.aba === 'editar' ? 'ativo' : ''}">Editar Conteúdo (Delta)</a>
          <button type="button" class="side-link" data-acao="trocar-senha" style="text-align:left; width:100%; border:0; background:transparent; cursor:pointer;">Alterar minha senha</button>
          <div class="sidebar-foot">
            <strong>LGPD:</strong> resumo para pais nunca expõe notas de outros alunos nem códigos BNCC.
          </div>
        </aside>

        <main class="staff-main">
          ${state.sessao && state.sessao.perfil && state.sessao.perfil.precisa_trocar_senha ? `
            <div class="card-aviso row-between nao-imprimir" style="flex-wrap:wrap; gap:8px; margin-bottom:14px;">
              <span class="small"><strong>Segurança:</strong> você entrou com uma senha temporária. Recomendamos trocar sua senha agora.</span>
              <button type="button" class="btn btn-primario btn-sm" data-acao="trocar-senha">Alterar minha senha</button>
            </div>
          ` : ''}
          ${state.erro ? `<div class="erro-card nao-imprimir">${esc(state.erro)}</div>` : ''}
          ${conteudo}
        </main>
      </div>

      <nav class="bottom-nav prof" aria-label="Menu inferior docente">
        ${bnav.map((ab) => `<a href="#/${ab.id}" class="bnav-item ${state.aba === ab.id ? 'ativo' : ''}"><span class="bnav-ico">●</span><span>${ab.label}</span></a>`).join('')}
      </nav>
    `;
  }

  function bindEventos() {
    const app = document.getElementById('app');
    app.querySelectorAll('[data-acao="sair"]').forEach((b) => b.addEventListener('click', async () => {
      await API.logout('staff');
      state.sessao = null;
      render();
    }));

    app.querySelectorAll('[data-acao="trocar-senha"]').forEach((b) => b.addEventListener('click', () => {
      API.abrirModalTrocarSenha('staff', () => {
        state.sessao = API.getSessao('staff');
        render();
      });
    }));

    const selTurma = document.getElementById('sel-turma');
    if (selTurma) selTurma.addEventListener('change', async () => { state.turmaId = selTurma.value; await carregarRelatorioTurma(); });
    const selArea = document.getElementById('sel-area');
    if (selArea) selArea.addEventListener('change', () => { state.areaFiltro = selArea.value; render(); });
    const selBim = document.getElementById('sel-bim');
    if (selBim) selBim.addEventListener('change', async () => { state.bimestreFiltro = Number(selBim.value); await carregarRelatorioTurma(); });

    const btnPrintCalor = document.getElementById('btn-print-calor');
    if (btnPrintCalor) btnPrintCalor.addEventListener('click', () => window.print());

    if (state.aba === 'editar' && Editor && state.mapa) {
      const escObj = state.escola || (state.sessao && state.sessao.escola) || Theme.DEFAULT_ESCOLA;
      const rootEd = document.getElementById('editor-delta-root');
      if (rootEd) {
        Editor.bindEvents(rootEd, {
          escolaId: escObj.id,
          escolaSlug: escObj.slug,
          escolaNome: escObj.nome,
          openModal,
          closeModal
        }, render);
      }
    }

    const inpBusca = document.getElementById('pf-busca-aluno');
    if (inpBusca) {
      inpBusca.addEventListener('input', () => {
        const pos = inpBusca.selectionStart;
        state.buscaAluno = inpBusca.value;
        render();
        const n = document.getElementById('pf-busca-aluno');
        if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} }
      });
    }

    app.querySelectorAll('input[name="tf-turmas"]').forEach((chk) => {
      chk.addEventListener('change', () => {
        chk.closest('.turma-check').classList.toggle('selecionada', chk.checked);
      });
    });

    const formTarefa = document.getElementById('form-tarefa');
    if (formTarefa) {
      formTarefa.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const assuntoId = document.getElementById('tf-assunto').value;
        const checked = [...document.querySelectorAll('input[name="tf-turmas"]:checked')].map((c) => c.value);
        if (!assuntoId || !checked.length) {
          API.toast('Selecione o assunto e ao menos uma turma.', 'erro');
          return;
        }
        const btn = document.getElementById('btn-salvar-tarefa');
        btn.disabled = true;
        try {
          const payload = checked.map((tid) => ({
            escola_id: state.escola.id,
            turma_id: tid,
            assunto_id: assuntoId,
            bimestre: state.bimestreFiltro,
            titulo_extra: document.getElementById('tf-titulo').value.trim(),
            prazo: document.getElementById('tf-prazo').value || null,
            visivel: document.getElementById('tf-visivel').checked,
            criado_por: state.sessao.perfil.user_id
          }));
          await API.rest('tarefas_turma?on_conflict=turma_id,assunto_id', {
            method: 'POST',
            prefer: 'resolution=merge-duplicates,return=representation',
            body: payload
          }, 'staff');
          API.toast(`Tarefa salva para ${checked.length} turma(s)!`, 'ok');
          await carregarRelatorioTurma();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao salvar tarefa.', 'erro');
          btn.disabled = false;
        }
      });
    }

    app.querySelectorAll('[data-acao="toggle-tarefa"]').forEach((b) => {
      b.addEventListener('click', async () => {
        const novo = b.dataset.vis !== '1';
        try {
          await API.rest(`tarefas_turma?id=eq.${encodeURIComponent(b.dataset.id)}`, {
            method: 'PATCH',
            body: { visivel: novo }
          }, 'staff');
          API.toast(novo ? 'Tarefa visível.' : 'Tarefa ocultada.', 'ok');
          await carregarRelatorioTurma();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao atualizar tarefa.', 'erro');
        }
      });
    });

    app.querySelectorAll('[data-acao="excluir-tarefa"]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          await API.rest(`tarefas_turma?id=eq.${encodeURIComponent(b.dataset.id)}`, { method: 'DELETE' }, 'staff');
          API.toast('Tarefa removida.', 'ok');
          await carregarRelatorioTurma();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao excluir tarefa.', 'erro');
        }
      });
    });

    app.querySelectorAll('[data-acao="resumo-pais"]').forEach((b) => {
      b.addEventListener('click', () => {
        const al = ((state.relatorio && state.relatorio.alunos) || []).find((x) => x.user_id === b.dataset.id);
        if (!al) return;
        const texto = gerarResumoPais(al);
        openModal(`
          <div class="stack">
            <div class="row-between"><h2 class="h2">Resumo para pais (WhatsApp)</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
            <textarea class="textarea" rows="8" readonly>${esc(texto)}</textarea>
            <div class="xs muted">Linguagem acolhedora, sem códigos técnicos BNCC e sem notas de outros alunos.</div>
            <button type="button" class="btn btn-sucesso btn-block" id="btn-cop-whats">Copiar resumo para WhatsApp</button>
          </div>
        `);
        document.getElementById('btn-cop-whats').addEventListener('click', async () => {
          await API.copiarTexto(texto);
          API.toast('Resumo copiado!', 'ok');
        });
      });
    });

    app.querySelectorAll('[data-acao="reset-senha"]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          const res = await API.callFunction('gerenciar-turma', { action: 'resetar_senha_aluno', aluno_id: b.dataset.id }, 'staff');
          const slug = state.escola.slug;
          const qrSvg = QR.gerarSvg(API.linkAcessoAluno(slug), state.escola.cor_primaria || '#1D2A44');
          const t = turmaAtual();
          openModal(`
            <div class="stack">
              <div class="row-between nao-imprimir"><h2 class="h2">Nova senha gerada</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
              <div class="cartao-qr">
                <div class="qr-box">${qrSvg}</div>
                <div>
                  <strong>${esc(res.nome)}${t ? ` · ${esc(t.nome)}` : ''}</strong>
                  <div class="xs muted mt-4">Escola: <span class="mono">${esc(slug)}</span></div>
                  <div class="xs mt-4">Usuário: <span class="mono">${esc(res.usuario_login)}</span></div>
                  <div class="xs mt-4">Nova senha: <span class="cred-pill">${esc(res.senha_temporaria)}</span></div>
                </div>
              </div>
              <div class="row-wrap nao-imprimir">
                <button type="button" class="btn btn-primario btn-sm" id="btn-cop-rs">Copiar</button>
                <button type="button" class="btn btn-secundario btn-sm" id="btn-prt-rs">Imprimir cartão</button>
              </div>
            </div>
          `);
          document.getElementById('btn-cop-rs').addEventListener('click', async () => {
            await API.copiarTexto(`${res.nome} | escola: ${slug} | usuario: ${res.usuario_login} | nova senha: ${res.senha_temporaria}`);
            API.toast('Acesso copiado!', 'ok');
          });
          document.getElementById('btn-prt-rs').addEventListener('click', () => window.print());
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao gerar nova senha.', 'erro');
        }
      });
    });
  }

  function render() {
    const app = document.getElementById('app');
    if (!app) return;

    if (!temPermissao()) {
      Theme.aplicarTemaEscola(Theme.DEFAULT_ESCOLA);
      app.innerHTML = renderLogin();
      const form = document.getElementById('form-login-prof');
      if (form) {
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const erroEl = document.getElementById('pf-login-erro');
          const btn = document.getElementById('btn-pf-login');
          erroEl.classList.add('hidden');
          btn.disabled = true;
          btn.textContent = 'Entrando...';
          try {
            const sessao = await API.loginStaff(
              document.getElementById('pf-login-email').value,
              document.getElementById('pf-login-senha').value,
              ['professor', 'coordenador', 'super_admin']
            );
            state.sessao = sessao;
            await inicializar();
          } catch (err) {
            erroEl.textContent = (err && err.message) || 'Acesso negado.';
            erroEl.classList.remove('hidden');
            btn.disabled = false;
            btn.textContent = 'Entrar no Painel Docente →';
          }
        });
      }
      app.querySelectorAll('[data-acao="sair"]').forEach((b) => b.addEventListener('click', async () => {
        await API.logout('staff');
        state.sessao = null;
        render();
      }));
      return;
    }

    const rota = parseRota();
    state.aba = rota.aba;
    state.editarAssuntoId = rota.assuntoId;
    app.innerHTML = renderApp();
    bindEventos();

    if (state.aba === 'editar' && Editor && state.mapa) {
      const escObj = state.escola || (state.sessao && state.sessao.escola) || Theme.DEFAULT_ESCOLA;
      if (escObj && escObj.id) {
        Editor.inicializar({
          escolaId: escObj.id,
          assuntoId: state.editarAssuntoId,
          mapa: state.mapa,
          seriePadrao: state.turmas.length ? serieTurmaAtual() : 'ef07',
          areaPadrao: state.areaFiltro,
          bimestrePadrao: state.bimestreFiltro
        }, render);
      }
    }
  }

  API.registrarSW();
  API.iniciarBannerOffline();
  window.addEventListener('hashchange', render);
  render();
  if (temPermissao()) inicializar();
})();
