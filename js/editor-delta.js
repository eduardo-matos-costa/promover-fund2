/* Editor de Conteúdo por Delta — "Personalizar para minha escola" (Etapa 4 · Prancha 08)
   - Salva APENAS a diferença (delta_json) em public.conteudo_deltas via Edge Function salvar-delta.
   - Comprime imagens no navegador para WebP (largura máx. 1200 px, <= 150 KB) antes do upload
     para Supabase Storage (escola-assets/<escola_id>/<assunto_id>/<arquivo>.webp).
   - Alternativas A–D fixas (nunca embaralhar). Preview do aluno sem códigos BNCC técnicos.
   Versão: 0.5.0 */
(function () {
  'use strict';

  const API = window.PromoverAPI;
  const Theme = window.PromoverTheme;
  const esc = API.escapeHtml;

  const ALTS_ORDER = ['A', 'B', 'C', 'D'];
  const FRAC_RE = /\[\[frac:([^|\[\]]+)\|([^|\[\]]+)\]\]/g;
  const FRAC_CLASSES_OK = new Set(['frac', 'frac-num', 'frac-den']);
  const BNCC_RE = /^EF(0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}$/;
  const XSS_RE = /<script|<\/script|<iframe|<object|<embed|<foreignObject|javascript:|data:text\/html|\bon[a-z]+\s*=/i;
  const MAX_IMG_WIDTH = 1200;
  const MAX_IMG_BYTES = 150 * 1024;
  const MAX_DELTA_BYTES = 80 * 1024;
  const QUALIDADES_WEBP = [0.78, 0.72, 0.66, 0.60, 0.55];
  const TIPOS_ACEITOS = new Set(['image/jpeg', 'image/png', 'image/webp']);

  const HTML_TAGS_OK = new Set([
    'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'SUB', 'SUP',
    'UL', 'OL', 'LI', 'BLOCKQUOTE', 'CODE', 'SPAN', 'DIV',
    'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'H3', 'H4', 'HR'
  ]);
  const HTML_TAGS_DROP = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FOREIGNOBJECT',
    'LINK', 'META', 'FORM', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'IMG', 'SVG', 'NOSCRIPT'
  ]);

  const ed = {
    contextKey: '',
    escolaId: '',
    deltasCarregadoPara: '',
    mapa: null,
    serie: 'ef07',
    area: 'mat',
    bimestre: 1,
    deltasEscola: new Map(), // assunto_id -> { versao, updated_at }
    assuntoId: '',
    baseDoc: null,
    deltaVersao: 0,
    updatedAt: '',
    draft: null,
    imagensOrigStats: {}, // img.id -> { original_kb, original_tipo }
    selecionado: { tipo: 'teoria', id: 't1' },
    imgAlvo: 't1',
    imgLegenda: '',
    dirty: false,
    inicializando: false,
    carregando: false,
    salvando: false,
    enviandoImg: false,
    uploadStatus: '',
    uploadErro: '',
    erro: '',
    erroValidacao: '',
    arquivosParaApagar: []
  };

  function clonar(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function resolverUrlPublica(path) {
    const p = String(path || '').trim();
    if (!p || !p.startsWith('escola-assets/') || p.includes('..') || !p.toLowerCase().endsWith('.webp')) return '';
    const cfg = window.CONFIG_CLOUD || {};
    const url = String(cfg.url || '').replace(/\/+$/, '');
    if (!url || !/^https:\/\//i.test(url)) return '';
    return `${url}/storage/v1/object/public/${p}`;
  }

  function renderFracoesTexto(rawStr) {
    return esc(rawStr).replace(FRAC_RE, (_, num, den) => {
      const n = String(num).trim();
      const d = String(den).trim();
      if (!n || !d) return `${n}/${d}`;
      return `<span class="frac" role="math" aria-label="${n} sobre ${d}"><span class="frac-num">${n}</span><span class="frac-den">${d}</span></span>`;
    });
  }

  function sanitizarHtmlPreview(rawHtml) {
    const input = String(rawHtml ?? '');
    if (!input.trim()) return '';
    try {
      const doc = new DOMParser().parseFromString(input, 'text/html');
      const walk = (parent) => {
        for (const node of Array.from(parent.childNodes)) {
          if (node.nodeType === Node.TEXT_NODE) continue;
          if (node.nodeType !== Node.ELEMENT_NODE) { node.remove(); continue; }
          const tag = node.tagName.toUpperCase();
          if (HTML_TAGS_DROP.has(tag)) { node.remove(); continue; }
          if (tag === 'A' || !HTML_TAGS_OK.has(tag)) {
            walk(node);
            while (node.firstChild) parent.insertBefore(node.firstChild, node);
            node.remove();
            continue;
          }
          for (const attr of Array.from(node.attributes)) {
            const n = attr.name.toLowerCase();
            if (tag === 'SPAN' && n === 'class') {
              const ok = String(attr.value || '').split(/\s+/).filter((c) => FRAC_CLASSES_OK.has(c));
              if (ok.length) node.setAttribute('class', ok.join(' '));
              else node.removeAttribute('class');
              continue;
            }
            if (n.startsWith('on') || !['colspan', 'rowspan'].includes(n)) node.removeAttribute(attr.name);
          }
          walk(node);
        }
      };
      walk(doc.body);
      const expand = (parent) => {
        for (const node of Array.from(parent.childNodes)) {
          if (node.nodeType === Node.TEXT_NODE && (node.nodeValue || '').includes('[[frac:')) {
            const val = node.nodeValue || '';
            FRAC_RE.lastIndex = 0;
            let last = 0, m;
            const frag = doc.createDocumentFragment();
            while ((m = FRAC_RE.exec(val)) !== null) {
              if (m.index > last) frag.appendChild(doc.createTextNode(val.slice(last, m.index)));
              const wrap = doc.createElement('span');
              wrap.className = 'frac';
              const sn = doc.createElement('span'); sn.className = 'frac-num'; sn.textContent = m[1].trim();
              const sd = doc.createElement('span'); sd.className = 'frac-den'; sd.textContent = m[2].trim();
              wrap.appendChild(sn); wrap.appendChild(sd); frag.appendChild(wrap);
              last = m.index + m[0].length;
            }
            if (last < val.length) frag.appendChild(doc.createTextNode(val.slice(last)));
            parent.replaceChild(frag, node);
          } else if (node.nodeType === Node.ELEMENT_NODE) expand(node);
        }
      };
      expand(doc.body);
      return doc.body.innerHTML;
    } catch {
      return renderFracoesTexto(input);
    }
  }

  function textoParaHtmlSeSimples(raw) {
    const s = String(raw ?? '').trim();
    if (!s) return '';
    if (/<(p|ul|ol|div|h3|h4|table|blockquote)\b/i.test(s)) return s;
    return s.split(/\n{2,}/)
      .map((par) => `<p>${par.replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  function normalizarAlternativas(alts) {
    const out = {};
    const src = alts && typeof alts === 'object' ? alts : {};
    ALTS_ORDER.forEach((k) => {
      out[k] = src[k] !== undefined && src[k] !== null ? String(src[k]) : '';
    });
    return out;
  }

  function criarDraftVazio(baseDoc) {
    return {
      versao_base: Number((baseDoc && baseDoc.versao) || 1),
      teoria_patches: {},
      imagens_extras: [],
      questoes_editadas: {},
      questoes_ocultas: [],
      questoes_adicionadas: []
    };
  }

  function normalizarDraft(deltaJson, baseDoc) {
    const base = criarDraftVazio(baseDoc);
    if (!deltaJson || typeof deltaJson !== 'object') return base;
    return {
      versao_base: Number(deltaJson.versao_base || base.versao_base || 1),
      teoria_patches: deltaJson.teoria_patches && typeof deltaJson.teoria_patches === 'object' ? clonar(deltaJson.teoria_patches) : {},
      imagens_extras: Array.isArray(deltaJson.imagens_extras) ? clonar(deltaJson.imagens_extras) : [],
      questoes_editadas: deltaJson.questoes_editadas && typeof deltaJson.questoes_editadas === 'object' ? clonar(deltaJson.questoes_editadas) : {},
      questoes_ocultas: Array.isArray(deltaJson.questoes_ocultas) ? Array.from(new Set(deltaJson.questoes_ocultas.map(String))) : [],
      questoes_adicionadas: Array.isArray(deltaJson.questoes_adicionadas) ? clonar(deltaJson.questoes_adicionadas) : []
    };
  }

  function contemXssRecursivo(val) {
    if (typeof val === 'string') return XSS_RE.test(val);
    if (Array.isArray(val)) return val.some(contemXssRecursivo);
    if (val && typeof val === 'object') return Object.values(val).some(contemXssRecursivo);
    return false;
  }

  // ===== Compressão obrigatória para WebP (máx 1200 px, <= 150 KB) =====
  function carregarBitmap(file) {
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

  function canvasParaWebP(canvas, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) reject(new Error('Seu navegador não conseguiu converter a imagem para WebP.'));
        else resolve(blob);
      }, 'image/webp', quality);
    });
  }

  async function comprimirParaWebP(file) {
    if (!file || !TIPOS_ACEITOS.has(String(file.type || '').toLowerCase())) {
      throw new Error('Formato não suportado. Envie uma imagem JPG, PNG ou WebP.');
    }

    const loaded = await carregarBitmap(file);
    try {
      const escala = loaded.width > MAX_IMG_WIDTH ? (MAX_IMG_WIDTH / loaded.width) : 1;
      const largura = Math.max(1, Math.round(loaded.width * escala));
      const altura = Math.max(1, Math.round(loaded.height * escala));

      const canvas = document.createElement('canvas');
      canvas.width = largura;
      canvas.height = altura;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, largura, altura);
      ctx.drawImage(loaded.source, 0, 0, largura, altura);

      let blobFinal = null;
      let qUsada = QUALIDADES_WEBP[0];
      for (const q of QUALIDADES_WEBP) {
        const blob = await canvasParaWebP(canvas, q);
        if (blob.type !== 'image/webp') {
          throw new Error('Conversão para WebP indisponível neste navegador.');
        }
        blobFinal = blob;
        qUsada = q;
        if (blob.size <= MAX_IMG_BYTES) break;
      }

      if (!blobFinal || blobFinal.size > MAX_IMG_BYTES) {
        const kb = blobFinal ? Math.ceil(blobFinal.size / 1024) : 0;
        throw new Error(`A imagem ainda excedeu 150 KB após compressão WebP (${kb} KB). Corte ou escolha uma imagem menor.`);
      }

      return {
        blob: blobFinal,
        largura,
        altura,
        qualidade: qUsada,
        tamanho_kb: Math.max(1, Math.round(blobFinal.size / 1024)),
        original_kb: Math.max(1, Math.round(file.size / 1024)),
        original_tipo: String(file.type || '').replace('image/', '').toUpperCase()
      };
    } finally {
      loaded.cleanup();
    }
  }

  // ===== Compactação e Validação antes de salvar via Edge Function salvar-delta =====
  function compactarDelta(baseDoc, draft) {
    const out = { versao_base: Number((baseDoc && baseDoc.versao) || 1) };
    const erros = [];

    // 1. teoria_patches
    const tp = {};
    for (const [bid, patch] of Object.entries((draft && draft.teoria_patches) || {})) {
      const orig = (baseDoc.teoria || []).find((b) => b.id === bid);
      if (!orig || !patch || typeof patch !== 'object') continue;
      const diff = {};
      if (patch.titulo !== undefined && String(patch.titulo).trim() !== String(orig.titulo).trim()) {
        diff.titulo = String(patch.titulo).trim();
      }
      if (patch.html !== undefined) {
        const hNorm = textoParaHtmlSeSimples(patch.html);
        if (hNorm.trim() !== String(orig.html || '').trim()) diff.html = hNorm;
      }
      if (patch.guarde !== undefined && String(patch.guarde).trim() !== String(orig.guarde).trim()) {
        diff.guarde = String(patch.guarde).trim();
      }
      if (Object.keys(diff).length) tp[bid] = diff;
    }
    if (Object.keys(tp).length) out.teoria_patches = tp;

    // 2. imagens_extras
    const imgs = Array.isArray(draft && draft.imagens_extras) ? draft.imagens_extras.filter((x) => x && x.path) : [];
    if (imgs.length) out.imagens_extras = imgs;

    // 3. questoes_editadas
    const qe = {};
    for (const [qid, patch] of Object.entries((draft && draft.questoes_editadas) || {})) {
      const orig = (baseDoc.questoes || []).find((q) => q.id === qid);
      if (!orig || !patch || typeof patch !== 'object') continue;
      const diff = {};
      if (patch.enunciado !== undefined && String(patch.enunciado).trim() !== String(orig.enunciado).trim()) {
        const eTxt = String(patch.enunciado).trim();
        if (eTxt.length < 15) erros.push(`Questão ${qid}: enunciado precisa ter ao menos 15 caracteres.`);
        diff.enunciado = eTxt;
      }
      if (patch.comentario !== undefined && String(patch.comentario).trim() !== String(orig.comentario).trim()) {
        const cTxt = String(patch.comentario).trim();
        if (cTxt.length < 15) erros.push(`Questão ${qid}: comentário precisa ter ao menos 15 caracteres.`);
        diff.comentario = cTxt;
      }
      if (patch.correta !== undefined && ALTS_ORDER.includes(String(patch.correta)) && String(patch.correta) !== String(orig.correta)) {
        diff.correta = String(patch.correta);
      }
      if (patch.habilidade !== undefined && String(patch.habilidade) !== String(orig.habilidade)) {
        if (!BNCC_RE.test(String(patch.habilidade))) erros.push(`Questão ${qid}: habilidade BNCC inválida.`);
        diff.habilidade = String(patch.habilidade);
      }
      if (patch.svg !== undefined && String(patch.svg) !== String(orig.svg || '')) {
        diff.svg = String(patch.svg);
      }
      if (patch.alternativas && typeof patch.alternativas === 'object') {
        const origAlts = normalizarAlternativas(orig.alternativas);
        const novoAlts = normalizarAlternativas(Object.assign({}, origAlts, patch.alternativas));
        const mudou = ALTS_ORDER.some((k) => novoAlts[k].trim() !== origAlts[k].trim());
        if (mudou) {
          if (ALTS_ORDER.some((k) => !novoAlts[k].trim())) erros.push(`Questão ${qid}: todas as alternativas A–D devem ficar preenchidas.`);
          diff.alternativas = novoAlts;
        }
      }
      if (Object.keys(diff).length) qe[qid] = diff;
    }
    if (Object.keys(qe).length) out.questoes_editadas = qe;

    // 4. questoes_ocultas
    const ocultas = Array.from(new Set((Array.isArray(draft && draft.questoes_ocultas) ? draft.questoes_ocultas : []).map(String)))
      .filter((qid) => /^q(0[1-9]|1[0-5])$/.test(qid));
    if (ocultas.length) out.questoes_ocultas = ocultas;

    // 5. questoes_adicionadas
    const custom = Array.isArray(draft && draft.questoes_adicionadas) ? draft.questoes_adicionadas : [];
    const customOut = [];
    for (const q of custom) {
      const id = String(q.id || '').trim();
      const nivel = Number(q.nivel || 2);
      const hab = String(q.habilidade || '').trim();
      const enun = String(q.enunciado || '').trim();
      const com = String(q.comentario || '').trim();
      const alts = normalizarAlternativas(q.alternativas);
      const correta = String(q.correta || 'A');

      if (!/^c[0-9]{2}$/.test(id)) erros.push(`Questão própria com ID inválido (${id}).`);
      if (![1, 2, 3].includes(nivel)) erros.push(`Questão ${id}: selecione um nível válido (1, 2 ou 3).`);
      if (!BNCC_RE.test(hab)) erros.push(`Questão ${id}: selecione uma habilidade BNCC válida.`);
      if (enun.length < 15) erros.push(`Questão ${id}: enunciado precisa ter ao menos 15 caracteres.`);
      if (ALTS_ORDER.some((k) => !alts[k].trim())) erros.push(`Questão ${id}: preencha todas as 4 alternativas A–D.`);
      if (!ALTS_ORDER.includes(correta)) erros.push(`Questão ${id}: selecione o gabarito (A–D).`);
      if (com.length < 15) erros.push(`Questão ${id}: comentário precisa ter ao menos 15 caracteres.`);

      const itemOut = { id, nivel, habilidade: hab, enunciado: enun, alternativas: alts, correta, comentario: com };
      if (q.svg) itemOut.svg = String(q.svg);
      customOut.push(itemOut);
    }
    if (customOut.length) out.questoes_adicionadas = customOut;

    const totalAtivas = (baseDoc.questoes || []).length - ocultas.length + customOut.length;
    if (totalAtivas < 1) {
      erros.push('O assunto deve manter pelo menos 1 questão ativa para os alunos.');
    }

    if (contemXssRecursivo(out)) {
      erros.push('Conteúdo potencialmente inseguro detectado (tags script, handlers inline ou javascript:).');
    }

    const bytes = new TextEncoder().encode(JSON.stringify(out)).byteLength;
    if (bytes > MAX_DELTA_BYTES) {
      erros.push(`As alterações excederam o limite de 80 KB (${Math.ceil(bytes / 1024)} KB).`);
    }

    const totalAlteracoes = Object.keys(tp).length + imgs.length + Object.keys(qe).length + ocultas.length + customOut.length;
    return { delta: out, totalAlteracoes, bytes, erros };
  }

  function contarAlteracoesDraft() {
    if (!ed.draft) return 0;
    return Object.keys(ed.draft.teoria_patches || {}).length
      + (ed.draft.imagens_extras || []).length
      + Object.keys(ed.draft.questoes_editadas || {}).length
      + (ed.draft.questoes_ocultas || []).length
      + (ed.draft.questoes_adicionadas || []).length;
  }

  function proximoIdCustom() {
    const usados = new Set((ed.draft && ed.draft.questoes_adicionadas || []).map((q) => q.id));
    for (let i = 1; i <= 99; i++) {
      const id = 'c' + String(i).padStart(2, '0');
      if (!usados.has(id)) return id;
    }
    return 'c99';
  }

  function assuntosDoFiltro() {
    const list = (ed.mapa && Array.isArray(ed.mapa.assuntos)) ? ed.mapa.assuntos : [];
    return list
      .filter((a) => a.serie === ed.serie && a.bimestre === ed.bimestre && (ed.area === 'todas' || a.area === ed.area))
      .sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
  }

  function habilidadesDoAssunto() {
    return (ed.baseDoc && Array.isArray(ed.baseDoc.habilidades_bncc)) ? ed.baseDoc.habilidades_bncc : [];
  }

  function proximoIdImagem() {
    const usados = new Set((ed.draft && ed.draft.imagens_extras || []).map((x) => x.id));
    for (let i = 1; i <= 99; i++) {
      const id = 'img-' + String(i).padStart(2, '0');
      if (!usados.has(id)) return id;
    }
    return 'img-' + Date.now();
  }

  // ===== Carregamento de dados =====
  async function carregarListaDeltasEscola() {
    if (!ed.escolaId) return;
    try {
      const rows = await API.rest(
        `conteudo_deltas?escola_id=eq.${encodeURIComponent(ed.escolaId)}&select=assunto_id,versao,updated_at`,
        {},
        'staff'
      );
      const map = new Map();
      (Array.isArray(rows) ? rows : []).forEach((r) => {
        map.set(r.assunto_id, { versao: Number(r.versao || 1), updated_at: r.updated_at || '' });
      });
      ed.deltasEscola = map;
    } catch {
      ed.deltasEscola = new Map();
    }
  }

  async function carregarAssuntoEditor(assuntoId, onUpdate) {
    if (!assuntoId || !ed.mapa) return;
    const meta = (ed.mapa.assuntos || []).find((a) => a.id === assuntoId);
    if (!meta) {
      ed.erro = 'Assunto não encontrado no mapa BNCC.';
      ed.carregando = false;
      onUpdate();
      return;
    }

    ed.assuntoId = assuntoId;
    ed.serie = meta.serie;
    ed.area = meta.area;
    ed.bimestre = meta.bimestre;
    ed.carregando = true;
    ed.erro = '';
    ed.erroValidacao = '';
    ed.uploadStatus = '';
    ed.uploadErro = '';
    ed.arquivosParaApagar = [];
    onUpdate();

    try {
      const arquivo = meta.arquivo
        ? String(meta.arquivo).replace(/\\/g, '/')
        : `conteudo/${meta.serie}/${meta.area}/${meta.id}.json`;

      const [baseRes, deltaRows] = await Promise.all([
        fetch(`${arquivo}?v=${API.APP_VERSION}`).then((r) => {
          if (!r.ok) throw new Error('Arquivo oficial do assunto não encontrado.');
          return r.json();
        }),
        API.rest(
          `conteudo_deltas?escola_id=eq.${encodeURIComponent(ed.escolaId)}&assunto_id=eq.${encodeURIComponent(assuntoId)}&select=versao,delta_json,updated_at`,
          {},
          'staff'
        ).catch(() => [])
      ]);

      const dRow = Array.isArray(deltaRows) ? deltaRows[0] : null;
      ed.baseDoc = baseRes;
      ed.deltaVersao = dRow ? Number(dRow.versao || 1) : 0;
      ed.updatedAt = dRow ? (dRow.updated_at || '') : '';
      ed.draft = normalizarDraft(dRow ? dRow.delta_json : null, baseRes);
      ed.imagensOrigStats = {};
      ed.dirty = false;
      const primeiroBloco = (baseRes.teoria && baseRes.teoria[0] && baseRes.teoria[0].id) || 't1';
      ed.selecionado = { tipo: 'teoria', id: primeiroBloco };
      ed.imgAlvo = primeiroBloco;
      ed.imgLegenda = '';
      if (dRow) {
        ed.deltasEscola.set(assuntoId, { versao: ed.deltaVersao, updated_at: ed.updatedAt });
      }
    } catch (err) {
      ed.erro = (err && err.message) || 'Não foi possível carregar o assunto para edição.';
      ed.baseDoc = null;
      ed.draft = null;
    } finally {
      ed.carregando = false;
      onUpdate();
    }
  }

  async function inicializar(opts, onUpdate) {
    const escolaId = opts.escolaId;
    const assuntoHash = opts.assuntoId || '';
    const seriePadrao = opts.seriePadrao || 'ef07';
    const areaPadrao = opts.areaPadrao && opts.areaPadrao !== 'todas' ? opts.areaPadrao : 'mat';
    const bimPadrao = opts.bimestrePadrao || 1;
    const key = `${escolaId}::${assuntoHash}`;

    ed.mapa = opts.mapa || ed.mapa;

    if (ed.inicializando || ed.carregando) return;
    if (ed.contextKey === key && ed.escolaId === escolaId && (ed.baseDoc || ed.erro)) {
      return;
    }

    const trocouEscola = ed.escolaId !== escolaId;
    ed.contextKey = key;
    ed.escolaId = escolaId;
    ed.inicializando = true;

    try {
      if (trocouEscola || ed.deltasCarregadoPara !== escolaId) {
        await carregarListaDeltasEscola();
        ed.deltasCarregadoPara = escolaId;
      }

      if (assuntoHash) {
        await carregarAssuntoEditor(assuntoHash, onUpdate);
        return;
      }

      if (!ed.baseDoc || trocouEscola) {
        ed.serie = seriePadrao;
        ed.area = areaPadrao;
        ed.bimestre = bimPadrao;
        const lista = assuntosDoFiltro();
        const primeiro = lista[0] || (ed.mapa && ed.mapa.assuntos && ed.mapa.assuntos[0]);
        if (primeiro) {
          await carregarAssuntoEditor(primeiro.id, onUpdate);
        }
      }
    } finally {
      ed.inicializando = false;
    }
  }

  // ===== Renderização =====
  function renderSeletorAssunto() {
    const lista = assuntosDoFiltro();
    const personalizados = Array.from(ed.deltasEscola.entries());

    return `
      <section class="card card-compact stack-sm">
        <div class="filters-bar" style="grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));">
          <div class="field">
            <label class="label" for="ed-serie">Série</label>
            <select id="ed-serie" class="select">
              ${['ef06', 'ef07', 'ef08', 'ef09'].map((s) => `<option value="${s}" ${ed.serie === s ? 'selected' : ''}>${s.replace('ef0', '')}º ano</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label class="label" for="ed-area">Área BNCC</label>
            <select id="ed-area" class="select">
              ${Theme.AREAS_BNCC.map((a) => `<option value="${a.id}" ${ed.area === a.id ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label class="label" for="ed-bim">Bimestre</label>
            <select id="ed-bim" class="select">
              ${[1, 2, 3, 4].map((b) => `<option value="${b}" ${ed.bimestre === b ? 'selected' : ''}>${b}º Bimestre</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label class="label" for="ed-assunto">Assunto para personalizar</label>
          <select id="ed-assunto" class="select">
            ${lista.length ? lista.map((a) => {
              const d = ed.deltasEscola.get(a.id);
              return `<option value="${esc(a.id)}" ${a.id === ed.assuntoId ? 'selected' : ''}>${esc(a.titulo)}${d ? ` (Delta v${d.versao})` : ''}</option>`;
            }).join('') : '<option value="">Nenhum assunto neste filtro</option>'}
          </select>
        </div>
        ${personalizados.length ? `
          <div class="row-wrap">
            <span class="xs muted"><strong>Já personalizados nesta escola:</strong></span>
            ${personalizados.slice(0, 6).map(([aid, info]) => `
              <button type="button" class="chip-btn" style="min-height:36px; padding:4px 10px; font-size:0.74rem;" data-ed-acao="abrir-assunto" data-id="${esc(aid)}">
                <span class="mono">${esc(aid)}</span> · v${info.versao}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderHeaderEditor(escolaNome) {
    const nAlt = contarAlteracoesDraft();
    const statusBadge = ed.dirty
      ? '<span class="badge badge-no">Alterações não salvas</span>'
      : (ed.deltaVersao > 0
        ? `<span class="badge selo-escola">Delta v${ed.deltaVersao} · ${nAlt} alteraç${nAlt === 1 ? 'ão' : 'ões'}</span>`
        : '<span class="badge badge-ok">Original Promover</span>');

    return `
      <section class="card stack-sm editor-header">
        <div class="row-between" style="flex-wrap:wrap; gap:10px;">
          <div style="min-width:0; flex:1 1 260px;">
            <div class="row-wrap mb-4">
              <span class="badge-bncc">${esc(ed.baseDoc.id)}</span>
              ${statusBadge}
              <span class="badge badge-adeq">Escopo: Toda a escola (${esc(escolaNome)})</span>
            </div>
            <h2 class="h2">${esc(ed.baseDoc.titulo)}</h2>
            <p class="xs muted mb-0 mt-4">Somente a diferença (<code>delta_json</code>) é gravada no Supabase — o JSON oficial da Cloudflare permanece intacto e outras escolas não são afetadas.</p>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secundario btn-sm" id="ed-btn-restaurar" ${(ed.deltaVersao > 0 || nAlt > 0) && !ed.salvando ? '' : 'disabled'}>Restaurar original Promover</button>
            <button type="button" class="btn btn-primario" id="ed-btn-salvar" ${ed.salvando ? 'disabled' : ''}>${ed.salvando ? 'Salvando…' : '✓ Salvar alterações'}</button>
          </div>
        </div>
        ${ed.erroValidacao ? `<div class="erro-card small" role="alert">${esc(ed.erroValidacao)}</div>` : ''}
      </section>
    `;
  }

  function renderNavCol() {
    const teoria = ed.baseDoc.teoria || [];
    const questoes = ed.baseDoc.questoes || [];
    const ocultasSet = new Set(ed.draft.questoes_ocultas || []);
    const custom = ed.draft.questoes_adicionadas || [];
    const ativasOficiais = questoes.length - ocultasSet.size;
    const proxC = proximoIdCustom();

    const teoriaHtml = teoria.map((b) => {
      const ativo = ed.selecionado.tipo === 'teoria' && ed.selecionado.id === b.id;
      const editado = Boolean(ed.draft.teoria_patches && ed.draft.teoria_patches[b.id]);
      return `
        <button type="button" class="editor-list-btn ${ativo ? 'ativo' : ''} ${editado ? 'editado' : ''}" data-ed-acao="sel-teoria" data-id="${esc(b.id)}">
          <span class="editor-list-txt"><span class="mono xs">${esc(b.id)}</span> ${esc(b.titulo)}</span>
          <span class="badge ${editado ? 'selo-escola' : 'chip-suave'}">${editado ? 'Editado' : 'Original'}</span>
        </button>
      `;
    }).join('');

    const imgsHtml = (ed.draft.imagens_extras || []).length
      ? ed.draft.imagens_extras.map((img) => {
        const url = resolverUrlPublica(img.path);
        const orig = ed.imagensOrigStats[img.id];
        const infoOrig = orig ? ` (era ${orig.original_kb} KB ${orig.original_tipo})` : '';
        const alvoTxt = String(img.alvo || '').replace('teoria:', '');
        return `
          <div class="img-extra-row">
            ${url ? `<img src="${esc(url)}" alt="${esc(img.legenda || 'Imagem da escola')}" class="img-extra-thumb">` : ''}
            <div style="min-width:0; flex:1;">
              <strong class="xs" style="display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(img.path.split('/').pop())}</strong>
              <div class="xs muted">${Number(img.tamanho_kb || 0)} KB${esc(infoOrig)} · em <code>${esc(alvoTxt || 't1')}</code></div>
              ${img.legenda ? `<div class="xs muted">${esc(img.legenda)}</div>` : ''}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" style="color:var(--no-fg);" data-ed-acao="rm-img" data-id="${esc(img.id)}">Remover</button>
          </div>
        `;
      }).join('')
      : '<div class="xs muted">Nenhuma imagem extra anexada neste assunto.</div>';

    const questoesHtml = questoes.map((q) => {
      const ativo = ed.selecionado.tipo === 'questao' && ed.selecionado.id === q.id;
      const editada = Boolean(ed.draft.questoes_editadas && ed.draft.questoes_editadas[q.id]);
      const oculta = ocultasSet.has(q.id);
      const cls = [ativo ? 'ativo' : '', oculta ? 'oculta' : (editada ? 'editado' : '')].filter(Boolean).join(' ');
      const resumo = String(q.enunciado || '').slice(0, 46) + (String(q.enunciado || '').length > 46 ? '…' : '');
      const selo = oculta
        ? '<span class="badge badge-no">Oculta</span>'
        : (editada ? '<span class="badge selo-escola">Editada</span>' : '<span class="badge chip-suave">Original</span>');
      return `
        <button type="button" class="editor-list-btn ${cls}" data-ed-acao="sel-questao" data-id="${esc(q.id)}">
          <span class="editor-list-txt"><span class="mono xs">${esc(q.id)}</span> ${esc(resumo)}</span>
          ${selo}
        </button>
      `;
    }).join('');

    const customHtml = custom.map((q) => {
      const ativo = ed.selecionado.tipo === 'custom' && ed.selecionado.id === q.id;
      const resumo = String(q.enunciado || '').slice(0, 42) + (String(q.enunciado || '').length > 42 ? '…' : '');
      return `
        <button type="button" class="editor-list-btn propria ${ativo ? 'ativo' : ''}" data-ed-acao="sel-custom" data-id="${esc(q.id)}">
          <span class="editor-list-txt"><span class="mono xs">${esc(q.id)}</span> ${esc(resumo || 'Nova questão própria')}</span>
          <span class="badge badge-ok">Própria</span>
        </button>
      `;
    }).join('');

    return `
      <div class="stack-lg editor-nav-col">
        <section class="card card-compact stack-sm">
          <div class="eyebrow">Blocos de Teoria (${teoria.length})</div>
          <div class="stack-sm">${teoriaHtml}</div>
        </section>

        <section class="card card-compact stack-sm">
          <div class="eyebrow">Imagens Extras da Escola</div>
          <div class="stack-sm">
            <div class="field">
              <label class="label" for="ed-img-alvo">Anexar no bloco</label>
              <select id="ed-img-alvo" class="select">
                ${teoria.map((b) => `<option value="${esc(b.id)}" ${ed.imgAlvo === b.id ? 'selected' : ''}>${esc(b.id)} — ${esc(String(b.titulo).slice(0, 32))}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label class="label" for="ed-img-legenda">Legenda (opcional)</label>
              <input id="ed-img-legenda" class="input" type="text" maxlength="120" placeholder="ex.: Esquema do quadro" value="${esc(ed.imgLegenda)}">
            </div>
          </div>
          <label class="upload-dropzone ${ed.enviandoImg ? 'desabilitado' : ''}" for="ed-img-file">
            <input id="ed-img-file" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" ${ed.enviandoImg ? 'disabled' : ''}>
            <strong>${ed.enviandoImg ? 'Comprimindo e enviando…' : '↑ Enviar foto do quadro ou esquema'}</strong>
            <span class="xs muted">Conversão automática para WebP · máx. 1200 px · ≤ 150 KB</span>
          </label>
          ${ed.uploadStatus ? `<div class="badge badge-ok" style="align-self:flex-start;">${esc(ed.uploadStatus)}</div>` : ''}
          ${ed.uploadErro ? `<div class="erro-card xs">${esc(ed.uploadErro)}</div>` : ''}
          <div class="stack-sm">${imgsHtml}</div>
        </section>

        <section class="card card-compact stack-sm">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Questões (${questoes.length} oficiais${custom.length ? ` + ${custom.length} própria${custom.length > 1 ? 's' : ''}` : ''})</span>
            <span class="xs muted">${ativasOficiais} ativa${ativasOficiais === 1 ? '' : 's'}${custom.length ? ` + ${custom.length} extra` : ''}</span>
          </div>
          <div class="stack-sm">${questoesHtml}${customHtml}</div>
          <button type="button" class="btn btn-secundario btn-block mt-4" data-ed-acao="add-custom">+ Adicionar questão própria (${esc(proxC)})</button>
        </section>
      </div>
    `;
  }

  function renderEditorTeoria(blocoId) {
    const orig = (ed.baseDoc.teoria || []).find((b) => b.id === blocoId);
    if (!orig) return '<div class="card-dashed small muted">Selecione um bloco de teoria ou questão.</div>';
    const patch = (ed.draft.teoria_patches && ed.draft.teoria_patches[blocoId]) || {};
    const titulo = patch.titulo !== undefined ? patch.titulo : orig.titulo;
    const html = patch.html !== undefined ? patch.html : orig.html;
    const guarde = patch.guarde !== undefined ? patch.guarde : orig.guarde;
    const editado = Object.keys(patch).length > 0;
    const imgsBloco = (ed.draft.imagens_extras || []).filter((img) => img.alvo === `teoria:${blocoId}`);

    return `
      <section class="card stack editor-work-col">
        <div class="row-between" style="flex-wrap:wrap;">
          <div class="row-wrap">
            <span class="badge" style="background:var(--escola-primaria); color:var(--escola-primaria-tinta);">EDITANDO: ${esc(blocoId)}</span>
            <span class="xs muted">Salvo em <code>teoria_patches.${esc(blocoId)}</code></span>
          </div>
          ${editado ? `<button type="button" class="btn btn-secundario btn-sm" data-ed-acao="reverter-teoria" data-id="${esc(blocoId)}">Reverter bloco</button>` : ''}
        </div>

        <div class="field">
          <label class="label" for="ed-t-titulo">Título do bloco</label>
          <input id="ed-t-titulo" class="input" type="text" maxlength="120" value="${esc(titulo)}">
        </div>

        <div class="field">
          <label class="label" for="ed-t-html">Texto explicativo (aceita HTML simples como &lt;p&gt;, &lt;strong&gt; ou texto em parágrafos)</label>
          <textarea id="ed-t-html" class="textarea" rows="7">${esc(html)}</textarea>
        </div>

        <div class="field">
          <label class="label" for="ed-t-guarde">Caixa "Guarde isso!"</label>
          <textarea id="ed-t-guarde" class="textarea" rows="2">${esc(guarde)}</textarea>
        </div>

        <details class="orig-compare">
          <summary class="xs"><strong>Ver texto original Promover</strong></summary>
          <div class="xs muted mt-4">
            <strong>${esc(orig.titulo)}</strong>
            <div class="mt-4">${sanitizarHtmlPreview(orig.html)}</div>
            <div class="mt-4"><em>Guarde isso:</em> ${esc(orig.guarde)}</div>
          </div>
        </details>

        <div class="editor-preview-box">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Preview: como o aluno da sua escola verá</span>
            ${editado || imgsBloco.length ? '<span class="badge selo-escola">Personalizado pela escola</span>' : ''}
          </div>
          <h3 class="h3 mt-4" id="ed-prev-t-titulo">${esc(titulo)}</h3>
          <div class="teoria-corpo mt-4" id="ed-prev-t-html">${sanitizarHtmlPreview(textoParaHtmlSeSimples(html))}</div>
          ${imgsBloco.map((img) => {
            const url = resolverUrlPublica(img.path);
            return url ? `<figure class="img-extra-fig mt-8"><img src="${esc(url)}" alt="${esc(img.legenda || 'Imagem da escola')}">${img.legenda ? `<figcaption>${esc(img.legenda)}</figcaption>` : ''}</figure>` : '';
          }).join('')}
          <div class="guarde-box mt-8">
            <span class="guarde-pill">Guarde isso!</span>
            <div id="ed-prev-t-guarde">${renderFracoesTexto(guarde)}</div>
          </div>
        </div>
      </section>
    `;
  }

  function renderEditorQuestaoOficial(qid) {
    const orig = (ed.baseDoc.questoes || []).find((q) => q.id === qid);
    if (!orig) return '<div class="card-dashed small muted">Questão não encontrada.</div>';
    const patch = (ed.draft.questoes_editadas && ed.draft.questoes_editadas[qid]) || {};
    const oculta = (ed.draft.questoes_ocultas || []).includes(qid);
    const habs = habilidadesDoAssunto();

    const enun = patch.enunciado !== undefined ? patch.enunciado : orig.enunciado;
    const com = patch.comentario !== undefined ? patch.comentario : orig.comentario;
    const correta = patch.correta !== undefined ? patch.correta : orig.correta;
    const hab = patch.habilidade !== undefined ? patch.habilidade : orig.habilidade;
    const alts = normalizarAlternativas(Object.assign({}, orig.alternativas, patch.alternativas || {}));
    const nivelTxt = Number(orig.nivel) === 1 ? 'Básica (nível 1)' : (Number(orig.nivel) === 3 ? 'Desafio (nível 3)' : 'Intermediária (nível 2)');
    const editada = Object.keys(patch).length > 0;

    return `
      <section class="card stack editor-work-col">
        <div class="row-between" style="flex-wrap:wrap;">
          <div class="row-wrap">
            <span class="badge" style="background:var(--escola-primaria); color:var(--escola-primaria-tinta);">EDITANDO: ${esc(qid)}</span>
            <span class="xs muted">Patch salvo em <code>questoes_editadas.${esc(qid)}</code></span>
          </div>
          <div class="row-wrap">
            ${editada ? `<button type="button" class="btn btn-secundario btn-sm" data-ed-acao="reverter-questao" data-id="${esc(qid)}">Reverter item</button>` : ''}
            <button type="button" class="btn ${oculta ? 'btn-sucesso' : 'btn-perigo'} btn-sm" data-ed-acao="toggle-oculta" data-id="${esc(qid)}">
              ${oculta ? 'Reexibir p/ escola' : 'Ocultar p/ escola'}
            </button>
          </div>
        </div>

        ${oculta ? '<div class="card-aviso small"><strong>Esta questão está oculta para os alunos da sua escola.</strong> Ela continua preservada na base oficial e pode ser reexibida a qualquer momento.</div>' : ''}

        <div class="form-grid-2">
          <div class="field">
            <span class="label">Nível (fixo da questão oficial)</span>
            <div class="input" style="background:var(--papel2);">${esc(nivelTxt)}</div>
          </div>
          <div class="field">
            <label class="label" for="ed-q-hab">Habilidade BNCC</label>
            <select id="ed-q-hab" class="select">
              ${habs.map((h) => `<option value="${esc(h.codigo)}" ${hab === h.codigo ? 'selected' : ''}>${esc(h.codigo)} — ${esc(h.titulo_aluno)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="field">
          <label class="label" for="ed-q-enun">Enunciado adaptado para sua turma</label>
          <textarea id="ed-q-enun" class="textarea" rows="3">${esc(enun)}</textarea>
        </div>

        <div class="stack-sm">
          <span class="label">Alternativas fixas A–D <span class="xs muted">(nunca embaralhadas)</span></span>
          <div class="alt-edit-grid">
            ${ALTS_ORDER.map((letra) => `
              <div class="alt-edit-card ${correta === letra ? 'gabarito' : ''}">
                <div class="row-between">
                  <span class="alt-letra">${letra}</span>
                  <label class="row xs" style="cursor:pointer; min-height:32px;">
                    <input type="radio" name="ed-q-correta" value="${letra}" ${correta === letra ? 'checked' : ''}>
                    <strong>Gabarito</strong>
                  </label>
                </div>
                <input type="text" class="input" data-ed-alt="${letra}" value="${esc(alts[letra])}" aria-label="Alternativa ${letra}">
              </div>
            `).join('')}
          </div>
        </div>

        <div class="field">
          <label class="label" for="ed-q-com">Comentário / dica dada em sala</label>
          <textarea id="ed-q-com" class="textarea" rows="3">${esc(com)}</textarea>
        </div>

        <details class="orig-compare">
          <summary class="xs"><strong>Ver texto original Promover</strong> (clique para comparar)</summary>
          <div class="xs muted mt-4">
            <div><strong>Enunciado:</strong> ${esc(orig.enunciado)}</div>
            <div class="mt-4"><strong>Gabarito original:</strong> ${esc(orig.correta)} · ${esc(orig.alternativas[orig.correta])}</div>
            <div class="mt-4"><strong>Comentário:</strong> ${esc(orig.comentario)}</div>
          </div>
        </details>

        <div class="editor-preview-box">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Preview: como o aluno da sua escola verá</span>
            ${editada ? '<span class="badge selo-escola">Personalizado pela escola</span>' : ''}
          </div>
          <p class="small mt-4 mb-0" id="ed-prev-q-enun"><strong>${renderFracoesTexto(enun)}</strong></p>
          <div class="xs muted mt-4">Outras escolas continuam vendo a questão original sem nenhuma alteração.</div>
        </div>
      </section>
    `;
  }

  function renderEditorQuestaoCustom(cid) {
    const q = (ed.draft.questoes_adicionadas || []).find((item) => item.id === cid);
    if (!q) return '<div class="card-dashed small muted">Questão própria não encontrada.</div>';
    const habs = habilidadesDoAssunto();
    const alts = normalizarAlternativas(q.alternativas);

    return `
      <section class="card stack editor-work-col">
        <div class="row-between" style="flex-wrap:wrap;">
          <div class="row-wrap">
            <span class="badge badge-ok">QUESTÃO PRÓPRIA: ${esc(cid)}</span>
            <span class="xs muted">Salva em <code>questoes_adicionadas</code></span>
          </div>
          <button type="button" class="btn btn-perigo btn-sm" data-ed-acao="excluir-custom" data-id="${esc(cid)}">Excluir questão</button>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="label" for="ed-c-nivel">Nível de dificuldade</label>
            <select id="ed-c-nivel" class="select">
              <option value="1" ${Number(q.nivel) === 1 ? 'selected' : ''}>Básica (nível 1)</option>
              <option value="2" ${Number(q.nivel) === 2 ? 'selected' : ''}>Intermediária (nível 2)</option>
              <option value="3" ${Number(q.nivel) === 3 ? 'selected' : ''}>Desafio (nível 3)</option>
            </select>
          </div>
          <div class="field">
            <label class="label" for="ed-c-hab">Habilidade BNCC</label>
            <select id="ed-c-hab" class="select">
              ${habs.map((h) => `<option value="${esc(h.codigo)}" ${q.habilidade === h.codigo ? 'selected' : ''}>${esc(h.codigo)} — ${esc(h.titulo_aluno)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="field">
          <label class="label" for="ed-c-enun">Enunciado (mín. 15 caracteres)</label>
          <textarea id="ed-c-enun" class="textarea" rows="3" placeholder="Escreva o enunciado da questão para seus alunos...">${esc(q.enunciado)}</textarea>
        </div>

        <div class="stack-sm">
          <span class="label">Alternativas fixas A–D <span class="xs muted">(nunca embaralhadas)</span></span>
          <div class="alt-edit-grid">
            ${ALTS_ORDER.map((letra) => `
              <div class="alt-edit-card ${q.correta === letra ? 'gabarito' : ''}">
                <div class="row-between">
                  <span class="alt-letra">${letra}</span>
                  <label class="row xs" style="cursor:pointer; min-height:32px;">
                    <input type="radio" name="ed-c-correta" value="${letra}" ${q.correta === letra ? 'checked' : ''}>
                    <strong>Gabarito</strong>
                  </label>
                </div>
                <input type="text" class="input" data-ed-c-alt="${letra}" value="${esc(alts[letra])}" placeholder="Alternativa ${letra}" aria-label="Alternativa ${letra}">
              </div>
            `).join('')}
          </div>
        </div>

        <div class="field">
          <label class="label" for="ed-c-com">Comentário passo a passo (mín. 15 caracteres)</label>
          <textarea id="ed-c-com" class="textarea" rows="3" placeholder="Explique como chegar à resposta correta...">${esc(q.comentario)}</textarea>
        </div>

        <div class="editor-preview-box">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="eyebrow">Preview: como o aluno da sua escola verá</span>
            <span class="badge selo-escola">Personalizado pela escola</span>
          </div>
          <p class="small mt-4 mb-0" id="ed-prev-c-enun"><strong>${renderFracoesTexto(q.enunciado || 'Digite o enunciado acima para visualizar…')}</strong></p>
        </div>
      </section>
    `;
  }

  function renderHtml(escolaNome) {
    if (ed.carregando && !ed.baseDoc) {
      return `
        <div class="stack-lg">
          ${renderSeletorAssunto()}
          <div class="skeleton skel-card"></div>
          <div class="skeleton skel-card"></div>
        </div>
      `;
    }

    if (ed.erro || !ed.baseDoc || !ed.draft) {
      return `
        <div class="stack-lg">
          ${renderSeletorAssunto()}
          <div class="erro-card">${esc(ed.erro || 'Selecione um assunto para começar.')}</div>
        </div>
      `;
    }

    let work = '';
    if (ed.selecionado.tipo === 'teoria') work = renderEditorTeoria(ed.selecionado.id);
    else if (ed.selecionado.tipo === 'questao') work = renderEditorQuestaoOficial(ed.selecionado.id);
    else if (ed.selecionado.tipo === 'custom') work = renderEditorQuestaoCustom(ed.selecionado.id);

    return `
      <div class="stack-lg">
        ${renderSeletorAssunto()}
        ${renderHeaderEditor(escolaNome || 'Escola')}
        <div class="editor-grid">
          ${renderNavCol()}
          ${work}
        </div>
      </div>
    `;
  }

  // ===== Atualizações de draft =====
  function patchTeoria(blocoId, campo, valor) {
    if (!ed.draft.teoria_patches[blocoId]) ed.draft.teoria_patches[blocoId] = {};
    ed.draft.teoria_patches[blocoId][campo] = valor;
    ed.dirty = true;
    ed.erroValidacao = '';
  }

  function patchQuestao(qid, campo, valor) {
    if (!ed.draft.questoes_editadas[qid]) ed.draft.questoes_editadas[qid] = {};
    ed.draft.questoes_editadas[qid][campo] = valor;
    ed.dirty = true;
    ed.erroValidacao = '';
  }

  function patchAlternativaOficial(qid, letra, valor) {
    if (!ed.draft.questoes_editadas[qid]) ed.draft.questoes_editadas[qid] = {};
    if (!ed.draft.questoes_editadas[qid].alternativas) {
      const orig = (ed.baseDoc.questoes || []).find((q) => q.id === qid);
      ed.draft.questoes_editadas[qid].alternativas = normalizarAlternativas(orig && orig.alternativas);
    }
    ed.draft.questoes_editadas[qid].alternativas[letra] = valor;
    ed.dirty = true;
    ed.erroValidacao = '';
  }

  function limparCacheLocalAluno(escolaSlug, assuntoId) {
    try {
      const s = API.normalizarSlug(escolaSlug || 'promover');
      localStorage.removeItem(`pf2:delta:${s}:${assuntoId}`);
    } catch {}
  }

  function bindEvents(root, ctx, onUpdate) {
    if (!root) return;

    const selSerie = root.querySelector('#ed-serie');
    if (selSerie) {
      selSerie.addEventListener('change', async () => {
        ed.serie = selSerie.value;
        const prox = assuntosDoFiltro()[0];
        if (prox) await carregarAssuntoEditor(prox.id, onUpdate);
        else { ed.baseDoc = null; ed.draft = null; onUpdate(); }
      });
    }

    const selArea = root.querySelector('#ed-area');
    if (selArea) {
      selArea.addEventListener('change', async () => {
        ed.area = selArea.value;
        const prox = assuntosDoFiltro()[0];
        if (prox) await carregarAssuntoEditor(prox.id, onUpdate);
        else { ed.baseDoc = null; ed.draft = null; onUpdate(); }
      });
    }

    const selBim = root.querySelector('#ed-bim');
    if (selBim) {
      selBim.addEventListener('change', async () => {
        ed.bimestre = Number(selBim.value);
        const prox = assuntosDoFiltro()[0];
        if (prox) await carregarAssuntoEditor(prox.id, onUpdate);
        else { ed.baseDoc = null; ed.draft = null; onUpdate(); }
      });
    }

    const selAssunto = root.querySelector('#ed-assunto');
    if (selAssunto) {
      selAssunto.addEventListener('change', async () => {
        if (selAssunto.value) await carregarAssuntoEditor(selAssunto.value, onUpdate);
      });
    }

    root.querySelectorAll('[data-ed-acao="abrir-assunto"]').forEach((b) => {
      b.addEventListener('click', () => carregarAssuntoEditor(b.dataset.id, onUpdate));
    });

    root.querySelectorAll('[data-ed-acao="sel-teoria"]').forEach((b) => {
      b.addEventListener('click', () => {
        ed.selecionado = { tipo: 'teoria', id: b.dataset.id };
        ed.imgAlvo = b.dataset.id;
        onUpdate();
      });
    });

    root.querySelectorAll('[data-ed-acao="sel-questao"]').forEach((b) => {
      b.addEventListener('click', () => {
        ed.selecionado = { tipo: 'questao', id: b.dataset.id };
        onUpdate();
      });
    });

    root.querySelectorAll('[data-ed-acao="sel-custom"]').forEach((b) => {
      b.addEventListener('click', () => {
        ed.selecionado = { tipo: 'custom', id: b.dataset.id };
        onUpdate();
      });
    });

    const addCustom = root.querySelector('[data-ed-acao="add-custom"]');
    if (addCustom) {
      addCustom.addEventListener('click', () => {
        const cid = proximoIdCustom();
        const habPadrao = (habilidadesDoAssunto()[0] && habilidadesDoAssunto()[0].codigo) || '';
        ed.draft.questoes_adicionadas.push({
          id: cid,
          nivel: 2,
          habilidade: habPadrao,
          enunciado: '',
          alternativas: { A: '', B: '', C: '', D: '' },
          correta: 'A',
          comentario: ''
        });
        ed.selecionado = { tipo: 'custom', id: cid };
        ed.dirty = true;
        ed.erroValidacao = '';
        onUpdate();
      });
    }

    // Inputs de imagem extra
    const imgAlvo = root.querySelector('#ed-img-alvo');
    if (imgAlvo) imgAlvo.addEventListener('change', () => { ed.imgAlvo = imgAlvo.value; });
    const imgLeg = root.querySelector('#ed-img-legenda');
    if (imgLeg) imgLeg.addEventListener('input', () => { ed.imgLegenda = imgLeg.value; });

    const imgFile = root.querySelector('#ed-img-file');
    if (imgFile) {
      imgFile.addEventListener('change', async () => {
        const file = imgFile.files && imgFile.files[0];
        if (!file) return;
        ed.enviandoImg = true;
        ed.uploadErro = '';
        ed.uploadStatus = '';
        onUpdate();
        try {
          const comp = await comprimirParaWebP(file);
          const imgId = proximoIdImagem();
          const objectPath = `${ed.escolaId}/${ed.assuntoId}/${imgId}-${Date.now().toString(36)}.webp`;
          await API.uploadStorage('escola-assets', objectPath, comp.blob, 'image/webp', 'staff');

          const novoItem = {
            id: imgId,
            alvo: `teoria:${ed.imgAlvo || 't1'}`,
            path: `escola-assets/${objectPath}`,
            legenda: String(ed.imgLegenda || '').trim(),
            largura: comp.largura,
            altura: comp.altura,
            tamanho_kb: comp.tamanho_kb
          };
          ed.draft.imagens_extras.push(novoItem);
          ed.imagensOrigStats[imgId] = { original_kb: comp.original_kb, original_tipo: comp.original_tipo };
          ed.imgLegenda = '';
          ed.dirty = true;
          ed.uploadStatus = `WebP enviado: ${comp.tamanho_kb} KB · ${comp.largura}×${comp.altura}px (era ${comp.original_kb} KB ${comp.original_tipo})`;
          API.toast('Imagem comprimida em WebP e enviada!', 'ok');
        } catch (err) {
          ed.uploadErro = (err && err.message) || 'Erro ao enviar imagem.';
        } finally {
          ed.enviandoImg = false;
          onUpdate();
        }
      });
    }

    root.querySelectorAll('[data-ed-acao="rm-img"]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        const item = ed.draft.imagens_extras.find((x) => x.id === id);
        if (item && item.path && item.path.startsWith('escola-assets/')) {
          ed.arquivosParaApagar.push(item.path.slice('escola-assets/'.length));
        }
        ed.draft.imagens_extras = ed.draft.imagens_extras.filter((x) => x.id !== id);
        ed.dirty = true;
        ed.uploadStatus = '';
        onUpdate();
      });
    });

    // Inputs de teoria (atualização de preview ao vivo sem perder foco)
    if (ed.selecionado.tipo === 'teoria') {
      const bid = ed.selecionado.id;
      const inTit = root.querySelector('#ed-t-titulo');
      const inHtml = root.querySelector('#ed-t-html');
      const inGua = root.querySelector('#ed-t-guarde');
      if (inTit) inTit.addEventListener('input', () => {
        patchTeoria(bid, 'titulo', inTit.value);
        const p = root.querySelector('#ed-prev-t-titulo');
        if (p) p.textContent = inTit.value;
      });
      if (inHtml) inHtml.addEventListener('input', () => {
        patchTeoria(bid, 'html', inHtml.value);
        const p = root.querySelector('#ed-prev-t-html');
        if (p) p.innerHTML = sanitizarHtmlPreview(textoParaHtmlSeSimples(inHtml.value));
      });
      if (inGua) inGua.addEventListener('input', () => {
        patchTeoria(bid, 'guarde', inGua.value);
        const p = root.querySelector('#ed-prev-t-guarde');
        if (p) p.innerHTML = renderFracoesTexto(inGua.value);
      });

      const rev = root.querySelector('[data-ed-acao="reverter-teoria"]');
      if (rev) rev.addEventListener('click', () => {
        delete ed.draft.teoria_patches[bid];
        ed.dirty = true;
        onUpdate();
      });
    }

    // Inputs de questão oficial
    if (ed.selecionado.tipo === 'questao') {
      const qid = ed.selecionado.id;
      const inHab = root.querySelector('#ed-q-hab');
      const inEnun = root.querySelector('#ed-q-enun');
      const inCom = root.querySelector('#ed-q-com');
      if (inHab) inHab.addEventListener('change', () => patchQuestao(qid, 'habilidade', inHab.value));
      if (inEnun) inEnun.addEventListener('input', () => {
        patchQuestao(qid, 'enunciado', inEnun.value);
        const p = root.querySelector('#ed-prev-q-enun');
        if (p) p.innerHTML = `<strong>${renderFracoesTexto(inEnun.value)}</strong>`;
      });
      if (inCom) inCom.addEventListener('input', () => patchQuestao(qid, 'comentario', inCom.value));

      root.querySelectorAll('[data-ed-alt]').forEach((inp) => {
        inp.addEventListener('input', () => patchAlternativaOficial(qid, inp.dataset.edAlt, inp.value));
      });
      root.querySelectorAll('input[name="ed-q-correta"]').forEach((rad) => {
        rad.addEventListener('change', () => {
          patchQuestao(qid, 'correta', rad.value);
          onUpdate();
        });
      });

      const tglOculta = root.querySelector('[data-ed-acao="toggle-oculta"]');
      if (tglOculta) {
        tglOculta.addEventListener('click', () => {
          const i = ed.draft.questoes_ocultas.indexOf(qid);
          if (i >= 0) ed.draft.questoes_ocultas.splice(i, 1);
          else ed.draft.questoes_ocultas.push(qid);
          ed.dirty = true;
          ed.erroValidacao = '';
          onUpdate();
        });
      }

      const revQ = root.querySelector('[data-ed-acao="reverter-questao"]');
      if (revQ) revQ.addEventListener('click', () => {
        delete ed.draft.questoes_editadas[qid];
        ed.dirty = true;
        onUpdate();
      });
    }

    // Inputs de questão própria
    if (ed.selecionado.tipo === 'custom') {
      const q = ed.draft.questoes_adicionadas.find((x) => x.id === ed.selecionado.id);
      if (q) {
        const inNv = root.querySelector('#ed-c-nivel');
        const inHab = root.querySelector('#ed-c-hab');
        const inEnun = root.querySelector('#ed-c-enun');
        const inCom = root.querySelector('#ed-c-com');
        if (inNv) inNv.addEventListener('change', () => { q.nivel = Number(inNv.value); ed.dirty = true; });
        if (inHab) inHab.addEventListener('change', () => { q.habilidade = inHab.value; ed.dirty = true; });
        if (inEnun) inEnun.addEventListener('input', () => {
          q.enunciado = inEnun.value;
          ed.dirty = true;
          const p = root.querySelector('#ed-prev-c-enun');
          if (p) p.innerHTML = `<strong>${renderFracoesTexto(inEnun.value || 'Digite o enunciado acima para visualizar…')}</strong>`;
        });
        if (inCom) inCom.addEventListener('input', () => { q.comentario = inCom.value; ed.dirty = true; });
        root.querySelectorAll('[data-ed-c-alt]').forEach((inp) => {
          inp.addEventListener('input', () => {
            if (!q.alternativas) q.alternativas = { A: '', B: '', C: '', D: '' };
            q.alternativas[inp.dataset.edCAlt] = inp.value;
            ed.dirty = true;
          });
        });
        root.querySelectorAll('input[name="ed-c-correta"]').forEach((rad) => {
          rad.addEventListener('change', () => { q.correta = rad.value; ed.dirty = true; onUpdate(); });
        });
        const delC = root.querySelector('[data-ed-acao="excluir-custom"]');
        if (delC) {
          delC.addEventListener('click', () => {
            ed.draft.questoes_adicionadas = ed.draft.questoes_adicionadas.filter((x) => x.id !== q.id);
            ed.selecionado = { tipo: 'teoria', id: (ed.baseDoc.teoria[0] && ed.baseDoc.teoria[0].id) || 't1' };
            ed.dirty = true;
            onUpdate();
          });
        }
      }
    }

    // Salvar via Edge Function salvar-delta
    const btnSalvar = root.querySelector('#ed-btn-salvar');
    if (btnSalvar) {
      btnSalvar.addEventListener('click', async () => {
        const comp = compactarDelta(ed.baseDoc, ed.draft);
        if (comp.erros.length) {
          ed.erroValidacao = comp.erros[0];
          onUpdate();
          return;
        }
        ed.salvando = true;
        ed.erroValidacao = '';
        onUpdate();
        try {
          if (comp.totalAlteracoes === 0 && ed.deltaVersao > 0) {
            await API.callFunction('salvar-delta', {
              action: 'restaurar',
              escola_id: ed.escolaId,
              assunto_id: ed.assuntoId
            }, 'staff');
            for (const objPath of ed.arquivosParaApagar) {
              await API.deleteStorage('escola-assets', objPath, 'staff').catch(() => {});
            }
            ed.arquivosParaApagar = [];
            ed.deltaVersao = 0;
            ed.deltasEscola.delete(ed.assuntoId);
            ed.draft = criarDraftVazio(ed.baseDoc);
            ed.dirty = false;
            limparCacheLocalAluno(ctx.escolaSlug, ed.assuntoId);
            API.toast('Sem alterações pendentes — conteúdo restaurado para o original Promover.', 'ok');
          } else if (comp.totalAlteracoes === 0) {
            ed.dirty = false;
            API.toast('Nenhuma alteração para salvar.');
          } else {
            const res = await API.callFunction('salvar-delta', {
              action: 'salvar',
              escola_id: ed.escolaId,
              assunto_id: ed.assuntoId,
              delta_json: comp.delta
            }, 'staff');
            for (const objPath of ed.arquivosParaApagar) {
              await API.deleteStorage('escola-assets', objPath, 'staff').catch(() => {});
            }
            ed.arquivosParaApagar = [];
            const v = (res && res.delta && Number(res.delta.versao)) || (ed.deltaVersao + 1);
            ed.deltaVersao = v;
            ed.updatedAt = (res && res.delta && res.delta.updated_at) || new Date().toISOString();
            ed.deltasEscola.set(ed.assuntoId, { versao: v, updated_at: ed.updatedAt });
            ed.draft = normalizarDraft(comp.delta, ed.baseDoc);
            ed.dirty = false;
            limparCacheLocalAluno(ctx.escolaSlug, ed.assuntoId);
            API.toast(`Alterações salvas (Delta v${v} · ${(comp.bytes / 1024).toFixed(1)} KB)!`, 'ok');
          }
        } catch (err) {
          ed.erroValidacao = (err && err.message) || 'Erro ao salvar personalização.';
          API.toast(ed.erroValidacao, 'erro');
        } finally {
          ed.salvando = false;
          onUpdate();
        }
      });
    }

    // Restaurar original Promover (modal de confirmação)
    const btnRestaurar = root.querySelector('#ed-btn-restaurar');
    if (btnRestaurar) {
      btnRestaurar.addEventListener('click', () => {
        if (!ctx.openModal) return;
        ctx.openModal(`
          <div class="stack">
            <div class="row-between">
              <h2 class="h2">Restaurar original Promover?</h2>
              <button type="button" class="btn btn-ghost btn-sm" data-acao="fechar-modal">Cancelar</button>
            </div>
            <p class="small muted mb-0">Todas as personalizações de teoria, imagens extras e questões criadas/ocultas deste assunto para <strong>${esc(ctx.escolaNome)}</strong> serão removidas. O histórico de diagnósticos antigos dos alunos é mantido.</p>
            <div class="row-wrap">
              <button type="button" class="btn btn-secundario" data-acao="fechar-modal">Cancelar</button>
              <button type="button" class="btn btn-perigo" id="ed-confirmar-restaurar">Sim, restaurar original</button>
            </div>
          </div>
        `);
        const conf = document.getElementById('ed-confirmar-restaurar');
        if (conf) {
          conf.addEventListener('click', async () => {
            if (ctx.closeModal) ctx.closeModal();
            ed.salvando = true;
            onUpdate();
            try {
              const pathsApagar = [
                ...ed.arquivosParaApagar,
                ...(ed.draft.imagens_extras || [])
                  .filter((x) => x && x.path && x.path.startsWith('escola-assets/'))
                  .map((x) => x.path.slice('escola-assets/'.length))
              ];
              if (ed.deltaVersao > 0) {
                await API.callFunction('salvar-delta', {
                  action: 'restaurar',
                  escola_id: ed.escolaId,
                  assunto_id: ed.assuntoId
                }, 'staff');
              }
              for (const objPath of pathsApagar) {
                await API.deleteStorage('escola-assets', objPath, 'staff').catch(() => {});
              }
              ed.arquivosParaApagar = [];
              ed.deltaVersao = 0;
              ed.deltasEscola.delete(ed.assuntoId);
              ed.draft = criarDraftVazio(ed.baseDoc);
              ed.dirty = false;
              ed.uploadStatus = '';
              ed.uploadErro = '';
              ed.erroValidacao = '';
              ed.selecionado = { tipo: 'teoria', id: (ed.baseDoc.teoria[0] && ed.baseDoc.teoria[0].id) || 't1' };
              limparCacheLocalAluno(ctx.escolaSlug, ed.assuntoId);
              API.toast('Conteúdo restaurado para o original Promover!', 'ok');
            } catch (err) {
              ed.erroValidacao = (err && err.message) || 'Erro ao restaurar original.';
              API.toast(ed.erroValidacao, 'erro');
            } finally {
              ed.salvando = false;
              onUpdate();
            }
          });
        }
      });
    }
  }

  window.PromoverEditorDelta = {
    inicializar,
    renderHtml,
    bindEvents,
    comprimirParaWebP,
    compactarDelta
  };
})();
