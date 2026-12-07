/* ==========================================================================
 * GÉNÉRATEUR DE QR CODE SVG 100 % HORS-LIGNE (ISO/IEC 18004 • ECC-M • v1–v10)
 * Aucun appel réseau externe — fonctionne sur TBI même sans Internet.
 * ========================================================================== */
(function () {
  const QR_M_SPECS = [
    null,
    [1,   26, 10, 1, 16, 0,  0, []],
    [2,   44, 16, 1, 28, 0,  0, [6, 18]],
    [3,   70, 26, 1, 44, 0,  0, [6, 22]],
    [4,  100, 18, 2, 32, 0,  0, [6, 26]],
    [5,  134, 24, 2, 43, 0,  0, [6, 30]],
    [6,  172, 16, 4, 27, 0,  0, [6, 34]],
    [7,  196, 18, 4, 31, 0,  0, [6, 22, 38]],
    [8,  242, 22, 2, 38, 2, 39, [6, 24, 42]],
    [9,  292, 22, 3, 36, 2, 37, [6, 26, 46]],
    [10, 346, 26, 4, 43, 1, 44, [6, 28, 50]]
  ];

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        nxt[j] ^= poly[j];
        nxt[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = nxt;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const rem = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = rem[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          rem[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return rem.slice(data.length);
  }

  function bchFormat(ecBits, mask) {
    const data = (ecBits << 3) | mask;
    let d = data << 10;
    for (let i = 4; i >= 0; i--) {
      if (d & (1 << (i + 10))) d ^= 0x537 << i;
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function bchVersion(ver) {
    let d = ver << 12;
    for (let i = 5; i >= 0; i--) {
      if (d & (1 << (i + 12))) d ^= 0x1f25 << i;
    }
    return (ver << 12) | d;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const enc = unescape(encodeURIComponent(str));
    const arr = [];
    for (let i = 0; i < enc.length; i++) arr.push(enc.charCodeAt(i));
    return arr;
  }

  function makeQrMatrix(text) {
    const raw = utf8Bytes(String(text || ''));
    let ver = 0;
    for (let v = 1; v <= 10; v++) {
      const sp = QR_M_SPECS[v];
      const dataCap = sp[3] * sp[4] + sp[5] * sp[6];
      const lenBits = v < 10 ? 8 : 16;
      if (Math.ceil((4 + lenBits + raw.length * 8) / 8) <= dataCap) {
        ver = v;
        break;
      }
    }
    if (!ver) return null;

    const sp = QR_M_SPECS[ver];
    const ecLen = sp[2], b1 = sp[3], d1 = sp[4], b2 = sp[5], d2 = sp[6], aligns = sp[7];
    const dataCap = b1 * d1 + b2 * d2;
    const lenBits = ver < 10 ? 8 : 16;

    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(4, 4);
    pushBits(raw.length, lenBits);
    for (let i = 0; i < raw.length; i++) pushBits(raw[i], 8);
    const term = Math.min(4, dataCap * 8 - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }
    let padIdx = 0;
    while (codewords.length < dataCap) {
      codewords.push(padIdx % 2 === 0 ? 0xEC : 0x11);
      padIdx++;
    }

    const dataBlocks = [], ecBlocks = [];
    let off = 0;
    for (let i = 0; i < b1; i++) {
      const blk = codewords.slice(off, off + d1); off += d1;
      dataBlocks.push(blk); ecBlocks.push(rsEncode(blk, ecLen));
    }
    for (let i = 0; i < b2; i++) {
      const blk = codewords.slice(off, off + d2); off += d2;
      dataBlocks.push(blk); ecBlocks.push(rsEncode(blk, ecLen));
    }

    const interleaved = [];
    const maxD = Math.max(d1, d2);
    for (let i = 0; i < maxD; i++) {
      for (const blk of dataBlocks) if (i < blk.length) interleaved.push(blk[i]);
    }
    for (let i = 0; i < ecLen; i++) {
      for (const blk of ecBlocks) interleaved.push(blk[i]);
    }

    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r >= 0 && r < size && c >= 0 && c < size) {
            const inO = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const dark = inO && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
            setFunc(r, c, dark);
          }
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    const lastA = aligns.length ? aligns[aligns.length - 1] : -1;
    for (const r of aligns) {
      for (const c of aligns) {
        if ((r === 6 && c === 6) || (r === 6 && c === lastA) || (r === lastA && c === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setFunc(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    setFunc(size - 8, 8, 1);

    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, 0);
      if (!isFunc[i][8]) setFunc(i, 8, 0);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, 0);
      if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, 0);
    }

    if (ver >= 7) {
      const vb = bchVersion(ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vb >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, bit);
        setFunc(c, r, bit);
      }
    }

    const allBits = [];
    for (const cw of interleaved) {
      for (let i = 7; i >= 0; i--) allBits.push((cw >> i) & 1);
    }

    let bitIdx = 0, up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = up ? (size - 1 - step) : step;
        for (let dc = 0; dc >= -1; dc--) {
          const c = col + dc;
          if (!isFunc[r][c]) {
            mat[r][c] = bitIdx < allBits.length ? allBits[bitIdx] : 0;
            bitIdx++;
          }
        }
      }
      up = !up;
    }

    const maskCond = (m, r, c) => {
      switch (m) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      }
    };

    const coords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const coords2 = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];

    const penalty = (g) => {
      let pen = 0, dark = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 0; c < size; c++) {
          dark += g[r][c];
          if (c > 0) {
            if (g[r][c] === g[r][c - 1]) { run++; if (run === 5) pen += 3; else if (run > 5) pen += 1; }
            else run = 1;
          }
        }
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (g[r][c] === g[r - 1][c]) { run++; if (run === 5) pen += 3; else if (run > 5) pen += 1; }
          else run = 1;
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const s = g[r][c] + g[r][c + 1] + g[r + 1][c] + g[r + 1][c + 1];
          if (s === 0 || s === 4) pen += 3;
        }
      }
      pen += Math.floor(Math.abs(Math.floor(dark * 100 / (size * size)) - 50) / 5) * 10;
      return pen;
    };

    let bestGrid = null, bestPen = 1e9;
    for (let m = 0; m < 8; m++) {
      const g = Array.from({ length: size }, (_, r) => {
        const row = new Uint8Array(size);
        for (let c = 0; c < size; c++) {
          row[c] = mat[r][c] ^ ((!isFunc[r][c] && maskCond(m, r, c)) ? 1 : 0);
        }
        return row;
      });
      const fb = bchFormat(0, m);
      for (let i = 0; i < 15; i++) {
        const bit = (fb >> (14 - i)) & 1;
        g[coords1[i][0]][coords1[i][1]] = bit;
        g[coords2[i][0]][coords2[i][1]] = bit;
      }
      const p = penalty(g);
      if (p < bestPen) { bestPen = p; bestGrid = g; }
    }
    return bestGrid;
  }

  window.generateQrSvg = function (text, sizePx = 248) {
    const grid = makeQrMatrix(text);
    if (!grid) return '';
    const n = grid.length;
    const quiet = 4;
    const total = n + quiet * 2;
    const parts = [];
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!grid[r][c]) { c++; continue; }
        let run = 1;
        while (c + run < n && grid[r][c + run]) run++;
        parts.push(`M${c + quiet},${r + quiet}h${run}v1h-${run}z`);
        c += run;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${total}" height="${total}" fill="#ffffff"/><path fill="#0f172a" d="${parts.join('')}"/></svg>`;
  };
})();
