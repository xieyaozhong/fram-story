// Crisp original procedural Canvas card illustrations (rendered at 2x 176x244):
// Playing cards (with authentic pip layouts & stylized J/Q/K court portraits),
// 63 distinct Joker illustrations, 30 Boss emblems, card backs, Planet cards, Tarot cards, Vouchers & Booster Packs.

import { RANK_LABEL, SUIT_INFO, HANDS, RARITY_INFO } from './data.js';

const W = 176, H = 244;

function getSuitColor(suit, highContrast = false) {
  if (highContrast) {
    return { S: '#1e2230', H: '#f02849', C: '#15803d', D: '#147df5' }[suit] || '#222';
  }
  return { S: '#242a38', H: '#e53935', C: '#1c4c4e', D: '#f06529' }[suit] || '#222';
}

function drawSuit(ctx, suit, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  if (suit === 'H') {
    ctx.moveTo(0, r * 0.92);
    ctx.bezierCurveTo(-r * 1.15, r * 0.25, -r * 1.1, -r * 0.85, 0, -r * 0.28);
    ctx.bezierCurveTo(r * 1.1, -r * 0.85, r * 1.15, r * 0.25, 0, r * 0.92);
    ctx.fill();
  } else if (suit === 'D') {
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.28, -r * 0.28, r * 0.86, 0);
    ctx.quadraticCurveTo(r * 0.28, r * 0.28, 0, r);
    ctx.quadraticCurveTo(-r * 0.28, r * 0.28, -r * 0.86, 0);
    ctx.quadraticCurveTo(-r * 0.28, -r * 0.28, 0, -r);
    ctx.fill();
  } else if (suit === 'S') {
    ctx.moveTo(0, -r * 0.98);
    ctx.bezierCurveTo(r * 1.12, -r * 0.2, r * 1.08, r * 0.72, 0, r * 0.28);
    ctx.bezierCurveTo(-r * 1.08, r * 0.72, -r * 1.12, -r * 0.2, 0, -r * 0.98);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.15);
    ctx.lineTo(r * 0.42, r * 0.95);
    ctx.lineTo(-r * 0.42, r * 0.95);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.arc(0, -r * 0.38, r * 0.46, 0, Math.PI * 2);
    ctx.arc(-r * 0.46, r * 0.16, r * 0.45, 0, Math.PI * 2);
    ctx.arc(r * 0.46, r * 0.16, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.05);
    ctx.lineTo(r * 0.42, r * 0.95);
    ctx.lineTo(-r * 0.42, r * 0.95);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawJesterFace(ctx, cx, cy, s, c1, c2, mood = 'happy', skin = '#fff6e8') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // 3-prong jester cap
  const prongs = [
    { x: -46, y: -38, cpx: -34, cpy: -72, col: c1, bell: '#f5c23b' },
    { x: 46,  y: -38, cpx: 34,  cpy: -72, col: c2, bell: '#f5c23b' },
    { x: 0,   y: -76, cpx: 4,   cpy: -68, col: c1, bell: '#ffffff' },
  ];
  for (const p of prongs) {
    ctx.fillStyle = p.col; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, -22); ctx.quadraticCurveTo(p.cpx, p.cpy, p.x, p.y);
    ctx.quadraticCurveTo(p.cpx * 0.45, p.cpy + 24, 18, -22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.bell;
    ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Ruffled collar
  ctx.fillStyle = c2; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 30); ctx.lineTo(-24, 58); ctx.lineTo(-8, 36);
  ctx.lineTo(0, 62); ctx.lineTo(8, 36); ctx.lineTo(24, 58); ctx.lineTo(42, 30);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Head
  ctx.fillStyle = skin; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Cap brim band
  ctx.fillStyle = '#f5c23b';
  ctx.beginPath(); ctx.ellipse(0, -24, 35, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Painted cheek diamonds
  ctx.fillStyle = c1;
  drawSuit(ctx, 'D', -16, 8, 7, c1);
  drawSuit(ctx, 'D', 16, 8, 7, c2);
  // Eyes
  ctx.fillStyle = '#1b2028';
  ctx.beginPath(); ctx.ellipse(-13, -6, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.ellipse(13, -6, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-11, -8, 2.2, 0, Math.PI * 2); ctx.arc(15, -8, 2.2, 0, Math.PI * 2); ctx.fill();
  // Brows
  if (mood === 'angry') {
    ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(-6, -10); ctx.moveTo(22, -16); ctx.lineTo(6, -10); ctx.stroke();
  }
  // Clown nose
  ctx.fillStyle = c1; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 3, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Smile
  ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'angry') ctx.arc(0, 26, 14, Math.PI * 1.15, Math.PI * 1.85);
  else if (mood === 'flat') { ctx.moveTo(-11, 20); ctx.lineTo(11, 20); }
  else if (mood === 'smug') { ctx.moveTo(-14, 18); ctx.quadraticCurveTo(4, 28, 18, 13); }
  else ctx.arc(0, 12, 16, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.restore();
}

const PIP_POS = {
  2: [[0.5, 0.24], [0.5, 0.76]],
  3: [[0.5, 0.22], [0.5, 0.5], [0.5, 0.78]],
  4: [[0.34, 0.24], [0.66, 0.24], [0.34, 0.76], [0.66, 0.76]],
  5: [[0.34, 0.24], [0.66, 0.24], [0.5, 0.5], [0.34, 0.76], [0.66, 0.76]],
  6: [[0.34, 0.22], [0.66, 0.22], [0.34, 0.5], [0.66, 0.5], [0.34, 0.78], [0.66, 0.78]],
  7: [[0.34, 0.22], [0.66, 0.22], [0.5, 0.36], [0.34, 0.5], [0.66, 0.5], [0.34, 0.78], [0.66, 0.78]],
  8: [[0.34, 0.22], [0.66, 0.22], [0.5, 0.36], [0.34, 0.5], [0.66, 0.5], [0.5, 0.64], [0.34, 0.78], [0.66, 0.78]],
  9: [[0.33, 0.2], [0.67, 0.2], [0.33, 0.4], [0.67, 0.4], [0.5, 0.5], [0.33, 0.6], [0.67, 0.6], [0.33, 0.8], [0.67, 0.8]],
  10: [[0.33, 0.2], [0.67, 0.2], [0.5, 0.31], [0.33, 0.41], [0.67, 0.41], [0.33, 0.59], [0.67, 0.59], [0.5, 0.69], [0.33, 0.8], [0.67, 0.8]],
};

export function paintPlayingCard(canvas, card, highContrast = false) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  if (card.enh === 'stone') { paintStoneFace(ctx); return; }
  const col = getSuitColor(card.suit, highContrast);
  const lbl = RANK_LABEL[card.rank];

  // Subtle decorative inner border
  ctx.strokeStyle = 'rgba(36, 42, 56, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  // Corner rank & suit (top-left & bottom-right)
  ctx.fillStyle = col;
  ctx.font = `900 ${card.rank === 10 ? 32 : 36}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(lbl, 27, 12);
  drawSuit(ctx, card.suit, 27, 60, 11, col);

  ctx.save();
  ctx.translate(W - 27, H - 12);
  ctx.rotate(Math.PI);
  ctx.fillText(lbl, 0, 0);
  drawSuit(ctx, card.suit, 0, 48, 11, col);
  ctx.restore();

  // Center illustration
  if (card.rank === 14) {
    // Ornate Ace emblem
    ctx.save();
    ctx.strokeStyle = col; ctx.globalAlpha = 0.22; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    drawSuit(ctx, card.suit, W / 2, H / 2, 40, col);
    if (card.suit === 'S') {
      ctx.fillStyle = '#f5c23b';
      drawSuit(ctx, 'D', W / 2, H / 2 - 4, 10, '#f5c23b');
    }
  } else if (card.rank >= 11) {
    // Stylized royal court frame (J/Q/K)
    ctx.fillStyle = col; ctx.globalAlpha = 0.12;
    ctx.fillRect(36, 36, W - 72, H - 72);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = col; ctx.lineWidth = 3.5;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    // Gold crown / hat
    const crownY = 92;
    ctx.fillStyle = '#f5c23b'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    if (card.rank === 13) { // King
      ctx.moveTo(58, crownY); ctx.lineTo(54, crownY - 28); ctx.lineTo(74, crownY - 14);
      ctx.lineTo(88, crownY - 34); ctx.lineTo(102, crownY - 14); ctx.lineTo(122, crownY - 28); ctx.lineTo(118, crownY);
    } else if (card.rank === 12) { // Queen
      ctx.moveTo(60, crownY); ctx.lineTo(62, crownY - 24); ctx.lineTo(78, crownY - 12);
      ctx.lineTo(88, crownY - 32); ctx.lineTo(98, crownY - 12); ctx.lineTo(114, crownY - 24); ctx.lineTo(116, crownY);
    } else { // Jack plumed beret
      ctx.fillStyle = col;
      ctx.ellipse(88, crownY - 12, 34, 16, -0.15, 0, Math.PI * 2);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Royal face
    ctx.fillStyle = '#ffe9cc'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(88, 122, 26, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b2028';
    ctx.beginPath(); ctx.arc(78, 118, 4, 0, Math.PI * 2); ctx.arc(98, 118, 4, 0, Math.PI * 2); ctx.fill();
    if (card.rank === 13) {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(88, 144, 22, 13, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(88, 129, 9, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    // Robe with suit crest
    ctx.fillStyle = col; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(46, 206); ctx.quadraticCurveTo(88, 148, 130, 206); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawSuit(ctx, card.suit, 88, 184, 14, '#fff8dc');
  } else {
    const pts = PIP_POS[card.rank] || [];
    const r = card.rank >= 9 ? 15 : card.rank >= 6 ? 17 : 19;
    for (const [nx, ny] of pts) {
      ctx.save();
      ctx.translate(nx * W, ny * H);
      if (ny > 0.58) ctx.rotate(Math.PI);
      drawSuit(ctx, card.suit, 0, 0, r, col);
      ctx.restore();
    }
  }

  // Enhancement micro-tag at top-right if enhanced
  if (card.enh) {
    const badge = { bonus:'+C', mult:'+M', wild:'★', glass:'×2', steel:'×1.5', gold:'$', lucky:'♣' }[card.enh] || '';
    const bcol = { bonus:'#009dff', mult:'#fe5f55', wild:'#9b5de5', glass:'#0284c7', steel:'#475569', gold:'#ca8a04', lucky:'#16a34a' }[card.enh];
    ctx.fillStyle = bcol; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W - 46, 12, 34, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 13px "Fredoka", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(badge, W - 29, 23);
  }
}

export function paintJokerCard(canvas, def) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = def.bg || '#f5f0e1';
  ctx.fillRect(0, 0, W, H);

  // Subtle retro diagonal pinstripe or sunburst
  ctx.save();
  ctx.strokeStyle = def.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 6;
  for (let i = -H; i < W + H; i += 22) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke();
  }
  ctx.restore();

  // Inner ornate frame
  ctx.strokeStyle = def.ac; ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  if (def.rarity === 'legendary') {
    ctx.strokeStyle = '#f5c23b'; ctx.lineWidth = 2.5; ctx.strokeRect(17, 17, W - 34, H - 34);
    for (const [x, y] of [[26, 26], [W - 26, 26], [26, H - 62], [W - 26, H - 62]]) drawSuit(ctx, 'D', x, y, 7, '#f5c23b');
  }

  // Custom emblem/portrait per Joker archetype
  const id = def.id;
  const cx = W / 2, cy = 112;
  if (['joker','jolly','zany','mad','crazy','droll','sly','crafty'].includes(id)) {
    drawJesterFace(ctx, cx, cy, 0.92, def.ac, def.ac2, id === 'mad' ? 'angry' : id === 'droll' || id === 'sly' ? 'smug' : 'happy');
  } else if (['greedy','lusty','wrathful','gluttonous'].includes(id)) {
    const suit = { greedy:'D', lusty:'H', wrathful:'S', gluttonous:'C' }[id];
    drawSuit(ctx, suit, cx, cy - 12, 54, def.ac);
    drawJesterFace(ctx, cx, cy + 4, 0.56, def.ac, def.ac2, id === 'wrathful' ? 'angry' : 'happy');
  } else if (id === 'half') {
    drawJesterFace(ctx, cx, cy - 16, 0.85, def.ac, def.ac2, 'happy');
    // Jagged torn bottom illusion
    ctx.fillStyle = '#1f2937';
    ctx.beginPath(); ctx.moveTo(10, 152);
    for (let x = 10; x <= W - 10; x += 22) ctx.lineTo(x, 152 + ((x / 22) % 2 ? 18 : -4));
    ctx.lineTo(W - 10, H - 10); ctx.lineTo(10, H - 10); ctx.closePath(); ctx.fill();
  } else if (id === 'banner') {
    ctx.fillStyle = '#78350f'; ctx.fillRect(cx - 5, 36, 10, 148);
    ctx.fillStyle = def.ac; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + 5, 44); ctx.lineTo(148, 72); ctx.lineTo(cx + 5, 104); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = def.ac2; ctx.beginPath(); ctx.arc(cx, 34, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (id === 'mystic') {
    ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(cx, 88, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#581c87'; ctx.beginPath(); ctx.moveTo(20, 180); ctx.lineTo(cx, 72); ctx.lineTo(W - 20, 180); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(cx, 72); ctx.lineTo(cx - 20, 112); ctx.lineTo(cx - 6, 104); ctx.lineTo(cx + 8, 116); ctx.lineTo(cx + 20, 110); ctx.closePath(); ctx.fill();
  } else if (id === 'ice_cream') {
    ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 32, 116); ctx.lineTo(cx, 182); ctx.lineTo(cx + 32, 116); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(cx, 104, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx, 74, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cx, 48, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (id === 'popcorn') {
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
    for (const [px, py, r] of [[-26,-26,18],[0,-36,20],[26,-24,18],[-14,-12,18],[14,-10,18]]) {
      ctx.beginPath(); ctx.arc(cx + px, 108 + py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 42, 104); ctx.lineTo(cx - 30, 180); ctx.lineTo(cx + 30, 180); ctx.lineTo(cx + 42, 104); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - 10, 106, 20, 72);
  } else if (id === 'gros_michel' || id === 'cavendish') {
    ctx.strokeStyle = '#713f12'; ctx.fillStyle = id === 'cavendish' ? '#facc15' : '#fde047'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + 12, cy - 10, 56, 0.5, Math.PI * 0.98);
    ctx.quadraticCurveTo(cx - 10, cy + 56, cx + 60, cy + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b2028'; ctx.font = '900 28px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(id === 'cavendish' ? '×3!' : '+15', cx + 10, cy - 16);
  } else if (id === 'photograph') {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4;
    ctx.fillRect(cx - 50, 44, 100, 128); ctx.strokeRect(cx - 50, 44, 100, 128);
    ctx.fillStyle = '#d6c7b2'; ctx.fillRect(cx - 40, 54, 80, 82);
    drawJesterFace(ctx, cx, 104, 0.58, '#b45309', '#78350f', 'happy', '#f5e6d3');
  } else if (id === 'chad') {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4;
    ctx.fillRect(cx - 46, 48, 92, 124); ctx.strokeRect(cx - 46, 48, 92, 124);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? '#16a34a' : '#cbd5e1';
      ctx.beginPath(); ctx.arc(cx - 22, 78 + i * 32, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.fillRect(cx - 2, 73 + i * 32, 36, 10);
    }
  } else if (id === 'blueprint') {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5;
    for (let x = 20; x < W - 20; x += 16) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 50); ctx.stroke(); }
    for (let y = 20; y < H - 50; y += 16) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(W - 20, y); ctx.stroke(); }
    drawJesterFace(ctx, cx, cy, 0.85, '#0284c7', '#38bdf8', 'smug', '#e0f2fe');
  } else if (id === 'supernova' || id === 'constellation') {
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
    const pts = [[cx-42,74],[cx-10,56],[cx+34,68],[cx+44,116],[cx-2,138],[cx-38,120]];
    ctx.beginPath(); pts.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath(); ctx.stroke();
    for (const [x, y] of pts) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
    if (id === 'supernova') {
      const g = ctx.createRadialGradient(cx, 100, 4, cx, 100, 48);
      g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#facc15'); g.addColorStop(0.75, '#ef4444'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 100, 48, 0, Math.PI * 2); ctx.fill();
    }
  } else if (JOKER_ART[id]) {
    JOKER_ART[id](ctx, cx, cy, def);
  } else {
    // Rich iconic glyph + jester badge for remaining Jokers
    drawJesterFace(ctx, cx, cy - 6, 0.78, def.ac, def.ac2, id === 'baron' || id === 'order' ? 'smug' : id === 'family' ? 'angry' : 'happy', id === 'steel_joker' ? '#cbd5e1' : id === 'stone_joker' ? '#d6d3d1' : id === 'golden' ? '#fde047' : id === 'green' ? '#86efac' : '#fff6e8');
    const sym = {
      even_steven:'246', odd_todd:'135', scholar:'A+', smiley:'☺',
      golden:'$', green:'+M', steel_joker:'Fe', four_fingers:'4×',
      baron:'K', duo:'×2', tribe:'×2',
      trio:'×3', family:'×4', order:'×3', stone_joker:'+25',
    }[id];
    if (sym) {
      ctx.fillStyle = '#1b2028'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 32, 142, 64, 30, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = '900 18px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(sym, cx, 157);
    }
  }

  // Bottom name plate
  const rInfo = RARITY_INFO[def.rarity] || RARITY_INFO.common;
  ctx.fillStyle = 'rgba(15, 21, 28, 0.9)';
  ctx.beginPath(); ctx.roundRect(12, H - 52, W - 24, 38, 8); ctx.fill();
  ctx.strokeStyle = rInfo.color; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 19px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.name, W / 2, H - 33);
}

export function paintPlanetCard(canvas, def) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.strokeRect(10, 10, W - 20, H - 20);
  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath(); ctx.arc(24 + ((i * 37) % (W - 48)), 24 + ((i * 53) % (H - 96)), (i % 3) + 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // Ring behind
  ctx.save(); ctx.translate(W / 2, 106); ctx.rotate(-0.32);
  ctx.strokeStyle = def.ring; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 18, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Planet sphere
  const pg = ctx.createRadialGradient(W / 2 - 14, 92, 6, W / 2, 106, 44);
  pg.addColorStop(0, '#fff'); pg.addColorStop(0.25, def.color); pg.addColorStop(1, '#0f172a');
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(W / 2, 106, 42, 0, Math.PI * 2); ctx.fill();
  // Ring front
  ctx.save(); ctx.translate(W / 2, 106); ctx.rotate(-0.32);
  ctx.strokeStyle = def.ring; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 18, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(14, H - 66, W - 28, 52, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 18px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.name, W / 2, H - 48);
  ctx.fillStyle = '#fde047'; ctx.font = '700 13px "Noto Sans TC", sans-serif';
  ctx.fillText(`升級：${HANDS[def.hand]?.name || ''}`, W / 2, H - 26);
}

export function paintTarotCard(canvas, def) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3b1c6e'); g.addColorStop(1, '#1e1038');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#f5c23b'; ctx.lineWidth = 5; ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(245,194,59,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, W - 36, H - 36);
  // Mystic medallion
  ctx.fillStyle = '#581c87'; ctx.strokeStyle = '#f5c23b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(W / 2, 102, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde047'; ctx.font = '900 32px "Fredoka", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.sym || '✦', W / 2, 104);
  ctx.fillStyle = '#d8b4fe'; ctx.font = '900 12px "Fredoka", sans-serif';
  ctx.fillText('✦ TAROT ✦', W / 2, 34);
  // Name plate
  ctx.fillStyle = '#f5c23b'; ctx.beginPath(); ctx.roundRect(14, H - 56, W - 28, 40, 8); ctx.fill();
  ctx.fillStyle = '#24113d'; ctx.font = '900 20px "Noto Sans TC", sans-serif';
  ctx.fillText(def.name, W / 2, H - 36);
}

export function paintVoucherCard(canvas, def) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = def.color; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.setLineDash([10, 6]);
  ctx.strokeRect(16, 16, W - 32, H - 32); ctx.setLineDash([]);
  ctx.fillStyle = '#fff'; ctx.font = '900 13px "Fredoka", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('VOUCHER', W / 2, 40);
  ctx.font = '900 44px "Fredoka", sans-serif';
  ctx.fillText('★', W / 2, 118);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(16, H - 62, W - 32, 42, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 20px "Noto Sans TC", sans-serif';
  ctx.fillText(def.name, W / 2, H - 34);
}

export function paintPackCard(canvas, def) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, def.color); g.addColorStop(1, '#111827');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Foil crimp stripes top & bottom
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, 0, W, 16); ctx.fillRect(0, H - 16, W, 16);
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.strokeRect(12, 24, W - 24, H - 48);
  const icon = { tarot:'✦', planet:'🪐', joker:'🃏', card:'♠' }[def.kind] || '★';
  ctx.font = '48px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(icon, W / 2, 98);
  ctx.fillStyle = '#fff'; ctx.font = '900 18px "Noto Sans TC", sans-serif';
  ctx.fillText(def.name, W / 2, H - 56);
  ctx.fillStyle = '#fde047'; ctx.font = '700 12px "Noto Sans TC", sans-serif';
  ctx.fillText(`挑 ${def.choose} / ${def.count}`, W / 2, H - 34);
}

// ===== Bespoke illustrations for the expansion Jokers =====
const INK = '#1b2028';
function ink(ctx, w = 4) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function disc(ctx, x, y, r, fill, stroke = true) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) ctx.stroke();
}
function oval(ctx, x, y, rx, ry, fill, stroke = true, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) ctx.stroke();
}
function poly(ctx, pts, fill, stroke = true) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) ctx.stroke();
}
function box(ctx, x, y, w, h, r, fill, stroke = true) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) ctx.stroke();
}
function line(ctx, pts) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
}
function label(ctx, text, x, y, size, color, font = 'Fredoka') {
  ctx.fillStyle = color; ctx.font = `900 ${size}px "${font}", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y);
}

