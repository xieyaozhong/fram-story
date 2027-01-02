// Playing-card typography, suit pips, Boss emblems and vector fallbacks.

import { RANK_LABEL, SUIT_INFO, HANDS, RARITY_INFO, TRINE_MAP, FUSE } from './data.js';
import { paintIllustratedCard, paintIllustratedBack, withTile, asVector, strokeSign } from './cardArt.js';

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
  const key = card.enh === 'stone' || card.enh === 'junk' ? card.enh : card.rank >= 11 ? card.suit + card.rank : null;
  if (!withTile(canvas, key, blit => drawPlayingCard(canvas, card, highContrast, blit), () => drawPlayingCard(canvas, card, highContrast))) {
    drawPlayingCard(canvas, card, highContrast);
  }
}

// A badge in the bottom left corner for the enhancements with a life of their own: how full the battery is,
// that a bomb is a bomb… (the top right stays free for Boss marks, the bottom right for the seal).
function paintEnhBadge(ctx, card) {
  const x = 31, y = H - 33;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const plate = (w, fill, edge) => {
    const rim = ctx.createLinearGradient(x, y - 20, x, y + 20);
    rim.addColorStop(0, '#fff4c6'); rim.addColorStop(0.3, edge);
    rim.addColorStop(0.7, fill); rim.addColorStop(1, edge);
    const enamel = ctx.createLinearGradient(x, y - 20, x, y + 20);
    enamel.addColorStop(0, edge); enamel.addColorStop(0.4, fill); enamel.addColorStop(1, '#08091b');
    box(ctx, x - 22, y - 20, w + 4, 44, 13, '#20112399', false);
    ctx.strokeStyle = rim; ctx.lineWidth = 3;
    box(ctx, x - 20, y - 20, w, 40, 11, enamel);
  };
  if (card.enh === 'bomb') {
    plate(40, '#3b0d06', '#fb923c');
    const shell = ctx.createRadialGradient(x - 7, y - 2, 1, x - 3, y + 3, 13);
    shell.addColorStop(0, '#ced9ff'); shell.addColorStop(0.45, '#3b4266'); shell.addColorStop(1, '#080715');
    ctx.strokeStyle = '#ffd89b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 2, y - 6); ctx.quadraticCurveTo(x + 5, y - 16, x + 11, y - 10); ctx.stroke();
    ctx.lineWidth = 2;
    disc(ctx, x - 3, y + 3, 12, shell);
    drawSuit(ctx, 'D', x + 11, y - 10, 8, '#ffb310');
    disc(ctx, x + 11, y - 10, 3, '#fffbd4', false);
  } else if (card.enh === 'battery') {
    const n = card.charge || 0;
    plate(n > 0 ? 56 : 40, n > 0 ? '#083344' : '#1f2937', n > 0 ? '#22d3ee' : '#64748b');
    const bolt = ctx.createLinearGradient(x, y - 15, x, y + 15);
    bolt.addColorStop(0, '#fffbd2'); bolt.addColorStop(0.5, '#ffdf39'); bolt.addColorStop(1, '#f78c13');
    ctx.fillStyle = n > 0 ? bolt : '#9baac2';
    ctx.beginPath(); ctx.moveTo(x + 3, y - 15); ctx.lineTo(x - 9, y + 3); ctx.lineTo(x - 1, y + 3); ctx.lineTo(x - 4, y + 15); ctx.lineTo(x + 9, y - 3); ctx.lineTo(x + 1, y - 3); ctx.closePath(); ctx.fill();
    if (n > 0) label(ctx, String(n), x + 22, y + 1, n > 9 ? 18 : 25, '#d8ffff');
  } else if (card.enh === 'twin') {
    plate(40, '#3b0764', '#e879f9');
    ctx.strokeStyle = '#ffd891'; ctx.lineWidth = 2;
    box(ctx, x - 5, y - 15, 18, 23, 3, '#a855f7');
    ctx.strokeStyle = '#3b0764';
    box(ctx, x - 14, y - 9, 20, 24, 3, '#fff7ff');
    label(ctx, '2', x - 4, y + 4, 19, '#6b21a8');
  } else if (card.enh === 'spirit') {
    plate(40, '#1e1b4b', '#a5b4fc');
    const glow = ctx.createLinearGradient(x, y - 13, x, y + 13);
    glow.addColorStop(0, '#ffffff'); glow.addColorStop(0.5, '#d9fcff'); glow.addColorStop(1, '#8885ff');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.moveTo(x - 11, y + 13); ctx.lineTo(x - 11, y - 2); ctx.arc(x, y - 2, 11, Math.PI, 0); ctx.lineTo(x + 11, y + 13);
    ctx.lineTo(x + 5.5, y + 8); ctx.lineTo(x, y + 13); ctx.lineTo(x - 5.5, y + 8); ctx.closePath(); ctx.fill();
    for (const dx of [-4, 4]) oval(ctx, x + dx, y - 2, 2.5, 3.5, '#211851', false);
  }
  ctx.restore();
}

// Waste paper from the Copier: a smudged print nobody can read.
function paintJunkFace(ctx, card, blit) {
  const n = parseInt(String(card.uid || '').slice(1), 10) || 7;
  if (blit) {
    blit(ctx, 0, 0, W, H);
    // Stamp each copy separately, below the Copier's eye.
    return stampJunk(ctx, H * 0.61, -0.12 - (n % 7) * 0.02);
  }
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#f1f5f9'); g.addColorStop(0.55, '#d8dee6'); g.addColorStop(1, '#b6bfca');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(71,85,105,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const y = 30 + ((n * 37 + i * 61) % 180); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + ((i * 53 + n) % 60) - 30); ctx.stroke(); }
  ctx.fillStyle = 'rgba(71,85,105,0.55)';
  for (let i = 0; i < 9; i++) { if (i === 4) continue; const w = 50 + ((n * 13 + i * 29) % 70); ctx.fillRect(26, 42 + i * 19, w, 7); }
  ctx.fillStyle = 'rgba(15,23,42,0.1)'; ctx.fillRect(0, (n * 23) % 150, W, 26);
  stampJunk(ctx, H / 2 + 4, -0.2);
}

function stampJunk(ctx, y, angle) {
  ctx.save(); ctx.translate(W / 2, y); ctx.rotate(angle);
  ctx.strokeStyle = '#bd141c'; ctx.lineWidth = 5; ctx.strokeRect(-62, -27, 124, 54);
  ctx.lineWidth = 1.5; ctx.strokeRect(-56, -21, 112, 42);
  label(ctx, '廢 紙', 0, 2, 34, '#bd141c', 'Noto Sans TC');
  ctx.restore();
}

