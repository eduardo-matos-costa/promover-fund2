/* Painel da Coordenação da Escola (escola.html) — Pranchas 14 e 15
   White-Label ao vivo + contraste WCAG + Turmas + Professores + Alunos CSV & Cartões QR.
   Versão: 0.5.3 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;
  const QR = window.PromoverQR;
  const esc = API.escapeHtml;

  const state = {
    sessao: API.getSessao('staff'),
    slugParam: Theme.lerSlugUrl(),
    escolasAdmin: [],
    escolaId: null,
    escola: null,
    turmas: [],
    professores: [],
    alunos: [],
    vinculos: [],
    aba: 'whitelabel',
    filtroTurmas: 'ativas',
    turmaSelecionadaId: '',
    buscaAluno: '',
    mostrarArquivados: false,
    enviandoLogo: false,
    cartoesGerados: [],
    carregando: false,
    erro: '',
    wlDraft: null
  };

  function temPermissao() {
    const r = state.sessao && state.sessao.perfil && state.sessao.perfil.role;
    return r === 'coordenador' || r === 'super_admin';
  }

  function isSuperAdmin() {
    return Boolean(state.sessao && state.sessao.perfil && state.sessao.perfil.role === 'super_admin');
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

  function parseRota() {
    const h = (window.location.hash || '').replace(/^#\/?/, '').split('/')[0];
    if (['whitelabel', 'turmas', 'professores', 'alunos'].includes(h)) return h;
    return 'whitelabel';
  }

  async function inicializarEscolaAlvo() {
    if (!temPermissao()) return;
    if (isSuperAdmin()) {
      const lista = await API.rest(
        'escolas?select=id,slug,nome,logo_url,cor_primaria,cor_destaque,cor_fundo,exibir_promover,whatsapp_contato,ativa&order=created_at.asc',
        {},
        'staff'
      ).catch(() => []);
      state.escolasAdmin = Array.isArray(lista) ? lista : [];
      const peloSlug = state.escolasAdmin.find((e) => e.slug === state.slugParam);
      const alvo = peloSlug || state.escolasAdmin[0] || state.sessao.escola;
      state.escolaId = alvo ? alvo.id : state.sessao.perfil.escola_id;
    } else {
      state.escolaId = state.sessao.perfil.escola_id;
    }
    await carregarDadosEscola();
  }

  async function carregarDadosEscola() {
    if (!state.escolaId) return;
    state.carregando = true;
    state.erro = '';
    render();
    try {
      const eid = encodeURIComponent(state.escolaId);
      const [escs, turmas, perfis, vinculos] = await Promise.all([
        API.rest(`escolas?id=eq.${eid}&select=id,slug,nome,logo_url,cor_primaria,cor_destaque,cor_fundo,exibir_promover,whatsapp_contato,ativa`, {}, 'staff'),
        API.rest(`turmas?escola_id=eq.${eid}&select=id,serie,nome,ano_letivo,ativa&order=serie.asc,nome.asc`, {}, 'staff'),
        API.rest(`perfis?escola_id=eq.${eid}&select=user_id,turma_id,role,nome,usuario_login,email_contato,status_acesso&order=nome.asc`, {}, 'staff'),
        API.rest(`turma_professores?escola_id=eq.${eid}&select=turma_id,professor_id,area`, {}, 'staff')
      ]);

      state.escola = Array.isArray(escs) && escs[0] ? escs[0] : state.sessao.escola;
      Theme.aplicarTemaEscola(state.escola);
      state.wlDraft = {
        nome: state.escola.nome,
        logo_url: state.escola.logo_url || '',
        cor_primaria: state.escola.cor_primaria || '#1D2A44',
        cor_destaque: state.escola.cor_destaque || '#FFD23F',
        cor_fundo: state.escola.cor_fundo || '#FBF7EF',
        whatsapp_contato: state.escola.whatsapp_contato || ''
      };
      state.turmas = Array.isArray(turmas) ? turmas : [];
      const ps = Array.isArray(perfis) ? perfis : [];
      state.professores = ps.filter((p) => p.role === 'professor' || p.role === 'coordenador');
      state.alunos = ps.filter((p) => p.role === 'aluno');
      state.vinculos = Array.isArray(vinculos) ? vinculos : [];

      const ativas = state.turmas.filter((t) => t.ativa);
      if (!state.turmaSelecionadaId || !ativas.some((t) => t.id === state.turmaSelecionadaId)) {
        state.turmaSelecionadaId = ativas[0] ? ativas[0].id : '';
      }
    } catch (err) {
      state.erro = (err && err.message) || 'Erro ao carregar dados da escola.';
    } finally {
      state.carregando = false;
      render();
    }
  }

  function parseCsvAlunos(rawText) {
    const linhas = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const out = [];
    for (let i = 0; i < linhas.length; i++) {
      const linha = linhas[i];
      const sep = linha.includes(';') ? ';' : (linha.includes('\t') ? '\t' : ',');
      const cols = linha.split(sep).map((c) => c.trim().replace(/^["']|["']$/g, ''));
      if (i === 0 && /^(nome|aluno|estudante)/i.test(cols[0]) && cols.length >= 1 && /usuario|matricula|login|senha|turma/i.test(cols.join(' '))) {
        continue;
      }
      if (!cols[0] || cols[0].length < 2) continue;
      out.push({
        nome: cols[0],
        usuario_login: cols[1] || undefined,
        senha: cols[2] || undefined
      });
    }
    return out;
  }

  function renderCartaoQR(item, turmaNome) {
    const slug = (state.escola && state.escola.slug) || 'promover';
    const urlAcesso = API.linkAcessoAluno(slug);
    const qrSvg = QR.gerarSvg(urlAcesso, (state.escola && state.escola.cor_primaria) || '#1D2A44');
    return `
      <div class="cartao-qr">
        <div class="qr-box">${qrSvg}</div>
        <div style="min-width:0; flex:1;">
          <div style="font-weight:800; font-size:0.94rem;">${esc(item.nome)}${turmaNome ? ` · ${esc(turmaNome)}` : ''}</div>
          ${Theme.isEscolaFixa() ? '' : `<div class="xs muted mt-4">Escola: <strong class="mono">${esc(slug)}</strong></div>`}
          <div class="xs mt-4">Usuário: <strong class="mono">${esc(item.usuario_login)}</strong></div>
          ${(item.senha_inicial || item.senha_temporaria)
            ? `<div class="xs mt-4">Senha inicial: <span class="cred-pill">${esc(item.senha_inicial || item.senha_temporaria)}</span></div>`
            : `<div class="xs mt-4">Senha: <span class="muted">já definida (ou use "Nova senha")</span></div>`}
          <div class="xs muted mt-4">Sem e-mail ou WhatsApp · Aponte a câmera</div>
        </div>
      </div>
    `;
  }

  function renderLogin() {
    const avisoPerfil = state.sessao && state.sessao.perfil && !temPermissao()
      ? `<div class="card-aviso stack-sm">
          <strong>Este painel é exclusivo da Coordenação.</strong>
          <div class="row-wrap">
            <a href="professor.html" class="btn btn-secundario btn-sm">Ir para Professor</a>
            <button type="button" class="btn btn-ghost btn-sm" data-acao="sair">Sair</button>
          </div>
        </div>`
      : '';

    return `
      <div class="login-shell">
        <header class="topbar-prof">
          <div class="row" style="min-width:0;">
            ${Theme.renderLogoHtml(Theme.DEFAULT_ESCOLA, 'prof')}
            <div style="min-width:0;">
              <div class="brand-title">Coordenação da Escola</div>
              <div class="brand-sub">escola.html · White-Label & Turmas</div>
            </div>
          </div>
          <a href="index.html" class="btn btn-topbar">Área do Aluno</a>
        </header>

        <main class="login-main">
          <div class="login-hero">
            ${Theme.renderLogoHtml(Theme.DEFAULT_ESCOLA, 'prof', 'lg')}
            <h1>Painel da <span class="marca-texto">Coordenação</span></h1>
            <p class="small muted mb-0">Identidade visual, turmas, professores e alunos sem e-mail.</p>
          </div>
          ${avisoPerfil}
          <section class="card">
            <form id="form-login-esc" class="stack" novalidate>
              <div class="field">
                <label class="label" for="esc-login-email">E-mail da coordenação</label>
                <input id="esc-login-email" type="email" class="input" autocomplete="email" required placeholder="coordenacao@escola.com.br">
              </div>
              <div class="field">
                <label class="label" for="esc-login-senha">Senha</label>
                <input id="esc-login-senha" type="password" class="input" autocomplete="current-password" required placeholder="Digite sua senha">
              </div>
              <div id="esc-login-erro" class="erro-card hidden" role="alert"></div>
              <button type="submit" id="btn-esc-login" class="btn btn-primario btn-block">Entrar na Coordenação →</button>
            </form>
          </section>
        </main>
      </div>
    `;
  }

  function renderWhiteLabel() {
    const d = state.wlDraft || {};
    const prim = Theme.safeHex(d.cor_primaria, '#1D2A44');
    const dest = Theme.safeHex(d.cor_destaque, '#FFD23F');
    const fundo = Theme.safeHex(d.cor_fundo, '#FBF7EF');
    const primTinta = Theme.calcularTintaPrimaria(prim);
    const destTinta = Theme.calcularTintaDestaque(dest);
    const cPrimFundo = Theme.contrasteWCAG(prim, fundo);
    const cDestTinta = Theme.contrasteWCAG(dest, destTinta);
    const statusCls = cPrimFundo >= 4.5 ? 'badge-ok' : (cPrimFundo >= 3 ? 'badge-warn' : 'badge-no');
    const linkAluno = API.linkAcessoAluno(state.escola ? state.escola.slug : 'promover');

    return `
      <div class="stack-lg">
        <div>
          <div class="eyebrow">Identidade visual · White-Label</div>
          <h1>Aparência da Escola</h1>
        </div>

        <form id="form-wl" class="card stack">
          <div class="form-grid-2">
            <div class="field">
              <label class="label" for="wl-nome">Nome exibido</label>
              <input id="wl-nome" class="input" type="text" required value="${esc(d.nome)}">
            </div>
            <div class="field">
              <div class="row-between" style="flex-wrap:wrap; gap:6px;">
                <label class="label" for="wl-logo">Logo da escola</label>
                <label class="btn btn-secundario btn-sm" style="cursor:pointer;">
                  ${state.enviandoLogo ? 'Enviando...' : 'Enviar logo (PNG/JPG/WebP)'}
                  <input id="wl-logo-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" ${state.enviandoLogo ? 'disabled' : ''}>
                </label>
              </div>
              <input id="wl-logo" class="input" type="text" value="${esc(d.logo_url)}" placeholder="https://... ou envie uma imagem acima">
              <div class="xs muted">Compressão automática em WebP ≤ 150 KB (salva em <span class="mono">escola-assets</span>).</div>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label class="label" for="wl-whats">WhatsApp de contato</label>
              <input id="wl-whats" class="input" type="text" value="${esc(d.whatsapp_contato)}" placeholder="(85) 99999-0000">
            </div>
            <div class="field">
              <label class="label">Link direto dos alunos</label>
              <div class="row">
                <input class="input mono xs" type="text" readonly value="${esc(linkAluno)}">
                <button type="button" class="btn btn-secundario btn-sm" id="btn-copiar-link">Copiar</button>
              </div>
            </div>
          </div>

          <div class="row-between" style="flex-wrap:wrap;">
            <span class="label">As 3 cores White-Label</span>
            <span id="wl-wcag-badge" class="badge ${statusCls}">Contraste WCAG ${cPrimFundo.toFixed(1)}:1</span>
          </div>

          <div class="filters-bar">
            <div class="field">
              <label class="label" for="wl-prim-hex">Primária</label>
              <div class="color-pair">
                <input id="wl-prim-pick" class="color-swatch-input" type="color" value="${prim}">
                <input id="wl-prim-hex" class="input mono" type="text" value="${prim}">
              </div>
            </div>
            <div class="field">
              <label class="label" for="wl-dest-hex">Destaque (CTA)</label>
              <div class="color-pair">
                <input id="wl-dest-pick" class="color-swatch-input" type="color" value="${dest}">
                <input id="wl-dest-hex" class="input mono" type="text" value="${dest}">
              </div>
            </div>
            <div class="field">
              <label class="label" for="wl-fundo-hex">Fundo</label>
              <div class="color-pair">
                <input id="wl-fundo-pick" class="color-swatch-input" type="color" value="${fundo}">
                <input id="wl-fundo-hex" class="input mono" type="text" value="${fundo}">
              </div>
            </div>
          </div>

          <div class="card-info">
            As <strong>6 cores das áreas BNCC</strong> e as <strong>4 faixas SAEB/SPAECE</strong> permanecem fixas para consistência pedagógica. Tinta automática sobre destaque: <span class="mono">${destTinta}</span> (${cDestTinta.toFixed(1)}:1).
          </div>

          <div>
            <div class="eyebrow mb-8">Preview ao vivo · Como o aluno vê</div>
            <div id="wl-preview-box" class="wl-preview" style="border-color:${prim};">
              <div class="wl-preview-top" style="background:${prim}; color:${primTinta};">
                <div class="row" style="min-width:0; gap:8px;">
                  <span id="wl-preview-logo">${Theme.renderLogoHtml(Object.assign({}, state.escola || {}, d), 'aluno')}</span>
                  <span id="wl-preview-nome" style="font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(d.nome || 'Escola')}</span>
                </div>
                <span class="mono xs">7º A · 1º BIM</span>
              </div>
              <div class="wl-preview-body" style="background:${fundo}; color:${prim};">
                <div>
                  <strong style="font-size:1.02rem;">Olá, Lucas!</strong>
                  <div class="xs">Tarefa: Números inteiros e sinais</div>
                </div>
                <span class="btn btn-sm" style="background:${dest}; color:${destTinta}; border-color:${prim}; box-shadow:2px 2px 0 ${prim};">Continuar →</span>
              </div>
              ${state.escola && state.escola.exibir_promover === false ? '' : `<div class="xs text-center" style="background:${fundo}; color:#4A5672; padding:6px; border-top:1px dashed rgba(0,0,0,0.18);">Powered by Promover</div>`}
            </div>
          </div>

          <div id="wl-erro" class="erro-card hidden"></div>
          <button type="submit" id="btn-salvar-wl" class="btn btn-primario btn-block">Salvar identidade da escola</button>
        </form>
      </div>
    `;
  }

  function renderTurmas() {
    const filtradas = state.turmas.filter((t) => state.filtroTurmas === 'arquivadas' ? !t.ativa : t.ativa);
    const cards = filtradas.length ? filtradas.map((t) => {
      const qAlunos = state.alunos.filter((a) => a.turma_id === t.id && a.status_acesso !== 'arquivado').length;
      const qProfs = state.vinculos.filter((v) => v.turma_id === t.id).length;
      return `
        <article class="item-card item-card-row">
          <div>
            <div class="row-wrap">
              <strong>${esc(t.nome)}</strong>
              <span class="badge badge-adeq">${t.serie}º ano</span>
              <span class="badge ${t.ativa ? 'badge-ok' : 'chip-suave'}">${t.ativa ? 'Ativa' : 'Arquivada'}</span>
            </div>
            <div class="xs muted mt-4">Ano letivo ${t.ano_letivo} · ${qAlunos} aluno(s) · ${qProfs} vínculo(s) prof.</div>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secundario btn-sm" data-acao="editar-turma" data-id="${esc(t.id)}">Editar</button>
            <button type="button" class="btn btn-secundario btn-sm" data-acao="toggle-turma" data-id="${esc(t.id)}" data-ativa="${t.ativa ? '1' : '0'}">${t.ativa ? 'Arquivar' : 'Reativar'}</button>
          </div>
        </article>
      `;
    }).join('') : `<div class="card-dashed text-center small muted">Nenhuma turma ${state.filtroTurmas === 'arquivadas' ? 'arquivada' : 'ativa'}.</div>`;

    return `
      <div class="stack-lg">
        <div>
          <div class="eyebrow">6º ao 9º ano</div>
          <h1>Turmas</h1>
        </div>

        <section class="card stack">
          <h2 class="h2">Criar nova turma</h2>
          <form id="form-turma" class="stack">
            <div class="filters-bar">
              <div class="field">
                <label class="label" for="tm-serie">Série</label>
                <select id="tm-serie" class="select">
                  <option value="6">6º ano</option>
                  <option value="7" selected>7º ano</option>
                  <option value="8">8º ano</option>
                  <option value="9">9º ano</option>
                </select>
              </div>
              <div class="field">
                <label class="label" for="tm-nome">Nome da turma</label>
                <input id="tm-nome" class="input" type="text" required placeholder="ex.: 7º A">
              </div>
              <div class="field">
                <label class="label" for="tm-ano">Ano letivo</label>
                <input id="tm-ano" class="input" type="number" min="2025" max="2100" value="${new Date().getFullYear()}">
              </div>
            </div>
            <button type="submit" id="btn-criar-turma" class="btn btn-primario">Criar turma</button>
          </form>
        </section>

        <div class="segmented segmented-2">
          <button type="button" class="seg-btn ${state.filtroTurmas === 'ativas' ? 'ativo' : ''}" data-acao="filtro-turmas" data-val="ativas">Ativas (${state.turmas.filter((t) => t.ativa).length})</button>
          <button type="button" class="seg-btn ${state.filtroTurmas === 'arquivadas' ? 'ativo' : ''}" data-acao="filtro-turmas" data-val="arquivadas">Arquivadas (${state.turmas.filter((t) => !t.ativa).length})</button>
        </div>

        <div class="row-between" style="flex-wrap:wrap;">
          <span class="small muted">${profsVisiveis.length} membro(s) exibido(s)</span>
          ${profsArquivados ? `<button type="button" class="btn btn-ghost btn-sm" data-acao="toggle-arquivados">${state.mostrarArquivados ? 'Ocultar arquivados' : `Mostrar arquivados (${profsArquivados})`}</button>` : ''}
        </div>
        <div class="stack">${cards}</div>
      </div>
    `;
  }

  function renderProfessores() {
    const turmasAtivas = state.turmas.filter((t) => t.ativa);
    const turmaOptions = turmasAtivas.map((t) => `<option value="${esc(t.id)}">${esc(t.nome)} (${t.serie}º ano)</option>`).join('');
    const areaOptions = [
      '<option value="todas">Todas as áreas</option>',
      ...Theme.AREAS_BNCC.map((a) => `<option value="${a.id}">${esc(a.nome)}</option>`)
    ].join('');

    const profsArquivados = state.professores.filter((p) => p.status_acesso === 'arquivado').length;
    const profsVisiveis = state.mostrarArquivados
      ? state.professores
      : state.professores.filter((p) => p.status_acesso !== 'arquivado');

    const cards = profsVisiveis.length ? profsVisiveis.map((p) => {
      const vincs = state.vinculos.filter((v) => v.professor_id === p.user_id);
      const chips = vincs.length ? vincs.map((v) => {
        const t = state.turmas.find((x) => x.id === v.turma_id);
        const areaNome = v.area === 'todas' ? 'Todas' : ((Theme.AREAS_MAP[v.area] && Theme.AREAS_MAP[v.area].sigla) || v.area);
        return `
          <span class="chip">
            ${esc(t ? t.nome : 'Turma')} · ${esc(areaNome)}
            <button type="button" data-acao="desvincular" data-prof="${esc(p.user_id)}" data-turma="${esc(v.turma_id)}" data-area="${esc(v.area)}" style="border:0;background:transparent;cursor:pointer;font-weight:900;padding:0 2px;" aria-label="Remover vínculo">×</button>
          </span>
        `;
      }).join('') : '<span class="xs muted">Sem vínculo de turma</span>';

      return `
        <article class="item-card stack-sm">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <strong>${esc(p.nome)}</strong>
              <span class="badge ${p.role === 'coordenador' ? 'badge-adeq' : 'chip-suave'}">${p.role === 'coordenador' ? 'Coordenação' : 'Professor'}</span>
              <span class="badge ${p.status_acesso === 'ativo' ? 'badge-ok' : 'badge-no'}">${esc(p.status_acesso)}</span>
              <div class="xs muted">${esc(p.email_contato)}</div>
            </div>
            <div class="row-wrap">
              ${turmasAtivas.length ? `<button type="button" class="btn btn-secundario btn-sm" data-acao="modal-vincular" data-id="${esc(p.user_id)}">+ Vincular turma</button>` : ''}
              ${p.user_id !== state.sessao.perfil.user_id ? `<button type="button" class="btn btn-secundario btn-sm" data-acao="status-user" data-id="${esc(p.user_id)}" data-status="${p.status_acesso === 'ativo' ? 'pausado' : 'ativo'}">${p.status_acesso === 'ativo' ? 'Pausar' : 'Reativar'}</button>` : ''}
            </div>
          </div>
          <div class="row-wrap">${chips}</div>
        </article>
      `;
    }).join('') : '<div class="card-dashed text-center small muted">Nenhum professor cadastrado ainda.</div>';

    return `
      <div class="stack-lg">
        <div>
          <div class="eyebrow">Equipe escolar</div>
          <h1>Professores & Vínculos</h1>
        </div>

        <section class="card stack">
          <h2 class="h2">Cadastrar professor</h2>
          <form id="form-prof" class="stack">
            <div class="form-grid-2">
              <div class="field">
                <label class="label" for="pf-nome">Nome completo</label>
                <input id="pf-nome" class="input" type="text" required placeholder="ex.: Carlos Lima">
              </div>
              <div class="field">
                <label class="label" for="pf-email">E-mail institucional</label>
                <input id="pf-email" class="input" type="email" required placeholder="carlos@escola.com.br">
              </div>
            </div>
            <div class="filters-bar">
              <div class="field">
                <label class="label" for="pf-senha">Senha inicial (opcional)</label>
                <input id="pf-senha" class="input" type="text" placeholder="Auto-gerada se vazio">
              </div>
              <div class="field">
                <label class="label" for="pf-turma">Turma inicial (opcional)</label>
                <select id="pf-turma" class="select"><option value="">Vincular depois</option>${turmaOptions}</select>
              </div>
              <div class="field">
                <label class="label" for="pf-area">Área BNCC</label>
                <select id="pf-area" class="select">${areaOptions}</select>
              </div>
            </div>
            <button type="submit" id="btn-criar-prof" class="btn btn-primario">Cadastrar professor</button>
          </form>
        </section>

        <div class="row-between" style="flex-wrap:wrap;">
          <span class="small muted">${profsVisiveis.length} membro(s) exibido(s)</span>
          ${profsArquivados ? `<button type="button" class="btn btn-ghost btn-sm" data-acao="toggle-arquivados">${state.mostrarArquivados ? 'Ocultar arquivados' : `Mostrar arquivados (${profsArquivados})`}</button>` : ''}
        </div>
        <div class="stack">${cards}</div>
      </div>
    `;
  }

  function renderAlunos() {
    const turmasAtivas = state.turmas.filter((t) => t.ativa);
    const turmaAtual = turmasAtivas.find((t) => t.id === state.turmaSelecionadaId) || null;
    const busca = API.normalizarBusca(state.buscaAluno);
    const alunosDaTurmaBase = state.alunos
      .filter((a) => !state.turmaSelecionadaId || a.turma_id === state.turmaSelecionadaId);
    const alunosArquivados = alunosDaTurmaBase.filter((a) => a.status_acesso === 'arquivado').length;
    const alunosTurma = alunosDaTurmaBase
      .filter((a) => state.mostrarArquivados || a.status_acesso !== 'arquivado')
      .filter((a) => !busca || API.normalizarBusca(`${a.nome} ${a.usuario_login || ''}`).includes(busca));

    const blocoCartoes = state.cartoesGerados.length ? `
      <section class="card stack">
        <div class="row-between nao-imprimir" style="flex-wrap:wrap;">
          <div>
            <h2 class="h2">Cartões de Acesso (${state.cartoesGerados.length})</h2>
            <div class="xs muted">Imprima ou copie agora — as senhas iniciais não ficam visíveis depois.</div>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secundario btn-sm" id="btn-copiar-lote">Copiar lista</button>
            <button type="button" class="btn btn-primario btn-sm" id="btn-imprimir-cartoes">Imprimir cartões (PDF)</button>
          </div>
        </div>
        <div class="cartoes-grid">
          ${state.cartoesGerados.map((c) => renderCartaoQR(c, turmaAtual ? turmaAtual.nome : '')).join('')}
        </div>
      </section>
    ` : '';

    const listaHtml = alunosTurma.length ? alunosTurma.map((a) => `
      <article class="item-card item-card-row">
        <div style="min-width:0;">
          <div class="row-wrap">
            <strong>${esc(a.nome)}</strong>
            <span class="badge ${a.status_acesso === 'ativo' ? 'badge-ok' : 'badge-no'}">${esc(a.status_acesso)}</span>
          </div>
          <div class="xs muted mono mt-4">usuário: ${esc(a.usuario_login || '—')}</div>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-secundario btn-sm" data-acao="qr-aluno" data-id="${esc(a.user_id)}">QR</button>
          <button type="button" class="btn btn-secundario btn-sm" data-acao="resetar-senha" data-id="${esc(a.user_id)}">Nova senha</button>
          <button type="button" class="btn btn-secundario btn-sm" data-acao="status-user" data-id="${esc(a.user_id)}" data-status="${a.status_acesso === 'ativo' ? 'pausado' : 'ativo'}">${a.status_acesso === 'ativo' ? 'Pausar' : 'Reativar'}</button>
        </div>
      </article>
    `).join('') : '<div class="card-dashed text-center small muted">Nenhum aluno cadastrado nesta turma ainda.</div>';

    return `
      <div class="stack-lg">
        <div class="nao-imprimir">
          <div class="eyebrow">LGPD · Sem e-mail pessoal de menores</div>
          <h1>Alunos & Cartões QR</h1>
        </div>

        <section class="card stack nao-imprimir">
          <div class="field">
            <label class="label" for="al-turma-sel">Selecione a turma</label>
            <select id="al-turma-sel" class="select">
              ${turmasAtivas.length ? turmasAtivas.map((t) => `<option value="${esc(t.id)}" ${t.id === state.turmaSelecionadaId ? 'selected' : ''}>${esc(t.nome)} (${t.serie}º ano)</option>`).join('') : '<option value="">Crie uma turma primeiro</option>'}
            </select>
          </div>

          <form id="form-lote" class="stack">
            <div class="row-between" style="flex-wrap:wrap;">
              <label class="label" for="al-csv">Importar alunos em lote (CSV ou texto · máx. 60)</label>
              <label class="btn btn-secundario btn-sm" style="cursor:pointer;">
                Carregar .csv
                <input id="al-csv-file" type="file" accept=".csv,.txt" class="sr-only">
              </label>
            </div>
            <textarea id="al-csv" class="textarea mono small" placeholder="Ana Clara Souza,ana.souza7b&#10;Pedro Henrique Oliveira&#10;Maria Eduarda Santos,maria.santos7b,Pin123"></textarea>
            <div class="xs muted">Formatos aceitos por linha: <strong>Nome</strong> ou <strong>Nome, usuario</strong> ou <strong>Nome, usuario, senha</strong>.</div>
            <button type="submit" id="btn-importar-lote" class="btn btn-primario" ${turmasAtivas.length ? '' : 'disabled'}>Gerar acessos sem e-mail →</button>
          </form>
        </section>

        ${blocoCartoes}

        <section class="card stack nao-imprimir">
          <div class="row-between" style="flex-wrap:wrap; gap:8px;">
            <div class="row-wrap">
              <h2 class="h2">Lista da turma (${alunosTurma.length})</h2>
              ${alunosArquivados ? `<button type="button" class="btn btn-ghost btn-sm" data-acao="toggle-arquivados">${state.mostrarArquivados ? 'Ocultar arquivados' : `Mostrar arquivados (${alunosArquivados})`}</button>` : ''}
            </div>
            <div class="row-wrap">
              ${alunosTurma.length ? '<button type="button" class="btn btn-secundario btn-sm" data-acao="qr-turma">Cartões QR da turma</button>' : ''}
              <input id="al-busca" class="input" type="search" placeholder="Buscar nome ou usuário..." value="${esc(state.buscaAluno)}" style="max-width:260px;">
            </div>
          </div>
          <div class="stack">${listaHtml}</div>
        </section>
      </div>
    `;
  }

  function renderApp() {
    const escObj = state.escola || state.sessao.escola || Theme.DEFAULT_ESCOLA;
    const abas = [
      { id: 'whitelabel', label: 'White-Label', short: 'Visual' },
      { id: 'turmas', label: 'Turmas', short: 'Turmas' },
      { id: 'professores', label: 'Professores', short: 'Profs.' },
      { id: 'alunos', label: 'Alunos / QR', short: 'Alunos' }
    ];

    const fixa = Theme.isEscolaFixa();
    const seletorAdmin = isSuperAdmin() && state.escolasAdmin.length && !(fixa && state.escolasAdmin.length <= 1) ? `
      <select id="adm-escola-sel" class="select" style="min-height:44px; max-width:200px; font-size:0.82rem; padding:4px 8px;">
        ${state.escolasAdmin.map((e) => `<option value="${esc(e.id)}" ${e.id === state.escolaId ? 'selected' : ''}>${esc(e.nome)}</option>`).join('')}
      </select>
    ` : '';
    const hrefProf = fixa ? 'professor.html' : `professor.html?escola=${encodeURIComponent(escObj.slug)}`;

    let conteudo = '';
    if (state.carregando && !state.escola) {
      conteudo = '<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>';
    } else if (state.aba === 'whitelabel') conteudo = renderWhiteLabel();
    else if (state.aba === 'turmas') conteudo = renderTurmas();
    else if (state.aba === 'professores') conteudo = renderProfessores();
    else if (state.aba === 'alunos') conteudo = renderAlunos();

    return `
      <header class="topbar-prof">
        <div class="row" style="min-width:0;">
          ${Theme.renderLogoHtml(escObj, 'prof')}
          <div style="min-width:0;">
            <div class="brand-title">${esc(escObj.nome)} · Coordenação</div>
            <div class="brand-sub">${fixa ? 'Instância dedicada · White-Label' : `?escola=${esc(escObj.slug)}`}</div>
          </div>
        </div>
        <div class="row">
          ${seletorAdmin}
          <a href="${hrefProf}" class="btn btn-topbar" style="display:inline-flex;">Docente</a>
          <button type="button" class="btn btn-topbar" data-acao="trocar-senha">Senha</button>
          <button type="button" class="btn btn-topbar" data-acao="sair">Sair</button>
        </div>
      </header>

      <div class="staff-shell">
        <aside class="sidebar" aria-label="Menu da coordenação">
          ${abas.map((ab) => `<a href="#/${ab.id}" class="side-link ${state.aba === ab.id ? 'ativo' : ''}">${ab.label}</a>`).join('')}
          <a href="${hrefProf}#/editar" class="side-link">Editar Conteúdo (Delta)</a>
          <div class="sidebar-foot">
            <div><strong>LGPD:</strong> nenhum e-mail pessoal ou CPF de alunos é coletado.</div>
            ${isSuperAdmin() ? '<div class="mt-8"><a href="admin.html"><strong>← Super Admin</strong></a></div>' : ''}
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

      <nav class="bottom-nav prof" aria-label="Menu inferior">
        ${abas.map((ab) => `<a href="#/${ab.id}" class="bnav-item ${state.aba === ab.id ? 'ativo' : ''}"><span class="bnav-ico">●</span><span>${ab.short}</span></a>`).join('')}
      </nav>
    `;
  }

  function atualizarPreviewWL() {
    const d = state.wlDraft;
    const prim = Theme.safeHex(d.cor_primaria, '#1D2A44');
    const dest = Theme.safeHex(d.cor_destaque, '#FFD23F');
    const fundo = Theme.safeHex(d.cor_fundo, '#FBF7EF');
    const primTinta = Theme.calcularTintaPrimaria(prim);
    const destTinta = Theme.calcularTintaDestaque(dest);
    const ratio = Theme.contrasteWCAG(prim, fundo);

    const badge = document.getElementById('wl-wcag-badge');
    if (badge) {
      badge.className = `badge ${ratio >= 4.5 ? 'badge-ok' : (ratio >= 3 ? 'badge-warn' : 'badge-no')}`;
      badge.textContent = `Contraste WCAG ${ratio.toFixed(1)}:1`;
    }
    const box = document.getElementById('wl-preview-box');
    if (box) {
      box.style.borderColor = prim;
      const top = box.querySelector('.wl-preview-top');
      const body = box.querySelector('.wl-preview-body');
      const btn = body.querySelector('.btn');
      top.style.background = prim;
      top.style.color = primTinta;
      const nomePrev = document.getElementById('wl-preview-nome');
      if (nomePrev) nomePrev.textContent = d.nome || 'Escola';
      const logoPrev = document.getElementById('wl-preview-logo');
      if (logoPrev) logoPrev.innerHTML = Theme.renderLogoHtml(Object.assign({}, state.escola || {}, d), 'aluno');
      body.style.background = fundo;
      body.style.color = prim;
      btn.style.background = dest;
      btn.style.color = destTinta;
      btn.style.borderColor = prim;
      btn.style.boxShadow = `2px 2px 0 ${prim}`;
    }
  }

  function bindEventos() {
    const app = document.getElementById('app');
    app.querySelectorAll('[data-acao="sair"]').forEach((b) => b.addEventListener('click', async () => {
      await API.logout('staff');
      state.sessao = null;
      render();
    }));

    const selAdm = document.getElementById('adm-escola-sel');
    if (selAdm) {
      selAdm.addEventListener('change', async () => {
        state.escolaId = selAdm.value;
        state.cartoesGerados = [];
        await carregarDadosEscola();
      });
    }

    // White-label
    const formWl = document.getElementById('form-wl');
    if (formWl) {
      const bindColor = (pickId, hexId, field) => {
        const pick = document.getElementById(pickId);
        const hex = document.getElementById(hexId);
        pick.addEventListener('input', () => {
          hex.value = pick.value.toUpperCase();
          state.wlDraft[field] = hex.value;
          atualizarPreviewWL();
        });
        hex.addEventListener('input', () => {
          state.wlDraft[field] = hex.value;
          if (/^#[0-9A-Fa-f]{6}$/.test(hex.value.trim())) pick.value = hex.value.trim();
          atualizarPreviewWL();
        });
      };
      bindColor('wl-prim-pick', 'wl-prim-hex', 'cor_primaria');
      bindColor('wl-dest-pick', 'wl-dest-hex', 'cor_destaque');
      bindColor('wl-fundo-pick', 'wl-fundo-hex', 'cor_fundo');

      document.getElementById('wl-nome').addEventListener('input', (ev) => {
        state.wlDraft.nome = ev.target.value;
        atualizarPreviewWL();
      });
      document.getElementById('wl-logo').addEventListener('input', (ev) => {
        state.wlDraft.logo_url = ev.target.value;
        atualizarPreviewWL();
      });
      const logoFile = document.getElementById('wl-logo-file');
      if (logoFile) {
        logoFile.addEventListener('change', async () => {
          const f = logoFile.files && logoFile.files[0];
          if (!f) return;
          const erroEl = document.getElementById('wl-erro');
          if (erroEl) erroEl.classList.add('hidden');
          state.enviandoLogo = true;
          render();
          try {
            const comp = await API.comprimirParaWebP(f, { maxLargura: 512, maxBytes: 150 * 1024, preservarTransparencia: true });
            const objPath = `${state.escolaId}/logo.webp`;
            await API.uploadStorage('escola-assets', objPath, comp.blob, 'image/webp', 'staff');
            const baseUrl = String((window.CONFIG_CLOUD && window.CONFIG_CLOUD.url) || '').replace(/\/+$/, '');
            const logoUrl = `${baseUrl}/storage/v1/object/public/escola-assets/${objPath}?t=${Date.now()}`;
            const res = await API.callFunction('gerenciar-escola', {
              action: 'atualizar_branding',
              escola_id: state.escolaId,
              logo_url: logoUrl
            }, 'staff');
            state.escola = res.escola;
            state.wlDraft.logo_url = res.escola.logo_url || logoUrl;
            Theme.aplicarTemaEscola(state.escola);
            API.toast(`Logo enviada (${comp.tamanhoKb} KB WebP) e aplicada!`, 'ok');
          } catch (err) {
            const msg = (err && err.message) || 'Erro ao enviar logo.';
            API.toast(msg, 'erro');
            if (erroEl) { erroEl.textContent = msg; erroEl.classList.remove('hidden'); }
          } finally {
            state.enviandoLogo = false;
            render();
          }
        });
      }
      document.getElementById('wl-whats').addEventListener('input', (ev) => {
        state.wlDraft.whatsapp_contato = ev.target.value;
      });
      document.getElementById('btn-copiar-link').addEventListener('click', async () => {
        await API.copiarTexto(API.linkAcessoAluno(state.escola.slug));
        API.toast('Link dos alunos copiado!', 'ok');
      });

      formWl.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const erroEl = document.getElementById('wl-erro');
        const btn = document.getElementById('btn-salvar-wl');
        erroEl.classList.add('hidden');
        btn.disabled = true;
        try {
          const res = await API.callFunction('gerenciar-escola', {
            action: 'atualizar_branding',
            escola_id: state.escolaId,
            nome: state.wlDraft.nome.trim(),
            logo_url: state.wlDraft.logo_url.trim(),
            whatsapp_contato: state.wlDraft.whatsapp_contato.trim(),
            cor_primaria: state.wlDraft.cor_primaria.trim(),
            cor_destaque: state.wlDraft.cor_destaque.trim(),
            cor_fundo: state.wlDraft.cor_fundo.trim()
          }, 'staff');
          state.escola = res.escola;
          Theme.aplicarTemaEscola(state.escola);
          API.toast('Identidade visual salva!', 'ok');
          render();
        } catch (err) {
          erroEl.textContent = (err && err.message) || 'Erro ao salvar identidade.';
          erroEl.classList.remove('hidden');
          btn.disabled = false;
        }
      });
    }

    // Turmas
    const formTurma = document.getElementById('form-turma');
    if (formTurma) {
      formTurma.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const btn = document.getElementById('btn-criar-turma');
        btn.disabled = true;
        try {
          await API.callFunction('gerenciar-escola', {
            action: 'criar_turma',
            escola_id: state.escolaId,
            serie: Number(document.getElementById('tm-serie').value),
            nome: document.getElementById('tm-nome').value.trim(),
            ano_letivo: Number(document.getElementById('tm-ano').value)
          }, 'staff');
          API.toast('Turma criada!', 'ok');
          await carregarDadosEscola();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao criar turma.', 'erro');
          btn.disabled = false;
        }
      });
    }

    app.querySelectorAll('[data-acao="filtro-turmas"]').forEach((b) => {
      b.addEventListener('click', () => { state.filtroTurmas = b.dataset.val; render(); });
    });

    app.querySelectorAll('[data-acao="editar-turma"]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = state.turmas.find((x) => x.id === b.dataset.id);
        if (!t) return;
        openModal(`
          <div class="stack">
            <div class="row-between"><h2 class="h2">Editar turma</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
            <form id="form-ed-turma" class="stack">
              <div class="field"><label class="label">Série</label><select id="et-serie" class="select">${[6, 7, 8, 9].map((s) => `<option value="${s}" ${t.serie === s ? 'selected' : ''}>${s}º ano</option>`).join('')}</select></div>
              <div class="field"><label class="label">Nome</label><input id="et-nome" class="input" required value="${esc(t.nome)}"></div>
              <button type="submit" class="btn btn-primario btn-block">Salvar turma</button>
            </form>
          </div>
        `);
        document.getElementById('form-ed-turma').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          try {
            await API.callFunction('gerenciar-escola', {
              action: 'editar_turma',
              escola_id: state.escolaId,
              turma_id: t.id,
              serie: Number(document.getElementById('et-serie').value),
              nome: document.getElementById('et-nome').value.trim()
            }, 'staff');
            closeModal();
            API.toast('Turma atualizada.', 'ok');
            await carregarDadosEscola();
          } catch (err) {
            API.toast((err && err.message) || 'Erro ao editar turma.', 'erro');
          }
        });
      });
    });

    app.querySelectorAll('[data-acao="toggle-turma"]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ativa = b.dataset.ativa === '1';
        try {
          await API.callFunction('gerenciar-escola', ativa
            ? { action: 'arquivar_turma', escola_id: state.escolaId, turma_id: b.dataset.id }
            : { action: 'editar_turma', escola_id: state.escolaId, turma_id: b.dataset.id, ativa: true },
            'staff'
          );
          API.toast(ativa ? 'Turma arquivada.' : 'Turma reativada.', 'ok');
          await carregarDadosEscola();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao atualizar turma.', 'erro');
        }
      });
    });

    // Professores
    const formProf = document.getElementById('form-prof');
    if (formProf) {
      formProf.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const btn = document.getElementById('btn-criar-prof');
        btn.disabled = true;
        try {
          const turmaId = document.getElementById('pf-turma').value;
          const res = await API.callFunction('gerenciar-escola', {
            action: 'cadastrar_professor',
            escola_id: state.escolaId,
            nome: document.getElementById('pf-nome').value.trim(),
            email: document.getElementById('pf-email').value.trim(),
            senha: document.getElementById('pf-senha').value.trim() || undefined,
            turma_id: turmaId || undefined,
            area: turmaId ? document.getElementById('pf-area').value : undefined
          }, 'staff');
          const p = res.professor;
          openModal(`
            <div class="stack">
              <div class="row-between"><h2 class="h2">Professor cadastrado!</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
              <div class="card-aviso stack-sm">
                <div><strong>${esc(p.nome)}</strong></div>
                <div class="small">E-mail: <span class="mono">${esc(p.email)}</span></div>
                <div class="small">Senha inicial: <span class="cred-pill">${esc(p.senha_inicial)}</span></div>
                <button type="button" class="btn btn-primario btn-sm" id="btn-cop-prof">Copiar credenciais</button>
              </div>
            </div>
          `);
          document.getElementById('btn-cop-prof').addEventListener('click', async () => {
            await API.copiarTexto(`Acesso Professor — ${state.escola.nome}\nE-mail: ${p.email}\nSenha inicial: ${p.senha_inicial}`);
            API.toast('Credenciais copiadas!', 'ok');
          });
          await carregarDadosEscola();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao cadastrar professor.', 'erro');
          btn.disabled = false;
        }
      });
    }

    app.querySelectorAll('[data-acao="modal-vincular"]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = state.professores.find((x) => x.user_id === b.dataset.id);
        const turmasAtivas = state.turmas.filter((t) => t.ativa);
        if (!p || !turmasAtivas.length) return;
        openModal(`
          <div class="stack">
            <div class="row-between"><h2 class="h2">Vincular ${esc(p.nome)}</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
            <form id="form-vinc" class="stack">
              <div class="field"><label class="label">Turma</label><select id="vn-turma" class="select">${turmasAtivas.map((t) => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join('')}</select></div>
              <div class="field"><label class="label">Área</label><select id="vn-area" class="select"><option value="todas">Todas as áreas</option>${Theme.AREAS_BNCC.map((a) => `<option value="${a.id}">${esc(a.nome)}</option>`).join('')}</select></div>
              <button type="submit" class="btn btn-primario btn-block">Salvar vínculo</button>
            </form>
          </div>
        `);
        document.getElementById('form-vinc').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          try {
            await API.callFunction('gerenciar-escola', {
              action: 'vincular_professor_turma',
              escola_id: state.escolaId,
              professor_id: p.user_id,
              turma_id: document.getElementById('vn-turma').value,
              area: document.getElementById('vn-area').value
            }, 'staff');
            closeModal();
            API.toast('Professor vinculado!', 'ok');
            await carregarDadosEscola();
          } catch (err) {
            API.toast((err && err.message) || 'Erro ao vincular.', 'erro');
          }
        });
      });
    });

    app.querySelectorAll('[data-acao="desvincular"]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          await API.callFunction('gerenciar-escola', {
            action: 'desvincular_professor_turma',
            escola_id: state.escolaId,
            professor_id: b.dataset.prof,
            turma_id: b.dataset.turma,
            area: b.dataset.area
          }, 'staff');
          API.toast('Vínculo removido.', 'ok');
          await carregarDadosEscola();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao desvincular.', 'erro');
        }
      });
    });

    // Alunos
    const selTurma = document.getElementById('al-turma-sel');
    if (selTurma) {
      selTurma.addEventListener('change', () => {
        state.turmaSelecionadaId = selTurma.value;
        state.cartoesGerados = [];
        render();
      });
    }

    const csvFile = document.getElementById('al-csv-file');
    if (csvFile) {
      csvFile.addEventListener('change', async () => {
        const f = csvFile.files && csvFile.files[0];
        if (!f) return;
        const txt = await f.text();
        document.getElementById('al-csv').value = txt;
      });
    }

    const formLote = document.getElementById('form-lote');
    if (formLote) {
      formLote.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const alunos = parseCsvAlunos(document.getElementById('al-csv').value);
        if (!alunos.length) { API.toast('Informe ao menos 1 aluno.', 'erro'); return; }
        if (alunos.length > 60) { API.toast('Limite máximo de 60 alunos por lote.', 'erro'); return; }
        const btn = document.getElementById('btn-importar-lote');
        btn.disabled = true;
        btn.textContent = 'Criando acessos...';
        try {
          const res = await API.callFunction('gerenciar-escola', {
            action: 'cadastrar_alunos_lote',
            escola_id: state.escolaId,
            turma_id: state.turmaSelecionadaId,
            alunos
          }, 'staff');
          state.cartoesGerados = res.criados || [];
          API.toast(`${state.cartoesGerados.length} aluno(s) criado(s)!${(res.erros && res.erros.length) ? ` (${res.erros.length} aviso(s))` : ''}`, 'ok');
          await carregarDadosEscola();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao importar alunos.', 'erro');
          btn.disabled = false;
          btn.textContent = 'Gerar acessos sem e-mail →';
        }
      });
    }

    const btnImp = document.getElementById('btn-imprimir-cartoes');
    if (btnImp) btnImp.addEventListener('click', () => window.print());

    const btnCopLote = document.getElementById('btn-copiar-lote');
    if (btnCopLote) {
      btnCopLote.addEventListener('click', async () => {
        const slug = state.escola.slug;
        const txt = state.cartoesGerados.map((c) => `${c.nome} | escola: ${slug} | usuario: ${c.usuario_login} | senha: ${c.senha_inicial}`).join('\n');
        await API.copiarTexto(txt);
        API.toast('Credenciais copiadas!', 'ok');
      });
    }

    const inpBusca = document.getElementById('al-busca');
    if (inpBusca) {
      inpBusca.addEventListener('input', () => {
        const pos = inpBusca.selectionStart;
        state.buscaAluno = inpBusca.value;
        render();
        const n = document.getElementById('al-busca');
        if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} }
      });
    }

    app.querySelectorAll('[data-acao="resetar-senha"]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          const res = await API.callFunction('gerenciar-turma', { action: 'resetar_senha_aluno', aluno_id: b.dataset.id }, 'staff');
          const al = state.alunos.find((x) => x.user_id === b.dataset.id);
          const turma = state.turmas.find((t) => t.id === (al && al.turma_id));
          openModal(`
            <div class="stack">
              <div class="row-between nao-imprimir"><h2 class="h2">Nova senha gerada</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
              ${renderCartaoQR(res, turma ? turma.nome : '')}
              <div class="row-wrap nao-imprimir">
                <button type="button" class="btn btn-primario btn-sm" id="btn-cop-reset">Copiar acesso</button>
                <button type="button" class="btn btn-secundario btn-sm" id="btn-prt-reset">Imprimir cartão</button>
              </div>
            </div>
          `);
          document.getElementById('btn-cop-reset').addEventListener('click', async () => {
            await API.copiarTexto(`${res.nome} | escola: ${state.escola.slug} | usuario: ${res.usuario_login} | nova senha: ${res.senha_temporaria}`);
            API.toast('Acesso copiado!', 'ok');
          });
          document.getElementById('btn-prt-reset').addEventListener('click', () => window.print());
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao resetar senha.', 'erro');
        }
      });
    });

    app.querySelectorAll('[data-acao="trocar-senha"]').forEach((b) => {
      b.addEventListener('click', () => {
        API.abrirModalTrocarSenha('staff', () => {
          state.sessao = API.getSessao('staff');
          render();
        });
      });
    });

    app.querySelectorAll('[data-acao="toggle-arquivados"]').forEach((b) => {
      b.addEventListener('click', () => {
        state.mostrarArquivados = !state.mostrarArquivados;
        render();
      });
    });

    app.querySelectorAll('[data-acao="qr-aluno"]').forEach((b) => {
      b.addEventListener('click', () => {
        const al = state.alunos.find((x) => x.user_id === b.dataset.id);
        if (!al) return;
        const turma = state.turmas.find((t) => t.id === al.turma_id);
        openModal(`
          <div class="stack">
            <div class="row-between nao-imprimir"><h2 class="h2">Cartão QR do aluno</h2><button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button></div>
            ${renderCartaoQR(al, turma ? turma.nome : '')}
            <div class="row-wrap nao-imprimir">
              <button type="button" class="btn btn-primario btn-sm" id="btn-prt-qr-ind">Imprimir cartão</button>
              <button type="button" class="btn btn-secundario btn-sm" data-acao="fechar-modal">Fechar</button>
            </div>
          </div>
        `);
        document.getElementById('btn-prt-qr-ind').addEventListener('click', () => window.print());
      });
    });

    app.querySelectorAll('[data-acao="qr-turma"]').forEach((b) => {
      b.addEventListener('click', () => {
        const lista = state.alunos
          .filter((a) => (!state.turmaSelecionadaId || a.turma_id === state.turmaSelecionadaId) && a.status_acesso !== 'arquivado');
        if (!lista.length) return;
        state.cartoesGerados = lista;
        render();
        API.toast(`${lista.length} cartão(ões) QR pronto(s) para impressão.`, 'ok');
      });
    });

    app.querySelectorAll('[data-acao="status-user"]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          await API.callFunction('gerenciar-escola', {
            action: 'atualizar_status_usuario',
            escola_id: state.escolaId,
            user_id: b.dataset.id,
            status_acesso: b.dataset.status
          }, 'staff');
          API.toast('Status atualizado.', 'ok');
          await carregarDadosEscola();
        } catch (err) {
          API.toast((err && err.message) || 'Erro ao atualizar status.', 'erro');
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
      const form = document.getElementById('form-login-esc');
      if (form) {
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const erroEl = document.getElementById('esc-login-erro');
          const btn = document.getElementById('btn-esc-login');
          erroEl.classList.add('hidden');
          btn.disabled = true;
          btn.textContent = 'Entrando...';
          try {
            const sessao = await API.loginStaff(
              document.getElementById('esc-login-email').value,
              document.getElementById('esc-login-senha').value,
              ['coordenador', 'super_admin']
            );
            state.sessao = sessao;
            await inicializarEscolaAlvo();
          } catch (err) {
            erroEl.textContent = (err && err.message) || 'Acesso negado.';
            erroEl.classList.remove('hidden');
            btn.disabled = false;
            btn.textContent = 'Entrar na Coordenação →';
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

    state.aba = parseRota();
    app.innerHTML = renderApp();
    bindEventos();
  }

  API.registrarSW();
  API.iniciarBannerOffline();
  window.addEventListener('hashchange', render);
  render();
  if (temPermissao()) inicializarEscolaAlvo();
})();