const JOKER_ART = {
  abstract(ctx, cx, cy, d) {
    ink(ctx);
    disc(ctx, cx - 24, cy - 30, 30, d.ac);
    poly(ctx, [[cx + 6, cy - 56], [cx + 54, cy + 26], [cx - 26, cy + 34]], d.ac2);
    ctx.save(); ctx.translate(cx + 22, cy + 34); ctx.rotate(0.3); box(ctx, -22, -22, 44, 44, 4, '#fde047'); ctx.restore();
    disc(ctx, cx - 28, cy - 34, 10, '#fff'); disc(ctx, cx - 26, cy - 33, 4, INK, false);
    disc(ctx, cx + 14, cy - 8, 14, '#fff'); disc(ctx, cx + 17, cy - 6, 6, INK, false);
    ink(ctx, 5); line(ctx, [[cx - 40, cy + 22], [cx - 28, cy + 32], [cx - 16, cy + 20], [cx - 4, cy + 32]]);
  },
  scary_face(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    oval(ctx, cx, cy - 6, 44, 58, '#f8fafc');
    oval(ctx, cx - 17, cy - 22, 10, 16, INK, false, 0.35);
    oval(ctx, cx + 17, cy - 22, 10, 16, INK, false, -0.35);
    poly(ctx, [[cx - 22, cy + 16], [cx - 12, cy + 24], [cx - 4, cy + 16], [cx + 4, cy + 24], [cx + 12, cy + 16], [cx + 22, cy + 24], [cx + 14, cy + 40], [cx, cy + 34], [cx - 14, cy + 40]], INK, false);
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; line(ctx, [[cx - 17, cy - 4], [cx - 19, cy + 8]]); line(ctx, [[cx + 17, cy - 4], [cx + 19, cy + 8]]);
  },
  walkie(ctx, cx, cy, d) {
    ink(ctx);
    box(ctx, cx + 8, cy - 84, 9, 46, 3, '#64748b');
    box(ctx, cx - 30, cy - 46, 60, 112, 10, d.ac);
    box(ctx, cx - 20, cy - 36, 40, 26, 4, '#d9f99d');
    label(ctx, '10-4', cx, cy - 22, 15, INK);
    ink(ctx, 3); for (let i = 0; i < 4; i++) line(ctx, [[cx - 18, cy + 4 + i * 10], [cx + 18, cy + 4 + i * 10]]);
    ink(ctx); disc(ctx, cx, cy + 52, 7, d.ac2);
  },
  juggler(ctx, cx, cy, d) {
    ctx.save(); ctx.setLineDash([4, 8]); ink(ctx, 3); ctx.beginPath(); ctx.arc(cx, cy - 14, 52, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.restore();
    ink(ctx);
    disc(ctx, cx - 46, cy - 40, 12, d.ac2); disc(ctx, cx, cy - 68, 12, '#f5c23b'); disc(ctx, cx + 46, cy - 40, 12, d.ac);
    drawJesterFace(ctx, cx, cy + 26, 0.62, d.ac, d.ac2, 'happy');
  },
  drunkard(ctx, cx, cy, d) {
    ink(ctx);
    line(ctx, [[cx, cy + 4], [cx, cy + 54]]);
    oval(ctx, cx, cy + 58, 26, 7, '#e2e8f0');
    poly(ctx, [[cx - 46, cy - 56], [cx + 46, cy - 56], [cx, cy + 6]], 'rgba(255,255,255,0.85)');
    poly(ctx, [[cx - 30, cy - 36], [cx + 30, cy - 36], [cx, cy + 4]], d.ac2, false);
    ink(ctx, 3); line(ctx, [[cx + 30, cy - 74], [cx + 2, cy - 22]]);
    ink(ctx); disc(ctx, cx + 8, cy - 32, 9, '#84cc16'); disc(ctx, cx + 8, cy - 32, 3, '#dc2626', false);
    disc(ctx, cx - 14, cy - 24, 3, '#fff', false); disc(ctx, cx - 6, cy - 14, 2, '#fff', false);
  },
  blue_joker(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 2, 0.8, d.ac, d.ac2, 'smug', '#bfdbfe');
    ink(ctx, 3.5);
    for (const [nx, ny, s] of [[cx - 56, cy + 50, 1], [cx + 52, cy - 62, 0.9]]) {
      oval(ctx, nx, ny, 8 * s, 6 * s, d.ac, true, -0.4);
      line(ctx, [[nx + 7 * s, ny - 2], [nx + 7 * s, ny - 28 * s], [nx + 18 * s, ny - 20 * s]]);
    }
  },
  raised_fist(ctx, cx, cy, d) {
    ink(ctx, 3); for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) line(ctx, [[cx + Math.sin(a) * 52, cy - 34 - Math.cos(a) * 44], [cx + Math.sin(a) * 66, cy - 34 - Math.cos(a) * 58]]);
    ink(ctx, 4.5);
    box(ctx, cx - 19, cy + 6, 38, 68, 6, '#f1c9a5');
    box(ctx, cx - 26, cy + 34, 52, 18, 5, d.ac);
    box(ctx, cx - 36, cy - 56, 72, 66, 16, '#f1c9a5');
    ink(ctx, 3.5); for (const dx of [-18, 0, 18]) line(ctx, [[cx + dx, cy - 54], [cx + dx, cy - 30]]);
    ink(ctx, 4.5); box(ctx, cx - 40, cy - 22, 50, 22, 10, '#f1c9a5');
  },
  egg(ctx, cx, cy, d) {
    ink(ctx, 3.5); ctx.strokeStyle = '#92400e';
    for (let i = -3; i <= 3; i++) line(ctx, [[cx + i * 16 - 8, cy + 44], [cx + i * 14 + 6, cy + 66]]);
    const g = ctx.createRadialGradient(cx - 14, cy - 26, 4, cx, cy, 60);
    g.addColorStop(0, '#fffbeb'); g.addColorStop(0.35, '#fde047'); g.addColorStop(1, '#b45309');
    ink(ctx, 4.5); oval(ctx, cx, cy - 4, 40, 54, g);
    oval(ctx, cx - 16, cy - 30, 7, 12, 'rgba(255,255,255,0.75)', false, 0.5);
    label(ctx, '$', cx + 2, cy + 6, 40, '#78350f');
  },
  runner(ctx, cx, cy, d) {
    ink(ctx, 4); ctx.strokeStyle = d.ac; for (const [y, l] of [[cy - 40, 34], [cy - 12, 46], [cy + 18, 30]]) line(ctx, [[cx - 62, y], [cx - 62 + l, y]]);
    ink(ctx, 7);
    line(ctx, [[cx + 14, cy - 36], [cx + 2, cy + 8]]);
    line(ctx, [[cx + 2, cy + 8], [cx + 30, cy + 26], [cx + 22, cy + 58]]);
    line(ctx, [[cx + 2, cy + 8], [cx - 20, cy + 30], [cx - 46, cy + 30]]);
    line(ctx, [[cx + 10, cy - 24], [cx + 38, cy - 10], [cx + 50, cy - 30]]);
    line(ctx, [[cx + 10, cy - 24], [cx - 16, cy - 20], [cx - 24, cy]]);
    ink(ctx, 4.5); disc(ctx, cx + 22, cy - 54, 15, '#ffe9cc');
    box(ctx, cx - 4, cy - 26, 24, 20, 3, d.ac2); label(ctx, '5', cx + 8, cy - 15, 15, '#fff');
  },
  fibonacci(ctx, cx, cy, d) {
    const spiral = () => { ctx.beginPath(); for (let t = 0; t <= Math.PI * 5.5; t += 0.08) { const r = 3.2 * Math.exp(0.175 * t); const x = cx + r * Math.cos(t), y = cy - 14 + r * Math.sin(t); t ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    ink(ctx, 12); spiral(); ctx.strokeStyle = '#f5c23b'; ctx.lineWidth = 6; spiral();
    ink(ctx, 3); disc(ctx, cx + 3.2, cy - 14, 5, d.ac2);
    label(ctx, '1·1·2·3·5·8', cx, cy + 68, 15, d.ac);
  },
  hiker(ctx, cx, cy, d) {
    ink(ctx);
    disc(ctx, cx + 44, cy - 56, 14, '#fde047');
    poly(ctx, [[cx - 66, cy + 66], [cx - 22, cy - 22], [cx + 6, cy + 20], [cx + 26, cy - 8], [cx + 66, cy + 66]], d.ac);
    poly(ctx, [[cx - 22, cy - 22], [cx - 36, cy + 6], [cx - 24, cy], [cx - 14, cy + 8], [cx - 8, cy - 2]], '#f8fafc');
    ink(ctx, 3.5); line(ctx, [[cx - 22, cy - 22], [cx - 22, cy - 54]]);
    poly(ctx, [[cx - 22, cy - 54], [cx + 2, cy - 46], [cx - 22, cy - 38]], d.ac2);
    ctx.save(); ctx.setLineDash([5, 7]); ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 3.5;
    line(ctx, [[cx - 50, cy + 60], [cx - 30, cy + 40], [cx - 40, cy + 24], [cx - 26, cy + 8]]); ctx.restore();
  },
  bull(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + s * 26, cy - 32);
      ctx.quadraticCurveTo(cx + s * 70, cy - 34, cx + s * 58, cy - 74);
      ctx.quadraticCurveTo(cx + s * 50, cy - 46, cx + s * 22, cy - 18); ctx.closePath();
      ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.stroke();
      oval(ctx, cx + s * 42, cy - 12, 12, 7, d.ac, true, s * 0.5);
    }
    oval(ctx, cx, cy, 36, 44, d.ac);
    oval(ctx, cx, cy + 24, 26, 17, '#fde68a');
    disc(ctx, cx - 9, cy + 22, 3.5, INK, false); disc(ctx, cx + 9, cy + 22, 3.5, INK, false);
    disc(ctx, cx - 14, cy - 10, 5, INK, false); disc(ctx, cx + 14, cy - 10, 5, INK, false);
    ink(ctx, 4.5); line(ctx, [[cx - 24, cy - 22], [cx - 8, cy - 16]]); line(ctx, [[cx + 24, cy - 22], [cx + 8, cy - 16]]);
    ctx.strokeStyle = '#f5c23b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy + 38, 11, 0.1, Math.PI - 0.1); ctx.stroke();
  },
  burglar(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx - 8, cy - 8, 0.8, '#475569', '#0f172a', 'smug');
    ink(ctx, 3.5); box(ctx, cx - 38, cy - 24, 60, 20, 9, '#0f172a');
    disc(ctx, cx - 18, cy - 14, 4.5, '#fff', false); disc(ctx, cx + 2, cy - 14, 4.5, '#fff', false);
    ink(ctx, 4); poly(ctx, [[cx + 22, cy + 30], [cx + 34, cy + 18], [cx + 50, cy + 18], [cx + 62, cy + 30], [cx + 58, cy + 62], [cx + 26, cy + 62]], '#a16207');
    box(ctx, cx + 32, cy + 12, 20, 8, 3, '#fde047');
    label(ctx, '$', cx + 42, cy + 44, 22, '#fde047');
  },
  hack(ctx, cx, cy, d) {
    ctx.strokeStyle = d.ac; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    box(ctx, cx - 58, cy - 62, 116, 104, 8, '#020617');
    box(ctx, cx - 58, cy - 62, 116, 20, 8, d.ac);
    for (let i = 0; i < 3; i++) disc(ctx, cx - 46 + i * 13, cy - 52, 3.5, '#020617', false);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '900 17px "Fredoka", monospace';
    ctx.fillStyle = d.ac2; ctx.fillText('> 2 3 4 5', cx - 48, cy - 22);
    ctx.fillStyle = d.ac; ctx.fillText('> ×2 ↻', cx - 48, cy + 4);
    ctx.fillRect(cx - 48, cy + 20, 14, 5);
    ink(ctx, 4); ctx.strokeStyle = d.ac; line(ctx, [[cx - 30, cy + 60], [cx + 30, cy + 60]]); line(ctx, [[cx, cy + 42], [cx, cy + 60]]);
  },
  sock(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx - 30, cy - 18, 0.52, d.ac, d.ac2, 'happy');
    drawJesterFace(ctx, cx + 30, cy + 22, 0.52, d.ac2, d.ac, 'angry');
  },
  dusk(ctx, cx, cy, d) {
    const g = ctx.createLinearGradient(0, cy - 80, 0, cy + 20);
    g.addColorStop(0, '#4c1d95'); g.addColorStop(0.55, '#ea580c'); g.addColorStop(1, '#fde047');
    ctx.fillStyle = g; ctx.fillRect(20, cy - 82, W - 40, 106);
    ctx.fillStyle = '#fff7ed'; ctx.beginPath(); ctx.arc(cx, cy + 24, 34, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1c1917'; ctx.fillRect(20, cy + 24, W - 40, 50);
    ctx.strokeStyle = 'rgba(253,224,71,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const [w, y] of [[44, 34], [30, 46], [16, 58]]) line(ctx, [[cx - w / 2, cy + y], [cx + w / 2, cy + y]]);
    ctx.fillStyle = '#fff'; for (const [x, y] of [[cx - 50, cy - 66], [cx + 40, cy - 70], [cx + 54, cy - 44], [cx - 28, cy - 48]]) disc(ctx, x, y, 2.2, '#fff', false);
    ctx.strokeStyle = d.ac; ctx.lineWidth = 4; ctx.strokeRect(20, cy - 82, W - 40, 156);
  },
  acrobat(ctx, cx, cy, d) {
    ink(ctx, 3.5); line(ctx, [[cx - 34, 22], [cx - 26, cy - 34]]); line(ctx, [[cx + 34, 22], [cx + 26, cy - 34]]);
    ink(ctx, 6); ctx.strokeStyle = d.ac2; line(ctx, [[cx - 32, cy - 34], [cx + 32, cy - 34]]);
    ink(ctx, 7); ctx.strokeStyle = d.ac;
    line(ctx, [[cx - 18, cy - 32], [cx - 6, cy - 4]]); line(ctx, [[cx + 18, cy - 32], [cx + 6, cy - 4]]);
    line(ctx, [[cx, cy - 2], [cx, cy + 34]]);
    line(ctx, [[cx, cy + 34], [cx - 26, cy + 48], [cx - 20, cy + 70]]); line(ctx, [[cx, cy + 34], [cx + 24, cy + 52], [cx + 44, cy + 40]]);
    ink(ctx, 4.5); disc(ctx, cx, cy - 10, 14, '#ffe9cc');
    for (const [x, y] of [[cx - 52, cy + 10], [cx + 54, cy - 2], [cx + 46, cy + 66]]) drawSuit(ctx, 'D', x, y, 8, '#f5c23b');
  },
  card_sharp(ctx, cx, cy, d) {
    ink(ctx, 4);
    [-0.42, 0, 0.42].forEach((a, i) => {
      ctx.save(); ctx.translate(cx, cy + 70); ctx.rotate(a);
      box(ctx, -27, -128, 54, 78, 6, '#fffdf5');
      if (i === 1) { label(ctx, 'A', 0, -102, 24, INK); drawSuit(ctx, 'S', 0, -76, 11, INK); }
      else drawSuit(ctx, i ? 'H' : 'D', 0, -90, 12, d.ac2);
      ctx.restore();
    });
    ink(ctx, 4); box(ctx, cx - 40, cy + 26, 80, 42, 8, d.ac);
    box(ctx, cx - 46, cy + 20, 92, 14, 5, '#fff');
    ctx.save(); ctx.translate(cx + 24, cy + 30); ctx.rotate(0.5); box(ctx, -10, -22, 22, 30, 3, '#fffdf5'); label(ctx, 'A', 1, -8, 14, d.ac2); ctx.restore();
  },
  ramen(ctx, cx, cy, d) {
    ink(ctx, 3.5); ctx.strokeStyle = 'rgba(27,32,40,0.45)';
    for (const dx of [-24, 0, 24]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy - 44); ctx.bezierCurveTo(cx + dx - 12, cy - 56, cx + dx + 12, cy - 66, cx + dx, cy - 80); ctx.stroke(); }
    ink(ctx, 5); ctx.strokeStyle = '#7c2d12'; line(ctx, [[cx + 6, cy + 2], [cx + 58, cy - 62]]); line(ctx, [[cx + 20, cy + 4], [cx + 66, cy - 52]]);
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.arc(cx, cy - 6, 58, 0, Math.PI); ctx.closePath(); ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    oval(ctx, cx, cy - 6, 58, 15, '#fde68a');
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3.5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx - 40, cy - 6 + i * 3); ctx.bezierCurveTo(cx - 14, cy - 16 + i * 3, cx + 14, cy + 4 + i * 3, cx + 40, cy - 6 + i * 3); ctx.stroke(); }
    ink(ctx, 3.5); oval(ctx, cx - 22, cy - 9, 12, 8, '#fff'); disc(ctx, cx - 22, cy - 9, 5, '#f59e0b', false);
    box(ctx, cx + 6, cy - 16, 18, 13, 3, d.ac2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy - 6, 44, 0.35, Math.PI - 0.35); ctx.stroke();
    ink(ctx, 4.5); box(ctx, cx - 22, cy + 50, 44, 12, 4, d.ac);
  },
  midas(ctx, cx, cy, d) {
    const g = ctx.createLinearGradient(cx - 44, cy - 60, cx + 44, cy + 56);
    g.addColorStop(0, '#fef9c3'); g.addColorStop(0.45, '#facc15'); g.addColorStop(1, '#a16207');
    ink(ctx, 4.5);
    poly(ctx, [[cx - 42, cy - 36], [cx - 48, cy - 76], [cx - 22, cy - 56], [cx, cy - 82], [cx + 22, cy - 56], [cx + 48, cy - 76], [cx + 42, cy - 36]], '#fde047');
    ctx.beginPath(); ctx.moveTo(cx - 44, cy - 40); ctx.lineTo(cx + 44, cy - 40);
    ctx.quadraticCurveTo(cx + 48, cy + 34, cx, cy + 62); ctx.quadraticCurveTo(cx - 48, cy + 34, cx - 44, cy - 40); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    oval(ctx, cx - 18, cy - 10, 11, 7, '#422006', true, 0.15); oval(ctx, cx + 18, cy - 10, 11, 7, '#422006', true, -0.15);
    ink(ctx, 3.5); line(ctx, [[cx, cy - 2], [cx - 5, cy + 18], [cx + 5, cy + 18]]);
    ctx.beginPath(); ctx.arc(cx, cy + 30, 13, 0.25, Math.PI - 0.25); ctx.stroke();
    disc(ctx, cx, cy - 58, 5, '#dc2626');
  },
  matador(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 52, cy - 62); ctx.lineTo(cx + 40, cy - 54);
    ctx.bezierCurveTo(cx + 66, cy - 10, cx + 30, cy + 20, cx + 60, cy + 62);
    ctx.bezierCurveTo(cx + 20, cy + 46, cx - 10, cy + 72, cx - 56, cy + 54);
    ctx.bezierCurveTo(cx - 34, cy + 10, cx - 66, cy - 20, cx - 52, cy - 62); ctx.closePath();
    ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx - 44, cy + 44); ctx.bezierCurveTo(cx - 10, cy + 58, cx + 18, cy + 34, cx + 46, cy + 48); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
    for (const dx of [-22, 4, 28]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy - 52); ctx.quadraticCurveTo(cx + dx + 14, cy - 6, cx + dx - 2, cy + 36); ctx.stroke(); }
    ink(ctx, 4); ctx.save(); ctx.translate(cx - 44, cy - 66); ctx.rotate(-0.12);
    box(ctx, -8, -5, 108, 7, 3, '#e2e8f0'); box(ctx, -12, -10, 8, 18, 2, d.ac2); ctx.restore();
  },
  luchador(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    oval(ctx, cx, cy - 4, 46, 58, d.ac);
    for (const s of [-1, 1]) {
      poly(ctx, [[cx + s * 6, cy - 16], [cx + s * 38, cy - 44], [cx + s * 34, cy - 20], [cx + s * 44, cy - 6], [cx + s * 26, cy + 4], [cx + s * 8, cy - 2]], d.ac2);
      oval(ctx, cx + s * 20, cy - 14, 11, 7, '#fff', true, s * -0.25);
      disc(ctx, cx + s * 20, cy - 14, 3.5, INK, false);
    }
    box(ctx, cx - 18, cy + 18, 36, 18, 8, '#ffe9cc');
    ink(ctx, 3); line(ctx, [[cx - 10, cy + 27], [cx + 10, cy + 27]]);
    poly(ctx, [[cx, cy - 2], [cx - 7, cy + 12], [cx + 7, cy + 12]], '#fde047');
    ink(ctx, 3); for (let i = 0; i < 3; i++) line(ctx, [[cx - 7, cy - 56 + i * 8], [cx + 7, cy - 50 + i * 8]]);
  },
  brainstorm(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    for (const [x, y, r] of [[-28, -28, 24], [2, -40, 26], [30, -22, 24], [-36, 4, 22], [36, 8, 22], [-14, 22, 24], [16, 24, 24]]) disc(ctx, cx + x, cy - 4 + y, r, d.ac);
    for (const [x, y, r] of [[-28, -28, 20], [2, -40, 22], [30, -22, 20], [-36, 4, 18], [36, 8, 18], [-14, 22, 20], [16, 24, 20], [0, -6, 26]]) disc(ctx, cx + x, cy - 4 + y, r, d.ac, false);
    ctx.strokeStyle = '#a21caf'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy - 58); ctx.bezierCurveTo(cx - 12, cy - 30, cx + 12, cy - 10, cx, cy + 38); ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 26, cy - 8, 12, s > 0 ? 2.4 : -0.6, s > 0 ? 4.8 : 0.75 + 1); ctx.stroke(); }
    ink(ctx, 4); poly(ctx, [[cx + 10, cy - 50], [cx - 20, cy], [cx - 2, cy], [cx - 14, cy + 46], [cx + 24, cy - 12], [cx + 4, cy - 12], [cx + 22, cy - 50]], d.ac2);
  },
  obelisk(ctx, cx, cy, d) {
    const glow = ctx.createRadialGradient(cx, cy - 20, 4, cx, cy - 20, 76);
    glow.addColorStop(0, 'rgba(34,211,238,0.5)'); glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow; ctx.fillRect(14, 14, W - 28, 170);
    for (const [x, y] of [[cx - 52, cy - 60], [cx + 50, cy - 46], [cx - 44, cy + 10], [cx + 46, cy + 24]]) disc(ctx, x, y, 2.2, '#fff', false);
    ink(ctx, 4.5);
    box(ctx, cx - 38, cy + 56, 76, 14, 3, '#57534e');
    poly(ctx, [[cx - 24, cy + 56], [cx - 15, cy - 54], [cx, cy - 78], [cx + 15, cy - 54], [cx + 24, cy + 56]], d.ac);
    poly(ctx, [[cx, cy - 78], [cx + 15, cy - 54], [cx + 24, cy + 56], [cx, cy + 56]], '#78716c', false);
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    disc(ctx, cx, cy - 34, 6, null); line(ctx, [[cx - 8, cy - 14], [cx + 8, cy - 14]]);
    line(ctx, [[cx - 9, cy + 2], [cx, cy + 12], [cx + 9, cy + 2]]); line(ctx, [[cx, cy + 24], [cx, cy + 42]]); line(ctx, [[cx - 9, cy + 32], [cx + 9, cy + 32]]);
  },
  tamer(ctx, cx, cy, d) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save(); ctx.translate(cx + Math.cos(a) * 50, cy - 6 + Math.sin(a) * 50); ctx.rotate(a + Math.PI / 2);
      ink(ctx, 3); poly(ctx, [[-9, 0], [0, -22 - (i % 2) * 8], [9, 0]], i % 2 ? d.ac2 : d.ac); ctx.restore();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(cx, cy - 6, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = d.ac; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy - 6, 46, 0, Math.PI * 2); ctx.stroke();
    ink(ctx, 4); box(ctx, cx - 16, cy - 36, 32, 30, 3, '#111827'); box(ctx, cx - 26, cy - 8, 52, 8, 3, '#111827');
    ctx.fillStyle = '#dc2626'; ctx.fillRect(cx - 16, cy - 16, 32, 6);
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 20, cy + 30); ctx.bezierCurveTo(cx + 6, cy + 4, cx + 24, cy + 34, cx + 4, cy + 22); ctx.stroke();
    ink(ctx, 3.5); box(ctx, cx - 28, cy + 26, 14, 8, 3, '#92400e');
  },
};

