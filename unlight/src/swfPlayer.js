// Zero-dependency Client-Side SWF Original-Asset Player for Unlight (Bitmaps + Full Vector DefineShape 1-4!)
// Plays 100% unmodified official Unlight-Images SWF files (CC BY-ND 4.0, © CPA / Techway)
// directly in the browser using native DecompressionStream('deflate') + HTML5 Canvas — zero file modification!

const _swfCache = new Map();
const _vecCache = new Map();

async function inflateZlib(u8) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream is not supported in this browser.');
  }
  const ds = new DecompressionStream('deflate');
  const writer = ds.writable.getWriter();
  writer.write(u8);
  writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

function stripSwfJpegHeader(u8) {
  if (u8.length >= 4 && u8[0] === 0xff && u8[1] === 0xd9 && u8[2] === 0xff && u8[3] === 0xd8) {
    return u8.subarray(4);
  }
  return u8;
}

function concatBytes(a, b) {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function canvasToBlobUrl(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(URL.createObjectURL(blob));
      else resolve(canvas.toDataURL('image/png'));
    }, 'image/png');
  });
}

async function fetchUnpackedSwf(url) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
  const bytes = new Uint8Array(await resp.arrayBuffer());
  const sig = String.fromCharCode(bytes[0], bytes[1], bytes[2]);
  if (sig === 'CWS') return inflateZlib(bytes.subarray(8));
  if (sig === 'FWS') return bytes.subarray(8);
  throw new Error(`Unsupported SWF signature "${sig}" in ${url}`);
}

async function decodeJpegBlob(jpegBytes, alphaZlib = null) {
  const blob = new Blob([jpegBytes], { type: 'image/jpeg' });
  const bmp = await createImageBitmap(blob);
  const w = bmp.width;
  const h = bmp.height;

  if (!alphaZlib || alphaZlib.length === 0) {
    const url = URL.createObjectURL(blob);
    bmp.close?.();
    return { url, width: w, height: h, hasAlpha: false };
  }

  const alpha = await inflateZlib(alphaZlib);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.drawImage(bmp, 0, 0);
  bmp.close?.();

  if (alpha.length >= w * h) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0, p = 3; i < w * h; i++, p += 4) d[p] = alpha[i];
    ctx.putImageData(imgData, 0, 0);
  }
  const url = await canvasToBlobUrl(cv);
  return { url, width: w, height: h, hasAlpha: true };
}

async function decodeLossless(data, isAlphaTag) {
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const cid = dv.getUint16(0, true);
  const fmt = data[2];
  const w = dv.getUint16(3, true);
  const h = dv.getUint16(5, true);

  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const imgData = ctx.createImageData(w, h);
  const out = imgData.data;

  if (fmt === 3) {
    const ctSize = data[7] + 1;
    const raw = await inflateZlib(data.subarray(8));
    const bpp = isAlphaTag ? 4 : 3;
    const pal = new Uint8Array(ctSize * 4);
    for (let i = 0; i < ctSize; i++) {
      if (isAlphaTag) {
        let r = raw[i * 4], g = raw[i * 4 + 1], b = raw[i * 4 + 2];
        const a = raw[i * 4 + 3];
        if (a > 0 && a < 255) {
          r = Math.min(255, Math.round((r * 255) / a));
          g = Math.min(255, Math.round((g * 255) / a));
          b = Math.min(255, Math.round((b * 255) / a));
        }
        pal[i * 4] = r; pal[i * 4 + 1] = g; pal[i * 4 + 2] = b; pal[i * 4 + 3] = a;
      } else {
        pal[i * 4] = raw[i * 3]; pal[i * 4 + 1] = raw[i * 3 + 1]; pal[i * 4 + 2] = raw[i * 3 + 2]; pal[i * 4 + 3] = 255;
      }
    }
    const pxOff = ctSize * bpp;
    const stride = (w + 3) & ~3;
    for (let y = 0; y < h; y++) {
      const rowStart = pxOff + y * stride;
      for (let x = 0; x < w; x++) {
        const idx = raw[rowStart + x];
        const po = idx < ctSize ? idx * 4 : -1;
        const o = (y * w + x) * 4;
        if (po >= 0) {
          out[o] = pal[po]; out[o + 1] = pal[po + 1]; out[o + 2] = pal[po + 2]; out[o + 3] = pal[po + 3];
        }
      }
    }
  } else if (fmt === 5) {
    const raw = await inflateZlib(data.subarray(7));
    for (let i = 0; i < w * h; i++) {
      const a = isAlphaTag ? raw[i * 4] : 255;
      let r = raw[i * 4 + 1], g = raw[i * 4 + 2], b = raw[i * 4 + 3];
      if (isAlphaTag && a > 0 && a < 255) {
        r = Math.min(255, Math.round((r * 255) / a));
        g = Math.min(255, Math.round((g * 255) / a));
        b = Math.min(255, Math.round((b * 255) / a));
      }
      const o = i * 4;
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = a;
    }
  } else {
    throw new Error(`Unsupported DefineBitsLossless fmt=${fmt}`);
  }

  ctx.putImageData(imgData, 0, 0);
  const url = await canvasToBlobUrl(cv);
  return { cid, url, width: w, height: h, hasAlpha: isAlphaTag };
}

