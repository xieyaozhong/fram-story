// Vector silhouettes and fallback art for the partners that came later: four who join when a floor is cleared, and the
// six of the younger schools. Their portraits are in portraits/; these stand in while a partner is locked or offline.

import { kit, registerCharacter } from './characters.js';
import { figureKit } from './bosses.js';

const { INK, P, ell, paint, inside, shade, lin, stroke, diamond, sparkle } = kit;
const { human, fist, glasses, beard, pip, rr, at, metal, gold } = figureKit;

// 錢伯 — forty years of ledgers; takes cash, never interest.
registerCharacter('green', '#16a34a', (ctx) => {
  human(ctx, {
    sk: 'fair', shape: 'long', hair: { style: 'slick', c: '#cbd5e1', hi: 'rgba(255,255,255,0.5)' },
    outfit: { kind: 'vest', c: '#166534', shirt: '#f8fafc', a: '#f5c23b' },
    face: { brows: 'arch', browC: '#94a3b8', eyes: 'happy', mouth: 'smile', beard: 'mustache', beardC: '#e2e8f0', nose: 'hook', age: true },
    mid(c) {
      glasses(c, false, '#a16207');
    },
    front(c, S) {
      // bookkeeper's eyeshade
      paint(c, P('M124 160 C150 126 250 126 276 160 C250 148 150 148 124 160 Z'), '#14532d');
      const brim = P('M98 172 C150 136 250 136 302 172 C250 184 150 184 98 172 Z');
      paint(c, brim, lin(c, 0, 138, 0, 184, [[0, 'rgba(134,239,172,0.92)'], [1, 'rgba(22,163,74,0.92)']]));
      shade(c, brim, P('M130 160 C170 146 224 146 258 154 C224 152 170 154 130 166 Z'), 'rgba(255,255,255,0.55)');
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fill(ell(178, 132, 22, 8, -0.3));
      // pencil behind the ear
      at(c, 276, 196, 0.5, () => { paint(c, rr(-4, -34, 8, 50, 2), '#fde047', 3); paint(c, P('M-4 16 L0 28 L4 16 Z'), '#fcd9b6', 3); paint(c, rr(-4, -40, 8, 8, 2), '#fb7185', 3); });
      // abacus
      at(c, 104, 420, -0.12, () => {
        paint(c, rr(-52, -44, 104, 88, 6), '#7c4a1e'); paint(c, rr(-44, -36, 88, 72, 3), '#fef3c7', 3.5);
        for (const [y, beads] of [[-22, [-30, -16, 20, 34]], [0, [-34, 6, 20, 34]], [22, [-34, -20, -6, 30]]]) {
          stroke(c, `M-44 ${y} H44`, '#78716c', 3);
          for (const x of beads) paint(c, ell(x, y, 7, 9), y === 0 ? '#f5c23b' : '#16a34a', 3);
        }
      });
      fist(c, 122, 470, S, 0.8, 0.3);
      // sleeve garter + a coin flipped off the thumb
      paint(c, ell(300, 372, 18, 18), gold(c, 282, 354, 318, 390), 4); stroke(c, 'M300 362 v20 M294 367 h10 M295 378 h10', '#7c4a03', 2.5);
      stroke(c, 'M300 400 Q296 420 304 440', 'rgba(255,255,255,0.5)', 3);
      sparkle(c, 330, 344, 8, '#fde047');
    },
  });
});