// ===== Card back (face-down cards from Boss effects) =====
export function paintCardBack(canvas, color = '#fe5f55') {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(12, 12, W - 24, H - 24); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 7;
  for (let i = -H; i < W + H; i += 20) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i + H, 0); ctx.lineTo(i, H); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeRect(11, 11, W - 22, H - 22);
  ink(ctx, 4); disc(ctx, W / 2, H / 2, 34, '#1b2028'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, '?', W / 2, H / 2 + 2, 44, '#fde047');
}

// ===== Boss blind emblems (drawn on the round blind chip) =====
const BOSS_GLYPH = {
  hook(c) { c.beginPath(); c.moveTo(58, 14); c.lineTo(58, 58); c.arc(42, 58, 16, 0, Math.PI); c.lineTo(26, 44); c.stroke(); line(c, [[26, 44], [36, 52]]); disc(c, 58, 14, 5, null); },
  water(c) { c.beginPath(); c.moveTo(48, 12); c.bezierCurveTo(74, 46, 76, 58, 66, 72); c.bezierCurveTo(56, 86, 40, 86, 30, 72); c.bezierCurveTo(20, 58, 22, 46, 48, 12); c.closePath(); c.fill(); c.stroke(); },
  needle(c) { line(c, [[22, 76], [70, 28]]); oval(c, 73, 23, 5, 9, null, true, Math.PI / 4); c.beginPath(); c.moveTo(76, 20); c.bezierCurveTo(88, 40, 56, 44, 70, 66); c.stroke(); },
  wall(c) { for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { const x = 14 + k * 26 + (r % 2 ? 13 : 0), y = 20 + r * 15; c.strokeRect(Math.max(14, x), y, Math.min(82, x + 24) - Math.max(14, x), 13); } },
  club(c) { suitBan(c, 'C'); }, goad(c) { suitBan(c, 'S'); }, head(c) { suitBan(c, 'H'); }, window(c) { suitBan(c, 'D'); },
  eye(c) { c.beginPath(); c.moveTo(12, 48); c.quadraticCurveTo(48, 12, 84, 48); c.quadraticCurveTo(48, 84, 12, 48); c.closePath(); c.stroke(); disc(c, 48, 48, 13, '#fff', false); disc(c, 48, 48, 5.5, c.strokeStyle, false); },
  plant(c) { line(c, [[48, 60], [48, 86]]); c.beginPath(); c.arc(48, 40, 26, 0.55, Math.PI * 2 - 0.55); c.lineTo(48, 40); c.closePath(); c.fill(); c.stroke(); for (const [x, y] of [[62, 30], [70, 34], [62, 50], [70, 46]]) disc(c, x, y, 2.4, c.strokeStyle, false); line(c, [[48, 78], [62, 70]]); },
  manacle(c) { disc(c, 28, 54, 15, null); disc(c, 68, 54, 15, null); c.beginPath(); c.moveTo(38, 42); c.quadraticCurveTo(48, 26, 58, 42); c.stroke(); },
  psychic(c) { disc(c, 48, 42, 26, null); line(c, [[30, 78], [66, 78]]); line(c, [[36, 70], [60, 70]]); for (const [x, y] of [[38, 36], [58, 36], [48, 46], [38, 52], [58, 52]]) disc(c, x, y, 3.4, '#fff', false); },
  pillar(c) { c.strokeRect(24, 14, 48, 10); c.strokeRect(24, 74, 48, 10); for (const x of [34, 48, 62]) line(c, [[x, 24], [x, 74]]); },
  curtain(c) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(48 + s * 34, 14); c.lineTo(48 + s * 6, 14); c.quadraticCurveTo(48 + s * 6, 54, 48 + s * 26, 80); c.lineTo(48 + s * 34, 80); c.closePath(); c.fill(); c.stroke(); } line(c, [[10, 14], [86, 14]]); },
  serpent(c) { c.beginPath(); c.moveTo(66, 22); c.bezierCurveTo(20, 18, 22, 46, 48, 48); c.bezierCurveTo(76, 50, 76, 78, 30, 76); c.stroke(); disc(c, 68, 22, 6, '#fff', false); line(c, [[74, 20], [84, 14]]); line(c, [[74, 22], [86, 24]]); },
  mouth(c) { c.beginPath(); c.moveTo(12, 48); c.quadraticCurveTo(48, 14, 84, 48); c.quadraticCurveTo(48, 86, 12, 48); c.closePath(); c.stroke(); for (let i = 0; i < 5; i++) { const x = 26 + i * 11; line(c, [[x, 36], [x + 5.5, 46], [x + 11, 36]]); line(c, [[x, 60], [x + 5.5, 50], [x + 11, 60]]); } },
  flint(c) { poly(c, [[30, 78], [22, 44], [44, 14], [66, 30], [72, 62], [52, 82]], '#fff'); const s = c.strokeStyle; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 3; line(c, [[44, 14], [46, 46], [30, 78]]); line(c, [[46, 46], [72, 62]]); c.strokeStyle = s; },
  arm(c) { box(c, 26, 12, 44, 34, 9, '#fff'); const s = c.strokeStyle; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 3; for (const x of [37, 48, 59]) line(c, [[x, 14], [x, 28]]); c.strokeStyle = s; c.lineWidth = 7; line(c, [[48, 54], [48, 84]]); line(c, [[34, 70], [48, 84], [62, 70]]); },
  hourglass(c) { line(c, [[24, 14], [72, 14]]); line(c, [[24, 82], [72, 82]]); poly(c, [[28, 14], [68, 14], [48, 48]], null); poly(c, [[48, 48], [68, 82], [28, 82]], '#fff'); },
  mask(c) { c.beginPath(); c.moveTo(12, 34); c.quadraticCurveTo(48, 22, 84, 34); c.quadraticCurveTo(86, 66, 60, 66); c.quadraticCurveTo(48, 54, 36, 66); c.quadraticCurveTo(10, 66, 12, 34); c.closePath(); c.fill(); c.stroke(); oval(c, 32, 46, 9, 6, c.strokeStyle, false); oval(c, 64, 46, 9, 6, c.strokeStyle, false); },
  taxman(c) { disc(c, 48, 48, 32, null); disc(c, 36, 36, 6, null); disc(c, 60, 60, 6, null); line(c, [[62, 32], [34, 64]]); },
  tooth(c) { c.beginPath(); c.moveTo(22, 30); c.quadraticCurveTo(22, 12, 38, 16); c.quadraticCurveTo(48, 22, 58, 16); c.quadraticCurveTo(74, 12, 74, 30); c.quadraticCurveTo(74, 52, 66, 82); c.quadraticCurveTo(58, 84, 54, 56); c.quadraticCurveTo(48, 48, 42, 56); c.quadraticCurveTo(38, 84, 30, 82); c.quadraticCurveTo(22, 52, 22, 30); c.closePath(); c.fill(); c.stroke(); },
  ox(c) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(48 + s * 16, 40); c.quadraticCurveTo(48 + s * 44, 40, 48 + s * 36, 10); c.stroke(); } poly(c, [[30, 36], [66, 36], [58, 76], [38, 76]], '#fff'); c.beginPath(); c.arc(48, 78, 8, 0, Math.PI); c.stroke(); },
  magnet(c) { c.lineWidth = 14; c.beginPath(); c.moveTo(26, 16); c.lineTo(26, 50); c.arc(48, 50, 22, Math.PI, 0, true); c.lineTo(70, 16); c.stroke(); c.lineWidth = 5; line(c, [[14, 78], [20, 68]]); line(c, [[82, 78], [76, 68]]); line(c, [[48, 90], [48, 82]]); },
  frost(c) { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; const dx = Math.cos(a) * 36, dy = Math.sin(a) * 36; line(c, [[48 - dx, 48 - dy], [48 + dx, 48 + dy]]); for (const s of [-1, 1]) { const bx = 48 + s * dx * 0.62, by = 48 + s * dy * 0.62; line(c, [[bx + Math.cos(a + 1) * 9 * s, by + Math.sin(a + 1) * 9 * s], [bx, by], [bx + Math.cos(a - 1) * 9 * s, by + Math.sin(a - 1) * 9 * s]]); } } },
  heart(c) { drawSuit(c, 'H', 48, 48, 34, '#fff'); const s = c.strokeStyle; c.strokeStyle = 'rgba(0,0,0,0.7)'; c.lineWidth = 4; line(c, [[50, 26], [40, 42], [54, 52], [44, 72]]); c.strokeStyle = s; },
  leaf(c) { c.beginPath(); c.moveTo(20, 78); c.quadraticCurveTo(14, 26, 76, 16); c.quadraticCurveTo(80, 74, 20, 78); c.closePath(); c.fill(); c.stroke(); const s = c.strokeStyle; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 3.5; line(c, [[20, 78], [66, 28]]); line(c, [[36, 62], [38, 42]]); line(c, [[48, 48], [66, 50]]); c.strokeStyle = s; },
  vessel(c) { c.beginPath(); c.moveTo(22, 14); c.lineTo(74, 14); c.quadraticCurveTo(72, 52, 48, 54); c.quadraticCurveTo(24, 52, 22, 14); c.closePath(); c.fill(); c.stroke(); line(c, [[48, 54], [48, 76]]); line(c, [[30, 82], [66, 82]]); },
  acorn(c) { c.beginPath(); c.moveTo(24, 44); c.quadraticCurveTo(26, 84, 48, 88); c.quadraticCurveTo(70, 84, 72, 44); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(18, 44); c.quadraticCurveTo(18, 20, 48, 20); c.quadraticCurveTo(78, 20, 78, 44); c.closePath(); c.stroke(); line(c, [[48, 20], [52, 8]]); },
  bell(c) { c.beginPath(); c.moveTo(18, 70); c.quadraticCurveTo(30, 62, 30, 40); c.quadraticCurveTo(30, 18, 48, 18); c.quadraticCurveTo(66, 18, 66, 40); c.quadraticCurveTo(66, 62, 78, 70); c.closePath(); c.fill(); c.stroke(); disc(c, 48, 80, 6, '#fff'); line(c, [[48, 18], [48, 10]]); },
};
function suitBan(c, suit) {
  drawSuit(c, suit, 48, 48, 30, '#fff');
  const s = c.strokeStyle;
  c.strokeStyle = '#1b2028'; c.lineWidth = 12; line(c, [[18, 78], [78, 18]]);
  c.strokeStyle = '#ff5a4f'; c.lineWidth = 6.5; line(c, [[18, 78], [78, 18]]);
  c.strokeStyle = s;
}

