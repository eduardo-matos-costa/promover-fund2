/* Painel Super Admin Promover (admin.html) — Prancha 15
   Versão: 0.5.3 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;
  const esc = API.escapeHtml;

  const BACKUP_KEY = 'pf2:admin:ultimo_backup';

  const state = {
    sessao: API.getSessao('staff'),
    escolas: [],
    carregando: false,
    erro: '',
    modal: null
  };

  function isSuperAdmin() {
    return Boolean(state.sessao && state.sessao.perfil && state.sessao.perfil.role === 'super_admin');
  }

  function closeModal() {
    state.modal = null;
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

  async function carregarEscolas() {
    if (!isSuperAdmin()) return;
    state.carregando = true;
    state.erro = '';
    render();
    try {
      const res = await API.callFunction('admin-promover', { action: 'listar_escolas' }, 'staff');
      state.escolas = Array.isArray(res.escolas) ? res.escolas : [];
    } catch (err) {
      state.erro = err && err.message ? err.message : 'Não foi possível carregar as escolas.';
    } finally {
      state.carregando = false;
      render();
    }
  }

  function renderLogin() {
    const fixa = Theme.isEscolaFixa();
    const avisoPerfil = state.sessao && state.sessao.perfil && !isSuperAdmin()
      ? `<div class="card-aviso stack-sm">
          <strong>Você está conectado como ${esc(state.sessao.perfil.role)}.</strong>
          <div class="row-wrap">
            <a class="btn btn-secundario btn-sm" href="professor.html">Ir para Professor</a>
            <a class="btn btn-secundario btn-sm" href="escola.html">Ir para Coordenação</a>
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
              <div class="brand-title">Promover · Super Admin</div>
              <div class="brand-sub">${fixa ? 'admin.html · Instância Dedicada' : 'admin.html · Multi-Escola'}</div>
            </div>
          </div>
          <a href="index.html" class="btn btn-topbar">Área do Aluno</a>
        </header>

        <main class="login-main">
          <div class="login-hero">
            ${Theme.renderLogoHtml(Theme.DEFAULT_ESCOLA, 'prof', 'lg')}
            <h1>Painel <span class="marca-texto">Super Admin</span></h1>
            <p class="small muted mb-0">${fixa ? 'Gestão da escola, coordenação, identidade visual e backup global.' : 'Gestão de escolas parceiras, white-label e backup global.'}</p>
          </div>

          ${avisoPerfil}

          <section class="card">
            <form id="form-login-admin" class="stack" novalidate>
              <div class="field">
                <label class="label" for="adm-email">E-mail de administrador</label>
                <input id="adm-email" type="email" class="input" autocomplete="email" required placeholder="seu-email@promover.com.br">
              </div>
              <div class="field">
                <label class="label" for="adm-senha">Senha</label>
                <input id="adm-senha" type="password" class="input" autocomplete="current-password" required placeholder="Digite sua senha">
              </div>
              <div id="adm-login-erro" class="erro-card hidden" role="alert"></div>
              <button type="submit" id="btn-adm-login" class="btn btn-primario btn-block">Entrar no Super Admin →</button>
            </form>
          </section>
        </main>
      </div>
    `;
  }

  function renderDashboard() {
    const fixa = Theme.isEscolaFixa();
    const ativas = state.escolas.filter((e) => e.ativa).length;
    const escolaUnica = state.escolas[0] || null;
    const totalAlunos = state.escolas.reduce((s, e) => s + Number((e.totais && e.totais.alunos) || 0), 0);
    const totalStaff = state.escolas.reduce((s, e) => s + Number((e.totais && (e.totais.professores + e.totais.coordenadores)) || 0), 0);
    const totalTurmas = state.escolas.reduce((s, e) => s + Number((e.totais && e.totais.turmas) || 0), 0);
    const ultimoBackup = localStorage.getItem(BACKUP_KEY) || '';

    const listaHtml = state.carregando && !state.escolas.length
      ? '<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>'
      : state.escolas.length ? state.escolas.map((escObj) => {
        const t = escObj.totais || { turmas: 0, alunos: 0, professores: 0, coordenadores: 0 };
        return `
          <article class="item-card item-card-row">
            <div class="row" style="min-width:0; align-items:flex-start;">
              ${Theme.renderLogoHtml(escObj, 'aluno')}
              <div style="min-width:0;">
                <div class="row-wrap">
                  <strong>${esc(escObj.nome)}</strong>
                  <span class="badge ${escObj.ativa ? 'badge-ok' : 'badge-no'}">${escObj.ativa ? 'Ativa' : 'Pausada'}</span>
                  <span class="badge ${escObj.exibir_promover ? 'badge-adeq' : 'chip-suave'}">Promover: ${escObj.exibir_promover ? 'ON' : 'OFF'}</span>
                </div>
                <div class="xs muted mono mt-4">slug: ${esc(escObj.slug)}</div>
                <div class="xs muted mt-4">${t.turmas} turmas · ${t.alunos} alunos · ${t.professores} prof. · ${t.coordenadores} coord.</div>
              </div>
            </div>

            <div class="row-wrap">
              <button type="button" class="btn btn-secundario btn-sm" data-acao="editar-escola" data-id="${esc(escObj.id)}">Gerenciar</button>
              <button type="button" class="btn btn-secundario btn-sm" data-acao="novo-coord" data-id="${esc(escObj.id)}">+ Coordenador</button>
              <a class="btn btn-escuro btn-sm" href="${fixa ? 'escola.html' : `escola.html?escola=${encodeURIComponent(escObj.slug)}`}">Abrir Coord.</a>
            </div>
          </article>
        `;
      }).join('') : '<div class="card-dashed text-center small muted">Nenhuma escola cadastrada ainda.</div>';

    return `
      <header class="topbar-prof">
        <div class="row" style="min-width:0;">
          ${Theme.renderLogoHtml(Theme.DEFAULT_ESCOLA, 'prof')}
          <div style="min-width:0;">
            <div class="brand-title">Promover · Super Admin</div>
            <div class="brand-sub">${esc(state.sessao.perfil.nome)}</div>
          </div>
        </div>
        <div class="row">
          ${fixa ? '' : '<button type="button" class="btn btn-primario btn-sm" data-acao="nova-escola">+ Nova escola</button>'}
          <button type="button" class="btn btn-topbar" data-acao="trocar-senha">Senha</button>
          <button type="button" class="btn btn-topbar" data-acao="sair">Sair</button>
        </div>
      </header>

      <main class="staff-main" style="padding-bottom:36px;">
        ${state.erro ? `<div class="erro-card">${esc(state.erro)}</div>` : ''}

        <section class="kpi-grid">
          <div class="kpi-card" style="--kpi-cor:${fixa ? ((escolaUnica && !escolaUnica.ativa) ? '#D64545' : '#2BA36B') : '#3D5A98'};">
            <div class="kpi-val">${fixa ? (escolaUnica ? (escolaUnica.ativa ? 'Ativa' : 'Pausada') : '—') : ativas}</div>
            <div class="kpi-lbl">${fixa ? 'Status' : 'Escolas ativas'}</div>
          </div>
          <div class="kpi-card" style="--kpi-cor:#2BA36B;">
            <div class="kpi-val">${totalAlunos}</div>
            <div class="kpi-lbl">Alunos cadastrados</div>
          </div>
          <div class="kpi-card" style="--kpi-cor:#E8A33D;">
            <div class="kpi-val">${totalStaff}</div>
            <div class="kpi-lbl">Prof. e coordenação</div>
          </div>
          <div class="kpi-card" style="--kpi-cor:#8E5BB5;">
            <div class="kpi-val">${totalTurmas}</div>
            <div class="kpi-lbl">Turmas ativas</div>
          </div>
        </section>

        <section class="card stack">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <div class="eyebrow">${fixa ? 'Instância dedicada · ESCOLA_FIXA' : 'public.escolas'}</div>
              <h2 class="h2">${fixa ? 'Escola desta instância' : 'Escolas cadastradas'}</h2>
            </div>
            <button type="button" class="btn btn-secundario btn-sm" data-acao="recarregar">Atualizar</button>
          </div>
          <div class="stack">${listaHtml}</div>
          ${fixa ? `<div class="card-info small"><strong>Nova escola parceira?</strong> Seguindo o modelo <em>1 Repo-Base + N Instâncias Isoladas</em>, suba um projeto Supabase e Cloudflare Pages dedicado usando <span class="mono">docs/PROVISIONAR_ESCOLA.md</span>.</div>` : ''}
        </section>

        <section class="card-escuro stack-sm">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="stack-sm" style="flex:1; min-width:220px;">
              <h2 class="h2">Governança Supabase Free (R$ 0/mês)</h2>
              <p class="small muted mb-0">O plano Free não faz backup automático: baixe o arquivo JSON uma vez por semana. Ele pausa após 7 dias sem uso (basta reativar no painel).</p>
              <div class="xs muted">Último backup neste aparelho: <strong>${ultimoBackup ? esc(API.formatarDataHoraBR(ultimoBackup)) : 'ainda não realizado'}</strong></div>
            </div>
            <button type="button" id="btn-backup" class="btn btn-primario">↓ Baixar Backup (.json)</button>
          </div>
        </section>

        <div class="row-wrap">
          <a href="escola.html" class="btn btn-secundario btn-sm">Ir para Coordenação</a>
          <a href="professor.html" class="btn btn-secundario btn-sm">Ir para Painel Docente</a>
          <a href="index.html" class="btn btn-ghost btn-sm">Abrir Área do Aluno</a>
        </div>
      </main>
    `;
  }

  function abrirModalEscola(escola) {
    const editando = Boolean(escola);
    const e = escola || {
      slug: '',
      nome: '',
      logo_url: '',
      cor_primaria: '#1D2A44',
      cor_destaque: '#FFD23F',
      cor_fundo: '#FBF7EF',
      whatsapp_contato: '',
      exibir_promover: true,
      ativa: true
    };

    openModal(`
      <div class="stack">
        <div class="row-between">
          <h2 class="h2">${editando ? `Gerenciar ${esc(e.nome)}` : 'Nova escola parceira'}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button>
        </div>
        <form id="form-escola" class="stack" novalidate>
          ${editando ? `<div class="xs muted mono">Código (slug): ${esc(e.slug)}</div>` : `
            <div class="field">
              <label class="label" for="esc-slug">Código da escola (slug)</label>
              <input id="esc-slug" class="input" type="text" required placeholder="ex.: horizonte" autocapitalize="none">
            </div>
          `}
          <div class="field">
            <label class="label" for="esc-nome">Nome exibido</label>
            <input id="esc-nome" class="input" type="text" required value="${esc(e.nome)}" placeholder="ex.: Colégio Horizonte">
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label class="label" for="esc-logo">URL da logo (opcional)</label>
              <input id="esc-logo" class="input" type="url" value="${esc(e.logo_url)}" placeholder="https://...">
            </div>
            <div class="field">
              <label class="label" for="esc-whats">WhatsApp de contato</label>
              <input id="esc-whats" class="input" type="text" value="${esc(e.whatsapp_contato)}" placeholder="(85) 99999-0000">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label class="label" for="esc-prim">Cor primária</label>
              <input id="esc-prim" class="input mono" type="text" value="${esc(e.cor_primaria)}">
            </div>
            <div class="field">
              <label class="label" for="esc-dest">Cor de destaque</label>
              <input id="esc-dest" class="input mono" type="text" value="${esc(e.cor_destaque)}">
            </div>
          </div>
          <div class="field">
            <label class="label" for="esc-fundo">Cor de fundo</label>
            <input id="esc-fundo" class="input mono" type="text" value="${esc(e.cor_fundo)}">
          </div>
          <label class="switch-row card card-compact">
            <span class="small"><strong>Exibir "Powered by Promover"</strong></span>
            <input id="esc-promover" type="checkbox" ${e.exibir_promover !== false ? 'checked' : ''}>
          </label>
          ${editando ? `
            <label class="switch-row card card-compact">
              <span class="small"><strong>Escola ativa</strong> (desmarque para pausar acessos)</span>
              <input id="esc-ativa" type="checkbox" ${e.ativa !== false ? 'checked' : ''}>
            </label>
          ` : ''}
          <div id="esc-erro" class="erro-card hidden"></div>
          <button type="submit" id="btn-salvar-escola" class="btn btn-primario btn-block">${editando ? 'Salvar alterações' : 'Criar escola'}</button>
        </form>
      </div>
    `);

    document.getElementById('form-escola').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const erroEl = document.getElementById('esc-erro');
      const btn = document.getElementById('btn-salvar-escola');
      erroEl.classList.add('hidden');
      btn.disabled = true;

      const payload = editando ? {
        action: 'editar_escola',
        escola_id: e.id,
        nome: document.getElementById('esc-nome').value.trim(),
        logo_url: document.getElementById('esc-logo').value.trim(),
        whatsapp_contato: document.getElementById('esc-whats').value.trim(),
        cor_primaria: document.getElementById('esc-prim').value.trim(),
        cor_destaque: document.getElementById('esc-dest').value.trim(),
        cor_fundo: document.getElementById('esc-fundo').value.trim(),
        exibir_promover: document.getElementById('esc-promover').checked,
        ativa: document.getElementById('esc-ativa').checked
      } : {
        action: 'criar_escola',
        slug: API.normalizarSlug(document.getElementById('esc-slug').value),
        nome: document.getElementById('esc-nome').value.trim(),
        logo_url: document.getElementById('esc-logo').value.trim(),
        whatsapp_contato: document.getElementById('esc-whats').value.trim(),
        cor_primaria: document.getElementById('esc-prim').value.trim(),
        cor_destaque: document.getElementById('esc-dest').value.trim(),
        cor_fundo: document.getElementById('esc-fundo').value.trim(),
        exibir_promover: document.getElementById('esc-promover').checked
      };

      try {
        await API.callFunction('admin-promover', payload, 'staff');
        closeModal();
        API.toast(editando ? 'Escola atualizada.' : 'Escola criada com sucesso!', 'ok');
        await carregarEscolas();
      } catch (err) {
        erroEl.textContent = err && err.message ? err.message : 'Erro ao salvar escola.';
        erroEl.classList.remove('hidden');
        btn.disabled = false;
      }
    });
  }

  function abrirModalCoordenador(escola) {
    openModal(`
      <div class="stack">
        <div class="row-between">
          <h2 class="h2">Novo coordenador · ${esc(escola.nome)}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Fechar</button>
        </div>
        <form id="form-coord" class="stack" novalidate>
          <div class="field">
            <label class="label" for="co-nome">Nome completo</label>
            <input id="co-nome" class="input" type="text" required placeholder="ex.: Maria Souza">
          </div>
          <div class="field">
            <label class="label" for="co-email">E-mail institucional</label>
            <input id="co-email" class="input" type="email" required placeholder="coordenacao@escola.com.br">
          </div>
          <div class="field">
            <label class="label" for="co-senha">Senha inicial (opcional — deixe em branco para gerar)</label>
            <input id="co-senha" class="input" type="text" placeholder="Mín. 6 caracteres">
          </div>
          <div id="co-erro" class="erro-card hidden"></div>
          <button type="submit" id="btn-criar-coord" class="btn btn-primario btn-block">Criar acesso da coordenação</button>
        </form>
        <div id="co-resultado" class="hidden"></div>
      </div>
    `);

    document.getElementById('form-coord').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const erroEl = document.getElementById('co-erro');
      const resEl = document.getElementById('co-resultado');
      const btn = document.getElementById('btn-criar-coord');
      erroEl.classList.add('hidden');
      btn.disabled = true;

      try {
        const res = await API.callFunction('admin-promover', {
          action: 'criar_coordenador',
          escola_id: escola.id,
          nome: document.getElementById('co-nome').value.trim(),
          email: document.getElementById('co-email').value.trim(),
          senha: document.getElementById('co-senha').value.trim() || undefined
        }, 'staff');
        const c = res.coordenador;
        const linkCoord = Theme.isEscolaFixa()
          ? `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}escola.html`
          : `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}escola.html?escola=${escola.slug}`;
        const txt = `Acesso Coordenação — ${escola.nome}\nLink: ${linkCoord}\nE-mail: ${c.email}\nSenha inicial: ${c.senha_inicial}`;
        document.getElementById('form-coord').classList.add('hidden');
        resEl.classList.remove('hidden');
        resEl.innerHTML = `
          <div class="card-aviso stack-sm">
            <strong>Coordenador criado com sucesso!</strong>
            <div class="small">E-mail: <span class="mono">${esc(c.email)}</span></div>
            <div class="small">Senha inicial: <span class="cred-pill">${esc(c.senha_inicial)}</span></div>
            <p class="xs mb-0">Anote ou copie agora — a senha inicial não poderá ser consultada depois.</p>
            <button type="button" class="btn btn-primario btn-sm" id="btn-copiar-coord">Copiar credenciais</button>
          </div>
        `;
        document.getElementById('btn-copiar-coord').addEventListener('click', async () => {
          await API.copiarTexto(txt);
          API.toast('Credenciais copiadas!', 'ok');
        });
        await carregarEscolas();
      } catch (err) {
        erroEl.textContent = err && err.message ? err.message : 'Erro ao criar coordenador.';
        erroEl.classList.remove('hidden');
        btn.disabled = false;
      }
    });
  }

  async function baixarBackup() {
    const btn = document.getElementById('btn-backup');
    if (btn) { btn.disabled = true; btn.textContent = 'Gerando backup...'; }
    try {
      const data = await API.callFunction('admin-promover', { action: 'backup_global' }, 'staff');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const hoje = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `promover-fund2-backup-${hoje}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      localStorage.setItem(BACKUP_KEY, new Date().toISOString());
      API.toast('Backup baixado com sucesso!', 'ok');
      render();
    } catch (err) {
      API.toast((err && err.message) || 'Erro ao gerar backup.', 'erro');
      if (btn) { btn.disabled = false; btn.textContent = '↓ Baixar Backup (.json)'; }
    }
  }

  function render() {
    const app = document.getElementById('app');
    if (!app) return;

    if (!isSuperAdmin()) {
      app.innerHTML = renderLogin();
      const form = document.getElementById('form-login-admin');
      if (form) {
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const erroEl = document.getElementById('adm-login-erro');
          const btn = document.getElementById('btn-adm-login');
          erroEl.classList.add('hidden');
          btn.disabled = true;
          btn.textContent = 'Entrando...';
          try {
            const sessao = await API.loginStaff(
              document.getElementById('adm-email').value,
              document.getElementById('adm-senha').value,
              ['super_admin']
            );
            state.sessao = sessao;
            await carregarEscolas();
          } catch (err) {
            erroEl.textContent = (err && err.message) || 'Acesso negado.';
            erroEl.classList.remove('hidden');
            btn.disabled = false;
            btn.textContent = 'Entrar no Super Admin →';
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

    app.innerHTML = renderDashboard();

    app.querySelector('[data-acao="sair"]').addEventListener('click', async () => {
      await API.logout('staff');
      state.sessao = null;
      state.escolas = [];
      render();
    });
    app.querySelector('[data-acao="trocar-senha"]').addEventListener('click', () => {
      API.abrirModalTrocarSenha('staff', () => {
        state.sessao = API.getSessao('staff');
        render();
      });
    });
    const btnNova = app.querySelector('[data-acao="nova-escola"]');
    if (btnNova) btnNova.addEventListener('click', () => abrirModalEscola(null));
    app.querySelector('[data-acao="recarregar"]').addEventListener('click', carregarEscolas);
    const btnBackup = document.getElementById('btn-backup');
    if (btnBackup) btnBackup.addEventListener('click', baixarBackup);

    app.querySelectorAll('[data-acao="editar-escola"]').forEach((b) => {
      b.addEventListener('click', () => {
        const escObj = state.escolas.find((x) => x.id === b.dataset.id);
        if (escObj) abrirModalEscola(escObj);
      });
    });

    app.querySelectorAll('[data-acao="novo-coord"]').forEach((b) => {
      b.addEventListener('click', () => {
        const escObj = state.escolas.find((x) => x.id === b.dataset.id);
        if (escObj) abrirModalCoordenador(escObj);
      });
    });
  }

  API.registrarSW();
  API.iniciarBannerOffline();
  Theme.aplicarTemaEscola(Theme.DEFAULT_ESCOLA);
  render();
  if (isSuperAdmin()) carregarEscolas();
})();
