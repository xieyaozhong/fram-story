// Partner character art for 小丑牌：霓虹賭局.
// Each partner is drawn once as a 400×500 half-body portrait (cel-shaded vector art built from
// SVG path strings), cached, and then reused everywhere: the full portrait for story cut-ins and
// the title card, and a face crop of the same art for round avatars. Locked partners show the
// silhouette of their real portrait.

const W = 400, H = 500;
const INK = '#1b2028';

export const CHAR_COLORS = {
  red: '#fe5f55', blue: '#009dff', yellow: '#f5c23b', checkered: '#9b5de5',
  abandoned: '#0d9488', nebula: '#1d4ed8', ghost: '#64748b',
};

// ---------- drawing helpers ----------
const P = (d) => new Path2D(d);
function ell(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; }
function paint(ctx, path, fill, lw = 5, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
}
function inside(ctx, clipPath, fn) { ctx.save(); ctx.clip(clipPath); fn(); ctx.restore(); }
function shade(ctx, clipPath, shapePath, color) { inside(ctx, clipPath, () => { ctx.fillStyle = color; ctx.fill(shapePath); }); }
function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function stroke(ctx, d, color = INK, lw = 4, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(typeof d === 'string' ? P(d) : d); ctx.restore();
}
function diamond(x, y, w, h = w * 1.25) { return P(`M${x} ${y - h} L${x + w} ${y} L${x} ${y + h} L${x - w} ${y} Z`); }
function sparkle(ctx, x, y, r, color = '#fde047') {
  const k = r * 0.26;
  ctx.fillStyle = color;
  ctx.fill(P(`M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`));
}
function zigzag(x0, x1, yTop, yBot, n) {
  let d = `M${x0} ${yTop}`;
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) d += ` L${x0 + step * (i + 0.5)} ${yBot} L${x0 + step * (i + 1)} ${yTop}`;
  return P(d + ' Z');
}