export function paintBossIcon(canvas, boss) {
  canvas.width = 96; canvas.height = 96;
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, 96, 96);
  c.save();
  c.translate(48, 48); c.scale(0.78, 0.78); c.translate(-48, -48);
  const draw = BOSS_GLYPH[boss.id];
  if (!draw) { label(c, '?', 48, 50, 60, '#fff'); c.restore(); return; }
  // Dark under-stroke first, then the white glyph on top, for contrast on any Boss colour.
  for (const pass of [0, 1]) {
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (pass === 0) { c.strokeStyle = 'rgba(0,0,0,0.55)'; c.fillStyle = 'rgba(0,0,0,0)'; c.translate(0, 3); c.lineWidth = 7; c.globalAlpha = 0.6; }
    else { c.strokeStyle = '#fff'; c.fillStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 7; }
    draw(c);
    c.restore();
  }
  c.restore();
}

// ===== Expansion 2: Stone cards, Spectral cards, 7 more Joker illustrations =====
function paintStoneFace(ctx) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#d6d3d1'); g.addColorStop(0.5, '#a8a29e'); g.addColorStop(1, '#78716c');
  ink(ctx, 5);
  poly(ctx, [[30, 58], [70, 26], [122, 30], [152, 70], [146, 150], [112, 206], [58, 212], [26, 160]], g);
  ctx.strokeStyle = 'rgba(41,37,36,0.55)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  line(ctx, [[70, 26], [84, 78], [60, 118], [72, 160]]); line(ctx, [[84, 78], [124, 96], [146, 150]]); line(ctx, [[60, 118], [26, 160]]); line(ctx, [[124, 96], [112, 150]]);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; line(ctx, [[44, 62], [72, 40], [108, 40]]);
  ctx.fillStyle = 'rgba(28,25,23,0.82)'; ctx.beginPath(); ctx.roundRect(W / 2 - 34, H / 2 - 2, 68, 32, 9); ctx.fill();
  label(ctx, '+50', W / 2, H / 2 + 15, 22, '#7dd3fc');
}

