// Zero-dependency Client-Side SWF Original-Asset Player for Unlight
// Plays 100% unmodified official Unlight-Images SWF files (CC BY-ND 4.0, © CPA / Techway)
// directly in the browser using native DecompressionStream('deflate') + Canvas — zero file modification!

const _swfCache = new Map();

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
  // SWF v7/v8 quirk: some JPEG payloads begin with an extraneous FFD9FFD8 marker pair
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
    for (let i = 0, p = 3; i < w * h; i++, p += 4) {
      d[p] = alpha[i];
    }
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
    // 8-bit color-mapped palette (RGB for tag 20, premultiplied RGBA for tag 36)
    const ctSize = data[7] + 1;
    const raw = await inflateZlib(data.subarray(8));
    const bpp = isAlphaTag ? 4 : 3;
    const pal = new Uint8Array(ctSize * 4);
    for (let i = 0; i < ctSize; i++) {
      if (isAlphaTag) {
        let r = raw[i * 4];
        let g = raw[i * 4 + 1];
        let b = raw[i * 4 + 2];
        const a = raw[i * 4 + 3];
        if (a > 0 && a < 255) {
          r = Math.min(255, Math.round((r * 255) / a));
          g = Math.min(255, Math.round((g * 255) / a));
          b = Math.min(255, Math.round((b * 255) / a));
        }
        pal[i * 4] = r;
        pal[i * 4 + 1] = g;
        pal[i * 4 + 2] = b;
        pal[i * 4 + 3] = a;
      } else {
        pal[i * 4] = raw[i * 3];
        pal[i * 4 + 1] = raw[i * 3 + 1];
        pal[i * 4 + 2] = raw[i * 3 + 2];
        pal[i * 4 + 3] = 255;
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
          out[o] = pal[po];
          out[o + 1] = pal[po + 1];
          out[o + 2] = pal[po + 2];
          out[o + 3] = pal[po + 3];
        }
      }
    }
  } else if (fmt === 5) {
    // 32-bit XRGB (tag 20) or premultiplied ARGB (tag 36)
    const raw = await inflateZlib(data.subarray(7));
    for (let i = 0; i < w * h; i++) {
      const a = isAlphaTag ? raw[i * 4] : 255;
      let r = raw[i * 4 + 1];
      let g = raw[i * 4 + 2];
      let b = raw[i * 4 + 3];
      if (isAlphaTag && a > 0 && a < 255) {
        r = Math.min(255, Math.round((r * 255) / a));
        g = Math.min(255, Math.round((g * 255) / a));
        b = Math.min(255, Math.round((b * 255) / a));
      }
      const o = i * 4;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = a;
    }
  } else {
    throw new Error(`Unsupported DefineBitsLossless fmt=${fmt}`);
  }

  ctx.putImageData(imgData, 0, 0);
  const url = await canvasToBlobUrl(cv);
  return { cid, url, width: w, height: h, hasAlpha: isAlphaTag };
}

/**
 * Fetch and parse all embedded bitmap layers from an unmodified official Unlight SWF file.
 */
export async function parseSwfBitmaps(url) {
  if (_swfCache.has(url)) return _swfCache.get(url);

  const task = (async () => {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
    const bytes = new Uint8Array(await resp.arrayBuffer());

    const sig = String.fromCharCode(bytes[0], bytes[1], bytes[2]);
    let body;
    if (sig === 'CWS') {
      body = await inflateZlib(bytes.subarray(8));
    } else if (sig === 'FWS') {
      body = bytes.subarray(8);
    } else {
      throw new Error(`Unsupported SWF signature "${sig}" in ${url}`);
    }

    const nbits = body[0] >> 3;
    const rectBytes = Math.ceil((5 + 4 * nbits) / 8);
    let pos = rectBytes + 4; // skip FrameSize RECT + FrameRate(2) + FrameCount(2)
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength);

    let jpegTables = null;
    const rawTags = [];

    while (pos + 2 <= body.length) {
      const tc = dv.getUint16(pos, true);
      pos += 2;
      const tid = tc >> 6;
      let tlen = tc & 0x3f;
      if (tlen === 0x3f) {
        tlen = dv.getUint32(pos, true);
        pos += 4;
      }
      const data = body.subarray(pos, pos + tlen);
      pos += tlen;

      if (tid === 8) {
        jpegTables = data;
      } else if (tid === 6 || tid === 21 || tid === 35 || tid === 20 || tid === 36) {
        rawTags.push({ tid, data });
      } else if (tid === 0) {
        break;
      }
    }

    const bitmaps = [];
    for (const { tid, data } of rawTags) {
      const tdv = new DataView(data.buffer, data.byteOffset, data.byteLength);
      if (tid === 6) {
        const cid = tdv.getUint16(0, true);
        let j = stripSwfJpegHeader(data.subarray(2));
        if (jpegTables && jpegTables.length >= 4) {
          let jt = stripSwfJpegHeader(jpegTables);
          if (jt.length >= 2 && jt[jt.length - 2] === 0xff && jt[jt.length - 1] === 0xd9) {
            jt = jt.subarray(0, jt.length - 2);
          }
          if (j.length >= 2 && j[0] === 0xff && j[1] === 0xd8) {
            j = j.subarray(2);
          }
          j = concatBytes(jt, j);
        }
        const res = await decodeJpegBlob(j, null);
        bitmaps.push({ cid, ...res });
      } else if (tid === 21) {
        const cid = tdv.getUint16(0, true);
        const j = stripSwfJpegHeader(data.subarray(2));
        const res = await decodeJpegBlob(j, null);
        bitmaps.push({ cid, ...res });
      } else if (tid === 35) {
        const cid = tdv.getUint16(0, true);
        const alphaOff = tdv.getUint32(2, true);
        const j = stripSwfJpegHeader(data.subarray(6, 6 + alphaOff));
        const a = data.subarray(6 + alphaOff);
        const res = await decodeJpegBlob(j, a);
        bitmaps.push({ cid, ...res });
      } else if (tid === 20 || tid === 36) {
        const res = await decodeLossless(data, tid === 36);
        bitmaps.push(res);
      }
    }
    return bitmaps;
  })();

  _swfCache.set(url, task);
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
  // Standard Unlight standchara layout: cid=1 (tall ~400-515px close-up attack art), cid=4 (flat ground shadow h<85), cid=7 (full-body field standee ~190-310px)
  const shadow = list.find((b) => b.height < 90) || null;
  const bodyLayers = list.filter((b) => b !== shadow).sort((a, b) => b.height - a.height);
  const up = bodyLayers[0] || list[0];
  const stand = bodyLayers[1] || bodyLayers[0] || list[0];
  return {
    upUrl: up.url,
    upW: up.width,
    upH: up.height,
    standUrl: stand.url,
    standW: stand.width,
    standH: stand.height,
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
  return {
    fgUrl: fg.url,
    fgW: fg.width,
    fgH: fg.height,
    bgUrl: bg ? bg.url : null,
  };
}

/** Decode action card symbol / dice icon / arena backdrop */
export async function loadSwfPrimary(url) {
  const list = await parseSwfBitmaps(url);
  if (!list.length) return null;
  const best = [...list].sort((a, b) => (b.width * b.height) - (a.width * a.height))[0];
  return best.url;
}

/** Decode all bitmap layers in size-descending order (for multi-state tiles, gacha cards, etc.) */
export async function loadSwfAll(url) {
  const list = await parseSwfBitmaps(url);
  return [...list].sort((a, b) => (b.width * b.height) - (a.width * a.height));
}