function drawPlayingCard(canvas, card, highContrast, blit) {
  canvas.width = W * 1.5; canvas.height = H * 1.5;
  const ctx = canvas.getContext('2d');
  ctx.scale(1.5, 1.5);
  ctx.imageSmoothingQuality = 'high';
  if (card.enh === 'junk') return paintJunkFace(ctx, card, blit);
  if (card.enh === 'stone') {
    if (!blit) return paintStoneFace(ctx);
    ctx.fillStyle = '#102332'; ctx.fillRect(0, 0, W, H);
    blit(ctx, 0, 26, W, W);
    ctx.strokeStyle = '#8cd5cf'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(7, 7, W - 14, H - 14, 10); ctx.stroke();
    label(ctx, '+50', W / 2, 217, 29, '#acffea');
    return;
  }
  const col = getSuitColor(card.suit, highContrast);
  const lbl = RANK_LABEL[card.rank];

  // Keep the stock transparent for the enhancement and edition finishes.
  ctx.strokeStyle = '#a5713266'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(6, 6, W - 12, H - 12, 11); ctx.stroke();
  for (const y of [22, H - 22]) {
    ctx.fillStyle = '#ae7c3f99'; ctx.fillRect(54, y - 1, 22, 2); ctx.fillRect(100, y - 1, 22, 2);
    drawSuit(ctx, 'D', 88, y, 7, '#bc8f49');
  }

  // Corner rank & suit (top-left & bottom-right)
  ctx.fillStyle = col;
  ctx.font = `900 ${card.rank === 10 ? 32 : 38}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(lbl, 26, 11, 37);
  drawSuit(ctx, card.suit, 26, 63, 14, col);

  ctx.save();
  ctx.translate(W - 26, H - 11);
  ctx.rotate(Math.PI);
  ctx.fillText(lbl, 0, 0, 37);
  drawSuit(ctx, card.suit, 0, 52, 14, col);
  ctx.restore();

  // Center illustration
  if (blit) {
    // Recess both corners of the image to keep the index clear, even in a fan.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(46, 41); ctx.lineTo(154, 41); ctx.quadraticCurveTo(164, 41, 164, 51);
    ctx.lineTo(164, 164); ctx.lineTo(147, 164); ctx.quadraticCurveTo(130, 164, 130, 181);
    ctx.lineTo(130, 203); ctx.lineTo(22, 203); ctx.quadraticCurveTo(12, 203, 12, 193);
    ctx.lineTo(12, 80); ctx.lineTo(29, 80); ctx.quadraticCurveTo(46, 80, 46, 63);
    ctx.closePath();
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke();
    ctx.clip();
    blit(ctx, 12, 41, 152, 162);
    ctx.strokeStyle = '#ffe09b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  } else if (card.rank === 14) {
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
      ctx.translate(W / 2 + (nx - 0.5) * (W - 16), ny * H);
      if (ny > 0.58) ctx.rotate(Math.PI);
      drawSuit(ctx, card.suit, 0, 1.8, r, '#40231755');
      const ink = ctx.createLinearGradient(0, -r, 0, r);
      ink.addColorStop(0, col); ink.addColorStop(1, col + 'cf');
      drawSuit(ctx, card.suit, 0, 0, r, ink);
      ctx.restore();
    }
  }

  // Enhancement micro-tag at top-right if enhanced
  const badge = { bonus:'+C', mult:'+M', wild:'★', glass:'×2', steel:'×1.5', gold:'$', lucky:'♣', bomb: card.lit != null ? `×${FUSE[card.fuse || 0]}` : '×3', battery: card.charge ? `×${1 + 0.5 * card.charge}` : '' }[card.enh];
  if (badge) {
    const bcol = { bonus:'#009dff', mult:'#fe5f55', wild:'#9b5de5', glass:'#0284c7', steel:'#475569', gold:'#ca8a04', lucky:'#16a34a', bomb:'#c2410c', battery:'#0e7490' }[card.enh];
    ctx.fillStyle = bcol; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W - 46, 12, 34, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 16px "Fredoka", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(badge, W - 29, 23, 30);
  }
  if (card.enh) paintEnhBadge(ctx, card);
}

export function paintJokerCard(canvas, def) {
  if (paintIllustratedCard(canvas, 'joker', def, () => asVector(() => paintJokerCard(canvas, def)))) return;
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
  if (paintIllustratedCard(canvas, 'planet', def, () => asVector(() => paintPlanetCard(canvas, def)))) return;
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
  if (paintIllustratedCard(canvas, 'tarot', def, () => asVector(() => paintTarotCard(canvas, def)))) return;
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
  if (paintIllustratedCard(canvas, 'voucher', def, () => asVector(() => paintVoucherCard(canvas, def)))) return;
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
  if (paintIllustratedCard(canvas, 'pack', def, () => asVector(() => paintPackCard(canvas, def)))) return;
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
  // ----- Build Jokers -----
  castle(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 34, cy - 30, 68, 74, 2, '#cbd5e1');
    for (const x of [-34, -10, 14]) box(ctx, cx + x, cy - 52, 20, 24, 2, '#cbd5e1');
    ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.fillRect(cx + 6, cy - 28, 26, 70);
    ctx.beginPath(); ctx.moveTo(cx - 13, cy + 44); ctx.lineTo(cx - 13, cy + 16); ctx.arc(cx, cy + 16, 13, Math.PI, 0); ctx.lineTo(cx + 13, cy + 44); ctx.closePath(); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke();
    box(ctx, cx - 26, cy - 18, 10, 15, 2, '#1e293b'); box(ctx, cx + 16, cy - 18, 10, 15, 2, '#1e293b');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const y of [54, 66]) { ctx.beginPath(); for (let x = -56; x <= 56; x += 4) { const yy = cy + y + Math.sin((x + y * 3) / 7) * 3; if (x === -56) ctx.moveTo(cx + x, yy); else ctx.lineTo(cx + x, yy); } ctx.stroke(); }
  },
  trading(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.translate(cx - 22, cy - 4); ctx.rotate(-0.25); box(ctx, -25, -37, 50, 70, 6, '#fff'); drawSuit(ctx, 'S', 0, -2, 15, '#1e293b');
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; line(ctx, [[-22, 28], [22, -32]]); ctx.restore();
    ink(ctx, 4.5); disc(ctx, cx + 30, cy + 26, 27, '#f5c23b'); disc(ctx, cx + 30, cy + 26, 19, null); label(ctx, '$', cx + 30, cy + 28, 28, '#78350f');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx + 8, cy - 18, 38, Math.PI * 1.22, Math.PI * 1.86); ctx.stroke();
    ink(ctx, 3); poly(ctx, [[cx + 36, cy - 54], [cx + 52, cy - 32], [cx + 26, cy - 30]], d.ac2);
  },
  hit_road(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    disc(ctx, cx, cy - 20, 32, d.ac2);
    ctx.strokeStyle = d.ac; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; line(ctx, [[cx + Math.cos(a) * 40, cy - 20 + Math.sin(a) * 40], [cx + Math.cos(a) * 52, cy - 20 + Math.sin(a) * 52]]); }
    ink(ctx, 4.5); poly(ctx, [[cx - 62, cy - 12], [cx + 62, cy - 12], [cx + 62, cy + 68], [cx - 62, cy + 68]], '#44403c');
    poly(ctx, [[cx - 7, cy - 12], [cx + 7, cy - 12], [cx + 44, cy + 68], [cx - 44, cy + 68]], '#78716c');
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.setLineDash([10, 9]); line(ctx, [[cx, cy - 4], [cx, cy + 68]]); ctx.setLineDash([]);
    ctx.save(); ctx.translate(cx + 36, cy + 18); ctx.rotate(0.45); ink(ctx, 4); box(ctx, -15, -21, 30, 42, 4, '#fff'); label(ctx, 'J', 0, 1, 26, '#dc2626'); ctx.restore();
  },
  shoot_moon(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    const g = ctx.createRadialGradient(cx - 14, cy - 22, 4, cx, cy - 4, 52);
    g.addColorStop(0, '#fffbeb'); g.addColorStop(0.6, '#fde68a'); g.addColorStop(1, '#ca8a04');
    disc(ctx, cx, cy - 4, 48, g);
    for (const [x, y, r] of [[-24, -26, 8], [24, 12, 10], [-18, 22, 6], [16, -30, 5]]) disc(ctx, cx + x, cy - 4 + y, r, 'rgba(161,98,7,0.28)', false);
    label(ctx, 'Q', cx, cy - 2, 52, '#312e81');
    for (const [x, y, r] of [[-52, -52, 7], [54, -40, 5], [-48, 50, 5], [50, 56, 8]]) drawSuit(ctx, 'D', cx + x, cy + y, r, d.ac);
  },
  mime(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (let i = 0; i < 6; i++) box(ctx, cx - 54 + i * 18, cy + 42, 18, 28, 0, i % 2 ? '#0f172a' : '#fff');
    ink(ctx, 4.5); oval(ctx, cx, cy - 2, 38, 46, '#fff');
    ctx.beginPath(); ctx.ellipse(cx + 4, cy - 44, 44, 17, -0.15, 0, Math.PI * 2); ctx.fillStyle = '#0f172a'; ctx.fill(); ctx.stroke();
    disc(ctx, cx + 6, cy - 63, 5, '#0f172a');
    for (const s of [-1, 1]) { poly(ctx, [[cx + s * 15, cy - 24], [cx + s * 22, cy - 8], [cx + s * 15, cy + 8], [cx + s * 8, cy - 8]], '#0f172a', false); disc(ctx, cx + s * 15, cy - 8, 4, '#fff', false); }
    disc(ctx, cx - 26, cy + 12, 7, 'rgba(239,68,68,0.45)', false); disc(ctx, cx + 26, cy + 12, 7, 'rgba(239,68,68,0.45)', false);
    ink(ctx, 3.5); oval(ctx, cx, cy + 24, 9, 5, d.ac2);
  },
  blackboard(ctx, cx, cy, d) {
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
    box(ctx, cx - 56, cy - 52, 112, 86, 4, '#1f3d2b');
    drawSuit(ctx, 'S', cx - 25, cy - 12, 21, '#f8fafc'); drawSuit(ctx, 'C', cx + 25, cy - 12, 21, '#f8fafc');
    ctx.strokeStyle = 'rgba(248,250,252,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; line(ctx, [[cx - 46, cy + 20], [cx - 10, cy + 20]]); line(ctx, [[cx + 6, cy + 20], [cx + 46, cy + 20]]);
    ink(ctx, 3.5); box(ctx, cx - 52, cy + 40, 26, 9, 3, '#fff'); box(ctx, cx - 20, cy + 40, 16, 9, 3, d.ac2);
    label(ctx, '×3', cx + 30, cy + 54, 28, d.ac2);
  },
  bootstraps(ctx, cx, cy, d) {
    ink(ctx, 3.5);
    [[-42, 2], [-14, 4], [14, 6]].forEach(([x, n]) => { for (let k = 0; k < n; k++) oval(ctx, cx + x + 14, cy + 58 - k * 13, 17, 8, k === n - 1 ? '#fde047' : '#f5c23b'); });
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(ctx, [[cx - 46, cy + 4], [cx - 12, cy - 22], [cx + 34, cy - 52]]);
    ctx.strokeStyle = d.ac; ctx.lineWidth = 6; line(ctx, [[cx - 46, cy + 4], [cx - 12, cy - 22], [cx + 34, cy - 52]]);
    ink(ctx, 4); poly(ctx, [[cx + 24, cy - 68], [cx + 52, cy - 64], [cx + 42, cy - 38]], d.ac);
  },
  to_moon(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    disc(ctx, cx, cy - 2, 34, '#f5c23b'); disc(ctx, cx, cy - 2, 26, null); label(ctx, '%', cx, cy, 34, '#78350f');
    for (const [a0, a1] of [[1.12, 1.82], [0.12, 0.82]]) {
      ctx.strokeStyle = d.ac2; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy - 2, 51, Math.PI * a0, Math.PI * a1); ctx.stroke();
      const ax = cx + Math.cos(Math.PI * a1) * 51, ay = cy - 2 + Math.sin(Math.PI * a1) * 51, t = Math.PI * a1 + Math.PI / 2;
      ctx.fillStyle = d.ac2; ctx.beginPath(); ctx.moveTo(ax + Math.cos(t) * 14, ay + Math.sin(t) * 14); ctx.lineTo(ax + Math.cos(t + 2.2) * 11, ay + Math.sin(t + 2.2) * 11); ctx.lineTo(ax + Math.cos(t - 2.2) * 11, ay + Math.sin(t - 2.2) * 11); ctx.closePath(); ctx.fill();
    }
    ink(ctx, 3); disc(ctx, cx - 50, cy + 56, 9, '#f5c23b'); disc(ctx, cx + 52, cy - 58, 7, '#f5c23b');
  },
  rocket(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx - 4, cy + 2); ctx.rotate(0.55);
    ink(ctx, 4.5);
    poly(ctx, [[-12, 40], [0, 76], [12, 40]], '#fde047'); poly(ctx, [[-6, 40], [0, 60], [6, 40]], '#f97316', false);
    poly(ctx, [[-20, 22], [-38, 48], [-20, 40]], d.ac); poly(ctx, [[20, 22], [38, 48], [20, 40]], d.ac);
    ctx.beginPath(); ctx.moveTo(0, -68); ctx.bezierCurveTo(30, -38, 24, 10, 20, 40); ctx.lineTo(-20, 40); ctx.bezierCurveTo(-24, 10, -30, -38, 0, -68); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(15,23,42,0.12)'; ctx.fillRect(4, -40, 16, 78);
    disc(ctx, 0, -16, 12, '#38bdf8'); label(ctx, '$', 0, 20, 22, d.ac);
    ctx.restore();
    for (const [x, y, r] of [[-48, -52, 6], [-56, -8, 4], [48, 56, 5]]) drawSuit(ctx, 'D', cx + x, cy + y, r, d.ac2);
  },
  erosion(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 40, cy - 56], [cx + 14, cy - 56], [cx + 26, cy - 32], [cx + 12, cy - 10], [cx + 28, cy + 12], [cx + 10, cy + 34], [cx + 18, cy + 58], [cx - 40, cy + 58]], '#fff');
    drawSuit(ctx, 'S', cx - 14, cy, 19, '#57534e');
    ink(ctx, 3);
    for (const [x, y, r] of [[40, -44, 7], [50, -16, 5], [44, 14, 6], [56, 38, 4], [36, 56, 5]]) poly(ctx, [[cx + x - r, cy + y + r * 0.6], [cx + x, cy + y - r], [cx + x + r, cy + y + r * 0.5]], '#e7e5e4');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; ctx.lineCap = 'round'; line(ctx, [[cx + 30, cy - 66], [cx + 58, cy - 66]]); line(ctx, [[cx + 34, cy + 70], [cx + 58, cy + 70]]);
  },
  glass_joker(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy, 0.86, d.ac, d.ac2, 'flat', '#e0f2fe');
    const crack = [[cx - 8, cy - 66], [cx + 6, cy - 24], [cx - 14, cy + 4], [cx + 8, cy + 30], [cx - 4, cy + 62]];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; line(ctx, crack); line(ctx, [[cx + 6, cy - 24], [cx + 36, cy - 38]]); line(ctx, [[cx - 14, cy + 4], [cx - 44, cy + 14]]);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; line(ctx, crack); line(ctx, [[cx + 6, cy - 24], [cx + 36, cy - 38]]); line(ctx, [[cx - 14, cy + 4], [cx - 44, cy + 14]]);
    ink(ctx, 3); for (const [x, y] of [[50, 44], [-52, -40], [54, -8]]) poly(ctx, [[cx + x, cy + y - 10], [cx + x + 8, cy + y + 6], [cx + x - 7, cy + y + 4]], 'rgba(186,230,253,0.95)');
  },
  hologram(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 32, cy + 48, 64, 16, 5, '#334155'); disc(ctx, cx, cy + 48, 7, d.ac);
    poly(ctx, [[cx - 14, cy + 46], [cx + 14, cy + 46], [cx + 48, cy - 64], [cx - 48, cy - 64]], 'rgba(34,211,238,0.20)', false);
    ctx.strokeStyle = d.ac; ctx.lineWidth = 4; box(ctx, cx - 27, cy - 56, 54, 76, 6, 'rgba(240,171,252,0.30)');
    drawSuit(ctx, 'D', cx, cy - 18, 17, d.ac);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; for (let y = -50; y < 18; y += 8) line(ctx, [[cx - 23, cy + y], [cx + 23, cy + y]]);
    label(ctx, '+', cx + 44, cy + 18, 30, d.ac2);
  },
  dna(ctx, cx, cy, d) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const strand = (ph) => { ctx.beginPath(); for (let i = 0; i <= 44; i++) { const y = cy - 66 + i * 3, x = cx + Math.sin(i * 0.2 + ph) * 30; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); };
    ctx.strokeStyle = 'rgba(15,23,42,0.4)'; ctx.lineWidth = 4;
    for (let i = 2; i <= 42; i += 4) { const y = cy - 66 + i * 3, dx = Math.sin(i * 0.2) * 30; line(ctx, [[cx + dx, y], [cx - dx, y]]); }
    for (const [ph, col] of [[Math.PI, d.ac2], [0, d.ac]]) { ctx.strokeStyle = INK; ctx.lineWidth = 11; strand(ph); ctx.strokeStyle = col; ctx.lineWidth = 6; strand(ph); }
  },
  flower_pot(ctx, cx, cy, d) {
    const fl = [[-38, -22, 'S', '#1e293b'], [-13, -50, 'H', '#dc2626'], [14, -48, 'C', '#15803d'], [40, -20, 'D', '#ea580c']];
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const [x, y] of fl) line(ctx, [[cx + x * 0.35, cy + 24], [cx + x, cy + y + 14]]);
    for (const [x, y, s, c] of fl) { ink(ctx, 3.5); disc(ctx, cx + x, cy + y, 18, '#fff'); drawSuit(ctx, s, cx + x, cy + y, 11, c); }
    ink(ctx, 4.5); poly(ctx, [[cx - 32, cy + 28], [cx + 32, cy + 28], [cx + 23, cy + 68], [cx - 23, cy + 68]], d.ac);
    box(ctx, cx - 39, cy + 18, 78, 15, 4, '#ea580c');
  },
  ancient(ctx, cx, cy, d) {
    ctx.strokeStyle = d.ac; ctx.lineWidth = 7; oval(ctx, cx, cy, 53, 67, '#5b3a1e');
    drawJesterFace(ctx, cx, cy + 6, 0.68, '#a16207', '#78716c', 'smug', '#e7d3a8');
    ctx.strokeStyle = '#f5e6b8'; ctx.lineWidth = 2; oval(ctx, cx, cy, 46, 60, null);
    ctx.strokeStyle = 'rgba(66,32,6,0.7)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; line(ctx, [[cx + 30, cy - 52], [cx + 20, cy - 30], [cx + 30, cy - 14]]); line(ctx, [[cx - 36, cy + 30], [cx - 24, cy + 44]]);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) drawSuit(ctx, 'D', cx + Math.cos(a) * 53, cy + Math.sin(a) * 67, 6, d.ac);
  },
  seeing_double(ctx, cx, cy, d) {
    ctx.save(); ctx.globalAlpha = 0.78; drawSuit(ctx, 'C', cx - 13, cy - 20, 36, d.ac2); drawSuit(ctx, 'C', cx + 13, cy - 20, 36, d.ac); ctx.restore();
    ink(ctx, 4.5); disc(ctx, cx - 23, cy + 48, 17, 'rgba(124,58,237,0.5)'); disc(ctx, cx + 23, cy + 48, 17, 'rgba(21,128,61,0.5)');
    line(ctx, [[cx - 6, cy + 46], [cx + 6, cy + 46]]); line(ctx, [[cx - 40, cy + 44], [cx - 54, cy + 36]]); line(ctx, [[cx + 40, cy + 44], [cx + 54, cy + 36]]);
  },
  campfire(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    for (const r of [-0.35, 0.35]) { ctx.save(); ctx.translate(cx, cy + 52); ctx.rotate(r); box(ctx, -46, -8, 92, 16, 7, '#7c4a1e'); ctx.restore(); }
    const flame = (s, fill, st) => { ctx.beginPath(); ctx.moveTo(cx, cy + 44 - 110 * s); ctx.bezierCurveTo(cx + 46 * s, cy + 44 - 60 * s, cx + 44 * s, cy + 44 - 8 * s, cx, cy + 44); ctx.bezierCurveTo(cx - 46 * s, cy + 44 - 8 * s, cx - 34 * s, cy + 44 - 50 * s, cx - 16 * s, cy + 44 - 66 * s); ctx.bezierCurveTo(cx - 10 * s, cy + 44 - 50 * s, cx - 2 * s, cy + 44 - 64 * s, cx, cy + 44 - 110 * s); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (st) ctx.stroke(); };
    flame(1, d.ac, true); flame(0.62, d.ac2, false); flame(0.3, '#fff7c2', false);
    for (const [x, y] of [[-40, -30], [42, -44], [34, -4]]) drawSuit(ctx, 'D', cx + x, cy + y, 5, d.ac2);
  },
  swashbuckler(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.translate(cx + 6, cy - 8); ctx.rotate(-0.65); box(ctx, -5, -66, 10, 92, 4, '#cbd5e1'); box(ctx, -15, 22, 30, 8, 3, '#f5c23b'); box(ctx, -5, 30, 10, 22, 3, '#7c2d12'); ctx.restore();
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 42, cy + 16); ctx.quadraticCurveTo(cx, cy - 30, cx + 42, cy + 16); ctx.closePath(); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.stroke();
    for (const [x, y] of [[-22, 6], [0, -4], [22, 6], [-10, 10], [12, 10]]) disc(ctx, cx + x, cy + y, 10, '#f5c23b');
    box(ctx, cx - 42, cy + 14, 84, 48, 5, '#92400e'); box(ctx, cx - 42, cy + 30, 84, 8, 0, d.ac);
    box(ctx, cx - 9, cy + 24, 18, 20, 3, '#f5c23b'); disc(ctx, cx, cy + 32, 3, INK, false);
  },
  gift_card(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 42, cy - 6, 84, 64, 5, d.ac); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(cx + 12, cy - 4, 28, 60);
    box(ctx, cx - 48, cy - 26, 96, 22, 5, '#f472b6');
    box(ctx, cx - 9, cy - 26, 18, 84, 0, d.ac2);
    oval(ctx, cx - 17, cy - 40, 17, 10, d.ac2, true, 0.5); oval(ctx, cx + 17, cy - 40, 17, 10, d.ac2, true, -0.5); disc(ctx, cx, cy - 33, 7, d.ac2);
    ctx.save(); ctx.translate(cx + 40, cy - 52); ctx.rotate(0.25); ink(ctx, 3); box(ctx, -17, -11, 34, 22, 4, '#fff'); label(ctx, '+$1', 0, 1, 14, d.ac); ctx.restore();
  },
  stencil(ctx, cx, cy, d) {
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; ctx.setLineDash([9, 7]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    box(ctx, cx - 42, cy - 62, 84, 126, 8, null);
    ctx.beginPath(); ctx.moveTo(cx - 26, cy + 2); ctx.lineTo(cx - 34, cy - 30); ctx.lineTo(cx - 12, cy - 14); ctx.lineTo(cx, cy - 44); ctx.lineTo(cx + 12, cy - 14); ctx.lineTo(cx + 34, cy - 30); ctx.lineTo(cx + 26, cy + 2); ctx.closePath(); ctx.stroke();
    oval(ctx, cx, cy + 24, 23, 21, null);
    ctx.setLineDash([]);
    for (const x of [-34, 34]) disc(ctx, cx + x, cy - 30, 4, d.ac, false); disc(ctx, cx, cy - 44, 4, d.ac, false);
  },
  baseball(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 43, cy - 64, 86, 128, 8, '#fff');
    ink(ctx, 3); box(ctx, cx - 35, cy - 56, 70, 80, 4, d.ac2);
    ink(ctx, 4); disc(ctx, cx, cy - 16, 28, '#fff');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy - 16, 26, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = d.ac; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx - 34, cy - 16, 26, -1, 1); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 34, cy - 16, 26, Math.PI - 1, Math.PI + 1); ctx.stroke();
    ctx.restore();
    label(ctx, '×1.5', cx, cy + 45, 22, d.ac);
  },
  riffraff(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx - 28, cy - 22, 0.44, '#64748b', '#94a3b8', 'flat');
    drawJesterFace(ctx, cx + 28, cy - 22, 0.44, '#94a3b8', '#64748b', 'happy');
    drawJesterFace(ctx, cx, cy + 28, 0.54, d.ac2, d.ac, 'smug');
  },
  dice(ctx, cx, cy, d) {
    const die = (x, y, rot, col) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ink(ctx, 4.5); box(ctx, -27, -27, 54, 54, 10, '#fff'); ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.fillRect(6, -24, 18, 48); for (const px of [-13, 13]) for (const py of [-15, 0, 15]) disc(ctx, px, py, 5.2, col, false); ctx.restore(); };
    die(cx - 20, cy - 24, -0.22, d.ac2); die(cx + 22, cy + 24, 0.26, d.ac);
    for (const [x, y, r] of [[44, -50, 7], [-48, 44, 6]]) drawSuit(ctx, 'D', cx + x, cy + y, r, '#f5c23b');
  },
  lucky_cat(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    oval(ctx, cx + 44, cy - 34, 12, 21, '#fff', true, 0.15);
    poly(ctx, [[cx - 40, cy - 28], [cx - 36, cy - 66], [cx - 8, cy - 46]], '#fff'); poly(ctx, [[cx + 40, cy - 28], [cx + 36, cy - 66], [cx + 8, cy - 46]], '#fff');
    poly(ctx, [[cx - 33, cy - 38], [cx - 32, cy - 56], [cx - 18, cy - 46]], '#fda4af', false); poly(ctx, [[cx + 33, cy - 38], [cx + 32, cy - 56], [cx + 18, cy - 46]], '#fda4af', false);
    oval(ctx, cx, cy + 36, 40, 32, '#fff'); oval(ctx, cx, cy - 14, 43, 36, '#fff');
    ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 17, cy - 16, 8, Math.PI, 0); ctx.stroke(); }
    poly(ctx, [[cx - 5, cy - 6], [cx + 5, cy - 6], [cx, cy]], '#fb7185', false);
    ctx.lineWidth = 3; line(ctx, [[cx, cy], [cx, cy + 5]]); ctx.beginPath(); ctx.arc(cx - 6, cy + 5, 6, 0, Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 6, cy + 5, 6, 0, Math.PI); ctx.stroke();
    for (const s of [-1, 1]) { line(ctx, [[cx + s * 22, cy - 2], [cx + s * 40, cy - 6]]); line(ctx, [[cx + s * 22, cy + 4], [cx + s * 40, cy + 6]]); }
    ink(ctx, 4); box(ctx, cx - 27, cy + 16, 54, 9, 4, d.ac2); disc(ctx, cx, cy + 42, 17, '#f5c23b'); label(ctx, '$', cx, cy + 43, 20, '#78350f');
  },
  bloodstone(ctx, cx, cy, d) {
    const pts = [[0, -62], [45, -34], [45, 26], [0, 60], [-45, 26], [-45, -34]].map(([x, y]) => [cx + x, cy + y]);
    ink(ctx, 4.5); poly(ctx, pts, '#9f1239');
    poly(ctx, [[cx, cy - 62], [cx + 45, cy - 34], [cx, cy - 8], [cx - 45, cy - 34]], '#e11d48', false);
    poly(ctx, [[cx - 45, cy - 34], [cx, cy - 8], [cx, cy + 60], [cx - 45, cy + 26]], '#be123c', false);
    ink(ctx, 2.5); line(ctx, [[cx - 45, cy - 34], [cx, cy - 8], [cx + 45, cy - 34]]); line(ctx, [[cx, cy - 8], [cx, cy + 60]]);
    ink(ctx, 4.5); poly(ctx, pts, null);
    drawSuit(ctx, 'H', cx, cy + 8, 15, d.ac2);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(cx - 20, cy - 36, 12, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  },
  ride_bus(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 56, cy - 34, 112, 66, 10, d.ac);
    for (let i = 0; i < 4; i++) box(ctx, cx - 47 + i * 24, cy - 24, 19, 22, 3, '#bae6fd');
    box(ctx, cx - 56, cy + 6, 112, 9, 0, d.ac2);
    disc(ctx, cx + 48, cy + 20, 5, '#fef9c3');
    disc(ctx, cx - 28, cy + 36, 14, '#1e293b'); disc(ctx, cx + 28, cy + 36, 14, '#1e293b'); disc(ctx, cx - 28, cy + 36, 5, '#cbd5e1', false); disc(ctx, cx + 28, cy + 36, 5, '#cbd5e1', false);
    label(ctx, '+1', cx, cy - 54, 26, d.ac2);
  },
  wee(ctx, cx, cy, d) {
    label(ctx, '2', cx, cy - 22, 96, 'rgba(37,99,235,0.20)');
    drawJesterFace(ctx, cx, cy + 34, 0.36, d.ac, d.ac2, 'happy');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; line(ctx, [[cx - 40, cy + 64], [cx + 40, cy + 64]]);
  },
  throwback(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 55, cy - 30, 110, 74, 8, d.ac);
    box(ctx, cx - 43, cy - 20, 86, 36, 4, '#fff');
    for (const s of [-1, 1]) { disc(ctx, cx + s * 20, cy - 2, 11, '#1e293b'); disc(ctx, cx + s * 20, cy - 2, 4, '#fff', false); }
    ink(ctx, 3); box(ctx, cx - 8, cy - 8, 16, 12, 2, '#fde68a');
    ink(ctx, 4); poly(ctx, [[cx - 30, cy + 44], [cx - 22, cy + 24], [cx + 22, cy + 24], [cx + 30, cy + 44]], '#701a75');
    ink(ctx, 3.5); for (const x of [-16, 8]) poly(ctx, [[cx + x + 20, cy - 66], [cx + x, cy - 52], [cx + x + 20, cy - 38]], d.ac2);
  },
  stuntman(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.arc(cx, cy - 2, 50, Math.PI, 0); ctx.lineTo(cx + 50, cy + 28); ctx.quadraticCurveTo(cx + 22, cy + 46, cx - 6, cy + 40); ctx.lineTo(cx - 50, cy + 34); ctx.closePath(); ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 2, cy - 8); ctx.lineTo(cx + 50, cy - 8); ctx.lineTo(cx + 50, cy + 20); ctx.lineTo(cx + 8, cy + 20); ctx.quadraticCurveTo(cx - 8, cy + 8, cx - 2, cy - 8); ctx.closePath(); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; line(ctx, [[cx + 14, cy], [cx + 40, cy]]);
    const star = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; star.push([cx - 22 + Math.cos(a) * r, cy - 24 + Math.sin(a) * r]); }
    ink(ctx, 3); poly(ctx, star, d.ac2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy - 2, 40, Math.PI * 1.08, Math.PI * 1.3); ctx.stroke();
    label(ctx, '+250', cx, cy + 62, 20, d.ac);
  },
  // ----- Second wave of build Jokers -----
  business(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx, cy - 2); ctx.rotate(-0.12);
    ink(ctx, 4.5); box(ctx, -54, -34, 108, 68, 6, '#fff');
    ctx.fillStyle = d.ac; ctx.fillRect(-54, -34, 14, 68);
    drawJesterFace(ctx, -16, -4, 0.3, d.ac, '#dc2626', 'smug');
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const [y, w] of [[-14, 34], [0, 26], [14, 30]]) line(ctx, [[12, y], [12 + w, y]]);
    ctx.restore();
    ink(ctx, 4); disc(ctx, cx + 42, cy + 48, 17, '#f5c23b'); label(ctx, '$', cx + 42, cy + 49, 20, '#78350f');
  },
  reserved(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 34, cy - 56, 68, 70, 14, d.ac); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(cx - 24, cy - 46, 16, 50);
    box(ctx, cx - 46, cy + 6, 92, 26, 8, '#b91c1c');
    box(ctx, cx - 52, cy - 10, 14, 50, 6, '#7f1d1d'); box(ctx, cx + 38, cy - 10, 14, 50, 6, '#7f1d1d');
    box(ctx, cx - 36, cy + 32, 10, 30, 3, '#44403c'); box(ctx, cx + 26, cy + 32, 10, 30, 3, '#44403c');
    ctx.save(); ctx.translate(cx, cy - 22); ctx.rotate(-0.1); ink(ctx, 3.5); box(ctx, -28, -12, 56, 24, 4, d.ac2); label(ctx, '保留', 0, 1, 15, '#451a03'); ctx.restore();
  },
  court(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 44, cy - 18], [cx - 50, cy - 60], [cx - 24, cy - 38], [cx, cy - 68], [cx + 24, cy - 38], [cx + 50, cy - 60], [cx + 44, cy - 18]], d.ac);
    box(ctx, cx - 44, cy - 20, 88, 14, 3, '#fde68a');
    for (const [x, c] of [[-28, '#dc2626'], [0, '#2563eb'], [28, '#16a34a']]) disc(ctx, cx + x, cy - 13, 5, c);
    ['J', 'Q', 'K'].forEach((t, i) => { ink(ctx, 3.5); box(ctx, cx - 53 + i * 37, cy + 8, 32, 46, 5, '#fff'); label(ctx, t, cx - 37 + i * 37, cy + 32, 28, i === 1 ? '#dc2626' : '#1e1b4b'); });
  },
  eight_ball(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    const g = ctx.createRadialGradient(cx - 18, cy - 24, 4, cx, cy, 56);
    g.addColorStop(0, '#6b7280'); g.addColorStop(0.4, '#1f2937'); g.addColorStop(1, '#030712');
    disc(ctx, cx, cy, 52, g);
    disc(ctx, cx - 4, cy - 6, 25, '#fff'); label(ctx, '8', cx - 4, cy - 4, 34, '#111827');
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(cx - 28, cy - 34, 12, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, r] of [[50, -52, 7], [-52, 50, 6]]) drawSuit(ctx, 'D', cx + x, cy + y, r, d.ac2);
  },
  satellite(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    const g = ctx.createRadialGradient(cx - 30, cy + 26, 4, cx - 20, cy + 36, 44); g.addColorStop(0, '#93c5fd'); g.addColorStop(1, '#1e3a8a');
    disc(ctx, cx - 20, cy + 36, 36, g);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx - 20, cy + 36, 52, 14, -0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(cx + 22, cy - 30); ctx.rotate(-0.5);
    ink(ctx, 4); box(ctx, -42, -11, 26, 22, 2, '#38bdf8'); box(ctx, 16, -11, 26, 22, 2, '#38bdf8');
    ctx.lineWidth = 2; for (const x of [-33, -25, 25, 33]) line(ctx, [[x, -11], [x, 11]]);
    ink(ctx, 4); box(ctx, -14, -16, 28, 32, 5, '#e2e8f0'); disc(ctx, 0, 0, 7, d.ac2); line(ctx, [[0, -16], [0, -30]]); disc(ctx, 0, -32, 4, '#f87171');
    ctx.restore();
  },
  vagabond(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.5); box(ctx, -4, -74, 8, 140, 4, '#92400e'); ctx.restore();
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 44); ctx.bezierCurveTo(cx + 62, cy - 50, cx + 66, cy + 20, cx + 24, cy + 22); ctx.bezierCurveTo(cx - 14, cy + 22, cx - 20, cy - 30, cx + 4, cy - 44); ctx.closePath(); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.stroke();
    for (const [x, y] of [[20, -22], [40, -8], [18, 2], [44, -30]]) disc(ctx, cx + x, cy + y, 4, '#fff', false);
    ink(ctx, 3); box(ctx, cx + 30, cy - 4, 16, 14, 2, d.ac2);
    poly(ctx, [[cx + 4, cy - 44], [cx - 6, cy - 60], [cx + 14, cy - 56]], '#dc2626');
    ink(ctx, 3.5); disc(ctx, cx - 40, cy + 52, 11, '#f5c23b'); label(ctx, '4', cx - 40, cy + 53, 14, '#78350f');
  },
  hallucination(ctx, cx, cy, d) {
    ctx.lineCap = 'round';
    for (const [col, off] of [[d.ac2, 0], [d.ac, Math.PI]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath();
      for (let t = 0; t <= 60; t++) { const a = off + t * 0.2, r = 4 + t * 0.95; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ink(ctx, 4); ctx.beginPath(); ctx.moveTo(cx - 30, cy); ctx.quadraticCurveTo(cx, cy - 26, cx + 30, cy); ctx.quadraticCurveTo(cx, cy + 26, cx - 30, cy); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    disc(ctx, cx, cy, 11, d.ac); disc(ctx, cx, cy, 5, INK, false); disc(ctx, cx - 4, cy - 4, 2.5, '#fff', false);
  },
  loyalty(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 54, cy - 44, 108, 88, 8, '#fff');
    ctx.fillStyle = d.ac; ctx.fillRect(cx - 54, cy - 44, 108, 18); ink(ctx, 4.5); box(ctx, cx - 54, cy - 44, 108, 88, 8, null);
    for (let i = 0; i < 6; i++) {
      const x = cx - 32 + (i % 3) * 32, y = cy - 6 + Math.floor(i / 3) * 30;
      ink(ctx, 3); disc(ctx, x, y, 11, i < 5 ? d.ac2 : '#f1f5f9');
      if (i < 5) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; line(ctx, [[x - 5, y], [x - 1, y + 4], [x + 6, y - 5]]); } else label(ctx, '×4', x, y + 1, 11, d.ac);
    }
    label(ctx, '集點', cx, cy + 62, 16, d.ac);
  },
  selzer(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 9, cy - 70, 18, 16, 3, '#94a3b8');
    ctx.beginPath(); ctx.moveTo(cx - 9, cy - 54); ctx.bezierCurveTo(cx - 12, cy - 34, cx - 30, cy - 30, cx - 30, cy - 6); ctx.lineTo(cx - 30, cy + 56); ctx.quadraticCurveTo(cx - 30, cy + 68, cx - 18, cy + 68); ctx.lineTo(cx + 18, cy + 68); ctx.quadraticCurveTo(cx + 30, cy + 68, cx + 30, cy + 56); ctx.lineTo(cx + 30, cy - 6); ctx.bezierCurveTo(cx + 30, cy - 30, cx + 12, cy - 34, cx + 9, cy - 54); ctx.closePath();
    ctx.fillStyle = 'rgba(125,211,252,0.75)'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(cx - 24, cy - 6, 8, 60);
    ink(ctx, 3.5); box(ctx, cx - 30, cy + 4, 60, 30, 0, '#fff'); label(ctx, '10', cx, cy + 20, 20, d.ac2);
    ink(ctx, 2.5); for (const [x, y, r] of [[-8, -18, 4], [10, -26, 3], [14, 48, 4], [-12, 52, 3], [44, -40, 6], [50, -14, 4], [-46, -30, 5]]) disc(ctx, cx + x, cy + y, r, 'rgba(255,255,255,0.85)');
  },
  trousers(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 36, cy - 52], [cx + 36, cy - 52], [cx + 44, cy + 64], [cx + 10, cy + 64], [cx, cy - 6], [cx - 10, cy + 64], [cx - 44, cy + 64]], d.ac);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill((() => { const p = new Path2D(); p.moveTo(cx + 10, cy - 50); p.lineTo(cx + 34, cy - 50); p.lineTo(cx + 42, cy + 62); p.lineTo(cx + 22, cy + 62); p.closePath(); return p; })());
    box(ctx, cx - 38, cy - 62, 76, 14, 3, '#1e3a8a'); box(ctx, cx - 7, cy - 60, 14, 10, 2, d.ac2);
    ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); line(ctx, [[cx - 24, cy - 44], [cx - 30, cy + 60]]); line(ctx, [[cx + 24, cy - 44], [cx + 30, cy + 60]]); ctx.setLineDash([]);
    ink(ctx, 3); box(ctx, cx - 28, cy - 38, 16, 14, 2, '#3b82f6');
  },
  mail(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 54, cy - 34, 108, 72, 5, '#fff');
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; line(ctx, [[cx - 54, cy - 34], [cx, cy + 6], [cx + 54, cy - 34]]);
    ctx.fillStyle = 'rgba(194,65,12,0.12)'; ctx.beginPath(); ctx.moveTo(cx - 54, cy - 34); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx + 54, cy - 34); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? d.ac : d.ac2; ctx.fillRect(cx - 52 + i * 15, cy + 28, 15, 7); }
    ink(ctx, 3); box(ctx, cx + 22, cy - 62, 30, 34, 3, '#fde68a'); label(ctx, '$4', cx + 37, cy - 44, 15, d.ac);
    ink(ctx, 3); disc(ctx, cx - 30, cy + 54, 12, '#dc2626'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; line(ctx, [[cx - 36, cy + 54], [cx - 32, cy + 58], [cx - 24, cy + 49]]);
  },
  faceless(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 46, cy + 68], [cx - 36, cy + 34], [cx - 12, cy + 24], [cx + 12, cy + 24], [cx + 36, cy + 34], [cx + 46, cy + 68]], d.ac);
    poly(ctx, [[cx - 10, cy + 26], [cx, cy + 44], [cx + 10, cy + 26]], '#fff');
    oval(ctx, cx, cy - 8, 32, 38, '#e2e8f0');
    ctx.fillStyle = 'rgba(15,23,42,0.10)'; ctx.beginPath(); ctx.ellipse(cx + 12, cy - 8, 16, 34, 0, 0, Math.PI * 2); ctx.fill();
    box(ctx, cx - 44, cy - 42, 88, 10, 4, '#1e293b');
    ctx.beginPath(); ctx.moveTo(cx - 28, cy - 42); ctx.lineTo(cx - 24, cy - 70); ctx.lineTo(cx + 24, cy - 70); ctx.lineTo(cx + 28, cy - 42); ctx.closePath(); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = d.ac2; ctx.fillRect(cx - 26, cy - 52, 52, 7);
    label(ctx, '?', cx, cy - 4, 34, '#94a3b8');
  },
  burnt(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy + 4, 0.84, '#44403c', '#1c1917', 'flat', '#78716c');
    for (const [x, y, r, c] of [[-40, -44, 6, d.ac], [42, -50, 8, d.ac2], [50, 6, 5, d.ac], [-50, 20, 7, d.ac2], [30, 52, 6, d.ac], [-26, 58, 4, d.ac2]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + x, cy + y - r * 1.6); ctx.quadraticCurveTo(cx + x + r, cy + y, cx + x, cy + y + r); ctx.quadraticCurveTo(cx + x - r, cy + y, cx + x, cy + y - r * 1.6); ctx.fill(); }
    ctx.strokeStyle = 'rgba(253,224,71,0.8)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; line(ctx, [[cx - 20, cy - 20], [cx - 8, cy - 2], [cx - 18, cy + 14]]); line(ctx, [[cx + 22, cy + 8], [cx + 12, cy + 24]]);
  },
  space(ctx, cx, cy, d) {
    for (const [x, y, r] of [[-50, -52, 5], [48, -58, 7], [-54, 30, 4], [54, 44, 5], [-20, -66, 3]]) drawSuit(ctx, 'D', cx + x, cy + y, r, '#fde047');
    ink(ctx, 4.5);
    box(ctx, cx - 40, cy + 30, 80, 40, 12, '#e2e8f0'); box(ctx, cx - 12, cy + 42, 24, 16, 3, d.ac2);
    disc(ctx, cx, cy - 8, 46, '#f8fafc');
    const g = ctx.createLinearGradient(cx - 30, cy - 34, cx + 30, cy + 18); g.addColorStop(0, '#0ea5e9'); g.addColorStop(1, '#0f172a');
    ctx.beginPath(); ctx.ellipse(cx, cy - 6, 34, 28, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy - 6, 24, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    ink(ctx, 3.5); box(ctx, cx - 52, cy - 16, 10, 22, 3, '#94a3b8'); box(ctx, cx + 42, cy - 16, 10, 22, 3, '#94a3b8');
  },
  certificate(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 50, cy - 56, 100, 104, 4, '#fffdf5');
    ctx.strokeStyle = d.ac; ctx.lineWidth = 2.5; box(ctx, cx - 43, cy - 49, 86, 90, 2, null);
    label(ctx, '證', cx, cy - 26, 26, d.ac);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; for (const [y, w] of [[-4, 60], [8, 48], [20, 54]]) line(ctx, [[cx - w / 2, cy + y], [cx + w / 2, cy + y]]);
    ink(ctx, 3.5); poly(ctx, [[cx + 18, cy + 44], [cx + 14, cy + 72], [cx + 26, cy + 62], [cx + 38, cy + 72], [cx + 34, cy + 44]], d.ac2);
    const seal = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 15 : 19; seal.push([cx + 26 + Math.cos(a) * r, cy + 38 + Math.sin(a) * r]); }
    poly(ctx, seal, d.ac2); disc(ctx, cx + 26, cy + 38, 8, '#fca5a5');
  },
  square(ctx, cx, cy, d) {
    const cols = [d.ac, d.ac2, d.ac2, d.ac];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => { ctx.save(); ctx.translate(cx + sx * 27, cy - 6 + sy * 27); ctx.rotate(sx * sy * 0.08); ink(ctx, 4.5); box(ctx, -22, -22, 44, 44, 6, cols[i]); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-16, -16, 12, 30); ctx.restore(); });
    ink(ctx, 4); disc(ctx, cx, cy - 6, 17, '#fff'); label(ctx, '4', cx, cy - 4, 24, d.ac);
    label(ctx, '+4', cx, cy + 62, 20, d.ac2);
  },
  splash(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, r = 34 + (i % 2 ? 20 : 0) + (i % 4 === 1 ? 8 : 0); const x = cx + Math.cos(a) * r, y = cy - 4 + Math.sin(a) * r * 0.92; if (i === 0) ctx.moveTo(x, y); else ctx.quadraticCurveTo(cx + Math.cos(a - 0.11) * (r + (i % 2 ? 6 : -8)), cy - 4 + Math.sin(a - 0.11) * (r + (i % 2 ? 6 : -8)) * 0.92, x, y); }
    ctx.closePath(); ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(cx - 12, cy - 18, 14, 8, -0.5, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, r] of [[56, -50, 7], [-58, -40, 5], [58, 40, 6], [-52, 54, 8], [8, 64, 5]]) disc(ctx, cx + x, cy + y, r, d.ac);
    for (const [x, y, r] of [[42, -62, 4], [-40, 66, 4]]) disc(ctx, cx + x, cy + y, r, d.ac2);
  },
  flash(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.translate(cx - 6, cy + 14); ctx.rotate(-0.2);
    ctx.beginPath(); ctx.moveTo(-46, -24); ctx.lineTo(22, -24); ctx.lineTo(46, 0); ctx.lineTo(22, 24); ctx.lineTo(-46, 24); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    disc(ctx, 26, 0, 5, d.ac); label(ctx, '重抽', -12, 1, 20, d.ac2);
    ctx.restore();
    ink(ctx, 4); poly(ctx, [[cx + 22, cy - 70], [cx - 8, cy - 22], [cx + 12, cy - 22], [cx - 2, cy + 8], [cx + 46, cy - 38], [cx + 24, cy - 38], [cx + 40, cy - 70]], '#fde047');
    label(ctx, '+2', cx + 34, cy + 58, 22, d.ac2);
  },
  golden_ticket(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.16);
    ink(ctx, 4.5);
    const g = ctx.createLinearGradient(-56, -30, 56, 30); g.addColorStop(0, '#fef3c7'); g.addColorStop(0.5, '#f5c23b'); g.addColorStop(1, '#b45309');
    ctx.beginPath(); ctx.moveTo(-56, -32); ctx.lineTo(56, -32); ctx.lineTo(56, -9); ctx.arc(56, 0, 9, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(56, 32); ctx.lineTo(-56, 32); ctx.lineTo(-56, 9); ctx.arc(-56, 0, 9, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); line(ctx, [[24, -30], [24, 30]]); ctx.setLineDash([]);
    const star = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19; star.push([-14 + Math.cos(a) * r, Math.sin(a) * r]); }
    ink(ctx, 3); poly(ctx, star, '#fffbeb'); label(ctx, '$4', 40, 1, 16, '#78350f');
    ctx.restore();
  },
  tour_guide(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    // the tower in the distance
    poly(ctx, [[cx + 14, cy + 66], [cx + 22, cy - 30], [cx + 34, cy - 58], [cx + 46, cy - 30], [cx + 54, cy + 66]], '#a5f3fc');
    ctx.fillStyle = '#0e7490'; for (let i = 0; i < 5; i++) ctx.fillRect(cx + 28, cy - 22 + i * 17, 12, 8);
    // flag
    box(ctx, cx - 44, cy - 66, 7, 132, 3, '#78716c');
    poly(ctx, [[cx - 37, cy - 62], [cx + 14, cy - 46], [cx - 37, cy - 28]], d.ac2);
    drawSuit(ctx, 'D', cx - 22, cy - 46, 7, '#fff');
    ink(ctx, 3.5); disc(ctx, cx - 16, cy + 40, 18, '#fff'); label(ctx, '+5', cx - 16, cy + 41, 15, d.ac);
  },
  // ----- Third wave -----
  wily(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 8, 0.78, d.ac, d.ac2, 'smug');
    for (let i = 0; i < 3; i++) { ink(ctx, 3); box(ctx, cx - 38 + i * 26, cy + 44, 24, 26, 4, '#fff'); label(ctx, '7', cx - 26 + i * 26, cy + 58, 18, d.ac); }
  },
  clever(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 8, 0.78, d.ac, d.ac2, 'happy');
    [['4', -40], ['4', -16], ['9', 16], ['9', 40]].forEach(([t, x], i) => { ink(ctx, 3); box(ctx, cx + x - 11, cy + 44, 22, 26, 4, '#fff'); label(ctx, t, cx + x, cy + 58, 17, i < 2 ? d.ac : d.ac2); });
  },
  devious(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 8, 0.78, d.ac, d.ac2, 'smug');
    ['5', '6', '7', '8', '9'].forEach((t, i) => { ink(ctx, 3); box(ctx, cx - 55 + i * 22, cy + 46 - i * 3, 20, 24, 4, '#fff'); label(ctx, t, cx - 45 + i * 22, cy + 59 - i * 3, 15, i % 2 ? d.ac2 : d.ac); });
  },
  todo(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 44, cy - 56, 88, 116, 6, '#fffdf5');
    box(ctx, cx - 18, cy - 66, 36, 18, 5, '#a8a29e');
    for (let i = 0; i < 4; i++) {
      const y = cy - 30 + i * 22;
      ink(ctx, 3); box(ctx, cx - 34, y - 8, 16, 16, 3, i < 3 ? d.ac2 : '#fff');
      if (i < 3) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; line(ctx, [[cx - 31, y], [cx - 27, y + 4], [cx - 21, y - 4]]); }
      ctx.strokeStyle = i < 3 ? '#a8a29e' : d.ac; ctx.lineWidth = 4; ctx.lineCap = 'round'; line(ctx, [[cx - 10, y], [cx + 30 - (i % 2) * 10, y]]);
    }
    ink(ctx, 3.5); disc(ctx, cx + 40, cy + 52, 15, '#f5c23b'); label(ctx, '$5', cx + 40, cy + 53, 13, '#78350f');
  },
  superposition(ctx, cx, cy, d) {
    for (const [dx, col, a] of [[-14, d.ac2, 0.55], [14, d.ac, 0.55]]) { ctx.save(); ctx.globalAlpha = a; ctx.translate(cx + dx, cy); ctx.rotate(dx / 90); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineJoin = 'round'; box(ctx, -32, -52, 64, 96, 7, '#fff'); label(ctx, 'A', 0, -4, 54, col); ctx.restore(); }
    ctx.strokeStyle = d.ac; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); for (let x = -56; x <= 56; x += 4) { const y = cy + 62 + Math.sin(x / 9) * 6; if (x === -56) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y); } ctx.stroke();
  },
  seance(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 56, cy + 34, 112, 22, 6, '#4c1d95');
    const g = ctx.createRadialGradient(cx - 10, cy - 18, 4, cx, cy - 6, 46); g.addColorStop(0, '#f5f3ff'); g.addColorStop(0.5, '#a78bfa'); g.addColorStop(1, '#3730a3');
    disc(ctx, cx, cy - 6, 42, g);
    // a little ghost inside the ball
    ctx.beginPath(); ctx.moveTo(cx - 16, cy + 14); ctx.lineTo(cx - 16, cy - 10); ctx.arc(cx, cy - 10, 16, Math.PI, 0); ctx.lineTo(cx + 16, cy + 14); ctx.lineTo(cx + 8, cy + 6); ctx.lineTo(cx, cy + 14); ctx.lineTo(cx - 8, cy + 6); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    disc(ctx, cx - 6, cy - 10, 3, INK, false); disc(ctx, cx + 6, cy - 10, 3, INK, false);
    for (const [x, y, r] of [[-50, -50, 7], [52, -46, 6], [-56, 6, 4], [56, 10, 5]]) drawSuit(ctx, 'D', cx + x, cy + y, r, d.ac2);
  },
  sixth_sense(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 54, cy - 4); ctx.quadraticCurveTo(cx, cy - 56, cx + 54, cy - 4); ctx.quadraticCurveTo(cx, cy + 48, cx - 54, cy - 4); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    disc(ctx, cx, cy - 4, 24, d.ac); label(ctx, '6', cx, cy - 2, 30, '#fff');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.127); line(ctx, [[cx + Math.cos(a) * 50, cy - 8 + Math.sin(a) * 44], [cx + Math.cos(a) * 62, cy - 8 + Math.sin(a) * 58]]); }
    label(ctx, '6', cx, cy + 60, 22, d.ac2);
  },
  arrowhead(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 6, cy + 14, 12, 56, 3, '#92400e');
    poly(ctx, [[cx, cy - 70], [cx + 42, cy + 6], [cx + 12, cy + 20], [cx, cy + 6], [cx - 12, cy + 20], [cx - 42, cy + 6]], '#94a3b8');
    poly(ctx, [[cx, cy - 70], [cx + 42, cy + 6], [cx + 12, cy + 20], [cx, cy + 6]], '#64748b', false);
    ink(ctx, 2.5); line(ctx, [[cx, cy - 70], [cx, cy + 6]]);
    ink(ctx, 4.5); poly(ctx, [[cx, cy - 70], [cx + 42, cy + 6], [cx + 12, cy + 20], [cx, cy + 6], [cx - 12, cy + 20], [cx - 42, cy + 6]], null);
    drawSuit(ctx, 'S', cx, cy - 22, 12, '#0f172a');
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; for (const y of [26, 34]) line(ctx, [[cx - 8, cy + y], [cx + 8, cy + y]]);
  },
  onyx(ctx, cx, cy, d) {
    const pts = [[0, -62], [38, -40], [50, 0], [38, 40], [0, 62], [-38, 40], [-50, 0], [-38, -40]].map(([x, y]) => [cx + x, cy + y]);
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; poly(ctx, pts, '#020617');
    poly(ctx, [[cx, cy - 62], [cx + 38, cy - 40], [cx + 18, cy - 18], [cx - 18, cy - 18], [cx - 38, cy - 40]], '#1e293b', false);
    poly(ctx, [[cx - 50, cy], [cx - 38, cy - 40], [cx - 18, cy - 18], [cx - 18, cy + 18], [cx - 38, cy + 40]], '#0f172a', false);
    ctx.strokeStyle = 'rgba(226,232,240,0.5)'; ctx.lineWidth = 2; box(ctx, cx - 18, cy - 18, 36, 36, 0, null);
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7]]) { line(ctx, [pts[a], [cx + (a < 2 || a > 6 ? 18 : -18) * (a === 0 || a === 6 ? -1 : 1), cy + (a < 4 ? -18 : 18)]]); }
    drawSuit(ctx, 'C', cx, cy, 13, d.ac);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(cx - 20, cy - 40, 10, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  },
  rough_gem(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    const pts = [[-10, -64], [34, -44], [52, 2], [24, 52], [-30, 58], [-52, 14], [-40, -34]].map(([x, y]) => [cx + x, cy + y]);
    poly(ctx, pts, d.ac);
    poly(ctx, [[cx - 10, cy - 64], [cx + 34, cy - 44], [cx + 4, cy - 8], [cx - 40, cy - 34]], '#fdba74', false);
    poly(ctx, [[cx + 4, cy - 8], [cx + 52, cy + 2], [cx + 24, cy + 52], [cx - 4, cy + 26]], '#c2410c', false);
    ink(ctx, 2.5); line(ctx, [[cx - 40, cy - 34], [cx + 4, cy - 8], [cx + 34, cy - 44]]); line(ctx, [[cx + 4, cy - 8], [cx - 4, cy + 26], [cx - 30, cy + 58]]); line(ctx, [[cx - 4, cy + 26], [cx + 24, cy + 52]]); line(ctx, [[cx + 4, cy - 8], [cx + 52, cy + 2]]);
    ink(ctx, 4.5); poly(ctx, pts, null);
    drawSuit(ctx, 'D', cx - 16, cy + 6, 12, '#fff7ed');
    ink(ctx, 3); disc(ctx, cx + 44, cy + 56, 12, d.ac2); label(ctx, '$', cx + 44, cy + 57, 14, '#78350f');
  },
  idol(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 40, cy + 68], [cx - 30, cy + 46], [cx + 30, cy + 46], [cx + 40, cy + 68]], '#78716c');
    box(ctx, cx - 24, cy + 30, 48, 18, 3, '#a8a29e');
    const g = ctx.createLinearGradient(cx - 26, cy - 50, cx + 26, cy + 30); g.addColorStop(0, '#fef3c7'); g.addColorStop(0.5, '#f5c23b'); g.addColorStop(1, '#b45309');
    box(ctx, cx - 26, cy - 52, 52, 82, 7, g);
    drawSuit(ctx, 'H', cx, cy - 6, 16, d.ac2); label(ctx, '×2', cx, cy - 36, 15, '#78350f');
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.15); line(ctx, [[cx + Math.cos(a) * 44, cy - 12 + Math.sin(a) * 52], [cx + Math.cos(a) * 58, cy - 12 + Math.sin(a) * 66]]); }
  },
  drivers(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.08);
    ink(ctx, 4.5); box(ctx, -56, -38, 112, 76, 8, '#fff');
    ctx.fillStyle = d.ac; ctx.fillRect(-56, -38, 112, 16); ink(ctx, 4.5); box(ctx, -56, -38, 112, 76, 8, null);
    ink(ctx, 3); box(ctx, -48, -14, 38, 44, 4, '#dbeafe');
    drawJesterFace(ctx, -29, 10, 0.24, d.ac, d.ac2, 'flat');
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const [y, w] of [[-8, 44], [6, 34], [20, 40]]) line(ctx, [[0, y], [w, y]]);
    ctx.restore();
    ink(ctx, 3.5); disc(ctx, cx + 40, cy + 50, 17, d.ac2); label(ctx, '16', cx + 40, cy + 51, 15, '#fff');
  },
  cloud9(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.arc(cx - 30, cy + 20, 22, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(cx - 12, cy - 8, 24, Math.PI, Math.PI * 1.7); ctx.arc(cx + 18, cy - 10, 28, Math.PI * 1.25, Math.PI * 1.95); ctx.arc(cx + 36, cy + 18, 24, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    label(ctx, '9', cx + 2, cy + 12, 46, d.ac);
    for (const [x, y, r] of [[-46, -48, 8], [48, -52, 10], [-10, -62, 6]]) { ink(ctx, 3); disc(ctx, cx + x, cy + y, r, d.ac2); }
    ctx.strokeStyle = d.ac; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; for (const x of [-30, 0, 30]) line(ctx, [[cx + x, cy + 54], [cx + x - 6, cy + 68]]);
  },
  delayed(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 40, cy - 68, 80, 12, 4, '#78716c'); box(ctx, cx - 40, cy + 56, 80, 12, 4, '#78716c');
    ctx.beginPath(); ctx.moveTo(cx - 32, cy - 56); ctx.lineTo(cx + 32, cy - 56); ctx.bezierCurveTo(cx + 32, cy - 20, cx + 8, cy - 10, cx + 8, cy); ctx.bezierCurveTo(cx + 8, cy + 10, cx + 32, cy + 20, cx + 32, cy + 56); ctx.lineTo(cx - 32, cy + 56); ctx.bezierCurveTo(cx - 32, cy + 20, cx - 8, cy + 10, cx - 8, cy); ctx.bezierCurveTo(cx - 8, cy - 10, cx - 32, cy - 20, cx - 32, cy - 56); ctx.closePath();
    ctx.fillStyle = 'rgba(224,242,254,0.8)'; ctx.fill(); ctx.stroke();
    for (const [x, y] of [[-12, 46], [8, 46], [-2, 36], [16, 38], [-18, 38]]) { ink(ctx, 2.5); disc(ctx, cx + x, cy + y, 7, d.ac2); }
    ink(ctx, 2.5); disc(ctx, cx, cy - 36, 7, d.ac2); disc(ctx, cx - 12, cy - 44, 7, d.ac2);
  },
  bounty(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 46, cy - 62, 92, 124, 4, '#fde68a');
    for (const [x, y] of [[-40, -56], [34, -56], [-40, 50], [34, 50]]) disc(ctx, cx + x + 3, cy + y + 3, 3, '#78716c', false);
    label(ctx, '懸賞', cx, cy - 42, 20, d.ac);
    ink(ctx, 3); box(ctx, cx - 28, cy - 26, 56, 50, 3, '#fff7ed');
    // horned Boss silhouette
    ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.arc(cx, cy + 4, 15, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[cx - 14, cy - 2], [cx - 24, cy - 20], [cx - 6, cy - 10]], '#292524', false); poly(ctx, [[cx + 14, cy - 2], [cx + 24, cy - 20], [cx + 6, cy - 10]], '#292524', false);
    ctx.fillRect(cx - 20, cy + 16, 40, 8);
    label(ctx, '$15', cx, cy + 42, 20, d.ac);
  },
  troubadour(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx, cy + 4); ctx.rotate(0.5);
    ink(ctx, 4.5); box(ctx, -7, -78, 14, 62, 3, '#92400e'); box(ctx, -12, -86, 24, 14, 3, '#78350f');
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(46, -22, 46, 58, 0, 58); ctx.bezierCurveTo(-46, 58, -46, -22, 0, -22); ctx.closePath(); ctx.fillStyle = d.ac2; ctx.fill(); ctx.stroke();
    disc(ctx, 0, 14, 12, '#451a03');
    ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 1.6; for (const x of [-4, 0, 4]) line(ctx, [[x, -74], [x, 40]]);
    ctx.restore();
    for (const [x, y] of [[-44, -44], [-56, -10]]) { ink(ctx, 3.5); disc(ctx, cx + x, cy + y, 7, d.ac); line(ctx, [[cx + x + 6, cy + y], [cx + x + 6, cy + y - 22], [cx + x + 16, cy + y - 16]]); }
  },
  merry_andy(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 6, 0.82, d.ac, d.ac2, 'happy');
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx - 30 + i * 30, cy + 56); ctx.rotate((i - 1) * 0.3); ink(ctx, 3); box(ctx, -10, -14, 20, 28, 4, '#fff'); ctx.strokeStyle = d.ac; ctx.lineWidth = 3; ctx.lineCap = 'round'; line(ctx, [[-5, -5], [5, 5]]); line(ctx, [[5, -5], [-5, 5]]); ctx.restore(); }
  },
  turtle_bean(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 20, cy - 60); ctx.bezierCurveTo(cx + 50, cy - 60, cx + 60, cy + 50, cx - 6, cy + 62); ctx.bezierCurveTo(cx - 50, cy + 66, cx - 56, cy + 24, cx - 26, cy + 12); ctx.bezierCurveTo(cx - 4, cy + 2, cx - 6, cy - 22, cx - 32, cy - 28); ctx.bezierCurveTo(cx - 56, cy - 36, cx - 50, cy - 60, cx - 20, cy - 60); ctx.closePath();
    const g = ctx.createLinearGradient(cx - 40, cy - 60, cx + 40, cy + 60); g.addColorStop(0, '#a3e635'); g.addColorStop(1, '#3f6212');
    ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx + 16, cy - 24, 8, 22, -0.3, 0, Math.PI * 2); ctx.fill();
    disc(ctx, cx + 8, cy + 18, 4, INK, false); disc(ctx, cx + 26, cy + 14, 4, INK, false);
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + 18, cy + 24, 8, 0.2, Math.PI - 0.2); ctx.stroke();
    label(ctx, '+5', cx - 40, cy + 56, 22, d.ac2);
  },
  mr_bones(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    oval(ctx, cx, cy - 12, 42, 44, '#f8fafc');
    box(ctx, cx - 24, cy + 22, 48, 26, 6, '#f8fafc');
    ctx.lineWidth = 3; for (const x of [-12, 0, 12]) line(ctx, [[cx + x, cy + 28], [cx + x, cy + 48]]);
    oval(ctx, cx - 17, cy - 12, 11, 13, '#1e293b'); oval(ctx, cx + 17, cy - 12, 11, 13, '#1e293b');
    disc(ctx, cx - 15, cy - 14, 3.5, d.ac2, false); disc(ctx, cx + 19, cy - 14, 3.5, d.ac2, false);
    poly(ctx, [[cx, cy + 4], [cx - 5, cy + 14], [cx + 5, cy + 14]], '#1e293b', false);
    // a little jester cap, because he is still one of us
    poly(ctx, [[cx - 30, cy - 44], [cx - 40, cy - 72], [cx - 12, cy - 56], [cx, cy - 76], [cx + 12, cy - 56], [cx + 40, cy - 72], [cx + 30, cy - 44]], d.ac2);
    for (const [x, y] of [[-40, -72], [0, -76], [40, -72]]) disc(ctx, cx + x, cy + y, 5, '#f5c23b');
    label(ctx, '25%', cx, cy + 64, 16, d.ac);
  },
  regular(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    // cocktail glass + a row of floor stamps
    poly(ctx, [[cx - 34, cy - 52], [cx + 34, cy - 52], [cx + 4, cy - 10], [cx + 4, cy + 26], [cx + 22, cy + 34], [cx - 22, cy + 34], [cx - 4, cy + 26], [cx - 4, cy - 10]], 'rgba(204,251,241,0.9)');
    poly(ctx, [[cx - 24, cy - 40], [cx + 24, cy - 40], [cx + 3, cy - 12], [cx - 3, cy - 12]], d.ac2, false);
    ink(ctx, 3); disc(ctx, cx + 24, cy - 54, 9, '#dc2626'); line(ctx, [[cx + 24, cy - 54], [cx + 6, cy - 30]]);
    for (let i = 0; i < 4; i++) { ink(ctx, 3); disc(ctx, cx - 36 + i * 24, cy + 56, 10, i < 3 ? d.ac : '#fff'); if (i < 3) label(ctx, String(i + 1), cx - 36 + i * 24, cy + 57, 12, '#fff'); }
  },
};

// ===== Card back (face-down cards from Boss effects) =====
export function paintCardBack(canvas, color = '#fe5f55') {
  if (paintIllustratedBack(canvas, color, () => asVector(() => paintCardBack(canvas, color)))) return;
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
  // --- second season ---
  scales(c) { line(c, [[48, 14], [48, 80]]); line(c, [[32, 82], [64, 82]]); line(c, [[16, 32], [80, 22]]); for (const [x, y] of [[16, 32], [80, 22]]) { line(c, [[x - 12, y + 26], [x, y], [x + 12, y + 26]]); c.beginPath(); c.arc(x, y + 26, 13, 0, Math.PI); c.fill(); c.stroke(); } },
  gears(c) { for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; line(c, [[48 + Math.cos(t) * 25, 48 + Math.sin(t) * 25], [48 + Math.cos(t) * 37, 48 + Math.sin(t) * 37]]); } disc(c, 48, 48, 25, null); c.beginPath(); c.arc(48, 48, 9, 0, Math.PI * 2); c.fill(); c.stroke(); },
  parrot(c) { c.beginPath(); c.moveTo(24, 82); c.quadraticCurveTo(18, 40, 40, 20); c.quadraticCurveTo(58, 8, 68, 28); c.quadraticCurveTo(90, 34, 74, 58); c.quadraticCurveTo(70, 46, 60, 46); c.quadraticCurveTo(64, 66, 56, 82); c.closePath(); c.fill(); c.stroke(); disc(c, 54, 30, 3.6, '#fff', false); },
  printer(c) { box(c, 14, 38, 68, 30, 7, 'rgba(255,255,255,0.28)'); line(c, [[28, 38], [28, 14], [68, 14], [68, 38]]); line(c, [[28, 58], [24, 84], [72, 84], [68, 58]]); line(c, [[36, 72], [60, 72]]); },
  clipper(c) { c.beginPath(); c.moveTo(12, 30); c.lineTo(84, 30); c.lineTo(84, 42); c.arc(84, 48, 6, -Math.PI / 2, Math.PI / 2, true); c.lineTo(84, 66); c.lineTo(12, 66); c.lineTo(12, 54); c.arc(12, 48, 6, Math.PI / 2, -Math.PI / 2, true); c.closePath(); c.fill(); c.stroke(); line(c, [[58, 18], [44, 80]]); },
  coinbox(c) { box(c, 22, 34, 52, 50, 8, 'rgba(255,255,255,0.28)'); line(c, [[36, 48], [60, 48]]); disc(c, 48, 18, 12, null); line(c, [[48, 13], [48, 23]]); line(c, [[40, 66], [56, 66]]); },
  turnstile(c) { line(c, [[30, 14], [30, 84]]); line(c, [[18, 84], [42, 84]]); disc(c, 30, 40, 8, '#fff'); for (const [x, y] of [[80, 40], [62, 74], [62, 12]]) line(c, [[36, 40], [x, y]]); },
  abyss(c) { for (const [rx, ry, y] of [[38, 18, 40], [26, 12, 48], [13, 6, 55]]) { c.beginPath(); c.ellipse(48, y, rx, ry, 0, 0, Math.PI * 2); c.stroke(); } line(c, [[48, 66], [48, 84]]); line(c, [[40, 76], [48, 86], [56, 76]]); },
  gatekeeper(c) { c.beginPath(); c.moveTo(18, 84); c.lineTo(18, 46); c.arc(48, 46, 30, Math.PI, 0); c.lineTo(78, 84); c.closePath(); c.fill(); c.stroke(); line(c, [[48, 18], [48, 84]]); disc(c, 38, 58, 3, '#fff', false); disc(c, 58, 58, 3, '#fff', false); },
  sun_orb(c) { disc(c, 48, 48, 18, '#fff'); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; line(c, [[48 + Math.cos(t) * 27, 48 + Math.sin(t) * 27], [48 + Math.cos(t) * 38, 48 + Math.sin(t) * 38]]); } },
  moon_orb(c) { c.beginPath(); c.arc(46, 48, 33, 0.75, Math.PI * 2 - 0.75); c.quadraticCurveTo(44, 48, 70.1, 70.5); c.closePath(); c.fill(); c.stroke(); disc(c, 72, 48, 4, '#fff', false); },
  fate(c) { c.beginPath(); c.moveTo(78, 12); c.quadraticCurveTo(34, 20, 30, 62); c.quadraticCurveTo(68, 62, 78, 12); c.closePath(); c.fill(); c.stroke(); line(c, [[62, 32], [20, 82]]); line(c, [[40, 84], [78, 84]]); },
  chance(c) { c.save(); c.translate(48, 48); c.rotate(0.3); c.translate(-48, -48); box(c, 20, 20, 56, 56, 11, 'rgba(255,255,255,0.28)'); for (const [x, y] of [[35, 35], [61, 35], [48, 48], [35, 61], [61, 61]]) disc(c, x, y, 4.6, '#fff', false); c.restore(); },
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

// A zodiac card. Without its picture: the sign written in starlight on the colour of its element.
export function paintSignCard(canvas, def) {
  if (paintIllustratedCard(canvas, 'sign', def, () => asVector(() => paintSignCard(canvas, def)))) return;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const col = TRINE_MAP[def.el].color;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b2150'); g.addColorStop(1, '#070a1c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.25 + (i % 5) * 0.14; ctx.beginPath(); ctx.arc(16 + (i * 67) % (W - 32), 16 + (i * 101) % 158, 0.8 + (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(W / 2, 98, 6, W / 2, 98, 84);
  glow.addColorStop(0, col); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.45; ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 190); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,231,173,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(W / 2, 98, 64, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffe7ad'; ctx.lineWidth = 6; strokeSign(ctx, def.id, W / 2, 98, 84);
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.fillStyle = 'rgba(7,10,28,0.85)'; ctx.beginPath(); ctx.roundRect(14, H - 56, W - 28, 40, 8); ctx.fill();
  label(ctx, def.name, W / 2, H - 35, 22, '#fff8e8', 'Noto Sans TC');
}

export function paintSpectralCard(canvas, def) {
  if (paintIllustratedCard(canvas, 'spectral', def, () => asVector(() => paintSpectralCard(canvas, def)))) return;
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

Object.assign(BOSS_GLYPH, {
  craps(c) {
    c.save(); c.translate(48, 50); c.rotate(-0.22);
    c.beginPath(); c.roundRect(-30, -30, 60, 60, 12); c.fill(); c.stroke();
    for (const [x, y] of [[-14, -14], [14, -14], [0, 0], [-14, 14], [14, 14]]) disc(c, x, y, 5.5, c.strokeStyle, false);
    c.restore();
  },
  tide(c) {
    for (const y of [40, 60, 80]) { c.beginPath(); c.moveTo(10, y); for (let x = 10; x < 86; x += 19) c.quadraticCurveTo(x + 9.5, y - 12, x + 19, y); c.stroke(); }
    c.beginPath(); c.arc(70, 20, 9, 0, Math.PI * 2); c.fill(); c.stroke();
  },
  puppet(c) {
    line(c, [[16, 16], [80, 16]]); line(c, [[48, 8], [48, 26]]);
    for (const [x0, x1, y1] of [[16, 30, 62], [48, 48, 44], [80, 66, 62]]) line(c, [[x0, 16], [x1, y1]]);
    disc(c, 48, 52, 9, null); c.beginPath(); c.moveTo(30, 62); c.lineTo(48, 62); c.lineTo(66, 62); c.moveTo(48, 61); c.lineTo(48, 78); c.lineTo(38, 90); c.moveTo(48, 78); c.lineTo(58, 90); c.stroke();
  },
  domino(c) {
    [[-0.5, 26], [-0.28, 48], [0, 70]].forEach(([r, x]) => {
      c.save(); c.translate(x, 62); c.rotate(r);
      c.beginPath(); c.roundRect(-9, -38, 18, 38, 4); c.fill(); c.stroke(); line(c, [[-9, -19], [9, -19]]);
      disc(c, 0, -28, 2.8, c.strokeStyle, false); disc(c, 0, -10, 2.8, c.strokeStyle, false);
      c.restore();
    });
  },
  metronome(c) {
    c.beginPath(); c.moveTo(30, 84); c.lineTo(40, 14); c.lineTo(56, 14); c.lineTo(66, 84); c.closePath(); c.stroke();
    line(c, [[48, 76], [70, 20]]); c.beginPath(); c.roundRect(58, 40, 12, 10, 2); c.fill(); c.stroke();
  },
  spider(c) {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; line(c, [[48, 48], [48 + Math.cos(a) * 40, 48 + Math.sin(a) * 40]]); }
    for (const r of [14, 26, 38]) { c.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI * 2; const x = 48 + Math.cos(a) * r, y = 48 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    disc(c, 48, 48, 7, null);
  },
  crown(c) {
    c.beginPath(); c.moveTo(14, 72); c.lineTo(10, 28); c.lineTo(32, 48); c.lineTo(48, 18); c.lineTo(64, 48); c.lineTo(86, 28); c.lineTo(82, 72); c.closePath(); c.fill(); c.stroke();
    line(c, [[14, 80], [82, 80]]);
    for (const [x, y] of [[10, 28], [48, 18], [86, 28]]) disc(c, x, y, 5, null);
  },
  looking_glass(c) {
    oval(c, 48, 42, 26, 32, null, true);
    line(c, [[48, 74], [48, 90]]); line(c, [[34, 90], [62, 90]]);
    line(c, [[38, 24], [50, 42], [42, 58]]); line(c, [[50, 42], [64, 36]]);
  },
});

// ----- Tower newcomers -----
Object.assign(JOKER_ART, {
  detective(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 54, cy - 6], [cx - 34, cy - 30], [cx + 34, cy - 30], [cx + 54, cy - 6]], '#a16207');
    poly(ctx, [[cx - 32, cy - 30], [cx - 26, cy - 62], [cx + 26, cy - 62], [cx + 32, cy - 30]], '#78350f');
    box(ctx, cx - 30, cy - 40, 60, 9, 2, d.ac2);
    ctx.lineWidth = 9; line(ctx, [[cx + 14, cy + 40], [cx + 44, cy + 70]]);
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 5; line(ctx, [[cx + 14, cy + 40], [cx + 44, cy + 70]]);
    ink(ctx, 5); disc(ctx, cx - 4, cy + 22, 28, 'rgba(186,230,253,0.85)');
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx - 4, cy + 22, 19, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
    drawSuit(ctx, 'H', cx - 4, cy + 24, 11, d.ac2);
  },
  umbrella(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 62, cy + 2); ctx.quadraticCurveTo(cx - 60, cy - 62, cx, cy - 64); ctx.quadraticCurveTo(cx + 60, cy - 62, cx + 62, cy + 2);
    for (let i = 0; i < 4; i++) { const x0 = cx + 62 - i * 31; ctx.quadraticCurveTo(x0 - 15.5, cy - 14, x0 - 31, cy + 2); }
    ctx.closePath(); ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    ctx.fillStyle = d.ac2; ctx.beginPath(); ctx.moveTo(cx, cy - 64); ctx.quadraticCurveTo(cx - 16, cy - 30, cx - 31, cy + 2); ctx.quadraticCurveTo(cx - 15, cy - 14, cx, cy + 2); ctx.quadraticCurveTo(cx + 15, cy - 14, cx + 31, cy + 2); ctx.quadraticCurveTo(cx + 16, cy - 30, cx, cy - 64); ctx.fill(); ctx.stroke();
    ink(ctx, 6); line(ctx, [[cx, cy + 2], [cx, cy + 56]]); ctx.beginPath(); ctx.arc(cx - 11, cy + 56, 11, 0, Math.PI); ctx.stroke();
    for (const [x, y] of [[cx - 52, cy + 36], [cx + 44, cy + 46], [cx + 58, cy + 22], [cx - 34, cy + 58]]) { ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 3.5; line(ctx, [[x, y - 8], [x - 3, y + 6]]); }
  },
  lighthouse(ctx, cx, cy, d) {
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = d.ac;
    ctx.beginPath(); ctx.moveTo(cx, cy - 44); ctx.lineTo(cx - 74, cy - 74); ctx.lineTo(cx - 74, cy - 30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy - 44); ctx.lineTo(cx + 74, cy - 70); ctx.lineTo(cx + 74, cy - 22); ctx.closePath(); ctx.fill(); ctx.restore();
    ink(ctx, 4.5);
    poly(ctx, [[cx - 26, cy + 62], [cx - 16, cy - 28], [cx + 16, cy - 28], [cx + 26, cy + 62]], '#f8fafc');
    ctx.fillStyle = d.ac2; for (const y of [cy - 8, cy + 30]) { ctx.beginPath(); ctx.moveTo(cx - 19 + (y - cy) * -0.03, y); ctx.lineTo(cx + 19, y); ctx.lineTo(cx + 22, y + 16); ctx.lineTo(cx - 22, y + 16); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    box(ctx, cx - 14, cy - 56, 28, 28, 4, d.ac);
    poly(ctx, [[cx - 20, cy - 56], [cx, cy - 74], [cx + 20, cy - 56]], d.ac2);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; for (const x of [cx - 60, cx + 30]) { ctx.beginPath(); ctx.moveTo(x, cy + 66); ctx.quadraticCurveTo(x + 10, cy + 58, x + 20, cy + 66); ctx.quadraticCurveTo(x + 30, cy + 74, x + 40, cy + 66); ctx.stroke(); }
  },
  trophy(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 44, cy - 64, 88, 104, 10, '#7c2d12');
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; ctx.strokeRect(cx - 36, cy - 56, 72, 88);
    ink(ctx, 4); poly(ctx, [[cx - 20, cy + 6], [cx - 28, cy - 30], [cx - 14, cy - 14], [cx, cy - 38], [cx + 14, cy - 14], [cx + 28, cy - 30], [cx + 20, cy + 6]], '#fde047');
    box(ctx, cx - 30, cy + 48, 60, 16, 4, d.ac);
    label(ctx, 'BOSS', cx, cy + 57, 12, '#fff');
  },
  chameleon(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 52, cy + 10); ctx.quadraticCurveTo(cx - 46, cy - 44, cx + 6, cy - 40); ctx.quadraticCurveTo(cx + 54, cy - 36, cx + 50, cy + 4); ctx.quadraticCurveTo(cx + 30, cy + 26, cx - 52, cy + 10); ctx.closePath();
    const g = ctx.createLinearGradient(cx - 52, 0, cx + 52, 0); g.addColorStop(0, '#ef4444'); g.addColorStop(0.35, '#f97316'); g.addColorStop(0.65, '#84cc16'); g.addColorStop(1, '#0ea5e9');
    ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 40, cy + 14); ctx.bezierCurveTo(cx - 70, cy + 40, cx - 20, cy + 76, cx + 2, cy + 50); ctx.bezierCurveTo(cx + 12, cy + 38, cx - 10, cy + 30, cx - 10, cy + 44); ctx.stroke();
    disc(ctx, cx + 30, cy - 16, 11, '#fef9c3'); disc(ctx, cx + 32, cy - 16, 4.5, '#1b2028', false);
    ['S', 'H', 'C', 'D'].forEach((su, i) => drawSuit(ctx, su, cx - 30 + i * 15, cy - 10, 5.5, '#fff'));
  },
  yinyang(ctx, cx, cy, d) {
    ink(ctx, 5); disc(ctx, cx, cy - 4, 56, '#f8fafc');
    ctx.beginPath(); ctx.arc(cx, cy - 4, 56, -Math.PI / 2, Math.PI / 2); ctx.arc(cx, cy + 24, 28, Math.PI / 2, -Math.PI / 2, false); ctx.arc(cx, cy - 32, 28, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); ctx.fillStyle = '#0f172a'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 4, 56, 0, Math.PI * 2); ctx.stroke();
    drawSuit(ctx, 'S', cx, cy - 32, 12, '#0f172a');
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, cy + 24, 15, 0, Math.PI * 2); ctx.fill(); drawSuit(ctx, 'H', cx, cy + 25, 11, d.ac2);
  },
  lantern(ctx, cx, cy, d) {
    ink(ctx, 4.5); line(ctx, [[cx, cy - 76], [cx, cy - 52]]);
    box(ctx, cx - 22, cy - 56, 44, 10, 3, '#1c1917'); box(ctx, cx - 22, cy + 42, 44, 10, 3, '#1c1917');
    const g = ctx.createRadialGradient(cx - 8, cy - 14, 4, cx, cy - 2, 60); g.addColorStop(0, '#fecaca'); g.addColorStop(0.5, d.ac); g.addColorStop(1, '#7f1d1d');
    oval(ctx, cx, cy - 2, 50, 46, g);
    ctx.strokeStyle = 'rgba(127,29,29,0.6)'; ctx.lineWidth = 2.5; for (const rx of [18, 36]) { ctx.beginPath(); ctx.ellipse(cx, cy - 2, rx, 45, 0, 0, Math.PI * 2); ctx.stroke(); }
    drawSuit(ctx, 'H', cx, cy, 15, '#fde68a');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; for (const x of [cx - 10, cx, cx + 10]) line(ctx, [[x, cy + 52], [x, cy + 70]]);
  },
  reflection(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 34, 0.52, d.ac, d.ac2, 'smug');
    ctx.save(); ctx.translate(cx, cy + 46); ctx.scale(1, -1); ctx.globalAlpha = 0.45; drawJesterFace(ctx, 0, 0, 0.52, d.ac, d.ac2, 'smug'); ctx.restore();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = cy + 6 + i * 4; ctx.beginPath(); ctx.moveTo(cx - 60, y); ctx.quadraticCurveTo(cx - 30, y - 5, cx, y); ctx.quadraticCurveTo(cx + 30, y + 5, cx + 60, y); ctx.stroke(); }
    label(ctx, '→', cx + 54, cy - 60, 26, d.ac);
  },
  beat(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 40, cy + 62], [cx - 22, cy - 62], [cx + 22, cy - 62], [cx + 40, cy + 62]], d.ac);
    box(ctx, cx - 30, cy + 22, 60, 30, 4, '#fde68a');
    ink(ctx, 5); line(ctx, [[cx, cy + 30], [cx + 30, cy - 52]]); box(ctx, cx + 12, cy - 22, 16, 12, 3, d.ac2);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(cx, cy + 30, 70, -Math.PI * 0.72, -Math.PI * 0.28); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 3; i++) disc(ctx, cx - 12 + i * 12, cy + 37, 4, '#1b2028', false);
  },
  snowball(ctx, cx, cy, d) {
    ink(ctx, 5);
    const g = ctx.createRadialGradient(cx - 18, cy - 20, 6, cx, cy, 60); g.addColorStop(0, '#fff'); g.addColorStop(1, '#bae6fd');
    disc(ctx, cx + 4, cy + 4, 50, g); disc(ctx, cx - 50, cy + 44, 16, '#e0f2fe'); disc(ctx, cx - 66, cy + 64, 8, '#e0f2fe');
    ctx.strokeStyle = 'rgba(56,189,248,0.6)'; ctx.lineWidth = 3; for (const [x, y] of [[cx - 10, cy - 8], [cx + 20, cy + 22], [cx + 18, cy - 24]]) { line(ctx, [[x - 7, y], [x + 7, y]]); line(ctx, [[x, y - 7], [x, y + 7]]); }
    label(ctx, '×', cx + 6, cy + 10, 34, d.ac);
  },
  sprout(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 38, cy + 26], [cx + 38, cy + 26], [cx + 28, cy + 70], [cx - 28, cy + 70]], '#c2410c');
    box(ctx, cx - 44, cy + 18, 88, 14, 4, '#ea580c');
    ink(ctx, 5); ctx.beginPath(); ctx.moveTo(cx, cy + 18); ctx.quadraticCurveTo(cx - 6, cy - 14, cx + 2, cy - 40); ctx.stroke();
    ink(ctx, 4); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, cy - 22 - (s > 0 ? 14 : 0)); ctx.quadraticCurveTo(cx + s * 50, cy - 70, cx + s * 54, cy - 30 - (s > 0 ? 18 : 0)); ctx.quadraticCurveTo(cx + s * 20, cy - 16, cx, cy - 22 - (s > 0 ? 14 : 0)); ctx.fillStyle = s > 0 ? '#22c55e' : '#4ade80'; ctx.fill(); ctx.stroke(); }
  },
  piggy(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    for (const x of [cx - 30, cx + 26]) box(ctx, x - 8, cy + 30, 16, 24, 5, '#f9a8d4');
    oval(ctx, cx, cy + 6, 60, 42, '#f9a8d4');
    poly(ctx, [[cx - 34, cy - 30], [cx - 28, cy - 56], [cx - 12, cy - 36]], '#f472b6');
    oval(ctx, cx + 54, cy + 4, 13, 16, '#f472b6'); disc(ctx, cx + 51, cy, 2.5, '#1b2028', false); disc(ctx, cx + 51, cy + 9, 2.5, '#1b2028', false);
    disc(ctx, cx + 26, cy - 12, 4.5, '#1b2028', false);
    box(ctx, cx - 14, cy - 38, 30, 7, 3, '#1b2028');
    ctx.save(); ctx.translate(cx + 2, cy - 62); disc(ctx, 0, 0, 15, '#fde047'); label(ctx, '$', 0, 1, 18, '#a16207'); ctx.restore();
  },
  pawn_ticket(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.translate(cx, cy - 4); ctx.rotate(-0.12);
    box(ctx, -50, -54, 100, 110, 6, '#fef3c7');
    ctx.setLineDash([6, 5]); line(ctx, [[-50, 22], [50, 22]]); ctx.setLineDash([]);
    label(ctx, '當', 0, -22, 40, d.ac2, 'Noto Serif TC');
    label(ctx, 'No.13', 0, 40, 15, d.ac);
    ctx.restore();
    disc(ctx, cx + 40, cy + 56, 15, '#fde047'); label(ctx, '$', cx + 40, cy + 57, 18, '#a16207');
  },
  roulette(ctx, cx, cy, d) {
    ink(ctx, 4.5); disc(ctx, cx, cy, 58, '#7c2d12');
    for (let i = 0; i < 12; i++) { const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 48, a0, a1); ctx.closePath(); ctx.fillStyle = i === 0 ? '#16a34a' : i % 2 ? '#1b2028' : d.ac; ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.stroke();
    disc(ctx, cx, cy, 18, '#a16207'); disc(ctx, cx, cy, 7, d.ac2);
    disc(ctx, cx + 34, cy - 24, 6, '#fff');
    label(ctx, '×5', cx + 54, cy - 62, 22, d.ac2);
  },
  abacus(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 58, cy - 56, 116, 116, 8, null);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 9; ctx.strokeRect(cx - 54, cy - 52, 108, 108);
    ink(ctx, 3); for (let r = 0; r < 4; r++) { const y = cy - 32 + r * 22; line(ctx, [[cx - 50, y], [cx + 50, y]]); for (let k = 0; k < 5; k++) disc(ctx, cx - 40 + k * 14 + (r % 2 ? 22 : 0), y, 7, k % 2 ? d.ac2 : '#fbbf24'); }
    label(ctx, '30+', cx + 46, cy - 72, 17, d.ac);
  },
  topple(ctx, cx, cy, d) {
    ink(ctx, 4);
    [-0.9, -0.62, -0.34, -0.08, 0].forEach((r, i) => {
      ctx.save(); ctx.translate(cx - 58 + i * 28, cy + 56); ctx.rotate(r);
      box(ctx, -10, -66, 20, 66, 4, '#f8fafc'); line(ctx, [[-10, -33], [10, -33]]);
      disc(ctx, 0, -50, 3, '#1b2028', false); disc(ctx, 0, -16, 3, '#1b2028', false); if (i % 2) disc(ctx, 0, -24, 3, d.ac2, false);
      ctx.restore();
    });
    ink(ctx, 3); ctx.beginPath(); ctx.moveTo(cx - 70, cy - 40); ctx.quadraticCurveTo(cx - 10, cy - 70, cx + 50, cy - 40); ctx.stroke(); poly(ctx, [[cx + 50, cy - 40], [cx + 36, cy - 50], [cx + 40, cy - 34]], '#1b2028');
  },
  beehive(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - (r % 2); k++) {
      const x = cx - 34 + k * 34 + (r % 2 ? 17 : 0), y = cy - 36 + r * 30;
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i / 6) * Math.PI * 2; const px = x + Math.cos(a) * 18, py = y + Math.sin(a) * 18; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath();
      ctx.fillStyle = (r + k) % 2 ? '#fbbf24' : '#fde047'; ctx.fill(); ctx.stroke();
    }
    label(ctx, '6', cx, cy - 6, 22, '#78350f');
    oval(ctx, cx + 46, cy + 52, 13, 9, '#fde047'); ctx.fillStyle = '#1c1917'; ctx.fillRect(cx + 42, cy + 44, 4, 16); ctx.fillRect(cx + 50, cy + 44, 4, 16);
    oval(ctx, cx + 42, cy + 40, 8, 5, 'rgba(255,255,255,0.85)', true, -0.4);
  },
  sculptor(ctx, cx, cy, d) {
    ink(ctx, 4);
    ctx.save(); ctx.translate(cx - 10, cy + 8); ctx.rotate(-0.1);
    box(ctx, -32, -50, 64, 92, 7, '#e7e5e4');
    ctx.fillStyle = '#a8a29e'; ctx.beginPath(); ctx.moveTo(-32, 10); ctx.lineTo(-6, -50); ctx.lineTo(-32, -50); ctx.closePath(); ctx.fill();
    drawSuit(ctx, 'S', 6, 0, 18, '#44403c'); ctx.restore();
    ctx.save(); ctx.translate(cx + 42, cy - 36); ctx.rotate(0.6);
    box(ctx, -5, -6, 10, 58, 3, '#92400e'); poly(ctx, [[-8, -6], [8, -6], [3, -26], [-3, -26]], '#94a3b8'); ctx.restore();
    for (const [x, y] of [[cx + 24, cy - 6], [cx + 34, cy + 6], [cx + 20, cy + 14]]) disc(ctx, x, y, 3, d.ac2, false);
  },
  gravekeeper(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 34, cy + 56); ctx.lineTo(cx - 34, cy - 20); ctx.arc(cx, cy - 20, 34, Math.PI, 0); ctx.lineTo(cx + 34, cy + 56); ctx.closePath(); ctx.fillStyle = '#78716c'; ctx.fill(); ctx.stroke();
    label(ctx, 'R.I.P', cx, cy - 18, 16, '#e7e5e4');
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx - 20 + i * 20, cy + 20); ctx.rotate(-0.2 + i * 0.2); box(ctx, -9, -12, 18, 26, 3, '#f5f5f4'); ctx.restore(); }
    box(ctx, cx - 60, cy + 54, 120, 12, 4, '#3f6212');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; for (const x of [cx - 50, cx + 46, cx + 56]) line(ctx, [[x, cy + 54], [x - 2, cy + 40]]);
  },
  candle(ctx, cx, cy, d) {
    const g = ctx.createRadialGradient(cx, cy - 46, 4, cx, cy - 46, 60); g.addColorStop(0, 'rgba(253,224,71,0.7)'); g.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 70, cy - 110, 140, 130);
    ink(ctx, 4.5);
    box(ctx, cx - 20, cy - 30, 40, 90, 6, '#fffbeb');
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(cx - 10, cy - 18, 5, 14, 0, 0, Math.PI * 2); ctx.fill();
    line(ctx, [[cx, cy - 30], [cx, cy - 40]]);
    ctx.beginPath(); ctx.moveTo(cx, cy - 72); ctx.quadraticCurveTo(cx + 14, cy - 50, cx, cy - 40); ctx.quadraticCurveTo(cx - 14, cy - 50, cx, cy - 72); ctx.fillStyle = d.ac2; ctx.fill(); ctx.stroke();
    box(ctx, cx - 42, cy + 56, 84, 12, 5, d.ac);
    for (const [x, r] of [[cx - 52, -0.3], [cx + 52, 0.3]]) { ctx.save(); ctx.translate(x, cy + 10); ctx.rotate(r); box(ctx, -13, -20, 26, 38, 4, '#581c87'); drawSuit(ctx, 'D', 0, -1, 7, '#fde047'); ctx.restore(); }
  },
});

// ----- Fifth wave -----
Object.assign(JOKER_ART, {
  echo_chamber(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    for (const [r, a] of [[60, 0.25], [46, 0.45], [32, 0.7]]) { ctx.strokeStyle = `rgba(14,116,144,${a})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + 8, cy, r, -0.9, 0.9); ctx.stroke(); }
    ink(ctx, 4.5); poly(ctx, [[cx - 46, cy - 16], [cx - 28, cy - 16], [cx - 4, cy - 40], [cx - 4, cy + 40], [cx - 28, cy + 16], [cx - 46, cy + 16]], d.ac2);
    label(ctx, '+25%', cx, cy + 66, 18, d.ac);
  },
  pinata(ctx, cx, cy, d) {
    ink(ctx, 4); line(ctx, [[cx, cy - 80], [cx, cy - 50]]);
    const cols = ['#f472b6', '#facc15', '#38bdf8', '#4ade80', '#fb923c'];
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 44, 34, 0, 0, Math.PI * 2); ctx.clip();
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(cx - 50, cy - 36 + i * 15, 100, 15); }); ctx.restore();
    ink(ctx, 4); ctx.beginPath(); ctx.ellipse(cx, cy, 44, 34, 0, 0, Math.PI * 2); ctx.stroke();
    oval(ctx, cx + 40, cy - 30, 16, 14, '#f472b6');
    poly(ctx, [[cx + 32, cy - 42], [cx + 34, cy - 62], [cx + 42, cy - 44]], '#facc15');
    disc(ctx, cx + 46, cy - 32, 3, '#1b2028', false);
    for (const x of [cx - 26, cx - 8, cx + 10, cx + 26]) { ink(ctx, 4); line(ctx, [[x, cy + 30], [x, cy + 52]]); }
    ctx.save(); ctx.translate(cx - 54, cy - 46); ctx.rotate(-0.6); box(ctx, -5, -34, 10, 46, 4, '#92400e'); ctx.restore();
    for (const [x, y, c] of [[cx - 30, cy + 70, '#facc15'], [cx + 34, cy + 66, '#38bdf8'], [cx + 2, cy + 74, '#f472b6']]) box(ctx, x - 4, y - 4, 8, 8, 1, c);
  },
  time_capsule(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    box(ctx, cx - 30, cy - 62, 60, 120, 28, '#e2e8f0');
    ctx.fillStyle = d.ac; ctx.fillRect(cx - 30, cy - 6, 60, 12); ctx.strokeRect(cx - 30, cy - 6, 60, 12);
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - 24, cy - 54, 48, 42, 20); ctx.clip(); ctx.fillStyle = 'rgba(34,211,238,0.35)'; ctx.fillRect(cx - 30, cy - 60, 60, 50); ctx.restore();
    label(ctx, '?', cx, cy - 32, 30, d.ac);
    for (let i = 0; i < 3; i++) disc(ctx, cx - 14 + i * 14, cy + 30, 5, d.ac2);
    ink(ctx, 3); ctx.beginPath(); ctx.arc(cx + 48, cy - 54, 14, 0, Math.PI * 2); ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.stroke(); line(ctx, [[cx + 48, cy - 54], [cx + 48, cy - 64]]); line(ctx, [[cx + 48, cy - 54], [cx + 56, cy - 52]]);
  },
  magnet(ctx, cx, cy, d) {
    const my = cy - 18;
    ink(ctx, 5);
    ctx.lineWidth = 24; ctx.strokeStyle = '#1b2028'; ctx.beginPath(); ctx.arc(cx, my - 6, 32, Math.PI, 0); ctx.lineTo(cx + 32, my + 30); ctx.moveTo(cx - 32, my - 6); ctx.lineTo(cx - 32, my + 30); ctx.stroke();
    ctx.lineWidth = 16; ctx.strokeStyle = d.ac; ctx.beginPath(); ctx.arc(cx, my - 6, 32, Math.PI, 0); ctx.lineTo(cx + 32, my + 18); ctx.moveTo(cx - 32, my - 6); ctx.lineTo(cx - 32, my + 18); ctx.stroke();
    ctx.lineWidth = 16; ctx.strokeStyle = '#e2e8f0'; for (const x of [cx - 32, cx + 32]) line(ctx, [[x, my + 20], [x, my + 32]]);
    ctx.strokeStyle = 'rgba(100,116,139,0.85)'; ctx.lineWidth = 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 14, my + 30); ctx.lineTo(cx + k * 18, my + 40); ctx.stroke(); }
    ink(ctx, 4); for (const [x, r] of [[cx - 20, -0.18], [cx + 20, 0.18]]) { ctx.save(); ctx.translate(x, cy + 50); ctx.rotate(r); box(ctx, -16, -22, 32, 44, 5, '#fffdf5'); label(ctx, 'K', 0, -4, 18, '#1b2028'); drawSuit(ctx, x < cx ? 'S' : 'H', 0, 12, 6, x < cx ? '#1b2028' : '#dc2626'); ctx.restore(); }
  },
  curtain_call(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 70, cy - 76); ctx.lineTo(cx + s * 20, cy - 76); ctx.quadraticCurveTo(cx + s * 30, cy, cx + s * 62, cy + 70); ctx.lineTo(cx + s * 70, cy + 70); ctx.closePath(); ctx.fillStyle = '#b91c1c'; ctx.fill(); ctx.stroke(); }
    box(ctx, cx - 70, cy - 80, 140, 12, 3, d.ac2);
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx - 22 + i * 22, cy + 26); ctx.rotate(-0.15 + i * 0.15); box(ctx, -11, -16, 22, 32, 3, '#fffdf5'); drawSuit(ctx, ['S', 'H', 'D'][i], 0, 0, 7, i ? '#dc2626' : '#1b2028'); ctx.restore(); }
    const g = ctx.createRadialGradient(cx, cy + 20, 4, cx, cy + 20, 60); g.addColorStop(0, 'rgba(253,224,71,0.45)'); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 60, cy - 40, 120, 110);
  },
  paper_crane(ctx, cx, cy, d) {
    ink(ctx, 4);
    poly(ctx, [[cx - 60, cy + 10], [cx - 4, cy - 2], [cx + 8, cy + 30]], '#fecdd3');
    poly(ctx, [[cx - 4, cy - 2], [cx + 30, cy - 66], [cx + 8, cy + 30]], '#fda4af');
    poly(ctx, [[cx - 4, cy - 2], [cx - 30, cy - 58], [cx + 8, cy + 30]], '#fff1f2');
    poly(ctx, [[cx + 8, cy + 30], [cx + 60, cy - 10], [cx + 66, cy - 26], [cx + 54, cy - 2]], '#fecdd3');
    poly(ctx, [[cx - 60, cy + 10], [cx - 72, cy - 10], [cx - 50, cy + 4]], '#fda4af');
    label(ctx, '8', cx - 40, cy + 60, 26, d.ac);
    for (const [x, y] of [[cx + 30, cy + 56], [cx + 50, cy + 44]]) { ctx.save(); ctx.translate(x, y); ctx.scale(0.35, 0.35); poly(ctx, [[-60, 10], [-4, -2], [8, 30]], '#fecdd3'); poly(ctx, [[-4, -2], [30, -66], [8, 30]], '#fda4af'); ctx.restore(); }
  },
  blackjack(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (const [x, r, lab, su] of [[cx - 22, -0.2, 'A', 'S'], [cx + 22, 0.2, 'K', 'H']]) { ctx.save(); ctx.translate(x, cy - 4); ctx.rotate(r); box(ctx, -30, -44, 60, 88, 7, '#fffdf5'); label(ctx, lab, 0, -10, 30, su === 'H' ? '#dc2626' : '#1b2028'); drawSuit(ctx, su, 0, 22, 12, su === 'H' ? '#dc2626' : '#1b2028'); ctx.restore(); }
    disc(ctx, cx, cy + 62, 20, d.ac); label(ctx, '21', cx, cy + 63, 18, '#064e3b');
  },
  black_cat(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 34, cy + 66); ctx.quadraticCurveTo(cx - 46, cy + 10, cx - 20, cy - 10); ctx.lineTo(cx + 20, cy - 10); ctx.quadraticCurveTo(cx + 46, cy + 10, cx + 34, cy + 66); ctx.closePath(); ctx.fillStyle = '#09090b'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 34, cy - 14); ctx.lineTo(cx - 36, cy - 66); ctx.lineTo(cx - 12, cy - 46); ctx.lineTo(cx + 12, cy - 46); ctx.lineTo(cx + 36, cy - 66); ctx.lineTo(cx + 34, cy - 14); ctx.quadraticCurveTo(cx, cy + 6, cx - 34, cy - 14); ctx.fillStyle = '#09090b'; ctx.fill(); ctx.stroke();
    for (const x of [cx - 14, cx + 14]) { oval(ctx, x, cy - 28, 7, 9, d.ac, false); ctx.fillStyle = '#09090b'; ctx.fillRect(x - 1.5, cy - 36, 3, 16); }
    ctx.strokeStyle = '#09090b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx + 30, cy + 60); ctx.bezierCurveTo(cx + 70, cy + 56, cx + 70, cy + 10, cx + 54, cy - 4); ctx.stroke();
    label(ctx, '13', cx, cy + 30, 20, d.ac2);
  },
  shapeshifter(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx, cy - 64);
    for (let i = 1; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI * 2; const r = i % 2 ? 46 : 62; ctx.quadraticCurveTo(cx + Math.cos(a - 0.26) * (r + 10), cy + Math.sin(a - 0.26) * (r + 10), cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    const g = ctx.createLinearGradient(cx - 60, cy - 60, cx + 60, cy + 60); g.addColorStop(0, '#a78bfa'); g.addColorStop(0.5, '#34d399'); g.addColorStop(1, '#f472b6');
    ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    disc(ctx, cx - 16, cy - 8, 11, '#fff'); disc(ctx, cx + 18, cy - 2, 8, '#fff'); disc(ctx, cx - 14, cy - 6, 5, '#1b2028', false); disc(ctx, cx + 19, cy - 1, 4, '#1b2028', false);
    ctx.beginPath(); ctx.arc(cx, cy + 18, 16, 0.2, Math.PI - 0.2); ctx.stroke();
    label(ctx, '?', cx + 48, cy - 56, 24, d.ac2);
  },
  stamp_album(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 56, cy - 62, 112, 124, 6, '#78350f');
    box(ctx, cx - 48, cy - 54, 96, 108, 3, '#fef3c7');
    const su = ['S', 'H', 'C', 'D'];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
      const x = cx - 30 + k * 30, y = cy - 34 + r * 34, filled = (r * 3 + k) % 4 !== 3;
      ctx.setLineDash(filled ? [] : [3, 3]); box(ctx, x - 11, y - 13, 22, 26, 2, filled ? '#fff' : null); ctx.setLineDash([]);
      if (filled) drawSuit(ctx, su[(r + k) % 4], x, y, 7, (r + k) % 2 ? '#dc2626' : '#1b2028');
    }
  },
  vending(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 48, cy - 72, 96, 146, 8, d.ac);
    box(ctx, cx - 38, cy - 62, 54, 92, 4, '#e0f2fe');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) box(ctx, cx - 32 + k * 24, cy - 56 + r * 30, 18, 24, 3, ['#7c3aed', '#0284c7', '#f97316'][(r + k) % 3]);
    box(ctx, cx + 22, cy - 50, 18, 30, 3, '#cbd5e1'); disc(ctx, cx + 31, cy - 8, 6, '#facc15');
    box(ctx, cx - 38, cy + 40, 76, 22, 4, '#1b2028');
    label(ctx, '$3', cx + 31, cy + 14, 12, '#fff');
  },
  disco(ctx, cx, cy, d) {
    ink(ctx, 3); line(ctx, [[cx, cy - 80], [cx, cy - 56]]);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy - 6, 50, 0, Math.PI * 2); ctx.clip();
    for (let y = -56; y < 50; y += 12) for (let x = -56; x < 56; x += 12) { const l = 50 + ((x * 7 + y * 13) % 40 + 40) % 40; ctx.fillStyle = `hsl(${(x + y + 200) % 360},40%,${l}%)`; ctx.fillRect(cx + x, cy - 6 + y, 11, 11); }
    ctx.restore(); ink(ctx, 4); ctx.beginPath(); ctx.arc(cx, cy - 6, 50, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; for (const [a, l] of [[-2.6, 22], [-0.55, 22], [3.05, 20], [0.1, 20]]) line(ctx, [[cx + Math.cos(a) * 56, cy - 6 + Math.sin(a) * 56], [cx + Math.cos(a) * (56 + l), cy - 6 + Math.sin(a) * (56 + l)]]);
    label(ctx, '+1+2+3', cx, cy + 70, 15, d.ac2);
  },
  boomerang(ctx, cx, cy, d) {
    ink(ctx, 5);
    ctx.beginPath(); ctx.moveTo(cx - 54, cy + 24); ctx.quadraticCurveTo(cx - 10, cy - 70, cx + 52, cy - 40); ctx.quadraticCurveTo(cx + 54, cy - 24, cx + 40, cy - 22); ctx.quadraticCurveTo(cx - 6, cy - 40, cx - 34, cy + 32); ctx.quadraticCurveTo(cx - 46, cy + 40, cx - 54, cy + 24); ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(cx, cy + 20, 54, 0.3, Math.PI * 0.9); ctx.stroke(); ctx.setLineDash([]);
    poly(ctx, [[cx - 40, cy + 64], [cx - 52, cy + 54], [cx - 34, cy + 50]], d.ac2);
    ctx.save(); ctx.translate(cx + 38, cy + 48); ctx.rotate(0.3); box(ctx, -14, -19, 28, 38, 4, '#fffdf5'); drawSuit(ctx, 'H', 0, 0, 9, '#dc2626'); ctx.restore();
  },
  chain_letter(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx - 30 + i * 30, cy - 30 + i * 26); ctx.rotate(-0.1 + i * 0.06); box(ctx, -32, -22, 64, 44, 4, '#fff'); line(ctx, [[-32, -22], [0, 4], [32, -22]]); ctx.restore(); }
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 5; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(cx - 14 + i * 30, cy - 14 + i * 26, 9, 14, -0.6, 0, Math.PI * 2); ctx.stroke(); }
    disc(ctx, cx + 48, cy + 64, 14, '#fde047'); label(ctx, '$', cx + 48, cy + 65, 16, '#a16207');
  },
  hot_potato(ctx, cx, cy, d) {
    for (const [x, h] of [[cx - 30, 34], [cx, 46], [cx + 30, 30]]) { ctx.fillStyle = 'rgba(253,186,116,0.55)'; ctx.beginPath(); ctx.moveTo(x - 12, cy - 30); ctx.quadraticCurveTo(x, cy - 30 - h * 1.6, x + 12, cy - 30); ctx.fill(); }
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 56, 42, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.stroke();
    for (const [x, y] of [[cx - 24, cy - 6], [cx + 18, cy + 20], [cx + 30, cy - 10], [cx - 10, cy + 26]]) disc(ctx, x, y, 3.5, '#78350f', false);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; for (const [x, y] of [[cx - 66, cy + 40], [cx + 64, cy + 46]]) { line(ctx, [[x, y - 10], [x - 6, y + 2]]); line(ctx, [[x + 8, y - 8], [x + 4, y + 6]]); }
    label(ctx, '×3', cx + 50, cy - 64, 22, d.ac2);
  },
  jack_box(ctx, cx, cy, d) {
    ink(ctx, 4.5); box(ctx, cx - 44, cy + 10, 88, 60, 6, d.ac);
    ctx.save(); ctx.translate(cx - 44, cy + 10); ctx.rotate(-0.5); box(ctx, 0, -8, 88, 10, 3, '#a16207'); ctx.restore();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(cx - 12, cy + 8 - i * 9); ctx.quadraticCurveTo(cx + 14, cy + 4 - i * 9, cx - 12, cy - i * 9); } ctx.stroke();
    drawJesterFace(ctx, cx, cy - 54, 0.42, d.ac2, '#38bdf8', 'grin');
    label(ctx, '+30', cx, cy + 42, 22, '#fff');
  },
  sundial(ctx, cx, cy, d) {
    ink(ctx, 4.5); oval(ctx, cx, cy + 20, 62, 30, '#e7e5e4');
    ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(ctx, [[cx + Math.cos(a) * 44, cy + 20 + Math.sin(a) * 20], [cx + Math.cos(a) * 56, cy + 20 + Math.sin(a) * 26]]); }
    ink(ctx, 4); poly(ctx, [[cx, cy + 20], [cx + 4, cy - 30], [cx + 30, cy + 20]], '#57534e');
    ctx.fillStyle = 'rgba(30,58,138,0.35)'; ctx.beginPath(); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx - 44, cy + 34); ctx.lineTo(cx - 40, cy + 40); ctx.closePath(); ctx.fill();
    disc(ctx, cx - 40, cy - 52, 16, '#fbbf24');
    ctx.fillStyle = d.ac2; ctx.beginPath(); ctx.arc(cx + 44, cy - 52, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = d.bg; ctx.beginPath(); ctx.arc(cx + 50, cy - 56, 12, 0, Math.PI * 2); ctx.fill();
  },
  tightrope(ctx, cx, cy, d) {
    ink(ctx, 3); line(ctx, [[cx - 76, cy + 30], [cx + 76, cy + 26]]);
    ink(ctx, 4); line(ctx, [[cx, cy + 28], [cx, cy - 10]]); line(ctx, [[cx, cy + 28], [cx - 10, cy + 6]]);
    disc(ctx, cx, cy - 22, 12, '#fde68a');
    ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 64, cy - 14); ctx.quadraticCurveTo(cx, cy - 2, cx + 64, cy - 18); ctx.stroke();
    poly(ctx, [[cx - 10, cy - 34], [cx, cy - 56], [cx + 10, cy - 34]], d.ac2);
    for (const x of [cx - 64, cx + 64]) disc(ctx, x, cy - 14 + (x > cx ? -4 : 0), 6, d.ac2);
    label(ctx, '≤$10', cx, cy + 66, 18, d.ac);
  },
  last_will(ctx, cx, cy, d) {
    ink(ctx, 4);
    ctx.beginPath(); ctx.moveTo(cx - 44, cy - 60); ctx.lineTo(cx + 40, cy - 60); ctx.quadraticCurveTo(cx + 52, cy - 60, cx + 52, cy - 48); ctx.lineTo(cx + 52, cy + 50); ctx.lineTo(cx - 36, cy + 50); ctx.quadraticCurveTo(cx - 52, cy + 50, cx - 52, cy + 34); ctx.lineTo(cx - 52, cy - 50); ctx.closePath(); ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) line(ctx, [[cx - 36, cy - 34 + i * 16], [cx + 36, cy - 34 + i * 16]]);
    disc(ctx, cx + 30, cy + 40, 15, '#b91c1c'); label(ctx, '▲2', cx + 30, cy + 41, 12, '#fff');
  },
  gacha(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy - 22, 46, 0, Math.PI * 2); ctx.fillStyle = 'rgba(224,242,254,0.9)'; ctx.fill(); ctx.clip();
    for (const [x, y, c] of [[-22, -4, '#f472b6'], [8, 8, '#38bdf8'], [24, -18, '#facc15'], [-6, -30, '#a78bfa'], [-28, 22, '#4ade80'], [20, 24, '#fb923c']]) { disc(ctx, cx + x, cy - 22 + y, 12, c); }
    ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy - 22, 46, 0, Math.PI * 2); ctx.stroke();
    box(ctx, cx - 40, cy + 20, 80, 52, 8, d.ac);
    disc(ctx, cx, cy + 42, 12, '#f8fafc'); line(ctx, [[cx - 8, cy + 42], [cx + 8, cy + 42]]);
    disc(ctx, cx + 54, cy + 60, 12, d.ac2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; line(ctx, [[cx + 42, cy + 60], [cx + 66, cy + 60]]);
  },
});