export function paintSpectralCard(canvas, def) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0f2a3d'); g.addColorStop(0.55, '#1e293b'); g.addColorStop(1, '#0b1220');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // drifting wisps
  ctx.strokeStyle = 'rgba(186,230,253,0.16)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y = 30 + i * 34; ctx.beginPath(); ctx.moveTo(14, y); ctx.bezierCurveTo(60, y - 26, 116, y + 26, W - 14, y - 6); ctx.stroke(); }
  ctx.strokeStyle = def.rare ? '#f5c23b' : '#bae6fd'; ctx.lineWidth = 5; ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(186,230,253,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, W - 36, H - 36);
  const glow = ctx.createRadialGradient(W / 2, 104, 6, W / 2, 104, 66);
  glow.addColorStop(0, def.rare ? 'rgba(253,224,71,0.95)' : 'rgba(224,242,254,0.95)'); glow.addColorStop(0.45, def.rare ? 'rgba(245,158,11,0.5)' : 'rgba(56,189,248,0.45)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W / 2, 104, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(8,15,28,0.82)'; ctx.strokeStyle = def.rare ? '#fde047' : '#e0f2fe'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(W / 2, 104, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  label(ctx, def.sym || '靈', W / 2, 107, 42, def.rare ? '#fde047' : '#e0f2fe', 'Noto Sans TC');
  label(ctx, '幻 靈', W / 2, 34, 13, '#bae6fd', 'Noto Sans TC');
  ctx.fillStyle = def.rare ? '#f5c23b' : '#cbd5e1'; ctx.beginPath(); ctx.roundRect(14, H - 56, W - 28, 40, 8); ctx.fill();
  label(ctx, def.name, W / 2, H - 35, 20, '#0f172a', 'Noto Sans TC');
}

Object.assign(JOKER_ART, {
  fortune_teller(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 34, cy + 66], [cx - 22, cy + 40], [cx + 22, cy + 40], [cx + 34, cy + 66]], d.ac2);
    const g = ctx.createRadialGradient(cx - 14, cy - 26, 4, cx, cy - 6, 50);
    g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#c4b5fd'); g.addColorStop(1, d.ac);
    disc(ctx, cx, cy - 6, 48, g);
    drawSuit(ctx, 'D', cx, cy - 4, 17, '#fde047'); drawSuit(ctx, 'D', cx - 22, cy + 12, 6, '#fff'); drawSuit(ctx, 'D', cx + 20, cy - 24, 7, '#fff');
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy - 6, 38, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  },
  cartomancer(ctx, cx, cy, d) {
    [-0.36, 0, 0.36].forEach((a, i) => {
      ctx.save(); ctx.translate(cx, cy + 96); ctx.rotate(a);
      ink(ctx, 4); box(ctx, -25, -152, 50, 76, 6, i === 1 ? '#3b1c6e' : '#581c87');
      ctx.strokeStyle = d.ac2; ctx.lineWidth = 2.5; ctx.strokeRect(-19, -146, 38, 64);
      drawSuit(ctx, 'D', 0, -114, i === 1 ? 13 : 9, d.ac2);
      ctx.restore();
    });
  },
  marble(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 54, cy + 64], [cx - 46, cy + 16], [cx - 10, cy - 4], [cx + 34, cy + 6], [cx + 56, cy + 40], [cx + 44, cy + 64]], '#d6d3d1');
    ctx.strokeStyle = 'rgba(41,37,36,0.5)'; ctx.lineWidth = 3; line(ctx, [[cx - 10, cy - 4], [cx - 2, cy + 30], [cx - 30, cy + 64]]); line(ctx, [[cx - 2, cy + 30], [cx + 34, cy + 44]]);
    ctx.save(); ctx.translate(cx + 4, cy - 22); ctx.rotate(-0.7);
    ink(ctx, 4.5); box(ctx, -5, -8, 10, 96, 3, '#92400e');
    ctx.beginPath(); ctx.moveTo(-46, 6); ctx.quadraticCurveTo(0, -30, 46, 6); ctx.quadraticCurveTo(0, -10, -46, 6); ctx.closePath(); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
    ctx.restore();
    for (const [x, y] of [[cx - 46, cy - 12], [cx - 58, cy + 2], [cx + 52, cy - 6]]) drawSuit(ctx, 'D', x, y, 6, d.ac2);
  },
  ringmaster(ctx, cx, cy, d) {
    // the big top: striped circus tent with a pennant
    ink(ctx, 4.5);
    poly(ctx, [[cx - 46, cy + 6], [cx + 46, cy + 6], [cx + 52, cy + 64], [cx - 52, cy + 64]], '#fff7ed');
    ctx.fillStyle = d.ac2;
    for (let i = 0; i < 4; i++) { const x0 = cx - 46 + i * 26, x1 = x0 + 13; ctx.beginPath(); ctx.moveTo(x0, cy + 6); ctx.lineTo(x1, cy + 6); ctx.lineTo(x1 + (i - 1.5) * 1.6, cy + 64); ctx.lineTo(x0 + (i - 1.5) * 1.6 - 1.5, cy + 64); ctx.closePath(); ctx.fill(); }
    poly(ctx, [[cx - 46, cy + 6], [cx + 46, cy + 6], [cx + 52, cy + 64], [cx - 52, cy + 64]], null);
    ctx.beginPath(); ctx.moveTo(cx - 12, cy + 64); ctx.quadraticCurveTo(cx, cy + 14, cx + 12, cy + 64); ctx.closePath(); ctx.fillStyle = '#1e1b4b'; ctx.fill(); ctx.stroke();
    poly(ctx, [[cx - 60, cy + 8], [cx, cy - 50], [cx + 60, cy + 8]], d.ac2);
    ctx.fillStyle = d.ac; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx - 50 + i * 20, cy + 9, 10, 0, Math.PI); ctx.fill(); ctx.stroke(); }
    ink(ctx, 4); line(ctx, [[cx, cy - 50], [cx, cy - 78]]);
    poly(ctx, [[cx, cy - 78], [cx + 26, cy - 70], [cx, cy - 62]], d.ac);
    for (const [x, y] of [[cx - 52, cy - 44], [cx + 50, cy - 36], [cx - 34, cy - 66]]) drawSuit(ctx, 'D', x, y, 7, d.ac);
  },
  royal_pair(ctx, cx, cy, d) {
    const crown = (x, y, col, letter) => {
      ink(ctx, 4.5);
      poly(ctx, [[x - 30, y + 20], [x - 34, y - 22], [x - 14, y - 4], [x, y - 30], [x + 14, y - 4], [x + 34, y - 22], [x + 30, y + 20]], col);
      box(ctx, x - 30, y + 16, 60, 12, 3, col);
      label(ctx, letter, x, y + 50, 30, '#fff');
    };
    crown(cx - 34, cy - 34, d.ac, 'K'); crown(cx + 34, cy - 14, d.ac2, 'Q');
  },
  phantom(ctx, cx, cy, d) {
    const glow = ctx.createRadialGradient(cx, cy - 6, 6, cx, cy - 6, 80);
    glow.addColorStop(0, 'rgba(125,211,252,0.55)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(14, 14, W - 28, 172);
    ink(ctx, 4.5); ctx.strokeStyle = '#0c4a6e';
    ctx.beginPath(); ctx.moveTo(cx - 42, cy + 60); ctx.lineTo(cx - 42, cy - 16);
    ctx.bezierCurveTo(cx - 42, cy - 80, cx + 42, cy - 80, cx + 42, cy - 16); ctx.lineTo(cx + 42, cy + 60);
    ctx.lineTo(cx + 26, cy + 44); ctx.lineTo(cx + 10, cy + 60); ctx.lineTo(cx - 6, cy + 44); ctx.lineTo(cx - 22, cy + 60); ctx.lineTo(cx - 34, cy + 46); ctx.closePath();
    ctx.fillStyle = 'rgba(224,242,254,0.92)'; ctx.fill(); ctx.stroke();
    oval(ctx, cx - 15, cy - 20, 8, 12, '#0c4a6e', false); oval(ctx, cx + 15, cy - 20, 8, 12, '#0c4a6e', false);
    oval(ctx, cx, cy + 8, 9, 12, '#0c4a6e', false);
  },
  alchemist(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 14, cy - 70); ctx.lineTo(cx - 14, cy - 28); ctx.lineTo(cx - 50, cy + 44);
    ctx.quadraticCurveTo(cx - 56, cy + 64, cx - 36, cy + 64); ctx.lineTo(cx + 36, cy + 64);
    ctx.quadraticCurveTo(cx + 56, cy + 64, cx + 50, cy + 44); ctx.lineTo(cx + 14, cy - 28); ctx.lineTo(cx + 14, cy - 70); ctx.closePath();
    ctx.fillStyle = 'rgba(220,252,231,0.9)'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 34, cy + 12); ctx.lineTo(cx + 34, cy + 12); ctx.lineTo(cx + 46, cy + 46);
    ctx.quadraticCurveTo(cx + 50, cy + 58, cx + 34, cy + 58); ctx.lineTo(cx - 34, cy + 58); ctx.quadraticCurveTo(cx - 50, cy + 58, cx - 46, cy + 46); ctx.closePath();
    ctx.fillStyle = d.ac; ctx.fill();
    box(ctx, cx - 20, cy - 76, 40, 10, 4, '#e2e8f0');
    for (const [x, y, r] of [[cx - 10, cy + 30, 6], [cx + 12, cy + 40, 4.5], [cx + 2, cy - 6, 5], [cx - 4, cy - 36, 3.5]]) disc(ctx, x, y, r, '#fff7c2');
    label(ctx, '$', cx + 18, cy + 26, 20, '#78350f');
  },
});

BOSS_GLYPH.house = (c) => {
  // a blank face under a three-pronged jester cap
  for (const [x, y, qx, qy] of [[18, 34, 26, 4], [78, 34, 70, 4]]) { c.beginPath(); c.moveTo(34, 40); c.quadraticCurveTo(qx, qy, x, y); c.quadraticCurveTo(qx, 30, 62, 40); c.stroke(); }
  c.beginPath(); c.moveTo(36, 40); c.quadraticCurveTo(48, 0, 48, 6); c.quadraticCurveTo(50, 20, 60, 40); c.closePath(); c.fill(); c.stroke();
  oval(c, 48, 60, 22, 24, '#fff', true);
  disc(c, 18, 34, 4, '#fff'); disc(c, 78, 34, 4, '#fff'); disc(c, 48, 8, 4, '#fff');
};
