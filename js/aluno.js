/* Área do Aluno — Shell White-Label Mobile-First (Etapa 2)
   REGRA INEGOCIÁVEL: ZERO códigos BNCC (EF07MA01) ou IDs internos (ef07-mat-b1-01)
   visíveis em qualquer tela do aluno.
   Versão: 0.2.0 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;
  const esc = API.escapeHtml;

  const state = {
    slug: Theme.lerSlugUrl(),
    escola: null,
    brandingOk: false,
    brandingErro: '',
    sessao: API.getSessao('aluno'),
    mapa: null,
    tarefas: [],
    diagnosticos: [],
    deltasSet: new Set(),
    carregandoDados: false,
    erroDados: '',
    bimestre: 1,
    loginTab: 'aluno',
    buscaTermo: '',
    buscaTodasSeries: false,
    tarefasTab: 'pendentes'
  };

  const ICONS = {
    inicio: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>',
    materias: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    tarefas: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M9 12l2 2 4-4"/></svg>',
    boletim: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="8"/><line x1="18" y1="20" x2="18" y2="4"/></svg>',
    lupa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>',
    voltar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    sair: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  function getApp() {
    return document.getElementById('app');
  }

  function serieDoAluno() {
    const ano = state.sessao && state.sessao.turma ? Number(state.sessao.turma.serie) : 7;
    if (ano >= 6 && ano <= 9) return 'ef0' + ano;
    return 'ef07';
  }

  function nomeSerie(serieId) {
    const n = String(serieId || 'ef07').replace('ef0', '');
    return `${n}º ano`;
  }

  function primeiroNome(nomeCompleto) {
    const p = String(nomeCompleto || 'Estudante').trim().split(/\s+/)[0];
    return p || 'Estudante';
  }

  function parseRoute() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    if (!parts.length) {
      return state.sessao ? { name: 'inicio' } : { name: 'login' };
    }
    if (parts[0] === 'login') return { name: 'login' };
    if (parts[0] === 'inicio') return { name: 'inicio' };
    if (parts[0] === 'materias') return { name: 'materias' };
    if (parts[0] === 'materia' && parts[1]) return { name: 'materia', area: parts[1] };
    if (parts[0] === 'assunto' && parts[1]) return { name: 'assunto', id: parts[1] };
    if (parts[0] === 'buscar') return { name: 'buscar' };
    if (parts[0] === 'tarefas') return { name: 'tarefas' };
    if (parts[0] === 'boletim') return { name: 'boletim' };
    return { name: state.sessao ? 'inicio' : 'login' };
  }

  function irPara(rota) {
    window.location.hash = '#/' + rota.replace(/^\/+/, '');
  }

  async function carregarBranding(slug) {
    const clean = API.normalizarSlug(slug || 'promover') || 'promover';
    state.slug = clean;
    const cached = Theme.getCachedBranding(clean);
    if (cached) {
      state.escola = Theme.aplicarTemaEscola(cached);
    } else if (!state.escola) {
      state.escola = Theme.aplicarTemaEscola(Object.assign({}, Theme.DEFAULT_ESCOLA, { slug: clean }));
    }

    try {
      const escola = await API.getBranding(clean);
      state.escola = Theme.aplicarTemaEscola(escola);
      state.brandingOk = true;
      state.brandingErro = '';
      document.title = `${escola.nome} · Estudos Fundamental II`;
      return escola;
    } catch (err) {
      state.brandingOk = false;
      state.brandingErro = err && err.message ? err.message : 'Código da escola não encontrado.';
      return null;
    }
  }

  function lerBimestreSalvo() {
    if (!state.sessao || !state.sessao.user || !state.sessao.escola) return 1;
    const b = Number(API.getUserData(state.sessao.escola.slug, state.sessao.user.user_id, 'bimestre', 1));
    return [1, 2, 3, 4].includes(b) ? b : 1;
  }

  function salvarBimestre(b) {
    state.bimestre = b;
    if (state.sessao && state.sessao.user && state.sessao.escola) {
      API.setUserData(state.sessao.escola.slug, state.sessao.user.user_id, 'bimestre', b);
    }
    render();
  }

  async function carregarDadosAluno() {
    if (!state.sessao || !state.sessao.user) return;
    state.carregandoDados = true;
    state.erroDados = '';
    render();

    try {
      const uid = state.sessao.user.user_id;
      const turmaId = state.sessao.user.turma_id;
      const escolaId = state.sessao.user.escola_id;

      const [mapa, tarefasRes, diagsRes, deltasRes] = await Promise.all([
        API.carregarMapaBNCC(),
        turmaId
          ? API.rest(
            `tarefas_turma?turma_id=eq.${encodeURIComponent(turmaId)}&visivel=eq.true&select=id,assunto_id,bimestre,titulo_extra,prazo,visivel,created_at&order=prazo.asc.nullslast`,
            {},
            'aluno'
          ).catch(() => [])
          : Promise.resolve([]),
        API.rest(
          `diagnosticos_assuntos?user_id=eq.${encodeURIComponent(uid)}&select=assunto_id,tentativa,acertos,total,faixa,concluido_em&order=concluido_em.desc`,
          {},
          'aluno'
        ).catch(() => []),
        escolaId
          ? API.rest(
            `conteudo_deltas?escola_id=eq.${encodeURIComponent(escolaId)}&select=assunto_id,versao`,
            {},
            'aluno'
          ).catch(() => [])
          : Promise.resolve([])
      ]);

      state.mapa = mapa;
      state.tarefas = Array.isArray(tarefasRes) ? tarefasRes : [];
      state.diagnosticos = Array.isArray(diagsRes) ? diagsRes : [];
      state.deltasSet = new Set((Array.isArray(deltasRes) ? deltasRes : []).map((d) => d.assunto_id));
      state.carregandoDados = false;
      state.erroDados = '';
    } catch (err) {
      state.carregandoDados = false;
      state.erroDados = 'Ops! Não conseguimos carregar agora. Confira sua internet e tente de novo.';
    }
    render();
  }

  function ultimoDiagnosticoPorAssunto() {
    const map = new Map();
    for (const d of state.diagnosticos) {
      if (!map.has(d.assunto_id)) map.set(d.assunto_id, d);
    }
    return map;
  }

  function assuntosFiltrados(serieId, bimestre, areaId) {
    if (!state.mapa || !Array.isArray(state.mapa.assuntos)) return [];
    return state.mapa.assuntos
      .filter((a) => (!serieId || a.serie === serieId)
        && (!bimestre || a.bimestre === bimestre)
        && (!areaId || a.area === areaId))
      .sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
  }

  function buscarAssuntoPorId(id) {
    if (!state.mapa || !Array.isArray(state.mapa.assuntos)) return null;
    return state.mapa.assuntos.find((a) => a.id === id) || null;
  }

  function tarefasPendentesCount() {
    const diags = ultimoDiagnosticoPorAssunto();
    return state.tarefas.filter((t) => !diags.has(t.assunto_id)).length;
  }

  // ===== Render: Login sem e-mail (LGPD) =====
  function renderLogin() {
    const escObj = state.escola || Theme.DEFAULT_ESCOLA;
    const temSessaoSalva = Boolean(state.sessao && state.sessao.user && state.sessao.escola);
    const badgeEscola = state.brandingOk
      ? `<span class="badge badge-ok">✓ ${esc(escObj.nome)}</span>`
      : (state.brandingErro ? `<span class="badge badge-warn">Confira o código</span>` : '');

    const cardContinuar = temSessaoSalva ? `
      <section class="card stack-sm" aria-label="Continuar sessão">
        <div class="eyebrow">Sessão ativa neste aparelho</div>
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <strong>Continuar como ${esc(state.sessao.user.nome)}</strong>
            <div class="xs muted">${esc(state.sessao.escola.nome)}${state.sessao.turma ? ` · ${esc(state.sessao.turma.nome)}` : ''}</div>
          </div>
          <span class="badge badge-adeq">Aluno</span>
        </div>
        <div class="stack-sm mt-4">
          <button type="button" class="btn btn-primario btn-block" data-acao="continuar-aluno">Continuar estudos →</button>
          <button type="button" class="btn btn-secundario btn-sm btn-block" data-acao="trocar-aluno">Não sou ${esc(primeiroNome(state.sessao.user.nome))} · Trocar aluno</button>
        </div>
      </section>
    ` : '';

    const tabAlunoAtiva = state.loginTab === 'aluno';

    const formAluno = `
      <form id="form-login-aluno" class="stack" novalidate>
        <div class="field">
          <div class="row-between">
            <label class="label" for="inp-slug">1. Código da escola</label>
            <span id="branding-status">${badgeEscola}</span>
          </div>
          <input id="inp-slug" name="slug" class="input" type="text" autocomplete="organization" autocapitalize="none" spellcheck="false" value="${esc(state.slug)}" placeholder="ex.: promover" required>
        </div>

        <div class="field">
          <label class="label" for="inp-usuario">2. Usuário ou matrícula</label>
          <input id="inp-usuario" name="usuario" class="input" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ex.: ana.souza7a" required>
        </div>

        <div class="field">
          <label class="label" for="inp-senha">3. Senha ou PIN</label>
          <div class="input-wrap">
            <input id="inp-senha" name="senha" class="input" type="password" autocomplete="current-password" placeholder="Digite sua senha" required>
            <button type="button" class="input-action" data-acao="toggle-senha" aria-label="Mostrar ou ocultar senha">Ver</button>
          </div>
        </div>

        <div id="login-erro" class="erro-card hidden" role="alert"></div>

        <button type="submit" id="btn-entrar-aluno" class="btn btn-primario btn-block">Entrar nos estudos →</button>
      </form>
      <div class="card-info mt-12">
        <strong>Sem e-mail pessoal, CPF ou WhatsApp.</strong> Seu acesso é criado pela escola. Esqueceu a senha? Peça uma nova ao seu professor ou à coordenação.
      </div>
    `;

    const tabStaff = `
      <div class="login-switch-staff">
        <p class="small muted mb-0">Escolha o painel da equipe escolar para entrar com seu e-mail institucional:</p>
        <a class="btn btn-escuro btn-block" href="professor.html?escola=${encodeURIComponent(state.slug)}">Painel do Professor →</a>
        <a class="btn btn-secundario btn-block" href="escola.html?escola=${encodeURIComponent(state.slug)}">Coordenação da Escola →</a>
        <a class="btn btn-ghost btn-sm" href="admin.html">Administração Promover</a>
      </div>
    `;

    return `
      <div class="login-shell">
        <header class="topbar-aluno">
          <div class="row" style="min-width:0;">
            ${Theme.renderLogoHtml(escObj, 'aluno')}
            <div style="min-width:0;">
              <div class="brand-title">${esc(escObj.nome)}</div>
              <div class="brand-sub">Estudos · 6º ao 9º ano</div>
            </div>
          </div>
          <span class="badge badge-ok">LGPD</span>
        </header>

        <main class="login-main">
          <div class="login-hero">
            ${Theme.renderLogoHtml(escObj, 'aluno', 'lg')}
            <h1 class="mt-4">Bora estudar <span class="marca-texto">no seu ritmo?</span></h1>
            <p class="small muted mb-0">6º ao 9º ano · 6 áreas de estudo · 4 bimestres</p>
          </div>

          ${cardContinuar}

          <section class="card stack">
            <div class="segmented segmented-2" role="tablist" aria-label="Tipo de acesso">
              <button type="button" role="tab" aria-selected="${tabAlunoAtiva}" class="seg-btn ${tabAlunoAtiva ? 'ativo' : ''}" data-acao="login-tab" data-tab="aluno">Sou Aluno</button>
              <button type="button" role="tab" aria-selected="${!tabAlunoAtiva}" class="seg-btn ${!tabAlunoAtiva ? 'ativo' : ''}" data-acao="login-tab" data-tab="staff">Professor / Gestão</button>
            </div>
            ${tabAlunoAtiva ? formAluno : tabStaff}
          </section>

          <footer class="app-footer">
            ${Theme.renderPoweredBy(escObj)}
          </footer>
        </main>
      </div>
    `;
  }

  // ===== Shell autenticado do Aluno =====
  function renderShell(rotaAtiva, conteudoHtml) {
    const escObj = (state.sessao && state.sessao.escola) || state.escola || Theme.DEFAULT_ESCOLA;
    const turma = state.sessao && state.sessao.turma;
    const pend = tarefasPendentesCount();
    const isAtivo = (n) => rotaAtiva === n || (n === 'materias' && (rotaAtiva === 'materia' || rotaAtiva === 'assunto'));

    const navItemDesktop = (id, label, badgeHtml) => `
      <a href="#/${id}" class="nav-pill ${isAtivo(id) ? 'ativo' : ''}">${label}${badgeHtml || ''}</a>
    `;

    const navItemMobile = (id, label, icon) => `
      <a href="#/${id}" class="bnav-item ${isAtivo(id) ? 'ativo' : ''}" aria-current="${isAtivo(id) ? 'page' : 'false'}">
        <span class="bnav-ico">${icon}</span>
        <span>${label}</span>
      </a>
    `;

    return `
      <header class="topbar-aluno">
        <a href="#/inicio" class="row" style="min-width:0; max-width:58%;">
          ${Theme.renderLogoHtml(escObj, 'aluno')}
          <div style="min-width:0;">
            <div class="brand-title">${esc(escObj.nome)}</div>
            <div class="brand-sub">${turma ? esc(turma.nome) : esc(nomeSerie(serieDoAluno()))}</div>
          </div>
        </a>

        <nav class="nav-desktop" aria-label="Navegação principal">
          ${navItemDesktop('inicio', 'Início')}
          ${navItemDesktop('materias', 'Matérias')}
          ${navItemDesktop('tarefas', 'Tarefas', pend ? ` <span class="badge badge-warn">${pend}</span>` : '')}
          ${navItemDesktop('boletim', 'Boletim')}
        </nav>

        <div class="row">
          <a href="#/buscar" class="btn btn-secundario btn-icon" aria-label="Buscar assuntos" title="Buscar assuntos">${ICONS.lupa}</a>
          <button type="button" class="btn btn-ghost btn-sm" data-acao="sair" aria-label="Sair da conta" title="Sair">${ICONS.sair}<span class="sr-only">Sair</span></button>
        </div>
      </header>

      <main class="aluno-main">
        ${conteudoHtml}
        <footer class="app-footer">
          ${Theme.renderPoweredBy(escObj)}
        </footer>
      </main>

      <nav class="bottom-nav" aria-label="Menu inferior">
        ${navItemMobile('inicio', 'Início', ICONS.inicio)}
        ${navItemMobile('materias', 'Matérias', ICONS.materias)}
        ${navItemMobile('tarefas', 'Tarefas', ICONS.tarefas)}
        ${navItemMobile('boletim', 'Boletim', ICONS.boletim)}
      </nav>
    `;
  }

  function renderBarraBimestres() {
    return `
      <div class="segmented" role="tablist" aria-label="Escolher bimestre">
        ${[1, 2, 3, 4].map((b) => `
          <button type="button" role="tab" aria-selected="${state.bimestre === b}" class="seg-btn ${state.bimestre === b ? 'ativo' : ''}" data-acao="bimestre" data-bimestre="${b}">${b}º Bim</button>
        `).join('')}
      </div>
    `;
  }

  function renderSkeletonAluno() {
    return `
      <div class="stack" aria-busy="true">
        <div class="small muted"><strong>Preparando seus estudos…</strong></div>
        <div class="skeleton skel-card"></div>
        <div class="areas-grid">
          <div class="skeleton skel-card"></div>
          <div class="skeleton skel-card"></div>
          <div class="skeleton skel-card"></div>
          <div class="skeleton skel-card"></div>
        </div>
      </div>
    `;
  }

  function renderErroAluno() {
    return `
      <div class="erro-card stack-sm" role="alert">
        <strong>${esc(state.erroDados)}</strong>
        <div><button type="button" class="btn btn-secundario btn-sm" data-acao="recarregar-dados">Tentar novamente</button></div>
      </div>
    `;
  }

  function renderInicio() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    if (state.erroDados && !state.mapa) return renderErroAluno();

    const serie = serieDoAluno();
    const diags = ultimoDiagnosticoPorAssunto();
    const assuntosBim = assuntosFiltrados(serie, state.bimestre);
    const feitosBim = assuntosBim.filter((a) => diags.has(a.id)).length;
    const pctBim = assuntosBim.length ? Math.round((feitosBim / assuntosBim.length) * 100) : 0;

    // Tarefa destaque (próxima pendente)
    const tarefaDestaque = state.tarefas.find((t) => !diags.has(t.assunto_id)) || null;
    const assuntoTarefa = tarefaDestaque ? buscarAssuntoPorId(tarefaDestaque.assunto_id) : null;
    const areaTarefa = assuntoTarefa ? Theme.AREAS_MAP[assuntoTarefa.area] : null;

    const cardTarefa = tarefaDestaque && assuntoTarefa ? `
      <section class="card stack-sm">
        <div class="row-between" style="flex-wrap:wrap;">
          <span class="eyebrow">Tarefa da semana · ${esc(areaTarefa ? areaTarefa.curto : '')}</span>
          ${tarefaDestaque.prazo ? `<span class="badge badge-warn">Prazo: ${API.formatarDataBR(tarefaDestaque.prazo)}</span>` : '<span class="badge badge-adeq">Em aberto</span>'}
        </div>
        <h2 class="h2">${esc(tarefaDestaque.titulo_extra || assuntoTarefa.titulo)}</h2>
        <p class="small muted mb-0">~${Number(assuntoTarefa.minutos || 20)} min · ${esc((assuntoTarefa.temas_aluno || []).slice(0, 2).join(' · '))}</p>
        <div class="mt-4">
          <a href="#/assunto/${encodeURIComponent(assuntoTarefa.id)}" class="btn btn-primario btn-block">Abrir assunto →</a>
        </div>
      </section>
    ` : `
      <section class="card stack-sm">
        <div class="row-between">
          <span class="eyebrow">Tudo em dia</span>
          <span class="badge badge-ok">Sem pendências</span>
        </div>
        <h2 class="h2">Escolha uma matéria para avançar no ${state.bimestre}º Bimestre</h2>
        <p class="small muted mb-0">Você pode estudar qualquer assunto no seu ritmo ou usar a lupa para procurar um tema.</p>
        <div class="mt-4">
          <a href="#/materias" class="btn btn-primario btn-block">Explorar matérias →</a>
        </div>
      </section>
    `;

    const cardResumo = `
      <section class="card-escuro stack-sm">
        <div class="row-between">
          <span class="eyebrow">Resumo do ${state.bimestre}º Bimestre</span>
          <span class="badge badge-adeq">${esc(nomeSerie(serie))}</span>
        </div>
        <div class="row" style="align-items:baseline; gap:10px;">
          <span class="kpi-val">${pctBim}%</span>
          <span class="small muted">${feitosBim} de ${assuntosBim.length} assuntos</span>
        </div>
        <div class="progress-track" style="border-color:rgba(255,255,255,0.4); background:rgba(255,255,255,0.16);">
          <div class="progress-fill" style="width:${pctBim}%;"></div>
        </div>
        <div class="xs muted">Progresso salvo na sua conta da escola.</div>
      </section>
    `;

    const cardsAreas = Theme.AREAS_BNCC.map((area) => {
      const lista = assuntosFiltrados(serie, state.bimestre, area.id);
      const feitos = lista.filter((a) => diags.has(a.id)).length;
      const pct = lista.length ? Math.round((feitos / lista.length) * 100) : 0;
      const temTarefa = state.tarefas.some((t) => !diags.has(t.assunto_id) && lista.some((a) => a.id === t.assunto_id));
      return `
        <a href="#/materia/${area.id}" class="card-area" style="--area-cor:${area.cor};">
          <div class="row-between">
            <span class="area-icon">${area.ico}</span>
            <span class="xs muted" style="font-weight:800;">${lista.length ? `${feitos}/${lista.length}` : 'Em breve'}</span>
          </div>
          <div>
            <div class="area-card-title">${esc(area.curto)}</div>
            <div class="area-card-desc">${esc(area.desc)}</div>
          </div>
          <div class="row-wrap" style="margin-top:auto;">
            ${temTarefa ? '<span class="badge badge-warn">Tarefa</span>' : ''}
            ${lista.length && feitos === lista.length ? '<span class="badge badge-ok">Concluído</span>' : ''}
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%; --fill-cor:${area.cor};"></div>
          </div>
        </a>
      `;
    }).join('');

    const nomeAluno = primeiroNome(state.sessao && state.sessao.user && state.sessao.user.nome);
    const turmaNome = state.sessao && state.sessao.turma ? state.sessao.turma.nome : nomeSerie(serie);

    return `
      <div class="stack-lg">
        <div class="stack-sm">
          <div class="eyebrow">${esc(turmaNome)} · 4 bimestres fixos</div>
          <h1>Olá, <span class="marca-texto">${esc(nomeAluno)}!</span></h1>
        </div>

        ${renderBarraBimestres()}

        <div class="hero-grid">
          ${cardTarefa}
          ${cardResumo}
        </div>

        <section class="stack-sm">
          <div class="row-between">
            <h2 class="h2">Suas 6 áreas de estudo</h2>
            <span class="xs muted">${state.bimestre}º Bim</span>
          </div>
          <div class="areas-grid">${cardsAreas}</div>
        </section>
      </div>
    `;
  }

  function renderMaterias() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    if (state.erroDados && !state.mapa) return renderErroAluno();

    const serie = serieDoAluno();
    const diags = ultimoDiagnosticoPorAssunto();

    const lista = Theme.AREAS_BNCC.map((area) => {
      const assuntos = assuntosFiltrados(serie, state.bimestre, area.id);
      const feitos = assuntos.filter((a) => diags.has(a.id)).length;
      const pct = assuntos.length ? Math.round((feitos / assuntos.length) * 100) : 0;
      const pend = state.tarefas.filter((t) => !diags.has(t.assunto_id) && assuntos.some((a) => a.id === t.assunto_id)).length;
      return `
        <a href="#/materia/${area.id}" class="card-assunto" style="--area-cor:${area.cor};">
          <div class="row-between">
            <div class="row" style="min-width:0;">
              <span class="area-icon">${area.ico}</span>
              <div style="min-width:0;">
                <div class="area-card-title">${esc(area.nome)}</div>
                <div class="xs muted">${assuntos.length ? `${feitos} de ${assuntos.length} assuntos` : 'Em preparação'}</div>
              </div>
            </div>
            ${pend ? `<span class="badge badge-warn">${pend} tarefa${pend > 1 ? 's' : ''}</span>` : (assuntos.length && feitos === assuntos.length ? '<span class="badge badge-ok">Concluído</span>' : '<span class="badge">Abrir</span>')}
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%; --fill-cor:${area.cor};"></div></div>
        </a>
      `;
    }).join('');

    return `
      <div class="stack-lg">
        <div class="row-between">
          <div>
            <div class="eyebrow">${esc(nomeSerie(serie))}</div>
            <h1>Matérias</h1>
          </div>
          <a href="#/buscar" class="btn btn-secundario btn-sm">${ICONS.lupa}<span>Buscar</span></a>
        </div>

        <form id="form-atalho-busca" class="search-bar">
          ${ICONS.lupa}
          <input id="inp-atalho-busca" type="search" placeholder="Buscar assunto (ex.: frações, verbos)..." value="${esc(state.buscaTermo)}">
          <button type="submit" class="btn btn-primario btn-sm">Ir</button>
        </form>

        ${renderBarraBimestres()}

        <div class="stack">${lista}</div>
      </div>
    `;
  }

  function renderMateria(areaId) {
    const area = Theme.AREAS_MAP[areaId];
    if (!area) return `<div class="erro-card">Matéria não encontrada. <a href="#/materias" class="btn btn-secundario btn-sm mt-8">Voltar</a></div>`;
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();

    const serie = serieDoAluno();
    const diags = ultimoDiagnosticoPorAssunto();
    const assuntos = assuntosFiltrados(serie, state.bimestre, area.id);
    const feitos = assuntos.filter((a) => diags.has(a.id)).length;
    const pct = assuntos.length ? Math.round((feitos / assuntos.length) * 100) : 0;

    const cards = assuntos.length ? assuntos.map((a, idx) => {
      const diag = diags.get(a.id);
      const tarefa = state.tarefas.find((t) => t.assunto_id === a.id);
      const faixa = diag ? Theme.FAIXAS_SAEB[diag.faixa] : null;
      const pctDiag = diag && diag.total ? Math.round((diag.acertos / diag.total) * 100) : null;
      const seloDelta = state.deltasSet.has(a.id) ? '<span class="badge selo-escola">Personalizado pela escola</span>' : '';
      const temas = (a.temas_aluno || []).slice(0, 3).map((t) => `<span class="chip chip-suave">${esc(t)}</span>`).join('');
      return `
        <article class="card-assunto ${tarefa ? 'destaque' : ''}" style="--area-cor:${area.cor};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Assunto ${idx + 1} · ${state.bimestre}º Bim</span>
            <div class="row-wrap">
              ${tarefa ? '<span class="badge badge-warn">Tarefa</span>' : ''}
              ${seloDelta}
              ${faixa ? `<span class="badge ${faixa.classe}">${esc(faixa.curto)}${pctDiag !== null ? ` · ${pctDiag}%` : ''}</span>` : '<span class="badge">Disponível</span>'}
            </div>
          </div>
          <h3 class="h3">${esc(a.titulo)}</h3>
          <div class="row-wrap">${temas}</div>
          <div class="row-between mt-4" style="flex-wrap:wrap;">
            <span class="xs muted">~${Number(a.minutos || 20)} min · 15 questões</span>
            <a href="#/assunto/${encodeURIComponent(a.id)}" class="btn ${tarefa ? 'btn-primario' : 'btn-secundario'} btn-sm">Ver assunto →</a>
          </div>
        </article>
      `;
    }).join('') : `
      <div class="card-dashed text-center">
        <p class="small muted mb-0">Em preparação para este bimestre — disponível em breve.</p>
      </div>
    `;

    return `
      <div class="stack-lg">
        <div class="row">
          <a href="#/materias" class="btn btn-secundario btn-icon" aria-label="Voltar para matérias">${ICONS.voltar}</a>
          <div style="min-width:0;">
            <div class="eyebrow">${esc(nomeSerie(serie))} · ${state.bimestre}º Bimestre</div>
            <h1 style="font-size:1.35rem;">${esc(area.nome)}</h1>
          </div>
        </div>

        ${renderBarraBimestres()}

        <div class="card card-compact stack-sm">
          <div class="row-between">
            <span class="small"><strong>Seu ritmo em ${esc(area.curto)}</strong></span>
            <span class="mono small"><strong>${feitos}/${assuntos.length} (${pct}%)</strong></span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%; --fill-cor:${area.cor};"></div></div>
        </div>

        <div class="stack">${cards}</div>
      </div>
    `;
  }

  function renderAssunto(assuntoId) {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const a = buscarAssuntoPorId(assuntoId);
    if (!a) {
      return `
        <div class="erro-card stack-sm">
          <strong>Assunto não encontrado.</strong>
          <div><a href="#/materias" class="btn btn-secundario btn-sm">Voltar para matérias</a></div>
        </div>
      `;
    }
    const area = Theme.AREAS_MAP[a.area] || { nome: 'Matéria', cor: '#3D5A98' };
    const diag = ultimoDiagnosticoPorAssunto().get(a.id);
    const tarefa = state.tarefas.find((t) => t.assunto_id === a.id);
    const seloDelta = state.deltasSet.has(a.id) ? '<span class="badge selo-escola">Personalizado pela escola</span>' : '';

    return `
      <div class="stack-lg">
        <div class="row">
          <a href="#/materia/${encodeURIComponent(a.area)}" class="btn btn-secundario btn-icon" aria-label="Voltar">${ICONS.voltar}</a>
          <div style="min-width:0;">
            <div class="eyebrow">${esc(area.nome)} · ${a.bimestre}º Bimestre</div>
            <div class="xs muted">${esc(nomeSerie(a.serie))}</div>
          </div>
        </div>

        <section class="card stack" style="border-top:6px solid ${area.cor};">
          <div class="row-wrap">
            ${tarefa ? `<span class="badge badge-warn">Tarefa${tarefa.prazo ? ` · Prazo ${API.formatarDataBR(tarefa.prazo)}` : ''}</span>` : ''}
            ${seloDelta}
            <span class="chip chip-suave">~${Number(a.minutos || 20)} min</span>
            <span class="chip chip-suave">15 questões</span>
          </div>
          <h1>${esc(a.titulo)}</h1>
          ${diag ? `<div class="badge ${Theme.FAIXAS_SAEB[diag.faixa].classe}">Último resultado: ${diag.acertos}/${diag.total} · ${esc(Theme.FAIXAS_SAEB[diag.faixa].rotulo)}</div>` : ''}

          <div>
            <div class="eyebrow mb-8">O que você vai aprender aqui</div>
            <ul class="stack-sm" style="margin:0; padding-left:0; list-style:none;">
              ${(a.temas_aluno || []).map((t) => `<li class="row"><span class="badge badge-ok" style="padding:4px;">${ICONS.check}</span><span>${esc(t)}</span></li>`).join('')}
            </ul>
          </div>

          <div class="card-info">
            <strong>Em breve neste app:</strong> o modo completo de leitura com ilustrações, dicas rápidas, as 15 questões comentadas e o seu relatório diagnóstico serão liberados na próxima etapa.
          </div>

          <a href="#/materia/${encodeURIComponent(a.area)}" class="btn btn-primario btn-block">Voltar para ${esc(area.curto)}</a>
        </section>
      </div>
    `;
  }

  function renderBuscar() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const serie = serieDoAluno();
    const termo = API.normalizarBusca(state.buscaTermo);

    const pool = (state.mapa && Array.isArray(state.mapa.assuntos) ? state.mapa.assuntos : [])
      .filter((a) => state.buscaTodasSeries || a.serie === serie);

    const filtrados = termo ? pool.filter((a) => {
      const areaNome = (Theme.AREAS_MAP[a.area] && Theme.AREAS_MAP[a.area].nome) || '';
      const alvo = API.normalizarBusca(`${a.titulo} ${areaNome} ${(a.temas_aluno || []).join(' ')}`);
      return alvo.includes(termo);
    }) : pool.slice(0, 12);

    const cards = filtrados.length ? filtrados.map((a) => {
      const area = Theme.AREAS_MAP[a.area] || { curto: 'Matéria', cor: '#3D5A98' };
      return `
        <a href="#/assunto/${encodeURIComponent(a.id)}" class="card-assunto" style="--area-cor:${area.cor};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">${esc(area.curto)} · ${esc(nomeSerie(a.serie))} · ${a.bimestre}º Bim</span>
            <span class="xs muted">~${Number(a.minutos || 20)} min</span>
          </div>
          <h3 class="h3">${esc(a.titulo)}</h3>
          <div class="row-wrap">${(a.temas_aluno || []).slice(0, 3).map((t) => `<span class="chip chip-suave">${esc(t)}</span>`).join('')}</div>
        </a>
      `;
    }).join('') : `
      <div class="card-dashed text-center stack-sm">
        <p class="mb-0"><strong>Nenhum assunto encontrado ${state.buscaTodasSeries ? 'nas séries' : `no ${esc(nomeSerie(serie))}`} para "${esc(state.buscaTermo)}".</strong></p>
        ${!state.buscaTodasSeries ? '<div><button type="button" class="btn btn-primario btn-sm" data-acao="buscar-todas-series">Buscar em todas as séries (6º–9º)</button></div>' : ''}
      </div>
    `;

    return `
      <div class="stack-lg">
        <div class="row">
          <a href="#/inicio" class="btn btn-secundario btn-icon" aria-label="Voltar">${ICONS.voltar}</a>
          <h1>Buscar assuntos</h1>
        </div>

        <div class="search-bar">
          ${ICONS.lupa}
          <input id="inp-busca-pagina" type="search" placeholder="Ex.: frações, célula, verbos, mapa..." value="${esc(state.buscaTermo)}" autofocus>
          ${state.buscaTermo ? '<button type="button" class="btn btn-ghost btn-sm" data-acao="limpar-busca">Limpar</button>' : ''}
        </div>

        <label class="switch-row card card-compact">
          <span class="small"><strong>Buscar em todas as séries (6º–9º ano)</strong></span>
          <input id="chk-todas-series" type="checkbox" ${state.buscaTodasSeries ? 'checked' : ''}>
        </label>

        <div class="stack">${cards}</div>
      </div>
    `;
  }

  function renderTarefas() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const diags = ultimoDiagnosticoPorAssunto();

    const pendentes = state.tarefas.filter((t) => !diags.has(t.assunto_id));
    const concluidas = state.tarefas.filter((t) => diags.has(t.assunto_id));
    const lista = state.tarefasTab === 'concluidas' ? concluidas : pendentes;

    const cards = lista.length ? lista.map((t) => {
      const a = buscarAssuntoPorId(t.assunto_id);
      const area = a ? Theme.AREAS_MAP[a.area] : null;
      const diag = diags.get(t.assunto_id);
      const titulo = t.titulo_extra || (a ? a.titulo : 'Atividade enviada pela escola');
      return `
        <article class="card-assunto ${!diag ? 'destaque' : ''}" style="--area-cor:${area ? area.cor : 'var(--escola-primaria)'};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">${esc(area ? area.curto : 'Atividade')} · ${t.bimestre}º Bimestre</span>
            ${diag
              ? `<span class="badge badge-ok">Concluída · ${diag.acertos}/${diag.total}</span>`
              : (t.prazo ? `<span class="badge badge-warn">Vence ${API.formatarDataBR(t.prazo)}</span>` : '<span class="badge badge-adeq">Aberta</span>')}
          </div>
          <h3 class="h3">${esc(titulo)}</h3>
          ${a ? `<p class="xs muted mb-0">~${Number(a.minutos || 20)} min · ${(a.temas_aluno || []).slice(0, 2).map(esc).join(' · ')}</p>` : ''}
          ${a ? `<a href="#/assunto/${encodeURIComponent(a.id)}" class="btn ${diag ? 'btn-secundario' : 'btn-primario'} btn-sm btn-block mt-4">${diag ? 'Ver assunto' : 'Começar tarefa →'}</a>` : ''}
        </article>
      `;
    }).join('') : `
      <div class="card-dashed text-center stack-sm">
        <div class="row" style="justify-content:center;"><span class="badge badge-ok">${ICONS.check} Tudo em dia</span></div>
        <p class="small muted mb-0">Tudo em dia por aqui! Você pode explorar qualquer matéria no seu ritmo.</p>
        <div><a href="#/materias" class="btn btn-secundario btn-sm">Ir para Matérias</a></div>
      </div>
    `;

    return `
      <div class="stack-lg">
        <div class="row-between">
          <div>
            <div class="eyebrow">Enviadas pelos professores</div>
            <h1>Minhas Tarefas</h1>
          </div>
          <span class="badge badge-warn">${pendentes.length} aberta${pendentes.length === 1 ? '' : 's'}</span>
        </div>

        <div class="segmented segmented-2" role="tablist">
          <button type="button" role="tab" class="seg-btn ${state.tarefasTab === 'pendentes' ? 'ativo' : ''}" data-acao="tarefas-tab" data-tab="pendentes">Pendentes (${pendentes.length})</button>
          <button type="button" role="tab" class="seg-btn ${state.tarefasTab === 'concluidas' ? 'ativo' : ''}" data-acao="tarefas-tab" data-tab="concluidas">Concluídas (${concluidas.length})</button>
        </div>

        <div class="stack">${cards}</div>
      </div>
    `;
  }

  function renderBoletim() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const serie = serieDoAluno();
    const diags = ultimoDiagnosticoPorAssunto();

    const valores = [...diags.values()];
    const somaAc = valores.reduce((acc, d) => acc + Number(d.acertos || 0), 0);
    const somaTot = valores.reduce((acc, d) => acc + Number(d.total || 0), 0);
    const media = somaTot > 0 ? Math.round((somaAc / somaTot) * 100) : null;
    const faixaMedia = media !== null ? Theme.faixaPorPercentual(media) : null;

    const barras = Theme.AREAS_BNCC.map((area) => {
      const assuntos = assuntosFiltrados(serie, state.bimestre, area.id);
      const diagArea = assuntos.map((a) => diags.get(a.id)).filter(Boolean);
      const ac = diagArea.reduce((s, d) => s + Number(d.acertos || 0), 0);
      const tot = diagArea.reduce((s, d) => s + Number(d.total || 0), 0);
      const pct = tot > 0 ? Math.round((ac / tot) * 100) : null;
      const faixa = pct !== null ? Theme.faixaPorPercentual(pct) : null;
      return `
        <div class="stack-sm">
          <div class="row-between">
            <strong class="small">${esc(area.nome)}</strong>
            <span class="xs" style="font-weight:800;">${pct !== null ? `${pct}% · ${esc(faixa.curto)}` : 'A iniciar'}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct !== null ? pct : 0}%; --fill-cor:${area.cor};"></div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="stack-lg">
        <div>
          <div class="eyebrow">Evolução · ${esc(nomeSerie(serie))}</div>
          <h1>Meu Boletim</h1>
        </div>

        ${renderBarraBimestres()}

        <section class="card-escuro stack-sm">
          <div class="eyebrow">Média geral nos assuntos concluídos</div>
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="kpi-val">${media !== null ? `${media}%` : '—'}</span>
            ${faixaMedia ? `<span class="badge ${faixaMedia.classe}">${esc(faixaMedia.rotulo)}</span>` : '<span class="badge">Comece um assunto</span>'}
          </div>
          <div class="xs muted">${valores.length} assunto${valores.length === 1 ? '' : 's'} concluído${valores.length === 1 ? '' : 's'} até agora.</div>
        </section>

        <section class="card stack">
          <h2 class="h2">Desempenho por matéria (${state.bimestre}º Bim)</h2>
          ${barras}
        </section>

        <section class="card-dashed stack-sm">
          <h3 class="h3">Conquistas do ${state.bimestre}º Bimestre</h3>
          <div class="small muted">${valores.length ? `Você já concluiu ${valores.length} assunto${valores.length === 1 ? '' : 's'}. Continue firme!` : 'Quando você concluir seu primeiro assunto e diagnóstico, seu progresso aparecerá aqui.'}</div>
        </section>
      </div>
    `;
  }

  function render() {
    const app = getApp();
    if (!app) return;
    const rota = parseRoute();

    if (!state.sessao && rota.name !== 'login') {
      irPara('login');
      return;
    }

    if (rota.name === 'login') {
      app.innerHTML = renderLogin();
      bindLoginEvents();
      return;
    }

    let body = '';
    if (rota.name === 'inicio') body = renderInicio();
    else if (rota.name === 'materias') body = renderMaterias();
    else if (rota.name === 'materia') body = renderMateria(rota.area);
    else if (rota.name === 'assunto') body = renderAssunto(rota.id);
    else if (rota.name === 'buscar') body = renderBuscar();
    else if (rota.name === 'tarefas') body = renderTarefas();
    else if (rota.name === 'boletim') body = renderBoletim();

    app.innerHTML = renderShell(rota.name, body);
    bindShellEvents();
  }

  function bindLoginEvents() {
    document.querySelectorAll('[data-acao="login-tab"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.loginTab = btn.dataset.tab;
        render();
      });
    });

    const btnCont = document.querySelector('[data-acao="continuar-aluno"]');
    if (btnCont) {
      btnCont.addEventListener('click', async () => {
        state.bimestre = lerBimestreSalvo();
        irPara('inicio');
        await carregarDadosAluno();
      });
    }

    const btnTrocar = document.querySelector('[data-acao="trocar-aluno"]');
    if (btnTrocar) {
      btnTrocar.addEventListener('click', async () => {
        await API.logout('aluno');
        state.sessao = null;
        state.tarefas = [];
        state.diagnosticos = [];
        state.deltasSet = new Set();
        render();
      });
    }

    const btnVer = document.querySelector('[data-acao="toggle-senha"]');
    const inpSenha = document.getElementById('inp-senha');
    if (btnVer && inpSenha) {
      btnVer.addEventListener('click', () => {
        const show = inpSenha.type === 'password';
        inpSenha.type = show ? 'text' : 'password';
        btnVer.textContent = show ? 'Ocultar' : 'Ver';
      });
    }

    const inpSlug = document.getElementById('inp-slug');
    if (inpSlug) {
      inpSlug.addEventListener('change', async () => {
        const novo = API.normalizarSlug(inpSlug.value);
        if (novo && novo !== state.slug) {
          await carregarBranding(novo);
          render();
          const f = document.getElementById('inp-usuario');
          if (f) f.focus();
        }
      });
    }

    const form = document.getElementById('form-login-aluno');
    if (form) {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const erroEl = document.getElementById('login-erro');
        const btn = document.getElementById('btn-entrar-aluno');
        const slug = API.normalizarSlug(document.getElementById('inp-slug').value);
        const usuario = document.getElementById('inp-usuario').value.trim();
        const senha = document.getElementById('inp-senha').value;

        erroEl.classList.add('hidden');
        if (!slug || !usuario || !senha) {
          erroEl.textContent = 'Preencha o código da escola, seu usuário e a senha.';
          erroEl.classList.remove('hidden');
          return;
        }

        btn.disabled = true;
        btn.textContent = 'Entrando...';
        try {
          const sessao = await API.loginAluno(slug, usuario, senha);
          state.sessao = sessao;
          state.slug = sessao.escola.slug;
          state.escola = Theme.aplicarTemaEscola(sessao.escola);
          state.bimestre = lerBimestreSalvo();
          API.toast(`Bem-vindo(a), ${primeiroNome(sessao.user.nome)}!`, 'ok');
          irPara('inicio');
          await carregarDadosAluno();
        } catch (err) {
          erroEl.textContent = err && err.message ? err.message : 'Não foi possível entrar agora.';
          erroEl.classList.remove('hidden');
          btn.disabled = false;
          btn.textContent = 'Entrar nos estudos →';
        }
      });
    }
  }

  function bindShellEvents() {
    document.querySelectorAll('[data-acao="bimestre"]').forEach((btn) => {
      btn.addEventListener('click', () => salvarBimestre(Number(btn.dataset.bimestre)));
    });

    const btnSair = document.querySelector('[data-acao="sair"]');
    if (btnSair) {
      btnSair.addEventListener('click', async () => {
        await API.logout('aluno');
        state.sessao = null;
        state.tarefas = [];
        state.diagnosticos = [];
        state.deltasSet = new Set();
        irPara('login');
      });
    }

    const btnReload = document.querySelector('[data-acao="recarregar-dados"]');
    if (btnReload) btnReload.addEventListener('click', carregarDadosAluno);

    document.querySelectorAll('[data-acao="tarefas-tab"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tarefasTab = btn.dataset.tab;
        render();
      });
    });

    const formAtalho = document.getElementById('form-atalho-busca');
    if (formAtalho) {
      formAtalho.addEventListener('submit', (ev) => {
        ev.preventDefault();
        state.buscaTermo = document.getElementById('inp-atalho-busca').value;
        irPara('buscar');
      });
    }

    const inpBusca = document.getElementById('inp-busca-pagina');
    if (inpBusca) {
      inpBusca.addEventListener('input', () => {
        const pos = inpBusca.selectionStart;
        state.buscaTermo = inpBusca.value;
        render();
        const novo = document.getElementById('inp-busca-pagina');
        if (novo) {
          novo.focus();
          try { novo.setSelectionRange(pos, pos); } catch {}
        }
      });
    }

    const btnLimpar = document.querySelector('[data-acao="limpar-busca"]');
    if (btnLimpar) {
      btnLimpar.addEventListener('click', () => {
        state.buscaTermo = '';
        render();
      });
    }

    const chkTodas = document.getElementById('chk-todas-series');
    if (chkTodas) {
      chkTodas.addEventListener('change', () => {
        state.buscaTodasSeries = chkTodas.checked;
        render();
      });
    }

    const btnTodas = document.querySelector('[data-acao="buscar-todas-series"]');
    if (btnTodas) {
      btnTodas.addEventListener('click', () => {
        state.buscaTodasSeries = true;
        render();
      });
    }
  }

  async function init() {
    API.registrarSW();
    API.iniciarBannerOffline();

    if (state.sessao && state.sessao.escola) {
      state.escola = Theme.aplicarTemaEscola(state.sessao.escola);
      state.slug = state.sessao.escola.slug;
      state.bimestre = lerBimestreSalvo();
    }

    window.addEventListener('hashchange', render);
    render();

    await carregarBranding(state.slug);
    if (state.sessao && parseRoute().name !== 'login') {
      await carregarDadosAluno();
    } else {
      render();
    }
  }

  init();
})();
