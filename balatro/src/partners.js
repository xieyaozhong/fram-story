// The four partners who are available from the very first run. They are drawn with the same
// figure assembler as the Bosses (src/bosses.js) and registered into the partner portrait set.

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