/** Fetch and parse all embedded bitmap layers from an unmodified official Unlight SWF file. */
export async function parseSwfBitmaps(url) {
  if (_swfCache.has(url)) return _swfCache.get(url);

  const task = (async () => {
    const body = await fetchUnpackedSwf(url);
    const nbits = body[0] >> 3;
    const rectBytes = Math.ceil((5 + 4 * nbits) / 8);
    let pos = rectBytes + 4;
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength);

    let jpegTables = null;
    const rawTags = [];

    while (pos + 2 <= body.length) {
      const tc = dv.getUint16(pos, true);
      pos += 2;
      const tid = tc >> 6;
      let tlen = tc & 0x3f;
      if (tlen === 0x3f) { tlen = dv.getUint32(pos, true); pos += 4; }
      const data = body.subarray(pos, pos + tlen);
      pos += tlen;

      if (tid === 8) jpegTables = data;
      else if (tid === 6 || tid === 21 || tid === 35 || tid === 20 || tid === 36) rawTags.push({ tid, data });
      else if (tid === 0) break;
    }

    const bitmaps = [];
    for (const { tid, data } of rawTags) {
      const tdv = new DataView(data.buffer, data.byteOffset, data.byteLength);
      if (tid === 6) {
        const cid = tdv.getUint16(0, true);
        let j = stripSwfJpegHeader(data.subarray(2));
        if (jpegTables && jpegTables.length >= 4) {
          let jt = stripSwfJpegHeader(jpegTables);
          if (jt.length >= 2 && jt[jt.length - 2] === 0xff && jt[jt.length - 1] === 0xd9) jt = jt.subarray(0, jt.length - 2);
          if (j.length >= 2 && j[0] === 0xff && j[1] === 0xd8) j = j.subarray(2);
          j = concatBytes(jt, j);
        }
        bitmaps.push({ cid, ...(await decodeJpegBlob(j, null)) });
      } else if (tid === 21) {
        const cid = tdv.getUint16(0, true);
        bitmaps.push({ cid, ...(await decodeJpegBlob(stripSwfJpegHeader(data.subarray(2)), null)) });
      } else if (tid === 35) {
        const cid = tdv.getUint16(0, true);
        const alphaOff = tdv.getUint32(2, true);
        bitmaps.push({ cid, ...(await decodeJpegBlob(stripSwfJpegHeader(data.subarray(6, 6 + alphaOff)), data.subarray(6 + alphaOff))) });
      } else if (tid === 20 || tid === 36) {
        bitmaps.push(await decodeLossless(data, tid === 36));
      }
    }
    return bitmaps;
  })();

  _swfCache.set(url, task);
  return task;
}