// 小幻 — the apprentice who slipped out of the show with two cards up his sleeve.
registerCharacter('magic', '#c026d3', (ctx) => {
  human(ctx, {
    sk: 'tan', hair: { style: 'fringe', c: '#3b1d4a', hi: 'rgba(240,171,252,0.4)' },
    outfit: { kind: 'vest', c: '#701a75', shirt: '#fdf4ff', a: '#f5c23b' },
    face: { brows: 'sly', browC: '#3b1d4a', eyes: 'normal', iris: '#c026d3', mouth: 'grin', nose: 'button', freckles: true },
    back(c) {
      // cape with a red lining
      const cape = P('M70 520 C40 440 80 350 170 326 L230 326 C320 350 360 440 330 520 Z');
      paint(c, cape, '#3b0764'); shade(c, cape, P('M110 520 C96 450 130 380 176 352 L224 352 C270 380 304 450 290 520 Z'), '#be123c');
      for (const s of [-1, 1]) paint(c, P(`M${200 + s * 30} 326 L${200 + s * 96} 300 L${200 + s * 78} 352 Z`), '#581c87');
    },
    front(c, S) {
      // a small top hat worn at an angle
      at(c, 214, 118, 0.16, () => {
        paint(c, ell(0, 22, 66, 15), '#1e1033');
        const tube = P('M-40 22 L-36 -44 Q0 -56 36 -44 L40 22 Q0 34 -40 22 Z');
        paint(c, tube, '#1e1033'); shade(c, tube, P('M8 -56 H44 V32 H14 Z'), 'rgba(0,0,0,0.3)');
        paint(c, P('M-39 6 Q0 18 39 6 L40 22 Q0 34 -40 22 Z'), '#c026d3', 4);
        c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill(ell(-20, -18, 6, 20, 0.1));
        sparkle(c, 0, 12, 7, '#fde047');
      });
      // two tarot cards fanned in one hand
      for (const [r, col] of [[-0.55, '#7c3aed'], [-0.2, '#c026d3']]) at(c, 96, 470, r, () => {
        paint(c, rr(-24, -104, 48, 70, 6), '#fef3c7', 4); paint(c, rr(-17, -97, 34, 56, 3), col, 0);
        c.fillStyle = '#fde047'; c.fill(diamond(0, -69, 8, 12));
      });
      fist(c, 100, 466, S, 0.8, 0.3);
      // wand
      at(c, 304, 392, 0.5, () => { paint(c, rr(-5, -64, 10, 112, 4), '#1e1033'); paint(c, rr(-5, -64, 10, 20, 4), '#fff', 3); });
      fist(c, 318, 432, S, 0.8, 0.2);
      for (const [x, y, r] of [[262, 316, 12], [296, 286, 7], [244, 352, 6]]) sparkle(c, x, y, r, '#fde047');
    },
  });
});

// 朵朵 — she painted every card in the tower and wants the table kept clear.
registerCharacter('painted', '#f97316', (ctx) => {
  human(ctx, {
    sk: 'fair', hair: { style: 'tail', c: '#9a3412', hi: 'rgba(253,186,116,0.5)' },
    outfit: { kind: 'apron', c: '#fff7ed', a: '#1d4ed8', pattern(c) { for (const [x, y, r, col] of [[96, 400, 10, '#f97316'], [300, 420, 12, '#22c55e'], [118, 470, 8, '#e11d48'], [286, 480, 9, '#fde047']]) { c.fillStyle = col; c.fill(ell(x, y, r, r * 0.8)); } } },
    hat: { kind: 'beret', c: '#f97316', a: '#c2410c' },
    face: { brows: 'arch', browC: '#7c2d12', eyes: 'normal', iris: '#16a34a', mouth: 'smile', nose: 'button', freckles: true },
    mid(c) {
      c.fillStyle = '#38bdf8'; c.fill(ell(150, 244, 10, 6, -0.4)); c.fillStyle = '#f97316'; c.fill(ell(246, 250, 7, 4, 0.3));
      // fringe
      paint(c, P('M130 190 C126 140 190 132 214 150 C196 156 176 170 168 190 C160 176 146 176 130 190 Z'), '#9a3412', 4);
    },
    front(c, S) {
      // apron splashes
      for (const [x, y, r, col] of [[176, 440, 9, '#e11d48'], [226, 500, 8, '#fde047'], [200, 420, 6, '#22c55e']]) { c.fillStyle = col; c.fill(ell(x, y, r, r * 0.85)); }
      // palette
      at(c, 96, 440, -0.2, () => {
        const pal = P('M-50 0 C-50 -40 50 -44 54 -4 C56 26 30 40 6 36 C-6 34 -8 22 -20 22 C-38 22 -50 18 -50 0 Z');
        paint(c, pal, '#d6a756'); shade(c, pal, P('M10 -44 H60 V40 H20 Z'), 'rgba(0,0,0,0.15)');
        paint(c, ell(-26, 4, 8, 7), '#3f2a14', 3);
        for (const [x, y, col] of [[-28, -18, '#e11d48'], [-6, -26, '#f97316'], [18, -24, '#fde047'], [36, -8, '#22c55e'], [32, 14, '#38bdf8']]) paint(c, ell(x, y, 9, 8), col, 3);
      });
      // brush
      at(c, 306, 396, 0.45, () => {
        paint(c, rr(-5, -30, 10, 110, 4), '#92400e'); paint(c, rr(-7, -46, 14, 18, 2), metal(c, -7, -46, 7, -28), 3.5);
        paint(c, P('M-8 -46 C-12 -70 -4 -84 0 -92 C4 -84 12 -70 8 -46 Z'), '#e11d48', 4);
      });
      fist(c, 318, 440, S, 0.8, 0.2);
      c.fillStyle = '#e11d48'; c.fill(ell(262, 300, 5, 7)); c.fill(ell(254, 322, 3, 4));
    },
  });
});