// ----- Sixth wave -----
Object.assign(JOKER_ART, {
  jenga(ctx, cx, cy, d) {
    ink(ctx, 3.5);
    for (let r = 0; r < 7; r++) {
      const y = cy + 52 - r * 17, tilt = r > 4 ? (r - 4) * 0.06 : 0;
      ctx.save(); ctx.translate(cx + (r > 4 ? (r - 4) * 5 : 0), y); ctx.rotate(tilt);
      if (r % 2 === 0) for (let k = 0; k < 3; k++) { if (r === 2 && k === 1) continue; box(ctx, -36 + k * 24, -8, 22, 16, 2, k % 2 ? '#d97706' : '#fbbf24'); }
      else box(ctx, -36, -8, 70, 16, 2, '#f59e0b');
      ctx.restore();
    }
    box(ctx, cx - 52, cy + 60, 104, 8, 2, d.ac);
  },
  cuckoo(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 50, cy + 40], [cx + 50, cy + 40], [cx + 38, cy + 66], [cx - 38, cy + 66]], '#a16207');
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) line(ctx, [[cx - 44 + i * 16, cy + 42], [cx - 36 + i * 16, cy + 64]]);
    ink(ctx, 4); oval(ctx, cx - 12, cy + 24, 15, 20, '#fffbeb'); oval(ctx, cx + 16, cy + 22, 15, 20, '#e0f2fe');
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx + 16, cy + 22, 13, 18, 0, 0, Math.PI * 2); ctx.clip(); ['S', 'H', 'C', 'D'].forEach((su, i) => drawSuit(ctx, su, cx + 9 + (i % 2) * 14, cy + 14 + Math.floor(i / 2) * 16, 5, i % 2 ? '#dc2626' : '#1b2028')); ctx.restore();
    oval(ctx, cx - 10, cy - 34, 26, 20, '#65a30d'); disc(ctx, cx + 10, cy - 50, 14, '#65a30d');
    poly(ctx, [[cx + 22, cy - 52], [cx + 40, cy - 48], [cx + 22, cy - 44]], d.ac2);
    disc(ctx, cx + 12, cy - 54, 3.5, '#1b2028', false);
    poly(ctx, [[cx - 34, cy - 34], [cx - 62, cy - 26], [cx - 34, cy - 24]], '#4d7c0f');
  },
  loan_shark(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 64, cy + 10); ctx.quadraticCurveTo(cx - 10, cy - 48, cx + 52, cy - 6); ctx.quadraticCurveTo(cx + 66, cy + 10, cx + 46, cy + 22); ctx.quadraticCurveTo(cx - 10, cy + 40, cx - 64, cy + 10); ctx.fillStyle = '#64748b'; ctx.fill(); ctx.stroke();
    poly(ctx, [[cx - 6, cy - 26], [cx + 6, cy - 64], [cx + 18, cy - 22]], '#64748b');
    poly(ctx, [[cx - 64, cy + 10], [cx - 80, cy - 12], [cx - 74, cy + 12], [cx - 80, cy + 34]], '#64748b');
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx + 24, cy + 16); for (let i = 0; i < 5; i++) { ctx.lineTo(cx + 28 + i * 5, cy + 8 + (i % 2) * 8); } ctx.lineTo(cx + 50, cy + 16); ctx.fill();
    disc(ctx, cx + 30, cy - 4, 4, '#1b2028', false);
    box(ctx, cx - 34, cy + 46, 68, 26, 4, '#fef9c3'); label(ctx, '$15→20', cx, cy + 59, 13, '#14532d');
  },
  odd_one(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(cx - 48 + i * 32, cy - 16); box(ctx, -14, -20, 28, 40, 4, '#fffdf5'); drawSuit(ctx, i === 2 ? 'H' : 'S', 0, 0, 10, i === 2 ? '#dc2626' : '#1b2028'); ctx.restore(); }
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx + 16, cy - 16, 28, 0, Math.PI * 2); ctx.stroke();
    label(ctx, '×2.5', cx, cy + 50, 24, d.ac);
  },
  staircase(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (let i = 0; i < 5; i++) { box(ctx, cx - 60 + i * 24, cy + 52 - (i + 1) * 22, 24, (i + 1) * 22, 2, i % 2 ? '#cbd5e1' : '#e2e8f0'); label(ctx, String(4 + i), cx - 48 + i * 24, cy + 40 - i * 22, 13, d.ac); }
    ink(ctx, 4); disc(ctx, cx + 40, cy - 72, 9, '#fde68a'); line(ctx, [[cx + 40, cy - 62], [cx + 40, cy - 44]]); line(ctx, [[cx + 40, cy - 44], [cx + 32, cy - 34]]); line(ctx, [[cx + 40, cy - 44], [cx + 50, cy - 36]]);
  },
  gambler_fallacy(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.save(); ctx.translate(cx - 22, cy + 10); ctx.rotate(-0.25); box(ctx, -26, -26, 52, 52, 9, '#fafaf9'); disc(ctx, 0, 0, 6, '#1b2028', false); ctx.restore();
    ctx.save(); ctx.translate(cx + 26, cy - 14); ctx.rotate(0.3); box(ctx, -22, -22, 44, 44, 8, '#fafaf9'); for (const [x, y] of [[-10, -10], [10, 10]]) disc(ctx, x, y, 5, '#1b2028', false); ctx.restore();
    label(ctx, '下次一定中', cx, cy - 62, 15, d.ac);
    label(ctx, '+1', cx + 40, cy + 54, 22, d.ac2);
  },
  symphony(ctx, cx, cy, d) {
    ink(ctx, 3); for (let i = 0; i < 5; i++) line(ctx, [[cx - 64, cy - 30 + i * 12], [cx + 64, cy - 30 + i * 12]]);
    const notes = [[-44, 18], [-16, 0], [12, -18], [40, -30]];
    for (const [x, y] of notes) { ink(ctx, 3.5); oval(ctx, cx + x, cy + y, 9, 7, '#1b2028', true, -0.4); line(ctx, [[cx + x + 8, cy + y - 2], [cx + x + 8, cy + y - 36]]); }
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 5; line(ctx, [[cx - 36, cy - 18], [cx + 48, cy - 66]]);
    label(ctx, '♪ ≠ ♪ ≠ ♪', cx, cy + 56, 16, d.ac);
  },
  understudy(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx + 22, cy - 18, 0.5, '#94a3b8', '#cbd5e1', 'smug');
    ctx.save(); ctx.globalAlpha = 0.9; drawJesterFace(ctx, cx - 22, cy + 6, 0.5, d.ac, d.ac2, 'grin'); ctx.restore();
    ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(cx + 10, cy + 54); ctx.quadraticCurveTo(cx - 10, cy + 70, cx - 40, cy + 58); ctx.stroke(); ctx.setLineDash([]);
  },
  hydra(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    oval(ctx, cx, cy + 48, 44, 22, '#059669');
    for (const [x, y, a] of [[-40, -40, -0.5], [0, -60, 0], [40, -40, 0.5]]) {
      ctx.strokeStyle = '#1b2028'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx + x * 0.3, cy + 36); ctx.quadraticCurveTo(cx + x * 0.9, cy + 10, cx + x, cy + y + 14); ctx.stroke();
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 10; ctx.stroke();
      ctx.save(); ctx.translate(cx + x, cy + y); ctx.rotate(a); oval(ctx, 0, 0, 15, 12, '#10b981'); disc(ctx, 5, -3, 3, d.ac2, false); poly(ctx, [[10, 4], [18, 6], [10, 8]], '#fff'); ctx.restore();
    }
  },
  magnifier(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx - 30, cy + 30); ctx.rotate(-0.1); ink(ctx, 3.5); box(ctx, -16, -22, 32, 44, 4, '#fffdf5'); label(ctx, '2', 0, -4, 16, '#1b2028'); drawSuit(ctx, 'C', 0, 12, 6, '#1b2028'); ctx.restore();
    ink(ctx, 9); line(ctx, [[cx + 26, cy + 10], [cx + 56, cy + 52]]); ctx.strokeStyle = d.ac2; ctx.lineWidth = 5; line(ctx, [[cx + 26, cy + 10], [cx + 56, cy + 52]]);
    ink(ctx, 5); disc(ctx, cx + 4, cy - 22, 38, 'rgba(186,230,253,0.85)');
    label(ctx, '2', cx + 4, cy - 26, 40, '#1b2028');
    label(ctx, '×5', cx - 46, cy - 62, 20, d.ac);
  },
  yo_yo(ctx, cx, cy, d) {
    ink(ctx, 3); ctx.beginPath(); ctx.moveTo(cx - 40, cy - 80); ctx.quadraticCurveTo(cx - 10, cy - 30, cx + 8, cy + 6); ctx.stroke();
    ink(ctx, 4.5); disc(ctx, cx + 14, cy + 20, 40, d.ac); disc(ctx, cx + 14, cy + 20, 26, '#fca5a5'); disc(ctx, cx + 14, cy + 20, 8, '#fff');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(cx + 14, cy + 20, 54, -2.2, -0.9); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, '+4', cx - 44, cy + 10, 18, d.ac2); label(ctx, '+24', cx + 52, cy - 46, 18, d.ac);
  },
  lottery(ctx, cx, cy, d) {
    ink(ctx, 4);
    ctx.save(); ctx.translate(cx, cy - 6); ctx.rotate(-0.08); box(ctx, -58, -36, 116, 72, 6, '#fef9c3');
    ctx.setLineDash([5, 5]); line(ctx, [[30, -36], [30, 36]]); ctx.setLineDash([]);
    for (let i = 0; i < 5; i++) { disc(ctx, -40 + i * 15, -10, 7, i === 2 ? d.ac2 : '#fde047'); label(ctx, String((i * 7 + 3) % 10), -40 + i * 15, -9, 9, '#1b2028'); }
    label(ctx, '1/20', -10, 18, 15, d.ac); label(ctx, '$40', 44, 0, 14, d.ac2); ctx.restore();
  },
  stock(ctx, cx, cy, d) {
    ink(ctx, 3); box(ctx, cx - 60, cy - 56, 120, 112, 6, '#f8fafc');
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; for (let i = 1; i < 4; i++) line(ctx, [[cx - 56, cy - 56 + i * 28], [cx + 56, cy - 56 + i * 28]]);
    const pts = [[-50, 30], [-30, 10], [-14, 24], [4, -14], [20, 2], [36, -34], [50, -20]];
    ctx.lineWidth = 5; for (let i = 1; i < pts.length; i++) { ctx.strokeStyle = pts[i][1] < pts[i - 1][1] ? '#16a34a' : '#dc2626'; line(ctx, [[cx + pts[i - 1][0], cy + pts[i - 1][1]], [cx + pts[i][0], cy + pts[i][1]]]); }
    label(ctx, '$', cx + 46, cy + 40, 22, d.ac);
  },
  butterfly(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.bezierCurveTo(cx + s * 30, cy - 80, cx + s * 80, cy - 50, cx + s * 54, cy - 4); ctx.closePath(); ctx.fillStyle = s < 0 ? '#7dd3fc' : '#f9a8d4'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.bezierCurveTo(cx + s * 50, cy + 10, cx + s * 50, cy + 56, cx + s * 14, cy + 40); ctx.closePath(); ctx.fillStyle = s < 0 ? '#38bdf8' : '#f472b6'; ctx.fill(); ctx.stroke();
    }
    oval(ctx, cx, cy + 4, 6, 34, '#1b2028');
    label(ctx, '7', cx - 34, cy - 30, 16, '#0c4a6e'); label(ctx, '8', cx + 34, cy - 30, 16, '#831843');
    ink(ctx, 2.5); line(ctx, [[cx - 2, cy - 28], [cx - 14, cy - 48]]); line(ctx, [[cx + 2, cy - 28], [cx + 14, cy - 48]]);
  },
  nesting_doll(ctx, cx, cy, d) {
    ink(ctx, 4);
    for (const [x, sc] of [[-42, 0.55], [-8, 0.75], [34, 1]]) {
      ctx.save(); ctx.translate(cx + x, cy + 20); ctx.scale(sc, sc);
      oval(ctx, 0, 14, 30, 38, d.ac); disc(ctx, 0, -28, 24, d.ac);
      disc(ctx, 0, -26, 16, '#fde68a'); disc(ctx, -6, -28, 2.5, '#1b2028', false); disc(ctx, 6, -28, 2.5, '#1b2028', false);
      oval(ctx, -9, -21, 4, 3, '#f87171', false); oval(ctx, 9, -21, 4, 3, '#f87171', false);
      oval(ctx, 0, 20, 16, 18, d.ac2); drawSuit(ctx, 'H', 0, 20, 7, d.ac);
      ctx.restore();
    }
  },
  compass(ctx, cx, cy, d) {
    ink(ctx, 5); disc(ctx, cx, cy - 4, 56, '#fef3c7'); disc(ctx, cx, cy - 4, 46, '#fffbeb');
    poly(ctx, [[cx, cy - 46], [cx + 10, cy - 4], [cx, cy + 38], [cx - 10, cy - 4]], null);
    poly(ctx, [[cx, cy - 46], [cx + 10, cy - 4], [cx - 10, cy - 4]], d.ac2); poly(ctx, [[cx, cy + 38], [cx + 10, cy - 4], [cx - 10, cy - 4]], '#64748b');
    disc(ctx, cx, cy - 4, 5, '#1b2028', false);
    for (const [su, x, y] of [['S', 0, -66], ['H', 64, -4], ['C', 0, 58], ['D', -64, -4]]) drawSuit(ctx, su, cx + x, cy + y, 8, su === 'H' || su === 'D' ? '#dc2626' : '#1b2028');
  },
  vampire(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 70, cy - 10], [cx - 30, cy - 50], [cx + 30, cy - 50], [cx + 70, cy - 10], [cx + 50, cy + 66], [cx - 50, cy + 66]], '#1b2028');
    ctx.fillStyle = d.ac2; ctx.beginPath(); ctx.moveTo(cx - 40, cy - 30); ctx.lineTo(cx - 64, cy - 6); ctx.lineTo(cx - 44, cy + 60); ctx.lineTo(cx - 28, cy + 60); ctx.closePath(); ctx.fill();
    disc(ctx, cx, cy - 16, 30, '#fee2e2');
    ctx.fillStyle = '#1b2028'; ctx.beginPath(); ctx.moveTo(cx - 30, cy - 22); ctx.lineTo(cx, cy - 38); ctx.lineTo(cx + 30, cy - 22); ctx.lineTo(cx + 26, cy - 46); ctx.lineTo(cx - 26, cy - 46); ctx.closePath(); ctx.fill();
    for (const x of [cx - 11, cx + 11]) disc(ctx, x, cy - 14, 4, d.ac2, false);
    poly(ctx, [[cx - 8, cy + 2], [cx - 5, cy + 12], [cx - 2, cy + 2]], '#fff'); poly(ctx, [[cx + 2, cy + 2], [cx + 5, cy + 12], [cx + 8, cy + 2]], '#fff');
    disc(ctx, cx + 4, cy + 18, 3, d.ac2, false);
  },
  ladder(ctx, cx, cy, d) {
    ink(ctx, 5); line(ctx, [[cx - 40, cy + 70], [cx - 10, cy - 72]]); line(ctx, [[cx + 10, cy + 70], [cx + 40, cy - 72]]);
    for (let i = 0; i < 6; i++) { const t = i / 6 + 0.06; line(ctx, [[cx - 40 + 30 * t, cy + 70 - 142 * t], [cx + 10 + 30 * t, cy + 70 - 142 * t]]); }
    const labs = ['高', '對', '三', '同', '葫']; labs.forEach((l, i) => label(ctx, l, cx + 54, cy + 50 - i * 26, 13, i === 4 ? d.ac : '#64748b'));
    poly(ctx, [[cx + 44, cy - 64], [cx + 54, cy - 80], [cx + 64, cy - 64]], d.ac2);
  },
  prophet(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    ctx.beginPath(); ctx.moveTo(cx - 54, cy + 66); ctx.quadraticCurveTo(cx - 50, cy - 30, cx, cy - 40); ctx.quadraticCurveTo(cx + 50, cy - 30, cx + 54, cy + 66); ctx.closePath(); ctx.fillStyle = d.ac; ctx.fill(); ctx.stroke();
    disc(ctx, cx, cy - 46, 22, '#fde68a'); ctx.fillStyle = d.ac; ctx.beginPath(); ctx.arc(cx, cy - 50, 24, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy - 46, 30, 8, 0, 0, Math.PI * 2); ctx.stroke();
    disc(ctx, cx, cy + 22, 22, 'rgba(165,180,252,0.9)'); label(ctx, '▲1', cx, cy + 23, 13, '#1e1b4b');
  },
  parasite(ctx, cx, cy, d) {
    ctx.save(); ctx.translate(cx + 26, cy - 6); ctx.rotate(0.12); ink(ctx, 4); box(ctx, -32, -46, 64, 92, 7, '#fffdf5'); label(ctx, '$', 0, 0, 28, '#a16207'); ctx.restore();
    ink(ctx, 4);
    ctx.beginPath(); ctx.moveTo(cx - 64, cy + 40); for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(cx - 54 + i * 14, cy + (i % 2 ? 18 : 54), cx - 44 + i * 14, cy + 36 - i * 6); ctx.lineWidth = 18; ctx.strokeStyle = '#1b2028'; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#84cc16'; ctx.stroke();
    disc(ctx, cx + 14, cy + 12, 11, '#84cc16'); disc(ctx, cx + 18, cy + 9, 3, d.ac2, false);
    label(ctx, '+3', cx - 44, cy - 50, 20, d.ac2);
  },
});

