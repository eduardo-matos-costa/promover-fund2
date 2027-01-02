/* Motor de Estudo — Base Estática + Delta, Sanitizadores HTML/SVG,
   Progresso Local-First + RPC Otimista, Relatório Diagnóstico e WhatsApp.
   REGRA INEGOCIÁVEL:
   - Alternativas A–D fixas (nunca embaralhar).
   - ZERO códigos BNCC ou IDs internos em qualquer texto exibido ao aluno/pais.
   - Zero libs externas. Versão: 0.5.3 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;

  const BNCC_TEXT_RE = /\bEF(0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}\b/gi;
  const ASSUNTO_ID_TEXT_RE = /\bef0[6-9]-(por|mat|cie|his|geo|ing)-b[1-4]-\d{2}\b/gi;
  const FRAC_RE = /\[\[frac:([^|\[\]]+)\|([^|\[\]]+)\]\]/g;
  const FRAC_CLASSES_OK = new Set(['frac', 'frac-num', 'frac-den']);
  const ALTS_ORDER = ['A', 'B', 'C', 'D'];
  const FONT_ESCALAS = [90, 100, 112, 124];

  const MOTIVOS_ERRO = [
    { id: 'conteudo', label: 'Faltou conteúdo' },
    { id: 'interpretacao', label: 'Interpretação' },
    { id: 'desatencao', label: 'Desatenção / conta' },
    { id: 'pressa', label: 'Pressa' }
  ];

  const MOTIVOS_MAP = {};
  MOTIVOS_ERRO.forEach((m) => { MOTIVOS_MAP[m.id] = m; });

  const NIVEIS_INFO = {
    1: { id: 1, nome: 'Básica', plural: 'Básicas', classe: 'badge-ok' },
    2: { id: 2, nome: 'Intermediária', plural: 'Intermediárias', classe: 'badge-adeq' },
    3: { id: 3, nome: 'Desafio', plural: 'Desafio', classe: 'badge-desafio' }
  };

  const HTML_TAGS_OK = new Set([
    'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'SUB', 'SUP',
    'UL', 'OL', 'LI', 'BLOCKQUOTE', 'CODE', 'SPAN', 'DIV',
    'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'H3', 'H4', 'HR'
  ]);
  const HTML_TAGS_DROP_CONTENT = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FOREIGNOBJECT',
    'LINK', 'META', 'FORM', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'IMG', 'SVG', 'NOSCRIPT'
  ]);
  const HTML_ATTRS_OK = new Set(['colspan', 'rowspan', 'aria-label', 'role']);

  const SVG_TAGS_OK = new Set([
    'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
    'text', 'tspan', 'defs', 'marker', 'clippath', 'lineargradient', 'radialgradient',
    'stop', 'title', 'desc'
  ]);
  const SVG_TAGS_DROP = new Set([
    'script', 'foreignobject', 'image', 'use', 'iframe', 'a', 'style',
    'animate', 'animatetransform', 'animatemotion', 'set'
  ]);

  const baseCache = new Map();
  let syncTimer = null;
  let onlineListenerAtivo = false;
  let getSessaoRef = null;
  let onSyncedRef = null;

  function hojeISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dia}`;
  }

  function nomeSerie(serieId) {
    const n = String(serieId || '').replace(/^ef0?/i, '');
    return n ? `${n}º ano` : '';
  }

  function limparTextoAluno(str) {
    return String(str ?? '')
      .replace(BNCC_TEXT_RE, '')
      .replace(ASSUNTO_ID_TEXT_RE, '')
      .replace(/\(\s*\)/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function renderTextoComFracoes(rawStr) {
    const escaped = API.escapeHtml(limparTextoAluno(rawStr));
    return escaped.replace(FRAC_RE, (_, num, den) => {
      const n = String(num).trim();
      const d = String(den).trim();
      if (!n || !d) return `${n}/${d}`;
      return `<span class="frac" role="math" aria-label="${n} sobre ${d}"><span class="frac-num">${n}</span><span class="frac-den">${d}</span></span>`;
    });
  }

  function fracoesParaTextoPuro(str) {
    return String(str ?? '').replace(FRAC_RE, (_, num, den) => `${String(num).trim()}/${String(den).trim()}`);
  }

  function expandirFracoesEmNo(parent, doc) {
    const filhos = Array.from(parent.childNodes);
    for (const node of filhos) {
      if (node.nodeType === Node.TEXT_NODE) {
        const val = node.nodeValue || '';
        if (!val.includes('[[frac:')) continue;
        FRAC_RE.lastIndex = 0;
        let lastIdx = 0;
        let match;
        const frag = doc.createDocumentFragment();
        while ((match = FRAC_RE.exec(val)) !== null) {
          if (match.index > lastIdx) {
            frag.appendChild(doc.createTextNode(val.slice(lastIdx, match.index)));
          }
          const n = String(match[1]).trim();
          const d = String(match[2]).trim();
          const wrap = doc.createElement('span');
          wrap.className = 'frac';
          wrap.setAttribute('role', 'math');
          wrap.setAttribute('aria-label', `${n} sobre ${d}`);
          const sNum = doc.createElement('span');
          sNum.className = 'frac-num';
          sNum.textContent = n;
          const sDen = doc.createElement('span');
          sDen.className = 'frac-den';
          sDen.textContent = d;
          wrap.appendChild(sNum);
          wrap.appendChild(sDen);
          frag.appendChild(wrap);
          lastIdx = match.index + match[0].length;
        }
        if (lastIdx < val.length) {
          frag.appendChild(doc.createTextNode(val.slice(lastIdx)));
        }
        parent.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        expandirFracoesEmNo(node, doc);
      }
    }
  }

  // ===== Sanitizador HTML (DOMParser whitelist + frações verticais seguras) =====
  function sanitizarHtml(rawHtml) {
    const input = String(rawHtml ?? '');
    if (!input.trim()) return '';
    let doc;
    try {
      doc = new DOMParser().parseFromString(input, 'text/html');
    } catch {
      return renderTextoComFracoes(input);
    }

    function limparNo(parent) {
      const filhos = Array.from(parent.childNodes);
      for (const node of filhos) {
        if (node.nodeType === Node.TEXT_NODE) continue;
        if (node.nodeType !== Node.ELEMENT_NODE) {
          node.remove();
          continue;
        }
        const tag = node.tagName.toUpperCase();
        if (HTML_TAGS_DROP_CONTENT.has(tag)) {
          node.remove();
          continue;
        }
        if (tag === 'A' || !HTML_TAGS_OK.has(tag)) {
          limparNo(node);
          while (node.firstChild) {
            parent.insertBefore(node.firstChild, node);
          }
          node.remove();
          continue;
        }
        const attrs = Array.from(node.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          const val = String(attr.value || '');
          if (tag === 'SPAN' && name === 'class') {
            const safeClasses = val.split(/\s+/).filter((c) => FRAC_CLASSES_OK.has(c));
            if (safeClasses.length) node.setAttribute('class', safeClasses.join(' '));
            else node.removeAttribute('class');
            continue;
          }
          if (name.startsWith('on') || !HTML_ATTRS_OK.has(name) || /javascript:|data:|https?:\/\//i.test(val)) {
            node.removeAttribute(attr.name);
          }
        }
        limparNo(node);
      }
    }

    limparNo(doc.body);
    expandirFracoesEmNo(doc.body, doc);
    return doc.body.innerHTML;
  }

  // ===== Sanitizador SVG (DOMParser + XMLSerializer, <= 25 KB, zero externo/JS) =====
  function sanitizarSvg(rawSvg) {
    const input = String(rawSvg ?? '').trim();
    if (!input) return '';
    try {
      if (new Blob([input]).size > 25 * 1024) return '';
    } catch {
      if (input.length > 25 * 1024) return '';
    }

    let doc;
    try {
      doc = new DOMParser().parseFromString(input, 'image/svg+xml');
    } catch {
      return '';
    }
    if (!doc || doc.querySelector('parsererror')) return '';
    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== 'svg') return '';

    function limparSvgNo(parent) {
      const filhos = Array.from(parent.childNodes);
      for (const node of filhos) {
        if (node.nodeType === Node.TEXT_NODE) continue;
        if (node.nodeType !== Node.ELEMENT_NODE) {
          node.remove();
          continue;
        }
        const tag = node.tagName.toLowerCase();
        if (SVG_TAGS_DROP.has(tag) || !SVG_TAGS_OK.has(tag)) {
          node.remove();
          continue;
        }
        const attrs = Array.from(node.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          const val = String(attr.value || '').trim();
          if (name.startsWith('on') || name === 'style') {
            node.removeAttribute(attr.name);
            continue;
          }
          if (name === 'href' || name === 'xlink:href') {
            if (!val.startsWith('#')) node.removeAttribute(attr.name);
            continue;
          }
          if (/javascript:|data:|https?:\/\//i.test(val)) {
            node.removeAttribute(attr.name);
          }
        }
        limparSvgNo(node);
      }
    }

    // Limpa atributos do root mantendo apenas xmlns oficial do SVG
    const rootAttrs = Array.from(root.attributes);
    for (const attr of rootAttrs) {
      const name = attr.name.toLowerCase();
      const val = String(attr.value || '').trim();
      if (name === 'xmlns' && val === 'http://www.w3.org/2000/svg') continue;
      if (name.startsWith('on') || name === 'style' || name === 'href' || name === 'xlink:href') {
        root.removeAttribute(attr.name);
        continue;
      }
      if (/javascript:|data:|https?:\/\//i.test(val)) {
        root.removeAttribute(attr.name);
      }
    }

    limparSvgNo(root);

    // Garante viewBox explícito para responsividade
    let vb = root.getAttribute('viewBox');
    if (!vb) {
      const w = parseFloat(root.getAttribute('width') || '');
      const h = parseFloat(root.getAttribute('height') || '');
      if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
        vb = `0 0 ${w} ${h}`;
        root.setAttribute('viewBox', vb);
      } else {
        return '';
      }
    }

    root.removeAttribute('width');
    root.removeAttribute('height');
    root.setAttribute('class', 'svg-didatico');
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    try {
      return new XMLSerializer().serializeToString(root);
    } catch {
      return '';
    }
  }

  function resolverImagemExtraUrl(path) {
    const p = String(path || '').trim();
    if (!p || !p.startsWith('escola-assets/') || p.includes('..') || !p.toLowerCase().endsWith('.webp')) {
      return '';
    }
    if (/[<>"'`]/.test(p)) return '';
    const cfg = window.CONFIG_CLOUD || {};
    const url = String(cfg.url || '').replace(/\/+$/, '');
    if (!url || !/^https:\/\//i.test(url)) return '';
    return `${url}/storage/v1/object/public/${p}`;
  }

  // ===== Motor Base Estática + Delta =====
  function deltaCacheKey(escolaSlug, assuntoId) {
    const s = API.normalizarSlug(escolaSlug || 'promover') || 'promover';
    const a = String(assuntoId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    return `pf2:delta:${s}:${a}`;
  }

  function lerDeltaCache(escolaSlug, assuntoId) {
    try {
      const raw = localStorage.getItem(deltaCacheKey(escolaSlug, assuntoId));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function salvarDeltaCache(escolaSlug, assuntoId, entry) {
    try {
      if (!entry) localStorage.removeItem(deltaCacheKey(escolaSlug, assuntoId));
      else localStorage.setItem(deltaCacheKey(escolaSlug, assuntoId), JSON.stringify(entry));
    } catch {
      // ignora quota cheia
    }
  }

  function normalizarAlternativas(altsRaw) {
    const out = {};
    const src = altsRaw && typeof altsRaw === 'object' ? altsRaw : {};
    ALTS_ORDER.forEach((k) => {
      out[k] = src[k] !== undefined && src[k] !== null ? String(src[k]) : '';
    });
    return out;
  }

  function aplicarDelta(baseDoc, deltaJson) {
    const doc = JSON.parse(JSON.stringify(baseDoc || {}));
    if (!deltaJson || typeof deltaJson !== 'object' || Array.isArray(deltaJson)) {
      return { assunto: doc, temDelta: false };
    }

    let aplicou = false;

    // 1. teoria_patches
    if (deltaJson.teoria_patches && typeof deltaJson.teoria_patches === 'object' && Array.isArray(doc.teoria)) {
      for (const [blocoId, patch] of Object.entries(deltaJson.teoria_patches)) {
        if (!patch || typeof patch !== 'object') continue;
        const bloco = doc.teoria.find((b) => b.id === blocoId);
        if (!bloco) continue;
        if (patch.titulo !== undefined) bloco.titulo = String(patch.titulo);
        if (patch.html !== undefined) bloco.html = String(patch.html);
        if (patch.guarde !== undefined) bloco.guarde = String(patch.guarde);
        if (patch.svg !== undefined) bloco.svg = String(patch.svg);
        bloco._editado = true;
        aplicou = true;
      }
    }

    // 2. imagens_extras
    if (Array.isArray(deltaJson.imagens_extras) && deltaJson.imagens_extras.length && Array.isArray(doc.teoria) && doc.teoria.length) {
      for (const img of deltaJson.imagens_extras) {
        if (!img || typeof img !== 'object' || !img.path) continue;
        const url = resolverImagemExtraUrl(img.path);
        if (!url) continue;
        const alvo = String(img.alvo || '');
        const match = alvo.match(/^teoria:([a-zA-Z0-9_-]+)$/);
        let bloco = match ? doc.teoria.find((b) => b.id === match[1]) : null;
        if (!bloco) bloco = doc.teoria[doc.teoria.length - 1];
        if (!Array.isArray(bloco.imagens_extras)) bloco.imagens_extras = [];
        bloco.imagens_extras.push({
          id: String(img.id || ''),
          url,
          legenda: String(img.legenda || ''),
          largura: Number(img.largura || 0) || null,
          altura: Number(img.altura || 0) || null
        });
        bloco._editado = true;
        aplicou = true;
      }
    }

    // 3. questoes_editadas (mantendo ordem fixa A–D)
    if (deltaJson.questoes_editadas && typeof deltaJson.questoes_editadas === 'object' && Array.isArray(doc.questoes)) {
      for (const [qid, patch] of Object.entries(deltaJson.questoes_editadas)) {
        if (!patch || typeof patch !== 'object') continue;
        const q = doc.questoes.find((item) => item.id === qid);
        if (!q) continue;
        if (patch.enunciado !== undefined) q.enunciado = String(patch.enunciado);
        if (patch.comentario !== undefined) q.comentario = String(patch.comentario);
        if (patch.correta !== undefined && ALTS_ORDER.includes(String(patch.correta))) q.correta = String(patch.correta);
        if (patch.habilidade !== undefined) q.habilidade = String(patch.habilidade);
        if ([1, 2, 3].includes(Number(patch.nivel))) q.nivel = Number(patch.nivel);
        if (patch.svg !== undefined) q.svg = String(patch.svg);
        if (patch.alternativas && typeof patch.alternativas === 'object') {
          q.alternativas = normalizarAlternativas(Object.assign({}, q.alternativas, patch.alternativas));
        }
        q._editado = true;
        aplicou = true;
      }
    }

    // 4. questoes_ocultas (nunca zera todas as questões)
    if (Array.isArray(deltaJson.questoes_ocultas) && deltaJson.questoes_ocultas.length && Array.isArray(doc.questoes)) {
      const ocultas = new Set(deltaJson.questoes_ocultas.map(String));
      const restantes = doc.questoes.filter((q) => !ocultas.has(q.id));
      if (restantes.length >= 1) {
        doc.questoes = restantes;
        aplicou = true;
      }
    }

    // 5. questoes_adicionadas
    if (Array.isArray(deltaJson.questoes_adicionadas) && deltaJson.questoes_adicionadas.length && Array.isArray(doc.questoes)) {
      const existentes = new Set(doc.questoes.map((q) => q.id));
      for (const qRaw of deltaJson.questoes_adicionadas) {
        if (!qRaw || typeof qRaw !== 'object') continue;
        const id = String(qRaw.id || '').trim();
        if (!id || existentes.has(id)) continue;
        const nivel = [1, 2, 3].includes(Number(qRaw.nivel)) ? Number(qRaw.nivel) : 2;
        const correta = String(qRaw.correta || '');
        if (!ALTS_ORDER.includes(correta)) continue;
        const alts = normalizarAlternativas(qRaw.alternativas);
        if (ALTS_ORDER.some((k) => !alts[k].trim())) continue;
        doc.questoes.push({
          id,
          nivel,
          habilidade: String(qRaw.habilidade || ''),
          enunciado: String(qRaw.enunciado || ''),
          alternativas: alts,
          correta,
          comentario: String(qRaw.comentario || ''),
          svg: qRaw.svg ? String(qRaw.svg) : '',
          _custom: true
        });
        existentes.add(id);
        aplicou = true;
      }
    }

    return { assunto: doc, temDelta: aplicou };
  }

  async function carregarBaseOficial(assuntoMeta) {
    const id = assuntoMeta.id;
    if (baseCache.has(id)) return baseCache.get(id);
    const arquivo = assuntoMeta.arquivo
      ? String(assuntoMeta.arquivo).replace(/\\/g, '/')
      : `conteudo/${assuntoMeta.serie}/${assuntoMeta.area}/${id}.json`;
    const res = await fetch(`${arquivo}?v=${API.APP_VERSION}`);
    if (!res.ok) {
      throw new Error('Ainda estamos preparando este assunto. Tente outro enquanto isso.');
    }
    const json = await res.json();
    // Garante ordem fixa das alternativas A-D
    if (Array.isArray(json.questoes)) {
      json.questoes = json.questoes.map((q) => Object.assign({}, q, {
        alternativas: normalizarAlternativas(q.alternativas)
      }));
    }
    baseCache.set(id, json);
    return json;
  }

  async function carregarAssuntoComDelta(assuntoMeta, escolaId, escolaSlug, versaoRemota) {
    const base = await carregarBaseOficial(assuntoMeta);
    const versao = Number(versaoRemota || 0);
    if (!versao || !escolaId) {
      salvarDeltaCache(escolaSlug, assuntoMeta.id, null);
      return { assunto: JSON.parse(JSON.stringify(base)), temDelta: false, deltaVersao: 0 };
    }

    const cached = lerDeltaCache(escolaSlug, assuntoMeta.id);
    if (cached && Number(cached.versao) === versao && cached.delta_json) {
      const merged = aplicarDelta(base, cached.delta_json);
      return { assunto: merged.assunto, temDelta: merged.temDelta, deltaVersao: versao };
    }

    try {
      const rows = await API.rest(
        `conteudo_deltas?escola_id=eq.${encodeURIComponent(escolaId)}&assunto_id=eq.${encodeURIComponent(assuntoMeta.id)}&select=versao,delta_json,updated_at`,
        {},
        'aluno'
      );
      const row = Array.isArray(rows) ? rows[0] : null;
      if (row && row.delta_json) {
        salvarDeltaCache(escolaSlug, assuntoMeta.id, {
          versao: Number(row.versao || versao),
          delta_json: row.delta_json,
          updated_at: row.updated_at || ''
        });
        const merged = aplicarDelta(base, row.delta_json);
        return { assunto: merged.assunto, temDelta: merged.temDelta, deltaVersao: Number(row.versao || versao) };
      }
      salvarDeltaCache(escolaSlug, assuntoMeta.id, null);
      return { assunto: JSON.parse(JSON.stringify(base)), temDelta: false, deltaVersao: 0 };
    } catch {
      if (cached && cached.delta_json) {
        const merged = aplicarDelta(base, cached.delta_json);
        return { assunto: merged.assunto, temDelta: merged.temDelta, deltaVersao: Number(cached.versao || versao) };
      }
      return { assunto: JSON.parse(JSON.stringify(base)), temDelta: false, deltaVersao: 0 };
    }
  }

  // ===== Progresso Local-First + Sincronização Otimista =====
  function estadoVazio() {
    return {
      v: 1,
      assuntos: {},
      dias_ativos: [],
      recentes: [],
      diag_pendentes: []
    };
  }

  function ctxChave(sessao) {
    if (!sessao || !sessao.user || !sessao.escola) return null;
    return { slug: sessao.escola.slug, uid: sessao.user.user_id };
  }

  function carregarProgressoLocal(sessao) {
    const ctx = ctxChave(sessao);
    if (!ctx) return estadoVazio();
    const raw = API.getUserData(ctx.slug, ctx.uid, 'progresso_v1', null);
    if (!raw || typeof raw !== 'object') return estadoVazio();
    return {
      v: 1,
      assuntos: raw.assuntos && typeof raw.assuntos === 'object' ? raw.assuntos : {},
      dias_ativos: Array.isArray(raw.dias_ativos) ? raw.dias_ativos : [],
      recentes: Array.isArray(raw.recentes) ? raw.recentes : [],
      diag_pendentes: Array.isArray(raw.diag_pendentes) ? raw.diag_pendentes : []
    };
  }

  function getMeta(sessao) {
    const ctx = ctxChave(sessao);
    if (!ctx) return { versao: 0, hash: '', dirty: false };
    const m = API.getUserData(ctx.slug, ctx.uid, 'progresso_meta', null);
    if (!m || typeof m !== 'object') return { versao: 0, hash: '', dirty: false };
    return {
      versao: Number(m.versao || 0),
      hash: String(m.hash || ''),
      dirty: Boolean(m.dirty)
    };
  }

  function setMeta(sessao, meta) {
    const ctx = ctxChave(sessao);
    if (!ctx) return;
    API.setUserData(ctx.slug, ctx.uid, 'progresso_meta', {
      versao: Number(meta.versao || 0),
      hash: String(meta.hash || ''),
      dirty: Boolean(meta.dirty)
    });
  }

  function salvarProgressoLocal(sessao, estado, marcarDirty) {
    const ctx = ctxChave(sessao);
    if (!ctx) return;
    API.setUserData(ctx.slug, ctx.uid, 'progresso_v1', estado);
    if (marcarDirty) {
      const m = getMeta(sessao);
      m.dirty = true;
      setMeta(sessao, m);
    }
  }

  function garantirProgAssunto(estado, assuntoId) {
    if (!estado.assuntos[assuntoId]) {
      estado.assuntos[assuntoId] = {
        teoria_lidos: [],
        tentativa: 1,
        respostas: {},
        revisao_superados: [],
        diag_enviado_tentativa: 0,
        ultimo_diag: null,
        updated_at: new Date().toISOString()
      };
    }
    const p = estado.assuntos[assuntoId];
    if (!Array.isArray(p.teoria_lidos)) p.teoria_lidos = [];
    if (!p.respostas || typeof p.respostas !== 'object') p.respostas = {};
    if (!Array.isArray(p.revisao_superados)) p.revisao_superados = [];
    if (!p.tentativa) p.tentativa = 1;
    if (!p.diag_enviado_tentativa) p.diag_enviado_tentativa = 0;
    return p;
  }

  function registrarDiaAtivo(estado) {
    const hoje = hojeISO();
    if (!Array.isArray(estado.dias_ativos)) estado.dias_ativos = [];
    if (!estado.dias_ativos.includes(hoje)) {
      estado.dias_ativos.push(hoje);
      estado.dias_ativos.sort();
      if (estado.dias_ativos.length > 60) {
        estado.dias_ativos = estado.dias_ativos.slice(-60);
      }
    }
  }

  function registrarRecente(estado, assuntoId) {
    if (!assuntoId) return;
    const lista = Array.isArray(estado.recentes) ? estado.recentes.filter((x) => x !== assuntoId) : [];
    lista.unshift(assuntoId);
    estado.recentes = lista.slice(0, 6);
  }

  function getFonteEscala(sessao) {
    const ctx = ctxChave(sessao);
    if (!ctx) return 100;
    const v = Number(API.getUserData(ctx.slug, ctx.uid, 'fonte_escala', 100));
    return FONT_ESCALAS.includes(v) ? v : 100;
  }

  function setFonteEscala(sessao, escala) {
    const val = FONT_ESCALAS.includes(Number(escala)) ? Number(escala) : 100;
    const ctx = ctxChave(sessao);
    if (ctx) API.setUserData(ctx.slug, ctx.uid, 'fonte_escala', val);
    return val;
  }

  function hashEstado(estado) {
    const str = JSON.stringify(estado || {});
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function uniaoUnica(a, b) {
    return Array.from(new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]));
  }

  function mesclarEstados(local, remoto) {
    const loc = local && typeof local === 'object' ? local : estadoVazio();
    const rem = remoto && typeof remoto === 'object' ? remoto : estadoVazio();
    const out = estadoVazio();
    out.dias_ativos = uniaoUnica(loc.dias_ativos, rem.dias_ativos).sort().slice(-60);
    out.recentes = uniaoUnica(loc.recentes, rem.recentes).slice(0, 6);
    out.diag_pendentes = Array.isArray(loc.diag_pendentes) ? loc.diag_pendentes.slice() : [];

    const ids = new Set([
      ...Object.keys(loc.assuntos || {}),
      ...Object.keys(rem.assuntos || {})
    ]);
    for (const id of ids) {
      const pa = loc.assuntos && loc.assuntos[id];
      const pb = rem.assuntos && rem.assuntos[id];
      if (pa && !pb) { out.assuntos[id] = JSON.parse(JSON.stringify(pa)); continue; }
      if (!pa && pb) { out.assuntos[id] = JSON.parse(JSON.stringify(pb)); continue; }
      const tA = new Date(pa.updated_at || 0).getTime() || 0;
      const tB = new Date(pb.updated_at || 0).getTime() || 0;
      const base = tA >= tB ? pa : pb;
      const outro = tA >= tB ? pb : pa;
      const merged = JSON.parse(JSON.stringify(base));
      merged.teoria_lidos = uniaoUnica(pa.teoria_lidos, pb.teoria_lidos);
      merged.revisao_superados = uniaoUnica(pa.revisao_superados, pb.revisao_superados);
      merged.tentativa = Math.max(Number(pa.tentativa || 1), Number(pb.tentativa || 1));
      merged.diag_enviado_tentativa = Math.max(Number(pa.diag_enviado_tentativa || 0), Number(pb.diag_enviado_tentativa || 0));
      if (Number(pa.tentativa || 1) === Number(pb.tentativa || 1)) {
        merged.respostas = Object.assign({}, outro.respostas || {}, base.respostas || {});
      }
      if (!merged.ultimo_diag && outro.ultimo_diag) {
        merged.ultimo_diag = outro.ultimo_diag;
      }
      out.assuntos[id] = merged;
    }
    return out;
  }

  function temDadosProgresso(estado) {
    if (!estado) return false;
    return Object.keys(estado.assuntos || {}).length > 0
      || (Array.isArray(estado.dias_ativos) && estado.dias_ativos.length > 0);
  }

  async function salvarProgressoNuvem(sessao, estado, _tentativaConflito) {
    if (!sessao || !sessao.user || !navigator.onLine) return { ok: false, offline: true };
    const meta = getMeta(sessao);
    // Não envia fila offline dentro de estado_json para mantê-lo enxuto
    const payload = {
      v: 1,
      assuntos: estado.assuntos || {},
      dias_ativos: estado.dias_ativos || [],
      recentes: estado.recentes || []
    };
    const hash = hashEstado(payload);
    try {
      const res = await API.rpc('salvar_progresso_aluno', {
        p_estado: payload,
        p_hash: hash,
        p_versao_esperada: meta.versao
      }, 'aluno');

      if (res && res.ok) {
        setMeta(sessao, { versao: Number(res.versao || meta.versao + 1), hash, dirty: false });
        return { ok: true, versao: res.versao };
      }

      if (res && res.conflict && !_tentativaConflito) {
        const uid = sessao.user.user_id;
        const rows = await API.rest(
          `progresso_alunos?user_id=eq.${encodeURIComponent(uid)}&select=versao,conteudo_hash,estado_json`,
          {},
          'aluno'
        );
        const rem = Array.isArray(rows) ? rows[0] : null;
        if (rem) {
          const mesclado = mesclarEstados(estado, rem.estado_json);
          estado.assuntos = mesclado.assuntos;
          estado.dias_ativos = mesclado.dias_ativos;
          estado.recentes = mesclado.recentes;
          salvarProgressoLocal(sessao, estado, true);
          setMeta(sessao, { versao: Number(res.versao_remota || rem.versao || 0), hash: rem.conteudo_hash || '', dirty: true });
          return salvarProgressoNuvem(sessao, estado, true);
        }
      }
      return { ok: false, conflict: Boolean(res && res.conflict) };
    } catch {
      const m = getMeta(sessao);
      m.dirty = true;
      setMeta(sessao, m);
      return { ok: false, offline: true };
    }
  }

  function agendarSync(sessao, estado) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      salvarProgressoNuvem(sessao, estado, false);
    }, 900);
  }

  async function forcarSync(sessao, estado) {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    return salvarProgressoNuvem(sessao, estado, false);
  }

  async function enviarDiagnosticosPendentes(sessao, estado) {
    if (!sessao || !sessao.user || !navigator.onLine) return false;
    const fila = Array.isArray(estado.diag_pendentes) ? estado.diag_pendentes : [];
    if (!fila.length) return false;
    const restantes = [];
    let enviou = false;
    for (const item of fila) {
      try {
        await API.rest('diagnosticos_assuntos', {
          method: 'POST',
          prefer: 'return=representation',
          body: item
        }, 'aluno');
        enviou = true;
      } catch {
        restantes.push(item);
      }
    }
    estado.diag_pendentes = restantes;
    salvarProgressoLocal(sessao, estado, false);
    return enviou;
  }

  async function sincronizarInicial(sessao) {
    let estado = carregarProgressoLocal(sessao);
    if (!sessao || !sessao.user || !navigator.onLine) return estado;
    const meta = getMeta(sessao);
    const uid = sessao.user.user_id;

    try {
      const rows = await API.rest(
        `progresso_alunos?user_id=eq.${encodeURIComponent(uid)}&select=versao,conteudo_hash,updated_at`,
        {},
        'aluno'
      );
      const remMeta = Array.isArray(rows) ? rows[0] : null;
      if (remMeta) {
        const precisaBaixar = Number(remMeta.versao || 0) > meta.versao
          || (remMeta.conteudo_hash && remMeta.conteudo_hash !== meta.hash && !meta.dirty);
        if (precisaBaixar) {
          const fullRows = await API.rest(
            `progresso_alunos?user_id=eq.${encodeURIComponent(uid)}&select=versao,conteudo_hash,estado_json`,
            {},
            'aluno'
          );
          const full = Array.isArray(fullRows) ? fullRows[0] : null;
          if (full && full.estado_json) {
            estado = mesclarEstados(estado, full.estado_json);
            salvarProgressoLocal(sessao, estado, meta.dirty);
            setMeta(sessao, {
              versao: Number(full.versao || 0),
              hash: full.conteudo_hash || '',
              dirty: meta.dirty
            });
          }
        }
        if (meta.dirty) {
          await salvarProgressoNuvem(sessao, estado, false);
        }
      } else if (temDadosProgresso(estado)) {
        await salvarProgressoNuvem(sessao, estado, false);
      }

      await enviarDiagnosticosPendentes(sessao, estado);
    } catch {
      // mantém estado local
    }
    return estado;
  }

  function iniciarListenerOnline(getSessaoFn, onSynced) {
    getSessaoRef = getSessaoFn;
    onSyncedRef = onSynced;
    if (onlineListenerAtivo) return;
    onlineListenerAtivo = true;
    window.addEventListener('online', async () => {
      const sessao = getSessaoRef ? getSessaoRef() : null;
      if (!sessao || !sessao.user) return;
      const estado = carregarProgressoLocal(sessao);
      const meta = getMeta(sessao);
      let mudou = false;
      if (meta.dirty) {
        const r = await salvarProgressoNuvem(sessao, estado, false);
        if (r && r.ok) mudou = true;
      }
      const env = await enviarDiagnosticosPendentes(sessao, estado);
      if (env) mudou = true;
      if (mudou && onSyncedRef) onSyncedRef(estado);
    });
  }

  // ===== Relatório Diagnóstico =====
  function resolverPrereqs(prereqIds, mapaBncc) {
    const lista = Array.isArray(prereqIds) ? prereqIds : [];
    const assuntos = mapaBncc && Array.isArray(mapaBncc.assuntos) ? mapaBncc.assuntos : [];
    return lista
      .map((id) => assuntos.find((a) => a.id === id))
      .filter(Boolean)
      .map((a) => ({
        id: a.id,
        titulo: limparTextoAluno(a.titulo),
        serie: a.serie,
        serieNome: nomeSerie(a.serie),
        area: a.area,
        bimestre: a.bimestre
      }));
  }

  function calcularDiagnostico(assuntoDoc, progAssunto, mapaBncc) {
    const questoes = Array.isArray(assuntoDoc && assuntoDoc.questoes) ? assuntoDoc.questoes : [];
    const respostas = (progAssunto && progAssunto.respostas) || {};
    const superados = new Set((progAssunto && Array.isArray(progAssunto.revisao_superados)) ? progAssunto.revisao_superados : []);

    let acertos = 0;
    const total = questoes.length;
    const porNivel = {
      1: { acertos: 0, total: 0, pct: 0 },
      2: { acertos: 0, total: 0, pct: 0 },
      3: { acertos: 0, total: 0, pct: 0 }
    };
    const porHabDb = {};
    const motivosDb = { conteudo: 0, interpretacao: 0, desatencao: 0, pressa: 0 };
    const erradas = [];

    for (const q of questoes) {
      const r = respostas[q.id];
      const acertou = Boolean(r && r.correta === true);
      if (acertou) acertos++;
      else erradas.push(q.id);

      const nv = [1, 2, 3].includes(Number(q.nivel)) ? Number(q.nivel) : 2;
      porNivel[nv].total += 1;
      if (acertou) porNivel[nv].acertos += 1;

      if (q.habilidade) {
        if (!porHabDb[q.habilidade]) porHabDb[q.habilidade] = { acertos: 0, total: 0 };
        porHabDb[q.habilidade].total += 1;
        if (acertou) porHabDb[q.habilidade].acertos += 1;
      }

      if (!acertou && r && r.motivo && motivosDb[r.motivo] !== undefined) {
        motivosDb[r.motivo] += 1;
      }
    }

    [1, 2, 3].forEach((nv) => {
      const n = porNivel[nv];
      n.pct = n.total > 0 ? Math.round((n.acertos / n.total) * 100) : 0;
    });

    const percentual = total > 0 ? Math.round((acertos / total) * 100) : 0;
    const faixaObj = Theme.faixaPorPercentual(percentual) || Theme.FAIXAS_SAEB[1];
    const basicasAlerta = porNivel[1].total > 0 && (
      porNivel[1].total === 5
        ? porNivel[1].acertos < 4
        : (porNivel[1].acertos / porNivel[1].total) < 0.8
    );

    // Visão aluno: SOMENTE titulo_aluno e descricao_aluno (zero códigos BNCC!)
    const habsMeta = Array.isArray(assuntoDoc && assuntoDoc.habilidades_bncc) ? assuntoDoc.habilidades_bncc : [];
    const habilidadesAluno = habsMeta
      .map((h) => {
        const stats = porHabDb[h.codigo] || { acertos: 0, total: 0 };
        if (stats.total <= 0) return null;
        const pct = Math.round((stats.acertos / stats.total) * 100);
        const f = Theme.faixaPorPercentual(pct) || Theme.FAIXAS_SAEB[1];
        const statusLabel = pct >= 87 ? 'Dominada' : (pct >= 60 ? 'Adequado' : 'Reforçar');
        return {
          titulo_aluno: limparTextoAluno(h.titulo_aluno),
          descricao_aluno: limparTextoAluno(h.descricao_aluno),
          acertos: stats.acertos,
          total: stats.total,
          pct,
          faixa: f.id,
          cor: f.cor,
          classe: f.classe,
          statusLabel
        };
      })
      .filter(Boolean);

    const totalMotivos = Object.values(motivosDb).reduce((s, n) => s + n, 0);
    const motivosLista = MOTIVOS_ERRO
      .map((m) => ({
        id: m.id,
        label: m.label,
        qtd: motivosDb[m.id] || 0,
        pct: totalMotivos > 0 ? Math.round(((motivosDb[m.id] || 0) / totalMotivos) * 100) : 0
      }))
      .filter((m) => m.qtd > 0)
      .sort((a, b) => b.qtd - a.qtd);

    const prereqs = resolverPrereqs(assuntoDoc && assuntoDoc.prereqs, mapaBncc);
    const habFraca = habilidadesAluno.length
      ? [...habilidadesAluno].sort((a, b) => a.pct - b.pct)[0]
      : null;
    const habForte = habilidadesAluno.length
      ? [...habilidadesAluno].sort((a, b) => b.pct - a.pct)[0]
      : null;

    let proximoPassoTitulo = '';
    let proximoPassoTexto = '';
    if (faixaObj.id === 1 || basicasAlerta) {
      proximoPassoTitulo = habFraca
        ? `Reforçar a base em ${habFraca.titulo_aluno.toLowerCase()}.`
        : 'Reforçar a base deste assunto.';
      proximoPassoTexto = 'Releia a teoria com calma, revise o pré-requisito sugerido e refaça primeiro as questões Básicas.';
    } else if (faixaObj.id === 2) {
      proximoPassoTitulo = habFraca
        ? `Revisar dicas e praticar ${habFraca.titulo_aluno.toLowerCase()}.`
        : 'Revisar as Dicas rápidas e refazer os erros.';
      proximoPassoTexto = 'Você já está no caminho! Refaça somente as questões que errou com atenção nos detalhes.';
    } else if (faixaObj.id === 3) {
      proximoPassoTitulo = erradas.length && habFraca
        ? `Ajustar ${habFraca.titulo_aluno.toLowerCase()} e avançar no bimestre.`
        : 'Bom domínio! Pronto para avançar no bimestre.';
      proximoPassoTexto = erradas.length
        ? `Revise apenas os ${erradas.length} erro${erradas.length === 1 ? '' : 's'} para chegar ao nível Avançado.`
        : 'Continue mantendo seu ritmo!';
    } else {
      proximoPassoTitulo = erradas.length
        ? 'Assunto dominado! Que tal zerar o último detalhe?'
        : 'Assunto dominado com excelência!';
      proximoPassoTexto = erradas.length
        ? 'Você foi muito bem! Se quiser, revise os erros restantes para fechar 100%.'
        : 'Você já pode avançar para o próximo assunto do bimestre ou ajudar um colega.';
    }

    const superadosCount = erradas.filter((qid) => superados.has(qid)).length;

    return {
      acertos,
      total,
      percentual,
      faixa: faixaObj.id,
      faixaObj,
      por_nivel: porNivel,
      alertaBase: basicasAlerta,
      por_habilidade_db: porHabDb,
      habilidades_aluno: habilidadesAluno,
      habForte,
      habFraca,
      motivos_erro_db: motivosDb,
      motivos_lista: motivosLista,
      causaPrincipal: motivosLista[0] || null,
      erradas,
      superadosCount,
      prereqs,
      proximoPassoTitulo,
      proximoPassoTexto,
      data: (progAssunto && progAssunto.ultimo_diag && progAssunto.ultimo_diag.data) || new Date().toISOString(),
      tentativa: Number((progAssunto && progAssunto.tentativa) || 1)
    };
  }

  function reconstruirDiagnosticoRemoto(assuntoDoc, diagRemoto, mapaBncc) {
    if (!diagRemoto) return null;
    const acertos = Number(diagRemoto.acertos || 0);
    const total = Number(diagRemoto.total || 15);
    const percentual = total > 0 ? Math.round((acertos / total) * 100) : 0;
    const faixaObj = Theme.faixaPorPercentual(percentual) || Theme.FAIXAS_SAEB[1];

    const pnRaw = diagRemoto.por_nivel && typeof diagRemoto.por_nivel === 'object' ? diagRemoto.por_nivel : {};
    const porNivel = { 1: { acertos: 0, total: 0, pct: 0 }, 2: { acertos: 0, total: 0, pct: 0 }, 3: { acertos: 0, total: 0, pct: 0 } };
    [1, 2, 3].forEach((nv) => {
      const s = pnRaw[String(nv)] || pnRaw[nv] || {};
      const a = Number(s.acertos || 0);
      const t = Number(s.total || 0);
      porNivel[nv] = { acertos: a, total: t, pct: t > 0 ? Math.round((a / t) * 100) : 0 };
    });

    const habsMeta = Array.isArray(assuntoDoc && assuntoDoc.habilidades_bncc) ? assuntoDoc.habilidades_bncc : [];
    const phRaw = diagRemoto.por_habilidade && typeof diagRemoto.por_habilidade === 'object' ? diagRemoto.por_habilidade : {};
    const habilidadesAluno = habsMeta
      .map((h) => {
        const s = phRaw[h.codigo];
        if (!s || Number(s.total || 0) <= 0) return null;
        const a = Number(s.acertos || 0);
        const t = Number(s.total || 0);
        const pct = Math.round((a / t) * 100);
        const f = Theme.faixaPorPercentual(pct) || Theme.FAIXAS_SAEB[1];
        return {
          titulo_aluno: limparTextoAluno(h.titulo_aluno),
          descricao_aluno: limparTextoAluno(h.descricao_aluno),
          acertos: a,
          total: t,
          pct,
          faixa: f.id,
          cor: f.cor,
          classe: f.classe,
          statusLabel: pct >= 87 ? 'Dominada' : (pct >= 60 ? 'Adequado' : 'Reforçar')
        };
      })
      .filter(Boolean);

    const meRaw = diagRemoto.motivos_erro && typeof diagRemoto.motivos_erro === 'object' ? diagRemoto.motivos_erro : {};
    const totalMotivos = MOTIVOS_ERRO.reduce((s, m) => s + Number(meRaw[m.id] || 0), 0);
    const motivosLista = MOTIVOS_ERRO
      .map((m) => {
        const q = Number(meRaw[m.id] || 0);
        return { id: m.id, label: m.label, qtd: q, pct: totalMotivos > 0 ? Math.round((q / totalMotivos) * 100) : 0 };
      })
      .filter((m) => m.qtd > 0)
      .sort((a, b) => b.qtd - a.qtd);

    const habFraca = habilidadesAluno.length ? [...habilidadesAluno].sort((a, b) => a.pct - b.pct)[0] : null;
    const habForte = habilidadesAluno.length ? [...habilidadesAluno].sort((a, b) => b.pct - a.pct)[0] : null;
    const prereqs = resolverPrereqs(assuntoDoc && assuntoDoc.prereqs, mapaBncc);
    const basicasAlerta = porNivel[1].total > 0 && (
      porNivel[1].total === 5 ? porNivel[1].acertos < 4 : (porNivel[1].acertos / porNivel[1].total) < 0.8
    );

    return {
      acertos,
      total,
      percentual,
      faixa: faixaObj.id,
      faixaObj,
      por_nivel: porNivel,
      alertaBase: basicasAlerta,
      por_habilidade_db: phRaw,
      habilidades_aluno: habilidadesAluno,
      habForte,
      habFraca,
      motivos_erro_db: meRaw,
      motivos_lista: motivosLista,
      causaPrincipal: motivosLista[0] || null,
      erradas: [],
      superadosCount: 0,
      prereqs,
      proximoPassoTitulo: habFraca && faixaObj.id < 4
        ? `Reforçar ${habFraca.titulo_aluno.toLowerCase()}.`
        : faixaObj.acao,
      proximoPassoTexto: 'Este resumo foi sincronizado da sua conta. Você pode fazer uma nova tentativa quando quiser.',
      data: diagRemoto.concluido_em || new Date().toISOString(),
      tentativa: Number(diagRemoto.tentativa || 1),
      somenteRemoto: true
    };
  }

  async function registrarDiagnosticoNuvem(sessao, estado, assuntoId, diag, tentativa) {
    if (!sessao || !sessao.user) return { ok: false };
    const payload = {
      escola_id: sessao.user.escola_id,
      turma_id: sessao.user.turma_id || null,
      user_id: sessao.user.user_id,
      assunto_id: assuntoId,
      tentativa: Math.max(1, Number(tentativa || 1)),
      acertos: Number(diag.acertos || 0),
      total: Math.max(1, Number(diag.total || 15)),
      faixa: Number(diag.faixa || 1),
      por_nivel: {
        '1': { acertos: diag.por_nivel[1].acertos, total: diag.por_nivel[1].total },
        '2': { acertos: diag.por_nivel[2].acertos, total: diag.por_nivel[2].total },
        '3': { acertos: diag.por_nivel[3].acertos, total: diag.por_nivel[3].total }
      },
      por_habilidade: diag.por_habilidade_db || {},
      motivos_erro: diag.motivos_erro_db || {}
    };

    if (!navigator.onLine) {
      if (!Array.isArray(estado.diag_pendentes)) estado.diag_pendentes = [];
      estado.diag_pendentes.push(payload);
      salvarProgressoLocal(sessao, estado, true);
      return { ok: false, offline: true, payload };
    }

    try {
      const rows = await API.rest('diagnosticos_assuntos', {
        method: 'POST',
        prefer: 'return=representation',
        body: payload
      }, 'aluno');
      return { ok: true, row: Array.isArray(rows) ? rows[0] : rows, payload };
    } catch {
      if (!Array.isArray(estado.diag_pendentes)) estado.diag_pendentes = [];
      estado.diag_pendentes.push(payload);
      salvarProgressoLocal(sessao, estado, true);
      return { ok: false, offline: true, payload };
    }
  }

  function gerarResumoPaisWhatsApp(diag, assuntoDoc, sessao) {
    const escNome = (sessao && sessao.escola && sessao.escola.nome) || 'Promover';
    const turmaNome = (sessao && sessao.turma && sessao.turma.nome) || '';
    const nomeCompleto = (sessao && sessao.user && sessao.user.nome) || 'Estudante';
    const primeiro = String(nomeCompleto).trim().split(/\s+/)[0] || 'Estudante';
    const area = assuntoDoc ? Theme.AREAS_MAP[assuntoDoc.area] : null;
    const areaNome = area ? area.nome : '';
    const bim = assuntoDoc ? `${assuntoDoc.bimestre}º Bimestre` : '';
    const titulo = limparTextoAluno(assuntoDoc ? assuntoDoc.titulo : 'Assunto estudado');

    const linhas = [
      `Resumo ${escNome}${turmaNome ? ` · ${turmaNome}` : ''}`,
      `Olá! ${primeiro} concluiu o assunto ${titulo}${areaNome ? ` (${areaNome}${bim ? ` · ${bim}` : ''})` : ''}.`,
      '',
      `• Desempenho: ${diag.acertos}/${diag.total} (${diag.percentual}%)`,
      `• Faixa: ${diag.faixaObj.rotulo} (${diag.faixaObj.acao})`
    ];

    if (diag.habForte) {
      linhas.push(`• Ponto forte: ${diag.habForte.titulo_aluno.toLowerCase()} (${diag.habForte.pct}%)`);
    }
    if (diag.habFraca && diag.habFraca.pct < 80) {
      linhas.push(`• Para reforçar em casa: ${diag.habFraca.titulo_aluno.toLowerCase()} (${diag.habFraca.pct}%)`);
    } else if (diag.habForte) {
      linhas.push('• Para reforçar em casa: ótimo domínio em todas as partes!');
    }

    if (diag.erradas && diag.erradas.length > 0) {
      const dicaCausa = diag.causaPrincipal ? ` com atenção em ${diag.causaPrincipal.label.toLowerCase()}` : '';
      linhas.push('', `Próximo passo: refazer apenas as ${diag.erradas.length} questões que errou${dicaCausa}. Qualquer dúvida, estamos à disposição!`);
    } else {
      linhas.push('', 'Parabéns pelo excelente resultado! Qualquer dúvida, estamos à disposição!');
    }

    return fracoesParaTextoPuro(linhas.join('\n'))
      .replace(BNCC_TEXT_RE, '')
      .replace(ASSUNTO_ID_TEXT_RE, '');
  }

  window.PromoverEstudo = {
    BNCC_TEXT_RE,
    ASSUNTO_ID_TEXT_RE,
    ALTS_ORDER,
    FONT_ESCALAS,
    MOTIVOS_ERRO,
    MOTIVOS_MAP,
    NIVEIS_INFO,
    nomeSerie,
    limparTextoAluno,
    renderTextoComFracoes,
    sanitizarHtml,
    sanitizarSvg,
    resolverImagemExtraUrl,
    aplicarDelta,
    carregarAssuntoComDelta,
    carregarProgressoLocal,
    salvarProgressoLocal,
    getMeta,
    garantirProgAssunto,
    getFonteEscala,
    setFonteEscala,
    registrarDiaAtivo,
    registrarRecente,
    hashEstado,
    mesclarEstados,
    sincronizarInicial,
    salvarProgressoNuvem,
    agendarSync,
    forcarSync,
    enviarDiagnosticosPendentes,
    iniciarListenerOnline,
    resolverPrereqs,
    calcularDiagnostico,
    reconstruirDiagnosticoRemoto,
    registrarDiagnosticoNuvem,
    gerarResumoPaisWhatsApp
  };
})();