// 夜鴉 — night-shift croupier: one more seat at her table, one fewer hand.
registerCharacter('black', '#475569', (ctx) => {
  human(ctx, {
    sk: 'pale', shape: 'sharp', hair: { style: 'bob', c: '#0f172a', hi: 'rgba(129,140,248,0.45)' },
    outfit: { kind: 'suit', c: '#1e293b', d: '#0b1120', a: '#94a3b8', shirt: '#e2e8f0', btn: '#94a3b8', sq: '#818cf8' },
    face: { brows: 'flat', browC: '#0f172a', eyes: 'narrow', iris: '#818cf8', mouth: 'lips', nose: 'button' },
    back(c) {
      // a crescent moon behind her shoulder
      const moon = new Path2D(); moon.arc(318, 110, 46, 0, Math.PI * 2);
      c.save(); c.globalAlpha = 0.9; paint(c, moon, '#e2e8f0', 4); c.restore();
      c.fillStyle = '#334155'; c.fill(ell(336, 100, 40, 42));
      for (const [x, y, r] of [[70, 90, 8], [112, 150, 5], [340, 220, 6]]) sparkle(c, x, y, r, '#c7d2fe');
    },
    mid(c) {
      c.fillStyle = INK; c.fill(ell(222, 250, 2.6, 2.6));
      // feather tucked into her hair
      at(c, 262, 150, 0.6, () => { const f = P('M0 30 C-16 0 -12 -40 0 -62 C12 -40 16 0 0 30 Z'); paint(c, f, '#1e1b4b', 4); stroke(c, 'M0 30 V-56', '#818cf8', 2.5); for (const y of [-36, -18, 0]) { stroke(c, `M0 ${y} l-8 8`, '#818cf8', 2, 0.7); stroke(c, `M0 ${y} l8 8`, '#818cf8', 2, 0.7); } });
      for (const x of [130, 270]) { stroke(c, ell(x, 252, 9, 9), INK, 6); stroke(c, ell(x, 252, 9, 9), metal(c, x - 9, 243, x + 9, 261), 3); }
    },
    front(c, S) {
      for (let i = 0; i < 4; i++) at(c, 300, 486, -0.6 + i * 0.3, () => {
        paint(c, rr(-22, -118, 44, 62, 6), '#f8fafc', 4); paint(c, rr(-16, -112, 32, 50, 3), '#1e293b', 0);
        pip(c, 'S', 0, -87, 9, '#818cf8');
      });
      fist(c, 300, 474, S, 0.82, 0);
    },
  });
});

// ---------- the six of the younger schools ----------
// shoulders in a coat, wide enough to leave the frame
const coat = (ctx, c, y = 372) => { const p = P(`M34 520 C40 ${y + 66} 92 ${y + 12} 168 ${y} L232 ${y} C308 ${y + 12} 360 ${y + 66} 366 520 Z`); paint(ctx, p, c); shade(ctx, p, P(`M232 ${y} C308 ${y + 12} 380 ${y + 66} 380 520 L250 520 Z`), 'rgba(0,0,0,0.22)'); };