// ==================== PURE CLIENT-SIDE SWF VECTOR SHAPE RENDERER (DefineShape 1-4 + Sprites!) ====================
class SwfReader {
  constructor(u8) {
    this.u8 = u8;
    this.dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    this.pos = 0;
    this.bitBuf = 0;
    this.bitPos = 0;
  }
  align() { this.bitBuf = 0; this.bitPos = 0; }
  u8v() { this.align(); return this.u8[this.pos++]; }
  u16() { this.align(); const v = this.dv.getUint16(this.pos, true); this.pos += 2; return v; }
  s16() { this.align(); const v = this.dv.getInt16(this.pos, true); this.pos += 2; return v; }
  u32() { this.align(); const v = this.dv.getUint32(this.pos, true); this.pos += 4; return v; }
  ub(n) {
    let val = 0;
    while (n > 0) {
      if (this.bitPos === 0) { this.bitBuf = this.u8[this.pos++] || 0; this.bitPos = 8; }
      const take = Math.min(n, this.bitPos);
      val = (val << take) | ((this.bitBuf >> (this.bitPos - take)) & ((1 << take) - 1));
      this.bitPos -= take;
      n -= take;
    }
    return val;
  }
  sb(n) {
    if (n === 0) return 0;
    const v = this.ub(n);
    const sign = 1 << (n - 1);
    return (v & sign) ? v - (sign * 2) : v;
  }
  fb(n) { return this.sb(n) / 65536; }
  rect() {
    this.align();
    const nb = this.ub(5);
    const xmin = this.sb(nb), xmax = this.sb(nb), ymin = this.sb(nb), ymax = this.sb(nb);
    this.align();
    return { xmin, xmax, ymin, ymax };
  }
  matrix() {
    this.align();
    let sx = 1, sy = 1, r0 = 0, r1 = 0;
    if (this.ub(1)) { const nb = this.ub(5); sx = this.fb(nb); sy = this.fb(nb); }
    if (this.ub(1)) { const nb = this.ub(5); r0 = this.fb(nb); r1 = this.fb(nb); }
    const nbT = this.ub(5);
    const tx = this.sb(nbT), ty = this.sb(nbT);
    this.align();
    return [sx, r0, r1, sy, tx, ty];
  }
  color(withAlpha) {
    const r = this.u8v(), g = this.u8v(), b = this.u8v();
    const a = withAlpha ? this.u8v() / 255 : 1;
    return `rgba(${r},${g},${b},${a.toFixed(3)})`;
  }
}

