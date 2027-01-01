// Boss portraits for 小丑牌：霓虹賭局.
// Same 400×500 cel-shaded half-body format as the partner art in characters.js. The human Bosses
// are assembled from shared parts (outfit, hair, hat, face) plus one hand-drawn signature prop
// each; the plant, the pillar, the bull, the five relics and the House are drawn from scratch.

import { kit } from './characters.js';
import { paintPortrait } from './portraits.js';
import { BOSS_MAP } from './data.js';
import { paintBossIcon } from './art.js';

const { W, H, INK, P, ell, paint, inside, shade, lin, rad, stroke, diamond, sparkle, scallop, up,
  neck, head, eye, closedEye, nose, FACE, FACE_ROUND, TORSO } = kit;

// Extra head shapes so the cast does not share one skull.
const FACE_SQUARE = P('M130 190 C130 108 270 108 270 190 C270 234 262 262 242 280 C228 292 172 292 158 280 C138 262 130 234 130 190 Z');
const FACE_LONG = P('M136 190 C136 110 264 110 264 190 C264 246 242 298 200 298 C158 298 136 246 136 190 Z');
const FACE_SHARP = P('M134 190 C134 110 266 110 266 190 C266 238 238 272 200 292 C162 272 134 238 134 190 Z');
const SHAPES = { square: FACE_SQUARE, long: FACE_LONG, sharp: FACE_SHARP, round: FACE_ROUND };

// ---------- small shared shapes ----------
const SKIN = {
  fair:  { skin: '#f6d9bd', skinShade: 'rgba(190,120,84,0.42)' },
  tan:   { skin: '#e3b287', skinShade: 'rgba(150,88,52,0.45)' },
  brown: { skin: '#b97c50', skinShade: 'rgba(96,52,26,0.48)' },
  deep:  { skin: '#8a5a3c', skinShade: 'rgba(52,28,14,0.50)' },
  pale:  { skin: '#f3e8de', skinShade: 'rgba(150,130,140,0.40)', blush: 'rgba(220,130,150,0.18)' },
  cold:  { skin: '#dcebf3', skinShade: 'rgba(96,140,176,0.45)', blush: 'rgba(120,170,220,0.25)' },
  moss:  { skin: '#d3deb0', skinShade: 'rgba(92,120,52,0.45)', blush: false },
};
const metal = (ctx, x0, y0, x1, y1) => lin(ctx, x0, y0, x1, y1, [[0, '#f1f5f9'], [0.5, '#a8b3c2'], [1, '#5b6676']]);
const gold = (ctx, x0, y0, x1, y1) => lin(ctx, x0, y0, x1, y1, [[0, '#fff3b0'], [0.5, '#f5c23b'], [1, '#a16207']]);
function rr(x, y, w, h, r) { return P(`M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`); }
function at(ctx, x, y, rot, fn, sc = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); fn(); ctx.restore(); }
// Card-suit pips drawn as paths (fonts render them differently per platform).
function pip(ctx, s, x, y, r, color, lw = 0) {
  at(ctx, x, y, 0, () => {
    let p;
    if (s === 'D') p = P('M0 -1.25 L0.85 0 L0 1.25 L-0.85 0 Z');
    else if (s === 'H') p = P('M0 1.15 C-1.5 0.1 -1.15 -1.15 -0.5 -1.15 C-0.15 -1.15 0 -0.8 0 -0.6 C0 -0.8 0.15 -1.15 0.5 -1.15 C1.15 -1.15 1.5 0.1 0 1.15 Z');
    else if (s === 'S') p = P('M0 -1.25 C1.6 0 1.2 1.0 0.5 1.0 C0.25 1.0 0.1 0.85 0.05 0.7 L0.3 1.3 H-0.3 L-0.05 0.7 C-0.1 0.85 -0.25 1.0 -0.5 1.0 C-1.2 1.0 -1.6 0 0 -1.25 Z');
    else { p = new Path2D(); p.arc(0, -0.6, 0.55, 0, 7); p.arc(-0.6, 0.25, 0.55, 0, 7); p.arc(0.6, 0.25, 0.55, 0, 7); p.addPath(P('M-0.12 0.2 L-0.3 1.3 H0.3 L0.12 0.2 Z')); }
    ctx.fillStyle = color; ctx.fill(p);
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(p); }
  }, r);
}
function noSign(ctx, x, y, r) { stroke(ctx, ell(x, y, r, r), '#ef4444', 5); stroke(ctx, `M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7}`, '#ef4444', 5); }
// A gripping fist seen from the front: forearm, four curled fingers, back of the hand, thumb across.
function fist(ctx, x, y, o, sc = 1, rot = 0) {
  at(ctx, x, y, rot, () => {
    if (o.arm !== false) {
      const arm = P('M-22 14 C-25 70 -30 150 -36 260 H36 C30 150 25 70 22 14 Z');
      paint(ctx, arm, o.sleeve || o.skin);
      shade(ctx, arm, P('M4 10 H44 V260 H14 Z'), o.sleeve ? 'rgba(0,0,0,0.24)' : o.skinShade);
      if (o.sleeve) { stroke(ctx, 'M-23 34 Q0 44 23 34', INK, 3.5, 0.75); stroke(ctx, 'M-14 70 q6 30 2 70', INK, 2.5, 0.28); }
    }
    for (let i = 0; i < 4; i++) {
      const fx = -21 + i * 13.6, top = i === 0 || i === 3 ? -36 : -40;
      paint(ctx, rr(fx - 7, top, 14, 26, 6.5), o.skin, 3.5);
    }
    const back = P('M-30 -20 C-30 -27 30 -27 31 -20 C36 -4 34 20 14 27 C-6 33 -29 26 -31 6 Z');
    paint(ctx, back, o.skin);
    shade(ctx, back, P('M6 -30 H44 V40 H16 Z'), o.skinShade);
    const th = P('M-33 -8 C-46 -8 -49 10 -39 18 C-30 25 -16 20 -13 9 C-12 1 -22 -8 -33 -8 Z');
    paint(ctx, th, o.skin, 4); stroke(ctx, 'M-41 4 q5 -5 11 -2', INK, 2, 0.4);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(ell(-10, -11, 12, 4.5, -0.15));
  }, sc);
}