// 雙雙 — one string once held them both.
registerCharacter('twin', '#ec4899', (ctx) => {
  for (const [x, hair, dress, bow, s] of [[112, '#1b1620', '#be185d', '#2a2030', 1], [288, '#efeaf2', '#241c2b', '#ec4899', -1]]) {
    paint(ctx, P(`M${x - 74} 520 C${x - 78} 420 ${x - 62} 344 ${x} 336 C${x + 62} 344 ${x + 78} 420 ${x + 74} 520 Z`), dress);
    for (let i = 0; i < 4; i++) paint(ctx, ell(x, 372 + i * 34, 6, 6), '#e6b64c', 2.5);
    paint(ctx, rr(x - 13, 262, 26, 46, 8), '#f6d8cf', 4);
    paint(ctx, P(`M${x - 62} 300 L${x + 62} 300 L${x + 74} 330 l-18 -8 l-14 14 l-18 -12 l-24 14 l-24 -14 l-18 12 l-14 -14 l-18 8 Z`), '#fff6f2', 4);
    paint(ctx, P(`M${x - 84} 268 C${x - 104} 60 ${x + 104} 60 ${x + 84} 268 Z`), hair);
    paint(ctx, P(`M${x - 62} 152 H${x + 62} C${x + 70} 236 ${x + 34} 276 ${x} 276 C${x - 34} 276 ${x - 70} 236 ${x - 62} 152 Z`), '#fff3ee', 4);
    ctx.fillStyle = 'rgba(255,92,120,0.5)'; ctx.fill(ell(x - 38, 226, 13, 8)); ctx.fill(ell(x + 38, 226, 13, 8));
    paint(ctx, ell(x - s * 26, 200, 13, 16), '#ec2878', 4); ctx.fillStyle = '#fff'; ctx.fill(ell(x - s * 26 - 4, 194, 5, 5));
    stroke(ctx, `M${x + s * 26 - 15} 204 Q${x + s * 26} 188 ${x + s * 26 + 15} 204`, INK, 5); stroke(ctx, `M${x - 7} 246 Q${x} 253 ${x + 7} 246`, '#c4163e', 5);
    at(ctx, x - s * 58, 112, s * -0.3, () => { paint(ctx, P('M0 0 L-32 -20 L-32 20 Z'), bow, 4); paint(ctx, P('M0 0 L32 -20 L32 20 Z'), bow, 4); paint(ctx, ell(0, 0, 8, 8), '#e6b64c', 3); });
  }
});

// 阿轟 — his fuse was never cut short.
registerCharacter('powder', '#dc2626', (ctx) => {
  coat(ctx, '#3a241c'); paint(ctx, P('M110 330 C130 300 270 300 290 330 C296 360 260 378 200 376 C140 378 104 360 110 330 Z'), '#b3121d');
  stroke(ctx, 'M216 92 C222 52 262 30 300 62', INK, 17); stroke(ctx, 'M216 92 C222 52 262 30 300 62', '#c9a874', 9); sparkle(ctx, 306, 60, 32, '#ff8a1e'); sparkle(ctx, 306, 60, 19, '#fff3b0');
  paint(ctx, rr(184, 78, 60, 34, 6), '#5d5a5e'); const ball = ell(200, 204, 112, 110); paint(ctx, ball, '#1b1b21'); shade(ctx, ball, ell(154, 148, 40, 24, -0.6), 'rgba(255,255,255,0.22)');
  stroke(ctx, 'M94 168 Q200 112 306 168', '#4a2a1a', 20); for (const x of [162, 238]) paint(ctx, ell(x, 142, 27, 24), '#b98328'), paint(ctx, ell(x, 142, 17, 15), '#ff9a2e', 3);
  for (const s of [-1, 1]) { paint(ctx, P(`M${200 + s * 10} 198 L${200 + s * 66} 178 C${200 + s * 72} 224 ${200 + s * 24} 232 ${200 + s * 10} 198 Z`), '#ffc24a', 3); paint(ctx, ell(200 + s * 34, 204, 8, 11), INK, 0); }
  paint(ctx, P('M140 236 Q200 254 260 236 C250 294 150 294 140 236 Z'), '#ffe39a', 4); stroke(ctx, 'M164 246 V278 M188 250 V286 M212 250 V286 M236 246 V278 M146 262 Q200 276 254 262', '#4a1a0a', 3);
});