function mulMat(a, b) {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

function applyMatPt(m, x, y) {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function parseOneFillStyle(rd, ver) {
  const type = rd.u8v();
  const hasA = ver >= 3;
  if (type === 0x00) return { kind: 'solid', color: rd.color(hasA) };
  if (type === 0x10 || type === 0x12 || type === 0x13) {
    const mat = rd.matrix();
    const flags = rd.u8v();
    const count = flags & 0x0f;
    const stops = [];
    for (let i = 0; i < count; i++) {
      stops.push({ ratio: rd.u8v() / 255, color: rd.color(hasA) });
    }
    const focal = type === 0x13 ? rd.s16() / 256 : 0;
    return { kind: type === 0x10 ? 'linear' : 'radial', mat, stops, focal };
  }
  if (type >= 0x40 && type <= 0x43) {
    const bmpId = rd.u16();
    const mat = rd.matrix();
    return { kind: 'bitmap', bmpId, mat };
  }
  return { kind: 'solid', color: 'rgba(180,150,110,1)' };
}

function parseFillStyles(rd, ver) {
  let count = rd.u8v();
  if (count === 0xff && ver >= 2) count = rd.u16();
  const arr = [];
  for (let i = 0; i < count; i++) arr.push(parseOneFillStyle(rd, ver));
  return arr;
}

function parseLineStyles(rd, ver) {
  let count = rd.u8v();
  if (count === 0xff && ver >= 2) count = rd.u16();
  const arr = [];
  for (let i = 0; i < count; i++) {
    const width = rd.u16();
    if (ver < 4) {
      arr.push({ width, color: rd.color(ver >= 3) });
    } else {
      const b0 = rd.u8v();
      rd.u8v();
      const join = (b0 >> 4) & 3;
      const hasFill = (b0 >> 3) & 1;
      if (join === 2) rd.u16(); // MiterLimitFactor
      if (hasFill) {
        const fs = parseOneFillStyle(rd, 4);
        const col = fs.kind === 'solid' ? fs.color : (fs.stops?.[0]?.color || 'rgba(20,14,24,1)');
        arr.push({ width, color: col });
      } else {
        arr.push({ width, color: rd.color(true) });
      }
    }
  }
  return arr;
}

function parseDefineShape(data, ver) {
  const rd = new SwfReader(data);
  const id = rd.u16();
  const bounds = rd.rect();
  if (ver === 4) { rd.rect(); rd.u8v(); }
  let fillStyles = parseFillStyles(rd, ver);
  let lineStyles = parseLineStyles(rd, ver);
  let fillBits = rd.ub(4);
  let lineBits = rd.ub(4);

  const layers = [];
  let edges = [];
  let x = 0, y = 0, f0 = 0, f1 = 0, ls = 0;

  while (rd.pos < data.length) {
    const typeFlag = rd.ub(1);
    if (typeFlag === 0) {
      const flags = rd.ub(5);
      if (flags === 0) break; // EndShapeRecord
      if (flags & 1) {
        const mb = rd.ub(5);
        x = rd.sb(mb);
        y = rd.sb(mb);
      }
      if (flags & 2) f0 = rd.ub(fillBits);
      if (flags & 4) f1 = rd.ub(fillBits);
      if (flags & 8) ls = rd.ub(lineBits);
      if ((flags & 16) && ver >= 2) {
        layers.push({ fillStyles, lineStyles, edges });
        edges = [];
        fillStyles = parseFillStyles(rd, ver);
        lineStyles = parseLineStyles(rd, ver);
        fillBits = rd.ub(4);
        lineBits = rd.ub(4);
      }
    } else {
      const straight = rd.ub(1);
      const nb = rd.ub(4) + 2;
      if (straight) {
        const general = rd.ub(1);
        let dx = 0, dy = 0;
        if (general) { dx = rd.sb(nb); dy = rd.sb(nb); }
        else if (rd.ub(1)) { dy = rd.sb(nb); }
        else { dx = rd.sb(nb); }
        const nx = x + dx, ny = y + dy;
        edges.push({ x0: x, y0: y, x1: nx, y1: ny, isCurve: false, f0, f1, ls });
        x = nx; y = ny;
      } else {
        const cx = x + rd.sb(nb), cy = y + rd.sb(nb);
        const nx = cx + rd.sb(nb), ny = cy + rd.sb(nb);
        edges.push({ x0: x, y0: y, cx, cy, x1: nx, y1: ny, isCurve: true, f0, f1, ls });
        x = nx; y = ny;
      }
    }
  }
  layers.push({ fillStyles, lineStyles, edges });
  return { id, bounds, layers };
}

function makeCanvasFill(ctx, fs) {
  if (!fs) return 'rgba(180,150,110,1)';
  if (fs.kind === 'solid') return fs.color;
  if (fs.kind === 'linear' && fs.stops?.length) {
    const [x0, y0] = applyMatPt(fs.mat, -16384, 0);
    const [x1, y1] = applyMatPt(fs.mat, 16384, 0);
    const gr = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const s of fs.stops) gr.addColorStop(Math.max(0, Math.min(1, s.ratio)), s.color);
    return gr;
  }
  if (fs.kind === 'radial' && fs.stops?.length) {
    const [cx, cy] = applyMatPt(fs.mat, 0, 0);
    const [fx, fy] = applyMatPt(fs.mat, (fs.focal || 0) * 16384, 0);
    const [rx, ry] = applyMatPt(fs.mat, 16384, 0);
    const rad = Math.max(1, Math.hypot(rx - cx, ry - cy));
    const gr = ctx.createRadialGradient(fx, fy, 0, cx, cy, rad);
    for (const s of fs.stops) gr.addColorStop(Math.max(0, Math.min(1, s.ratio)), s.color);
    return gr;
  }
  return 'rgba(200,175,130,1)';
}

function renderShapeLayers(ctx, shape) {
  for (const layer of shape.layers) {
    // 1. Group directed contour segments by FillStyle index (fill1 forward, fill0 reversed per SWF spec!)
    const byFill = new Map();
    const pushSeg = (idx, seg) => {
      if (!byFill.has(idx)) byFill.set(idx, []);
      byFill.get(idx).push(seg);
    };
    for (const e of layer.edges) {
      if (e.f1 > 0) pushSeg(e.f1, { x0: e.x0, y0: e.y0, cx: e.cx, cy: e.cy, x1: e.x1, y1: e.y1, isCurve: e.isCurve });
      if (e.f0 > 0) pushSeg(e.f0, { x0: e.x1, y0: e.y1, cx: e.cx, cy: e.cy, x1: e.x0, y1: e.y0, isCurve: e.isCurve });
    }

    for (const [fIdx, segs] of byFill.entries()) {
      const fs = layer.fillStyles[fIdx - 1];
      if (!fs || fs.kind === 'bitmap') continue;
      // Chain segments by matching endpoints into clean closed loops
      const startMap = new Map();
      const keyOf = (px, py) => `${px},${py}`;
      segs.forEach((s, i) => {
        s._used = false;
        const k = keyOf(s.x0, s.y0);
        if (!startMap.has(k)) startMap.set(k, []);
        startMap.get(k).push(i);
      });

      ctx.beginPath();
      for (let i = 0; i < segs.length; i++) {
        if (segs[i]._used) continue;
        let cur = segs[i];
        cur._used = true;
        ctx.moveTo(cur.x0, cur.y0);
        const loopStartX = cur.x0, loopStartY = cur.y0;
        let safety = segs.length + 2;
        while (safety-- > 0) {
          if (cur.isCurve) ctx.quadraticCurveTo(cur.cx, cur.cy, cur.x1, cur.y1);
          else ctx.lineTo(cur.x1, cur.y1);
          if (cur.x1 === loopStartX && cur.y1 === loopStartY) break;
          const bucket = startMap.get(keyOf(cur.x1, cur.y1));
          let nextSeg = null;
          if (bucket) {
            for (const cand of bucket) {
              if (!segs[cand]._used) { nextSeg = segs[cand]; break; }
            }
          }
          if (!nextSeg) break;
          nextSeg._used = true;
          cur = nextSeg;
        }
        ctx.closePath();
      }
      ctx.fillStyle = makeCanvasFill(ctx, fs);
      ctx.fill('evenodd');
    }

    // 2. Render vector outlines (strokes)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const e of layer.edges) {
      if (e.ls <= 0) continue;
      const line = layer.lineStyles[e.ls - 1];
      if (!line) continue;
      ctx.beginPath();
      ctx.moveTo(e.x0, e.y0);
      if (e.isCurve) ctx.quadraticCurveTo(e.cx, e.cy, e.x1, e.y1);
      else ctx.lineTo(e.x1, e.y1);
      ctx.strokeStyle = line.color;
      ctx.lineWidth = Math.max(14, line.width || 20);
      ctx.stroke();
    }
  }
}