// ---------- outfits (all sit on the shared TORSO) ----------
function outfit(ctx, o) {
  up(ctx, () => {
    paint(ctx, TORSO, o.c, 0);
    inside(ctx, TORSO, () => {
      if (o.kind === 'vest') {
        ctx.fillStyle = o.shirt || '#f1f5f9'; ctx.fillRect(40, 300, 320, 240);
        ctx.fillStyle = o.c; ctx.fill(P('M176 328 L128 372 L138 530 L262 530 L272 372 L224 328 L200 428 Z'));
      } else if (o.kind === 'tank') {
        ctx.fillStyle = o.skin; ctx.fillRect(40, 300, 320, 240);
        ctx.fillStyle = o.c; ctx.fill(P('M150 346 Q200 436 250 346 L276 530 L124 530 Z'));
      } else if (o.kind === 'robe' && o.a) {
        ctx.strokeStyle = o.a; ctx.lineWidth = 16; ctx.lineCap = 'butt';
        ctx.stroke(P('M170 330 L236 530')); ctx.stroke(P('M230 330 L196 408'));
      }
      if (o.pattern) o.pattern(ctx);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(ell(204, 344, 84, 28));           // shadow thrown by the head
      ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill(ell(112, 396, 46, 13, -0.8)); // light on the near shoulder
      ctx.fillStyle = lin(ctx, 60, 0, 340, 0, [[0, 'rgba(0,0,0,0.30)'], [0.26, 'rgba(0,0,0,0)'], [0.74, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.34)']]);
      ctx.fillRect(60, 320, 290, 220);
    });
    paint(ctx, TORSO, null);
    // where the arms hang, and the cloth pulling at the shoulders
    for (const sd of [-1, 1]) {
      stroke(ctx, `M${200 + sd * 100} 438 q${-sd * 9} 34 ${-sd * 3} 82`, INK, 3.5, 0.38);
      stroke(ctx, `M${200 + sd * 116} 398 q${-sd * 4} 18 ${-sd * 16} 30`, INK, 3, 0.26);
      stroke(ctx, `M${200 + sd * 78} 372 q${sd * 16} 2 ${sd * 30} 14`, INK, 2.5, 0.2);
    }
    const d = o.d || 'rgba(0,0,0,0.28)';
    if (o.kind === 'suit') {
      paint(ctx, P('M176 330 L200 424 L224 330 Q200 346 176 330 Z'), o.shirt || '#f8fafc', 4);
      paint(ctx, P('M176 330 L146 356 L182 448 L200 424 Z'), d, 4); paint(ctx, P('M224 330 L254 356 L218 448 L200 424 Z'), d, 4);
      if (o.a) { paint(ctx, P('M191 350 H209 L214 420 L200 438 L186 420 Z'), o.a, 4); paint(ctx, P('M189 344 H211 L207 362 H193 Z'), o.a, 4); }
      stroke(ctx, 'M200 448 V520', INK, 4); paint(ctx, ell(200, 476, 6, 6), o.btn || '#1b2028', 3);
      stroke(ctx, 'M158 372 l12 6', INK, 3, 0.7); stroke(ctx, 'M242 372 l-12 6', INK, 3, 0.7);            // lapel notches
      stroke(ctx, 'M236 432 h30', INK, 3, 0.55); paint(ctx, P('M240 432 l5 -13 l7 8 l7 -9 l4 14 Z'), o.sq || '#f8fafc', 3); // pocket square
      stroke(ctx, 'M184 356 q8 6 4 16', 'rgba(255,255,255,0.35)', 2.5);
    } else if (o.kind === 'uniform') {
      paint(ctx, P('M168 326 L200 360 L232 326 L240 352 L200 384 L160 352 Z'), d, 4);
      stroke(ctx, 'M200 384 V520', INK, 4);
      for (const y of [410, 450, 490]) for (const x of [180, 220]) paint(ctx, ell(x, y, 7, 7), gold(ctx, x - 6, y - 6, x + 6, y + 6), 3);
      for (const s of [-1, 1]) at(ctx, 200 + s * 96, 376, s * 0.5, () => { paint(ctx, rr(-30, -11, 60, 22, 6), o.a || '#f5c23b', 4); stroke(ctx, 'M-18 0 H18', INK, 2.5, 0.5); });
    } else if (o.kind === 'apron') {
      stroke(ctx, 'M150 404 L178 334', o.a, 12); stroke(ctx, 'M250 404 L222 334', o.a, 12);
      stroke(ctx, 'M150 404 L178 334', INK, 2.5, 0.5); stroke(ctx, 'M250 404 L222 334', INK, 2.5, 0.5);
      paint(ctx, P('M146 400 H254 L266 530 H134 Z'), o.a);
      shade(ctx, P('M146 400 H254 L266 530 H134 Z'), P('M214 396 H270 V530 H226 Z'), 'rgba(0,0,0,0.18)');
      paint(ctx, rr(172, 448, 56, 44, 6), null, 3); stroke(ctx, 'M172 462 H228', INK, 2.5, 0.6);
    } else if (o.kind === 'overalls') {
      stroke(ctx, 'M154 420 L160 346', o.a, 20); stroke(ctx, 'M246 420 L240 346', o.a, 20);
      stroke(ctx, 'M144 420 L150 348', INK, 3); stroke(ctx, 'M164 420 L170 344', INK, 3); stroke(ctx, 'M236 420 L230 344', INK, 3); stroke(ctx, 'M256 420 L250 348', INK, 3);
      paint(ctx, P('M140 414 H260 V530 H140 Z'), o.a);
      shade(ctx, P('M140 414 H260 V530 H140 Z'), P('M216 410 H264 V530 H228 Z'), 'rgba(0,0,0,0.18)');
      for (const x of [154, 246]) paint(ctx, ell(x, 428, 8, 8), gold(ctx, x - 6, 422, x + 6, 434), 3);
      paint(ctx, rr(176, 446, 48, 36, 5), null, 3);
    } else if (o.kind === 'vest') {
      stroke(ctx, 'M176 330 L128 374 L138 520', INK, 4); stroke(ctx, 'M224 330 L272 374 L262 520', INK, 4);
      stroke(ctx, 'M176 330 L200 428 L224 330', INK, 4); stroke(ctx, 'M200 428 V520', INK, 4);
      for (const y of [450, 486]) paint(ctx, ell(200, y, 6, 6), gold(ctx, 194, y - 6, 206, y + 6), 3);
      if (o.a) { paint(ctx, P('M200 346 L170 330 V364 Z'), o.a, 4); paint(ctx, P('M200 346 L230 330 V364 Z'), o.a, 4); paint(ctx, ell(200, 346, 8, 8), o.a, 4); }
    } else if (o.kind === 'tank') {
      stroke(ctx, 'M150 346 Q200 436 250 346', INK, 4);
    } else if (o.kind === 'turtle') {
      const col = P('M166 296 Q200 312 234 296 L240 344 Q200 364 160 344 Z');
      paint(ctx, col, o.c); shade(ctx, col, P('M206 290 H244 V364 H214 Z'), 'rgba(0,0,0,0.22)');
      for (const x of [178, 192, 208, 222]) stroke(ctx, `M${x} 306 v40`, INK, 2, 0.35);
    } else if (o.kind === 'robe') {
      stroke(ctx, 'M170 330 L236 520', INK, 4); stroke(ctx, 'M230 330 L196 408', INK, 4);
    } else if (o.kind === 'coat') {
      paint(ctx, P('M170 322 L122 352 L156 440 L200 400 Z'), d, 4); paint(ctx, P('M230 322 L278 352 L244 440 L200 400 Z'), d, 4);
      stroke(ctx, 'M200 400 V520', INK, 4);
      for (const y of [436, 476]) paint(ctx, ell(214, y, 7, 7), o.a || '#1b2028', 3);
    }
  });
}

// ---------- hair ----------
function hairBack(ctx, h) {
  if (!h) return;
  if (h.style === 'long') {
    const b = P('M118 196 C100 96 300 96 282 196 C298 290 304 360 290 420 L110 420 C96 360 102 290 118 196 Z');
    paint(ctx, b, h.c);
    inside(ctx, b, () => { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(226, 90, 90, 340); ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3; for (const x of [122, 136, 268, 284]) ctx.stroke(P(`M${x} 250 q${x < 200 ? -8 : 8} 80 ${x < 200 ? -4 : 4} 170`)); });
  }
  else if (h.style === 'bob') paint(ctx, P('M116 192 C102 92 298 92 284 192 C294 252 286 292 268 304 L132 304 C114 292 106 252 116 192 Z'), h.c);
  else if (h.style === 'bun') { paint(ctx, ell(200, 92, 38, 34), h.c); stroke(ctx, 'M178 84 q22 -14 44 0', h.d || INK, 3, 0.5); paint(ctx, P('M122 196 C110 100 290 100 278 196 L270 230 L130 230 Z'), h.c); }
  else if (h.style === 'tail') { paint(ctx, P('M122 196 C110 100 290 100 278 196 L270 230 L130 230 Z'), h.c); paint(ctx, P('M262 150 C310 150 330 220 312 300 C306 330 290 344 282 350 C296 290 288 230 258 196 Z'), h.c); }
  else if (h.style === 'wild') paint(ctx, P('M124 220 L96 196 L120 176 L92 140 L128 134 L118 92 L156 108 L168 66 L200 98 L232 66 L244 108 L282 92 L272 134 L308 140 L280 176 L304 196 L276 220 Z'), h.c);
}
function hairFront(ctx, h) {
  if (!h) return;
  const hi = h.hi || 'rgba(255,255,255,0.20)';
  let cap = null;
  if (h.style === 'short' || h.style === 'tail' || h.style === 'bun') cap = P('M128 190 C118 92 282 92 272 190 C262 152 236 136 200 136 C164 136 138 152 128 190 Z');
  else if (h.style === 'slick') cap = P('M128 188 C120 94 280 94 272 188 C262 150 240 134 186 138 C160 140 138 158 128 188 Z');
  else if (h.style === 'fringe' || h.style === 'bob' || h.style === 'long') cap = P('M126 194 C116 90 284 90 274 194 L264 168 L248 188 L230 164 L212 186 L192 164 L174 188 L156 166 L138 190 Z');
  else if (h.style === 'spiky' || h.style === 'wild') cap = P('M126 190 L116 142 L142 152 L136 102 L166 132 L176 84 L200 126 L224 84 L234 132 L264 102 L258 152 L284 142 L274 190 C258 154 232 142 200 142 C168 142 142 154 126 190 Z');
  else if (h.style === 'curly') {
    cap = new Path2D();
    for (const [x, y, r] of [[136, 168, 22], [150, 134, 26], [182, 114, 28], [218, 114, 28], [250, 134, 26], [264, 168, 22], [200, 132, 30]]) cap.addPath(ell(x, y, r, r));
  } else if (h.style === 'sides') cap = P('M128 204 C118 150 126 124 144 116 C136 150 138 180 128 204 Z M272 204 C282 150 274 124 256 116 C264 150 262 180 272 204 Z');
  else if (h.style === 'bald') { ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill(ell(176, 142, 22, 10, -0.5)); return; }
  if (!cap) return;
  paint(ctx, cap, h.c);
  inside(ctx, cap, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(214, 60, 100, 160);
    ctx.strokeStyle = hi; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(P('M146 150 Q176 112 226 112')); // sheen
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2.5;
    for (const dd of ['M150 176 Q160 130 196 112', 'M178 150 Q190 124 214 110', 'M250 176 Q244 132 214 112', 'M232 152 Q226 130 208 114']) ctx.stroke(P(dd));
  });
  if (h.style === 'slick') { stroke(ctx, 'M150 150 Q190 122 250 140', h.d || INK, 2.5, 0.45); stroke(ctx, 'M160 138 Q200 116 240 126', h.d || INK, 2.5, 0.45); }
}

// ---------- hats ----------
function hat(ctx, t) {
  if (!t) return;
  const d = 'rgba(0,0,0,0.22)';
  if (t.kind === 'peaked') {
    const crown = P('M122 152 C112 96 150 78 200 78 C250 78 288 96 278 152 L274 166 L126 166 Z');
    paint(ctx, crown, t.c); shade(ctx, crown, P('M214 70 H300 V170 H224 Z'), d);
    paint(ctx, P('M126 148 H274 V168 H126 Z'), t.a || '#1b2028');
    paint(ctx, P('M116 166 C150 156 250 156 284 166 C276 192 124 192 116 166 Z'), '#1b2028');
    stroke(ctx, 'M134 176 Q200 166 266 176', 'rgba(255,255,255,0.35)', 3);
    paint(ctx, P('M200 96 L214 110 L208 130 H192 L186 110 Z'), gold(ctx, 186, 96, 214, 130), 3.5);
  } else if (t.kind === 'fedora' || t.kind === 'wide') {
    const wide = t.kind === 'wide';
    const brim = wide ? P('M60 170 C110 140 290 140 340 170 C300 196 100 196 60 170 Z') : P('M84 168 C124 144 276 144 316 168 C282 190 118 190 84 168 Z');
    const crown = P('M138 160 C130 96 166 80 200 96 C234 80 270 96 262 160 Z');
    paint(ctx, brim, t.c); shade(ctx, brim, P('M200 130 H350 V200 H214 Z'), d);
    paint(ctx, crown, t.c); shade(ctx, crown, P('M210 76 H280 V164 H220 Z'), d);
    stroke(ctx, 'M200 96 V118', INK, 3, 0.5);
    paint(ctx, P('M138 142 Q200 132 262 142 L262 160 Q200 150 138 160 Z'), t.a || '#1b2028', 4);
  } else if (t.kind === 'straw') {
    const brim = P('M52 174 C104 136 296 136 348 174 C300 204 100 204 52 174 Z');
    paint(ctx, brim, t.c);
    inside(ctx, brim, () => { ctx.strokeStyle = 'rgba(120,80,20,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(200, 170, 30 + i * 16, 8 + i * 3.4, 0, 0, 7); ctx.stroke(); } });
    const crown = P('M136 164 C132 104 166 88 200 88 C234 88 268 104 264 164 Z');
    paint(ctx, crown, t.c); shade(ctx, crown, P('M212 84 H280 V168 H222 Z'), 'rgba(120,80,20,0.3)');
    paint(ctx, P('M136 144 Q200 134 264 144 L264 164 Q200 154 136 164 Z'), t.a || '#2d6a4f', 4);
  } else if (t.kind === 'hardhat') {
    const dome = P('M124 170 C118 86 282 86 276 170 Z');
    paint(ctx, dome, t.c); shade(ctx, dome, P('M214 80 H290 V174 H224 Z'), d);
    inside(ctx, dome, () => { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(ell(160, 118, 16, 26, 0.5)); stroke(ctx, 'M184 80 V172 M216 80 V172', INK, 3.5); });
    paint(ctx, dome, null);
    paint(ctx, P('M104 168 H296 Q304 180 292 186 H108 Q96 180 104 168 Z'), t.c);
  } else if (t.kind === 'beret') {
    const b = P('M116 158 C96 104 236 64 290 122 C306 150 276 170 232 160 C192 152 152 160 116 158 Z');
    paint(ctx, b, t.c); shade(ctx, b, P('M220 70 H310 V176 H236 Z'), d);
    inside(ctx, b, () => { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(ell(176, 112, 34, 12, -0.3)); });
    stroke(ctx, 'M214 86 q4 -14 12 -16', INK, 5);
    paint(ctx, P('M122 150 Q200 138 270 152 L268 168 Q200 154 124 166 Z'), t.a || '#1b2028', 4);
  } else if (t.kind === 'flatcap') {
    const b = P('M118 160 C112 104 180 84 230 92 C272 98 292 126 290 152 C250 142 170 146 118 160 Z');
    paint(ctx, b, t.c); shade(ctx, b, P('M222 84 H300 V164 H236 Z'), d);
    paint(ctx, P('M112 160 C150 144 232 142 280 152 C262 176 150 186 106 176 Z'), t.a || t.c);
    stroke(ctx, 'M150 122 Q200 100 262 118', INK, 2.5, 0.4);
  } else if (t.kind === 'bowler') {
    const dome = P('M132 160 C122 78 278 78 268 160 Z');
    paint(ctx, dome, t.c); shade(ctx, dome, P('M214 76 H284 V164 H224 Z'), d);
    inside(ctx, dome, () => { ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill(ell(166, 110, 14, 24, 0.5)); });
    paint(ctx, P('M132 144 H268 V160 H132 Z'), t.a || '#1b2028', 4);
    paint(ctx, P('M96 160 H304 Q312 176 296 180 H104 Q88 176 96 160 Z'), t.c);
  } else if (t.kind === 'turban') {
    const b = P('M118 176 C100 96 160 64 200 64 C240 64 300 96 282 176 C250 150 150 150 118 176 Z');
    paint(ctx, b, t.c); shade(ctx, b, P('M216 60 H300 V180 H228 Z'), d);
    for (const dd of ['M124 150 C160 110 230 96 276 110', 'M130 122 C170 92 240 84 270 96', 'M276 150 C240 122 180 116 140 136']) stroke(ctx, dd, INK, 3, 0.5);
    paint(ctx, ell(200, 132, 13, 16), t.a || '#22d3ee', 4); ctx.fillStyle = '#fff'; ctx.fill(ell(196, 126, 4, 5));
    stroke(ctx, 'M200 116 C196 96 204 82 200 60', gold(ctx, 190, 60, 210, 116), 6);
  } else if (t.kind === 'headband') {
    paint(ctx, P('M126 160 Q200 138 274 160 L274 180 Q200 158 126 180 Z'), t.c, 4);
    paint(ctx, P('M272 164 L312 150 L304 172 L322 186 L276 180 Z'), t.c, 4);
  } else if (t.kind === 'goggles') { // pushed up on the forehead
    paint(ctx, P('M126 150 Q200 132 274 150 L274 166 Q200 148 126 166 Z'), '#3f3326', 4);
    for (const x of [168, 232]) { paint(ctx, ell(x, 152, 25, 20), '#4a3b2a', 5); paint(ctx, ell(x, 152, 17, 13), lin(ctx, x - 16, 140, x + 16, 166, [[0, '#d7f3ff'], [1, t.c || '#f59e0b']]), 3.5); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(ell(x - 6, 147, 5, 3, -0.5)); }
  } else if (t.kind === 'mirror') { // dentist's head mirror
    paint(ctx, P('M126 154 Q200 136 274 154 L274 168 Q200 150 126 168 Z'), '#334155', 4);
    paint(ctx, ell(222, 138, 26, 26), metal(ctx, 200, 114, 246, 164), 5); paint(ctx, ell(222, 138, 8, 8), '#1b2028', 3);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(ell(212, 128, 7, 4, -0.6));
  } else if (t.kind === 'furhood') {
    // drawn after the head: a thick fur ring around the face
    const ring = new Path2D();
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; ring.addPath(ell(200 + Math.cos(a) * 92, 204 + Math.sin(a) * 104, 26, 26)); }
    ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(ring); ctx.fillStyle = t.a || '#f8fafc'; ctx.fill(ring); ctx.restore();
    inside(ctx, ring, () => { ctx.fillStyle = 'rgba(96,140,176,0.28)'; ctx.fillRect(214, 60, 140, 300); });
  }
}
// Hood shell behind the head (the rim/shadow is added by the caller).
function hoodBack(ctx, c) {
  const h = P('M96 356 C66 190 104 62 200 58 C296 62 334 190 304 356 Z');
  paint(ctx, h, c); shade(ctx, h, P('M210 50 H340 V360 H224 Z'), 'rgba(0,0,0,0.25)');
  shade(ctx, h, ell(200, 210, 84, 110), 'rgba(0,0,0,0.55)');
}

// ---------- faces ----------
function brows(ctx, k, c = INK) {
  if (k === 'angry') { stroke(ctx, 'M144 176 L186 190', c, 6.5); stroke(ctx, 'M256 176 L214 190', c, 6.5); }
  else if (k === 'flat') { stroke(ctx, 'M146 182 H186', c, 6); stroke(ctx, 'M214 182 H254', c, 6); }
  else if (k === 'sly') { stroke(ctx, 'M146 186 Q166 174 186 182', c, 5.5); stroke(ctx, 'M214 184 Q236 166 256 174', c, 5.5); }
  else if (k === 'sad') { stroke(ctx, 'M144 190 Q160 176 186 176', c, 5.5); stroke(ctx, 'M256 190 Q240 176 214 176', c, 5.5); }
  else if (k === 'thick') { paint(ctx, P('M142 172 L188 184 L186 194 L142 184 Z'), c, 3, c); paint(ctx, P('M258 172 L212 184 L214 194 L258 184 Z'), c, 3, c); }
  else if (k === 'arch') { stroke(ctx, 'M146 182 Q166 166 186 178', c, 5); stroke(ctx, 'M214 178 Q234 166 254 182', c, 5); }
}
function eyes(ctx, k, iris = '#6b4a34') {
  if (k === 'closed') { closedEye(ctx, 166, 206); closedEye(ctx, 234, 206); }
  else if (k === 'happy') { stroke(ctx, 'M150 208 Q166 192 182 208', INK, 5); stroke(ctx, 'M218 208 Q234 192 250 208', INK, 5); }
  else if (k === 'narrow') { eye(ctx, 166, 206, { h: 8, iris }); eye(ctx, 234, 206, { h: 8, iris }); }
  else if (k === 'slit') {
    for (const x of [166, 234]) {
      const w = ell(x, 206, 17, 11); paint(ctx, w, '#fde047', 0);
      inside(ctx, w, () => { ctx.fillStyle = INK; ctx.fill(ell(x, 206, 3.2, 12)); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x - 18, 194, 36, 7); });
      stroke(ctx, `M${x - 19} 208 Q${x} 188 ${x + 19} 208`, INK, 5); stroke(ctx, `M${x - 15} 215 Q${x} 220 ${x + 15} 215`, INK, 2, 0.45);
    }
  } else { eye(ctx, 166, 206, { iris }); eye(ctx, 234, 206, { iris }); }
}
function mouth(ctx, k, c = INK) {
  if (k === 'smirk') stroke(ctx, 'M182 262 Q204 270 222 252', c, 5);
  else if (k === 'frown') stroke(ctx, 'M182 268 Q200 256 218 268', c, 5);
  else if (k === 'flat') stroke(ctx, 'M184 264 H216', c, 5);
  else if (k === 'smile') stroke(ctx, 'M180 258 Q200 274 220 258', c, 5);
  else if (k === 'grin' || k === 'teeth') {
    const m = k === 'grin' ? P('M170 252 Q200 262 230 252 Q226 286 200 286 Q174 286 170 252 Z') : P('M174 256 Q200 250 226 256 Q228 276 200 278 Q172 276 174 256 Z');
    paint(ctx, m, k === 'grin' ? '#7a1a26' : '#ffffff', 0);
    if (k === 'grin') { shade(ctx, m, P('M166 248 H234 V264 Q200 270 166 264 Z'), '#ffffff'); shade(ctx, m, ell(200, 286, 18, 10), '#e0566b'); }
    else for (const x of [186, 200, 214]) stroke(ctx, `M${x} 252 V278`, INK, 2.5, 0.7);
    if (k === 'teeth') stroke(ctx, 'M174 266 H226', INK, 2.5, 0.7);
    paint(ctx, m, null, 4.5);
  } else if (k === 'lips') { paint(ctx, P('M184 260 Q192 254 200 258 Q208 254 216 260 Q208 272 200 272 Q192 272 184 260 Z'), '#c81e4a', 3.5); stroke(ctx, 'M184 260 Q200 264 220 256', INK, 2.5, 0.7); }
}
function beard(ctx, k, c, o) {
  if (k === 'stubble') inside(ctx, o.face || FACE, () => { ctx.fillStyle = c || 'rgba(40,30,30,0.22)'; ctx.fill(P('M130 226 C150 250 174 244 200 244 C226 244 250 250 270 226 V300 H130 Z')); });
  else if (k === 'mustache') paint(ctx, P('M200 246 C186 236 168 244 158 258 C174 254 190 258 200 252 C210 258 226 254 242 258 C232 244 214 236 200 246 Z'), c, 4);
  else if (k === 'handlebar') paint(ctx, P('M200 246 C184 236 160 248 150 238 C148 256 170 262 200 254 C230 262 252 256 250 238 C240 248 216 236 200 246 Z'), c, 4);
  else if (k === 'goatee') paint(ctx, P('M184 274 Q200 268 216 274 Q214 304 200 310 Q186 304 184 274 Z'), c, 4);
  else if (k === 'full') {
    const b = P('M132 214 C132 270 160 312 200 318 C240 312 268 270 268 214 C258 240 238 246 224 240 Q200 232 176 240 C162 246 142 240 132 214 Z');
    paint(ctx, b, c); shade(ctx, b, P('M210 210 H280 V330 H224 Z'), 'rgba(0,0,0,0.22)');
    for (const d of ['M160 270 q6 18 16 26', 'M240 270 q-6 18 -16 26', 'M200 286 v22']) stroke(ctx, d, INK, 2.5, 0.35);
  }
}
function glasses(ctx, dark = false, c = INK) {
  for (const x of [166, 234]) { const l = ell(x, 206, 24, 21); ctx.fillStyle = dark ? 'rgba(15,23,42,0.86)' : 'rgba(186,230,253,0.30)'; ctx.fill(l); stroke(ctx, l, c, 4.5); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(ell(x - 8, 197, 7, 3.5, -0.6)); }
  stroke(ctx, 'M190 204 Q200 198 210 204', c, 4.5); stroke(ctx, 'M142 204 L130 200', c, 4); stroke(ctx, 'M258 204 L270 200', c, 4);
}
function monocle(ctx, x = 234) {
  const l = ell(x, 206, 25, 23); ctx.fillStyle = 'rgba(253,230,138,0.22)'; ctx.fill(l); stroke(ctx, l, '#a16207', 6); stroke(ctx, l, '#fde68a', 2);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(ell(x - 8, 196, 7, 3.5, -0.6));
  stroke(ctx, `M${x + 20} 220 C${x + 34} 260 ${x + 30} 300 ${x + 10} 340`, '#d4a017', 2.5);
}

function noseOf(ctx, k, c) {
  if (k === 'hook') { stroke(ctx, 'M199 202 C192 218 188 232 200 240 q9 3 12 -5', c, 3.5, 0.85); stroke(ctx, 'M190 236 q-3 -5 1 -9', c, 2.5, 0.6); }
  else if (k === 'broad') { stroke(ctx, 'M188 234 q12 10 24 0', c, 3.5, 0.85); stroke(ctx, 'M186 234 q-5 -8 2 -13', c, 3, 0.7); stroke(ctx, 'M214 234 q5 -8 -2 -13', c, 3, 0.7); }
  else if (k === 'button') stroke(ctx, 'M193 229 q7 7 14 0', c, 3, 0.8);
  else nose(ctx, c);
}
// Light and age on the face: brow and brim shadow, the shadow side of the nose, lines for the old hands.
function faceFx(ctx, S, o) {
  const f = o.face || {};
  const brim = o.hat && ['peaked', 'fedora', 'wide', 'straw', 'hardhat', 'flatcap', 'bowler'].includes(o.hat.kind);
  inside(ctx, S.face, () => {
    if (brim) { ctx.fillStyle = lin(ctx, 0, 150, 0, 214, [[0, 'rgba(0,0,0,0.42)'], [0.7, 'rgba(0,0,0,0.20)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(110, 110, 180, 110); }
    ctx.fillStyle = 'rgba(0,0,0,0.09)'; ctx.fill(ell(166, 198, 27, 15)); ctx.fill(ell(234, 198, 27, 15));
    ctx.fillStyle = S.skinShade; ctx.globalAlpha = 0.7;
    if (f.nose !== false) ctx.fill(P('M203 204 L216 236 Q208 244 201 240 Z'));
    ctx.fill(ell(200, 277, 15, 4.5));
    ctx.globalAlpha = 1;
  });
  const lc = S.skinShade.replace(/[\d.]+\)$/, '0.95)');
  if (f.age) {
    for (const dd of ['M174 160 q26 -6 52 0', 'M180 149 q20 -5 40 0', 'M177 242 q-7 12 -3 24', 'M223 242 q7 12 3 24', 'M143 198 l-7 -4', 'M143 206 l-8 2', 'M257 198 l7 -4', 'M257 206 l8 2']) stroke(ctx, dd, lc, 2.5, 0.7);
  }
  if (f.bags) for (const x of [166, 234]) stroke(ctx, `M${x - 13} 222 q13 7 26 0`, lc, 2.5, 0.7);
  if (f.freckles) for (const [x, y] of [[150, 232], [158, 240], [166, 232], [234, 232], [242, 240], [250, 232], [196, 238], [206, 240]]) { ctx.fillStyle = 'rgba(140,70,30,0.5)'; ctx.fill(ell(x, y, 2.2, 2.2)); }
}

// The standard assembly. `o` describes the parts; back/mid/front are optional custom layers.
function human(ctx, o) {
  const S = { ...SKIN[o.sk || 'fair'], face: SHAPES[o.shape] || (o.round ? FACE_ROUND : FACE), ...(o.skinFx || {}) };
  const ok = o.outfit || {};
  S.sleeve = ok.kind === 'tank' ? null : ok.kind === 'vest' ? (ok.shirt || '#f1f5f9') : ok.c;
  if (o.back) o.back(ctx, S);
  if (o.hood) hoodBack(ctx, o.hood);
  hairBack(ctx, o.hair);
  outfit(ctx, { ...o.outfit, skin: S.skin });
  neck(ctx, S);
  if (o.collar) o.collar(ctx, S);
  head(ctx, S);
  const f = o.face || {};
  if (o.hood) inside(ctx, S.face, () => { ctx.fillStyle = lin(ctx, 0, 120, 0, 240, [[0, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(110, 110, 180, 140); });
  faceFx(ctx, S, o);
  if (f.beard === 'stubble' || f.beard === 'full') beard(ctx, f.beard, f.beardC, S);
  if (f.eyes !== 'none') eyes(ctx, f.eyes, f.iris);
  brows(ctx, f.brows, f.browC);
  if (f.nose !== false) noseOf(ctx, f.nose, S.skinShade.replace(/[\d.]+\)$/, '0.9)'));
  if (f.mouth) mouth(ctx, f.mouth);
  if (f.beard && f.beard !== 'stubble' && f.beard !== 'full') beard(ctx, f.beard, f.beardC, S);
  if (o.mid) o.mid(ctx, S);
  hairFront(ctx, o.hair);
  hat(ctx, o.hat);
  if (o.front) o.front(ctx, S);
}

// ---------- the Bosses ----------
const ART = {
  // 收帳人 — trench coat, scar, and a steel hook where the right hand used to be.
  hook(ctx) {
    human(ctx, {
      sk: 'tan', shape: 'square', hair: { style: 'short', c: '#2a211c' },
      outfit: { kind: 'suit', c: '#6b5240', d: '#4a382b', a: '#a84a2a', shirt: '#e7dccb' },
      hat: { kind: 'fedora', c: '#3b2a20', a: '#a84a2a' },
      face: { brows: 'angry', eyes: 'narrow', iris: '#5b4636', mouth: 'frown', beard: 'stubble', nose: 'broad', bags: true },
      mid(c) { stroke(c, 'M150 176 L176 236', '#9a4b3a', 4, 0.85); for (const [x, y] of [[154, 196], [162, 214], [170, 228]]) stroke(c, `M${x - 6} ${y + 3} l12 -6`, '#9a4b3a', 3, 0.8); },
      front(c) {
        paint(c, P('M286 500 L282 432 Q306 420 330 432 L334 500 Z'), '#4a382b');
        paint(c, rr(284, 414, 48, 26, 8), metal(c, 284, 414, 332, 440));
        stroke(c, 'M308 414 V372 C308 326 372 326 372 372 C372 396 352 404 342 392', INK, 19);
        stroke(c, 'M308 414 V372 C308 326 372 326 372 372 C372 396 352 404 342 392', metal(c, 300, 330, 380, 400), 11);
        stroke(c, 'M316 372 C318 344 360 342 364 368', 'rgba(255,255,255,0.7)', 3);
      },
    });
  },
  // 典獄長 — navy uniform, handlebar moustache, water already up to the chest.
  water(ctx) {
    human(ctx, {
      sk: 'fair', shape: 'long', hair: { style: 'sides', c: '#9aa3ad' },
      outfit: { kind: 'uniform', c: '#1e3a5f', a: '#f5c23b' },
      hat: { kind: 'peaked', c: '#1e3a5f', a: '#0f2138' },
      face: { brows: 'flat', browC: '#7b848e', eyes: 'narrow', iris: '#2b7a9b', mouth: 'flat', beard: 'handlebar', beardC: '#aab2bb', nose: 'hook', age: true },
      front(c) {
        // key ring
        stroke(c, ell(104, 404, 22, 22), INK, 9); stroke(c, ell(104, 404, 22, 22), gold(c, 82, 382, 126, 426), 4.5);
        for (const [r, len] of [[0.5, 46], [1.1, 40]]) at(c, 104, 426, r - 0.8, () => { paint(c, P(`M-4 0 H4 V${len} H12 V${len + 8} H4 V${len + 14} H-4 Z`), gold(c, -6, 0, 12, len), 3.5); });
        // rising water
        const w = P('M0 446 Q25 430 50 446 T100 446 T150 446 T200 446 T250 446 T300 446 T350 446 T400 446 V500 H0 Z');
        c.fillStyle = 'rgba(56,160,206,0.62)'; c.fill(w); stroke(c, 'M0 446 Q25 430 50 446 T100 446 T150 446 T200 446 T250 446 T300 446 T350 446 T400 446', '#bfe9fb', 4);
        for (const [x, y, r] of [[70, 470, 6], [140, 482, 4], [262, 472, 7], [330, 486, 4]]) stroke(c, ell(x, y, r, r), 'rgba(255,255,255,0.7)', 2.5);
      },
    });
  },
  // 裁縫 — tape measure round her neck, one needle, one chance.
  needle(ctx) {
    human(ctx, {
      sk: 'pale', shape: 'sharp', hair: { style: 'bun', c: '#24302a' },
      outfit: { kind: 'vest', c: '#3b6e4c', shirt: '#f4efe4' },
      face: { brows: 'sly', eyes: 'normal', iris: '#3b6e4c', mouth: 'lips', nose: 'button', age: true },
      collar(c) {
        stroke(c, 'M158 330 C150 380 160 440 172 500', INK, 20); stroke(c, 'M242 330 C250 380 240 440 228 500', INK, 20);
        stroke(c, 'M158 330 C150 380 160 440 172 500', '#fde047', 14); stroke(c, 'M242 330 C250 380 240 440 228 500', '#fde047', 14);
        for (let i = 0; i < 8; i++) { stroke(c, `M${152 + i * 2.2} ${346 + i * 20} h9`, INK, 2); stroke(c, `M${239 - i * 2.2} ${346 + i * 20} h9`, INK, 2); }
      },
      mid(c) { glasses(c, false, '#7c5a2a'); },
      front(c, S) {
        stroke(c, 'M318 300 C372 330 372 420 322 436 C296 444 290 410 318 404', '#e23b33', 3.5);
        at(c, 318, 300, -0.5, () => { paint(c, P('M-3 -70 L3 -70 L5 60 L0 78 L-5 60 Z'), metal(c, -5, -70, 5, 78), 3); c.fillStyle = INK; c.fill(ell(0, -58, 1.6, 6)); });
        fist(c, 322, 356, S, 0.8, -0.3);
        sparkle(c, 300, 236, 10, '#ffffff');
      },
    });
  },
  // 砌牆人 — forty years of bricks behind him.
  wall(ctx) {
    human(ctx, {
      sk: 'brown', shape: 'square', hair: { style: 'short', c: '#3a2718' },
      outfit: { kind: 'overalls', c: '#8b6fc0', a: '#3f3a5c' },
      hat: { kind: 'hardhat', c: '#f2b31a' },
      face: { brows: 'thick', browC: '#2a1b10', eyes: 'normal', iris: '#3a2718', beard: 'full', beardC: '#4a3220', nose: 'broad' },
      back(c) {
        c.save(); c.translate(0, 0);
        for (let r = 0; r < 9; r++) for (let k = -1; k < 6; k++) {
          const x = k * 78 + (r % 2 ? 39 : 0), y = 150 + r * 40;
          if (r < 3 && (k === 2 || (r < 2 && k === 1 + (r % 2)))) continue; // unfinished top
          paint(c, rr(x, y, 74, 36, 4), ['#8a5a44', '#7a4e3b', '#94614a'][(r + k + 9) % 3], 4);
          c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x + 6, y + 5, 40, 5);
        }
        c.restore();
      },
      mid(c) { stroke(c, 'M184 262 Q200 256 216 262', INK, 4.5); },
      front(c, S) {
        at(c, 318, 404, 0.35, () => {
          paint(c, P('M-8 30 H8 V86 H-8 Z'), '#7c4a1e'); paint(c, P('M-4 0 H4 V32 H-4 Z'), metal(c, -4, 0, 4, 32), 3.5);
          paint(c, P('M0 -78 L34 -4 Q0 8 -34 -4 Z'), metal(c, -34, -78, 34, 6));
          c.fillStyle = '#b9b2a6'; c.fill(P('M-22 -18 Q0 -34 20 -20 L30 -6 Q0 6 -30 -6 Z'));
        });
        fist(c, 322, 452, S, 0.85, 0.2);
      },
    });
  },
  // 草地管理員 — nothing with three leaves grows on his lawn.
  club(ctx) {
    human(ctx, {
      sk: 'tan', hair: { style: 'short', c: '#8a4b22' },
      outfit: { kind: 'overalls', c: '#e9dfc0', a: '#2d6a4f' },
      hat: { kind: 'straw', c: '#e2c27a', a: '#2d6a4f' },
      face: { brows: 'flat', browC: '#6e3a18', eyes: 'narrow', iris: '#2d6a4f', mouth: 'smirk', beard: 'stubble', beardC: 'rgba(138,75,34,0.22)', freckles: true },
      mid(c) { stroke(c, 'M214 258 C250 250 280 232 300 206', '#5a8f2f', 5); paint(c, P('M300 206 C304 190 318 186 326 190 C322 204 312 212 300 206 Z'), '#84cc16', 3); },
      front(c, S) {
        paint(c, ell(200, 452, 22, 22), '#f4efe4', 4); pip(c, 'C', 200, 452, 11, '#1b2028'); noSign(c, 200, 452, 22);
        at(c, 92, 420, -0.5, () => {
          paint(c, P('M-6 -110 L8 -110 L12 0 H-2 Z'), metal(c, -6, -110, 12, 0), 3.5); paint(c, P('M-30 -98 L-18 -104 L8 4 H-6 Z'), metal(c, -30, -100, 8, 0), 3.5);
          paint(c, ell(2, 2, 7, 7), '#1b2028', 3); paint(c, rr(-22, 6, 14, 60, 6), '#c2410c'); paint(c, rr(8, 6, 14, 60, 6), '#c2410c');
        });
        fist(c, 84, 456, S, 0.8, 0.4);
      },
    });
  },
  // 馴馬師 — breaks anything wild, spades included.
  goad(ctx) {
    human(ctx, {
      sk: 'deep', shape: 'sharp', hair: { style: 'tail', c: '#15151a' },
      outfit: { kind: 'vest', c: '#374151', shirt: '#c9b79a' },
      hat: { kind: 'wide', c: '#2a2f38', a: '#8b5a2b' },
      face: { brows: 'angry', eyes: 'narrow', iris: '#3b2a1c', mouth: 'flat' },
      collar(c) {
        const b = P('M150 318 Q200 344 250 318 L236 372 Q200 392 164 372 Z');
        paint(c, b, '#b91c1c'); shade(c, b, P('M206 310 H256 V392 H214 Z'), 'rgba(0,0,0,0.22)');
        for (const [x, y] of [[176, 344], [200, 356], [224, 344]]) { c.fillStyle = '#fecaca'; c.fill(ell(x, y, 3.5, 3.5)); }
        paint(c, P('M236 366 L262 402 L238 398 L230 420 L222 376 Z'), '#b91c1c', 4);
      },
      front(c, S) {
        stroke(c, 'M96 470 C40 430 44 350 96 346 C140 344 150 400 112 410 C86 416 80 386 100 380', INK, 11);
        stroke(c, 'M96 470 C40 430 44 350 96 346 C140 344 150 400 112 410 C86 416 80 386 100 380', '#8b5a2b', 6);
        paint(c, rr(86, 452, 22, 52, 8), '#3b2416');
        fist(c, 98, 468, S, 0.75, 0.3);
        paint(c, ell(300, 440, 22, 22), '#f4efe4', 4); pip(c, 'S', 300, 440, 11, '#1b2028'); noSign(c, 300, 440, 22);
      },
    });
  },
  // 鎖匠 — hearts are safest locked away.
  head(ctx) {
    human(ctx, {
      sk: 'fair', shape: 'long', hair: { style: 'sides', c: '#b8bcc4' },
      outfit: { kind: 'apron', c: '#8f2a2a', a: '#5b3a21' },
      face: { brows: 'thick', browC: '#a3a8b0', eyes: 'normal', iris: '#5b6676', mouth: 'smirk', beard: 'goatee', beardC: '#c4c8cf', nose: 'hook', age: true },
      mid(c) { beard(c, 'mustache', '#c4c8cf'); monocle(c, 234); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fill(ell(176, 140, 24, 10, -0.5)); },
      front(c, S) {
        // heart padlock on a chain
        stroke(c, 'M176 334 Q200 400 200 414', '#94a3b8', 3); stroke(c, 'M224 334 Q200 400 200 414', '#94a3b8', 3);
        stroke(c, 'M186 428 V412 C186 394 214 394 214 412 V428', INK, 11); stroke(c, 'M186 428 V412 C186 394 214 394 214 412 V428', metal(c, 186, 396, 214, 428), 5.5);
        at(c, 200, 452, 0, () => { pip(c, 'H', 0, 0, 26, '#dc2626', 0.16); });
        c.fillStyle = INK; c.fill(ell(200, 448, 4.5, 4.5)); c.fill(P('M198 448 L196 462 H204 L202 448 Z'));
        c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill(ell(188, 436, 6, 3.5, -0.6));
        // the key
        at(c, 96, 404, -0.25, () => {
          stroke(c, ell(0, -40, 20, 20), INK, 13); stroke(c, ell(0, -40, 20, 20), gold(c, -20, -60, 20, -20), 7);
          paint(c, P('M-5 -20 H5 V64 H22 V76 H5 V84 H18 V96 H-5 Z'), gold(c, -6, -20, 22, 96), 4);
        });
        fist(c, 94, 432, S, 0.8, 0.2);
      },
    });
  },
  // 玻璃匠 — every diamond ends up leaded into a window.
  window(ctx) {
    human(ctx, {
      sk: 'tan', hair: { style: 'short', c: '#d9a441' },
      outfit: { kind: 'apron', c: '#e8e0d0', a: '#c2410c' },
      hat: { kind: 'flatcap', c: '#8a5a2b', a: '#6e4520' },
      face: { brows: 'sad', browC: '#a87a22', eyes: 'normal', iris: '#2b7a9b', mouth: 'flat', nose: 'button', freckles: true },
      front(c, S) {
        at(c, 286, 398, 0.12, () => {
          const pane = P('M0 -104 L70 0 L0 104 L-70 0 Z');
          c.fillStyle = lin(c, -70, -104, 70, 104, [[0, 'rgba(254,215,170,0.85)'], [0.5, 'rgba(251,146,60,0.78)'], [1, 'rgba(194,65,12,0.82)']]); c.fill(pane);
          inside(c, pane, () => {
            c.fillStyle = 'rgba(125,211,252,0.55)'; c.fill(P('M0 -104 L35 -52 L0 0 L-35 -52 Z'));
            c.fillStyle = 'rgba(253,224,71,0.6)'; c.fill(P('M0 0 L35 52 L0 104 L-35 52 Z'));
            c.fillStyle = 'rgba(255,255,255,0.4)'; c.fill(P('M-60 -20 L-10 -96 L4 -90 L-46 -8 Z'));
          });
          for (const d of ['M-35 -52 L35 52', 'M35 -52 L-35 52', 'M-70 0 H70', 'M0 -104 V104']) stroke(c, d, '#3f3f46', 4.5);
          stroke(c, pane, INK, 7); stroke(c, pane, '#71717a', 2.5);
        });
        fist(c, 258, 470, S, 0.8, -0.2);
        sparkle(c, 344, 300, 12, '#ffffff'); sparkle(c, 226, 318, 7, '#fff7c2');
      },
    });
  },
  // 監視者 — one eye under the hood, and it never looks at the same trick twice.
  eye(ctx) {
    for (const [x, y, r] of [[64, 120, 20], [338, 104, 24], [50, 300, 16], [352, 286, 18], [110, 60, 14], [292, 48, 13]]) {
      c2eye(ctx, x, y, r, 0.75);
    }
    hoodBack(ctx, '#2e2a72');
    outfit(ctx, { kind: 'robe', c: '#3730a3', a: '#a5b4fc' });
    // the face is all shadow
    paint(ctx, FACE, '#141233', 5);
    inside(ctx, FACE, () => { ctx.fillStyle = rad(ctx, 200, 206, 10, 110, [[0, 'rgba(129,140,248,0.45)'], [1, 'rgba(129,140,248,0)']]); ctx.fillRect(110, 110, 180, 190); });
    c2eye(ctx, 200, 206, 44, 1);
    const rim = P('M118 300 C96 190 120 92 200 86 C280 92 304 190 282 300 C276 220 262 150 200 142 C138 150 124 220 118 300 Z');
    paint(ctx, rim, '#4338ca'); shade(ctx, rim, P('M210 80 H310 V300 H224 Z'), 'rgba(0,0,0,0.25)');
    paint(ctx, P('M184 86 L200 62 L216 86 L200 104 Z'), gold(ctx, 184, 62, 216, 104), 4);
  },
  // 園丁的寵物 — it drools at the sight of a face card.
  plant(ctx) {
    // pot
    const pot = P('M118 420 H282 L266 500 H134 Z');
    paint(ctx, pot, '#b4562c'); shade(ctx, pot, P('M214 414 H290 V500 H228 Z'), 'rgba(0,0,0,0.22)');
    paint(ctx, rr(104, 396, 192, 34, 8), '#c96a3a'); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(120, 404, 70, 6);
    paint(ctx, ell(200, 398, 82, 10), '#3b2416', 4);
    // leaves + stem
    for (const s of [-1, 1]) at(ctx, 200, 372, 0, () => {
      ctx.scale(s, 1);
      const leaf = P('M10 14 C50 -30 120 -30 150 -4 C120 30 60 36 10 14 Z');
      paint(ctx, leaf, '#4d7c0f'); shade(ctx, leaf, P('M10 14 C60 8 110 4 150 -4 C120 30 60 36 10 14 Z'), 'rgba(0,0,0,0.2)'); stroke(ctx, 'M16 14 C60 6 110 2 146 -4', '#365314', 3);
    });
    stroke(ctx, 'M200 398 C176 360 232 330 214 280', INK, 30); stroke(ctx, 'M200 398 C176 360 232 330 214 280', '#5a9216', 21);
    stroke(ctx, 'M194 392 C172 358 226 330 208 286', '#8fca3a', 5, 0.7);
    // ruff of petals behind the head
    for (let i = 0; i < 9; i++) at(ctx, 222, 206, -1.9 + i * 0.5, () => { paint(ctx, P('M0 0 C-22 -40 -14 -92 0 -112 C14 -92 22 -40 0 0 Z'), i % 2 ? '#a855f7' : '#7e22ce', 4); });
    // mouth interior, tongue
    const maw = P('M320 214 C240 186 150 150 78 122 L84 296 C150 266 240 240 320 214 Z');
    paint(ctx, maw, lin(ctx, 80, 200, 320, 200, [[0, '#f472b6'], [0.6, '#be185d'], [1, '#500724']]), 0);
    paint(ctx, P('M300 214 C250 196 190 196 150 224 C120 244 122 262 140 262 C190 240 250 226 300 214 Z'), '#fb7185', 4);
    stroke(ctx, 'M286 214 C240 206 190 214 152 240', '#be123c', 3, 0.7);
    // jaws
    const upJ = P('M324 214 C320 110 190 44 72 118 C140 150 240 184 324 214 Z');
    const loJ = P('M324 214 C240 240 150 268 80 300 C180 356 326 316 324 214 Z');
    paint(ctx, upJ, '#65a30d'); paint(ctx, loJ, '#4d7c0f');
    inside(ctx, upJ, () => { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(ell(210, 104, 70, 16, -0.25)); ctx.strokeStyle = '#3f6212'; ctx.lineWidth = 4; for (const d of ['M300 196 C270 130 200 90 120 112', 'M316 180 C300 120 240 76 170 76']) ctx.stroke(P(d)); });
    inside(ctx, loJ, () => { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(P('M80 300 C180 356 326 316 324 214 L340 340 H80 Z')); });
    paint(ctx, upJ, null); paint(ctx, loJ, null);
    // teeth along both jaws
    for (let i = 0; i < 6; i++) {
      const t = i / 5.6, ux = 100 + t * 196, uy = 134 + t * 68, lx = 104 + t * 190, ly = 288 - t * 62;
      paint(ctx, P(`M${ux - 12} ${uy - 5} L${ux + 4} ${uy + 30 - i * 2} L${ux + 14} ${uy + 6} Z`), '#fffdf5', 3.5);
      paint(ctx, P(`M${lx - 12} ${ly + 4} L${lx + 4} ${ly - 30 + i * 2} L${lx + 14} ${ly - 4} Z`), '#fffdf5', 3.5);
    }
    // angry eye + drool
    paint(ctx, ell(232, 124, 20, 15, 0.35), '#fde047', 4); paint(ctx, ell(236, 127, 5, 11, 0.35), INK, 0);
    stroke(ctx, 'M206 96 L262 124', INK, 7);
    stroke(ctx, 'M112 296 C108 320 116 334 112 350', '#bae6fd', 6); paint(ctx, ell(112, 358, 6, 8), '#bae6fd', 0);
    // a crown it has not finished swallowing
    at(ctx, 176, 236, 0.5, () => { paint(ctx, P('M-22 12 V-10 L-11 2 L0 -16 L11 2 L22 -10 V12 Z'), gold(ctx, -22, -16, 22, 12), 3.5); });
  },
  // 獄卒 — "hands out. One card fewer."
  manacle(ctx) {
    human(ctx, {
      sk: 'brown', hair: { style: 'bald' }, round: true,
      outfit: { kind: 'tank', c: '#57534e' },
      face: { brows: 'thick', eyes: 'narrow', iris: '#3a2718', mouth: 'teeth', beard: 'stubble', nose: 'broad' },
      collar(c) {
        const col = P('M160 300 Q200 318 240 300 L242 336 Q200 354 158 336 Z');
        paint(c, col, metal(c, 158, 300, 242, 354)); paint(c, ell(200, 330, 7, 7), '#1b2028', 3);
      },
      mid(c) {
        paint(c, P('M206 190 C214 180 256 180 264 192 C268 214 256 228 236 228 C218 228 206 214 206 190 Z'), '#1b2028', 4);
        stroke(c, 'M126 166 L210 192', '#1b2028', 6); stroke(c, 'M262 190 L278 178', '#1b2028', 6);
      },
      front(c) {
        // chain over the shoulders
        const links = [[86, 420, 0.9], [106, 392, 0.5], [132, 372, 0.2], [268, 372, -0.2], [294, 392, -0.5], [314, 420, -0.9], [326, 452, -1.3]];
        for (const [x, y, r] of links) at(c, x, y, r, () => { stroke(c, ell(0, 0, 19, 11), INK, 12); stroke(c, ell(0, 0, 19, 11), metal(c, -19, -11, 19, 11), 6); });
        stroke(c, 'M296 494 V470 C296 444 350 444 350 470 V494', INK, 16); stroke(c, 'M296 494 V470 C296 444 350 444 350 470 V494', metal(c, 296, 446, 350, 494), 9);
        paint(c, rr(286, 484, 74, 16, 5), metal(c, 286, 484, 360, 500), 4);
      },
    });
  },
  // 占卜師 — she has already seen your five cards.
  psychic(ctx) {
    human(ctx, {
      sk: 'tan', shape: 'sharp', hair: { style: 'long', c: '#2a1a2e' },
      outfit: { kind: 'robe', c: '#6d28d9', a: '#f59e0b' },
      hat: { kind: 'turban', c: '#b45309', a: '#22d3ee' },
      face: { brows: 'arch', eyes: 'closed', mouth: 'lips', nose: 'button' },
      mid(c) {
        for (const x of [128, 272]) { stroke(c, ell(x, 250, 12, 12), INK, 8); stroke(c, ell(x, 250, 12, 12), gold(c, x - 12, 238, x + 12, 262), 4); }
        paint(c, ell(200, 176, 6, 9), '#22d3ee', 2.5);
      },
      front(c) {
        // five face-down cards fanned above the crystal ball
        for (let i = 0; i < 5; i++) at(c, 200, 470, (i - 2) * 0.34, () => { paint(c, rr(-17, -116, 34, 48, 5), '#fef3c7', 3.5); paint(c, rr(-11, -110, 22, 36, 3), '#b45309', 0); });
        const ball = ell(200, 462, 58, 58);
        paint(c, ball, rad(c, 182, 440, 6, 70, [[0, '#f5f3ff'], [0.5, '#a78bfa'], [1, '#4c1d95']]));
        inside(c, ball, () => { stroke(c, 'M160 470 C180 440 220 490 244 452', 'rgba(255,255,255,0.6)', 5); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill(ell(178, 434, 12, 7, -0.6)); });
        sparkle(c, 268, 408, 10, '#fde047'); sparkle(c, 126, 420, 7, '#fde047');
      },
    });
  },
  // 老柱子 — a column with a face; every card played leaves an echo in it.
  pillar(ctx) {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stroke(ctx, `M${200 + s * (120 + i * 24)} ${220 - i * 22} Q${200 + s * (150 + i * 26)} 290 ${200 + s * (120 + i * 24)} ${360 + i * 22}`, '#d6d3d1', 6, 0.55 - i * 0.14);
    const shaft = P('M128 112 H272 L280 462 H120 Z');
    paint(ctx, shaft, lin(ctx, 120, 0, 280, 0, [[0, '#a8a29e'], [0.35, '#d6d3d1'], [1, '#78716c']]));
    inside(ctx, shaft, () => { ctx.strokeStyle = 'rgba(68,64,60,0.35)'; ctx.lineWidth = 5; for (const x of [146, 172, 228, 254]) { ctx.beginPath(); ctx.moveTo(x, 112); ctx.lineTo(x + (x - 200) * 0.06, 462); ctx.stroke(); } });
    const cap = P('M96 62 H304 V92 Q292 116 272 116 H128 Q108 116 96 92 Z');
    paint(ctx, cap, '#d6d3d1'); shade(ctx, cap, P('M214 56 H310 V120 H226 Z'), 'rgba(68,64,60,0.25)');
    for (const x of [112, 288]) { stroke(ctx, ell(x, 88, 13, 13), INK, 5); stroke(ctx, ell(x, 88, 5, 5), INK, 4); }
    paint(ctx, rr(100, 456, 200, 26, 6), '#a8a29e'); paint(ctx, rr(84, 478, 232, 30, 6), '#8f8983');
    // carved face
    stroke(ctx, 'M150 206 Q168 190 190 204', '#44403c', 7); stroke(ctx, 'M250 206 Q232 190 210 204', '#44403c', 7);
    stroke(ctx, 'M154 228 Q170 238 186 228', '#44403c', 6); stroke(ctx, 'M246 228 Q230 238 214 228', '#44403c', 6);
    paint(ctx, P('M192 214 L208 214 L212 286 Q200 294 188 286 Z'), '#bdb8b3', 4, '#44403c');
    paint(ctx, ell(200, 332, 24, 30), rad(ctx, 200, 332, 2, 30, [[0, '#0c0a09'], [1, '#292524']]), 5, '#44403c');
    for (let i = 1; i <= 2; i++) stroke(ctx, ell(200, 332, 24 + i * 12, 30 + i * 12), '#57534e', 2.5, 0.5 - i * 0.15);
    // cracks and moss
    stroke(ctx, 'M262 130 L246 168 L258 188 L240 226', '#44403c', 3.5); stroke(ctx, 'M136 380 L154 404 L142 430', '#44403c', 3.5);
    for (const [x, y, r] of [[136, 126, 16], [152, 120, 11], [264, 448, 15], [246, 454, 10]]) { ctx.fillStyle = '#65a30d'; ctx.fill(ell(x, y, r, r * 0.7)); }
  },
  // 舞台監督 — "house lights down."
  curtain(ctx) {
    human(ctx, {
      sk: 'fair', shape: 'sharp', hair: { style: 'bob', c: '#1f2430' },
      outfit: { kind: 'turtle', c: '#1f2937' },
      hat: { kind: 'beret', c: '#111827', a: '#111827' },
      face: { brows: 'flat', eyes: 'narrow', iris: '#475569', mouth: 'flat', bags: true },
      back(c) {
        for (const s of [-1, 1]) at(c, 200, 0, 0, () => {
          c.scale(s, 1);
          const drape = P('M96 0 H200 V500 H150 C130 400 150 300 120 200 C104 130 110 60 96 0 Z');
          paint(c, drape, lin(c, 96, 0, 200, 0, [[0, '#7f1d1d'], [0.5, '#b91c1c'], [1, '#450a0a']]));
          for (const x of [140, 164, 186]) stroke(c, `M${x} 0 C${x - 14} 160 ${x + 10} 320 ${x - 6} 500`, '#450a0a', 4, 0.6);
        });
        paint(c, P('M0 0 H400 V34 Q200 70 0 34 Z'), '#991b1b'); stroke(c, 'M0 34 Q200 70 400 34', gold(c, 0, 30, 400, 70), 6);
      },
      mid(c) {
        stroke(c, 'M132 196 C120 110 280 110 268 196', '#0f172a', 8);
        paint(c, rr(118, 190, 22, 40, 8), '#334155'); 
        stroke(c, 'M128 228 C132 262 160 274 182 270', '#0f172a', 5); paint(c, ell(186, 270, 9, 7), '#0f172a', 3);
      },
      front(c, S) {
        at(c, 300, 430, 0.5, () => { paint(c, rr(-17, -74, 34, 132, 14), '#f4efe4'); for (const y of [-50, -30, -10, 10, 30]) stroke(c, `M-9 ${y} h18`, '#94a3b8', 2.5); });
        fist(c, 306, 452, S, 0.8, 0.3);
      },
    });
  },
  // 耳語者 — the snake does the talking.
  serpent(ctx) {
    human(ctx, {
      sk: 'moss', shape: 'sharp', hood: '#3f6212',
      outfit: { kind: 'robe', c: '#4d7c0f', a: '#bef264', pattern(c) { c.fillStyle = 'rgba(0,0,0,0.14)'; for (let r = 0; r < 6; r++) for (let k = 0; k < 9; k++) c.fill(diamond(74 + k * 34 + (r % 2) * 17, 350 + r * 30, 10, 9)); } },
      face: { brows: 'sly', eyes: 'slit', mouth: 'smirk' },
      mid(c) {
        stroke(c, 'M206 266 C212 282 208 292 204 300', '#e11d48', 4); stroke(c, 'M204 300 l-7 10', '#e11d48', 3.5); stroke(c, 'M204 300 l6 11', '#e11d48', 3.5);
        const rim = P('M116 300 C94 190 120 90 200 84 C280 90 306 190 284 300 C278 220 262 148 200 140 C138 148 122 220 116 300 Z');
        paint(c, rim, '#65a30d'); shade(c, rim, P('M210 80 H310 V300 H224 Z'), 'rgba(0,0,0,0.25)');
      },
      front(c) {
        const body = 'M70 500 C60 420 120 380 200 392 C280 404 330 372 318 316 C312 286 292 270 282 250';
        stroke(c, body, INK, 36); stroke(c, body, '#84cc16', 27);
        c.save(); c.setLineDash([8, 16]); stroke(c, body, '#3f6212', 27, 0.55); c.restore();
        stroke(c, 'M74 492 C66 424 122 390 200 402 C276 414 322 386 314 330', '#d9f99d', 4, 0.6);
        const hd = P('M282 262 C258 250 250 214 272 200 C292 188 318 200 318 226 C318 246 304 262 282 262 Z');
        paint(c, hd, '#84cc16'); shade(c, hd, P('M290 190 H324 V266 H300 Z'), 'rgba(0,0,0,0.2)');
        paint(c, ell(286, 222, 7, 8), '#fde047', 3); c.fillStyle = INK; c.fill(ell(286, 222, 2, 7));
        stroke(c, 'M262 240 l-18 6', '#e11d48', 3.5); stroke(c, 'M244 246 l-8 -4', '#e11d48', 3); stroke(c, 'M244 246 l-6 7', '#e11d48', 3);
      },
    });
  },
  // 美食家 — one flavour only, and the first bite decides which.
  mouth(ctx) {
    human(ctx, {
      sk: 'fair', round: true, hair: { style: 'slick', c: '#3b1d2a' },
      outfit: { kind: 'suit', c: '#be185d', d: '#831843', shirt: '#fff7ed' },
      face: { brows: 'sly', eyes: 'happy', mouth: 'grin', beard: 'handlebar', beardC: '#3b1d2a' },
      collar(c) {
        const nap = P('M150 320 Q200 344 250 320 L262 440 L200 470 L138 440 Z');
        paint(c, nap, '#ffffff'); shade(c, nap, P('M206 316 H268 V472 H214 Z'), 'rgba(190,24,93,0.14)');
        stroke(c, 'M176 352 L200 440 L224 352', '#e5e7eb', 3);
        for (const [x, y] of [[176, 398], [222, 412], [198, 380]]) { c.fillStyle = '#be185d'; c.fill(ell(x, y, 5, 4)); }
      },
      front(c, S) {
        for (const [x, s] of [[86, -1], [314, 1]]) at(c, x, 430, s * 0.16, () => {
          paint(c, rr(-6, -20, 12, 96, 6), metal(c, -6, -20, 6, 76), 3.5);
          if (s < 0) paint(c, P('M-17 -112 H-11 V-66 H-3 V-112 H3 V-66 H11 V-112 H17 V-50 Q17 -22 0 -18 Q-17 -22 -17 -50 Z'), metal(c, -17, -112, 17, -18), 3.5);
          else paint(c, P('M-8 -116 C12 -108 14 -40 6 -18 H-8 Z'), metal(c, -8, -116, 14, -18), 3.5);
        });
        fist(c, 86, 460, S, 0.8, 0.2); fist(c, 314, 460, S, 0.8, -0.2);
      },
    });
  },
  // 打火匠 — knocks half the spark out of every hand.
  flint(ctx) {
    human(ctx, {
      sk: 'brown', hair: { style: 'spiky', c: '#ea580c', hi: 'rgba(253,224,71,0.45)' },
      outfit: { kind: 'apron', c: '#44403c', a: '#7c4a1e' },
      hat: { kind: 'goggles', c: '#f59e0b' },
      face: { brows: 'angry', browC: '#9a3412', eyes: 'normal', iris: '#ea580c', mouth: 'grin', nose: 'broad', freckles: true },
      mid(c) { for (const [x, y, r] of [[150, 240, 12], [252, 226, 9], [226, 276, 8]]) { c.fillStyle = 'rgba(28,25,23,0.45)'; c.fill(ell(x, y, r, r * 0.55, -0.4)); } },
      front(c, S) {
        paint(c, P('M278 420 L318 396 L340 420 L322 452 L288 450 Z'), '#57534e'); stroke(c, 'M296 420 L322 412', '#a8a29e', 3);
        at(c, 250, 404, -0.7, () => { paint(c, rr(-8, -46, 16, 92, 6), metal(c, -8, -46, 8, 46)); });
        const fl = P('M300 392 C276 360 300 340 296 306 C326 332 344 356 330 392 C322 406 306 404 300 392 Z');
        paint(c, fl, lin(c, 300, 306, 300, 400, [[0, '#fde047'], [0.6, '#f97316'], [1, '#dc2626']]), 4);
        c.fillStyle = '#fff7c2'; c.fill(P('M308 392 C298 376 310 364 310 348 C322 362 326 378 318 392 Z'));
        for (const [x, y, r] of [[262, 330, 9], [348, 312, 11], [356, 372, 7], [240, 366, 6], [326, 276, 7]]) sparkle(c, x, y, r, '#fde047');
        fist(c, 232, 446, S, 0.8, -0.5); fist(c, 322, 468, S, 0.75, 0.2);
      },
    });
  },
  // 拳師 — whatever you play, he knocks it back down a level.
  arm(ctx) {
    human(ctx, {
      sk: 'deep', shape: 'square', hair: { style: 'short', c: '#15151a' },
      outfit: { kind: 'tank', c: '#1d4ed8' },
      hat: { kind: 'headband', c: '#dc2626' },
      face: { brows: 'angry', eyes: 'narrow', iris: '#3b2a1c', mouth: 'frown', nose: 'broad' },
      mid(c) { paint(c, rr(232, 232, 30, 13, 4), '#f1e3c8', 3); stroke(c, 'M241 232 v13 M253 232 v13', '#b9a57f', 2); stroke(c, 'M148 228 l14 10 M150 238 l12 -8', '#3b1c12', 3, 0.7); },
      front(c, S) {
        // a huge taped fist thrown at the viewer
        const arm = P('M244 500 C232 440 250 400 286 388 L352 400 C380 440 372 480 366 500 Z');
        paint(c, arm, S.skin); shade(c, arm, P('M330 380 H390 V500 H342 Z'), S.skinShade);
        const g = P('M226 318 C224 270 372 262 380 314 C392 372 366 412 310 414 C262 416 228 380 226 318 Z');
        paint(c, g, '#f4efe4'); shade(c, g, P('M326 260 H396 V420 H340 Z'), 'rgba(120,100,80,0.28)');
        for (const d of ['M232 338 Q304 318 384 340', 'M236 366 Q304 346 380 368', 'M254 396 Q306 380 360 396']) stroke(c, d, '#b9a57f', 3.5);
        for (const x of [262, 300, 338]) stroke(c, `M${x} 278 q4 14 0 28`, INK, 3.5, 0.6);
        paint(c, P('M226 330 C204 332 206 372 232 374 C250 372 252 344 240 334 Z'), '#f4efe4', 4);
        for (const [x, y] of [[206, 284], [392, 270]]) { stroke(c, `M${x} ${y} l-14 -12`, '#fde047', 5); stroke(c, `M${x + 6} ${y - 18} l-4 -18`, '#fde047', 5); }
      },
    });
  },
  // 計時員 — the longer you stall, the more he wants.
  hourglass(ctx) {
    human(ctx, {
      sk: 'fair', shape: 'long', hair: { style: 'slick', c: '#9aa3ad' },
      outfit: { kind: 'vest', c: '#7c5512', a: '#1b2028', shirt: '#f8f5ec' },
      face: { brows: 'flat', browC: '#9aa3ad', eyes: 'narrow', iris: '#a16207', mouth: 'flat', beard: 'handlebar', beardC: '#aab2bb', nose: 'hook', age: true },
      mid(c) { monocle(c, 166); },
      front(c, S) {
        stroke(c, 'M214 452 C240 470 262 462 268 440', '#d4a017', 3.5);
        at(c, 300, 396, 0.14, () => {
          paint(c, rr(-44, -92, 88, 16, 5), '#7c4a1e'); paint(c, rr(-44, 76, 88, 16, 5), '#7c4a1e');
          for (const x of [-36, 36]) stroke(c, `M${x} -76 V76`, '#7c4a1e', 7);
          const glass = P('M-30 -76 H30 C30 -30 8 -14 8 0 C8 14 30 30 30 76 H-30 C-30 30 -8 14 -8 0 C-8 -14 -30 -30 -30 -76 Z');
          c.fillStyle = 'rgba(224,242,254,0.55)'; c.fill(glass);
          inside(c, glass, () => { c.fillStyle = '#f5c23b'; c.fill(P('M-30 -44 H30 L6 -6 H-6 Z')); c.fill(P('M-34 76 Q0 30 34 76 Z')); c.fillRect(-1.5, -6, 3, 60); });
          stroke(c, glass, INK, 5); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill(ell(-16, -58, 4, 12, 0.3));
        });
        fist(c, 300, 486, S, 0.8, 0);
      },
    });
  },
  // 化妝師 — every face card gets a mask; guess who is who.
  mask(ctx) {
    human(ctx, {
      sk: 'fair', shape: 'sharp', hair: { style: 'long', c: '#6b21a8', hi: 'rgba(233,213,255,0.35)' },
      outfit: { kind: 'coat', c: '#7e22ce', d: '#581c87', a: '#f5c23b' },
      face: { brows: 'arch', browC: '#3b0764', eyes: 'normal', iris: '#7e22ce', mouth: 'lips' },
      collar(c) { const r = scallop(128, 272, 316, 26, 5); paint(c, r, '#f5f3ff'); shade(c, r, P('M200 300 H280 V380 H200 Z'), 'rgba(126,34,206,0.16)'); },
      mid(c) {
        // porcelain half mask over the right side of the face
        const m = P('M200 132 C250 130 272 170 268 204 C264 240 244 252 224 250 C210 248 202 236 200 222 Z');
        paint(c, m, '#fbfaf7'); shade(c, m, P('M240 126 H280 V256 H250 Z'), 'rgba(88,28,135,0.18)');
        paint(c, P('M214 204 Q234 190 254 204 Q234 216 214 204 Z'), '#1b0b2e', 3.5);
        c.fillStyle = '#c4b5fd'; c.fill(ell(236, 204, 4, 4));
        paint(c, diamond(238, 232, 5, 9), '#7e22ce', 2.5); stroke(c, 'M212 178 Q234 164 258 176', gold(c, 212, 164, 258, 178), 4);
        stroke(c, 'M183 204 l-9 -6', INK, 3.5);
      },
      front(c, S) {
        at(c, 96, 404, -0.3, () => {
          paint(c, rr(-5, -6, 10, 96, 5), '#3b0764'); paint(c, rr(-7, -22, 14, 18, 3), gold(c, -7, -22, 7, -4), 3.5);
          paint(c, P('M-9 -22 C-22 -60 -6 -84 0 -92 C6 -84 22 -60 9 -22 Z'), '#f9a8d4', 4);
        });
        fist(c, 100, 456, S, 0.78, 0.3);
        for (const [x, y, r] of [[62, 300, 9], [118, 276, 6], [80, 250, 5]]) sparkle(c, x, y, r, '#f9a8d4');
      },
    });
  },
  // 稅務官 — win all you like; the interest belongs to the House.
  taxman(ctx) {
    human(ctx, {
      sk: 'pale', shape: 'long', hair: { style: 'sides', c: '#3f3f46' },
      outfit: { kind: 'suit', c: '#065f46', d: '#064232', a: '#f5c23b', shirt: '#f8fafc' },
      hat: { kind: 'bowler', c: '#064e3b', a: '#022c22' },
      face: { brows: 'flat', eyes: 'narrow', iris: '#047857', mouth: 'frown', nose: 'hook', bags: true, age: true },
      mid(c) { glasses(c, false, '#1b2028'); },
      front(c, S) {
        // receipt roll + stamp
        const roll = P('M72 356 H150 V470 L137 460 L124 470 L111 460 L98 470 L85 460 L72 470 Z');
        paint(c, roll, '#fffdf5'); for (const y of [376, 392, 408, 424]) stroke(c, `M84 ${y} h${y % 32 ? 54 : 40}`, '#94a3b8', 3);
        stroke(c, 'M84 444 h54', '#dc2626', 4);
        at(c, 306, 424, 0.2, () => {
          paint(c, rr(-30, 20, 60, 22, 5), '#7f1d1d'); paint(c, P('M-12 20 C-14 -4 -10 -24 0 -24 C10 -24 14 -4 12 20 Z'), '#5b3a21'); paint(c, ell(0, -32, 17, 15), '#7c4a1e');
        });
        fist(c, 304, 468, S, 0.75, 0.1);
        paint(c, ell(248, 470, 17, 17), gold(c, 232, 454, 264, 486), 4); stroke(c, 'M248 461 v18 M243 465 h8 M244 475 h8', '#7c4a03', 2.5);
      },
    });
  },
  // 牙醫 — a dollar pulled for every card played.
  tooth(ctx) {
    human(ctx, {
      sk: 'fair', hair: { style: 'bob', c: '#231a1a' },
      outfit: { kind: 'coat', c: '#f8fafc', d: '#cbd5e1', a: '#991b1b' },
      hat: { kind: 'mirror' },
      face: { brows: 'arch', eyes: 'happy', nose: false },
      mid(c) {
        const m = P('M134 222 Q200 204 266 222 L260 270 Q200 304 140 270 Z');
        paint(c, m, '#bfe3f2'); shade(c, m, P('M214 200 H274 V304 H226 Z'), 'rgba(56,120,160,0.22)');
        for (const y of [238, 254, 270]) stroke(c, `M146 ${y} Q200 ${y - 14} 254 ${y}`, '#7fb4cc', 2.5);
        stroke(c, 'M134 224 L128 206', '#e2e8f0', 3.5); stroke(c, 'M266 224 L272 206', '#e2e8f0', 3.5);
      },
      front(c, S) {
        at(c, 302, 396, 0.25, () => {
          stroke(c, 'M-8 96 L-4 0 C-12 -24 -14 -40 -8 -52', INK, 12); stroke(c, 'M8 96 L4 0 C12 -24 14 -40 8 -52', INK, 12);
          stroke(c, 'M-8 96 L-4 0 C-12 -24 -14 -40 -8 -52', metal(c, -14, -52, 0, 96), 6); stroke(c, 'M8 96 L4 0 C12 -24 14 -40 8 -52', metal(c, 0, -52, 14, 96), 6);
          paint(c, ell(0, 2, 6, 6), '#1b2028', 2.5);
          const tooth = P('M-20 -92 C-20 -112 -6 -108 0 -102 C6 -108 20 -112 20 -92 C20 -74 12 -70 12 -50 C6 -56 4 -66 0 -66 C-4 -66 -6 -56 -12 -50 C-12 -70 -20 -74 -20 -92 Z');
          paint(c, tooth, '#fffdf5', 4); c.fillStyle = 'rgba(148,163,184,0.4)'; c.fill(P('M6 -100 C18 -106 20 -92 14 -72 C12 -84 12 -94 6 -100 Z'));
        });
        fist(c, 310, 470, S, 0.8, 0.2);
        sparkle(c, 250, 296, 10, '#ffffff'); stroke(c, 'M292 282 l-6 -14 M316 276 l2 -15 M338 288 l10 -11', '#fca5a5', 4);
      },
    });
  },
  // 鬥牛 — keep using the same move and he walks off with your wallet.
  ox(ctx) {
    const hide = '#7c2d12', dark = '#431407';
    paint(ctx, P('M30 520 C40 400 100 344 170 330 Q200 350 230 330 C300 344 360 400 370 520 Z'), hide);
    shade(ctx, P('M30 520 C40 400 100 344 170 330 Q200 350 230 330 C300 344 360 400 370 520 Z'), P('M250 320 H380 V520 H270 Z'), 'rgba(0,0,0,0.28)');
    // horns
    for (const s of [-1, 1]) at(ctx, 200, 0, 0, () => {
      ctx.scale(s, 1);
      const horn = P('M52 152 C96 150 132 116 136 54 C106 96 74 110 34 118 Z');
      paint(ctx, horn, lin(ctx, 40, 150, 136, 54, [[0, '#e7dcc4'], [0.6, '#f8f1e0'], [1, '#57534e']]));
      stroke(ctx, 'M58 140 C92 134 116 108 126 78', 'rgba(120,100,70,0.5)', 3);
    });
    for (const s of [-1, 1]) at(ctx, 200, 0, 0, () => { ctx.scale(s, 1); const ear = P('M62 176 C92 160 120 170 130 188 C108 204 82 202 60 190 Z'); paint(ctx, ear, hide); ctx.fillStyle = '#f0a58c'; ctx.fill(P('M76 182 C94 174 110 178 118 188 C104 196 90 194 76 182 Z')); });
    const hd = P('M136 150 C146 104 254 104 264 150 C278 204 262 256 242 290 C230 312 170 312 158 290 C138 256 122 204 136 150 Z');
    paint(ctx, hd, hide); shade(ctx, hd, P('M214 100 H290 V320 H228 Z'), 'rgba(0,0,0,0.26)');
    paint(ctx, P('M150 132 L164 104 L182 126 L200 96 L218 126 L236 104 L250 132 C220 150 180 150 150 132 Z'), dark, 4);
    // snout, ring, steam
    const sn = ell(200, 276, 52, 36);
    paint(ctx, sn, '#e8b49a'); shade(ctx, sn, P('M214 236 H260 V316 H226 Z'), 'rgba(124,45,18,0.3)');
    for (const x of [180, 220]) paint(ctx, ell(x, 270, 9, 11), dark, 3);
    stroke(ctx, 'M184 296 C180 332 220 332 216 296', INK, 13); stroke(ctx, 'M184 296 C180 332 220 332 216 296', gold(ctx, 184, 296, 216, 330), 7);
    for (const s of [-1, 1]) { const x = 200 + s * 76; for (const [dx, dy, r] of [[0, 0, 15], [s * 20, -10, 12], [s * 34, 4, 9]]) { ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.fill(ell(x + dx, 286 + dy, r, r * 0.8)); } }
    // glowing eyes under a heavy brow
    for (const s of [-1, 1]) { const x = 200 + s * 36; paint(ctx, ell(x, 204, 15, 11), '#fde047', 4); ctx.fillStyle = '#dc2626'; ctx.fill(ell(x, 205, 7, 7)); ctx.fillStyle = INK; ctx.fill(ell(x, 205, 3, 3)); stroke(ctx, `M${x - s * 22} 180 L${x + s * 18} 198`, INK, 9); }
    // the wallet it is about to walk off with
    at(ctx, 318, 86, 0.3, () => { paint(ctx, P('M-22 -8 C-26 26 26 26 22 -8 Z'), '#8b5a2b'); paint(ctx, P('M-16 -8 L-10 -22 H10 L16 -8 Z'), '#6e4520', 4); stroke(ctx, 'M-14 -8 H14', gold(ctx, -14, -10, 14, -6), 5); ctx.fillStyle = '#fde047'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 9); });
  },
  // 電工 — demagnetises every fancy enhancement.
  magnet(ctx) {
    human(ctx, {
      sk: 'tan', hair: { style: 'wild', c: '#1f2937' },
      outfit: { kind: 'overalls', c: '#f1f5f9', a: '#0e7490' },
      hat: { kind: 'hardhat', c: '#facc15' },
      face: { brows: 'sly', eyes: 'normal', iris: '#0e7490', mouth: 'grin', nose: 'button' },
      mid(c) { glasses(c, false, '#0e7490'); },
      front(c, S) {
        at(c, 306, 372, 0.3, () => {
          const u = 'M-34 -70 V10 C-34 58 34 58 34 10 V-70';
          stroke(c, u, INK, 37); stroke(c, u, '#dc2626', 28);
          stroke(c, 'M-34 -70 V-42', '#e5e7eb', 28); stroke(c, 'M34 -70 V-42', '#e5e7eb', 28);
          stroke(c, 'M-48 -42 h28 M20 -42 h28', INK, 3.5); stroke(c, 'M-40 -30 V8 C-40 30 -20 42 -6 44', 'rgba(255,255,255,0.45)', 5);
        });
        for (const [x, y, s] of [[236, 300, 1], [356, 268, -1], [306, 252, 1]]) paint(c, P(`M${x} ${y} l${14 * s} -34 l${6 * s} 22 l${14 * s} -6 l${-16 * s} 40 l${-4 * s} -24 Z`), '#fde047', 3.5);
        fist(c, 300, 462, S, 0.85, 0.2);
      },
    });
  },
  // 冰雕師 — freezes your Jokers one at a time.
  frost(ctx) {
    human(ctx, {
      sk: 'cold',
      outfit: { kind: 'coat', c: '#0369a1', d: '#075985', a: '#e0f2fe' },
      hat: { kind: 'furhood', a: '#f8fafc' },
      face: { brows: 'flat', browC: '#e2e8f0', eyes: 'normal', iris: '#38bdf8', mouth: 'flat' },
      mid(c) { paint(c, P('M150 150 C170 128 230 128 250 150 C232 142 168 142 150 150 Z'), '#f1f5f9', 3.5); for (const [x, y] of [[150, 232], [158, 244], [246, 236]]) { c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(ell(x, y, 2.6, 2.6)); } },
      back(c) { const h = P('M84 360 C56 190 100 56 200 52 C300 56 344 190 316 360 Z'); paint(c, h, '#0369a1'); shade(c, h, P('M214 46 H350 V364 H228 Z'), 'rgba(0,0,0,0.25)'); },
      front(c, S) {
        // a block of ice with a joker's hat frozen inside
        const ice = P('M246 372 L318 350 L366 392 L352 488 L262 494 L232 440 Z');
        c.fillStyle = lin(c, 232, 350, 366, 494, [[0, 'rgba(224,242,254,0.92)'], [0.5, 'rgba(125,211,252,0.80)'], [1, 'rgba(14,116,144,0.82)']]); c.fill(ice);
        inside(c, ice, () => { c.fillStyle = 'rgba(226,59,51,0.75)'; c.fill(P('M282 448 C276 414 298 400 312 396 C316 420 332 432 340 448 Z')); c.fillStyle = '#f5c23b'; c.fill(ell(312, 396, 7, 7)); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill(P('M250 376 L300 362 L262 470 L244 440 Z')); });
        stroke(c, ice, INK, 5); stroke(c, 'M318 350 L300 430 L352 488 M300 430 L232 440', '#e0f2fe', 3, 0.8);
        at(c, 150, 420, -0.6, () => { paint(c, rr(-7, -4, 14, 78, 6), '#7c4a1e'); paint(c, P('M-9 -4 H9 L6 -72 H-6 Z'), metal(c, -9, -72, 9, -4), 3.5); });
        fist(c, 132, 452, S, 0.8, 0.5);
        for (const [x, y, r] of [[60, 250, 10], [344, 250, 12], [90, 130, 7]]) { sparkle(c, x, y, r, '#e0f2fe'); at(c, x, y, Math.PI / 4, () => sparkle(c, 0, 0, r * 0.7, '#e0f2fe')); }
      },
    });
  },

  // ----- the five relics: the House lets them play in his place -----
  heart(ctx) {
    relicStage(ctx);
    stroke(ctx, 'M20 250 H110 L128 212 L150 296 L170 250 H230 L250 200 L274 300 L292 250 H380', '#fda4af', 5, 0.55);
    const h = P('M200 372 C104 300 78 222 96 172 C114 122 176 116 200 164 C224 116 286 122 304 172 C322 222 296 300 200 372 Z');
    paint(ctx, h, lin(ctx, 96, 120, 304, 372, [[0, '#fb7185'], [0.5, '#be123c'], [1, '#4c0519']]), 6);
    inside(ctx, h, () => {
      ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill(P('M200 164 L140 236 L200 372 Z')); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill(P('M200 164 L262 236 L200 372 Z'));
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(ell(140, 168, 22, 12, -0.6));
      for (const d of ['M200 164 L140 236 L200 372 L262 236 Z', 'M96 190 L140 236 L262 236 L304 190']) stroke(ctx, d, 'rgba(76,5,25,0.55)', 3);
    });
    // arteries
    for (const d of ['M176 138 C170 100 150 96 142 72', 'M218 136 C226 104 250 104 256 78', 'M200 150 V104']) { stroke(ctx, d, INK, 17); stroke(ctx, d, '#9f1239', 10); }
    relicEye(ctx, 200, 256, 26, '#fde047');
  },
  leaf(ctx) {
    relicStage(ctx);
    for (const [x, r] of [[110, -0.3], [290, 0.3]]) at(ctx, x, 404, r, () => { paint(ctx, rr(-26, -38, 52, 74, 7), '#fffdf5', 4); paint(ctx, rr(-18, -30, 36, 58, 4), '#b91c1c', 0); });
    const l = P('M200 70 C300 110 326 250 200 388 C74 250 100 110 200 70 Z');
    paint(ctx, l, lin(ctx, 90, 70, 310, 388, [[0, '#86efac'], [0.5, '#16a34a'], [1, '#14532d']]), 6);
    inside(ctx, l, () => { ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill(P('M200 70 C300 110 326 250 200 388 Z')); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(ell(150, 150, 14, 34, 0.5)); });
    stroke(ctx, 'M200 80 V400', '#14532d', 6);
    for (let i = 0; i < 5; i++) { const y = 140 + i * 46, w = 70 - Math.abs(i - 1.6) * 14; stroke(ctx, `M200 ${y} Q${200 - w * 0.6} ${y - 10} ${200 - w} ${y - 34}`, '#14532d', 3.5); stroke(ctx, `M200 ${y} Q${200 + w * 0.6} ${y - 10} ${200 + w} ${y - 34}`, '#14532d', 3.5); }
    // vines creeping over the cards
    for (const s of [-1, 1]) { const v = `M200 400 C${200 + s * 40} 440 ${200 + s * 100} 380 ${200 + s * 120} 420 C${200 + s * 134} 450 ${200 + s * 96} 452 ${200 + s * 104} 432`; stroke(ctx, v, INK, 11); stroke(ctx, v, '#4ade80', 6); }
    relicEye(ctx, 200, 236, 24, '#fef08a');
  },
  vessel(ctx) {
    relicStage(ctx);
    const bowl = P('M104 130 H296 C296 226 252 280 200 284 C148 280 104 226 104 130 Z');
    paint(ctx, P('M182 280 H218 L226 356 H174 Z'), gold(ctx, 174, 280, 226, 356));
    paint(ctx, ell(200, 318, 26, 14), gold(ctx, 174, 304, 226, 332));
    paint(ctx, P('M136 392 C136 362 264 362 264 392 L272 408 H128 Z'), gold(ctx, 128, 362, 272, 408));
    paint(ctx, bowl, lin(ctx, 104, 130, 296, 284, [[0, '#e9d5ff'], [0.45, '#9333ea'], [1, '#3b0764']]), 6);
    inside(ctx, bowl, () => { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(ell(140, 190, 12, 44, 0.2)); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(232, 120, 80, 180); for (const [x, y] of [[160, 244], [240, 244], [200, 262]]) ctx.fill(diamond(x, y, 7, 9)); });
    stroke(ctx, 'M104 130 H296', gold(ctx, 104, 124, 296, 136), 12); stroke(ctx, 'M104 124 H296 M104 136 H296', INK, 3);
    const liq = ell(200, 130, 86, 16); paint(ctx, liq, rad(ctx, 200, 130, 4, 86, [[0, '#020617'], [1, '#3b0764']]), 4);
    stroke(ctx, 'M150 130 C170 120 190 142 214 128 C226 122 240 126 250 132', '#c084fc', 3, 0.8);
    for (const [x, len] of [[124, 60], [278, 86], [300, 40]]) { stroke(ctx, `M${x} 136 v${len}`, '#3b0764', 9); paint(ctx, ell(x, 140 + len, 7, 10), '#3b0764', 0); }
    relicEye(ctx, 200, 204, 24, '#fde047');
  },
  acorn(ctx) {
    relicStage(ctx);
    for (let i = 0; i < 4; i++) at(ctx, 200, 240, i * (Math.PI / 2) + 0.5, () => { at(ctx, 0, -168, 0.3, () => { paint(ctx, rr(-19, -27, 38, 54, 6), '#fffdf5', 3.5); paint(ctx, rr(-12, -20, 24, 40, 3), ['#dc2626', '#2563eb', '#16a34a', '#9333ea'][i], 0); }); });
    stroke(ctx, 'M70 150 C100 90 170 60 230 70', '#fde68a', 5, 0.7); paint(ctx, P('M230 56 L258 74 L226 86 Z'), '#fde68a', 0);
    stroke(ctx, 'M330 330 C300 390 230 420 170 410', '#fde68a', 5, 0.7); paint(ctx, P('M170 424 L142 406 L174 394 Z'), '#fde68a', 0);
    const nut = P('M120 190 C120 300 170 380 200 392 C230 380 280 300 280 190 Z');
    paint(ctx, nut, lin(ctx, 120, 190, 280, 392, [[0, '#fcd34d'], [0.5, '#d97706'], [1, '#78350f']]), 6);
    inside(ctx, nut, () => { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(ell(152, 250, 12, 46, 0.15)); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(228, 180, 70, 220); });
    paint(ctx, ell(200, 392, 6, 9), '#78350f', 3);
    const cap = P('M104 196 C100 128 300 128 296 196 C260 214 140 214 104 196 Z');
    paint(ctx, cap, '#92400e', 6);
    inside(ctx, cap, () => { ctx.strokeStyle = 'rgba(69,26,3,0.6)'; ctx.lineWidth = 3; for (let i = -6; i < 10; i++) { ctx.beginPath(); ctx.moveTo(90 + i * 26, 120); ctx.lineTo(150 + i * 26, 220); ctx.stroke(); ctx.beginPath(); ctx.moveTo(150 + i * 26, 120); ctx.lineTo(90 + i * 26, 220); ctx.stroke(); } ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(230, 120, 80, 100); });
    stroke(ctx, 'M200 144 C198 120 210 106 224 100', INK, 15); stroke(ctx, 'M200 144 C198 120 210 106 224 100', '#78350f', 8);
    stroke(ctx, 'M214 216 L200 250 L222 270 L206 304', '#451a03', 4);
    relicEye(ctx, 176, 296, 22, '#fef3c7');
  },
  bell(ctx) {
    relicStage(ctx);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stroke(ctx, `M${200 + s * (128 + i * 24)} ${200 - i * 18} Q${200 + s * (156 + i * 26)} 260 ${200 + s * (128 + i * 24)} ${320 + i * 18}`, '#bae6fd', 6, 0.75 - i * 0.2);
    paint(ctx, P('M176 96 C176 60 224 60 224 96 Z'), null, 0); stroke(ctx, 'M178 100 C178 58 222 58 222 100', INK, 17); stroke(ctx, 'M178 100 C178 58 222 58 222 100', gold(ctx, 178, 60, 222, 100), 9);
    paint(ctx, ell(200, 356, 22, 22), gold(ctx, 180, 336, 220, 378));
    const b = P('M200 92 C146 92 138 170 130 250 C126 292 108 316 88 334 H312 C292 316 274 292 270 250 C262 170 254 92 200 92 Z');
    paint(ctx, b, lin(ctx, 88, 92, 312, 334, [[0, '#bae6fd'], [0.45, '#0284c7'], [1, '#0c4a6e']]), 6);
    inside(ctx, b, () => { ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill(ell(160, 190, 12, 60, 0.12)); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(238, 84, 90, 260); ctx.fillStyle = 'rgba(253,224,71,0.85)'; ctx.fillRect(80, 286, 240, 12); ctx.fillRect(120, 130, 160, 7); });
    stroke(ctx, 'M88 334 H312', INK, 13); stroke(ctx, 'M90 334 H310', gold(ctx, 90, 330, 310, 338), 7);
    relicEye(ctx, 200, 222, 26, '#fde047');
  },

  // 擲骰手 — the croupier who lets the dice decide.
  craps(ctx) {
    human(ctx, {
      sk: 'tan', shape: 'sharp', hair: { style: 'slick', c: '#2e1065', hi: 'rgba(216,180,254,0.35)' },
      outfit: { kind: 'vest', c: '#86198f', shirt: '#fdf4ff' },
      face: { brows: 'sly', eyes: 'narrow', iris: '#a21caf', mouth: 'smirk', nose: 'button' },
      collar(c) { paint(c, P('M200 338 L172 324 L172 352 Z M200 338 L228 324 L228 352 Z'), '#fde047', 3.5); paint(c, ell(200, 338, 7, 7), '#a16207', 3); },
      mid(c) {
        // green dealer's visor
        const v = P('M120 168 C150 140 250 140 280 168 L292 186 C240 168 160 168 108 186 Z');
        c.fillStyle = 'rgba(34,197,94,0.55)'; c.fill(v); paint(c, v, null, 4);
        stroke(c, 'M126 160 C160 120 240 120 274 160', '#14532d', 7);
      },
      front(c, S) {
        const die = (x, y, r, n, sc = 1) => at(c, x, y, r, () => {
          paint(c, rr(-22, -22, 44, 44, 9), lin(c, -22, -22, 22, 22, [[0, '#ffffff'], [1, '#e2e8f0']]), 4.5);
          const pts = { 3: [[-11, -11], [0, 0], [11, 11]], 5: [[-11, -11], [11, -11], [0, 0], [-11, 11], [11, 11]], 6: [[-11, -12], [11, -12], [-11, 0], [11, 0], [-11, 12], [11, 12]] }[n];
          for (const [px, py] of pts) { c.fillStyle = n === 6 ? '#c026d3' : INK; c.fill(ell(px, py, 4.5, 4.5)); }
        }, sc);
        fist(c, 312, 440, S, 0.85, -0.2);
        die(306, 392, 0.3, 5); die(346, 300, -0.5, 6, 0.9); die(92, 420, -0.2, 3, 0.8);
        stroke(c, 'M318 366 C330 344 338 330 342 322', 'rgba(255,255,255,0.65)', 3);
        sparkle(c, 362, 270, 12, '#f0abfc');
      },
    });
  },
  // 燈塔看守 — the old keeper who times every hand to the tide.
  tide(ctx) {
    human(ctx, {
      sk: 'brown', shape: 'square', hair: { style: 'sides', c: '#e5e7eb' },
      outfit: { kind: 'coat', c: '#facc15', d: '#ca8a04', a: '#0f766e' },
      hat: { kind: 'wide', c: '#facc15', a: '#a16207' },
      face: { brows: 'thick', browC: '#e5e7eb', eyes: 'narrow', iris: '#0f766e', mouth: 'flat', beard: 'full', beardC: '#f1f5f9', nose: 'broad', age: true },
      front(c, S) {
        // a storm lantern
        stroke(c, 'M98 300 C98 270 130 270 130 300', INK, 6);
        paint(c, rr(90, 300, 48, 12, 4), '#1f2937', 3.5);
        const glass = rr(94, 312, 40, 56, 8);
        paint(c, glass, rad(c, 114, 340, 2, 40, [[0, '#fffbeb'], [0.5, '#fde047'], [1, '#f59e0b']]), 4);
        for (const x of [104, 124]) stroke(c, `M${x} 314 V366`, '#1f2937', 3);
        paint(c, rr(90, 366, 48, 12, 4), '#1f2937', 3.5);
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, 114, 340, 4, 110, [[0, 'rgba(253,224,71,0.45)'], [1, 'rgba(253,224,71,0)']]); c.fillRect(0, 230, 240, 220); c.restore();
        fist(c, 114, 410, S, 0.8, 0.1);
        // the tide coming in
        const w = P('M0 452 Q25 436 50 452 T100 452 T150 452 T200 452 T250 452 T300 452 T350 452 T400 452 V500 H0 Z');
        c.fillStyle = 'rgba(20,184,166,0.62)'; c.fill(w); stroke(c, 'M0 452 Q25 436 50 452 T100 452 T150 452 T200 452 T250 452 T300 452 T350 452 T400 452', '#ccfbf1', 4);
        stroke(c, 'M260 120 L300 60 L340 120', '#99f6e4', 4, 0.5);
      },
    });
  },
  // 提線師 — every card you hold might be on one of his strings.
  puppet(ctx) {
    human(ctx, {
      sk: 'pale', shape: 'long', hair: { style: 'curly', c: '#3b0764' },
      outfit: { kind: 'suit', c: '#4a044e', d: '#2e0230', a: '#9d174d', shirt: '#fdf2f8' },
      hat: { kind: 'bowler', c: '#1f0320', a: '#9d174d' },
      face: { brows: 'arch', eyes: 'slit', mouth: 'grin', nose: 'button' },
      back(c) {
        // strings from the control bar down past him
        for (const x of [70, 130, 270, 330]) stroke(c, `M${x} 0 V500`, 'rgba(244,114,182,0.45)', 2);
      },
      front(c, S) {
        at(c, 300, 300, -0.25, () => {
          paint(c, rr(-70, -8, 140, 16, 6), lin(c, -70, 0, 70, 0, [[0, '#a16207'], [0.5, '#d97706'], [1, '#78350f']]), 4);
          paint(c, rr(-8, -60, 16, 110, 6), lin(c, -8, 0, 8, 0, [[0, '#a16207'], [1, '#78350f']]), 4);
          for (const [x, y] of [[-66, 0], [66, 0], [0, -56], [0, 46]]) { paint(c, ell(x, y, 6, 6), '#fde047', 3); stroke(c, `M${x} ${y} L${x * 0.4 - 10} 240`, '#f9a8d4', 2.5); }
        });
        fist(c, 300, 380, S, 0.85, -0.25);
        // a little card puppet dangling
        at(c, 236, 470, 0.15, () => { paint(c, rr(-22, -32, 44, 62, 6), '#fffdf5', 4); pip(c, 'H', 0, 0, 12, '#dc2626'); });
      },
    });
  },
  // 骨牌師 — an old man who has never let a chain break.
  domino(ctx) {
    human(ctx, {
      sk: 'deep', shape: 'square', hair: { style: 'bald' },
      outfit: { kind: 'turtle', c: '#334155' },
      face: { brows: 'thick', browC: '#e5e7eb', eyes: 'normal', iris: '#1e293b', mouth: 'smile', beard: 'mustache', beardC: '#e5e7eb', nose: 'broad', age: true },
      mid(c) { glasses(c, false, '#e2e8f0'); },
      back(c) {
        // a long row of falling tiles behind him
        for (let i = 0; i < 8; i++) at(c, 20 + i * 52, 330, -0.08 * i, () => { paint(c, rr(-14, -90, 28, 90, 5), i % 2 ? '#f8fafc' : '#e2e8f0', 3.5); stroke(c, 'M-14 -45 H14', INK, 3); c.fillStyle = INK; c.fill(ell(0, -66, 3.5, 3.5)); c.fill(ell(0, -22, 3.5, 3.5)); });
      },
      front(c, S) {
        at(c, 316, 360, 0.2, () => {
          paint(c, rr(-24, -50, 48, 96, 8), '#f8fafc', 4.5); stroke(c, 'M-24 -2 H24', INK, 4);
          for (const [x, y] of [[-10, -36], [10, -36], [0, -24], [-10, 14], [10, 14], [-10, 32], [10, 32]]) { c.fillStyle = INK; c.fill(ell(x, y, 4, 4)); }
        });
        fist(c, 316, 420, S, 0.85, 0.15);
      },
    });
  },
  // 指揮家 — louder, every bar.
  metronome(ctx) {
    human(ctx, {
      sk: 'fair', shape: 'sharp', hair: { style: 'wild', c: '#f8fafc' },
      outfit: { kind: 'suit', c: '#111827', d: '#030712', a: '#92400e', shirt: '#f8fafc' },
      face: { brows: 'angry', browC: '#cbd5e1', eyes: 'closed', mouth: 'teeth', nose: 'hook', age: true },
      collar(c) { paint(c, P('M200 336 L170 322 L170 350 Z M200 336 L230 322 L230 350 Z'), '#111827', 3.5); },
      back(c) {
        // the metronome on the stand behind him
        at(c, 74, 340, 0, () => {
          paint(c, P('M-40 120 L-20 -80 L20 -80 L40 120 Z'), lin(c, -40, 0, 40, 0, [[0, '#b45309'], [0.5, '#d97706'], [1, '#78350f']]), 4.5);
          stroke(c, 'M0 90 L44 -110', INK, 8); stroke(c, 'M0 90 L44 -110', '#e2e8f0', 4);
          paint(c, rr(16, -40, 22, 16, 4), '#fde047', 3.5);
        });
      },
      front(c, S) {
        stroke(c, 'M318 360 L380 190', INK, 9); stroke(c, 'M318 360 L380 190', '#fffdf5', 5);
        fist(c, 316, 390, S, 0.8, 0.35);
        for (const [x, y, sc] of [[340, 140, 1], [300, 92, 0.8]]) at(c, x, y, 0.1, () => { c.fillStyle = '#fde68a'; c.fill(ell(0, 0, 10, 7, -0.4)); stroke(c, 'M9 -2 V-40', '#fde68a', 4); stroke(c, 'M9 -40 q14 6 12 22', '#fde68a', 4); }, sc);
      },
    });
  },
  // 織網人 — she only wants you to stay a little longer.
  spider(ctx) {
    human(ctx, {
      sk: 'cold', shape: 'sharp', hair: { style: 'long', c: '#1e1b4b' },
      outfit: { kind: 'robe', c: '#4c1d95', a: '#a78bfa' },
      face: { brows: 'sly', eyes: 'slit', mouth: 'lips', nose: false },
      back(c) {
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; stroke(c, `M200 200 L${200 + Math.cos(a) * 320} ${200 + Math.sin(a) * 320}`, 'rgba(221,214,254,0.35)', 2); }
        for (const r of [70, 130, 190, 250]) { let d = ''; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2; d += `${i ? 'L' : 'M'}${200 + Math.cos(a) * r} ${200 + Math.sin(a) * r} `; } stroke(c, d, 'rgba(221,214,254,0.3)', 2); }
      },
      mid(c) { for (const x of [150, 250]) { c.fillStyle = '#c4b5fd'; c.fill(ell(x, 172, 3, 3)); } },
      front(c, S) {
        // a spider on its thread, and a card caught in the web
        stroke(c, 'M330 0 V230', '#e9d5ff', 2);
        at(c, 330, 244, 0, () => {
          for (const s of [-1, 1]) for (let k = 0; k < 4; k++) stroke(c, `M0 ${-6 + k * 5} q${s * 18} ${-10 + k * 6} ${s * 26} ${4 + k * 8}`, INK, 3);
          paint(c, ell(0, 0, 13, 15), '#1e1b4b', 3.5); paint(c, ell(0, -16, 8, 8), '#1e1b4b', 3.5);
          c.fillStyle = '#f43f5e'; c.fill(ell(-3, -17, 2, 2)); c.fill(ell(3, -17, 2, 2));
        });
        at(c, 92, 420, -0.3, () => { paint(c, rr(-28, -40, 56, 80, 7), '#fffdf5', 4); pip(c, 'S', 0, 0, 14, '#1b2028'); for (const d of ['M-34 -30 L34 30', 'M-34 20 L30 -36', 'M-20 -46 L-14 46']) stroke(c, d, 'rgba(233,213,255,0.85)', 2.5); });
        fist(c, 300, 440, S, 0.8, -0.15);
      },
    });
  },
  crown(ctx) {
    relicStage(ctx);
    const c = P('M92 360 L74 170 L140 250 L200 130 L260 250 L326 170 L308 360 Z');
    paint(ctx, c, lin(ctx, 74, 130, 326, 360, [[0, '#fef9c3'], [0.4, '#facc15'], [1, '#854d0e']]), 6);
    inside(ctx, c, () => { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(P('M92 360 L74 170 L140 250 L120 360 Z')); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(250, 120, 90, 260); });
    paint(ctx, rr(84, 330, 232, 34, 8), gold(ctx, 84, 330, 316, 364), 5);
    for (const [x, y, col] of [[74, 170, '#e11d48'], [200, 130, '#0ea5e9'], [326, 170, '#22c55e']]) paint(ctx, ell(x, y, 15, 15), rad(ctx, x - 4, y - 4, 2, 16, [[0, '#fff'], [1, col]]), 4);
    for (const x of [130, 200, 270]) paint(ctx, diamond(x, 347, 9), '#e11d48', 3);
    relicEye(ctx, 200, 270, 26, '#fde047');
  },
  looking_glass(ctx) {
    relicStage(ctx);
    const frame = ell(200, 236, 110, 150);
    paint(ctx, frame, gold(ctx, 90, 86, 310, 386), 6);
    const glass = ell(200, 236, 88, 128);
    paint(ctx, glass, lin(ctx, 112, 108, 288, 364, [[0, '#ecfeff'], [0.45, '#67e8f9'], [1, '#155e75']]), 5);
    inside(ctx, glass, () => {
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(P('M120 150 L170 110 L140 230 Z'));
      // your own jester, half of it
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#0e7490'; ctx.fill(ell(200, 250, 44, 50)); ctx.fill(P('M156 220 L134 160 L180 206 Z M244 220 L266 160 L220 206 Z')); ctx.globalAlpha = 1;
      for (const d of ['M150 120 L206 236 L176 350', 'M206 236 L280 200', 'M206 236 L262 318', 'M206 236 L130 268']) stroke(ctx, d, 'rgba(255,255,255,0.85)', 3);
    });
    for (const a of [0, 1, 2, 3, 4, 5]) { const ang = a * Math.PI / 3; paint(ctx, diamond(200 + Math.cos(ang) * 112, 236 + Math.sin(ang) * 152, 9), '#22d3ee', 3); }
    relicEye(ctx, 200, 178, 22, '#a5f3fc');
  },

  // 莊家 — he is wearing your face.
  house(ctx) {
    human(ctx, {
      shape: 'long', skinFx: { skin: '#fff6e8', skinShade: 'rgba(120,110,130,0.5)', blush: false },
      hair: { style: 'slick', c: '#0b0d12', hi: 'rgba(148,163,184,0.35)' },
      outfit: { kind: 'suit', c: '#111827', d: '#030712', a: '#e23b33', shirt: '#f8fafc', btn: '#f5c23b' },
      face: { eyes: 'none', nose: false },
      mid(c) {
        // the stolen face: same diamonds and red nose as the jester, but hollow eyes and a grin that is not his
        stroke(c, 'M132 196 C118 190 112 204 122 214', '#94a3b8', 3); stroke(c, 'M268 196 C282 190 288 204 278 214', '#94a3b8', 3);
        for (const x of [166, 234]) { paint(c, ell(x, 204, 18, 15), '#05060a', 4); c.fillStyle = '#f5c23b'; c.fill(ell(x, 205, 4.5, 4.5)); c.fillStyle = '#fff'; c.fill(ell(x - 1.5, 203.5, 1.5, 1.5)); }
        stroke(c, 'M144 180 L186 188', INK, 6); stroke(c, 'M256 180 L214 188', INK, 6);
        paint(c, diamond(160, 240, 8), '#e23b33', 2.5); paint(c, diamond(240, 240, 8), '#1877d6', 2.5);
        paint(c, ell(200, 228, 13, 13), rad(c, 195, 223, 2, 16, [[0, '#ffb3ad'], [0.45, '#ef4444'], [1, '#a31919']]), 4);
        const g = P('M158 248 Q200 270 242 248 Q236 290 200 290 Q164 290 158 248 Z');
        paint(c, g, '#fffdf5', 4.5); for (const x of [176, 192, 208, 224]) stroke(c, `M${x} 256 V288`, INK, 2.5, 0.75); stroke(c, 'M162 268 Q200 284 238 268', INK, 2.5, 0.75);
        stroke(c, 'M158 248 l-8 -8 M242 248 l8 -8', INK, 4.5);
        stroke(c, 'M200 132 V150', 'rgba(27,32,40,0.35)', 2.5); stroke(c, 'M200 290 V296', 'rgba(27,32,40,0.35)', 2.5);
      },
      front(c) {
        for (let i = 0; i < 4; i++) at(c, 306, 486, -0.55 + i * 0.3, () => {
          paint(c, rr(-22, -120, 44, 64, 6), '#fffdf5', 4);
          pip(c, ['S', 'H', 'C', 'D'][i], 0, -90, 13, i % 2 ? '#dc2626' : '#1b2028');
        });
        const glove = P('M266 500 C262 462 284 448 306 448 C334 448 350 466 346 500 Z');
        paint(c, glove, '#f8fafc'); shade(c, glove, P('M316 440 H356 V500 H326 Z'), 'rgba(100,116,139,0.3)');
        for (const x of [290, 308, 326]) stroke(c, `M${x} 456 v16`, INK, 3, 0.5);
      },
    });
  },
};

// A watching eye (used by the Watcher and, smaller, set into each relic).
function c2eye(ctx, x, y, r, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  const w = P(`M${x - r * 1.5} ${y} Q${x} ${y - r * 1.25} ${x + r * 1.5} ${y} Q${x} ${y + r * 1.25} ${x - r * 1.5} ${y} Z`);
  paint(ctx, w, '#f8fafc', Math.max(3, r * 0.12));
  inside(ctx, w, () => {
    ctx.fillStyle = rad(ctx, x, y, r * 0.1, r * 0.8, [[0, '#c7d2fe'], [0.55, '#6366f1'], [1, '#1e1b4b']]); ctx.fill(ell(x, y, r * 0.78, r * 0.78));
    ctx.fillStyle = INK; ctx.fill(ell(x, y, r * 0.34, r * 0.34));
    ctx.fillStyle = '#fff'; ctx.fill(ell(x - r * 0.28, y - r * 0.3, r * 0.16, r * 0.16));
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x - r * 1.6, y - r * 1.3, r * 3.2, r * 0.7);
  });
  ctx.restore();
}
function relicEye(ctx, x, y, r, iris) {
  const w = P(`M${x - r * 1.4} ${y} Q${x} ${y - r * 1.2} ${x + r * 1.4} ${y} Q${x} ${y + r * 1.2} ${x - r * 1.4} ${y} Z`);
  paint(ctx, w, '#0b0d12', 4);
  inside(ctx, w, () => { ctx.fillStyle = iris; ctx.fill(ell(x, y, r * 0.62, r * 0.62)); ctx.fillStyle = INK; ctx.fill(ell(x, y, r * 0.2, r * 0.62)); ctx.fillStyle = '#fff'; ctx.fill(ell(x - r * 0.24, y - r * 0.26, r * 0.13, r * 0.13)); });
}
// Rays, a stone plinth and a velvet cushion for the relics.
function relicGlow(ctx, glow) {
  ctx.save(); ctx.translate(200, 240); ctx.globalAlpha = 0.2; ctx.fillStyle = glow;
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fill(P('M-14 0 L0 -340 L14 0 Z')); }
  ctx.restore();
  ctx.fillStyle = rad(ctx, 200, 240, 20, 220, [[0, glow + 'bb'], [1, glow + '00']]); ctx.fillRect(0, 0, W, H);
}
const RELIC_GLOW = { heart: '#f43f5e', leaf: '#22c55e', vessel: '#a855f7', acorn: '#f59e0b', bell: '#38bdf8', crown: '#facc15', looking_glass: '#22d3ee' };
function relicStage(ctx) {
  paint(ctx, P('M96 440 H304 L322 500 H78 Z'), lin(ctx, 78, 0, 322, 0, [[0, '#57534e'], [0.4, '#a8a29e'], [1, '#44403c']]));
  paint(ctx, rr(84, 424, 232, 24, 6), '#d6d3d1');
  const cush = P('M112 426 C112 396 288 396 288 426 Z');
  paint(ctx, cush, '#7f1d1d'); shade(ctx, cush, P('M206 390 H296 V430 H216 Z'), 'rgba(0,0,0,0.25)');
  for (const x of [112, 288]) paint(ctx, ell(x, 424, 7, 7), gold(ctx, x - 7, 417, x + 7, 431), 3);
}

