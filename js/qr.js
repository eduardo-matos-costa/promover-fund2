/* Gerador de QR Code SVG puro em JS (Byte mode, ECC Nível M, Versões 1–6)
   Zero dependências externas · 100% offline · Suporta URLs de até 106 bytes.
   Saída: <svg viewBox="0 0 N N"> limpo e sem <script>. */
(function () {
  'use strict';

  // GF(256) com polinômio 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.copyWithin(0, 1);
      res[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return Array.from(res);
  }

  // Especificações ECC Nível M: [totalDataCodewords, ecPerBlock, blocks, maxBytes, alignCenters]
  const VERSIONS = {
    1: { data: 16, ec: 10, blocks: 1, maxBytes: 14, align: [] },
    2: { data: 28, ec: 16, blocks: 1, maxBytes: 26, align: [6, 18] },
    3: { data: 44, ec: 26, blocks: 1, maxBytes: 42, align: [6, 22] },
    4: { data: 64, ec: 18, blocks: 2, maxBytes: 62, align: [6, 26] },
    5: { data: 86, ec: 24, blocks: 2, maxBytes: 84, align: [6, 30] },
    6: { data: 108, ec: 16, blocks: 4, maxBytes: 106, align: [6, 34] }
  };

  function encodeBytes(text) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(text));
    }
    const out = [];
    for (let i = 0; i < text.length; i++) out.push(text.charCodeAt(i) & 0xff);
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 6; v++) {
      if (byteLen <= VERSIONS[v].maxBytes) return v;
    }
    return 6;
  }

  function pushBits(arr, val, len) {
    for (let i = len - 1; i >= 0; i--) {
      arr.push((val >>> i) & 1);
    }
  }

  function buildCodewords(bytes, spec) {
    const bits = [];
    pushBits(bits, 0b0100, 4); // Byte mode
    pushBits(bits, bytes.length, 8);
    for (const b of bytes) pushBits(bits, b, 8);

    const totalBits = spec.data * 8;
    const term = Math.min(4, totalBits - bits.length);
    pushBits(bits, 0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    const pads = [0xec, 0x11];
    let pi = 0;
    while (data.length < spec.data) {
      data.push(pads[pi++ % 2]);
    }

    const blockSize = spec.data / spec.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = data.slice(b * blockSize, (b + 1) * blockSize);
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ec));
    }

    const out = [];
    for (let i = 0; i < blockSize; i++) {
      for (let b = 0; b < spec.blocks; b++) out.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ec; i++) {
      for (let b = 0; b < spec.blocks; b++) out.push(ecBlocks[b][i]);
    }
    return out;
  }

  function createMatrix(size) {
    const m = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const func = Array.from({ length: size }, () => new Uint8Array(size));
    return { m, func, size };
  }

  function setFunc(q, r, c, val) {
    if (r < 0 || c < 0 || r >= q.size || c >= q.size) return;
    q.m[r][c] = val ? 1 : 0;
    q.func[r][c] = 1;
  }

  function drawFinder(q, top, left) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || c < 0 || r >= q.size || c >= q.size) continue;
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inside && (
          dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
        );
        setFunc(q, r, c, dark ? 1 : 0);
      }
    }
  }

  function drawAlignment(q, cr, cc) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setFunc(q, cr + dr, cc + dc, dark ? 1 : 0);
      }
    }
  }

  function reserveFormat(q) {
    const s = q.size;
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        if (!q.func[8][i]) setFunc(q, 8, i, 0);
        if (!q.func[i][8]) setFunc(q, i, 8, 0);
      }
    }
    for (let i = 0; i < 8; i++) {
      setFunc(q, 8, s - 1 - i, 0);
      setFunc(q, s - 1 - i, 8, 0);
    }
    setFunc(q, s - 8, 8, 1); // dark module
  }

  function bchFormat(ecBits, mask) {
    const data = (ecBits << 3) | mask;
    let rem = data << 10;
    const gen = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= gen << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function drawFormat(q, mask) {
    // ECC Level M -> 00
    const bits = bchFormat(0b00, mask);
    const s = q.size;
    for (let i = 0; i <= 5; i++) setFunc(q, 8, i, (bits >>> i) & 1);
    setFunc(q, 8, 7, (bits >>> 6) & 1);
    setFunc(q, 8, 8, (bits >>> 7) & 1);
    setFunc(q, 7, 8, (bits >>> 8) & 1);
    for (let i = 9; i < 15; i++) setFunc(q, 14 - i, 8, (bits >>> i) & 1);

    for (let i = 0; i < 8; i++) setFunc(q, s - 1 - i, 8, (bits >>> i) & 1);
    for (let i = 8; i < 15; i++) setFunc(q, 8, s - 15 + i, (bits >>> i) & 1);
    setFunc(q, s - 8, 8, 1);
  }

  function placeData(q, codewords, mask) {
    const bits = [];
    for (const cw of codewords) pushBits(bits, cw, 8);
    let idx = 0;
    const s = q.size;
    let up = true;
    for (let col = s - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < s; i++) {
        const r = up ? s - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (q.func[r][c]) continue;
          let bit = idx < bits.length ? bits[idx++] : 0;
          // Mask 0: (r + c) % 2 === 0
          if (mask === 0 && ((r + c) % 2 === 0)) bit ^= 1;
          else if (mask === 1 && (r % 2 === 0)) bit ^= 1;
          else if (mask === 2 && (c % 3 === 0)) bit ^= 1;
          else if (mask === 3 && ((r + c) % 3 === 0)) bit ^= 1;
          q.m[r][c] = bit;
        }
      }
      up = !up;
    }
  }

  function penalty(q) {
    const s = q.size;
    let score = 0;
    for (let r = 0; r < s; r++) {
      let run = 1;
      for (let c = 1; c < s; c++) {
        if (q.m[r][c] === q.m[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < s; c++) {
      let run = 1;
      for (let r = 1; r < s; r++) {
        if (q.m[r][c] === q.m[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    return score;
  }

  function gerarMatriz(text) {
    let bytes = encodeBytes(String(text || ''));
    if (bytes.length > 106) bytes = bytes.slice(0, 106);
    const v = pickVersion(bytes.length);
    const spec = VERSIONS[v];
    const size = 17 + 4 * v;
    const cw = buildCodewords(bytes, spec);

    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 4; mask++) {
      const q = createMatrix(size);
      drawFinder(q, 0, 0);
      drawFinder(q, 0, size - 7);
      drawFinder(q, size - 7, 0);
      for (let i = 8; i < size - 8; i++) {
        setFunc(q, 6, i, i % 2 === 0 ? 1 : 0);
        setFunc(q, i, 6, i % 2 === 0 ? 1 : 0);
      }
      if (spec.align.length) {
        for (const r of spec.align) {
          for (const c of spec.align) {
            if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
            drawAlignment(q, r, c);
          }
        }
      }
      reserveFormat(q);
      placeData(q, cw, mask);
      drawFormat(q, mask);
      const sc = penalty(q);
      if (sc < bestScore) {
        bestScore = sc;
        best = q;
      }
    }
    return best;
  }

  function gerarSvg(url, cor) {
    const fg = /^#[0-9A-Fa-f]{6}$/.test(String(cor || '')) ? cor : '#1D2A44';
    const q = gerarMatriz(url);
    const pad = 2;
    const total = q.size + pad * 2;
    const rects = [];
    for (let r = 0; r < q.size; r++) {
      for (let c = 0; c < q.size; c++) {
        if (q.m[r][c] === 1) {
          rects.push(`M${c + pad},${r + pad}h1v1h-1z`);
        }
      }
    }
    return `<svg viewBox="0 0 ${total} ${total}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR Code de acesso"><rect width="${total}" height="${total}" fill="#FFFFFF"/><path d="${rects.join('')}" fill="${fg}"/></svg>`;
  }

  window.PromoverQR = { gerarSvg, gerarMatriz };
})();
