// Crisp original procedural Canvas card illustrations (rendered at 2x 176x244):
// Playing cards (with authentic pip layouts & stylized J/Q/K court portraits),
// 35 distinct Joker illustrations, Planet cards, Tarot cards, Vouchers & Booster Packs.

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
    const badge = { bonus:'+C', mult:'+M', wild:'★', glass:'×2', steel:'×1.5', gold:'$', lucky:'♣' }[card.enh];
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
  } else {
    // Rich iconic glyph + jester badge for remaining Jokers
    drawJesterFace(ctx, cx, cy - 6, 0.78, def.ac, def.ac2, id === 'baron' ? 'smug' : 'happy', id === 'steel_joker' ? '#cbd5e1' : id === 'golden' ? '#fde047' : id === 'green' ? '#86efac' : '#fff6e8');
    const sym = {
      even_steven:'246', odd_todd:'135', scholar:'A+', smiley:'☺',
      golden:'$', green:'+M', steel_joker:'Fe', four_fingers:'4×',
      baron:'K', duo:'×2', tribe:'×2',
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