// ---------- composition ----------
function hexMix(hex, to, t) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255];
  return `rgb(${c.map((v, i) => Math.round(v + (to[i] - v) * t)).join(',')})`;
}
function seeded(str) { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296); }
function canvasOf() { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; }
function figureOf(id) {
  const cv = canvasOf(), ctx = cv.getContext('2d');
  if (ART[id]) ART[id](ctx);
  else { // the newcomers from above the clouds have paintings only: their emblem stands in, as large as life
    const ic = document.createElement('canvas'); paintBossIcon(ic, { id });
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(ic, 10, 20, 380, 380);
  }
  return cv;
}

// Things that sit behind a Boss and are not part of its silhouette.
function behind(ctx, id) {
  if (RELIC_GLOW[id]) relicGlow(ctx, RELIC_GLOW[id]);
  if (id === 'house') [['S', 72, 96], ['H', 148, 52], ['C', 252, 52], ['D', 328, 96]].forEach(([s, x, y], i) => { pip(ctx, s, x, y, 22, i === 1 ? 'rgba(239,68,68,0.55)' : 'rgba(229,231,235,0.36)'); if (i === 1) stroke(ctx, `M${x - 30} ${y + 26} L${x + 30} ${y - 26}`, '#ef4444', 6); });
}

function backdrop(ctx, id, tone) {
  const light = hexMix(tone, [255, 255, 255], 0.55);
  ctx.fillStyle = rad(ctx, 200, 190, 10, 400, [[0, hexMix(tone, [255, 255, 255], 0.12)], [0.42, hexMix(tone, [14, 12, 20], 0.62)], [1, '#0b0c12']]);
  ctx.fillRect(0, 0, W, H);
  // the Boss's own emblem, huge and faint
  const boss = BOSS_MAP[id];
  if (boss) {
    const ic = document.createElement('canvas'); paintBossIcon(ic, boss);
    ctx.save(); ctx.globalAlpha = 0.10; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(ic, -10, -40, 420, 420); ctx.restore();
  }
  // stage light from the upper left
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x0, x1, a] of [[-60, 150, 0.09], [90, 250, 0.06]]) { ctx.fillStyle = lin(ctx, 0, 0, 0, 440, [[0, `rgba(255,255,255,${a})`], [1, 'rgba(255,255,255,0)']]); ctx.fill(P(`M${x0} 0 H${x0 + 70} L${x1 + 190} 500 H${x1} Z`)); }
  // dust in the light
  const rnd = seeded(id);
  for (let i = 0; i < 18; i++) { const x = rnd() * W, y = rnd() * H * 0.92, r = 3 + rnd() * 20, a = 0.05 + rnd() * 0.10; ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, light.replace('rgb', 'rgba').replace(')', `,${a})`)], [1, light.replace('rgb', 'rgba').replace(')', ',0)')]]); ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  ctx.restore();
}

