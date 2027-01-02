/* Camada de API Supabase + Sessões Isoladas + Utilitários — Promover Fund. II
   REGRA CRÍTICA: NUNCA enviar sb_publishable_... no header Authorization.
   - Endpoints públicos: somente header `apikey: CONFIG_CLOUD.anonKey`.
   - Endpoints autenticados: `apikey: CONFIG_CLOUD.anonKey` + `Authorization: Bearer <access_token>`.
   Versão: 0.5.3 */
(function () {
  'use strict';

  const APP_VERSION = '0.5.3';
  const SESSAO_KEYS = {
    aluno: 'pf2:sessao:aluno',
    staff: 'pf2:sessao:staff'
  };

  let mapaCache = null;

  function getConfig() {
    const cfg = window.CONFIG_CLOUD || {};
    const url = String(cfg.url || '').replace(/\/+$/, '');
    const anonKey = String(cfg.anonKey || '').trim();
    return { url, anonKey, escolaPadrao: cfg.escolaPadrao || 'promover' };
  }

  function assertConfig() {
    const cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) {
      throw new Error('Configuração da nuvem ausente. Verifique js/config-cloud.js.');
    }
    return cfg;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizarSlug(raw) {
    return String(raw ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]/g, '');
  }

  function normalizarUsuario(raw) {
    return String(raw ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '.')
      .replace(/[^a-z0-9._-]/g, '')
      .replace(/\.{2,}/g, '.')
      .replace(/^[._-]+|[._-]+$/g, '');
  }

  function normalizarBusca(raw) {
    return String(raw ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function formatarDataBR(val) {
    if (!val) return '—';
    const s = String(val);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('pt-BR');
  }

  function formatarDataHoraBR(val) {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  async function copiarTexto(texto) {
    const val = String(texto ?? '');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(val);
        return true;
      }
    } catch {
      // fallback abaixo
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }

  function toast(msg, tipo) {
    let root = document.getElementById('toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toast-root';
      document.body.appendChild(root);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (tipo ? ' ' + tipo : '');
    el.setAttribute('role', 'status');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function iniciarBannerOffline() {
    let el = document.getElementById('offline-banner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'offline-banner';
      el.className = 'offline-banner';
      el.setAttribute('role', 'alert');
      document.body.prepend(el);
    }
    el.textContent = 'Modo offline — seu progresso será salvo e enviado quando a internet voltar.';
    const sync = () => {
      el.classList.toggle('ativo', !navigator.onLine);
    };
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    sync();
  }

  function registrarSW() {
    if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
      navigator.serviceWorker.register('./sw.js?v=' + APP_VERSION).catch(() => {});
    }
  }

  // ===== Isolamento de localStorage (LGPD laboratório) =====
  function getSessao(tipo) {
    try {
      const raw = localStorage.getItem(SESSAO_KEYS[tipo] || SESSAO_KEYS.aluno);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.access_token ? parsed : null;
    } catch {
      return null;
    }
  }

  function setSessao(tipo, sessao) {
    const key = SESSAO_KEYS[tipo] || SESSAO_KEYS.aluno;
    if (!sessao) {
      localStorage.removeItem(key);
      return;
    }
    localStorage.setItem(key, JSON.stringify(sessao));
  }

  function clearSessao(tipo) {
    localStorage.removeItem(SESSAO_KEYS[tipo] || SESSAO_KEYS.aluno);
  }

  function userStorageKey(escolaSlug, userId, chave) {
    const s = normalizarSlug(escolaSlug || 'promover') || 'promover';
    const u = String(userId || 'anon').replace(/[^a-zA-Z0-9-]/g, '');
    const k = String(chave || '').replace(/[^a-zA-Z0-9._-]/g, '');
    return `pf2:${s}:${u}:${k}`;
  }

  function getUserData(escolaSlug, userId, chave, fallback) {
    try {
      const raw = localStorage.getItem(userStorageKey(escolaSlug, userId, chave));
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function setUserData(escolaSlug, userId, chave, valor) {
    try {
      localStorage.setItem(userStorageKey(escolaSlug, userId, chave), JSON.stringify(valor));
    } catch {
      // ignora quota cheia
    }
  }

  function tokenExpirando(sessao) {
    if (!sessao || !sessao.expires_at) return false;
    const agoraSeg = Math.floor(Date.now() / 1000);
    return Number(sessao.expires_at) <= agoraSeg + 60;
  }

  async function lerRespostaJson(res) {
    const txt = await res.text();
    if (!txt) return null;
    try {
      return JSON.parse(txt);
    } catch {
      return { raw: txt };
    }
  }

  // ===== Refresh de Token (somente apikey, nunca Authorization) =====
  async function refreshSession(tipo) {
    const sessao = getSessao(tipo);
    if (!sessao || !sessao.refresh_token) return null;
    const cfg = assertConfig();
    try {
      const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'apikey': cfg.anonKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refresh_token: sessao.refresh_token })
      });
      if (!res.ok) {
        if (res.status === 400 || res.status === 401) clearSessao(tipo);
        return null;
      }
      const data = await lerRespostaJson(res);
      if (!data || !data.access_token) return null;
      const nova = Object.assign({}, sessao, {
        access_token: data.access_token,
        refresh_token: data.refresh_token || sessao.refresh_token,
        expires_in: data.expires_in,
        expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600)),
        token_type: data.token_type || 'bearer'
      });
      setSessao(tipo, nova);
      return nova;
    } catch {
      return null;
    }
  }

  async function garantirSessaoValida(tipo) {
    let sessao = getSessao(tipo);
    if (!sessao) return null;
    if (tokenExpirando(sessao)) {
      const renovada = await refreshSession(tipo);
      if (renovada) sessao = renovada;
    }
    return sessao;
  }

  // ===== Branding Público (GET auth-aluno?escola=<slug>, somente apikey) =====
  async function getBranding(slug) {
    const cfg = assertConfig();
    const s = normalizarSlug(slug || cfg.escolaPadrao);
    const res = await fetch(`${cfg.url}/functions/v1/auth-aluno?escola=${encodeURIComponent(s)}`, {
      method: 'GET',
      headers: {
        'apikey': cfg.anonKey
      }
    });
    const data = await lerRespostaJson(res);
    if (!res.ok || !data || !data.ok) {
      const err = new Error((data && data.error) || 'Escola não encontrada.');
      err.status = res.status;
      err.code = data && data.code;
      throw err;
    }
    return data.escola;
  }

  // ===== Login do Aluno sem e-mail (POST auth-aluno, somente apikey) =====
  async function loginAluno(slug, usuario, senha) {
    const cfg = assertConfig();
    const res = await fetch(`${cfg.url}/functions/v1/auth-aluno`, {
      method: 'POST',
      headers: {
        'apikey': cfg.anonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        escola_slug: normalizarSlug(slug),
        usuario: normalizarUsuario(usuario),
        senha: String(senha || '')
      })
    });
    const data = await lerRespostaJson(res);
    if (!res.ok || !data || !data.ok) {
      const err = new Error((data && data.error) || 'Usuário ou senha incorretos.');
      err.status = res.status;
      err.code = data && data.code;
      throw err;
    }
    const sessao = {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      expires_at: data.session.expires_at || (Math.floor(Date.now() / 1000) + Number(data.session.expires_in || 3600)),
      token_type: data.session.token_type || 'bearer',
      user: data.user,
      turma: data.turma || null,
      escola: data.escola
    };
    setSessao('aluno', sessao);
    return sessao;
  }

  // ===== Login Staff (email real via GoTrue + validação de perfil/escola) =====
  async function loginStaff(email, password, rolesPermitidos) {
    const cfg = assertConfig();
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'apikey': cfg.anonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: String(email || '').trim().toLowerCase(),
        password: String(password || '')
      })
    });
    const authData = await lerRespostaJson(res);
    if (!res.ok || !authData || !authData.access_token || !authData.user) {
      const err = new Error('E-mail ou senha incorretos.');
      err.status = res.status;
      throw err;
    }

    const token = authData.access_token;
    const uid = authData.user.id;
    const pRes = await fetch(
      `${cfg.url}/rest/v1/perfis?user_id=eq.${encodeURIComponent(uid)}&select=user_id,escola_id,turma_id,role,nome,usuario_login,email_contato,status_acesso,precisa_trocar_senha`,
      {
        headers: {
          'apikey': cfg.anonKey,
          'Authorization': `Bearer ${token}`
        }
      }
    );
    const perfis = await lerRespostaJson(pRes);
    const perfil = Array.isArray(perfis) ? perfis[0] : null;
    if (!pRes.ok || !perfil) {
      throw new Error('Perfil de acesso não encontrado. Fale com a administração.');
    }
    if (perfil.status_acesso !== 'ativo') {
      throw new Error('Este acesso está pausado ou arquivado.');
    }
    if (Array.isArray(rolesPermitidos) && rolesPermitidos.length && !rolesPermitidos.includes(perfil.role)) {
      const err = new Error('Seu perfil não tem permissão para este painel.');
      err.code = 'ROLE_MISMATCH';
      err.role = perfil.role;
      throw err;
    }

    const eRes = await fetch(
      `${cfg.url}/rest/v1/escolas?id=eq.${encodeURIComponent(perfil.escola_id)}&select=id,slug,nome,logo_url,cor_primaria,cor_destaque,cor_fundo,exibir_promover,whatsapp_contato,ativa`,
      {
        headers: {
          'apikey': cfg.anonKey,
          'Authorization': `Bearer ${token}`
        }
      }
    );
    const escolas = await lerRespostaJson(eRes);
    const escola = Array.isArray(escolas) ? escolas[0] : null;
    if (!eRes.ok || !escola) {
      throw new Error('Escola vinculada não encontrada.');
    }
    if (perfil.role !== 'super_admin' && !escola.ativa) {
      throw new Error('Esta escola está temporariamente pausada.');
    }

    const sessao = {
      access_token: token,
      refresh_token: authData.refresh_token,
      expires_in: authData.expires_in,
      expires_at: authData.expires_at || (Math.floor(Date.now() / 1000) + Number(authData.expires_in || 3600)),
      token_type: authData.token_type || 'bearer',
      perfil,
      escola
    };
    setSessao('staff', sessao);
    return sessao;
  }

  // ===== Edge Function autenticada com retry automático em 401 =====
  async function callFunction(fnName, body, tipo, _retry) {
    const cfg = assertConfig();
    const sessao = await garantirSessaoValida(tipo);
    if (!sessao || !sessao.access_token) {
      const err = new Error('Sessão expirada. Faça login novamente.');
      err.status = 401;
      err.code = 'MISSING_SESSION';
      throw err;
    }

    const res = await fetch(`${cfg.url}/functions/v1/${fnName}`, {
      method: 'POST',
      headers: {
        'apikey': cfg.anonKey,
        'Authorization': `Bearer ${sessao.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body || {})
    });

    if (res.status === 401 && !_retry) {
      const renovada = await refreshSession(tipo);
      if (renovada) return callFunction(fnName, body, tipo, true);
    }

    const data = await lerRespostaJson(res);
    if (!res.ok || (data && data.ok === false)) {
      const err = new Error((data && (data.error || data.message)) || 'Não foi possível concluir a ação agora.');
      err.status = res.status;
      err.code = data && data.code;
      throw err;
    }
    return data;
  }

  // ===== PostgREST autenticado com retry automático em 401 =====
  async function rest(pathWithQuery, opts, tipo, _retry) {
    const cfg = assertConfig();
    const sessao = await garantirSessaoValida(tipo);
    if (!sessao || !sessao.access_token) {
      const err = new Error('Sessão expirada. Faça login novamente.');
      err.status = 401;
      throw err;
    }

    const options = opts || {};
    const headers = {
      'apikey': cfg.anonKey,
      'Authorization': `Bearer ${sessao.access_token}`
    };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (options.prefer) {
      headers['Prefer'] = options.prefer;
    }

    const res = await fetch(`${cfg.url}/rest/v1/${pathWithQuery}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    });

    if (res.status === 401 && !_retry) {
      const renovada = await refreshSession(tipo);
      if (renovada) return rest(pathWithQuery, opts, tipo, true);
    }

    const data = await lerRespostaJson(res);
    if (!res.ok) {
      const msg = (data && (data.message || data.error || data.hint)) || 'Erro ao consultar dados.';
      const err = new Error(msg);
      err.status = res.status;
      err.details = data;
      throw err;
    }
    return data;
  }

  // ===== RPC autenticada via PostgREST =====
  async function rpc(fnName, params, tipo) {
    return rest(`rpc/${fnName}`, { method: 'POST', body: params || {} }, tipo);
  }

  // ===== Storage autenticado (Supabase Storage Free) =====
  function encodeStoragePath(objectPath) {
    return String(objectPath || '')
      .split('/')
      .filter(Boolean)
      .map(encodeURIComponent)
      .join('/');
  }

  async function uploadStorage(bucket, objectPath, blob, contentType, tipo, _retry) {
    const cfg = assertConfig();
    const sessao = await garantirSessaoValida(tipo);
    if (!sessao || !sessao.access_token) {
      const err = new Error('Sessão expirada. Faça login novamente.');
      err.status = 401;
      throw err;
    }

    const encodedPath = encodeStoragePath(objectPath);
    const res = await fetch(`${cfg.url}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`, {
      method: 'POST',
      headers: {
        'apikey': cfg.anonKey,
        'Authorization': `Bearer ${sessao.access_token}`,
        'Content-Type': contentType || (blob && blob.type) || 'image/webp',
        'x-upsert': 'true'
      },
      body: blob
    });

    if (res.status === 401 && !_retry) {
      const renovada = await refreshSession(tipo);
      if (renovada) return uploadStorage(bucket, objectPath, blob, contentType, tipo, true);
    }

    const data = await lerRespostaJson(res);
    if (!res.ok) {
      const err = new Error((data && (data.message || data.error)) || 'Não foi possível enviar a imagem agora.');
      err.status = res.status;
      throw err;
    }
    return { ok: true, key: `${bucket}/${objectPath}`, data };
  }

  async function deleteStorage(bucket, objectPath, tipo, _retry) {
    const cfg = assertConfig();
    const sessao = await garantirSessaoValida(tipo);
    if (!sessao || !sessao.access_token) return { ok: false };

    const encodedPath = encodeStoragePath(objectPath);
    const res = await fetch(`${cfg.url}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`, {
      method: 'DELETE',
      headers: {
        'apikey': cfg.anonKey,
        'Authorization': `Bearer ${sessao.access_token}`
      }
    });

    if (res.status === 401 && !_retry) {
      const renovada = await refreshSession(tipo);
      if (renovada) return deleteStorage(bucket, objectPath, tipo, true);
    }

    if (res.status === 404) return { ok: true, notFound: true };
    return { ok: res.ok, status: res.status };
  }

  async function logout(tipo) {
    const sessao = getSessao(tipo);
    clearSessao(tipo);
    if (!sessao || !sessao.access_token) return;
    try {
      const cfg = getConfig();
      if (cfg.url && cfg.anonKey) {
        await fetch(`${cfg.url}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            'apikey': cfg.anonKey,
            'Authorization': `Bearer ${sessao.access_token}`
          }
        });
      }
    } catch {
      // logout local já efetuado
    }
  }

  async function carregarMapaBNCC() {
    if (mapaCache) return mapaCache;
    const res = await fetch(`conteudo/mapa-bncc.json?v=${APP_VERSION}`);
    if (!res.ok) throw new Error('Não foi possível carregar o mapa de matérias.');
    mapaCache = await res.json();
    return mapaCache;
  }

  async function alterarPropriaSenha(novaSenha, tipo, _retry) {
    const senha = String(novaSenha || '');
    if (senha.length < 6 || senha.length > 128) {
      throw new Error('A nova senha deve ter entre 6 e 128 caracteres.');
    }
    const cfg = assertConfig();
    const sessao = await garantirSessaoValida(tipo);
    if (!sessao || !sessao.access_token) {
      const err = new Error('Sessão expirada. Faça login novamente.');
      err.status = 401;
      throw err;
    }

    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        'apikey': cfg.anonKey,
        'Authorization': `Bearer ${sessao.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password: senha })
    });

    if (res.status === 401 && !_retry) {
      const renovada = await refreshSession(tipo);
      if (renovada) return alterarPropriaSenha(senha, tipo, true);
    }

    const data = await lerRespostaJson(res);
    if (!res.ok) {
      const msg = (data && (data.msg || data.message || data.error_description || data.error)) || 'Não foi possível alterar a senha agora.';
      throw new Error(msg);
    }

    const uid = (sessao.perfil && sessao.perfil.user_id) || (sessao.user && sessao.user.id);
    if (uid) {
      try {
        await rest(`perfis?user_id=eq.${encodeURIComponent(uid)}`, {
          method: 'PATCH',
          body: { precisa_trocar_senha: false }
        }, tipo);
      } catch {
        // não bloqueia se a atualização da flag falhar
      }
    }

    const atualizada = Object.assign({}, sessao);
    if (atualizada.perfil) atualizada.perfil = Object.assign({}, atualizada.perfil, { precisa_trocar_senha: false });
    if (atualizada.user) atualizada.user = Object.assign({}, atualizada.user, { precisa_trocar_senha: false });
    setSessao(tipo, atualizada);
    return { ok: true };
  }

  function abrirModalTrocarSenha(tipo, onSucesso) {
    let root = document.getElementById('modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modal-root';
      document.body.appendChild(root);
    }
    const fechar = () => { root.innerHTML = ''; };
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-senha-bg">
        <div class="modal-card stack" role="dialog" aria-modal="true" aria-labelledby="modal-senha-titulo">
          <div class="row-between">
            <h2 class="h2" id="modal-senha-titulo">Alterar minha senha</h2>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-fechar-senha" aria-label="Fechar">✕</button>
          </div>
          <p class="small muted mb-0">Escolha uma senha pessoal com pelo menos 6 caracteres.</p>
          <form id="form-trocar-senha" class="stack" novalidate>
            <div class="field">
              <label class="label" for="ts-nova">Nova senha</label>
              <input id="ts-nova" type="password" class="input" autocomplete="new-password" minlength="6" maxlength="128" required placeholder="Mínimo 6 caracteres">
            </div>
            <div class="field">
              <label class="label" for="ts-confirma">Confirmar nova senha</label>
              <input id="ts-confirma" type="password" class="input" autocomplete="new-password" minlength="6" maxlength="128" required placeholder="Repita a nova senha">
            </div>
            <div id="ts-erro" class="erro-card hidden" role="alert"></div>
            <div class="row-between" style="gap:8px;">
              <button type="button" class="btn btn-secundario" id="btn-cancelar-senha">Cancelar</button>
              <button type="submit" class="btn btn-primario" id="btn-salvar-senha">Salvar nova senha</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.getElementById('modal-senha-bg').addEventListener('click', (ev) => {
      if (ev.target.id === 'modal-senha-bg') fechar();
    });
    document.getElementById('btn-fechar-senha').addEventListener('click', fechar);
    document.getElementById('btn-cancelar-senha').addEventListener('click', fechar);

    const form = document.getElementById('form-trocar-senha');
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const s1 = document.getElementById('ts-nova').value;
      const s2 = document.getElementById('ts-confirma').value;
      const errEl = document.getElementById('ts-erro');
      const btn = document.getElementById('btn-salvar-senha');
      errEl.classList.add('hidden');
      if (s1.length < 6) {
        errEl.textContent = 'A nova senha deve ter pelo menos 6 caracteres.';
        errEl.classList.remove('hidden');
        return;
      }
      if (s1 !== s2) {
        errEl.textContent = 'As senhas não coincidem. Confira e tente novamente.';
        errEl.classList.remove('hidden');
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Salvando...';
      try {
        await alterarPropriaSenha(s1, tipo);
        fechar();
        toast('Senha atualizada com sucesso!', 'ok');
        if (typeof onSucesso === 'function') onSucesso();
      } catch (err) {
        errEl.textContent = (err && err.message) || 'Erro ao salvar a nova senha.';
        errEl.classList.remove('hidden');
        btn.disabled = false;
        btn.textContent = 'Salvar nova senha';
      }
    });
  }

  function _carregarBitmap(file) {
    if (typeof createImageBitmap === 'function') {
      return createImageBitmap(file).then((bmp) => ({
        source: bmp,
        width: bmp.width,
        height: bmp.height,
        cleanup: () => { try { bmp.close(); } catch {} }
      }));
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Arquivo de imagem inválido ou corrompido.'));
        img.onload = () => resolve({
          source: img,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          cleanup: () => {}
        });
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function _canvasParaWebP(canvas, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) reject(new Error('Seu navegador não conseguiu converter a imagem para WebP.'));
        else resolve(blob);
      }, 'image/webp', quality);
    });
  }

  async function comprimirParaWebP(file, opts) {
    const o = Object.assign({ maxLargura: 1200, maxBytes: 150 * 1024, preservarTransparencia: false }, opts || {});
    const tiposAceitos = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!file || !tiposAceitos.has(String(file.type || '').toLowerCase())) {
      throw new Error('Formato não suportado. Envie uma imagem JPG, PNG ou WebP.');
    }

    const loaded = await _carregarBitmap(file);
    try {
      let escala = loaded.width > o.maxLargura ? (o.maxLargura / loaded.width) : 1;
      const qualidades = [0.82, 0.72, 0.62, 0.50, 0.40];
      let blobFinal = null;
      let largura = Math.max(1, Math.round(loaded.width * escala));
      let altura = Math.max(1, Math.round(loaded.height * escala));

      for (let tentativa = 0; tentativa < 3; tentativa++) {
        largura = Math.max(1, Math.round(loaded.width * escala));
        altura = Math.max(1, Math.round(loaded.height * escala));
        const canvas = document.createElement('canvas');
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext('2d');
        if (!o.preservarTransparencia) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, largura, altura);
        } else {
          ctx.clearRect(0, 0, largura, altura);
        }
        ctx.drawImage(loaded.source, 0, 0, largura, altura);

        for (const q of qualidades) {
          const blob = await _canvasParaWebP(canvas, q);
          if (blob.type !== 'image/webp') {
            throw new Error('Conversão para WebP indisponível neste navegador.');
          }
          blobFinal = blob;
          if (blob.size <= o.maxBytes) {
            return {
              blob: blobFinal,
              largura,
              altura,
              tamanhoKb: Math.max(1, Math.round(blobFinal.size / 1024))
            };
          }
        }
        escala *= 0.8;
      }

      if (!blobFinal || blobFinal.size > o.maxBytes) {
        throw new Error(`A imagem ficou acima de ${Math.round(o.maxBytes / 1024)} KB mesmo após compressão.`);
      }
      return {
        blob: blobFinal,
        largura,
        altura,
        tamanhoKb: Math.max(1, Math.round(blobFinal.size / 1024))
      };
    } finally {
      loaded.cleanup();
    }
  }

  function linkAcessoAluno(slug) {
    const base = window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    if (window.CONFIG_CLOUD && window.CONFIG_CLOUD.escolaFixa === true) {
      return `${base}index.html`;
    }
    return `${base}index.html?escola=${encodeURIComponent(normalizarSlug(slug || 'promover'))}`;
  }

  window.PromoverAPI = {
    APP_VERSION,
    escapeHtml,
    normalizarSlug,
    normalizarUsuario,
    normalizarBusca,
    formatarDataBR,
    formatarDataHoraBR,
    copiarTexto,
    toast,
    iniciarBannerOffline,
    registrarSW,
    getSessao,
    setSessao,
    clearSessao,
    getUserData,
    setUserData,
    refreshSession,
    getBranding,
    loginAluno,
    loginStaff,
    callFunction,
    rest,
    rpc,
    uploadStorage,
    deleteStorage,
    alterarPropriaSenha,
    abrirModalTrocarSenha,
    comprimirParaWebP,
    logout,
    carregarMapaBNCC,
    linkAcessoAluno
  };
})();