function parsePlaceObject2(data, isV3) {
  const rd = new SwfReader(data);
  const f1 = rd.u8v();
  const f2 = isV3 ? rd.u8v() : 0;
  const depth = rd.u16();
  if (isV3 && ((f2 & 16) || (f2 & 8))) {
    // skip optional class name string
    while (rd.pos < data.length && rd.u8v() !== 0) {}
  }
  const hasChar = !!(f1 & 2);
  const hasMat = !!(f1 & 4);
  const charId = hasChar ? rd.u16() : null;
  const mat = hasMat ? rd.matrix() : [1, 0, 0, 1, 0, 0];
  return { depth, charId, mat };
}

function parseSpritePlacements(data) {
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const id = dv.getUint16(0, true);
  let pos = 4; // id(2) + frameCount(2)
  const places = new Map();
  while (pos + 2 <= data.length) {
    const tc = dv.getUint16(pos, true); pos += 2;
    const tid = tc >> 6;
    let tlen = tc & 0x3f;
    if (tlen === 0x3f) { tlen = dv.getUint32(pos, true); pos += 4; }
    const td = data.subarray(pos, pos + tlen); pos += tlen;
    if (tid === 26 || tid === 70) {
      const p = parsePlaceObject2(td, tid === 70);
      if (p.charId) places.set(p.depth, p);
    } else if (tid === 1 || tid === 0) break; // stop after frame 1
  }
  return { id, places: [...places.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v) };
}

