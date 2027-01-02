/* Tema White-Label, Contraste WCAG e Constantes Pedagógicas — Promover Fund. II
   Zero dependências externas. Versão: 0.5.2 */
(function () {
  'use strict';

  const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

  const DEFAULT_ESCOLA = {
    slug: 'promover',
    nome: 'Promover',
    logo_url: '',
    cor_primaria: '#1D2A44',
    cor_destaque: '#FFD23F',
    cor_fundo: '#FBF7EF',
    exibir_promover: true,
    whatsapp_contato: '',
    ativa: true
  };

  // 6 cores fixas das áreas BNCC (nunca mudam no white-label)
  const AREAS_BNCC = [
    {
      id: 'por',
      nome: 'Língua Portuguesa',
      curto: 'Português',
      sigla: 'LP',
      cor: '#E4572E',
      desc: 'Leitura, escrita e compreensão de textos',
      ico: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
    },
    {
      id: 'mat',
      nome: 'Matemática',
      curto: 'Matemática',
      sigla: 'MA',
      cor: '#3D5A98',
      desc: 'Números, problemas, formas e medidas',
      ico: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/></svg>'
    },
    {
      id: 'cie',
      nome: 'Ciências',
      curto: 'Ciências',
      sigla: 'CI',
      cor: '#2A9D8F',
      desc: 'Natureza, corpo humano e experimentos',
      ico: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/><path d="M7.5 14h9"/></svg>'
    },
    {
      id: 'his',
      nome: 'História',
      curto: 'História',
      sigla: 'HI',
      cor: '#E8A33D',
      desc: 'Sociedades, culturas e acontecimentos',
      ico: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>'
    },
    {
      id: 'geo',
      nome: 'Geografia',
      curto: 'Geografia',
      sigla: 'GE',
      cor: '#B86B35',
      desc: 'Mapas, lugares, clima e território',
      ico: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>'
    },
    {
      id: 'ing',
      nome: 'Língua Inglesa',
      curto: 'Inglês',
      sigla: 'LI',
      cor: '#8E5BB5',
      desc: 'Leitura curta, vocabulário e diálogo',
      ico: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
    }
  ];

  const AREAS_MAP = {};
  AREAS_BNCC.forEach((a) => { AREAS_MAP[a.id] = a; });

  const FAIXAS_SAEB = {
    1: { id: 1, rotulo: 'Abaixo do esperado', curto: 'Abaixo esp.', classe: 'faixa-1', cor: '#D64545', acao: 'Reforçar base e pré-requisito' },
    2: { id: 2, rotulo: 'Em desenvolvimento', curto: 'Em desenv.', classe: 'faixa-2', cor: '#E8A33D', acao: 'Revisar dicas e erros' },
    3: { id: 3, rotulo: 'Adequado', curto: 'Adequado', classe: 'faixa-3', cor: '#3D5A98', acao: 'Bom domínio · avançar' },
    4: { id: 4, rotulo: 'Avançado', curto: 'Avançado', classe: 'faixa-4', cor: '#2BA36B', acao: 'Assunto dominado' }
  };

  function safeHex(hex, fallback) {
    const val = String(hex || '').trim();
    return HEX_RE.test(val) ? val.toUpperCase() : fallback;
  }

  function hexToRgb(hex) {
    const h = safeHex(hex, '#1D2A44').slice(1);
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16)
    };
  }

  function canalLuminancia(c) {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  function luminanciaRelativa(hex) {
    const { r, g, b } = hexToRgb(hex);
    return 0.2126 * canalLuminancia(r) + 0.7152 * canalLuminancia(g) + 0.0722 * canalLuminancia(b);
  }

  function contrasteWCAG(hex1, hex2) {
    const l1 = luminanciaRelativa(hex1);
    const l2 = luminanciaRelativa(hex2);
    const max = Math.max(l1, l2);
    const min = Math.min(l1, l2);
    return (max + 0.05) / (min + 0.05);
  }

  // Regra oficial do GUIA_VISUAL.md: L > 0.52 -> #1D2A44, senão #FFFFFF
  function calcularTintaDestaque(hex) {
    return luminanciaRelativa(hex) > 0.52 ? '#1D2A44' : '#FFFFFF';
  }

  function calcularTintaPrimaria(hex) {
    return luminanciaRelativa(hex) > 0.52 ? '#1D2A44' : '#FFFFFF';
  }

  function isEscolaFixa() {
    return Boolean(window.CONFIG_CLOUD && window.CONFIG_CLOUD.escolaFixa === true);
  }

  function lerSlugUrl() {
    try {
      const padrao = (window.CONFIG_CLOUD && window.CONFIG_CLOUD.escolaPadrao) || 'promover';
      if (isEscolaFixa()) {
        const fixo = String(padrao).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]/g, '');
        return fixo || 'promover';
      }
      const p = new URLSearchParams(window.location.search);
      const raw = p.get('escola') || padrao;
      const clean = String(raw).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]/g, '');
      return clean || 'promover';
    } catch {
      return 'promover';
    }
  }

  function getCachedBranding(slug) {
    try {
      const raw = localStorage.getItem('pf2:branding:' + slug);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function saveCachedBranding(escola) {
    if (!escola || !escola.slug) return;
    try {
      localStorage.setItem('pf2:branding:' + escola.slug, JSON.stringify({
        slug: escola.slug,
        nome: escola.nome,
        logo_url: escola.logo_url || '',
        cor_primaria: safeHex(escola.cor_primaria, '#1D2A44'),
        cor_destaque: safeHex(escola.cor_destaque, '#FFD23F'),
        cor_fundo: safeHex(escola.cor_fundo, '#FBF7EF'),
        exibir_promover: escola.exibir_promover !== false,
        whatsapp_contato: escola.whatsapp_contato || '',
        ativa: escola.ativa !== false
      }));
    } catch {
      // ignora quota cheia
    }
  }

  function aplicarTemaEscola(escola) {
    const esc = Object.assign({}, DEFAULT_ESCOLA, escola || {});
    const prim = safeHex(esc.cor_primaria, DEFAULT_ESCOLA.cor_primaria);
    const dest = safeHex(esc.cor_destaque, DEFAULT_ESCOLA.cor_destaque);
    const fundo = safeHex(esc.cor_fundo, DEFAULT_ESCOLA.cor_fundo);
    const primTinta = calcularTintaPrimaria(prim);
    const destTinta = calcularTintaDestaque(dest);
    const { r, g, b } = hexToRgb(prim);

    const root = document.documentElement;
    root.style.setProperty('--escola-primaria', prim);
    root.style.setProperty('--escola-primaria-tinta', primTinta);
    root.style.setProperty('--escola-destaque', dest);
    root.style.setProperty('--escola-destaque-tinta', destTinta);
    root.style.setProperty('--escola-fundo', fundo);
    root.style.setProperty('--ponto-bg', `rgba(${r}, ${g}, ${b}, 0.06)`);
    root.style.setProperty('--borda-traco', `rgba(${r}, ${g}, ${b}, 0.25)`);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', prim);

    saveCachedBranding(esc);
    return Object.assign({}, esc, {
      cor_primaria: prim,
      cor_primaria_tinta: primTinta,
      cor_destaque: dest,
      cor_destaque_tinta: destTinta,
      cor_fundo: fundo
    });
  }

  function sanitizarLogoUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (/^https:\/\//i.test(val) || val.startsWith('img/')) {
      if (/[<>"'`]/.test(val)) return '';
      return val;
    }
    return '';
  }

  function iniciaisEscola(nome) {
    const parts = String(nome || 'P').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || 'P').slice(0, 2).toUpperCase();
  }

  function escapeAttr(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderLogoHtml(escola, modo, tamanho) {
    const esc = Object.assign({}, DEFAULT_ESCOLA, escola || {});
    const isProf = modo === 'prof' || modo === 'escuro';
    const clsLg = tamanho === 'lg' ? ' lg' : '';
    const clsEsc = isProf ? ' escuro' : '';
    const url = sanitizarLogoUrl(esc.logo_url);
    if (url) {
      return `<img class="brand-mark${clsLg}" src="${escapeAttr(url)}" alt="Logo ${escapeAttr(esc.nome)}">`;
    }
    if (esc.slug === 'promover') {
      const icon = isProf ? 'img/icon-prof.svg' : 'img/icon.svg';
      return `<img class="brand-mark${clsLg}" src="${icon}" alt="Promover Fundamental II">`;
    }
    return `<span class="brand-mark${clsLg}${clsEsc}" aria-hidden="true">${escapeAttr(iniciaisEscola(esc.nome))}</span>`;
  }

  function renderPoweredBy(escola) {
    if (escola && escola.exibir_promover === false) return '';
    return `<div class="powered-by"><span class="powered-by-pill">P</span><span>Powered by <strong>Promover</strong></span></div>`;
  }

  function faixaPorPercentual(pct) {
    if (pct === null || pct === undefined || Number.isNaN(Number(pct))) return null;
    const p = Number(pct);
    if (p < 33) return FAIXAS_SAEB[1];
    if (p < 60) return FAIXAS_SAEB[2];
    if (p < 87) return FAIXAS_SAEB[3];
    return FAIXAS_SAEB[4];
  }

  window.PromoverTheme = {
    DEFAULT_ESCOLA,
    AREAS_BNCC,
    AREAS_MAP,
    FAIXAS_SAEB,
    safeHex,
    hexToRgb,
    luminanciaRelativa,
    contrasteWCAG,
    calcularTintaDestaque,
    calcularTintaPrimaria,
    isEscolaFixa,
    lerSlugUrl,
    getCachedBranding,
    saveCachedBranding,
    aplicarTemaEscola,
    sanitizarLogoUrl,
    iniciaisEscola,
    renderLogoHtml,
    renderPoweredBy,
    faixaPorPercentual
  };
})();
