/* Área do Aluno — Shell White-Label Mobile-First + Motor de Estudo (Etapa 3)
   REGRA INEGOCIÁVEL: ZERO códigos BNCC (EF07MA01) ou IDs internos (ef07-mat-b1-01)
   visíveis em qualquer tela do aluno ou no resumo WhatsApp para pais.
   Versão: 0.5.3 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;
  const Estudo = window.PromoverEstudo;
  const esc = API.escapeHtml;

  const TEMAS_POPULARES = [
    'Frações',
    'Números inteiros',
    'Regra dos sinais',
    'Verbos',
    'Células',
    'Simple Past'
  ];

  const state = {
    slug: Theme.lerSlugUrl(),
    escola: null,
    brandingOk: false,
    brandingErro: '',
    sessao: API.getSessao('aluno'),
    mapa: null,
    tarefas: [],
    diagnosticos: [],
    deltasMap: new Map(),
    progresso: { v: 1, assuntos: {}, dias_ativos: [], recentes: [], diag_pendentes: [] },
    fonteEscala: 100,
    assuntoCarregado: { id: null, doc: null, temDelta: false, deltaVersao: 0, carregando: false, erro: '' },
    qIndice: 0,
    qIndiceAssunto: null,
    revisaoIdx: 0,
    revisaoAssunto: null,
    revisaoResp: {},
    celebracaoNivel: '',
    salvandoDiag: false,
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
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    lamp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z"/></svg>',
    print: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>'
  };

  const IMERSIVAS = new Set(['teoria', 'questoes', 'diagnostico', 'revisar-erros']);

  function getApp() {
    return document.getElementById('app');
  }

  function aplicarEscalaFonte(escala) {
    state.fonteEscala = Estudo.setFonteEscala(state.sessao, escala);
    document.documentElement.style.setProperty('--leitura-escala', String(state.fonteEscala / 100));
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
    if (!parts.length) return state.sessao ? { name: 'inicio' } : { name: 'login' };
    if (parts[0] === 'login') return { name: 'login' };
    if (parts[0] === 'inicio') return { name: 'inicio' };
    if (parts[0] === 'materias') return { name: 'materias' };
    if (parts[0] === 'materia' && parts[1]) return { name: 'materia', area: parts[1] };
    if (parts[0] === 'assunto' && parts[1]) {
      if (parts[2] === 'teoria') return { name: 'teoria', id: parts[1] };
      if (parts[2] === 'questoes') return { name: 'questoes', id: parts[1] };
      if (parts[2] === 'diagnostico') return { name: 'diagnostico', id: parts[1] };
      if (parts[2] === 'revisar-erros') return { name: 'revisar-erros', id: parts[1] };
      return { name: 'assunto', id: parts[1] };
    }
    if (parts[0] === 'buscar') return { name: 'buscar' };
    if (parts[0] === 'tarefas') return { name: 'tarefas' };
    if (parts[0] === 'boletim') return { name: 'boletim' };
    return { name: state.sessao ? 'inicio' : 'login' };
  }

  function irPara(rota) {
    window.location.hash = '#/' + rota.replace(/^\/+/, '');
  }

  function destacarTermoHtml(texto, termoBruto) {
    const limpo = Estudo.limparTextoAluno(texto);
    const termo = String(termoBruto || '').trim();
    if (!termo) return esc(limpo);
    const normTexto = API.normalizarBusca(limpo);
    const normTermo = API.normalizarBusca(termo);
    if (!normTermo) return esc(limpo);
    const idx = normTexto.indexOf(normTermo);
    if (idx < 0) return esc(limpo);
    return esc(limpo.slice(0, idx))
      + '<mark class="busca-destaque">' + esc(limpo.slice(idx, idx + normTermo.length)) + '</mark>'
      + esc(limpo.slice(idx + normTermo.length));
  }

  function tituloHabilidadePorCodigo(doc, codigo) {
    const habs = Array.isArray(doc && doc.habilidades_bncc) ? doc.habilidades_bncc : [];
    const found = habs.find((h) => h.codigo === codigo);
    return found ? Estudo.limparTextoAluno(found.titulo_aluno) : '';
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

  function carregarEstadoLocalDaSessao() {
    state.progresso = Estudo.carregarProgressoLocal(state.sessao);
    aplicarEscalaFonte(Estudo.getFonteEscala(state.sessao));
  }

  async function carregarDadosAluno() {
    if (!state.sessao || !state.sessao.user) return;
    carregarEstadoLocalDaSessao();
    state.carregandoDados = true;
    state.erroDados = '';
    render();

    try {
      const uid = state.sessao.user.user_id;
      const turmaId = state.sessao.user.turma_id;
      const escolaId = state.sessao.user.escola_id;

      const [mapa, tarefasRes, diagsRes, deltasRes, progSync] = await Promise.all([
        API.carregarMapaBNCC(),
        turmaId
          ? API.rest(
            `tarefas_turma?turma_id=eq.${encodeURIComponent(turmaId)}&visivel=eq.true&select=id,assunto_id,bimestre,titulo_extra,prazo,visivel,created_at&order=prazo.asc.nullslast`,
            {},
            'aluno'
          ).catch(() => [])
          : Promise.resolve([]),
        API.rest(
          `diagnosticos_assuntos?user_id=eq.${encodeURIComponent(uid)}&select=assunto_id,tentativa,acertos,total,faixa,por_nivel,por_habilidade,motivos_erro,concluido_em&order=concluido_em.desc`,
          {},
          'aluno'
        ).catch(() => []),
        escolaId
          ? API.rest(
            `conteudo_deltas?escola_id=eq.${encodeURIComponent(escolaId)}&select=assunto_id,versao`,
            {},
            'aluno'
          ).catch(() => [])
          : Promise.resolve([]),
        Estudo.sincronizarInicial(state.sessao).catch(() => state.progresso)
      ]);

      state.mapa = mapa;
      state.tarefas = Array.isArray(tarefasRes) ? tarefasRes : [];
      state.diagnosticos = Array.isArray(diagsRes) ? diagsRes : [];
      const dm = new Map();
      (Array.isArray(deltasRes) ? deltasRes : []).forEach((d) => dm.set(d.assunto_id, Number(d.versao || 1)));
      state.deltasMap = dm;
      state.progresso = Estudo.mesclarEstados(state.progresso, progSync);
      state.carregandoDados = false;
      state.erroDados = '';
    } catch {
      state.carregandoDados = false;
      state.erroDados = 'Ops! Não conseguimos carregar agora. Confira sua internet e tente de novo.';
    }
    render();
    const rota = parseRoute();
    if (['assunto', 'teoria', 'questoes', 'diagnostico', 'revisar-erros'].includes(rota.name)) {
      garantirAssuntoCarregado(rota.id);
    }
  }

  async function garantirAssuntoCarregado(assuntoId, forcar) {
    if (!assuntoId || !state.mapa) return;
    const versaoDelta = state.deltasMap.get(assuntoId) || 0;
    const mesmoAssunto = state.assuntoCarregado.id === assuntoId;
    const mesmaVersaoDelta = Number(state.assuntoCarregado.deltaVersao || 0) === Number(versaoDelta || 0);
    if (!forcar && mesmoAssunto && state.assuntoCarregado.carregando) {
      return;
    }
    if (!forcar && mesmoAssunto && state.assuntoCarregado.doc && mesmaVersaoDelta) {
      return;
    }
    const meta = buscarAssuntoPorId(assuntoId);
    if (!meta) {
      state.assuntoCarregado = { id: assuntoId, doc: null, temDelta: false, deltaVersao: 0, carregando: false, erro: 'Assunto não encontrado.' };
      render();
      return;
    }

    state.assuntoCarregado = { id: assuntoId, doc: null, temDelta: false, deltaVersao: versaoDelta, carregando: true, erro: '' };
    render();

    try {
      const escolaId = state.sessao && state.sessao.user ? state.sessao.user.escola_id : '';
      const escolaSlug = state.sessao && state.sessao.escola ? state.sessao.escola.slug : state.slug;
      const res = await Estudo.carregarAssuntoComDelta(meta, escolaId, escolaSlug, versaoDelta);
      state.assuntoCarregado = {
        id: assuntoId,
        doc: res.assunto,
        temDelta: res.temDelta,
        deltaVersao: res.deltaVersao,
        carregando: false,
        erro: ''
      };
      // Atualiza lista de recentes
      Estudo.registrarRecente(state.progresso, assuntoId);
      Estudo.salvarProgressoLocal(state.sessao, state.progresso, false);
    } catch (err) {
      state.assuntoCarregado = {
        id: assuntoId,
        doc: null,
        temDelta: false,
        deltaVersao: 0,
        carregando: false,
        erro: (err && err.message) || 'Não conseguimos abrir este assunto agora. Confira sua internet e tente novamente.'
      };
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

  function progAssuntoReadOnly(assuntoId) {
    return (state.progresso && state.progresso.assuntos && state.progresso.assuntos[assuntoId]) || null;
  }

  function contarErrosPendentesAssunto(assuntoId) {
    const p = progAssuntoReadOnly(assuntoId);
    if (!p || !p.ultimo_diag || !Array.isArray(p.ultimo_diag.erradas)) return 0;
    const sup = new Set(Array.isArray(p.revisao_superados) ? p.revisao_superados : []);
    return p.ultimo_diag.erradas.filter((qid) => !sup.has(qid)).length;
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

  // ===== Controle A- / A+ =====
  function renderFontCtrl() {
    const escIdx = Estudo.FONT_ESCALAS.indexOf(state.fonteEscala);
    return `
      <div class="font-ctrl nao-imprimir" role="group" aria-label="Tamanho do texto">
        <button type="button" class="font-btn" data-acao="fonte-menos" ${escIdx <= 0 ? 'disabled' : ''} aria-label="Diminuir texto">A-</button>
        <button type="button" class="font-btn" data-acao="fonte-mais" ${escIdx >= Estudo.FONT_ESCALAS.length - 1 ? 'disabled' : ''} aria-label="Aumentar texto">A+</button>
      </div>
    `;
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
    const escolaFixa = Theme.isEscolaFixa();

    const campoEscola = escolaFixa ? `
        <input id="inp-slug" name="slug" type="hidden" value="${esc(state.slug)}">
        <div class="escola-fixa-banner">
          <span class="xs muted"><strong>Acesso exclusivo da escola</strong></span>
          <span id="branding-status">${badgeEscola || `<span class="badge badge-adeq">${esc(escObj.nome)}</span>`}</span>
        </div>
    ` : `
        <div class="field">
          <div class="row-between">
            <label class="label" for="inp-slug">1. Código da escola</label>
            <span id="branding-status">${badgeEscola}</span>
          </div>
          <input id="inp-slug" name="slug" class="input" type="text" autocomplete="organization" autocapitalize="none" spellcheck="false" value="${esc(state.slug)}" placeholder="ex.: promover" required>
        </div>
    `;

    const formAluno = `
      <form id="form-login-aluno" class="stack" novalidate>
        ${campoEscola}

        <div class="field">
          <label class="label" for="inp-usuario">${escolaFixa ? '1' : '2'}. Usuário ou matrícula</label>
          <input id="inp-usuario" name="usuario" class="input" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ex.: ana.souza7a" required>
        </div>

        <div class="field">
          <label class="label" for="inp-senha">${escolaFixa ? '2' : '3'}. Senha ou PIN</label>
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
        <a class="btn btn-escuro btn-block" href="${escolaFixa ? 'professor.html' : `professor.html?escola=${encodeURIComponent(state.slug)}`}">Painel do Professor →</a>
        <a class="btn btn-secundario btn-block" href="${escolaFixa ? 'escola.html' : `escola.html?escola=${encodeURIComponent(state.slug)}`}">Coordenação da Escola →</a>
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
    const modoImersivo = IMERSIVAS.has(rotaAtiva);
    const isAtivo = (n) => rotaAtiva === n
      || (n === 'materias' && ['materia', 'assunto', 'teoria', 'questoes', 'diagnostico', 'revisar-erros'].includes(rotaAtiva));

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
      <header class="topbar-aluno nao-imprimir">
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

      <main class="aluno-main ${modoImersivo ? 'modo-imersivo' : ''}">
        ${conteudoHtml}
        <footer class="app-footer nao-imprimir">
          ${Theme.renderPoweredBy(escObj)}
        </footer>
      </main>

      ${modoImersivo ? '' : `
        <nav class="bottom-nav nao-imprimir" aria-label="Menu inferior">
          ${navItemMobile('inicio', 'Início', ICONS.inicio)}
          ${navItemMobile('materias', 'Matérias', ICONS.materias)}
          ${navItemMobile('tarefas', 'Tarefas', ICONS.tarefas)}
          ${navItemMobile('boletim', 'Boletim', ICONS.boletim)}
        </nav>
      `}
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

  function renderSkeletonAluno(texto) {
    return `
      <div class="stack" aria-busy="true">
        <div class="small muted"><strong>${esc(texto || 'Preparando seus estudos…')}</strong></div>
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

  function renderErroAluno(msg, retryAcao) {
    return `
      <div class="erro-card stack-sm" role="alert">
        <strong>${esc(msg || state.erroDados)}</strong>
        <div class="row-wrap">
          <button type="button" class="btn btn-secundario btn-sm" data-acao="${retryAcao || 'recarregar-dados'}">Tentar novamente</button>
          <a href="#/materias" class="btn btn-ghost btn-sm">Ir para Matérias</a>
        </div>
      </div>
    `;
  }

  // ===== Início =====
  function renderInicio() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    if (state.erroDados && !state.mapa) return renderErroAluno();

    const serie = serieDoAluno();
    const diags = ultimoDiagnosticoPorAssunto();
    const assuntosBim = assuntosFiltrados(serie, state.bimestre);
    const feitosBim = assuntosBim.filter((a) => diags.has(a.id)).length;
    const pctBim = assuntosBim.length ? Math.round((feitosBim / assuntosBim.length) * 100) : 0;

    const tarefaDestaque = state.tarefas.find((t) => !diags.has(t.assunto_id)) || null;
    const assuntoTarefa = tarefaDestaque ? buscarAssuntoPorId(tarefaDestaque.assunto_id) : null;
    const areaTarefa = assuntoTarefa ? Theme.AREAS_MAP[assuntoTarefa.area] : null;

    const cardTarefa = tarefaDestaque && assuntoTarefa ? `
      <section class="card stack-sm">
        <div class="row-between" style="flex-wrap:wrap;">
          <span class="eyebrow">Tarefa da semana · ${esc(areaTarefa ? areaTarefa.curto : '')}</span>
          ${tarefaDestaque.prazo ? `<span class="badge badge-warn">Prazo: ${API.formatarDataBR(tarefaDestaque.prazo)}</span>` : '<span class="badge badge-adeq">Em aberto</span>'}
        </div>
        <h2 class="h2">${esc(Estudo.limparTextoAluno(tarefaDestaque.titulo_extra || assuntoTarefa.titulo))}</h2>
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
    const bannerSenha = state.sessao && state.sessao.user && state.sessao.user.precisa_trocar_senha ? `
      <div class="card-aviso row-between" style="flex-wrap:wrap; gap:8px;">
        <span class="small"><strong>Dica de segurança:</strong> você entrou com uma senha temporária. Que tal criar uma senha pessoal?</span>
        <button type="button" class="btn btn-primario btn-sm" data-acao="trocar-senha">Criar minha senha</button>
      </div>
    ` : '';

    return `
      <div class="stack-lg">
        ${bannerSenha}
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

  // ===== Matérias =====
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

  // ===== Lista de Assuntos da Matéria (4 estados reais — Prancha 12 tela 2) =====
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
      const prog = progAssuntoReadOnly(a.id);
      const tarefa = state.tarefas.find((t) => t.assunto_id === a.id);
      const seloDelta = state.deltasMap.has(a.id) ? '<span class="badge selo-escola">Escola</span>' : '';
      const temas = (a.temas_aluno || []).slice(0, 3).map((t) => `<span class="chip chip-suave">${esc(Estudo.limparTextoAluno(t))}</span>`).join('');
      const errosPend = contarErrosPendentesAssunto(a.id);
      const respCount = prog && prog.respostas ? Object.keys(prog.respostas).length : 0;

      let estadoLabel = 'Disponível';
      let badgeTopo = '<span class="badge">Disponível</span>';
      let acaoHtml = `<a href="#/assunto/${encodeURIComponent(a.id)}" class="btn btn-secundario btn-sm">Começar →</a>`;
      let classeDestaque = tarefa ? 'destaque' : '';
      let bordaCor = area.cor;

      if (diag) {
        const pctDiag = diag.total ? Math.round((diag.acertos / diag.total) * 100) : 0;
        const faixa = Theme.faixaPorPercentual(pctDiag) || Theme.FAIXAS_SAEB[diag.faixa] || Theme.FAIXAS_SAEB[3];
        if (errosPend > 0 && faixa.id <= 2) {
          estadoLabel = 'Revisar';
          bordaCor = '#E8A33D';
          badgeTopo = `<span class="badge ${faixa.classe}">${esc(faixa.curto)} · ${pctDiag}%</span>`;
          acaoHtml = `<a href="#/assunto/${encodeURIComponent(a.id)}/revisar-erros" class="btn btn-secundario btn-sm">Refazer ${errosPend} erro${errosPend === 1 ? '' : 's'} ›</a>`;
        } else {
          estadoLabel = 'Concluído';
          bordaCor = '#2BA36B';
          badgeTopo = `<span class="badge ${faixa.classe}">✓ ${esc(faixa.curto)} · ${pctDiag}%</span>`;
          acaoHtml = `<a href="#/assunto/${encodeURIComponent(a.id)}/diagnostico" class="btn btn-secundario btn-sm">Ver diagnóstico ›</a>`;
        }
      } else if (respCount > 0 || (prog && prog.teoria_lidos && prog.teoria_lidos.length > 0)) {
        estadoLabel = 'Em andamento';
        classeDestaque = 'destaque';
        badgeTopo = `<span class="badge badge-warn">${respCount ? `${respCount} respondida${respCount === 1 ? '' : 's'}` : 'Em leitura'}</span>`;
        acaoHtml = `<a href="#/assunto/${encodeURIComponent(a.id)}/${respCount ? 'questoes' : 'teoria'}" class="btn btn-primario btn-sm">Continuar assunto →</a>`;
      } else if (tarefa) {
        classeDestaque = 'destaque';
        badgeTopo = '<span class="badge badge-warn">Tarefa</span>';
        acaoHtml = `<a href="#/assunto/${encodeURIComponent(a.id)}" class="btn btn-primario btn-sm">Abrir tarefa →</a>`;
      }

      return `
        <article class="card-assunto ${classeDestaque}" style="--area-cor:${bordaCor};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Assunto ${idx + 1} · ${estadoLabel}</span>
            <div class="row-wrap">
              ${tarefa && diag ? '<span class="badge badge-warn">Tarefa</span>' : ''}
              ${seloDelta}
              ${badgeTopo}
            </div>
          </div>
          <a href="#/assunto/${encodeURIComponent(a.id)}"><h3 class="h3">${esc(Estudo.limparTextoAluno(a.titulo))}</h3></a>
          <div class="row-wrap">${temas}</div>
          <div class="row-between mt-4" style="flex-wrap:wrap;">
            <span class="xs muted">${diag ? `${diag.acertos} de ${diag.total} acertos` : `~${Number(a.minutos || 20)} min · 15 questões`}</span>
            ${acaoHtml}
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
            <span class="small"><strong>Seu ritmo no ${state.bimestre}º Bimestre</strong></span>
            <span class="mono small"><strong>${feitos}/${assuntos.length} (${pct}%)</strong></span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%; --fill-cor:${area.cor};"></div></div>
        </div>

        <div class="stack">${cards}</div>
      </div>
    `;
  }

  // ===== Abertura do Assunto (#/assunto/:id — Prancha 12 tela 3) =====
  function renderAssunto(assuntoId) {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const meta = buscarAssuntoPorId(assuntoId);
    if (!meta) return renderErroAluno('Assunto não encontrado.');

    const area = Theme.AREAS_MAP[meta.area] || { nome: 'Matéria', curto: 'Matéria', cor: '#3D5A98' };
    const carregado = state.assuntoCarregado.id === assuntoId ? state.assuntoCarregado : null;
    const doc = carregado ? carregado.doc : null;
    const temDelta = Boolean((carregado && carregado.temDelta) || state.deltasMap.has(assuntoId));
    const diagRemoto = ultimoDiagnosticoPorAssunto().get(assuntoId);
    const prog = progAssuntoReadOnly(assuntoId);
    const tarefa = state.tarefas.find((t) => t.assunto_id === assuntoId);

    const numPartes = doc && Array.isArray(doc.teoria) ? doc.teoria.length : 3;
    const numQuestoes = doc && Array.isArray(doc.questoes) ? doc.questoes.length : 15;
    const respCount = prog && prog.respostas ? Object.keys(prog.respostas).length : 0;
    const errosPend = contarErrosPendentesAssunto(assuntoId);

    const objetivosHtml = doc && Array.isArray(doc.habilidades_bncc) && doc.habilidades_bncc.length
      ? doc.habilidades_bncc.map((h) => `
          <div class="hab-item-abertura">
            <span class="hab-check-ico" aria-hidden="true">${ICONS.check}</span>
            <div>
              <strong>${esc(Estudo.limparTextoAluno(h.titulo_aluno))}</strong>
              <div class="small muted">${esc(Estudo.limparTextoAluno(h.descricao_aluno))}</div>
            </div>
          </div>
        `).join('')
      : (meta.temas_aluno || []).map((t) => `
          <div class="hab-item-abertura">
            <span class="hab-check-ico" aria-hidden="true">${ICONS.check}</span>
            <div><strong>${esc(Estudo.limparTextoAluno(t))}</strong></div>
          </div>
        `).join('');

    const prereqIds = (doc && doc.prereqs) || meta.prereqs || [];
    const prereqs = Estudo.resolverPrereqs(prereqIds, state.mapa);
    const prereqHtml = prereqs.length ? `
      <div class="prereq-card">
        <div class="eyebrow">Antes de começar (opcional)</div>
        ${prereqs.map((pr) => `
          <div class="prereq-row">
            <div style="min-width:0; flex:1;">
              <strong class="small">${esc(pr.titulo)}</strong>
              <div class="xs muted">${esc(pr.serieNome)} · ${esc(pr.bimestre)}º Bimestre</div>
            </div>
            <a href="#/assunto/${encodeURIComponent(pr.id)}" class="btn btn-secundario btn-sm">Revisar</a>
          </div>
        `).join('')}
      </div>
    ` : '';

    const erroLoad = carregado && carregado.erro
      ? `<div class="erro-card stack-sm"><strong>${esc(carregado.erro)}</strong><div><button type="button" class="btn btn-secundario btn-sm" data-acao="recarregar-assunto" data-id="${esc(assuntoId)}">Tentar novamente</button></div></div>`
      : '';

    const ctaQuestoesLabel = diagRemoto && errosPend > 0
      ? `Já estudei em sala · Refazer ${numQuestoes} questões`
      : (respCount > 0 && respCount < numQuestoes
        ? `Continuar questões (${respCount}/${numQuestoes})`
        : `Já estudei em sala · Ir às ${numQuestoes} questões`);

    let blocoDiagAnterior = '';
    if (diagRemoto) {
      const pct = diagRemoto.total ? Math.round((diagRemoto.acertos / diagRemoto.total) * 100) : 0;
      const faixa = Theme.faixaPorPercentual(pct) || Theme.FAIXAS_SAEB[diagRemoto.faixa] || Theme.FAIXAS_SAEB[1];
      blocoDiagAnterior = `
        <div class="card card-compact row-between" style="flex-wrap:wrap;">
          <div class="stack-sm" style="gap:2px;">
            <span class="eyebrow">Último resultado</span>
            <span class="badge ${faixa.classe}">${diagRemoto.acertos}/${diagRemoto.total} (${pct}%) · ${esc(faixa.rotulo)}</span>
          </div>
          <div class="row-wrap">
            ${errosPend > 0 ? `<a href="#/assunto/${encodeURIComponent(assuntoId)}/revisar-erros" class="btn btn-secundario btn-sm">Refazer erros</a>` : ''}
            <a href="#/assunto/${encodeURIComponent(assuntoId)}/diagnostico" class="btn btn-secundario btn-sm">Ver diagnóstico</a>
          </div>
        </div>
      `;
    }

    return `
      <div class="stack-lg">
        <div class="row-between">
          <a href="#/materia/${encodeURIComponent(meta.area)}" class="btn btn-ghost btn-sm" style="padding-left:4px;">${ICONS.voltar}<span>Voltar para ${esc(area.curto)}</span></a>
          <span class="eyebrow">${meta.bimestre}º BIM</span>
        </div>

        ${erroLoad}

        <section class="card stack" style="border-top:6px solid ${area.cor};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">${esc(area.nome)} · ${esc(nomeSerie(meta.serie))}</span>
            <div class="row-wrap">
              ${tarefa ? `<span class="badge badge-warn">Tarefa${tarefa.prazo ? ` · ${API.formatarDataBR(tarefa.prazo)}` : ''}</span>` : ''}
              ${temDelta ? '<span class="badge selo-escola">Personalizado pela escola</span>' : ''}
            </div>
          </div>

          <h1>${esc(Estudo.limparTextoAluno((doc && doc.titulo) || meta.titulo))}</h1>
          ${doc && doc.subtitulo ? `<p class="small muted mb-0">${esc(Estudo.limparTextoAluno(doc.subtitulo))}</p>` : ''}

          <div class="row-wrap">
            <span class="chip chip-suave">~${Number((doc && doc.minutos) || meta.minutos || 20)} min</span>
            <span class="chip chip-suave">${numPartes} partes</span>
            <span class="chip chip-adeq badge-adeq">${numQuestoes} questões</span>
          </div>
        </section>

        ${blocoDiagAnterior}

        <section class="card stack">
          <div class="eyebrow">O que você vai aprender aqui</div>
          <div class="stack">${objetivosHtml}</div>
        </section>

        ${prereqHtml}

        <div class="cta-sticky-mobile">
          <a href="#/assunto/${encodeURIComponent(assuntoId)}/teoria" class="btn btn-primario btn-block">Começar pela Teoria e Dicas →</a>
          <a href="#/assunto/${encodeURIComponent(assuntoId)}/questoes" class="btn btn-secundario btn-block">${esc(ctaQuestoesLabel)}</a>
        </div>
      </div>
    `;
  }

  // ===== Teoria + SVG + Dicas (#/assunto/:id/teoria — Pranchas 10 & 04) =====
  function renderTeoria(assuntoId) {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const meta = buscarAssuntoPorId(assuntoId);
    if (!meta) return renderErroAluno('Assunto não encontrado.');
    const carregado = state.assuntoCarregado.id === assuntoId ? state.assuntoCarregado : null;
    if (!carregado || carregado.carregando) return renderSkeletonAluno('Abrindo teoria e ilustrações…');
    if (carregado.erro || !carregado.doc) return renderErroAluno(carregado.erro || 'Não foi possível carregar este assunto.', 'recarregar-assunto');

    const doc = carregado.doc;
    const area = Theme.AREAS_MAP[doc.area] || { nome: 'Matéria', curto: 'Matéria', cor: '#3D5A98' };
    const prog = progAssuntoReadOnly(assuntoId);
    const lidos = new Set((prog && Array.isArray(prog.teoria_lidos)) ? prog.teoria_lidos : []);
    const teoria = Array.isArray(doc.teoria) ? doc.teoria : [];
    const dicas = Array.isArray(doc.dicas) ? doc.dicas : [];
    const pctLeitura = teoria.length ? Math.round((lidos.size / teoria.length) * 100) : 0;

    const questoes = Array.isArray(doc.questoes) ? doc.questoes : [];
    const nBas = questoes.filter((q) => Number(q.nivel) === 1).length;
    const nInt = questoes.filter((q) => Number(q.nivel) === 2).length;
    const nDes = questoes.filter((q) => Number(q.nivel) === 3).length;
    const respCount = prog && prog.respostas ? Object.keys(prog.respostas).length : 0;

    const blocosHtml = teoria.map((b, idx) => {
      const estaLido = lidos.has(b.id);
      const htmlSeguro = Estudo.sanitizarHtml(Estudo.limparTextoAluno(b.html || ''));
      const svgSeguro = b.svg ? Estudo.sanitizarSvg(b.svg) : '';
      const imgsExtras = Array.isArray(b.imagens_extras) ? b.imagens_extras : [];

      return `
        <article class="teoria-bloco ${estaLido ? 'lido' : ''}" id="bloco-${esc(b.id)}">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="row" style="min-width:0; flex:1;">
              <span class="teoria-num">${idx + 1}</span>
              <h2 class="h2" style="font-size:1.08rem;">${esc(Estudo.limparTextoAluno(b.titulo))}</h2>
            </div>
            <div class="row-wrap">
              ${b._editado ? '<span class="badge selo-escola">Editado</span>' : ''}
              <span class="xs muted">Parte ${idx + 1} de ${teoria.length}</span>
            </div>
          </div>

          <div class="teoria-corpo">${htmlSeguro}</div>

          ${svgSeguro ? `<div class="svg-box">${svgSeguro}</div>` : ''}

          ${imgsExtras.map((img) => `
            <figure class="img-extra-fig">
              <img src="${esc(img.url)}" alt="${esc(img.legenda || 'Imagem da escola')}" loading="lazy">
              ${img.legenda ? `<figcaption>${esc(Estudo.limparTextoAluno(img.legenda))}</figcaption>` : ''}
            </figure>
          `).join('')}

          <div class="guarde-box">
            <span class="guarde-pill">Guarde isso!</span>
            <div>${Estudo.renderTextoComFracoes(b.guarde || '')}</div>
          </div>

          <div class="row-between" style="flex-wrap:wrap;">
            <button type="button" class="btn ${estaLido ? 'btn-sucesso' : 'btn-secundario'} btn-sm" data-acao="toggle-lido" data-id="${esc(assuntoId)}" data-bloco="${esc(b.id)}">
              ${estaLido ? '✓ Parte lida' : 'Marcar parte como lida'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    const dicasHtml = dicas.map((d, i) => `
      <div class="dica-item">
        <strong>${i + 1}. ${Estudo.renderTextoComFracoes(d.titulo)}</strong>
        <p>${Estudo.renderTextoComFracoes(d.texto)}</p>
      </div>
    `).join('');

    const chipsHab = (doc.habilidades_bncc || []).map((h) => `<span class="chip chip-suave">${esc(Estudo.limparTextoAluno(h.titulo_aluno))}</span>`).join('');

    return `
      <div class="stack-lg">
        <div class="study-topbar nao-imprimir">
          <a href="#/assunto/${encodeURIComponent(assuntoId)}" class="btn btn-secundario btn-icon" aria-label="Voltar para abertura">${ICONS.voltar}</a>
          <div class="study-stepper" aria-label="Etapas do assunto">
            <span class="step-pill ativo">1. Teoria</span>
            <a href="#/assunto/${encodeURIComponent(assuntoId)}/questoes" class="step-pill">2. ${questoes.length} Q</a>
            <span class="step-pill">3. Diagn.</span>
          </div>
          ${renderFontCtrl()}
        </div>

        <section class="card card-compact stack-sm" style="border-top:5px solid ${area.cor};">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="row-wrap">
              <span class="eyebrow">${esc(nomeSerie(doc.serie))} · ${esc(area.curto)} · ${doc.bimestre}º Bim</span>
              ${carregado.temDelta ? '<span class="badge selo-escola">Personalizado pela escola</span>' : ''}
            </div>
            <span class="xs mono"><strong>${lidos.size}/${teoria.length} blocos</strong></span>
          </div>
          <h1 style="font-size:clamp(1.25rem,4vw,1.65rem);">${esc(Estudo.limparTextoAluno(doc.titulo))}</h1>
          <div class="row-wrap">${chipsHab}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pctLeitura}%; --fill-cor:${area.cor};"></div></div>
        </section>

        <div class="estudo-layout">
          <div class="stack-lg">${blocosHtml}</div>

          <aside class="estudo-aside-col">
            <section class="card stack-sm" id="dicas-rapidas">
              <div class="row">
                <span class="area-icon" style="--area-cor:#B57B00; background:var(--warn-bg); color:var(--warn-fg); border-color:#B57B00;">${ICONS.lamp}</span>
                <div>
                  <h2 class="h2" style="font-size:1.05rem;">Dicas rápidas</h2>
                  <div class="xs muted">Atalhos e pegadinhas comuns</div>
                </div>
              </div>
              <div class="stack-sm mt-4">${dicasHtml}</div>
            </section>

            <section class="card stack-sm">
              <div class="eyebrow">Próxima etapa</div>
              <h2 class="h2" style="font-size:1.08rem;">Pronto para testar?</h2>
              <p class="small muted mb-0">Alternativas fixas A–D com explicação passo a passo na hora. Você pode pausar e continuar depois!</p>
              <div class="niveis-resumo-grid">
                <div class="nivel-mini badge-ok"><strong>${nBas}</strong>Básicas</div>
                <div class="nivel-mini badge-adeq"><strong>${nInt}</strong>Intermed.</div>
                <div class="nivel-mini badge-desafio"><strong>${nDes}</strong>Desafio</div>
              </div>
              <a href="#/assunto/${encodeURIComponent(assuntoId)}/questoes" class="btn btn-primario btn-block mt-4">
                ${respCount > 0 && respCount < questoes.length ? `Continuar questões (${respCount}/${questoes.length}) →` : `Começar ${questoes.length} questões →`}
              </a>
            </section>
          </aside>
        </div>
      </div>
    `;
  }

  // ===== Motor das 15 Questões (#/assunto/:id/questoes — Pranchas 10 tela 3 & 05) =====
  function renderQuestoes(assuntoId) {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const meta = buscarAssuntoPorId(assuntoId);
    if (!meta) return renderErroAluno('Assunto não encontrado.');
    const carregado = state.assuntoCarregado.id === assuntoId ? state.assuntoCarregado : null;
    if (!carregado || carregado.carregando) return renderSkeletonAluno('Preparando as questões…');
    if (carregado.erro || !carregado.doc) return renderErroAluno(carregado.erro || 'Não foi possível carregar as questões.', 'recarregar-assunto');

    const doc = carregado.doc;
    const questoes = Array.isArray(doc.questoes) ? doc.questoes : [];
    if (!questoes.length) return renderErroAluno('Nenhuma questão disponível neste assunto ainda.');

    const prog = Estudo.garantirProgAssunto(state.progresso, assuntoId);
    const respostas = prog.respostas || {};

    // Posiciona na primeira questão não respondida ao entrar ou recarregar a página
    if (state.qIndiceAssunto !== assuntoId) {
      state.qIndiceAssunto = assuntoId;
      state.celebracaoNivel = '';
      const primeiraPendente = questoes.findIndex((q) => !respostas[q.id]);
      state.qIndice = primeiraPendente >= 0 ? primeiraPendente : questoes.length - 1;
    }
    if (state.qIndice < 0) state.qIndice = 0;
    if (state.qIndice >= questoes.length) state.qIndice = questoes.length - 1;

    const q = questoes[state.qIndice];
    const resp = respostas[q.id] || null;
    const respondidasCount = questoes.filter((it) => Boolean(respostas[it.id])).length;
    const acertosCount = questoes.filter((it) => respostas[it.id] && respostas[it.id].correta).length;
    const todasRespondidas = respondidasCount >= questoes.length;
    const nivelInfo = Estudo.NIVEIS_INFO[Number(q.nivel)] || Estudo.NIVEIS_INFO[2];
    const habTitulo = tituloHabilidadePorCodigo(doc, q.habilidade);

    const numFmt = String(state.qIndice + 1).padStart(2, '0');
    const totFmt = String(questoes.length).padStart(2, '0');

    const dotsMobile = questoes.map((it, idx) => {
      const r = respostas[it.id];
      const cls = idx === state.qIndice ? 'atual' : (r ? (r.correta ? 'certa' : 'errada') : '');
      return `<span class="q-dot ${cls}" aria-hidden="true"></span>`;
    }).join('');

    const pillsDesktop = questoes.map((it, idx) => {
      const r = respostas[it.id];
      const cls = idx === state.qIndice ? 'atual' : (r ? (r.correta ? 'certa' : 'errada') : '');
      const podeIr = Boolean(r) || idx === state.qIndice || idx === questoes.findIndex((x) => !respostas[x.id]);
      return `<button type="button" class="q-pill-btn ${cls}" data-acao="ir-questao" data-idx="${idx}" ${podeIr ? '' : 'disabled'} aria-label="Questão ${idx + 1}">${String(idx + 1).padStart(2, '0')}</button>`;
    }).join('');

    // Alternativas fixas A, B, C, D — NUNCA embaralhar
    const qSvgSeguro = q.svg ? Estudo.sanitizarSvg(q.svg) : '';
    const altsHtml = Estudo.ALTS_ORDER.map((letra) => {
      const textoHtml = Estudo.renderTextoComFracoes((q.alternativas && q.alternativas[letra]) || '');
      let cls = '';
      let tag = '';
      if (resp) {
        if (letra === q.correta) {
          cls = 'alt-certa';
          tag = '<span class="alt-tag">✓ Certa</span>';
        } else if (letra === resp.marcada && !resp.correta) {
          cls = 'alt-errada';
          tag = '<span class="alt-tag">✕ Sua</span>';
        } else {
          cls = 'alt-neutra';
        }
      }
      return `
        <button type="button" class="alt-btn ${cls}" data-acao="responder-q" data-id="${esc(assuntoId)}" data-qid="${esc(q.id)}" data-letra="${letra}" ${resp ? 'disabled' : ''}>
          <span class="alt-letra">${letra}</span>
          <span class="alt-texto">${textoHtml}</span>
          ${tag}
        </button>
      `;
    }).join('');

    let feedbackHtml = '';
    if (resp) {
      if (resp.correta) {
        feedbackHtml = `
          <div class="feedback-box ok" role="status">
            <strong>★ Boa! Você acertou!</strong>
            <div class="mt-4">${Estudo.renderTextoComFracoes(q.comentario || '')}</div>
          </div>
        `;
      } else {
        const motivoAtual = resp.motivo || '';
        feedbackHtml = `
          <div class="feedback-box erro" role="status">
            <strong>Entenda o passo a passo:</strong>
            <div class="mt-4">${Estudo.renderTextoComFracoes(q.comentario || '')}</div>
          </div>
          <div class="motivo-box">
            <div class="small"><strong>Por que você acha que errou?</strong> <span class="xs muted">(opcional · 1 toque)</span></div>
            <div class="motivo-grid">
              ${Estudo.MOTIVOS_ERRO.map((m) => `
                <button type="button" class="motivo-btn ${motivoAtual === m.id ? 'ativo' : ''}" data-acao="marcar-motivo" data-id="${esc(assuntoId)}" data-qid="${esc(q.id)}" data-motivo="${m.id}">
                  ${motivoAtual === m.id ? '✓ ' : ''}${esc(m.label)}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }
    }

    const proxIdx = state.qIndice + 1 < questoes.length
      ? state.qIndice + 1
      : questoes.findIndex((x) => !respostas[x.id]);
    const ctaFooter = resp
      ? (todasRespondidas
        ? `<button type="button" class="btn btn-primario btn-block" id="btn-concluir-diag" data-acao="concluir-assunto" data-id="${esc(assuntoId)}" ${state.salvandoDiag ? 'disabled' : ''}>${state.salvandoDiag ? 'Gerando seu diagnóstico…' : 'Concluir e ver Relatório Diagnóstico →'}</button>`
        : `<button type="button" class="btn btn-primario btn-block" data-acao="proxima-questao" data-id="${esc(assuntoId)}">Próxima questão (${String((proxIdx >= 0 ? proxIdx : state.qIndice) + 1).padStart(2, '0')}/${totFmt}) →</button>`)
      : `<div class="xs muted text-center">Toque em uma alternativa (A, B, C ou D) para corrigir na hora.</div>`;

    return `
      <div class="stack-lg">
        <div class="study-topbar nao-imprimir">
          <a href="#/assunto/${encodeURIComponent(assuntoId)}" class="btn btn-secundario btn-sm">Pausar e sair</a>
          <span class="xs muted" style="font-weight:800;">${acertosCount} acerto${acertosCount === 1 ? '' : 's'} até aqui</span>
          ${renderFontCtrl()}
        </div>

        <div class="q-strip">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Questão ${numFmt} / ${totFmt}</span>
            <div class="row-wrap">
              <span class="badge ${nivelInfo.classe}">${esc(nivelInfo.nome)}</span>
              ${habTitulo ? `<span class="chip chip-suave">${esc(habTitulo)}</span>` : ''}
            </div>
          </div>
          <div class="q-dots-mobile">${dotsMobile}</div>
          <div class="q-pills-grid">${pillsDesktop}</div>
        </div>

        ${state.celebracaoNivel ? `
          <div class="celebracao-banner" role="status">
            <span>${esc(state.celebracaoNivel)}</span>
            <button type="button" class="btn btn-ghost btn-sm" style="min-height:32px; padding:2px 8px;" data-acao="fechar-celebracao">OK</button>
          </div>
        ` : ''}

        <section class="card stack">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="xs muted"><strong>Alternativas fixas A–D</strong></span>
            ${q._editado || q._custom ? '<span class="badge selo-escola">Escola</span>' : ''}
          </div>
          <p class="q-enunciado">${Estudo.renderTextoComFracoes(q.enunciado)}</p>
          ${qSvgSeguro ? `<div class="svg-box">${qSvgSeguro}</div>` : ''}
          <div class="alts-grid">${altsHtml}</div>
          ${feedbackHtml}
        </section>

        <div class="cta-sticky-mobile">
          ${ctaFooter}
        </div>
      </div>
    `;
  }

  // ===== Relatório Diagnóstico (#/assunto/:id/diagnostico — Pranchas 11 tela 1 & 06) =====
  function renderDiagnostico(assuntoId) {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const meta = buscarAssuntoPorId(assuntoId);
    if (!meta) return renderErroAluno('Assunto não encontrado.');
    const carregado = state.assuntoCarregado.id === assuntoId ? state.assuntoCarregado : null;
    if (!carregado || carregado.carregando) return renderSkeletonAluno('Montando seu Relatório Diagnóstico…');
    if (carregado.erro || !carregado.doc) return renderErroAluno(carregado.erro || 'Não foi possível carregar o relatório.', 'recarregar-assunto');

    const doc = carregado.doc;
    const area = Theme.AREAS_MAP[doc.area] || { nome: 'Matéria', curto: 'Matéria', cor: '#3D5A98' };
    const prog = progAssuntoReadOnly(assuntoId);
    const diagRemoto = ultimoDiagnosticoPorAssunto().get(assuntoId);
    const questoes = Array.isArray(doc.questoes) ? doc.questoes : [];
    const respCount = prog && prog.respostas ? Object.keys(prog.respostas).length : 0;

    let diag = null;
    if (prog && respCount >= questoes.length && questoes.length > 0) {
      diag = Estudo.calcularDiagnostico(doc, prog, state.mapa);
    } else if (diagRemoto) {
      diag = Estudo.reconstruirDiagnosticoRemoto(doc, diagRemoto, state.mapa);
    }

    if (!diag) {
      return `
        <div class="card-dashed text-center stack">
          <h2 class="h2">Diagnóstico ainda não concluído</h2>
          <p class="small muted mb-0">Responda às ${questoes.length} questões deste assunto para liberar o seu Relatório Diagnóstico completo.</p>
          <div class="row-wrap" style="justify-content:center;">
            <a href="#/assunto/${encodeURIComponent(assuntoId)}/teoria" class="btn btn-secundario">Ver Teoria e Dicas</a>
            <a href="#/assunto/${encodeURIComponent(assuntoId)}/questoes" class="btn btn-primario">Ir às ${questoes.length} questões →</a>
          </div>
        </div>
      `;
    }

    const escObj = (state.sessao && state.sessao.escola) || state.escola || Theme.DEFAULT_ESCOLA;
    const nomeAluno = (state.sessao && state.sessao.user && state.sessao.user.nome) || 'Estudante';
    const turmaNome = (state.sessao && state.sessao.turma && state.sessao.turma.nome) || nomeSerie(doc.serie);
    const dataFmt = API.formatarDataBR(diag.data);

    const reguaFaixas = [
      { id: 1, txt: 'Abaixo esp. (0–27%)', cls: 'faixa-1' },
      { id: 2, txt: 'Em desenv. (33–53%)', cls: 'faixa-2' },
      { id: 3, txt: 'Adequado (60–80%)', cls: 'faixa-3' },
      { id: 4, txt: 'Avançado (87–100%)', cls: 'faixa-4' }
    ].map((f) => `<div class="diag-faixa-item ${f.cls} ${diag.faixa === f.id ? 'ativa' : ''}">${diag.faixa === f.id ? '✓ ' : ''}${f.txt}</div>`).join('');

    const n1 = diag.por_nivel[1];
    const n2 = diag.por_nivel[2];
    const n3 = diag.por_nivel[3];

    const barrasHab = diag.habilidades_aluno.map((h) => `
      <div class="hab-row">
        <div class="row-between" style="flex-wrap:wrap;">
          <div style="min-width:0; flex:1;">
            <strong class="small">${esc(h.titulo_aluno)}</strong>
            <span class="xs muted"> — ${esc(h.descricao_aluno)}</span>
          </div>
          <div class="row" style="gap:6px;">
            <span class="mono xs"><strong>${h.acertos}/${h.total} (${h.pct}%)</strong></span>
            <span class="badge ${h.classe}">${esc(h.statusLabel)}</span>
          </div>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${h.pct}%; --fill-cor:${h.cor};"></div>
        </div>
      </div>
    `).join('');

    const motivosHtml = diag.motivos_lista.length
      ? diag.motivos_lista.map((m) => `
          <div class="row-between card card-compact" style="box-shadow:none; padding:8px 10px;">
            <span class="small"><strong>${esc(m.label)}</strong></span>
            <span class="mono xs"><strong>${m.qtd}× (${m.pct}%)</strong></span>
          </div>
        `).join('')
      : `<div class="xs muted">${diag.erradas.length ? 'Nenhum motivo marcado desta vez. Na próxima, toque em 1 opção ao errar para descobrir seu padrão!' : 'Sem erros nesta tentativa — excelente!'}</div>`;

    const prereqLinks = diag.prereqs.length
      ? `<div class="stack-sm mt-4">${diag.prereqs.map((pr) => `<div class="xs">Pré-requisito sugerido: <a href="#/assunto/${encodeURIComponent(pr.id)}" style="text-decoration:underline; font-weight:800;">Revisar ${esc(pr.titulo)} (${esc(pr.serieNome)})</a></div>`).join('')}</div>`
      : '';

    const errosRestantes = diag.erradas.length;
    const textoWhats = Estudo.gerarResumoPaisWhatsApp(diag, doc, state.sessao);

    return `
      <div class="stack-lg">
        <div class="row-between nao-imprimir" style="flex-wrap:wrap;">
          <a href="#/materia/${encodeURIComponent(doc.area)}" class="btn btn-ghost btn-sm" style="padding-left:4px;">${ICONS.voltar}<span>Voltar para ${esc(area.curto)}</span></a>
          <span class="badge ${diag.faixaObj.classe}">${diag.percentual}%</span>
        </div>

        <div class="diag-layout-desktop">
          <article class="relatorio-print">
            <header class="diag-header">
              <div class="row" style="min-width:0; align-items:flex-start;">
                ${Theme.renderLogoHtml(escObj, 'aluno')}
                <div style="min-width:0;">
                  <div class="eyebrow">Relatório Diagnóstico · ${esc(escObj.nome)}</div>
                  <h1 style="font-size:clamp(1.18rem,3.4vw,1.45rem);">${esc(nomeAluno)} · ${esc(turmaNome)} · ${esc(area.curto)}</h1>
                  <div class="xs muted">${doc.bimestre}º Bimestre · ${esc(Estudo.limparTextoAluno(doc.titulo))} · ${esc(dataFmt)}</div>
                </div>
              </div>

              <div class="diag-faixa-selo ${diag.faixaObj.classe}">
                <div class="eyebrow" style="color:inherit; opacity:0.85;">Faixa ${diag.faixa} · SAEB/SPAECE</div>
                <strong>${esc(diag.faixaObj.rotulo)}</strong>
                <div class="mono small"><strong>${diag.acertos} / ${diag.total} acertos · ${diag.percentual}%</strong></div>
              </div>
            </header>

            <div class="diag-faixas-regua">${reguaFaixas}</div>

            <section class="stack-sm">
              <div class="eyebrow">Raio-X por nível de dificuldade</div>
              <div class="raiox-grid">
                <div class="raiox-card ${diag.alertaBase ? 'alerta' : ''}">
                  <div class="raiox-val">${n1.acertos}/${n1.total}</div>
                  <div class="raiox-lbl">Básicas</div>
                  <div class="raiox-sub">${diag.alertaBase ? '⚠ Reforçar base' : `${n1.pct}% · Base sólida`}</div>
                </div>
                <div class="raiox-card">
                  <div class="raiox-val">${n2.acertos}/${n2.total}</div>
                  <div class="raiox-lbl">Intermed.</div>
                  <div class="raiox-sub">${n2.pct}%</div>
                </div>
                <div class="raiox-card">
                  <div class="raiox-val">${n3.acertos}/${n3.total}</div>
                  <div class="raiox-lbl">Desafio</div>
                  <div class="raiox-sub">${n3.pct}%</div>
                </div>
              </div>
            </section>

            <section class="stack-sm">
              <div class="eyebrow">Como você foi em cada parte</div>
              <div class="stack">${barrasHab}</div>
            </section>

            <div class="diag-bottom-grid">
              <section class="diag-box">
                <div class="eyebrow">Por que errou (${errosRestantes || (diag.total - diag.acertos)} erro${(errosRestantes || (diag.total - diag.acertos)) === 1 ? '' : 's'})</div>
                ${motivosHtml}
                ${diag.causaPrincipal ? `<div class="xs muted">Causa mais comum: <strong>${esc(diag.causaPrincipal.label)} (${diag.causaPrincipal.qtd}×)</strong>.</div>` : ''}
              </section>

              <section class="diag-box proximo">
                <div class="eyebrow" style="color:var(--warn-fg);">Próximo passo recomendado</div>
                <strong>${esc(diag.proximoPassoTitulo)}</strong>
                <div class="small muted">${esc(diag.proximoPassoTexto)}</div>
                ${prereqLinks}
                <div class="row-wrap mt-4 nao-imprimir">
                  ${errosRestantes > 0 ? `<a href="#/assunto/${encodeURIComponent(assuntoId)}/revisar-erros" class="btn btn-primario btn-sm">Refazer só os ${errosRestantes} erro${errosRestantes === 1 ? '' : 's'} →</a>` : ''}
                  <a href="#/assunto/${encodeURIComponent(assuntoId)}/teoria" class="btn btn-secundario btn-sm">Rever Dicas rápidas</a>
                  <button type="button" class="btn btn-ghost btn-sm" data-acao="nova-tentativa" data-id="${esc(assuntoId)}">Nova tentativa</button>
                </div>
              </section>
            </div>

            <div class="diag-acoes-grid nao-imprimir">
              <button type="button" class="btn btn-secundario btn-block" data-acao="imprimir-diag">${ICONS.print}<span>Imprimir / Salvar PDF (A4)</span></button>
              <button type="button" class="btn btn-sucesso btn-block" data-acao="copiar-whats-diag" data-id="${esc(assuntoId)}">Copiar resumo para pais (WhatsApp)</button>
            </div>
          </article>

          <aside class="whatsapp-preview nao-imprimir">
            <div class="whatsapp-preview-head">
              <div class="eyebrow" style="color:#B7E4CE;">Preview · Resumo para os Pais</div>
              <div class="xs" style="color:rgba(255,255,255,0.82);">Texto acolhedor gerado 100% no navegador (sem notas de colegas).</div>
            </div>
            <div class="whatsapp-bubble-wrap">
              <div class="whatsapp-bubble" id="whats-preview-texto">${esc(textoWhats)}</div>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  // ===== Revisão de Erros (#/assunto/:id/revisar-erros — Prancha 13 tela 3) =====
  function renderRevisarErros(assuntoId) {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const meta = buscarAssuntoPorId(assuntoId);
    if (!meta) return renderErroAluno('Assunto não encontrado.');
    const carregado = state.assuntoCarregado.id === assuntoId ? state.assuntoCarregado : null;
    if (!carregado || carregado.carregando) return renderSkeletonAluno('Separando os erros para revisão…');
    if (carregado.erro || !carregado.doc) return renderErroAluno(carregado.erro || 'Não foi possível carregar a revisão.', 'recarregar-assunto');

    const doc = carregado.doc;
    const prog = Estudo.garantirProgAssunto(state.progresso, assuntoId);
    const questoes = Array.isArray(doc.questoes) ? doc.questoes : [];
    const respostas = prog.respostas || {};
    const fila = questoes.filter((q) => respostas[q.id] && respostas[q.id].correta === false);

    if (!fila.length) {
      return `
        <div class="card text-center stack">
          <div class="row" style="justify-content:center;"><span class="badge badge-ok">✓ Nenhum erro pendente!</span></div>
          <h1 class="h2">Parabéns! Você não tem erros para refazer neste assunto.</h1>
          <div class="row-wrap" style="justify-content:center;">
            <a href="#/assunto/${encodeURIComponent(assuntoId)}/diagnostico" class="btn btn-primario">Ver Diagnóstico</a>
            <a href="#/materia/${encodeURIComponent(doc.area)}" class="btn btn-secundario">Voltar para Matéria</a>
          </div>
        </div>
      `;
    }

    if (state.revisaoAssunto !== assuntoId) {
      state.revisaoAssunto = assuntoId;
      state.revisaoIdx = 0;
      state.revisaoResp = {};
    }

    const superados = new Set(Array.isArray(prog.revisao_superados) ? prog.revisao_superados : []);
    const concluiuRevisao = state.revisaoIdx >= fila.length;

    if (concluiuRevisao) {
      const superadosAgora = fila.filter((q) => superados.has(q.id)).length;
      return `
        <div class="card text-center stack-lg">
          <div class="row" style="justify-content:center;"><span class="badge badge-ok">Revisão concluída!</span></div>
          <h1>Você superou <span class="marca-texto">${superadosAgora} de ${fila.length}</span> erro${fila.length === 1 ? '' : 's'}!</h1>
          <p class="small muted mb-0">Cada erro entendido fortalece ainda mais a sua base. Continue no seu ritmo!</p>
          <div class="cta-sticky-mobile">
            <a href="#/assunto/${encodeURIComponent(assuntoId)}/diagnostico" class="btn btn-primario btn-block">Voltar ao Relatório Diagnóstico →</a>
            <a href="#/materia/${encodeURIComponent(doc.area)}" class="btn btn-secundario btn-block">Ir para a Matéria</a>
          </div>
        </div>
      `;
    }

    const q = fila[state.revisaoIdx];
    const r = state.revisaoResp[q.id] || null;
    const habTitulo = tituloHabilidadePorCodigo(doc, q.habilidade);

    const segmentos = fila.map((it, idx) => {
      const ri = state.revisaoResp[it.id];
      const cls = ri ? (ri.correta ? 'superado' : 'errou') : (idx === state.revisaoIdx ? 'atual' : (superados.has(it.id) ? 'superado' : ''));
      return `<span class="rev-seg ${cls}" aria-hidden="true"></span>`;
    }).join('');

    const qRevSvgSeguro = q.svg ? Estudo.sanitizarSvg(q.svg) : '';
    const altsHtml = Estudo.ALTS_ORDER.map((letra) => {
      const textoHtml = Estudo.renderTextoComFracoes((q.alternativas && q.alternativas[letra]) || '');
      let cls = '';
      let tag = '';
      if (r) {
        if (letra === q.correta) {
          cls = 'alt-certa';
          tag = '<span class="alt-tag">✓ Acertou!</span>';
        } else if (letra === r.marcada && !r.correta) {
          cls = 'alt-errada';
          tag = '<span class="alt-tag">✕ Sua</span>';
        } else {
          cls = 'alt-neutra';
        }
      }
      return `
        <button type="button" class="alt-btn ${cls}" data-acao="responder-revisao" data-id="${esc(assuntoId)}" data-qid="${esc(q.id)}" data-letra="${letra}" ${r ? 'disabled' : ''}>
          <span class="alt-letra">${letra}</span>
          <span class="alt-texto">${textoHtml}</span>
          ${tag}
        </button>
      `;
    }).join('');

    let feedbackHtml = '';
    if (r) {
      feedbackHtml = r.correta
        ? `
          <div class="superacao-banner" role="status">✓ Erro superado! Você acertou o que tinha errado antes.</div>
          <div class="feedback-box ok"><strong>Explicação:</strong> ${Estudo.renderTextoComFracoes(q.comentario || '')}</div>
        `
        : `
          <div class="feedback-box erro" role="status">
            <strong>Quase lá! Veja a explicação com calma:</strong>
            <div class="mt-4">${Estudo.renderTextoComFracoes(q.comentario || '')}</div>
          </div>
        `;
    }

    const ehUltimo = state.revisaoIdx + 1 >= fila.length;

    return `
      <div class="stack-lg">
        <div class="row-between">
          <a href="#/assunto/${encodeURIComponent(assuntoId)}/diagnostico" class="btn btn-ghost btn-sm" style="padding-left:4px;">${ICONS.voltar}<span>Revisão de erros</span></a>
          <span class="badge badge-ok">Erro ${state.revisaoIdx + 1} de ${fila.length}</span>
        </div>

        <div class="rev-segments">${segmentos}</div>

        <section class="card stack">
          <div class="row-wrap">
            ${habTitulo ? `<span class="chip chip-suave">${esc(habTitulo)}</span>` : ''}
            <span class="chip chip-suave">Tentativa 2</span>
          </div>
          <p class="q-enunciado">${Estudo.renderTextoComFracoes(q.enunciado)}</p>
          ${qRevSvgSeguro ? `<div class="svg-box">${qRevSvgSeguro}</div>` : ''}
          <div class="alts-grid">${altsHtml}</div>
          ${feedbackHtml}
        </section>

        ${r ? `
          <div class="cta-sticky-mobile">
            ${!r.correta ? `<button type="button" class="btn btn-secundario btn-block" data-acao="retentar-revisao" data-qid="${esc(q.id)}">Tentar esta novamente</button>` : ''}
            <button type="button" class="btn btn-primario btn-block" data-acao="proximo-erro">${ehUltimo ? 'Ver resumo da revisão →' : `Próximo erro (${state.revisaoIdx + 2} de ${fila.length}) →`}</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ===== Busca Instantânea Offline (#/buscar — Prancha 16) =====
  function renderBuscar() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const serie = serieDoAluno();
    const serieNum = Number(serie.replace('ef0', '')) || 7;
    const termo = API.normalizarBusca(state.buscaTermo);

    const todos = (state.mapa && Array.isArray(state.mapa.assuntos)) ? state.mapa.assuntos : [];
    const pool = todos.filter((a) => state.buscaTodasSeries || a.serie === serie);

    if (!termo) {
      const recentesIds = Array.isArray(state.progresso && state.progresso.recentes) ? state.progresso.recentes : [];
      const recentes = recentesIds.map((id) => buscarAssuntoPorId(id)).filter(Boolean).slice(0, 4);

      return `
        <div class="stack-lg">
          <div class="row">
            <a href="#/inicio" class="btn btn-secundario btn-icon" aria-label="Voltar">${ICONS.voltar}</a>
            <h1>Buscar assuntos</h1>
          </div>

          <div class="search-bar">
            ${ICONS.lupa}
            <input id="inp-busca-pagina" type="search" placeholder="Buscar assunto..." value="" autofocus>
          </div>

          <div class="segmented segmented-2" role="tablist">
            <button type="button" class="seg-btn ${!state.buscaTodasSeries ? 'ativo' : ''}" data-acao="busca-escopo" data-todas="0">Minha série (${esc(nomeSerie(serie))})</button>
            <button type="button" class="seg-btn ${state.buscaTodasSeries ? 'ativo' : ''}" data-acao="busca-escopo" data-todas="1">Todas (6º–9º)</button>
          </div>

          <section class="card stack-sm">
            <div class="eyebrow">Temas mais procurados</div>
            <div class="row-wrap">
              ${TEMAS_POPULARES.map((t) => `<button type="button" class="chip-btn" data-acao="busca-tema" data-tema="${esc(t)}">⌕ ${esc(t)}</button>`).join('')}
            </div>
          </section>

          ${recentes.length ? `
            <section class="card stack-sm">
              <div class="eyebrow">Você estudou recentemente</div>
              <div class="stack-sm">
                ${recentes.map((a) => {
                  const ar = Theme.AREAS_MAP[a.area] || { curto: 'Matéria', cor: '#3D5A98' };
                  return `
                    <a href="#/assunto/${encodeURIComponent(a.id)}" class="card-assunto" style="--area-cor:${ar.cor}; padding:10px 12px;">
                      <div class="row-between">
                        <div style="min-width:0;">
                          <strong class="small">${esc(Estudo.limparTextoAluno(a.titulo))}</strong>
                          <div class="xs muted">${esc(ar.curto)} · ${esc(nomeSerie(a.serie))} · ${a.bimestre}º Bimestre</div>
                        </div>
                        <span class="muted">›</span>
                      </div>
                    </a>
                  `;
                }).join('')}
              </div>
            </section>
          ` : ''}

          <div class="card-info text-center" style="background:var(--ok-bg); border-color:var(--verde); color:var(--ok-fg);">
            <strong>Busca instantânea sem gastar internet (funciona offline).</strong>
          </div>
        </div>
      `;
    }

    const filtrados = pool.filter((a) => {
      const areaNome = (Theme.AREAS_MAP[a.area] && Theme.AREAS_MAP[a.area].nome) || '';
      const alvo = API.normalizarBusca(`${a.titulo} ${areaNome} ${(a.temas_aluno || []).join(' ')}`);
      return alvo.includes(termo);
    });

    const cards = filtrados.length ? filtrados.map((a) => {
      const area = Theme.AREAS_MAP[a.area] || { curto: 'Matéria', cor: '#3D5A98' };
      const serieA = Number(String(a.serie || 'ef07').replace('ef0', '')) || 7;
      const ehReforcoBase = state.buscaTodasSeries && serieA < serieNum;
      const errosPend = contarErrosPendentesAssunto(a.id);
      return `
        <a href="#/assunto/${encodeURIComponent(a.id)}" class="card-assunto" style="--area-cor:${area.cor};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">${esc(area.curto)} · ${esc(nomeSerie(a.serie))} · ${a.bimestre}º Bim${ehReforcoBase ? ' (revisão base)' : ''}</span>
            <span class="xs muted">~${Number(a.minutos || 20)} min</span>
          </div>
          <h3 class="h3">${destacarTermoHtml(a.titulo, state.buscaTermo)}</h3>
          <div class="row-wrap">
            ${ehReforcoBase ? '<span class="badge badge-ok">Ótimo para reforçar base</span>' : ''}
            ${errosPend > 0 ? `<span class="badge badge-warn">Revisar ${errosPend} erro${errosPend === 1 ? '' : 's'}</span>` : ''}
            ${(a.temas_aluno || []).slice(0, 2).map((t) => `<span class="chip chip-suave">${esc(Estudo.limparTextoAluno(t))}</span>`).join('')}
          </div>
        </a>
      `;
    }).join('') : `
      <div class="card-dashed text-center stack">
        <div style="font-size:1.6rem;" aria-hidden="true">⌕</div>
        <p class="mb-0"><strong>Nenhum assunto encontrado ${state.buscaTodasSeries ? 'nas séries' : `no ${esc(nomeSerie(serie))}`} para "${esc(state.buscaTermo)}".</strong></p>
        <p class="xs muted mb-0">Esse tema pode estar em outra série (como 6º, 8º ou 9º ano) ou escrito com outro nome.</p>
        <div class="stack-sm">
          ${!state.buscaTodasSeries ? '<button type="button" class="btn btn-primario btn-block" data-acao="buscar-todas-series">Buscar em todas as séries (6º–9º) →</button>' : ''}
          <button type="button" class="btn btn-secundario btn-block" data-acao="limpar-busca">Limpar busca e ver Matérias</button>
        </div>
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
          <input id="inp-busca-pagina" type="search" placeholder="Ex.: frações, célula, verbos..." value="${esc(state.buscaTermo)}" autofocus>
          <button type="button" class="btn btn-ghost btn-sm" data-acao="limpar-busca">Limpar</button>
        </div>

        <div class="segmented segmented-2" role="tablist">
          <button type="button" class="seg-btn ${!state.buscaTodasSeries ? 'ativo' : ''}" data-acao="busca-escopo" data-todas="0">Minha série (${esc(nomeSerie(serie))})</button>
          <button type="button" class="seg-btn ${state.buscaTodasSeries ? 'ativo' : ''}" data-acao="busca-escopo" data-todas="1">Todas (6º–9º)</button>
        </div>

        <div class="row-between">
          <span class="eyebrow">${filtrados.length} assunto${filtrados.length === 1 ? '' : 's'} encontrado${filtrados.length === 1 ? '' : 's'}</span>
          <span class="badge chip-suave">Todos os bimestres</span>
        </div>

        <div class="stack">${cards}</div>
      </div>
    `;
  }

  // ===== Tarefas =====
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
      const titulo = Estudo.limparTextoAluno(t.titulo_extra || (a ? a.titulo : 'Atividade enviada pela escola'));
      return `
        <article class="card-assunto ${!diag ? 'destaque' : ''}" style="--area-cor:${area ? area.cor : 'var(--escola-primaria)'};">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">${esc(area ? area.curto : 'Atividade')} · ${t.bimestre}º Bimestre</span>
            ${diag
              ? `<span class="badge badge-ok">Concluída · ${diag.acertos}/${diag.total}</span>`
              : (t.prazo ? `<span class="badge badge-warn">Vence ${API.formatarDataBR(t.prazo)}</span>` : '<span class="badge badge-adeq">Aberta</span>')}
          </div>
          <h3 class="h3">${esc(titulo)}</h3>
          ${a ? `<p class="xs muted mb-0">~${Number(a.minutos || 20)} min · ${(a.temas_aluno || []).slice(0, 2).map((x) => esc(Estudo.limparTextoAluno(x))).join(' · ')}</p>` : ''}
          ${a ? `<a href="#/assunto/${encodeURIComponent(a.id)}${diag ? '/diagnostico' : ''}" class="btn ${diag ? 'btn-secundario' : 'btn-primario'} btn-sm btn-block mt-4">${diag ? 'Ver diagnóstico' : 'Começar tarefa →'}</a>` : ''}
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

  // ===== Boletim (Prancha 13 tela 2) =====
  function renderBoletim() {
    if (state.carregandoDados && !state.mapa) return renderSkeletonAluno();
    const serie = serieDoAluno();
    const diags = ultimoDiagnosticoPorAssunto();

    const assuntosBim = assuntosFiltrados(serie, state.bimestre);
    const diagsBim = assuntosBim.map((a) => diags.get(a.id)).filter(Boolean);
    const somaAcBim = diagsBim.reduce((acc, d) => acc + Number(d.acertos || 0), 0);
    const somaTotBim = diagsBim.reduce((acc, d) => acc + Number(d.total || 0), 0);
    const media = somaTotBim > 0 ? Math.round((somaAcBim / somaTotBim) * 100) : null;
    const faixaMedia = media !== null ? Theme.faixaPorPercentual(media) : null;

    const diasAtivos = Array.isArray(state.progresso && state.progresso.dias_ativos) ? state.progresso.dias_ativos.length : 0;
    const totalSuperados = Object.values((state.progresso && state.progresso.assuntos) || {})
      .reduce((sum, p) => sum + (Array.isArray(p.revisao_superados) ? p.revisao_superados.length : 0), 0);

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

    const concluidosLinks = [...diags.values()].slice(0, 8).map((d) => {
      const a = buscarAssuntoPorId(d.assunto_id);
      if (!a) return '';
      const area = Theme.AREAS_MAP[a.area] || { curto: 'Matéria', cor: '#3D5A98' };
      const pct = d.total ? Math.round((d.acertos / d.total) * 100) : 0;
      const f = Theme.faixaPorPercentual(pct) || Theme.FAIXAS_SAEB[d.faixa] || Theme.FAIXAS_SAEB[1];
      return `
        <a href="#/assunto/${encodeURIComponent(a.id)}/diagnostico" class="card-assunto" style="--area-cor:${area.cor}; padding:10px 12px;">
          <div class="row-between" style="flex-wrap:wrap;">
            <div style="min-width:0; flex:1;">
              <strong class="small">${esc(Estudo.limparTextoAluno(a.titulo))}</strong>
              <div class="xs muted">${esc(area.curto)} · ${a.bimestre}º Bim · ${d.acertos}/${d.total} (${pct}%)</div>
            </div>
            <span class="badge ${f.classe}">${esc(f.curto)} ›</span>
          </div>
        </a>
      `;
    }).filter(Boolean).join('');

    const conquistas = [
      { ok: diags.size >= 1, txt: diags.size ? `Concluiu ${diags.size} assunto${diags.size === 1 ? '' : 's'} com diagnóstico` : 'Concluir seu primeiro assunto' },
      { ok: diasAtivos >= 3, txt: diasAtivos >= 3 ? `${diasAtivos} dias estudando com constância` : `Constância semanal (${diasAtivos}/3 dias)` },
      { ok: totalSuperados >= 1, txt: totalSuperados ? `Superou ${totalSuperados} erro${totalSuperados === 1 ? '' : 's'} na revisão` : 'Refazer e superar seus primeiros erros' }
    ];

    return `
      <div class="stack-lg">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <div class="eyebrow">Evolução · ${esc(nomeSerie(serie))}</div>
            <h1>Meu Boletim</h1>
          </div>
          <span class="badge badge-warn">${diasAtivos} dia${diasAtivos === 1 ? '' : 's'} ativo${diasAtivos === 1 ? '' : 's'}</span>
        </div>

        ${renderBarraBimestres()}

        <section class="card-escuro stack-sm">
          <div class="eyebrow">Média geral · ${state.bimestre}º Bimestre</div>
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="kpi-val">${media !== null ? `${media}%` : '—'}</span>
            ${faixaMedia ? `<span class="badge ${faixaMedia.classe}">${esc(faixaMedia.rotulo)}</span>` : '<span class="badge">Comece um assunto</span>'}
          </div>
          <div class="xs muted">${diagsBim.length} de ${assuntosBim.length} assuntos concluídos neste bimestre.</div>
        </section>

        <section class="card stack">
          <h2 class="h2">Desempenho por matéria (${state.bimestre}º Bim)</h2>
          ${barras}
        </section>

        <section class="card stack-sm">
          <h3 class="h3">Conquistas do ${state.bimestre}º Bimestre</h3>
          <div class="stack-sm">
            ${conquistas.map((c) => `<div class="small ${c.ok ? '' : 'muted'}"><strong>${c.ok ? '✓' : '○'}</strong> ${esc(c.txt)}</div>`).join('')}
          </div>
        </section>

        ${concluidosLinks ? `
          <section class="card stack-sm">
            <h3 class="h3">Seus diagnósticos recentes</h3>
            <div class="stack-sm">${concluidosLinks}</div>
          </section>
        ` : ''}

        <section class="card row-between" style="flex-wrap:wrap; gap:8px;">
          <div class="small muted">Sua conta · sem e-mail pessoal</div>
          <button type="button" class="btn btn-secundario btn-sm" data-acao="trocar-senha">Alterar minha senha</button>
        </section>
      </div>
    `;
  }

  // ===== Render Principal =====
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
    else if (rota.name === 'teoria') body = renderTeoria(rota.id);
    else if (rota.name === 'questoes') body = renderQuestoes(rota.id);
    else if (rota.name === 'diagnostico') body = renderDiagnostico(rota.id);
    else if (rota.name === 'revisar-erros') body = renderRevisarErros(rota.id);
    else if (rota.name === 'buscar') body = renderBuscar();
    else if (rota.name === 'tarefas') body = renderTarefas();
    else if (rota.name === 'boletim') body = renderBoletim();

    app.innerHTML = renderShell(rota.name, body);
    bindShellEvents(rota);

    // Dispara carregamento automático do assunto quando necessário
    if (['assunto', 'teoria', 'questoes', 'diagnostico', 'revisar-erros'].includes(rota.name) && state.mapa) {
      if (state.assuntoCarregado.id !== rota.id) {
        garantirAssuntoCarregado(rota.id);
      }
    }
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
        state.deltasMap = new Map();
        state.assuntoCarregado = { id: null, doc: null, temDelta: false, deltaVersao: 0, carregando: false, erro: '' };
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
          erroEl.textContent = Theme.isEscolaFixa()
            ? 'Preencha seu usuário e sua senha.'
            : 'Preencha o código da escola, seu usuário e a senha.';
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
          state.assuntoCarregado = { id: null, doc: null, temDelta: false, deltaVersao: 0, carregando: false, erro: '' };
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

  function bindShellEvents(rota) {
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
        state.deltasMap = new Map();
        state.assuntoCarregado = { id: null, doc: null, temDelta: false, deltaVersao: 0, carregando: false, erro: '' };
        state.qIndiceAssunto = null;
        state.revisaoAssunto = null;
        irPara('login');
      });
    }

    document.querySelectorAll('[data-acao="trocar-senha"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        API.abrirModalTrocarSenha('aluno', () => {
          state.sessao = API.getSessao('aluno');
          render();
        });
      });
    });

    const btnReload = document.querySelector('[data-acao="recarregar-dados"]');
    if (btnReload) btnReload.addEventListener('click', carregarDadosAluno);

    document.querySelectorAll('[data-acao="recarregar-assunto"]').forEach((btn) => {
      btn.addEventListener('click', () => garantirAssuntoCarregado(btn.dataset.id || rota.id, true));
    });

    // Controle de fonte A- / A+
    const btnFM = document.querySelector('[data-acao="fonte-menos"]');
    if (btnFM) {
      btnFM.addEventListener('click', () => {
        const i = Estudo.FONT_ESCALAS.indexOf(state.fonteEscala);
        if (i > 0) { aplicarEscalaFonte(Estudo.FONT_ESCALAS[i - 1]); render(); }
      });
    }
    const btnFP = document.querySelector('[data-acao="fonte-mais"]');
    if (btnFP) {
      btnFP.addEventListener('click', () => {
        const i = Estudo.FONT_ESCALAS.indexOf(state.fonteEscala);
        if (i < Estudo.FONT_ESCALAS.length - 1) { aplicarEscalaFonte(Estudo.FONT_ESCALAS[i + 1]); render(); }
      });
    }

    // Tarefas tabs
    document.querySelectorAll('[data-acao="tarefas-tab"]').forEach((btn) => {
      btn.addEventListener('click', () => { state.tarefasTab = btn.dataset.tab; render(); });
    });

    // Busca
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

    document.querySelectorAll('[data-acao="busca-escopo"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.buscaTodasSeries = btn.dataset.todas === '1';
        render();
      });
    });

    document.querySelectorAll('[data-acao="busca-tema"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.buscaTermo = btn.dataset.tema;
        render();
      });
    });

    const btnLimpar = document.querySelector('[data-acao="limpar-busca"]');
    if (btnLimpar) {
      btnLimpar.addEventListener('click', () => { state.buscaTermo = ''; render(); });
    }

    const btnTodas = document.querySelector('[data-acao="buscar-todas-series"]');
    if (btnTodas) {
      btnTodas.addEventListener('click', () => { state.buscaTodasSeries = true; render(); });
    }

    // Teoria: marcar parte como lida
    document.querySelectorAll('[data-acao="toggle-lido"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prog = Estudo.garantirProgAssunto(state.progresso, btn.dataset.id);
        const bid = btn.dataset.bloco;
        const idx = prog.teoria_lidos.indexOf(bid);
        if (idx >= 0) prog.teoria_lidos.splice(idx, 1);
        else prog.teoria_lidos.push(bid);
        prog.updated_at = new Date().toISOString();
        Estudo.registrarDiaAtivo(state.progresso);
        Estudo.salvarProgressoLocal(state.sessao, state.progresso, true);
        Estudo.agendarSync(state.sessao, state.progresso);
        render();
      });
    });

    // Questões: navegação pelas pílulas
    document.querySelectorAll('[data-acao="ir-questao"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.qIndice = Number(btn.dataset.idx);
        state.celebracaoNivel = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Questões: responder alternativa fixa A-D
    document.querySelectorAll('[data-acao="responder-q"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const assuntoId = btn.dataset.id;
        const qid = btn.dataset.qid;
        const letra = btn.dataset.letra;
        const doc = state.assuntoCarregado.doc;
        if (!doc || !Array.isArray(doc.questoes)) return;
        const q = doc.questoes.find((x) => x.id === qid);
        if (!q) return;

        const prog = Estudo.garantirProgAssunto(state.progresso, assuntoId);
        if (prog.respostas[qid]) return;

        const correta = letra === q.correta;
        prog.respostas[qid] = {
          marcada: letra,
          correta,
          motivo: '',
          em: new Date().toISOString()
        };
        prog.updated_at = new Date().toISOString();
        Estudo.registrarDiaAtivo(state.progresso);
        Estudo.salvarProgressoLocal(state.sessao, state.progresso, true);
        Estudo.agendarSync(state.sessao, state.progresso);

        // Celebração leve ao completar todas as Básicas ou Intermediárias
        const nv = Number(q.nivel);
        const doNivel = doc.questoes.filter((x) => Number(x.nivel) === nv);
        const concluiuNivel = doNivel.length > 0 && doNivel.every((x) => Boolean(prog.respostas[x.id]));
        if (concluiuNivel && nv === 1) {
          state.celebracaoNivel = `Você concluiu as ${doNivel.length} Básicas! Bora para as Intermediárias!`;
        } else if (concluiuNivel && nv === 2) {
          state.celebracaoNivel = `Intermediárias concluídas! Reta final: Desafio!`;
        } else {
          state.celebracaoNivel = '';
        }

        render();
      });
    });

    // Questões: marcar motivo do erro (opcional, 1 toque)
    document.querySelectorAll('[data-acao="marcar-motivo"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prog = Estudo.garantirProgAssunto(state.progresso, btn.dataset.id);
        const r = prog.respostas[btn.dataset.qid];
        if (!r) return;
        r.motivo = r.motivo === btn.dataset.motivo ? '' : btn.dataset.motivo;
        prog.updated_at = new Date().toISOString();
        Estudo.salvarProgressoLocal(state.sessao, state.progresso, true);
        Estudo.agendarSync(state.sessao, state.progresso);
        render();
      });
    });

    const btnFechCel = document.querySelector('[data-acao="fechar-celebracao"]');
    if (btnFechCel) {
      btnFechCel.addEventListener('click', () => { state.celebracaoNivel = ''; render(); });
    }

    const btnProxQ = document.querySelector('[data-acao="proxima-questao"]');
    if (btnProxQ) {
      btnProxQ.addEventListener('click', () => {
        const doc = state.assuntoCarregado.doc;
        const prog = Estudo.garantirProgAssunto(state.progresso, btnProxQ.dataset.id);
        if (doc && Array.isArray(doc.questoes)) {
          if (state.qIndice + 1 < doc.questoes.length) {
            state.qIndice += 1;
          } else {
            const pend = doc.questoes.findIndex((x) => !prog.respostas[x.id]);
            if (pend >= 0) state.qIndice = pend;
          }
        }
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Questões: concluir e gerar Relatório Diagnóstico + sincronizar Supabase
    const btnConcluir = document.querySelector('[data-acao="concluir-assunto"]');
    if (btnConcluir) {
      btnConcluir.addEventListener('click', async () => {
        const assuntoId = btnConcluir.dataset.id;
        const doc = state.assuntoCarregado.doc;
        if (!doc || state.salvandoDiag) return;

        state.salvandoDiag = true;
        render();
        try {
          const prog = Estudo.garantirProgAssunto(state.progresso, assuntoId);
          const diag = Estudo.calcularDiagnostico(doc, prog, state.mapa);
          const agora = new Date().toISOString();
          prog.ultimo_diag = {
            acertos: diag.acertos,
            total: diag.total,
            percentual: diag.percentual,
            faixa: diag.faixa,
            erradas: diag.erradas,
            data: agora
          };
          prog.updated_at = agora;
          Estudo.registrarDiaAtivo(state.progresso);

          // Evita inserir duplicado na mesma tentativa
          if (Number(prog.diag_enviado_tentativa || 0) < Number(prog.tentativa || 1)) {
            const envio = await Estudo.registrarDiagnosticoNuvem(
              state.sessao,
              state.progresso,
              assuntoId,
              diag,
              prog.tentativa
            );
            prog.diag_enviado_tentativa = prog.tentativa;
            const novoRegistro = {
              assunto_id: assuntoId,
              tentativa: prog.tentativa,
              acertos: diag.acertos,
              total: diag.total,
              faixa: diag.faixa,
              por_nivel: {
                '1': { acertos: diag.por_nivel[1].acertos, total: diag.por_nivel[1].total },
                '2': { acertos: diag.por_nivel[2].acertos, total: diag.por_nivel[2].total },
                '3': { acertos: diag.por_nivel[3].acertos, total: diag.por_nivel[3].total }
              },
              por_habilidade: diag.por_habilidade_db,
              motivos_erro: diag.motivos_erro_db,
              concluido_em: agora
            };
            state.diagnosticos.unshift(envio && envio.row ? envio.row : novoRegistro);
          }

          Estudo.salvarProgressoLocal(state.sessao, state.progresso, true);
          await Estudo.forcarSync(state.sessao, state.progresso);
          API.toast('Relatório Diagnóstico pronto!', 'ok');
          irPara(`assunto/${encodeURIComponent(assuntoId)}/diagnostico`);
        } finally {
          state.salvandoDiag = false;
        }
      });
    }

    // Diagnóstico: imprimir A4 e copiar resumo WhatsApp
    const btnPrint = document.querySelector('[data-acao="imprimir-diag"]');
    if (btnPrint) btnPrint.addEventListener('click', () => window.print());

    const btnWhats = document.querySelector('[data-acao="copiar-whats-diag"]');
    if (btnWhats) {
      btnWhats.addEventListener('click', async () => {
        const doc = state.assuntoCarregado.doc;
        const previewEl = document.getElementById('whats-preview-texto');
        let texto = previewEl ? previewEl.textContent : '';
        if (!texto && doc) {
          const prog = progAssuntoReadOnly(btnWhats.dataset.id);
          const diag = prog ? Estudo.calcularDiagnostico(doc, prog, state.mapa) : null;
          if (diag) texto = Estudo.gerarResumoPaisWhatsApp(diag, doc, state.sessao);
        }
        const ok = await API.copiarTexto(texto);
        API.toast(ok ? 'Resumo copiado para o WhatsApp!' : 'Não foi possível copiar automaticamente.', ok ? 'ok' : 'erro');
      });
    }

    const btnNovaTent = document.querySelector('[data-acao="nova-tentativa"]');
    if (btnNovaTent) {
      btnNovaTent.addEventListener('click', () => {
        const assuntoId = btnNovaTent.dataset.id;
        const prog = Estudo.garantirProgAssunto(state.progresso, assuntoId);
        prog.tentativa = Number(prog.tentativa || 1) + 1;
        prog.respostas = {};
        prog.revisao_superados = [];
        prog.updated_at = new Date().toISOString();
        Estudo.salvarProgressoLocal(state.sessao, state.progresso, true);
        Estudo.agendarSync(state.sessao, state.progresso);
        state.qIndiceAssunto = null;
        state.revisaoAssunto = null;
        state.celebracaoNivel = '';
        irPara(`assunto/${encodeURIComponent(assuntoId)}/questoes`);
      });
    }

    // Revisão de erros
    document.querySelectorAll('[data-acao="responder-revisao"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const assuntoId = btn.dataset.id;
        const qid = btn.dataset.qid;
        const letra = btn.dataset.letra;
        const doc = state.assuntoCarregado.doc;
        if (!doc || !Array.isArray(doc.questoes)) return;
        const q = doc.questoes.find((x) => x.id === qid);
        if (!q || state.revisaoResp[qid]) return;

        const correta = letra === q.correta;
        state.revisaoResp[qid] = { marcada: letra, correta };
        if (correta) {
          const prog = Estudo.garantirProgAssunto(state.progresso, assuntoId);
          if (!prog.revisao_superados.includes(qid)) {
            prog.revisao_superados.push(qid);
            prog.updated_at = new Date().toISOString();
            Estudo.registrarDiaAtivo(state.progresso);
            Estudo.salvarProgressoLocal(state.sessao, state.progresso, true);
            Estudo.agendarSync(state.sessao, state.progresso);
          }
        }
        render();
      });
    });

    const btnRetentar = document.querySelector('[data-acao="retentar-revisao"]');
    if (btnRetentar) {
      btnRetentar.addEventListener('click', () => {
        delete state.revisaoResp[btnRetentar.dataset.qid];
        render();
      });
    }

    const btnProxErro = document.querySelector('[data-acao="proximo-erro"]');
    if (btnProxErro) {
      btnProxErro.addEventListener('click', () => {
        state.revisaoIdx += 1;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  async function init() {
    API.registrarSW();
    API.iniciarBannerOffline();
    Estudo.iniciarListenerOnline(
      () => state.sessao,
      (estadoSync) => {
        state.progresso = Estudo.mesclarEstados(state.progresso, estadoSync);
        API.toast('Progresso sincronizado!', 'ok');
      }
    );

    if (state.sessao && state.sessao.escola) {
      state.escola = Theme.aplicarTemaEscola(state.sessao.escola);
      state.slug = state.sessao.escola.slug;
      state.bimestre = lerBimestreSalvo();
      carregarEstadoLocalDaSessao();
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