// Stone build Jokers (only seen if the illustration sheet cannot be loaded)
Object.assign(JOKER_ART, {
  stone_joker(ctx, cx, cy, d) {
    drawJesterFace(ctx, cx, cy - 8, 0.8, '#a8a29e', '#78716c', 'happy', '#d6d3d1');
    ctx.strokeStyle = 'rgba(41,37,36,0.6)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    line(ctx, [[cx - 6, cy - 44], [cx + 4, cy - 26], [cx - 4, cy - 12]]); line(ctx, [[cx + 22, cy + 2], [cx + 30, cy + 16], [cx + 24, cy + 26]]);
    for (const [x, y] of [[cx - 30, cy - 30], [cx + 26, cy - 36], [cx - 22, cy + 20]]) disc(ctx, x, y, 5, '#65a30d', false);
    ink(ctx, 3); box(ctx, cx - 32, 142, 64, 30, 8, '#1b2028'); label(ctx, '+25', cx, 157, 18, d.ac2);
  },
  fossil(ctx, cx, cy, d) {
    ink(ctx, 5); poly(ctx, [[cx - 62, cy - 34], [cx - 20, cy - 66], [cx + 48, cy - 56], [cx + 66, cy + 4], [cx + 40, cy + 60], [cx - 34, cy + 64], [cx - 66, cy + 20]], '#78716c');
    ctx.strokeStyle = d.ac; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
    for (let a = 0; a < Math.PI * 5.2; a += 0.12) { const r = 5 + a * 2.7; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (a) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(41,37,36,0.55)'; ctx.lineWidth = 2;
    for (let a = 1.2; a < Math.PI * 5.2; a += 0.34) { const r = 5 + a * 2.7; line(ctx, [[cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)], [cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4)]]); }
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; line(ctx, [[cx - 56, cy + 14], [cx - 40, cy + 30], [cx - 44, cy + 52]]);
  },
  pet_rock(ctx, cx, cy, d) {
    ink(ctx, 5); oval(ctx, cx, cy + 46, 64, 16, d.ac2); oval(ctx, cx, cy + 4, 52, 44, '#a8a29e');
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx - 18, cy - 22, 20, 9, -0.5, 0, Math.PI * 2); ctx.fill();
    ink(ctx, 4); disc(ctx, cx - 17, cy - 6, 14, '#fff'); disc(ctx, cx + 19, cy - 8, 12, '#fff');
    disc(ctx, cx - 13, cy - 2, 6, INK, false); disc(ctx, cx + 16, cy - 4, 5, INK, false);
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx + 1, cy + 16, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    drawSuit(ctx, 'H', cx + 50, cy - 50, 9, d.ac2); drawSuit(ctx, 'H', cx - 52, cy - 38, 6, d.ac2);
  },
  golem(ctx, cx, cy, d) {
    ink(ctx, 5); box(ctx, cx - 66, cy + 22, 132, 50, 14, '#57534e'); box(ctx, cx - 38, cy - 58, 76, 84, 12, '#78716c');
    box(ctx, cx - 44, cy - 34, 88, 16, 5, '#44403c');
    for (const x of [cx - 20, cx + 20]) { ctx.fillStyle = d.ac2; ctx.shadowColor = d.ac2; ctx.shadowBlur = 12; ctx.fillRect(x - 9, cy - 14, 18, 9); ctx.shadowBlur = 0; }
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; line(ctx, [[cx - 8, cy + 30], [cx + 4, cy + 44], [cx - 4, cy + 54], [cx + 8, cy + 68]]);
    ink(ctx, 4); line(ctx, [[cx - 18, cy + 10], [cx + 18, cy + 10]]);
  },
  moai(ctx, cx, cy, d) {
    ink(ctx, 5); poly(ctx, [[cx - 34, cy - 70], [cx + 34, cy - 70], [cx + 40, cy + 10], [cx + 30, cy + 70], [cx - 30, cy + 70], [cx - 40, cy + 10]], '#a8a29e');
    box(ctx, cx - 40, cy - 46, 80, 16, 4, '#78716c');
    poly(ctx, [[cx - 8, cy - 30], [cx + 8, cy - 30], [cx + 16, cy + 18], [cx - 16, cy + 18]], '#d6d3d1');
    ctx.fillStyle = INK; ctx.fillRect(cx - 30, cy - 28, 16, 8); ctx.fillRect(cx + 14, cy - 28, 16, 8);
    box(ctx, cx - 20, cy + 30, 40, 10, 4, '#78716c');
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; line(ctx, [[cx - 52, cy + 70], [cx - 46, cy + 58], [cx - 40, cy + 70]]); line(ctx, [[cx + 40, cy + 70], [cx + 48, cy + 56], [cx + 54, cy + 70]]);
  },
  stonehenge(ctx, cx, cy, d) {
    const g = ctx.createRadialGradient(cx, cy + 20, 4, cx, cy + 20, 70); g.addColorStop(0, d.ac2); g.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + 20, 70, 0, Math.PI * 2); ctx.fill();
    ink(ctx, 5);
    for (const x of [cx - 66, cx - 34, cx + 14, cx + 46]) box(ctx, x, cy - 24, 20, 92, 4, d.ac);
    box(ctx, cx - 72, cy - 44, 64, 20, 4, '#d6d3d1'); box(ctx, cx + 8, cy - 44, 64, 20, 4, '#d6d3d1');
    ctx.fillStyle = '#365314'; ctx.fillRect(cx - 78, cy + 66, 156, 8);
  },
  geode(ctx, cx, cy, d) {
    ink(ctx, 5); poly(ctx, [[cx - 60, cy - 20], [cx - 30, cy - 60], [cx + 30, cy - 62], [cx + 64, cy - 16], [cx + 54, cy + 46], [cx + 6, cy + 68], [cx - 46, cy + 50]], '#57534e');
    oval(ctx, cx + 2, cy, 44, 40, '#f5f5f4'); oval(ctx, cx + 2, cy, 34, 30, d.ac);
    ink(ctx, 2.5);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 30, x = cx + 2 + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.88, tx = cx + 2 + Math.cos(a) * 8, ty = cy + Math.sin(a) * 8; const nx = -Math.sin(a) * 8, ny = Math.cos(a) * 8; poly(ctx, [[x + nx, y + ny], [tx, ty], [x - nx, y - ny]], i % 2 ? d.ac2 : '#a855f7'); }
    label(ctx, '✦', cx + 46, cy - 54, 20, '#fff'); label(ctx, '✦', cx - 54, cy + 30, 14, '#fff');
  },
  skipping_stone(ctx, cx, cy, d) {
    ctx.fillStyle = 'rgba(3,105,161,0.25)'; ctx.fillRect(18, cy + 6, W - 36, 70);
    ink(ctx, 3); ctx.strokeStyle = d.ac;
    for (const [x, y, r] of [[cx - 48, cy + 50, 24], [cx - 6, cy + 30, 16], [cx + 26, cy + 18, 10]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, r * 0.5, r * 0.16, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.setLineDash([6, 6]); ctx.strokeStyle = d.ac2; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx - 48, cy + 50); ctx.quadraticCurveTo(cx - 26, cy - 10, cx - 6, cy + 30); ctx.quadraticCurveTo(cx + 12, cy - 12, cx + 26, cy + 18); ctx.quadraticCurveTo(cx + 40, cy - 24, cx + 52, cy - 34); ctx.stroke(); ctx.setLineDash([]);
    ink(ctx, 4.5); oval(ctx, cx + 52, cy - 38, 20, 10, '#a8a29e', true, -0.3);
  },
  sisyphus(ctx, cx, cy, d) {
    const g = ctx.createRadialGradient(cx + 20, cy - 30, 4, cx + 20, cy - 30, 80); g.addColorStop(0, d.ac2); g.addColorStop(0.5, d.ac); g.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + 20, cy - 30, 80, 0, Math.PI * 2); ctx.fill();
    ink(ctx, 5); poly(ctx, [[cx - 76, cy + 72], [cx + 76, cy - 14], [cx + 76, cy + 72]], '#1c1917');
    disc(ctx, cx + 22, cy - 22, 34, '#78716c');
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
    disc(ctx, cx - 34, cy + 2, 8, INK, false);
    line(ctx, [[cx - 36, cy + 12], [cx - 46, cy + 36]]); line(ctx, [[cx - 38, cy + 16], [cx - 12, cy + 4]]); line(ctx, [[cx - 46, cy + 36], [cx - 34, cy + 52]]); line(ctx, [[cx - 46, cy + 36], [cx - 62, cy + 58]]);
  },
});