// 望舒 — the night in a hood, the moon for a face.
registerCharacter('moon', '#a5b4fc', (ctx) => {
  coat(ctx, '#1b2259', 356); paint(ctx, P('M200 34 C96 48 62 160 84 262 C92 316 112 356 200 366 C288 356 308 316 316 262 C338 160 304 48 200 34 Z'), '#1f2766');
  for (const [x, y, r] of [[92, 150, 6], [118, 86, 5], [306, 130, 6], [282, 78, 5], [90, 250, 5], [312, 250, 5]]) sparkle(ctx, x, y, r, '#dfe6ff');
  const f = ell(204, 206, 98, 100); paint(ctx, f, '#f7f0dc'); inside(ctx, f, () => { ctx.fillStyle = 'rgba(160,150,140,0.28)'; for (const [x, y, r] of [[136, 150, 17], [272, 138, 14], [250, 290, 20], [142, 274, 15], [206, 120, 10]]) ctx.fill(ell(x, y, r, r)); });
  paint(ctx, P('M200 98 C150 106 112 152 108 232 C104 300 118 344 96 392 C148 372 138 300 134 246 C132 178 156 132 200 98 Z'), '#d5d8f6', 4); paint(ctx, P('M204 98 C254 106 294 152 298 232 C302 300 288 344 310 392 C260 372 268 300 272 246 C274 178 250 132 204 98 Z'), '#d5d8f6', 4);
  for (const s of [-1, 1]) { stroke(ctx, `M${204 + s * 16} 204 Q${204 + s * 36} 220 ${204 + s * 56} 204`, '#2c2a5c', 5); stroke(ctx, `M${204 + s * 24} 212 l${s * -2} 9 M${204 + s * 38} 215 l${s * 2} 9 M${204 + s * 50} 210 l${s * 6} 8`, '#2c2a5c', 3); ctx.fillStyle = 'rgba(255,126,140,0.45)'; ctx.fill(ell(204 + s * 46, 238, 14, 8)); }
  stroke(ctx, 'M190 258 Q204 268 218 258', '#ce4262', 5); at(ctx, 200, 66, 0, () => { paint(ctx, P('M-26 -14 A27 27 0 1 0 26 -14 A22 22 0 1 1 -26 -14 Z'), '#dfe5f5', 4); });
});

// 阿伏 — what is left over goes into his stomach.
registerCharacter('volt', '#06b6d4', (ctx) => {
  coat(ctx, '#d99a1d'); paint(ctx, P('M130 520 L138 394 L164 394 L164 376 H236 L236 394 L262 394 L270 520 Z'), '#0e6d84');
  paint(ctx, rr(150, 436, 100, 44, 7), '#20272e', 4); for (let i = 0; i < 5; i++) paint(ctx, rr(158 + i * 11, 443, 8, 30, 2), '#4cf0ff', 0);
  for (let i = 0; i < 5; i++) paint(ctx, rr(154, 300 + i * 14, 92, 15, 7), '#c9963a', 4);
  const g = P('M200 50 C132 50 92 98 92 156 C92 222 152 252 156 306 H244 C248 252 308 222 308 156 C308 98 268 50 200 50 Z'); paint(ctx, g, '#fbeec6'); shade(ctx, g, ell(140, 118, 16, 34, 0.5), 'rgba(255,255,255,0.8)');
  stroke(ctx, 'M134 150 Q154 112 174 150 M226 150 Q246 112 266 150 M146 190 Q200 240 254 190', '#ff9d1e', 10); paint(ctx, P('M108 88 C112 40 214 26 222 66 C190 62 140 72 108 88 Z'), '#0f5d70');
});