/**
 * Render an official unmodified Unlight Weapon SWF (either embedded bitmap OR pure Flash DefineShape 1-4 vector artwork!)
 * cleanly centered onto a crisp transparent Canvas Blob URL.
 */
export async function loadSwfWeaponArt(url, outSize = 220) {
  if (_vecCache.has(url)) return _vecCache.get(url);

  const task = (async () => {
    // 1. Check if SWF has an embedded raster bitmap first (4 of our 25 official weapons do!)
    const bmps = await parseSwfBitmaps(url);
    if (bmps.length) {
      const best = [...bmps].sort((a, b) => (b.width * b.height) - (a.width * a.height))[0];
      return best.url;
    }

    // 2. Pure Flash Vector SWF -> Parse DefineShape 1-4, DefineSprite & PlaceObject2/3!
    const body = await fetchUnpackedSwf(url);
    const nbits = body[0] >> 3;
    const rectBytes = Math.ceil((5 + 4 * nbits) / 8);
    let pos = rectBytes + 4;
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength);

    const shapes = new Map();
    const sprites = new Map();
    const rootPlaces = new Map();
    let hitShowFrame = false;

    while (pos + 2 <= body.length) {
      const tc = dv.getUint16(pos, true); pos += 2;
      const tid = tc >> 6;
      let tlen = tc & 0x3f;
      if (tlen === 0x3f) { tlen = dv.getUint32(pos, true); pos += 4; }
      const td = body.subarray(pos, pos + tlen); pos += tlen;

      if (tid === 2) shapes.set(new DataView(td.buffer, td.byteOffset, 2).getUint16(0, true), parseDefineShape(td, 1));
      else if (tid === 22) shapes.set(new DataView(td.buffer, td.byteOffset, 2).getUint16(0, true), parseDefineShape(td, 2));
      else if (tid === 32) shapes.set(new DataView(td.buffer, td.byteOffset, 2).getUint16(0, true), parseDefineShape(td, 3));
      else if (tid === 83) shapes.set(new DataView(td.buffer, td.byteOffset, 2).getUint16(0, true), parseDefineShape(td, 4));
      else if (tid === 39) { const sp = parseSpritePlacements(td); sprites.set(sp.id, sp.places); }
      else if (!hitShowFrame && (tid === 26 || tid === 70)) {
        const p = parsePlaceObject2(td, tid === 70);
        if (p.charId) rootPlaces.set(p.depth, p);
      } else if (tid === 1) {
        hitShowFrame = true;
      } else if (tid === 0) break;
    }

    // Flatten display tree into draw commands: { shape, mat }
    const drawList = [];
    const walk = (places, parentMat, depthLimit = 6) => {
      if (depthLimit <= 0) return;
      for (const p of places) {
        const m = mulMat(parentMat, p.mat);
        if (shapes.has(p.charId)) drawList.push({ shape: shapes.get(p.charId), mat: m });
        else if (sprites.has(p.charId)) walk(sprites.get(p.charId), m, depthLimit - 1);
      }
    };
    const rootList = [...rootPlaces.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    walk(rootList, [1, 0, 0, 1, 0, 0]);
    if (!drawList.length) {
      for (const sh of shapes.values()) drawList.push({ shape: sh, mat: [1, 0, 0, 1, 0, 0] });
    }
    if (!drawList.length) return null;

    // Compute exact transformed world bounds in twips across all placed shapes
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const { shape, mat } of drawList) {
      const b = shape.bounds;
      for (const [cx, cy] of [[b.xmin, b.ymin], [b.xmax, b.ymin], [b.xmax, b.ymax], [b.xmin, b.ymax]]) {
        const [wx, wy] = applyMatPt(mat, cx, cy);
        if (wx < minX) minX = wx;
        if (wy < minY) minY = wy;
        if (wx > maxX) maxX = wx;
        if (wy > maxY) maxY = wy;
      }
    }

    const bw = Math.max(40, maxX - minX);
    const bh = Math.max(40, maxY - minY);
    const pad = outSize * 0.11;
    const scale = Math.min((outSize - pad * 2) / bw, (outSize - pad * 2) / bh);
    const ox = outSize * 0.5 - ((minX + maxX) * 0.5) * scale;
    const oy = outSize * 0.5 - ((minY + maxY) * 0.5) * scale;

    const cv = document.createElement('canvas');
    cv.width = outSize;
    cv.height = outSize;
    const ctx = cv.getContext('2d');

    for (const { shape, mat } of drawList) {
      ctx.save();
      ctx.setTransform(
        mat[0] * scale, mat[1] * scale,
        mat[2] * scale, mat[3] * scale,
        mat[4] * scale + ox, mat[5] * scale + oy,
      );
      renderShapeLayers(ctx, shape);
      ctx.restore();
    }
    return canvasToBlobUrl(cv);
  })();

  _vecCache.set(url, task);
  return task;
}