// The figure with a coloured rim light down its shadow side.
function lit(fig, tone) {
  const out = canvasOf(), o = out.getContext('2d');
  o.drawImage(fig, 0, 0);
  const rim = canvasOf(), r = rim.getContext('2d');
  r.drawImage(fig, 0, 0);
  r.globalCompositeOperation = 'source-in'; r.fillStyle = hexMix(tone, [255, 255, 255], 0.62); r.fillRect(0, 0, W, H);
  r.globalCompositeOperation = 'destination-out'; r.drawImage(fig, -5, 4); r.drawImage(fig, -5, 4);
  o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.62; o.drawImage(rim, 0, 0);
  // the lower body falls away into the dark
  o.globalAlpha = 1; o.fillStyle = lin(o, 0, 400, 0, 500, [[0, 'rgba(8,8,16,0)'], [1, 'rgba(8,8,16,0.5)']]); o.fillRect(0, 400, W, 100);
  return out;
}

// ---------- cache + public API ----------
const cache = new Map();
function master(id, kind) {
  const key = `${id}:${kind}`;
  if (cache.has(key)) return cache.get(key);
  const cv = canvasOf();
  const ctx = cv.getContext('2d');
  const boss = BOSS_MAP[id];
  const tone = !boss ? '#6b7280' : boss.color === '#111827' ? '#7f1d2d' : boss.color;
  const fig = figureOf(id);
  if (kind === 'full') {
    backdrop(ctx, id, tone);
    behind(ctx, id);
    ctx.save();
    ctx.shadowColor = hexMix(tone, [255, 255, 255], 0.35).replace('rgb', 'rgba').replace(')', ',0.6)'); ctx.shadowBlur = 30;
    ctx.drawImage(lit(fig, tone), 0, 0);
    ctx.restore();
    // vignette
    ctx.fillStyle = rad(ctx, 200, 230, 190, 400, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]);
    ctx.fillRect(0, 0, W, H);
  } else {
    // unseen: silhouette only
    const sil = canvasOf();
    const sx = sil.getContext('2d');
    sx.drawImage(fig, 0, 0);
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#0b0e13'; sx.fillRect(0, 0, W, H);
    ctx.fillStyle = rad(ctx, 200, 200, 20, 390, [[0, '#3a3340'], [0.6, '#1c1a22'], [1, '#0d0f14']]);
    ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.shadowColor = 'rgba(160,150,190,0.35)'; ctx.shadowBlur = 22; ctx.drawImage(sil, 0, 0); ctx.restore();
    ctx.fillStyle = '#5b5466'; ctx.font = '900 120px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', 200, 220);
  }
  fig.width = fig.height = 0; // the bare figure is not needed again
  cache.set(key, cv);
  return cv;
}

export const BOSS_ART_IDS = Object.keys(ART);
export function hasBossArt(id) { return !!ART[id]; }
// mode 'full': whole 400×500 portrait. mode 'avatar': square crop around the face / the relic.
export function paintBoss(canvas, id, unseen = false, mode = 'full', scale = 1, duel = false, form = '') {
  paintPortrait(canvas, unseen ? null : id, mode, scale,
    () => master(id, unseen ? 'unseen' : 'full'), [200, 200, 320], duel, form);
}

// The figure parts, for the partners drawn with the same assembler (src/partners.js).
export const figureKit = { human, fist, glasses, monocle, beard, pip, rr, at, metal, gold };