// 磐爺 — a hundred years at the gate.
registerCharacter('rock', '#b8a98f', (ctx) => {
  coat(ctx, '#a89f92', 340); stroke(ctx, 'M128 372 L214 520 M276 366 L180 470', '#6e675d', 9);
  paint(ctx, rr(262, 124, 126, 18, 5), '#8b8377'); const f = P('M118 170 C112 262 146 300 200 304 C254 300 288 262 282 170 Z'); paint(ctx, f, '#c3b9a9'); paint(ctx, ell(112, 222, 11, 32), '#b9afa0'); paint(ctx, ell(288, 222, 11, 32), '#b9afa0');
  paint(ctx, rr(146, 72, 108, 66, 12), '#9c9385'); paint(ctx, rr(122, 116, 156, 48, 12), '#a89f92'); paint(ctx, rr(106, 156, 188, 18, 8), '#8b8377'); ctx.fillStyle = '#6f9132'; ctx.fill(rr(126, 114, 92, 8, 4)); ctx.fill(rr(150, 70, 50, 8, 4));
  for (const s of [-1, 1]) { stroke(ctx, `M${200 + s * 18} 200 Q${200 + s * 48} 180 ${200 + s * 74} 222`, '#e5ddcf', 11); stroke(ctx, `M${200 + s * 22} 222 Q${200 + s * 40} 212 ${200 + s * 58} 222`, INK, 5); paint(ctx, ell(200 + s * 40, 224, 7, 4), '#ffb52e', 0); }
  paint(ctx, P('M192 214 L184 250 Q200 262 216 250 L208 214 Z'), '#cfc5b5', 4); paint(ctx, P('M134 262 C160 250 240 250 266 262 C268 336 232 400 206 436 C176 396 134 330 134 262 Z'), '#d2c8b8'); stroke(ctx, 'M166 282 Q172 340 196 396 M200 276 V416 M234 282 Q228 340 212 396', '#8b8377', 4);
  stroke(ctx, 'M300 380 L322 410 L312 440 L336 474 M110 430 L96 456 L112 486', '#ffb52e', 4);
});

// 小九 — this one can still be used.
registerCharacter('nine', '#84cc16', (ctx) => {
  coat(ctx, '#4b2a7a', 348); for (const s of [-1, 1]) paint(ctx, P(`M${200 + s * 36} 392 L${200 + s * 104} 300 L${200 + s * 118} 346 L${200 + s * 74} 410 Z`), '#5c8f22');
  for (const s of [-1, 1]) { paint(ctx, P(`M${200 + s * 20} 128 L${200 + s * 74} 62 L${200 + s * 96} 170 Z`), '#1b1c26'); paint(ctx, P(`M${200 + s * 46} 126 L${200 + s * 70} 88 L${200 + s * 82} 146 Z`), '#3b3d52', 0); }
  const h = P('M100 206 C96 128 148 108 200 110 C252 108 304 128 300 206 L322 246 L296 252 L304 282 L270 276 C246 308 154 308 130 276 L96 282 L104 252 L78 246 Z'); paint(ctx, h, '#1b1c26'); for (const s of [-1, 1]) { paint(ctx, ell(200 + s * 46, 200, 31, 29), '#a3e635'); paint(ctx, ell(200 + s * 46, 200, 6, 23), '#06080a', 0); ctx.fillStyle = '#fff'; ctx.fill(ell(200 + s * 46 - 9, 188, 6, 6)); for (const k of [-10, 2, 14]) stroke(ctx, `M${200 + s * 34} ${250 + k * 0.5} L${200 + s * 136} ${236 + k}`, '#f4f6ff', 2.5); }
  paint(ctx, P('M188 232 H212 L200 246 Z'), '#d98a94', 3); paint(ctx, rr(164, 264, 72, 102, 7), '#faf7ee', 4); ctx.fillStyle = '#1b1f26'; for (const [x, y] of [[200, 302], [189, 319], [211, 319]]) ctx.fill(ell(x, y, 11, 11)); ctx.fill(P('M200 312 L192 340 H208 Z')); paint(ctx, ell(200, 400, 17, 17), '#e6b64c', 4);
  for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375, x = 200 + Math.sin(a) * 158, y = 210 - Math.cos(a) * 150; at(ctx, x, y, 0, () => { ctx.fillStyle = '#8dff4a'; ctx.fill(P('M0 -17 C10 -4 9 9 0 9 C-9 9 -10 -4 0 -17 Z')); ctx.fillStyle = '#f2ffd0'; ctx.fill(ell(0, 2, 4, 5)); }); }
});