// Soft ruffled collar: a row of rounded petals hanging from a straight top edge.
function scallop(x0, x1, yTop, depth, n) {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${yTop}`;
  for (let i = 0; i < n; i++) d += ` q${step / 2} ${depth * 1.9} ${step} 0`;
  return P(d + ' Z');
}
// Clothes sit a little higher than the base torso so necks stay short.
function up(ctx, fn, dy = -14) { ctx.save(); ctx.translate(0, dy); fn(); ctx.restore(); }

// Shared anatomy -------------------------------------------------------------
const FACE = P('M132 192 C132 110 268 110 268 192 C268 244 240 288 200 288 C160 288 132 244 132 192 Z');
const FACE_ROUND = P('M124 196 C124 112 276 112 276 196 C276 252 246 294 200 294 C154 294 124 252 124 196 Z');
const NECK = P('M175 262 L175 322 Q200 338 225 322 L225 262 Z');
const TORSO = P('M66 520 C70 414 118 352 176 330 Q200 346 224 330 C282 352 330 414 334 520 Z');

function neck(ctx, o) {
  paint(ctx, NECK, o.skin, 5, o.line || INK);
  shade(ctx, NECK, ell(200, 286, 46, 22), o.skinShade);
}
function head(ctx, o) {
  const face = o.face || FACE;
  const line = o.line || INK;
  // ears
  if (o.ears !== false) {
    paint(ctx, ell(132, 208, 11, 17), o.skin, 5, line); paint(ctx, ell(268, 208, 11, 17), o.skin, 5, line);
    stroke(ctx, 'M129 202 q5 6 1 12', o.skinShade, 3); stroke(ctx, 'M271 202 q-5 6 -1 12', o.skinShade, 3);
  }
  paint(ctx, face, o.skin, 0);
  // form shadow on the right side + soft light on the left cheek
  inside(ctx, face, () => {
    ctx.fillStyle = lin(ctx, 150, 120, 290, 280, [[0, 'rgba(255,255,255,0)'], [0.62, 'rgba(255,255,255,0)'], [1, o.skinShade]]);
    ctx.fillRect(100, 100, 200, 220);
    ctx.fillStyle = rad(ctx, 168, 170, 4, 70, [[0, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(100, 100, 200, 220);
    if (o.blush !== false) {
      ctx.fillStyle = o.blush || 'rgba(255,110,110,0.30)';
      ctx.fill(ell(157, 236, 17, 9)); ctx.fill(ell(243, 236, 17, 9));
    }
  });
  paint(ctx, face, null, 5, line);
}

// A full eye: white, shaded iris, pupil, two highlights, heavy upper lid and an optional lash.
function eye(ctx, cx, cy, o = {}) {
  const w = o.w || 17, h = o.h || 13, dx = o.dx || 0;
  const white = ell(cx, cy, w, h);
  ctx.fillStyle = o.white || '#ffffff'; ctx.fill(white);
  inside(ctx, white, () => {
    const r = h * 0.9;
    ctx.fillStyle = lin(ctx, cx, cy - r, cx, cy + r, [[0, o.irisDark || '#2a1b14'], [1, o.iris || '#7a4a2a']]);
    ctx.fill(ell(cx + dx, cy + 1, r, r));
    ctx.fillStyle = INK; ctx.fill(ell(cx + dx, cy + 1, r * 0.45, r * 0.45));
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(cx - w, cy - h, w * 2, h * 0.7);
    ctx.fillStyle = '#fff'; ctx.fill(ell(cx + dx - 4, cy - 4, 3.6, 3.6));
    ctx.globalAlpha = 0.8; ctx.fill(ell(cx + dx + 4, cy + 5, 1.8, 1.8)); ctx.globalAlpha = 1;
  });
  stroke(ctx, `M${cx - w - 2} ${cy + 2} Q${cx} ${cy - h - 7} ${cx + w + 2} ${cy + 2}`, o.line || INK, 5);
  stroke(ctx, `M${cx - w + 3} ${cy + h - 1} Q${cx} ${cy + h + 3} ${cx + w - 3} ${cy + h - 1}`, o.line || INK, 2, 0.45);
  if (o.lash) {
    const s = o.lash;
    stroke(ctx, `M${cx + s * (w + 1)} ${cy - 1} l${s * 8} ${-6}`, o.line || INK, 3.5);
  }
}
function closedEye(ctx, cx, cy, w = 17, line = INK) {
  stroke(ctx, `M${cx - w} ${cy + 3} Q${cx} ${cy - 13} ${cx + w} ${cy + 3}`, line, 5);
  stroke(ctx, `M${cx - w + 1} ${cy + 1} l-6 6`, line, 3); stroke(ctx, `M${cx + w - 1} ${cy + 1} l6 6`, line, 3);
}
function nose(ctx, color, y = 226) { stroke(ctx, `M201 ${y - 12} q-6 10 2 14`, color, 3, 0.75); }

function backdrop(ctx, id) {
  const c = CHAR_COLORS[id] || '#64748b';
  ctx.fillStyle = rad(ctx, 200, 190, 20, 380, [[0, c], [0.55, '#253041'], [1, '#10151c']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 16;
  for (let i = -H; i < W + H; i += 46) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = rad(ctx, 200, 185, 30, 170, [[0, 'rgba(255,255,255,0.30)'], [1, 'rgba(255,255,255,0)']]);
  ctx.fillRect(0, 0, W, H);
}

// ---------- the seven partners ----------
const ART = {
  // 無名小丑 — the nameless jester: worried eyes, flat mouth, one bell missing from his cap.
  red(ctx) {
    // cap prongs behind the head
    paint(ctx, P('M150 156 C112 116 66 104 44 160 C76 148 112 170 142 196 Z'), '#e23b33');
    paint(ctx, P('M250 156 C288 116 334 104 356 160 C324 148 288 170 258 196 Z'), '#1877d6');
    shade(ctx, P('M150 156 C112 116 66 104 44 160 C76 148 112 170 142 196 Z'), P('M40 150 C80 138 118 160 150 196 L150 150 Z'), 'rgba(0,0,0,0.18)');
    shade(ctx, P('M250 156 C288 116 334 104 356 160 C324 148 288 170 258 196 Z'), P('M360 150 C320 138 282 160 250 196 L250 150 Z'), 'rgba(0,0,0,0.20)');
    for (const x of [44, 356]) { paint(ctx, ell(x, 162, 15, 15), rad(ctx, x - 5, 157, 2, 18, [[0, '#fff3b0'], [0.5, '#f5c23b'], [1, '#b7791f']])); stroke(ctx, `M${x - 8} 166 h16`, '#7c4a03', 3); }
    const SK = { skin: '#fff6e8', skinShade: 'rgba(196,160,120,0.42)', blush: 'rgba(255,120,120,0.22)' };
    // body: half red, half blue
    up(ctx, () => {
    paint(ctx, TORSO, '#e23b33', 0);
    inside(ctx, TORSO, () => {
      ctx.fillStyle = '#1877d6'; ctx.fillRect(200, 300, 220, 240);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      for (let i = 0; i < 4; i++) { ctx.fill(diamond(120 + i * 0, 400 + i * 46, 18)); ctx.fill(diamond(280, 400 + i * 46, 18)); }
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(0,0,0,0.28)'], [0.25, 'rgba(0,0,0,0)'], [0.75, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.32)']]);
      ctx.fillRect(60, 320, 290, 200);
    });
    paint(ctx, TORSO, null);
    stroke(ctx, 'M200 392 V500', INK, 4);
    for (const y of [444, 486]) paint(ctx, ell(200, y, 9, 9), rad(ctx, 197, y - 3, 1, 11, [[0, '#fff3b0'], [0.5, '#f5c23b'], [1, '#b7791f']]), 4);
    });
    neck(ctx, SK);
    // ruffled collar, two soft layers
    const ruffB = scallop(98, 302, 322, 34, 6), ruffF = scallop(122, 278, 312, 26, 5);
    paint(ctx, ruffB, '#cfe3f7');
    shade(ctx, ruffB, P('M200 300 H320 V420 H200 Z'), 'rgba(24,119,214,0.20)');
    paint(ctx, ruffF, '#ffffff');
    shade(ctx, ruffF, P('M200 300 H320 V400 H200 Z'), 'rgba(24,119,214,0.12)');
    for (let i = 1; i < 5; i++) stroke(ctx, `M${122 + i * 31.2} 314 v14`, '#9fb9d6', 2.5);
    head(ctx, SK);
    // cap dome + brim
    const dome = P('M130 176 C128 92 272 92 270 176 C240 150 160 150 130 176 Z');
    paint(ctx, dome, '#e23b33', 0);
    inside(ctx, dome, () => { ctx.fillStyle = '#1877d6'; ctx.fillRect(200, 80, 90, 110); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill(ell(168, 122, 22, 12, -0.5)); });
    paint(ctx, dome, null);
    const mid = P('M176 120 C178 78 192 42 212 20 C214 62 224 98 232 122 Z');
    paint(ctx, mid, '#e23b33');
    shade(ctx, mid, P('M206 20 L240 130 L214 130 Z'), 'rgba(0,0,0,0.2)');
    stroke(ctx, 'M212 20 q8 -8 4 -16', '#c9b88a', 2.5); stroke(ctx, 'M212 20 q-8 -4 -10 -12', '#c9b88a', 2.5); // the snapped bell thread
    const brim = P('M124 182 C142 128 258 128 276 182 C246 158 154 158 124 182 Z');
    paint(ctx, brim, lin(ctx, 0, 136, 0, 184, [[0, '#ffe07a'], [1, '#d99a12']]));
    for (const [x, y] of [[160, 156], [200, 148], [240, 156]]) paint(ctx, ell(x, y, 5, 5), '#e23b33', 2.5);
    // face
    stroke(ctx, 'M146 184 Q164 170 186 172', INK, 5); stroke(ctx, 'M254 184 Q236 170 214 172', INK, 5);
    eye(ctx, 166, 204, { iris: '#6b4a34' }); eye(ctx, 234, 204, { iris: '#6b4a34' });
    paint(ctx, diamond(160, 240, 8), '#e23b33', 2.5); paint(ctx, diamond(240, 240, 8), '#1877d6', 2.5);
    paint(ctx, ell(200, 228, 13, 13), rad(ctx, 195, 223, 2, 16, [[0, '#ffb3ad'], [0.45, '#ef4444'], [1, '#a31919']]), 4);
    stroke(ctx, 'M184 262 Q200 255 216 262', INK, 5);
  },

  // 阿青 — the dealer: navy bob, green visor, vest and bow tie, a fan of cards in hand.
  blue(ctx) {
    const hairBack = P('M116 206 C100 96 300 96 284 206 C290 256 280 296 262 312 L138 312 C120 296 110 256 116 206 Z');
    paint(ctx, hairBack, '#1f2c66');
    shade(ctx, hairBack, P('M130 120 C120 200 124 270 144 312 L118 312 L100 200 Z'), 'rgba(120,150,255,0.25)');
    const SK = { skin: '#ffe3c8', skinShade: 'rgba(205,130,90,0.38)' };
    // shirt + vest
    up(ctx, () => {
    paint(ctx, TORSO, '#f8fafc', 0);
    const vestL = P('M66 520 C70 414 118 352 172 332 L192 420 L186 520 Z');
    const vestR = P('M334 520 C330 414 282 352 228 332 L208 420 L214 520 Z');
    for (const v of [vestL, vestR]) paint(ctx, v, '#232838', 0);
    inside(ctx, TORSO, () => {
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(0,0,0,0.35)'], [0.3, 'rgba(0,0,0,0)'], [0.72, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]);
      ctx.fillRect(60, 320, 290, 200);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(P('M96 520 C100 440 124 380 160 350 L170 372 C140 400 120 450 118 520 Z'));
    });
    stroke(ctx, vestL, INK, 5); stroke(ctx, vestR, INK, 5); paint(ctx, TORSO, null);
    for (const y of [440, 478]) paint(ctx, ell(200, y, 5, 5), '#cbd5e1', 3);
    });
    neck(ctx, SK);
    up(ctx, () => {
    paint(ctx, P('M174 322 L200 356 L158 364 Z'), '#ffffff'); paint(ctx, P('M226 322 L200 356 L242 364 Z'), '#ffffff');
    // bow tie
    paint(ctx, P('M200 362 L166 344 L166 384 Z'), '#0ea5e9'); paint(ctx, P('M200 362 L234 344 L234 384 Z'), '#0284c7');
    paint(ctx, ell(200, 363, 9, 11), '#0369a1');
    });
    head(ctx, SK);
    paint(ctx, ell(131, 226, 4, 4), '#f5c23b', 2.5);
    // fringe
    const fringe = P('M128 196 C122 112 278 112 272 196 C264 168 252 162 246 180 C238 156 224 154 218 176 C210 152 190 152 184 178 C176 154 160 158 156 180 C148 160 136 168 128 196 Z');
    paint(ctx, fringe, '#27367d');
    shade(ctx, fringe, P('M150 122 C190 108 236 112 262 140 C230 128 190 128 150 122 Z'), 'rgba(150,175,255,0.45)');
    // visor: dark band + translucent teal brim
    paint(ctx, P('M124 158 C150 122 250 122 276 158 C250 144 150 144 124 158 Z'), '#0f172a');
    const brim = P('M100 170 C150 132 250 132 300 170 C250 180 150 180 100 170 Z');
    paint(ctx, brim, lin(ctx, 0, 136, 0, 180, [[0, '#5eead4'], [1, '#0f9e8e']]));
    shade(ctx, brim, P('M128 158 C170 144 222 144 256 152 C222 150 170 152 128 164 Z'), 'rgba(255,255,255,0.6)');
    stroke(ctx, 'M148 190 Q166 182 184 186', '#1f2c66', 4); stroke(ctx, 'M252 190 Q234 182 216 186', '#1f2c66', 4);
    eye(ctx, 166, 212, { iris: '#4f9dff', irisDark: '#123a8c', lash: -1 }); eye(ctx, 234, 212, { iris: '#4f9dff', irisDark: '#123a8c', lash: 1 });
    nose(ctx, '#c98a62', 238);
    const mouth = P('M180 254 Q200 276 220 254 Q200 262 180 254 Z');
    paint(ctx, mouth, '#8f2f3a', 4); shade(ctx, mouth, P('M182 254 H218 V260 H182 Z'), '#ffffff');
    // a fan of cards held up at the right
    [[-0.5, '#e53935', 'H'], [-0.15, INK, 'S'], [0.2, '#e53935', 'D']].forEach(([a, col], i) => {
      ctx.save(); ctx.translate(318, 500); ctx.rotate(a);
      const card = P('M-26 -130 h52 a6 6 0 0 1 6 6 v70 a6 6 0 0 1 -6 6 h-52 a6 6 0 0 1 -6 -6 v-70 a6 6 0 0 1 6 -6 Z');
      paint(ctx, card, '#fffdf5', 4);
      ctx.fillStyle = col;
      if (i === 1) { ctx.fill(P('M0 -108 C18 -94 16 -78 0 -84 C-16 -78 -18 -94 0 -108 Z')); ctx.fill(P('M0 -88 L6 -74 L-6 -74 Z')); }
      else if (i === 0) ctx.fill(P('M0 -76 C-20 -90 -18 -110 0 -100 C18 -110 20 -90 0 -76 Z'));
      else ctx.fill(diamond(0, -92, 10, 15));
      ctx.restore();
    });
  },

  // 金滿 — the pawnshop heir: bowler hat, gold glasses, a grin with one gold tooth, a coin in the air.
  yellow(ctx) {
    paint(ctx, P('M120 208 C112 180 124 160 140 150 L146 200 Z'), '#6b3f22'); paint(ctx, P('M280 208 C288 180 276 160 260 150 L254 200 Z'), '#6b3f22');
    const SK = { face: FACE_ROUND, skin: '#ffd9b0', skinShade: 'rgba(200,120,70,0.40)', blush: 'rgba(255,90,90,0.42)' };
    neck(ctx, SK);
    up(ctx, () => {
    paint(ctx, TORSO, '#e3a923', 0);
    inside(ctx, TORSO, () => {
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(120,60,0,0.4)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(120,60,0,0.45)']]);
      ctx.fillRect(60, 320, 290, 200);
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(P('M94 520 C98 440 126 380 160 352 L170 372 C140 402 122 450 120 520 Z'));
    });
    paint(ctx, P('M172 332 L200 430 L228 332 Q200 348 172 332 Z'), '#ffffff', 4);
    paint(ctx, P('M172 332 L150 372 L196 520 L150 520 L112 420 Z'), '#c98a12', 4); paint(ctx, P('M228 332 L250 372 L204 520 L250 520 L288 420 Z'), '#b87a0c', 4);
    paint(ctx, TORSO, null);
    paint(ctx, P('M190 356 L210 356 L216 380 L206 470 L200 482 L194 470 L184 380 Z'), '#d92d2d', 4);
    paint(ctx, P('M186 404 h28 v8 h-28 Z'), '#ffe07a', 3);
    paint(ctx, P('M254 418 l30 -8 l4 22 l-30 6 Z'), '#ffffff', 3.5);
    });
    shade(ctx, P('M172 318 L200 400 L228 318 Q200 334 172 318 Z'), ell(200, 316, 40, 16), 'rgba(120,60,0,0.22)');
    head(ctx, SK);
    // bowler hat
    const hat = P('M130 152 C126 44 274 44 270 152 Z');
    paint(ctx, hat, lin(ctx, 130, 60, 270, 150, [[0, '#6a4a34'], [1, '#2e1f16']]));
    shade(ctx, hat, ell(168, 92, 26, 14, -0.6), 'rgba(255,255,255,0.20)');
    paint(ctx, P('M131 150 C131 126 269 126 269 150 C240 140 160 140 131 150 Z'), lin(ctx, 0, 126, 0, 152, [[0, '#ffe07a'], [1, '#d99a12']]), 4);
    paint(ctx, P('M96 156 C120 136 280 136 304 156 C286 176 114 176 96 156 Z'), '#2e1f16');
    paint(ctx, ell(200, 140, 14, 14), rad(ctx, 195, 135, 2, 16, [[0, '#fff3b0'], [0.5, '#f5c23b'], [1, '#b7791f']]), 3.5);
    ctx.fillStyle = '#7c4a03'; ctx.font = '900 18px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 200, 141);
    // brows, beady eyes behind round glasses
    stroke(ctx, 'M146 186 Q166 172 188 182', '#6b3f22', 7); stroke(ctx, 'M254 186 Q234 172 212 182', '#6b3f22', 7);
    for (const x of [166, 234]) {
      paint(ctx, ell(x, 214, 27, 27), 'rgba(255,255,255,0.42)', 0);
      paint(ctx, ell(x, 216, 7, 9), INK, 0); ctx.fillStyle = '#fff'; ctx.fill(ell(x - 2, 212, 2.6, 2.6));
      shade(ctx, ell(x, 214, 27, 27), P(`M${x - 22} ${214 - 6} l30 -22 l8 6 l-30 22 Z`), 'rgba(255,255,255,0.55)');
      stroke(ctx, ell(x, 214, 27, 27), '#d99a12', 5); stroke(ctx, ell(x, 214, 30, 30), INK, 2.5);
    }
    stroke(ctx, 'M193 212 Q200 206 207 212', '#d99a12', 5);
    nose(ctx, '#c47a4a', 246);
    const grin = P('M160 258 Q200 304 240 258 Q200 268 160 258 Z');
    paint(ctx, grin, '#ffffff', 4.5);
    inside(ctx, grin, () => { ctx.fillStyle = '#f5c23b'; ctx.fillRect(208, 258, 13, 16); ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const x of [182, 195, 208, 221]) { ctx.beginPath(); ctx.moveTo(x, 256); ctx.lineTo(x, 290); ctx.stroke(); } });
    // flipped coin
    stroke(ctx, 'M340 372 Q372 320 344 268', '#ffe07a', 3, 0.6);
    paint(ctx, ell(340, 252, 24, 24), rad(ctx, 332, 244, 3, 28, [[0, '#fff3b0'], [0.5, '#f5c23b'], [1, '#b7791f']]), 4.5);
    ctx.fillStyle = '#7c4a03'; ctx.font = '900 28px "Fredoka", sans-serif'; ctx.fillText('$', 340, 254);
  },

  // 棋盤 — the harlequin: black-and-red cap, half mask, argyle body.
  checkered(ctx) {
    const pL = P('M148 150 C120 96 76 70 40 96 C74 100 96 140 136 190 Z'), pR = P('M252 150 C280 96 324 70 360 96 C326 100 304 140 264 190 Z');
    paint(ctx, pL, '#20242f'); paint(ctx, pR, '#d93a3a');
    shade(ctx, pR, P('M360 90 C330 96 300 140 262 196 L300 196 Z'), 'rgba(0,0,0,0.22)');
    shade(ctx, pL, P('M44 92 C80 84 120 110 150 150 L120 120 Z'), 'rgba(255,255,255,0.14)');
    for (const x of [38, 362]) paint(ctx, ell(x, 98, 14, 14), rad(ctx, x - 4, 94, 2, 16, [[0, '#ffffff'], [1, '#c7ccd6']]));
    const SK = { skin: '#fafafa', skinShade: 'rgba(120,125,150,0.42)', blush: false };
    up(ctx, () => {
    paint(ctx, TORSO, '#f3f4f6', 0);
    inside(ctx, TORSO, () => {
      for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
        const x = 40 + c * 40 + (r % 2 ? 20 : 0), y = 340 + r * 34;
        ctx.fillStyle = (r + c) % 2 ? '#20242f' : '#d93a3a'; ctx.fill(diamond(x, y, 20, 34));
      }
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(0,0,0,0.42)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]);
      ctx.fillRect(60, 320, 290, 200);
    });
    paint(ctx, TORSO, null);
    });
    neck(ctx, SK);
    paint(ctx, zigzag(98, 302, 322, 392, 6), '#20242f');
    const ruff = zigzag(120, 280, 312, 372, 5);
    paint(ctx, ruff, '#d93a3a');
    shade(ctx, ruff, P('M200 300 H300 V400 H200 Z'), 'rgba(0,0,0,0.2)');
    head(ctx, SK);
    const dome = P('M130 178 C126 90 274 90 270 178 C240 152 160 152 130 178 Z');
    paint(ctx, dome, '#20242f', 0);
    inside(ctx, dome, () => { ctx.fillStyle = '#d93a3a'; ctx.fillRect(200, 80, 90, 110); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(ell(166, 122, 22, 11, -0.5)); });
    paint(ctx, dome, null);
    const band = P('M124 184 C142 130 258 130 276 184 C246 160 154 160 124 184 Z');
    paint(ctx, band, '#f3f4f6');
    for (let i = 0; i < 5; i++) { const x = 150 + i * 25; paint(ctx, diamond(x, 156 + Math.abs(i - 2) * 5, 6, 8), i % 2 ? '#d93a3a' : '#20242f', 0); }
    // half mask over the left eye
    const mask = P('M132 196 C138 170 190 170 200 198 C200 222 176 240 152 236 C138 230 130 214 132 196 Z');
    paint(ctx, mask, '#20242f');
    shade(ctx, mask, P('M138 190 C150 176 178 176 192 190 C176 184 152 184 138 190 Z'), 'rgba(255,255,255,0.22)');
    eye(ctx, 166, 206, { iris: '#f5c23b', irisDark: '#9a6b05', line: '#fafafa', w: 16, h: 12 });
    stroke(ctx, 'M254 186 Q236 172 214 180', INK, 5);
    eye(ctx, 234, 206, { iris: '#f5c23b', irisDark: '#9a6b05' });
    paint(ctx, diamond(240, 242, 7, 11), '#d93a3a', 2.5);
    nose(ctx, '#a9adbb', 236);
    stroke(ctx, 'M178 256 Q204 274 226 248', '#b4232f', 6); stroke(ctx, 'M226 248 q6 -4 6 -10', '#b4232f', 4);
  },

  // 無面 — the actress without a face: lacquer-black updo, hairpins, teal dress, a folding fan.
  abandoned(ctx) {
    const hairBack = P('M120 214 C100 100 300 100 280 214 C288 266 272 306 256 324 L144 324 C128 306 112 266 120 214 Z');
    paint(ctx, ell(200, 78, 44, 40), '#14161d');
    shade(ctx, ell(200, 78, 44, 40), ell(184, 62, 18, 9, -0.5), 'rgba(140,160,255,0.35)');
    paint(ctx, hairBack, '#14161d');
    // hairpins through the bun
    stroke(ctx, 'M138 50 L262 106', INK, 9); stroke(ctx, 'M138 50 L262 106', '#f5c23b', 5);
    paint(ctx, ell(134, 48, 9, 9), rad(ctx, 131, 45, 1, 11, [[0, '#b6fff2'], [1, '#0d9488']]), 3.5);
    for (let i = 0; i < 4; i++) paint(ctx, ell(266 + i * 2, 114 + i * 13, 4.5 - i * 0.4, 4.5 - i * 0.4), i % 2 ? '#f5c23b' : '#2dd4bf', 2.5);
    const SK = { skin: '#f7f1e8', skinShade: 'rgba(150,130,110,0.40)', blush: 'rgba(240,130,130,0.20)' };
    up(ctx, () => {
    paint(ctx, TORSO, '#0f8f84', 0);
    inside(ctx, TORSO, () => {
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(0,40,40,0.45)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,40,40,0.5)']]);
      ctx.fillRect(60, 320, 290, 200);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(P('M94 520 C98 440 126 380 162 350 L172 370 C142 400 122 450 120 520 Z'));
      for (const [x, y, r] of [[120, 440, 8], [146, 474, 6], [270, 462, 8], [296, 430, 5], [246, 490, 6]]) sparkle(ctx, x, y, r, 'rgba(253,224,71,0.75)');
    });
    paint(ctx, TORSO, null);
    stroke(ctx, 'M214 340 C250 372 286 392 314 430', '#f5c23b', 5); stroke(ctx, 'M214 340 C250 372 286 392 314 430', INK, 1.5, 0.5);
    for (const [x, y] of [[238, 364], [276, 394]]) { paint(ctx, ell(x, y, 7, 7), '#f5c23b', 3); stroke(ctx, `M${x - 12} ${y + 8} l24 -16`, INK, 3); }
    });
    neck(ctx, SK);
    // mandarin collar
    paint(ctx, P('M168 290 C166 316 182 330 198 336 L198 306 C186 304 176 298 168 290 Z'), '#0b756c', 4);
    paint(ctx, P('M232 290 C234 316 218 330 202 336 L202 306 C214 304 224 298 232 290 Z'), '#0b756c', 4);
    stroke(ctx, 'M168 290 C176 298 186 304 198 306', '#f5c23b', 3); stroke(ctx, 'M232 290 C224 298 214 304 202 306', '#f5c23b', 3);
    head(ctx, SK);
    // centre-parted fringe and long side locks; the face itself stays blank
    const fringe = P('M128 204 C124 118 196 112 200 156 C204 112 276 118 272 204 C262 170 236 156 204 164 L200 172 L196 164 C164 156 138 170 128 204 Z');
    paint(ctx, fringe, '#14161d');
    shade(ctx, fringe, P('M142 150 C160 128 186 124 196 140 C176 134 158 140 142 150 Z'), 'rgba(140,160,255,0.4)');
    paint(ctx, P('M128 198 C118 240 124 286 138 320 C142 286 138 240 140 206 Z'), '#14161d', 4);
    paint(ctx, P('M272 198 C282 240 276 286 262 320 C258 286 262 240 260 206 Z'), '#14161d', 4);
    inside(ctx, FACE, () => { ctx.fillStyle = 'rgba(120,100,90,0.16)'; ctx.fill(P('M128 200 C140 172 170 162 200 172 C230 162 260 172 272 200 C250 184 224 180 200 186 C176 180 150 184 128 200 Z')); });
    for (const x of [131, 269]) { stroke(ctx, `M${x} 224 v10`, '#f5c23b', 3); paint(ctx, P(`M${x} 232 q8 12 0 20 q-8 -8 0 -20 Z`), '#2dd4bf', 3); }
    // folding fan
    ctx.save(); ctx.translate(86, 520);
    const fan = new Path2D(); fan.moveTo(0, 0); fan.arc(0, 0, 150, -Math.PI * 0.62, -Math.PI * 0.22); fan.closePath();
    paint(ctx, fan, '#fff8ea', 5);
    inside(ctx, fan, () => {
      ctx.fillStyle = 'rgba(13,148,136,0.85)'; const band = new Path2D(); band.arc(0, 0, 150, 0, Math.PI * 2); band.arc(0, 0, 118, 0, Math.PI * 2, true); ctx.fill(band, 'evenodd');
      ctx.strokeStyle = 'rgba(27,32,40,0.55)'; ctx.lineWidth = 2.5;
      for (let i = 1; i < 7; i++) { const a = -Math.PI * 0.62 + (Math.PI * 0.4 * i) / 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 150, Math.sin(a) * 150); ctx.stroke(); }
      ctx.strokeStyle = '#f5c23b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  },

  // 星見 — the astrologer: long lavender hair, starry hat, eyes closed in a smile, a tiny ringed planet.
  nebula(ctx) {
    const hairBack = P('M112 214 C96 110 304 110 288 214 C298 310 326 410 306 520 L94 520 C74 410 102 310 112 214 Z');
    paint(ctx, hairBack, '#b3a2f2');
    inside(ctx, hairBack, () => {
      ctx.fillStyle = lin(ctx, 90, 0, 310, 0, [[0, 'rgba(60,40,140,0.45)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(60,40,140,0.5)']]);
      ctx.fillRect(70, 100, 260, 420);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const d of ['M120 260 C112 340 108 420 112 500', 'M286 280 C296 360 300 430 294 500', 'M138 300 C132 370 130 440 134 510']) ctx.stroke(P(d));
    });
    const SK = { skin: '#ffe6d5', skinShade: 'rgba(215,130,120,0.36)', blush: 'rgba(255,120,150,0.40)' };
    neck(ctx, SK);
    paint(ctx, P('M170 322 Q200 362 230 322 L230 300 L170 300 Z'), SK.skin, 0);
    shade(ctx, P('M170 322 Q200 362 230 322 L230 300 L170 300 Z'), ell(200, 300, 44, 22), SK.skinShade);
    up(ctx, () => {
    const robe = P('M66 520 C70 420 116 362 170 338 Q200 372 230 338 C284 362 330 420 334 520 Z');
    paint(ctx, robe, '#1c1f5a', 0);
    inside(ctx, robe, () => {
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(0,0,0,0.45)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]);
      ctx.fillRect(60, 320, 290, 200);
      const pts = [[112, 448], [138, 412], [170, 438], [158, 486], [250, 430], [286, 454], [268, 492]];
      ctx.strokeStyle = 'rgba(253,224,71,0.6)'; ctx.lineWidth = 2;
      ctx.stroke(P(`M${pts[0]} L${pts[1]} L${pts[2]} L${pts[3]} M${pts[4]} L${pts[5]} L${pts[6]}`.replace(/,/g, ' ')));
      pts.forEach(([x, y], i) => sparkle(ctx, x, y, i % 3 ? 5 : 8, '#fde047'));
    });
    paint(ctx, robe, null);
    stroke(ctx, 'M170 338 Q200 372 230 338', '#f5c23b', 7); stroke(ctx, 'M170 338 Q200 372 230 338', INK, 1.5, 0.5);
    sparkle(ctx, 200, 372, 16, '#fde047'); stroke(ctx, P('M200 356 L204 368 L216 372 L204 376 L200 388 L196 376 L184 372 L196 368 Z'), INK, 2);
    });
    head(ctx, SK);
    const fringe = P('M126 204 C118 116 282 112 274 204 C266 176 248 160 228 164 C222 184 194 196 150 184 C140 188 132 194 126 204 Z');
    paint(ctx, fringe, '#c4b5fd');
    shade(ctx, fringe, P('M146 148 C176 126 226 126 254 146 C224 138 180 138 146 148 Z'), 'rgba(255,255,255,0.55)');
    paint(ctx, P('M128 198 C116 236 118 280 130 316 C138 284 136 240 140 208 Z'), '#c4b5fd', 4);
    paint(ctx, P('M272 198 C284 236 282 280 270 316 C262 284 264 240 260 208 Z'), '#a996ee', 4);
    // hat
    const cone = P('M120 142 C156 112 200 60 270 10 C262 64 272 112 284 142 C240 124 164 124 120 142 Z');
    paint(ctx, cone, lin(ctx, 130, 20, 280, 150, [[0, '#3b4fd6'], [1, '#1a1f6e']]));
    shade(ctx, cone, P('M270 10 C262 64 272 112 284 142 L250 132 C244 96 248 56 270 10 Z'), 'rgba(0,0,0,0.25)');
    inside(ctx, cone, () => { sparkle(ctx, 206, 96, 13); sparkle(ctx, 170, 124, 7, '#fff'); sparkle(ctx, 240, 62, 8, '#fff'); sparkle(ctx, 232, 118, 6); });
    paint(ctx, P('M124 140 C160 116 240 116 280 140 C240 132 164 132 124 140 Z'), '#f5c23b', 4);
    const brim = P('M72 150 C120 122 280 122 328 150 C296 176 104 176 72 150 Z');
    paint(ctx, brim, '#232a86');
    shade(ctx, brim, P('M96 148 C140 132 260 132 304 148 C260 140 140 140 96 148 Z'), 'rgba(255,255,255,0.22)');
    stroke(ctx, 'M270 10 q14 12 8 30', '#f5c23b', 2.5);
    paint(ctx, P('M284 40 a13 13 0 1 0 6 22 a10 10 0 1 1 -6 -22 Z'), '#fde047', 3);
    stroke(ctx, 'M148 196 Q166 188 184 192', '#8a78d6', 4); stroke(ctx, 'M252 196 Q234 188 216 192', '#8a78d6', 4);
    closedEye(ctx, 166, 214); closedEye(ctx, 234, 214);
    nose(ctx, '#d99486', 240);
    const smile = P('M184 256 Q200 274 216 256 Q200 262 184 256 Z');
    paint(ctx, smile, '#c2586a', 4);
    stroke(ctx, 'M131 226 v8', '#f5c23b', 3); sparkle(ctx, 131, 244, 9); stroke(ctx, P('M131 235 L133 242 L140 244 L133 246 L131 253 L129 246 L122 244 L129 242 Z'), INK, 1.5);
    // a little ringed planet in orbit
    stroke(ctx, ell(336, 318, 34, 10, -0.4), '#fde68a', 5, 0.9);
    paint(ctx, ell(336, 318, 20, 20), rad(ctx, 329, 311, 2, 24, [[0, '#ffe6b0'], [0.5, '#fb923c'], [1, '#9a3412']]), 4);
    inside(ctx, P('M300 318 h80 v40 h-80 Z'), () => stroke(ctx, ell(336, 318, 34, 10, -0.4), '#fde68a', 5));
  },

  // 前任 — last challenger to reach the top, now a ghost: faded cap, hollow eyes, a body of mist.
  ghost(ctx) {
    const L = '#3f5873';
    ctx.fillStyle = rad(ctx, 200, 230, 20, 260, [[0, 'rgba(125,211,252,0.50)'], [1, 'rgba(125,211,252,0)']]);
    ctx.fillRect(0, 0, W, H);
    // faint cards drifting around him
    [[70, 300, -0.4], [332, 250, 0.35], [318, 420, -0.2]].forEach(([x, y, a]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.5;
      paint(ctx, P('M-20 -28 h40 a5 5 0 0 1 5 5 v46 a5 5 0 0 1 -5 5 h-40 a5 5 0 0 1 -5 -5 v-46 a5 5 0 0 1 5 -5 Z'), '#e0f2fe', 3, L);
      ctx.fillStyle = L; ctx.fill(diamond(0, 0, 8, 12)); ctx.restore();
    });
    // drooping cap prongs
    const pL = P('M148 160 C108 132 70 150 58 214 C84 190 112 196 140 206 Z'), pR = P('M252 160 C292 132 330 150 342 214 C316 190 288 196 260 206 Z');
    paint(ctx, pL, '#8196ae', 5, L); paint(ctx, pR, '#6a819b', 5, L);
    for (const x of [58, 342]) paint(ctx, ell(x, 218, 13, 13), rad(ctx, x - 4, 214, 2, 15, [[0, '#f1f5f9'], [1, '#94a3b8']]), 4, L);
    // misty body
    const body = P('M104 520 C92 430 104 360 138 322 C154 304 176 298 200 298 C224 298 246 304 262 322 C296 360 308 430 296 520 C270 486 254 486 242 520 C230 486 212 486 200 520 C188 486 170 486 158 520 C146 486 130 486 112 520 Z');
    paint(ctx, body, lin(ctx, 0, 300, 0, 520, [[0, 'rgba(232,244,253,0.95)'], [0.6, 'rgba(203,226,245,0.75)'], [1, 'rgba(186,214,240,0.25)']]), 0);
    inside(ctx, body, () => {
      ctx.fillStyle = lin(ctx, 100, 0, 300, 0, [[0, 'rgba(60,90,130,0.35)'], [0.35, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(60,90,130,0.4)']]);
      ctx.fillRect(90, 300, 220, 220);
    });
    stroke(ctx, body, L, 5, 0.85);
    const SK = { skin: '#eaf4fc', skinShade: 'rgba(80,120,170,0.38)', blush: false, line: L, ears: false };
    neck(ctx, SK);
    const gRuff = scallop(116, 284, 314, 30, 6);
    paint(ctx, gRuff, 'rgba(226,238,248,0.95)', 4, L);
    shade(ctx, gRuff, P('M200 300 H300 V400 H200 Z'), 'rgba(60,90,130,0.2)');
    head(ctx, SK);
    const dome = P('M130 178 C126 92 274 92 270 178 C240 152 160 152 130 178 Z');
    paint(ctx, dome, '#8196ae', 0);
    inside(ctx, dome, () => { ctx.fillStyle = '#6a819b'; ctx.fillRect(200, 80, 90, 110); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill(ell(166, 124, 22, 11, -0.5)); });
    paint(ctx, dome, null, 5, L);
    const mid = P('M176 122 C170 86 178 56 204 40 C200 76 214 104 232 124 Z');
    paint(ctx, mid, '#8196ae', 5, L);
    paint(ctx, ell(206, 38, 12, 12), rad(ctx, 202, 34, 2, 14, [[0, '#f1f5f9'], [1, '#94a3b8']]), 4, L);
    paint(ctx, P('M124 184 C142 130 258 130 276 184 C246 160 154 160 124 184 Z'), '#aebdcc', 5, L);
    // hollow eyes with a cold glint
    stroke(ctx, 'M146 188 Q164 176 186 180', L, 5); stroke(ctx, 'M254 188 Q236 176 214 180', L, 5);
    for (const x of [166, 234]) {
      paint(ctx, ell(x, 214, 14, 20), rad(ctx, x, 214, 2, 22, [[0, '#0b1a2b'], [1, '#1e3550']]), 4, L);
      ctx.fillStyle = '#7dd3fc'; ctx.fill(ell(x + 3, 208, 3.4, 3.4)); ctx.globalAlpha = 0.7; ctx.fill(ell(x - 4, 222, 1.8, 1.8)); ctx.globalAlpha = 1;
    }
    paint(ctx, diamond(160, 250, 6, 9), 'rgba(129,150,174,0.7)', 2, L); paint(ctx, diamond(240, 250, 6, 9), 'rgba(129,150,174,0.7)', 2, L);
    paint(ctx, ell(200, 262, 8, 10), '#16283d', 3.5, L);
  },
};

// ---------- cache + public API ----------
const cache = new Map();
function master(id, kind) {
  const key = `${id}:${kind}`;
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const draw = ART[id] || ART.red;
  if (kind === 'figure') {
    draw(ctx); // figure only, transparent background
  } else if (kind === 'full') {
    backdrop(ctx, id);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 10;
    ctx.drawImage(master(id, 'figure'), 0, 0);
    ctx.restore();
  } else {
    // locked: the real portrait's silhouette on a dim backdrop
    const sil = document.createElement('canvas'); sil.width = W; sil.height = H;
    const sx = sil.getContext('2d');
    sx.drawImage(master(id, 'figure'), 0, 0);
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#0d1218'; sx.fillRect(0, 0, W, H);
    ctx.fillStyle = rad(ctx, 200, 190, 20, 380, [[0, '#3b4756'], [0.6, '#1e2630'], [1, '#10151c']]);
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(sil, 0, 0);
    ctx.fillStyle = '#566579'; ctx.font = '900 120px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', 200, 214);
  }
  cache.set(key, cv);
  return cv;
}

// The figure alone on a transparent 400×500 canvas (used by the icon generator).
export function characterFigure(id) { return master(id, 'figure'); }

// mode 'avatar' (default): square face crop for round badges. mode 'full': the whole half-body portrait.
export function paintCharacter(canvas, id, locked = false, mode = 'avatar') {
  const src = master(id, locked ? 'locked' : 'full');
  const ctx = canvas.getContext('2d');
  if (mode === 'full') {
    canvas.width = W; canvas.height = H;
    ctx.drawImage(src, 0, 0);
  } else {
    canvas.width = 256; canvas.height = 256;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 58, 38, 284, 284, 0, 0, 256, 256);
  }
}

// Drawing kit shared with the Boss portraits (src/bosses.js).
export const kit = {
  W, H, INK, P, ell, paint, inside, shade, lin, rad, stroke, diamond, sparkle, zigzag, scallop, up,
  neck, head, eye, closedEye, nose, FACE, FACE_ROUND, NECK, TORSO,
};

// Lets other modules add partners (see src/partners.js): portrait painter + theme colour.
export function registerCharacter(id, color, draw) { ART[id] = draw; CHAR_COLORS[id] = color; cache.clear(); }