// Build legends: vector stand-ins for the thirteen Legendary Jokers added with the builds (shown only if their sheet cannot load).
Object.assign(JOKER_ART, {
  phoenix(ctx, cx, cy, d) {
    ink(ctx, 4.5);
    poly(ctx, [[cx - 44, cy + 66], [cx - 58, cy + 10], [cx - 30, cy + 26], [cx - 36, cy - 30], [cx - 8, cy - 4], [cx + 4, cy - 70], [cx + 26, cy - 8], [cx + 46, cy - 34], [cx + 40, cy + 22], [cx + 60, cy + 8], [cx + 44, cy + 66]], '#dc2626');
    poly(ctx, [[cx - 26, cy + 66], [cx - 32, cy + 26], [cx - 12, cy + 34], [cx - 2, cy - 26], [cx + 18, cy + 30], [cx + 32, cy + 18], [cx + 26, cy + 66]], d.ac);
    ctx.save(); ctx.translate(cx + 2, cy + 22); ctx.rotate(-0.5); oval(ctx, 0, 0, 12, 40, d.ac2); ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3; line(ctx, [[0, -38], [0, 54]]); ctx.restore();
  },
  octo_dealer(ctx, cx, cy, d) {
    ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.lineCap = 'round';
    const arms = [[-56, 18, -70, -30], [-34, 44, -50, 70], [34, 44, 50, 70], [56, 18, 70, -30]];
    for (const [mx, my, ex, ey] of arms) { ctx.beginPath(); ctx.moveTo(cx + Math.sign(mx) * 18, cy + 14); ctx.quadraticCurveTo(cx + mx, cy + my, cx + ex, cy + ey); ctx.stroke(); }
    ctx.strokeStyle = d.ac; ctx.lineWidth = 8;
    for (const [mx, my, ex, ey] of arms) { ctx.beginPath(); ctx.moveTo(cx + Math.sign(mx) * 18, cy + 14); ctx.quadraticCurveTo(cx + mx, cy + my, cx + ex, cy + ey); ctx.stroke(); }
    ink(ctx, 3);
    for (const [, , ex, ey] of arms) { box(ctx, cx + ex - 11, cy + ey - 16, 22, 30, 4, '#fff'); drawSuit(ctx, ex < 0 ? 'S' : 'H', cx + ex, cy + ey - 1, 7, ex < 0 ? '#1e1b4b' : '#dc2626'); }
    ink(ctx, 5); oval(ctx, cx, cy - 16, 40, 44, d.ac);
    ink(ctx, 3.5); disc(ctx, cx - 14, cy - 12, 11, '#fff'); disc(ctx, cx + 14, cy - 12, 11, '#fff'); disc(ctx, cx - 12, cy - 10, 5, INK, false); disc(ctx, cx + 16, cy - 10, 5, INK, false);
    poly(ctx, [[cx - 16, cy + 20], [cx, cy + 26], [cx + 16, cy + 20], [cx + 16, cy + 34], [cx, cy + 28], [cx - 16, cy + 34]], d.ac2);
  },
  kaleidoscope(ctx, cx, cy, d) {
    const cols = ['#f472b6', '#38bdf8', '#facc15', '#34d399', '#a78bfa', '#fb923c'];
    ink(ctx, 5); disc(ctx, cx, cy, 68, '#1e293b');
    ink(ctx, 2.5);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = (i + 1) / 12 * Math.PI * 2; poly(ctx, [[cx, cy], [cx + Math.cos(a) * 60, cy + Math.sin(a) * 60], [cx + Math.cos(b) * 60, cy + Math.sin(b) * 60]], cols[i % 6]); }
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2; poly(ctx, [[cx + Math.cos(a) * 14, cy + Math.sin(a) * 14], [cx + Math.cos(a + 0.4) * 36, cy + Math.sin(a + 0.4) * 36], [cx + Math.cos(a) * 52, cy + Math.sin(a) * 52], [cx + Math.cos(a - 0.4) * 36, cy + Math.sin(a - 0.4) * 36]], '#fff'); }
    ink(ctx, 3); disc(ctx, cx, cy, 12, d.ac2);
  },
  prism(ctx, cx, cy, d) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; line(ctx, [[cx - 76, cy + 26], [cx - 14, cy - 2]]);
    const out = [['#1e1b4b', 'S', -40], ['#dc2626', 'H', -10], ['#16a34a', 'C', 22], ['#f59e0b', 'D', 54]];
    for (const [c, suit, y] of out) { ctx.strokeStyle = c; ctx.lineWidth = 8; line(ctx, [[cx + 12, cy + 2], [cx + 56, cy + y]]); ctx.lineWidth = 1; drawSuit(ctx, suit, cx + 66, cy + y, 9, c === '#1e1b4b' ? '#e0e7ff' : c); }
    ink(ctx, 5); poly(ctx, [[cx - 6, cy - 62], [cx + 44, cy + 46], [cx - 56, cy + 46]], 'rgba(224,231,255,0.85)');
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; line(ctx, [[cx - 8, cy - 42], [cx - 40, cy + 34]]);
  },
  gavel(ctx, cx, cy, d) {
    ink(ctx, 5); box(ctx, cx - 56, cy + 44, 112, 22, 8, '#78350f'); box(ctx, cx - 40, cy + 34, 80, 14, 6, d.ac);
    ctx.save(); ctx.translate(cx + 4, cy - 14); ctx.rotate(-0.6);
    box(ctx, -8, -4, 16, 92, 7, '#92400e'); box(ctx, -42, -34, 84, 40, 10, d.ac); box(ctx, -46, -26, 12, 24, 4, d.ac2); box(ctx, 34, -26, 12, 24, 4, d.ac2);
    ctx.restore();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3.5; for (const [x, y] of [[-66, 18], [-52, 2], [62, 20]]) line(ctx, [[cx + x, cy + y], [cx + x * 1.14, cy + y - 12]]);
  },
  janus(ctx, cx, cy, d) {
    const mask = (x, y, fill, smile) => {
      ink(ctx, 5); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x - 34, y - 38); ctx.quadraticCurveTo(x, y - 52, x + 34, y - 38); ctx.quadraticCurveTo(x + 38, y + 18, x, y + 50); ctx.quadraticCurveTo(x - 38, y + 18, x - 34, y - 38); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 15, y - 12, 9, 6, s * (smile ? -0.3 : 0.3), 0, Math.PI * 2); ctx.fill(); }
      ctx.lineWidth = 4.5; ctx.beginPath(); if (smile) ctx.arc(x, y + 8, 16, 0.12 * Math.PI, 0.88 * Math.PI); else ctx.arc(x, y + 34, 16, 1.12 * Math.PI, 1.88 * Math.PI); ctx.stroke();
    };
    mask(cx + 22, cy + 6, d.ac2, false); mask(cx - 22, cy - 10, d.ac, true);
  },
  clover(ctx, cx, cy, d) {
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + 4, cy + 10); ctx.quadraticCurveTo(cx + 26, cy + 44, cx + 14, cy + 72); ctx.stroke();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(cx + 4, cy + 10); ctx.quadraticCurveTo(cx + 26, cy + 44, cx + 14, cy + 72); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx, cy - 4); ctx.rotate(i * Math.PI / 2 + Math.PI / 4);
      ink(ctx, 4.5); ctx.fillStyle = d.ac; ctx.beginPath(); ctx.moveTo(0, -4); ctx.bezierCurveTo(-44, -22, -30, -70, 0, -44); ctx.bezierCurveTo(30, -70, 44, -22, 0, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5; line(ctx, [[0, -8], [0, -40]]);
      ctx.restore();
    }
    label(ctx, '✦', cx - 52, cy - 52, 18, d.ac2); label(ctx, '✦', cx + 54, cy + 30, 14, '#fff');
  },
  gougu(ctx, cx, cy, d) {
    const u = 15, ox = cx - 10, oy = cy + 22; // right angle at (ox, oy); legs 4u to the right, 3u up
    ink(ctx, 3.5);
    poly(ctx, [[ox, oy], [ox, oy - 3 * u], [ox - 3 * u, oy - 3 * u], [ox - 3 * u, oy]], '#38bdf8');
    poly(ctx, [[ox, oy], [ox + 4 * u, oy], [ox + 4 * u, oy + 4 * u], [ox, oy + 4 * u]], '#f472b6');
    poly(ctx, [[ox, oy - 3 * u], [ox + 4 * u, oy], [ox + 4 * u + 3 * u, oy - 4 * u], [ox + 3 * u, oy - 7 * u]], d.ac);
    ink(ctx, 5); poly(ctx, [[ox, oy], [ox, oy - 3 * u], [ox + 4 * u, oy]], '#fff');
    label(ctx, '3', ox - 1.5 * u, oy - 1.5 * u, 22, '#0c4a6e'); label(ctx, '4', ox + 2 * u, oy + 2 * u, 22, '#831843'); label(ctx, '5', ox + 3.5 * u, oy - 3.6 * u, 22, '#422006');
  },
  all_in(ctx, cx, cy, d) {
    const stack = (x, y, n, c) => { for (let i = 0; i < n; i++) { ink(ctx, 3); oval(ctx, x, y - i * 9, 22, 8, i % 2 ? '#fff' : c); } };
    stack(cx - 48, cy + 60, 6, '#dc2626'); stack(cx + 48, cy + 60, 8, '#1d4ed8'); stack(cx, cy + 66, 4, '#16a34a');
    ink(ctx, 5); disc(ctx, cx, cy - 16, 40, d.ac); ctx.setLineDash([9, 9]); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy - 16, 33, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ink(ctx, 3); disc(ctx, cx, cy - 16, 23, '#7f1d1d'); drawSuit(ctx, 'S', cx, cy - 16, 13, d.ac);
  },
  grimoire(ctx, cx, cy, d) {
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 82); g.addColorStop(0, 'rgba(192,132,252,0.7)'); g.addColorStop(1, 'rgba(192,132,252,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 82, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12);
    ink(ctx, 5); box(ctx, -42, -56, 92, 116, 8, '#f5f5f4'); box(ctx, -50, -62, 92, 118, 8, '#581c87');
    ink(ctx, 3); for (const [x, y] of [[-50, -62], [26, -62], [-50, 40], [26, 40]]) box(ctx, x, y, 16, 16, 3, d.ac2);
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-4, -4, 26, 0, Math.PI * 2); ctx.stroke();
    ink(ctx, 3); poly(ctx, [[-4, -24], [10, -4], [-4, 16], [-18, -4]], d.ac);
    ctx.restore();
    label(ctx, '✦', cx + 56, cy - 56, 18, d.ac2); label(ctx, '✦', cx - 58, cy + 44, 13, '#fff');
  },
  pocket_watch(ctx, cx, cy, d) {
    ink(ctx, 5); box(ctx, cx - 9, cy - 74, 18, 18, 4, d.ac); ctx.beginPath(); ctx.arc(cx, cy - 78, 11, Math.PI, 0); ctx.stroke();
    disc(ctx, cx, cy + 6, 58, d.ac); ink(ctx, 3.5); disc(ctx, cx, cy + 6, 46, '#fffbeb');
    ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(ctx, [[cx + Math.cos(a) * 38, cy + 6 + Math.sin(a) * 38], [cx + Math.cos(a) * (i % 3 ? 42 : 44), cy + 6 + Math.sin(a) * (i % 3 ? 42 : 44)]]); }
    ctx.lineWidth = 5; line(ctx, [[cx, cy + 6], [cx + 16, cy - 10]]); ctx.lineWidth = 3.5; line(ctx, [[cx, cy + 6], [cx - 6, cy - 28]]);
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; line(ctx, [[cx, cy + 6], [cx + 20, cy + 26]]);
    disc(ctx, cx, cy + 6, 4, d.ac2);
  },
  one_sword(ctx, cx, cy, d) {
    ink(ctx, 5); box(ctx, cx - 62, cy + 40, 124, 26, 6, '#57534e');
    ctx.save(); ctx.translate(cx, cy - 4); ctx.rotate(0.62);
    ink(ctx, 4.5); poly(ctx, [[0, -88], [11, -70], [11, 26], [-11, 26], [-11, -70]], d.ac);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; line(ctx, [[0, -78], [0, 22]]);
    ink(ctx, 4.5); box(ctx, -28, 24, 56, 12, 5, '#f5c23b'); box(ctx, -7, 36, 14, 34, 5, '#7c2d12'); disc(ctx, 0, 76, 9, '#f5c23b');
    ctx.restore();
    ctx.strokeStyle = d.ac2; ctx.lineWidth = 3; for (const [x, y, e] of [[-58, 20, -70], [-44, 8, -52], [-66, 34, -80]]) line(ctx, [[cx + x, cy + y], [cx + e, cy + y - 12]]);
  },
  spirit_stone(ctx, cx, cy, d) {
    ctx.strokeStyle = d.ac; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8); line(ctx, [[cx + Math.cos(a) * 54, cy - 6 + Math.sin(a) * 54], [cx + Math.cos(a) * 78, cy - 6 + Math.sin(a) * 78]]); }
    ink(ctx, 5); poly(ctx, [[cx - 70, cy + 72], [cx - 34, cy + 34], [cx + 30, cy + 30], [cx + 70, cy + 72]], '#44403c');
    oval(ctx, cx, cy - 6, 42, 52, '#a8a29e');
    ctx.strokeStyle = d.ac; ctx.lineWidth = 6; ctx.lineJoin = 'round'; line(ctx, [[cx - 6, cy - 54], [cx + 8, cy - 28], [cx - 10, cy - 8], [cx + 12, cy + 14], [cx - 2, cy + 42]]); line(ctx, [[cx - 10, cy - 8], [cx - 30, cy + 2]]); line(ctx, [[cx + 8, cy - 28], [cx + 30, cy - 20]]);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; line(ctx, [[cx - 6, cy - 54], [cx + 8, cy - 28], [cx - 10, cy - 8], [cx + 12, cy + 14], [cx - 2, cy + 42]]);
  },
});

BOSS_GLYPH.house = (c) => {
  // a blank face under a three-pronged jester cap
  for (const [x, y, qx, qy] of [[18, 34, 26, 4], [78, 34, 70, 4]]) { c.beginPath(); c.moveTo(34, 40); c.quadraticCurveTo(qx, qy, x, y); c.quadraticCurveTo(qx, 30, 62, 40); c.stroke(); }
  c.beginPath(); c.moveTo(36, 40); c.quadraticCurveTo(48, 0, 48, 6); c.quadraticCurveTo(50, 20, 60, 40); c.closePath(); c.fill(); c.stroke();
  oval(c, 48, 60, 22, 24, '#fff', true);
  disc(c, 18, 34, 4, '#fff'); disc(c, 78, 34, 4, '#fff'); disc(c, 48, 8, 4, '#fff');
};