/** Decode main character card portrait from ccXX_05.swf (168x240) */
export async function loadSwfCard(url) {
  const list = await parseSwfBitmaps(url);
  if (!list.length) return null;
  const best = [...list].sort((a, b) => (b.width * b.height) - (a.width * a.height))[0];
  return best.url;
}

/** Decode 3-layer official battle standee from standcharaXX.swf: { upUrl, shadowUrl, standUrl } */
export async function loadSwfStandee(url) {
  const list = await parseSwfBitmaps(url);
  if (!list.length) return null;
  const shadow = list.find((b) => b.height < 90) || null;
  const bodyLayers = list.filter((b) => b !== shadow).sort((a, b) => b.height - a.height);
  const up = bodyLayers[0] || list[0];
  const stand = bodyLayers[1] || bodyLayers[0] || list[0];
  return {
    upUrl: up.url, upW: up.width, upH: up.height,
    standUrl: stand.url, standW: stand.width, standH: stand.height,
    shadowUrl: shadow ? shadow.url : null,
  };
}

/** Decode official Skill Cut-In illustration from cutincharaXX_skl0K.swf: { fgUrl, bgUrl } */
export async function loadSwfCutin(url) {
  const list = await parseSwfBitmaps(url);
  if (!list.length) return null;
  const alphaLayers = list.filter((b) => b.hasAlpha).sort((a, b) => (b.width * b.height) - (a.width * a.height));
  const opaqueLayers = list.filter((b) => !b.hasAlpha).sort((a, b) => (b.width * b.height) - (a.width * a.height));
  const fg = alphaLayers[0] || opaqueLayers[0];
  const bg = opaqueLayers[0] || null;
  return { fgUrl: fg.url, fgW: fg.width, fgH: fg.height, bgUrl: bg ? bg.url : null };
}

/** Decode action card symbol / dice icon / arena backdrop */
export async function loadSwfPrimary(url) {
  const list = await parseSwfBitmaps(url);
  if (!list.length) return null;
  const best = [...list].sort((a, b) => (b.width * b.height) - (a.width * a.height))[0];
  return best.url;
}

/** Decode all bitmap layers in size-descending order */
export async function loadSwfAll(url) {
  const list = await parseSwfBitmaps(url);
  return [...list].sort((a, b) => (b.width * b.height) - (a.width * a.height));
}

/**
 * Decode ALL 10 official Darkroom graphics from unmodified gacha_base_ch.swf:
 * { bgMain, bgTrim, ticketStock, butler, bronze: [norm, hov], silver: [norm, hov], gold: [norm, hov] }
 */
export async function loadSwfDarkroomAssets(url) {
  const list = await parseSwfBitmaps(url);
  const bgMain = list.find((b) => b.width >= 700 && b.height >= 300)?.url || null;
  const bgTrim = list.find((b) => b.width >= 700 && b.height < 250)?.url || null;
  const ticketStock = list.find((b) => b.width >= 100 && b.width <= 150 && b.height < 80)?.url || null;
  const butler = list.find((b) => b.height >= 400 && b.width < 220)?.url || null;
  const slots = list.filter((b) => b.width >= 75 && b.width <= 100 && b.height >= 105 && b.height <= 135).map((b) => b.url);
  return {
    bgMain,
    bgTrim,
    ticketStock,
    butler,
    bronze: [slots[0] || null, slots[1] || slots[0] || null],
    silver: [slots[2] || null, slots[3] || slots[2] || null],
    gold:   [slots[4] || null, slots[5] || slots[4] || null],
  };
}
