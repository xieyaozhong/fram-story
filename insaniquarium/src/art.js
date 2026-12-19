// Pre-rendered 3D glossy sprite renderer (with smooth swim-wave wobble & local override support)
// and procedural Canvas 2D fallback while images load or in headless environments.
import { getSprite } from './sprites.js';

function drawImgFit(ctx, img, maxW, maxH) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const sc = Math.min(maxW / iw, maxH / ih);
  const dw = iw * sc;
  const dh = ih * sc;
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
}

// Slices a right-facing fish/creature sprite into vertical strips and applies
// a gentle travelling sine wave strongest at the tail (left) and zero at the nose (right).
function drawImgSwim(ctx, img, maxW, maxH, t, freq, phase, amp = 3.2, strips = 7) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const sc = Math.min(maxW / iw, maxH / ih);
  const dw = iw * sc;
  const dh = ih * sc;
  if (amp <= 0.1 || strips <= 1) {
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    return;
  }
  const sw = iw / strips;
  const sd = dw / strips;
  for (let i = 0; i < strips; i++) {
    // u = 1 at far-left tail tip, 0 at far-right nose
    const u = Math.max(0, 1 - (i + 0.5) / (strips * 0.72));
    const dy = Math.sin(t * freq + phase + i * 0.65) * amp * u * u;
    ctx.drawImage(img, i * sw, 0, sw + 0.6, ih, -dw / 2 + i * sd, -dh / 2 + dy, sd + 0.5, dh);
  }
}

const FISH_DRAW_BOX = {
  guppy_small:   [56, 46],
  guppy_large:   [68, 54],
  guppy_king:    [76, 60],
  guppy_star:    [70, 52],
  carnivore:     [96, 80],
  starcatcher:   [68, 48],
  cruncher:      [76, 52],
  beetlemuncher: [92, 72],
  breeder:       [88, 70],
  ultravore:     [148, 114],
};

function glossyEllipse(ctx, x, y, rx, ry, cTop, cMid, cBot, stroke = '#1a1a2e', lw = 2.2) {
  const g = ctx.createRadialGradient(x - rx * 0.25, y - ry * 0.35, Math.max(1, rx * 0.12), x, y, Math.max(rx, ry) * 1.15);
  g.addColorStop(0, cTop);
  g.addColorStop(0.55, cMid);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  // Signature PopCap glossy specular shine arc
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.18, y - ry * 0.44, rx * 0.52, ry * 0.22, -0.18, 0, Math.PI * 2);
  ctx.fill();
}

function drawEye(ctx, x, y, r, lookX = 0.35, lookY = 0, angry = false, dead = false, sad = false) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#181828';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (dead) {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    const d = r * 0.48;
    ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke();
  } else {
    const px = x + lookX * r * 0.34;
    const py = y + lookY * r * 0.34;
    ctx.fillStyle = '#141422';
    ctx.beginPath(); ctx.arc(px, py, r * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px - r * 0.18, py - r * 0.2, r * 0.22, 0, Math.PI * 2); ctx.fill();
    if (angry) {
      ctx.strokeStyle = '#181828'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.85); ctx.lineTo(x + r * 0.9, y - r * 0.25); ctx.stroke();
    } else if (sad) {
      ctx.strokeStyle = '#284a22'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x - r * 0.7, y - r * 0.25); ctx.lineTo(x + r * 0.8, y - r * 0.85); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCrown(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#ffd93b';
  ctx.strokeStyle = '#6e3d00';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, 4);
  ctx.lineTo(-13, -7);
  ctx.lineTo(-5, -1);
  ctx.lineTo(0, -10);
  ctx.lineTo(5, -1);
  ctx.lineTo(13, -7);
  ctx.lineTo(11, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff3864'; ctx.beginPath(); ctx.arc(0, -1, 2.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38d9ff'; ctx.beginPath(); ctx.arc(-6, 0, 1.7, 0, Math.PI * 2); ctx.arc(6, 0, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStarShape(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

export function drawFish(ctx, f, t) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const flip = f.flip ?? 1;
  ctx.scale(flip, f.dead ? -1 : 1);
  if (f.dead) ctx.globalAlpha = Math.max(0.25, f.deadAlpha ?? 1);
  const wag = f.dead ? 0 : Math.sin(t * (f.hungry ? 16 : 9) + (f.phase || 0));
  const hungry = !f.dead && f.hungry;
  const chomp = (f.chomp || 0) > 0;
  const sc = f.scale || 1;
  ctx.scale(sc, sc);

  // Use 3D pre-rendered sprite when loaded
  let spKey = f.type;
  let extraScale = 1;
  if (f.type === 'guppy') {
    if (f.isStar) spKey = 'guppy_star';
    else if (f.stage >= 3) { spKey = 'guppy_king'; extraScale = 0.94; }
    else if (f.stage >= 1) { spKey = 'guppy_large'; extraScale = f.stage === 1 ? 0.96 : 1.0; }
    else spKey = 'guppy_small';
  }
  const spImg = getSprite(spKey, hungry ? 'hungry' : 'normal');
  if (spImg) {
    const [bw, bh] = FISH_DRAW_BOX[spKey] || [72, 56];
    const pitch = f.dead ? 0 : Math.max(-0.22, Math.min(0.22, ((f.vy || 0) / 140)));
    ctx.rotate(pitch);
    const chompX = chomp ? 1.14 : 1;
    const chompY = chomp ? 0.88 : 1;
    ctx.scale(extraScale * chompX, extraScale * chompY);
    const isIcon = f._icon;
    const amp = (f.dead || isIcon || f.type === 'starcatcher') ? 0 : (f.hungry ? 4.4 : 2.8);
    drawImgSwim(ctx, spImg, bw, bh, t, f.hungry ? 16 : 9, f.phase || 0, amp, 7);
    if (f.type === 'guppy' && f.isStar && !f.dead && !isIcon) {
      ctx.globalAlpha = 0.55 + Math.sin(t * 7 + (f.phase || 0)) * 0.35;
      ctx.fillStyle = '#fff59d';
      drawStarShape(ctx, 14, -14, 4, 4.5, 1.4);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (f.type === 'guppy') {
    const isKing = f.stage >= 3;
    const isStar = !!f.isStar;
    const cTop = hungry ? '#b6d97e' : isKing ? '#c7f5ff' : isStar ? '#ffd1f2' : '#fff08a';
    const cMid = hungry ? '#78a352' : isKing ? '#4cc2f5' : isStar ? '#ff6ec7' : '#ff9d1c';
    const cBot = hungry ? '#44632c' : isKing ? '#1b6ca8' : isStar ? '#b8257d' : '#d9480f';
    const finCol = hungry ? '#688f46' : isKing ? '#ff66b2' : isStar ? '#ffe047' : '#ffcf33';
    const rx = 20, ry = 14;

    // Flowing tail fin
    ctx.fillStyle = finCol; ctx.strokeStyle = '#3b1e08'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-rx + 3, 0);
    ctx.quadraticCurveTo(-rx - 14, -14 + wag * 6, -rx - 18, -8 + wag * 8);
    ctx.quadraticCurveTo(-rx - 10, wag * 3, -rx - 18, 9 + wag * 8);
    ctx.quadraticCurveTo(-rx - 12, 14 + wag * 6, -rx + 3, 0);
    ctx.fill(); ctx.stroke();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(-6, -ry + 2);
    ctx.quadraticCurveTo(0, -ry - 12 + wag * 2, 10, -ry + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Body
    glossyEllipse(ctx, 0, 0, rx, ry, cTop, cMid, cBot, '#3b1d0a', 2);

    // Cute tropical stripes (classic Insaniquarium orange-yellow guppy!)
    ctx.fillStyle = hungry ? 'rgba(60,85,35,0.45)' : isKing ? 'rgba(255,245,150,0.65)' : isStar ? 'rgba(255,255,255,0.55)' : 'rgba(255,240,120,0.68)';
    ctx.beginPath(); ctx.ellipse(-4, 0, 3.2, ry * 0.78, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-11, 0, 2.5, ry * 0.6, 0.15, 0, Math.PI * 2); ctx.fill();

    // Pectoral side fin
    ctx.fillStyle = finCol;
    ctx.beginPath(); ctx.ellipse(2, 6, 6, 3.2, 0.4 + wag * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Eye & mouth
    drawEye(ctx, 10, -3, 5.2, 0.35, hungry ? -0.2 : 0, false, f.dead, hungry);
    ctx.fillStyle = chomp ? '#8c1428' : '#3b1d0a';
    ctx.beginPath();
    if (chomp) ctx.arc(rx - 2, 4, 4.5, 0, Math.PI * 2);
    else ctx.ellipse(rx - 3, 5, 2.6, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isKing && !f.dead) drawCrown(ctx, 4, -ry - 7, 0.85);
    if (isStar && !f.dead) {
      ctx.fillStyle = '#fff59d';
      drawStarShape(ctx, -2, -2, 5, 5, 2.2);
      ctx.fill();
    }
  } else if (f.type === 'carnivore') {
    const rx = 30, ry = 21;
    const cTop = hungry ? '#a8cc7a' : '#80f5e8';
    const cMid = hungry ? '#628a40' : '#1fa39c';
    const cBot = hungry ? '#385222' : '#0f4c5c';
    // Spiny purple tail & dorsal
    ctx.fillStyle = hungry ? '#5b7838' : '#9b3ec4'; ctx.strokeStyle = '#181028'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-rx + 4, 0); ctx.lineTo(-rx - 20, -16 + wag * 7); ctx.lineTo(-rx - 10, wag * 3); ctx.lineTo(-rx - 20, 16 + wag * 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -ry + 4); ctx.lineTo(-6, -ry - 12); ctx.lineTo(2, -ry + 1); ctx.lineTo(10, -ry - 10); ctx.lineTo(16, -ry + 5); ctx.closePath();
    ctx.fill(); ctx.stroke();

    glossyEllipse(ctx, 0, 0, rx, ry, cTop, cMid, cBot, '#14202b', 2.4);
    // Spots
    ctx.fillStyle = 'rgba(155, 62, 196, 0.5)';
    ctx.beginPath(); ctx.arc(-10, -5, 4, 0, Math.PI * 2); ctx.arc(-4, 6, 3.2, 0, Math.PI * 2); ctx.arc(-16, 4, 2.6, 0, Math.PI * 2); ctx.fill();
    // Fanged mouth!
    ctx.fillStyle = '#700e20'; ctx.strokeStyle = '#181028'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(rx - 7, 7, chomp ? 11 : 8, chomp ? 9 : 4.5, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) {
      const tx = rx - 12 + i * 4.5;
      ctx.beginPath(); ctx.moveTo(tx, 3); ctx.lineTo(tx + 2, 8); ctx.lineTo(tx + 4, 3); ctx.fill();
    }
    drawEye(ctx, 13, -5, 6.2, 0.4, 0, true, f.dead, hungry);
  } else if (f.type === 'starcatcher') {
    const r = 22;
    const cTop = hungry ? '#b8d984' : '#ffd6f0';
    const cMid = hungry ? '#7ca350' : '#ff69b4';
    const cBot = hungry ? '#4a662d' : '#b81d6f';
    // Wiggling tentacles underneath
    ctx.strokeStyle = '#5c1038'; ctx.fillStyle = cMid; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 7, 16 + Math.sin(t * 7 + i) * 3, 4.5, 9, i * 0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    glossyEllipse(ctx, 0, 2, r, r * 0.85, cTop, cMid, cBot, '#5c1038', 2.2);
    // Cute open star-catching mouth facing up!
    ctx.fillStyle = '#7a0f38';
    ctx.beginPath(); ctx.ellipse(0, -10, chomp ? 10 : 6, chomp ? 7 : 3, 0, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, -8, 2, 5, 0, -0.4, false, f.dead, hungry);
    drawEye(ctx, 8, 2, 5, 0, -0.4, false, f.dead, hungry);
  } else if (f.type === 'cruncher') {
    const rx = 25, ry = 20;
    glossyEllipse(ctx, 0, 0, rx, ry, '#a8e6ff', '#2c82b8', '#143d59', '#0c2233', 2.4);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.ellipse(-10, -2, 5, 10, 0.2, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 10, -6, 5.5, 0.35, -0.2, true, f.dead, hungry);
    ctx.fillStyle = '#661024'; ctx.beginPath(); ctx.ellipse(rx - 5, 6, 8, chomp ? 8 : 4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (f.type === 'beetlemuncher') {
    const rx = 31, ry = 20;
    ctx.fillStyle = '#ff9f1c'; ctx.strokeStyle = '#3b1e08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-rx + 4, 0); ctx.lineTo(-rx - 20, -18 + wag * 7); ctx.lineTo(-rx - 14, 0); ctx.lineTo(-rx - 20, 18 + wag * 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, rx, ry, '#fff099', '#e88b1e', '#8f3f00', '#3b1a00', 2.4);
    ctx.fillStyle = '#2ec4b6'; ctx.beginPath(); ctx.ellipse(-6, 0, 6, 15, 0.1, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 14, -4, 6, 0.3, 0, false, f.dead, hungry);
    // Cute antennae
    ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(16, -ry + 4); ctx.quadraticCurveTo(26, -ry - 10, 32, -ry - 4); ctx.stroke();
  } else if (f.type === 'breeder') {
    const rx = 28, ry = 22;
    const cTop = hungry ? '#b6d97e' : '#f2c7ff';
    const cMid = hungry ? '#78a352' : '#b24ce0';
    const cBot = hungry ? '#44632c' : '#5f1d8c';
    ctx.fillStyle = '#ff94d2'; ctx.strokeStyle = '#330e4d'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-rx + 4, 0); ctx.quadraticCurveTo(-rx - 20, -20 + wag * 6, -rx - 24, -4 + wag * 8);
    ctx.quadraticCurveTo(-rx - 20, 18 + wag * 6, -rx + 4, 0); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, rx, ry, cTop, cMid, cBot, '#330e4d', 2.2);
    // Rosy cheek & heart mark
    ctx.fillStyle = 'rgba(255, 160, 210, 0.7)'; ctx.beginPath(); ctx.arc(10, 6, 4.5, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 13, -4, 6, 0.35, 0, false, f.dead, hungry);
  } else if (f.type === 'ultravore') {
    const rx = 48, ry = 32;
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#1b1636'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-rx + 6, 0); ctx.lineTo(-rx - 30, -28 + wag * 10); ctx.lineTo(-rx - 14, 0); ctx.lineTo(-rx - 30, 28 + wag * 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -ry + 6); ctx.lineTo(-8, -ry - 20); ctx.lineTo(6, -ry + 2); ctx.lineTo(20, -ry - 18); ctx.lineTo(30, -ry + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, rx, ry, '#a6d8ff', '#1e4fa3', '#0b1e4d', '#081026', 3);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.ellipse(-10, 0, 7, 25, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, 0, 5, 22, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8c0f24'; ctx.beginPath(); ctx.ellipse(rx - 10, 10, 15, chomp ? 13 : 6, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawEye(ctx, 22, -7, 8, 0.4, 0, true, f.dead, hungry);
    drawCrown(ctx, 8, -ry - 10, 1.1);
  }

  ctx.restore();
}

export function drawPet(ctx, id, t, opts = {}) {
  const {
    flip = 1, hiding = false, hasPearl = false, openAmt = 0,
    angry = false, glowing = false, singing = false,
    shelteredCount = 0, charged = false, ready = false,
    morphed = null, isPresto = false,
  } = opts;
  const effId = id === 'presto' && morphed ? morphed : id;
  ctx.save();
  ctx.scale(flip, 1);
  const bob = Math.sin(t * 4.5) * 2.5;

  // Use 3D pre-rendered sprite when loaded
  const petKey = effId === 'stinky' ? (hiding ? 'stinky_hide' : 'stinky')
    : effId === 'niko' ? (hasPearl || openAmt > 0.35 ? 'niko_open' : 'niko_closed')
    : effId;
  const petImg = getSprite(petKey);
  if (petImg) {
    const PET_BOX = {
      stinky: [66, 52], stinky_hide: [48, 48],
      niko_open: [68, 60], niko_closed: [66, 50],
      clyde: [56, 68], itchy: [84, 58],
      prego: [72, 54], zorf: [56, 62],
      vert: [72, 52], gumbo: [70, 58],
      rufus: [74, 60], meryl: [84, 66], wadsworth: [94, 64], seymour: [72, 54],
      shrapnel: [76, 62], blip: [84, 56], rhubarb: [74, 56], nimbus: [84, 54],
      amp: [86, 54], gash: [92, 62], angie: [78, 70], presto: [56, 54],
      brinkley: [74, 62], nostradamus: [72, 58], stanley: [74, 62], walter: [64, 68],
    };
    const [bw, bh] = PET_BOX[petKey] || [64, 56];
    if (effId === 'stinky' || effId === 'rufus' || effId === 'rhubarb') {
      ctx.translate(0, hiding ? 6 : 2);
      const crawl = hiding ? 1 : 1 + Math.sin(t * 7) * 0.03;
      ctx.scale(crawl, 1 / crawl);
      drawImgFit(ctx, petImg, bw, bh);
    } else if (effId === 'niko') {
      ctx.translate(0, 4);
      if (hasPearl) {
        ctx.save();
        ctx.shadowColor = '#fff6ff'; ctx.shadowBlur = 18;
        ctx.fillStyle = `rgba(255, 250, 220, ${(0.22 + Math.sin(t * 6) * 0.12).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(2, 0, 18, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      drawImgFit(ctx, petImg, bw, bh);
    } else if (effId === 'clyde') {
      const pulse = Math.sin(t * 5) * 0.09;
      ctx.translate(0, bob * 0.6);
      ctx.scale(1 + pulse, 1 - pulse);
      drawImgFit(ctx, petImg, bw, bh);
    } else if (effId === 'zorf' || effId === 'walter' || effId === 'brinkley') {
      ctx.translate(0, bob);
      ctx.rotate(Math.sin(t * 4) * 0.07);
      if (effId === 'walter' && ready) {
        ctx.save();
        ctx.shadowColor = '#ff595e'; ctx.shadowBlur = 18;
        ctx.strokeStyle = `rgba(255, 232, 120, ${(0.55 + Math.sin(t * 10) * 0.35).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      drawImgFit(ctx, petImg, bw, bh);
    } else if (effId === 'gumbo') {
      ctx.translate(0, bob * 0.45);
      drawImgSwim(ctx, petImg, bw, bh, t, 9, 0, 2.5, 6);
      if (glowing) {
        ctx.save();
        const g = ctx.createRadialGradient(22, -16, 2, 22, -16, 22 + Math.sin(t * 10) * 4);
        g.addColorStop(0, 'rgba(255, 255, 230, 0.92)');
        g.addColorStop(0.45, 'rgba(92, 235, 255, 0.55)');
        g.addColorStop(1, 'rgba(92, 235, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(22, -16, 26, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      if ((effId === 'itchy' || effId === 'gash') && angry) ctx.scale(1.06, 1.06);
      if (effId === 'wadsworth' && shelteredCount > 0) ctx.scale(1.12, 1.08);
      drawImgSwim(ctx, petImg, bw, bh, t, angry ? 18 : 8.5, 0, 2.8, 6);
    }
    drawPetAuraOverlay(ctx, effId, t, { flip, singing, shelteredCount, charged, ready, isPresto });
    ctx.restore();
    return;
  }

  if (id === 'stinky') {
    // Classic brown-shelled snail!
    if (!hiding) {
      glossyEllipse(ctx, 4, 14, 24, 9, '#fff0b3', '#e0b35a', '#9c6e22', '#3d2608', 2);
      // Eyestalks
      ctx.strokeStyle = '#9c6e22'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(18, 8); ctx.lineTo(22, -6); ctx.moveTo(12, 8); ctx.lineTo(14, -4); ctx.stroke();
      drawEye(ctx, 22, -7, 5, 0.3, 0);
      drawEye(ctx, 14, -5, 4.5, 0.3, 0);
    }
    glossyEllipse(ctx, -4, 0 + (hiding ? 6 : 0), 19, 18, '#f0a868', '#a85a24', '#52260a', '#2b1204', 2.4);
    ctx.strokeStyle = '#3d1a06'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-4, (hiding ? 6 : 0), 10, 0, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, (hiding ? 6 : 0), 5, 0, Math.PI * 1.4); ctx.stroke();
  } else if (id === 'niko') {
    // Iridescent pink giant clam holding a $250 pearl!
    glossyEllipse(ctx, 0, 12, 26, 13, '#ffe3f2', '#e87eb8', '#8f2c64', '#3d0e28', 2.4);
    if (hasPearl || openAmt > 0.2) {
      ctx.fillStyle = '#5c1438';
      ctx.beginPath(); ctx.ellipse(0, 6, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (hasPearl) {
      ctx.save();
      ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 14;
      glossyEllipse(ctx, 0, 2, 10, 10, '#ffffff', '#fff0fa', '#c9d6ff', '#5e6b9c', 1.8);
      ctx.restore();
    }
    // Hinged top shell
    ctx.save();
    ctx.translate(0, 4);
    ctx.scale(1, 1 - openAmt * 0.45);
    ctx.translate(0, -openAmt * 18);
    glossyEllipse(ctx, 0, -2, 26, 15, '#fff0f8', '#f598cb', '#a33873', '#3d0e28', 2.4);
    drawEye(ctx, -8, -4, 4.2, 0, 0);
    drawEye(ctx, 8, -4, 4.2, 0, 0);
    ctx.restore();
  } else if (id === 'itchy') {
    // Sleek cobalt swordfish fighter!
    const wag = Math.sin(t * (angry ? 22 : 10));
    ctx.fillStyle = '#5ce1ff'; ctx.strokeStyle = '#0d2240'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-36, -15 + wag * 6); ctx.lineTo(-28, 0); ctx.lineTo(-36, 15 + wag * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -11); ctx.lineTo(2, -24); ctx.lineTo(14, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sharp sword bill!
    ctx.fillStyle = angry ? '#ffe066' : '#e0f4ff';
    ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(44, 0); ctx.lineTo(20, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, 24, 13, '#9ce2ff', angry ? '#ff5978' : '#2672d9', '#0f2f6b', '#091a3d', 2.2);
    drawEye(ctx, 11, -2, 4.8, 0.4, 0, angry);
  } else if (id === 'prego') {
    // Plump mama fish!
    const wag = Math.sin(t * 7);
    ctx.fillStyle = '#ffb84d'; ctx.strokeStyle = '#4f1e08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-38, -16 + wag * 5); ctx.lineTo(-38, 16 + wag * 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, 27, 23, '#ffe4b8', '#ff8552', '#c43e1c', '#4f1a0a', 2.4);
    ctx.fillStyle = '#ffccd5'; ctx.beginPath(); ctx.ellipse(4, 10, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 13, -5, 5.8, 0.35, 0);
  } else if (id === 'zorf') {
    // Cute green feeding seahorse!
    ctx.translate(0, bob);
    ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#143d18'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-20, 0); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 4, 13, 18, '#b8ff9e', '#3ec24c', '#186b24', '#0e3b14', 2.2);
    glossyEllipse(ctx, 4, -14, 12, 11, '#cfffb8', '#4cd95b', '#1d7a2b', '#0e3b14', 2.2);
    // Snout
    ctx.fillStyle = '#4cd95b'; ctx.beginPath(); ctx.ellipse(18, -12, 8, 3.5, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Curled tail
    ctx.strokeStyle = '#186b24'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-4, 22, 8, 0, Math.PI * 1.3); ctx.stroke();
    drawEye(ctx, 8, -16, 4.5, 0.35, 0);
  } else if (id === 'clyde') {
    // Floating translucent jellyfish!
    const pulse = Math.sin(t * 5) * 0.1;
    ctx.scale(1 + pulse, 1 - pulse);
    ctx.strokeStyle = '#ff99d6'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 6, 4);
      ctx.quadraticCurveTo(i * 8 + Math.sin(t * 6 + i) * 5, 16, i * 6, 26);
      ctx.stroke();
    }
    glossyEllipse(ctx, 0, -4, 22, 16, 'rgba(255,220,255,0.95)', 'rgba(186,104,245,0.85)', 'rgba(98,38,168,0.88)', '#381066', 2.2);
    drawEye(ctx, -7, -4, 4.8, 0.1, 0.2);
    drawEye(ctx, 7, -4, 4.8, 0.1, 0.2);
  } else if (id === 'vert') {
    // Spooky-cute ivory skeleton fish!
    const wag = Math.sin(t * 8);
    ctx.strokeStyle = '#222838'; ctx.fillStyle = '#f5f7fa'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-34, -12 + wag * 6); ctx.lineTo(-34, 12 + wag * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Spine & ribs
    ctx.strokeStyle = '#f5f7fa'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(10, 0); ctx.stroke();
    for (let x = -14; x <= 0; x += 6) {
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, -11); ctx.lineTo(x, 11); ctx.stroke();
    }
    glossyEllipse(ctx, 12, 0, 14, 13, '#ffffff', '#e6ebf2', '#aeb8c7', '#222838', 2.2);
    drawEye(ctx, 16, -2, 5, 0.3, 0);
  } else if (id === 'gumbo') {
    // Glowing blue anglerfish protector!
    const wag = Math.sin(t * 9);
    ctx.fillStyle = '#4cc9f0'; ctx.strokeStyle = '#0d2240'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-32, -12 + wag * 5); ctx.lineTo(-32, 12 + wag * 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 2, 23, 18, '#a6f0ff', '#2b82d9', '#123873', '#091b3b', 2.2);
    // Glowing lure antenna!
    ctx.strokeStyle = '#e0fbff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.quadraticCurveTo(22, -32, 28, -18); ctx.stroke();
    ctx.save();
    if (glowing) { ctx.shadowColor = '#5ce1ff'; ctx.shadowBlur = 22; }
    ctx.fillStyle = glowing ? '#ffffff' : '#ffe066';
    ctx.beginPath(); ctx.arc(28, -16, glowing ? 8 : 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawEye(ctx, 11, -1, 5.2, 0.35, 0);
  } else if (effId === 'rufus') {
    // Crimson fiddler crab with giant fighting pincer
    ctx.strokeStyle = '#5c1208'; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 10, 10); ctx.lineTo(i * 15 - 4, 20 + Math.sin(t * 10 + i) * 2); ctx.stroke();
    }
    glossyEllipse(ctx, -2, 6, 20, 13, '#ff9c7a', '#e03a26', '#7d150c', '#3d0904', 2.2);
    // Giant raised right claw
    ctx.save(); ctx.translate(18, -2); ctx.rotate(Math.sin(t * (angry ? 18 : 6)) * 0.18);
    glossyEllipse(ctx, 4, -4, 15, 11, '#ffc285', '#ff5938', '#9c1e0c', '#3d0904', 2.2);
    ctx.restore();
    drawEye(ctx, -4, -10, 4.5, 0.3, 0, angry);
    drawEye(ctx, 7, -10, 4.5, 0.3, 0, angry);
  } else if (effId === 'meryl') {
    // Cheerful singing mermaid
    const wag = Math.sin(t * 7);
    ctx.fillStyle = '#38d9c0'; ctx.strokeStyle = '#0d4a44'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-34, -8 + wag * 6); ctx.lineTo(-32, 18 + wag * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, -10, 6, 18, 10, '#a6fff0', '#2ec4b6', '#0f6e68', '#093836', 2);
    glossyEllipse(ctx, 8, -2, 13, 14, '#ffe5d4', '#ffbfa0', '#d98b6c', '#5c2b1a', 2);
    // Flowing coral-red hair
    glossyEllipse(ctx, 3, -12, 15, 10, '#ff8f70', '#e63946', '#8c1520', '#42080d', 2);
    drawEye(ctx, 13, -3, 4.4, 0.3, 0);
  } else if (effId === 'wadsworth') {
    // Plump cobalt baby whale
    const wag = Math.sin(t * 5);
    ctx.fillStyle = '#3b82f6'; ctx.strokeStyle = '#0f2247'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-42, -14 + wag * 5); ctx.lineTo(-38, 14 + wag * 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 2, 0, 32, 22, '#93c5fd', '#2563eb', '#1e3a8a', '#0c1c45', 2.4);
    ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.ellipse(8, 12, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 17, -3, 5.2, 0.35, 0);
  } else if (effId === 'seymour') {
    // Gentle domed sea turtle
    ctx.fillStyle = '#52b788'; ctx.strokeStyle = '#1b4332'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(12, 14, 10, 5, 0.4 + Math.sin(t * 4) * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-12, 13, 9, 4.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 22, 4, 11, 8, '#b7e4c7', '#52b788', '#2d6a4f', '#1b4332', 2);
    glossyEllipse(ctx, -2, 0, 23, 16, '#f4d35e', '#b07d3c', '#5c3a14', '#2b1a07', 2.4);
    drawEye(ctx, 25, 2, 4, 0.3, 0);
  } else if (effId === 'shrapnel') {
    // Mechanical wind-up bomb fish
    const wag = Math.sin(t * 10);
    ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-34, -12 + wag * 4); ctx.lineTo(-34, 12 + wag * 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(-4, -24, 8, 9); ctx.strokeRect(-4, -24, 8, 9);
    glossyEllipse(ctx, 0, 0, 24, 16, '#e5e7eb', '#6b7280', '#1f2937', '#111827', 2.4);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(13, -3, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(14, -4, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (effId === 'blip') {
    // Sleek sonar dolphin
    const wag = Math.sin(t * 9);
    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0c4a6e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, 2); ctx.lineTo(-38, -11 + wag * 6); ctx.lineTo(-36, 13 + wag * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(2, -26); ctx.lineTo(10, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, 26, 13, '#e0f2fe', '#38bdf8', '#0284c7', '#082f49', 2.2);
    glossyEllipse(ctx, 26, 3, 10, 4.5, '#e0f2fe', '#38bdf8', '#0284c7', '#082f49', 2);
    drawEye(ctx, 14, -3, 4.4, 0.35, 0);
  } else if (effId === 'rhubarb') {
    // Hermit crab in spiral conch shell
    glossyEllipse(ctx, -6, 0, 20, 16, '#fde68a', '#d97706', '#78350f', '#3b1a04', 2.2);
    glossyEllipse(ctx, 14, 7, 13, 9, '#fdba74', '#ea580c', '#9a3412', '#431407', 2);
    drawEye(ctx, 18, -4, 4.5, 0.3, 0);
    drawEye(ctx, 24, -2, 4.2, 0.3, 0);
  } else if (effId === 'nimbus') {
    // Gliding violet manta ray
    const flap = Math.sin(t * 6) * 6;
    ctx.fillStyle = '#8b5cf6'; ctx.strokeStyle = '#2e1065'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-28, 2); ctx.lineTo(-42, 4 + flap * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(0, -24 + flap, -24, -4); ctx.lineTo(-24, 8); ctx.quadraticCurveTo(0, 24 - flap, 24, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 4, 0, 20, 12, '#e9d5ff', '#9333ea', '#581c87', '#2e1065', 2);
    drawEye(ctx, 12, -5, 4.2, 0.3, 0);
    drawEye(ctx, 12, 5, 4.2, 0.3, 0);
  } else if (effId === 'amp') {
    // Electric eel
    const wag = Math.sin(t * 12);
    ctx.strokeStyle = charged ? '#fef08a' : '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(-14, -14 + wag * 3); ctx.lineTo(-2, -6); ctx.lineTo(10, -16 + wag * 3); ctx.lineTo(20, -6); ctx.stroke();
    glossyEllipse(ctx, 0, 2, 32, 11, '#bae6fd', '#0284c7', '#1e3a8a', '#0c1c45', 2.2);
    drawEye(ctx, 18, -1, 4.8, 0.35, 0, charged);
  } else if (effId === 'gash') {
    // Fierce great white shark
    const wag = Math.sin(t * (angry ? 20 : 8));
    ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-44, -18 + wag * 6); ctx.lineTo(-34, 0); ctx.lineTo(-44, 18 + wag * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(4, -32); ctx.lineTo(16, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, 32, 17, '#cbd5e1', '#475569', '#1e293b', '#0f172a', 2.4);
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(4, 9, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 17, -4, 5, 0.4, 0, true);
  } else if (effId === 'angie') {
    // Angel fish with wings & halo
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(4, -24, 12, 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(-6, -10 + Math.sin(t * 9) * 3, 14, 8, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 2, 2, 22, 16, '#fffbeb', '#fde68a', '#60a5fa', '#1e3a8a', 2.2);
    drawEye(ctx, 12, -1, 5, 0.3, 0);
  } else if (effId === 'presto') {
    // Magical wizard tadpole
    ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-28, 12 + Math.sin(t * 10) * 6, -34, 2); ctx.stroke();
    glossyEllipse(ctx, 2, 4, 18, 15, '#c7d2fe', '#6366f1', '#312e81', '#1e1b4b', 2.2);
    // Wizard hat
    ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(4, -30); ctx.lineTo(18, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawEye(ctx, 10, 2, 4.8, 0.35, 0);
  } else if (effId === 'brinkley') {
    // Diving baby elephant
    ctx.translate(0, bob);
    glossyEllipse(ctx, -4, 2, 24, 20, '#e2e8f0', '#94a3b8', '#475569', '#1e293b', 2.4);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(16, 4); ctx.quadraticCurveTo(30, 8, 28, -8); ctx.stroke();
    // Yellow goggles
    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(10, -4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (effId === 'nostradamus') {
    // Big-nose fortune fish
    glossyEllipse(ctx, -2, 2, 23, 18, '#fef3c7', '#d97706', '#92400e', '#451a03', 2.2);
    // Giant bulbous nose
    glossyEllipse(ctx, 20, 4, 13, 11, '#fde68a', '#f59e0b', '#b45309', '#451a03', 2.2);
    drawEye(ctx, 9, -6, 4.8, 0.3, 0);
  } else if (effId === 'stanley') {
    // Emerald & gold leafy sea dragon
    ctx.translate(0, bob);
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-28, -4); ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 2, 16, 20, '#a7f3d0', '#10b981', '#065f46', '#022c22', 2.2);
    glossyEllipse(ctx, 18, -8, 10, 4, '#6ee7b7', '#10b981', '#065f46', '#022c22', 2);
    drawEye(ctx, 8, -9, 4.6, 0.35, 0, angry);
  } else if (effId === 'walter') {
    // Boxing penguin
    ctx.translate(0, bob);
    glossyEllipse(ctx, 0, 2, 19, 24, '#475569', '#1e293b', '#0f172a', '#020617', 2.4);
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(4, 6, 12, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Red boxing glove
    glossyEllipse(ctx, 20, 4, 10, 8, '#fca5a5', '#ef4444', '#991b1b', '#450a0a', 2);
    ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(26, -7); ctx.lineTo(14, -4); ctx.closePath(); ctx.fill();
    drawEye(ctx, 9, -11, 4.5, 0.35, 0);
  }
  drawPetAuraOverlay(ctx, effId, t, { flip, singing, shelteredCount, charged, ready, isPresto });
  ctx.restore();
}

function drawPetAuraOverlay(ctx, effId, t, { flip = 1, singing, shelteredCount, charged, ready, isPresto }) {
  if (effId === 'meryl' && singing) {
    ctx.save();
    if (flip < 0) ctx.scale(-1, 1);
    const glow = ctx.createRadialGradient(0, -4, 6, 0, -4, 46);
    glow.addColorStop(0, 'rgba(255, 240, 175, 0.28)');
    glow.addColorStop(0.6, 'rgba(130, 238, 255, 0.16)');
    glow.addColorStop(1, 'rgba(130, 238, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -4, 46, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = '#fff0a6'; ctx.shadowBlur = 8;
    ctx.font = 'bold 19px sans-serif';
    ctx.fillStyle = '#ffe878';
    ctx.fillText('♪', 24, -22 - (t * 22) % 16);
    ctx.fillStyle = '#ff99d6';
    ctx.fillText('♫', -26, -16 - ((t * 22 + 8) % 16));
    ctx.fillStyle = '#a8f9ff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('✦', 4, -34 - ((t * 18 + 4) % 12));
    ctx.restore();
  }
  if (effId === 'wadsworth' && shelteredCount > 0) {
    ctx.save();
    if (flip < 0) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(12, 42, 74, 0.85)';
    ctx.strokeStyle = '#7ce8ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -34, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe878'; ctx.font = '900 12px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(shelteredCount), 0, -34);
    ctx.restore();
  }
  if (effId === 'amp' && charged) {
    ctx.save();
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.6;
    ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14;
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + i * 2.1;
      const r = 30 + Math.sin(t * 14 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12));
      ctx.lineTo(Math.cos(a + 0.2) * r, Math.sin(a + 0.2) * r);
      ctx.lineTo(Math.cos(a - 0.15) * (r + 8), Math.sin(a - 0.15) * (r + 8));
      ctx.stroke();
    }
    ctx.restore();
  }
  if (effId === 'walter' && ready) {
    ctx.save();
    if (flip < 0) ctx.scale(-1, 1);
    ctx.fillStyle = '#ffe878'; ctx.font = '900 12px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('點擊出拳!', 0, -38 - Math.sin(t * 8) * 3);
    ctx.restore();
  }
  if (isPresto) {
    ctx.save();
    ctx.fillStyle = '#d8b4fe';
    drawStarShape(ctx, -20, -24 + Math.sin(t * 6) * 3, 4, 6, 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawBomb(ctx, b, t) {
  ctx.save();
  ctx.translate(b.x, b.y);
  const pulse = 1 + Math.sin(t * 16) * 0.08;
  ctx.scale(pulse, pulse);
  ctx.shadowColor = '#ff595e'; ctx.shadowBlur = 14;
  const bImg = getSprite('bomb');
  if (bImg) {
    drawImgFit(ctx, bImg, 36, 40);
    ctx.restore();
    return;
  }
  glossyEllipse(ctx, 0, 2, 14, 14, '#6b7280', '#1f2937', '#090d14', '#ef4444', 2.4);
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(2, -12); ctx.quadraticCurveTo(10, -22, 16, -16); ctx.stroke();
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath(); ctx.arc(16, -16, 4 + Math.sin(t * 30) * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe878'; ctx.font = '900 11px "Fredoka", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('$', 0, 6);
  ctx.restore();
}

export function drawPetOrb(ctx, o, t) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.shadowColor = '#5ce1ff'; ctx.shadowBlur = 16;
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 12);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#5ce1ff'); g.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 12 + Math.sin(t * 22) * 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawAlien(ctx, a, t) {
  ctx.save();
  ctx.translate(a.x, a.y);
  const flip = a.flip ?? 1;
  const bloat = a.feedToKill ? 1 + (1 - a.hp / a.maxHp) * 0.62 : 1;
  const hitScale = (a.hitFlash || 0) > 0 ? 1.09 : 1;
  ctx.scale(flip * bloat * hitScale, bloat * hitScale);
  const wag = Math.sin(t * 10 + (a.phase || 0));
  const flash = (a.hitFlash || 0) > 0;

  const alImg = getSprite(a.type);
  if (alImg) {
    const ALIEN_BOX = {
      sylvester: [108, 86], balrog: [118, 112], gus: [114, 92],
      destructor: [120, 114], cyrax: [168, 126],
    };
    const [bw, bh] = ALIEN_BOX[a.type] || [112, 96];
    const swimAmp = a.type === 'destructor' || a.type === 'balrog' ? 1.8 : 3.2;
    drawImgSwim(ctx, alImg, bw, bh, t, 10, a.phase || 0, swimAmp, 6);
    if (flash) {
      const flImg = getSprite(a.type, 'flash');
      if (flImg) {
        ctx.globalAlpha = 0.78;
        drawImgSwim(ctx, flImg, bw, bh, t, 10, a.phase || 0, swimAmp, 6);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    // Draw HP / Fullness bar above alien
    const barW = a.type === 'cyrax' ? 110 : 72;
    const barH = 9;
    const bx = a.x - barW / 2;
    const by = a.y - a.radius * bloat - 20;
    ctx.fillStyle = 'rgba(10, 16, 26, 0.82)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    const ratio = Math.max(0, Math.min(1, a.feedToKill ? (1 - a.hp / a.maxHp) : (a.hp / a.maxHp)));
    ctx.fillStyle = a.feedToKill ? '#7dff6b' : (ratio > 0.4 ? '#ff595e' : '#ffca3a');
    ctx.fillRect(bx, by, barW * ratio, barH);
    if (a.feedToKill) {
      ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#d9ff85';
      ctx.fillText('餵食撐爆牠！', a.x, by - 4);
      ctx.textAlign = 'left';
    }
    return;
  }

  if (a.type === 'sylvester') {
    // Classic goofy lumpy purple-green alien!
    ctx.strokeStyle = '#240b36'; ctx.fillStyle = flash ? '#fff' : '#6be04c'; ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(-28, i * 12 + wag * 4, 14, 6, i * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    glossyEllipse(ctx, 0, 0, 32, 26, flash ? '#fff' : '#d8a6ff', flash ? '#fff' : '#853ec9', flash ? '#fff' : '#3e126b', '#1b0630', 2.8);
    drawEye(ctx, 10, -8, 10, 0.4, 0, true);
    drawEye(ctx, -4, -14, 6.5, 0.4, 0, true);
    ctx.fillStyle = '#5c081c'; ctx.beginPath(); ctx.ellipse(14, 10, 14, 9 + Math.abs(wag) * 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let x = 5; x <= 21; x += 5) { ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x + 2, 10); ctx.lineTo(x + 4, 4); ctx.fill(); }
  } else if (a.type === 'balrog') {
    // Burly horned orange-brown bruiser!
    ctx.fillStyle = '#ffe8b8'; ctx.strokeStyle = '#2b0f04'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-10, -24); ctx.lineTo(-24, -46); ctx.lineTo(2, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -24); ctx.lineTo(26, -44); ctx.lineTo(20, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossyEllipse(ctx, 0, 0, 40, 32, flash ? '#fff' : '#ffc285', flash ? '#fff' : '#cf521f', flash ? '#fff' : '#631a05', '#2b0a02', 3);
    drawEye(ctx, 14, -8, 8.5, 0.4, 0, true);
    drawEye(ctx, -4, -8, 7.5, 0.4, 0, true);
    ctx.fillStyle = '#4a0614'; ctx.beginPath(); ctx.ellipse(14, 14, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (a.type === 'gus') {
    // Classic fat goofy smiling green-orange laser-immune alien (feed to pop!)
    glossyEllipse(ctx, 0, 0, 38, 34, flash ? '#fff' : '#e8ff99', flash ? '#fff' : '#85c738', flash ? '#fff' : '#3b6b12', '#1d3606', 3);
    ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.ellipse(-12, -8, 8, 12, 0.3, 0, Math.PI * 2); ctx.fill();
    drawEye(ctx, 14, -10, 8, 0.3, 0);
    drawEye(ctx, -2, -10, 7, 0.3, 0);
    // Huge hungry mouth waiting for fish food!
    ctx.fillStyle = '#8c1030'; ctx.strokeStyle = '#1d3606'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(14, 12, 16, 12 + Math.abs(wag) * 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (a.type === 'destructor') {
    // Armored cyber-squid!
    ctx.strokeStyle = '#1c2430'; ctx.fillStyle = '#ff4d6d'; ctx.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(i * 11, 28 + Math.sin(t * 9 + i) * 5, 5, 16, i * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    glossyEllipse(ctx, 0, 0, 42, 34, flash ? '#fff' : '#d6e4f0', flash ? '#fff' : '#5c6f82', flash ? '#fff' : '#242f3b', '#0d131a', 3);
    ctx.fillStyle = '#ff385c'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  } else if (a.type === 'cyrax') {
    // Colossal crimson-violet final boss!
    ctx.strokeStyle = '#240410'; ctx.fillStyle = '#7b2cbf'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + t * 0.8;
      ctx.beginPath(); ctx.ellipse(Math.cos(ang) * 48, Math.sin(ang) * 38, 16, 8, ang, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    glossyEllipse(ctx, 0, 0, 54, 42, flash ? '#fff' : '#ff99b4', flash ? '#fff' : '#c9184a', flash ? '#fff' : '#590d22', '#26030d', 3.5);
    drawEye(ctx, 0, -8, 15, 0.3, 0, true);
    drawEye(ctx, -24, 4, 9, 0.3, 0, true);
    drawEye(ctx, 24, 4, 9, 0.3, 0, true);
  }
  ctx.restore();

  // HP / Fullness bar above alien
  const bw = a.type === 'cyrax' ? 110 : 72;
  const bh = 9;
  const bx = a.x - bw / 2;
  const by = a.y - a.radius * bloat - 20;
  ctx.fillStyle = 'rgba(10, 16, 26, 0.82)';
  ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  const ratio = Math.max(0, Math.min(1, a.feedToKill ? (1 - a.hp / a.maxHp) : (a.hp / a.maxHp)));
  ctx.fillStyle = a.feedToKill ? '#7dff6b' : (ratio > 0.4 ? '#ff595e' : '#ffca3a');
  ctx.fillRect(bx, by, bw * ratio, bh);
  if (a.feedToKill) {
    ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d9ff85';
    ctx.fillText('餵食撐爆牠！', a.x, by - 4);
    ctx.textAlign = 'left';
  }
}

export function drawCoin(ctx, c, t) {
  ctx.save();
  ctx.translate(c.x, c.y);
  if (c.fadeAlpha !== undefined) ctx.globalAlpha = c.fadeAlpha;
  const spin = Math.max(0.28, Math.abs(Math.cos(t * 4.8 + (c.phase || 0))));

  const coinKey = c.type === 'silver' ? 'coin_silver'
    : c.type === 'gold' ? 'coin_gold'
    : c.type === 'big_pearl' ? (getSprite('big_pearl') ? 'big_pearl' : 'pearl')
    : c.type;
  const coinImg = getSprite(coinKey);
  if (coinImg) {
    if (c.type === 'silver' || c.type === 'gold') {
      ctx.scale(spin, 1);
      drawImgFit(ctx, coinImg, 28, 28);
    } else if (c.type === 'diamond') {
      ctx.shadowColor = '#70f3ff'; ctx.shadowBlur = 10;
      ctx.scale(0.95 + Math.sin(t * 6 + (c.phase || 0)) * 0.05, 1);
      drawImgFit(ctx, coinImg, 32, 28);
    } else if (c.type === 'star') {
      ctx.rotate(Math.sin(t * 4 + (c.phase || 0)) * 0.22);
      ctx.shadowColor = '#ffe047'; ctx.shadowBlur = 10;
      drawImgFit(ctx, coinImg, 30, 30);
    } else if (c.type === 'beetle') {
      ctx.rotate(Math.sin(t * 6 + (c.phase || 0)) * 0.1);
      drawImgFit(ctx, coinImg, 30, 34);
    } else if (c.type === 'pearl' || c.type === 'big_pearl') {
      const sz = c.type === 'big_pearl' ? 36 : 26;
      ctx.shadowColor = c.type === 'big_pearl' ? '#ffe0fa' : '#ffffff'; ctx.shadowBlur = 12;
      drawImgFit(ctx, coinImg, sz, sz);
    } else if (c.type === 'chest') {
      ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 16;
      drawImgFit(ctx, coinImg, 44, 42);
    }
    ctx.restore();
    return;
  }

  if (c.type === 'silver' || c.type === 'gold') {
    const isGold = c.type === 'gold';
    ctx.scale(spin, 1);
    glossyEllipse(ctx, 0, 0, 13, 13, isGold ? '#fff8b8' : '#ffffff', isGold ? '#ffd22e' : '#cfdce6', isGold ? '#b86e00' : '#6c7c8c', isGold ? '#593300' : '#2e3842', 2);
    ctx.fillStyle = isGold ? '#9c5400' : '#4a5866';
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('$', 0, 4);
    ctx.textAlign = 'left';
  } else if (c.type === 'diamond') {
    ctx.save();
    ctx.shadowColor = '#70f3ff'; ctx.shadowBlur = 10;
    const g = ctx.createLinearGradient(-12, -12, 12, 12);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#66e8ff'); g.addColorStop(1, '#1a75c4');
    ctx.fillStyle = g; ctx.strokeStyle = '#0d3b66'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14); ctx.lineTo(-14, -2); ctx.lineTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(14, -2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -2); ctx.moveTo(-8, -12); ctx.lineTo(0, 14); ctx.lineTo(8, -12); ctx.stroke();
    ctx.restore();
  } else if (c.type === 'star') {
    ctx.save();
    ctx.rotate(Math.sin(t * 4 + c.phase) * 0.25);
    ctx.shadowColor = '#ffe047'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffe047'; ctx.strokeStyle = '#8c4f00'; ctx.lineWidth = 2;
    drawStarShape(ctx, 0, 0, 5, 14, 6.5); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (c.type === 'beetle') {
    glossyEllipse(ctx, 0, 0, 11, 13, '#d9ff85', '#2ec4b6', '#14524c', '#0a2926', 2);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -11, 4, 0, Math.PI * 2); ctx.fill();
  } else if (c.type === 'pearl' || c.type === 'big_pearl') {
    const r = c.type === 'big_pearl' ? 16 : 12;
    ctx.save(); ctx.shadowColor = '#fff0fa'; ctx.shadowBlur = 12;
    glossyEllipse(ctx, 0, 0, r, r, '#ffffff', '#ffe8f7', '#b8c8f5', '#52608c', 2);
    ctx.restore();
  } else if (c.type === 'chest') {
    ctx.save(); ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#a85a1c'; ctx.strokeStyle = '#3d1c04'; ctx.lineWidth = 2.4;
    ctx.fillRect(-16, -8, 32, 22); ctx.strokeRect(-16, -8, 32, 22);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(-14, -14, 28, 8); ctx.strokeRect(-14, -14, 28, 8);
    ctx.fillRect(-4, -2, 8, 9); ctx.strokeRect(-4, -2, 8, 9);
    ctx.restore();
  }
  ctx.restore();
}

export function drawFood(ctx, fd, t) {
  ctx.save();
  ctx.translate(fd.x, fd.y);
  if (fd.kind === 'snot') {
    ctx.save();
    ctx.shadowColor = '#a3e635'; ctx.shadowBlur = 8;
    glossyEllipse(ctx, 0, 0, 8, 7, '#ecfccb', '#84cc16', '#3f6212', '#1a2e05', 1.6);
    ctx.restore();
    ctx.restore();
    return;
  }
  if (fd.kind === 'star_potion') {
    const potImg = getSprite('star_potion');
    if (potImg) {
      ctx.save();
      ctx.rotate(Math.sin(t * 5) * 0.18);
      ctx.shadowColor = '#ff70d9'; ctx.shadowBlur = 12;
      drawImgFit(ctx, potImg, 28, 34);
      ctx.restore();
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.rotate(Math.sin(t * 5) * 0.2);
    ctx.shadowColor = '#ff70d9'; ctx.shadowBlur = 12;
    glossyEllipse(ctx, 0, 3, 10, 11, '#fff0ff', '#ff5cc8', '#9c1470', '#3d062b', 2);
    ctx.fillStyle = '#d99a52'; ctx.fillRect(-4, -12, 8, 6);
    ctx.fillStyle = '#ffe047'; drawStarShape(ctx, 0, 3, 5, 5, 2.2); ctx.fill();
    ctx.restore();
  } else if (fd.lv === 1) {
    glossyEllipse(ctx, 0, 0, 6.5, 5, '#e8b87d', '#9c5f28', '#4f2b0d', '#2b1504', 1.4);
  } else if (fd.lv === 2) {
    ctx.shadowColor = '#70ff88'; ctx.shadowBlur = 6;
    glossyEllipse(ctx, 0, 0, 7.5, 5.5, '#dcffe2', '#3ee05a', '#167a29', '#0b3d14', 1.4);
    ctx.shadowBlur = 0;
  } else {
    ctx.shadowColor = '#ffe047'; ctx.shadowBlur = 8;
    glossyEllipse(ctx, 0, 0, 8.5, 6, '#fff8b8', '#ff4d6d', '#9c1430', '#420512', 1.5);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

export function drawEgg(ctx, pieces, t = 0) {
  ctx.save();
  const shake = pieces >= 2 ? Math.sin(t * 16) * 0.08 : 0;
  ctx.rotate(shake);
  const eggKey = `egg_${Math.max(0, Math.min(2, pieces || 0))}`;
  const eggImg = getSprite(eggKey);
  if (eggImg) {
    if (pieces >= 2) { ctx.shadowColor = '#ffe878'; ctx.shadowBlur = 10; }
    drawImgFit(ctx, eggImg, 36, 44);
    ctx.restore();
    return;
  }
  glossyEllipse(ctx, 0, 2, 16, 20, '#fffdf5', '#ffe8a3', '#d99b38', '#4f2c08', 2.2);
  ctx.fillStyle = '#ff6b8b';
  ctx.beginPath(); ctx.arc(-6, -4, 3.8, 0, Math.PI * 2); ctx.arc(7, 4, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5ce1ff';
  ctx.beginPath(); ctx.arc(5, -9, 3, 0, Math.PI * 2); ctx.arc(-5, 9, 3.2, 0, Math.PI * 2); ctx.fill();
  if (pieces >= 1) {
    ctx.strokeStyle = '#3b1e08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-2, -4); ctx.lineTo(3, 1); ctx.stroke();
  }
  if (pieces >= 2) {
    ctx.strokeStyle = '#fff9a6'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(3, 1); ctx.lineTo(8, -5); ctx.lineTo(13, 0); ctx.stroke();
  }
  ctx.restore();
}

export function drawShopIcon(canvas, kind, meta = {}) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  if (kind === 'guppy') drawFish(ctx, { type: 'guppy', x: 0, y: 0, stage: 1, scale: 0.72, flip: 1, _icon: true }, 0);
  else if (kind === 'carnivore') drawFish(ctx, { type: 'carnivore', x: 0, y: 0, scale: 0.52, flip: 1, _icon: true }, 0);
  else if (kind === 'starcatcher') drawFish(ctx, { type: 'starcatcher', x: 0, y: 0, scale: 0.74, flip: 1, _icon: true }, 0);
  else if (kind === 'cruncher') drawFish(ctx, { type: 'cruncher', x: 0, y: 0, scale: 0.68, flip: 1, _icon: true }, 0);
  else if (kind === 'beetlemuncher') drawFish(ctx, { type: 'beetlemuncher', x: 0, y: 0, scale: 0.54, flip: 1, _icon: true }, 0);
  else if (kind === 'breeder') drawFish(ctx, { type: 'breeder', x: 0, y: 0, scale: 0.56, flip: 1, _icon: true }, 0);
  else if (kind === 'ultravore') drawFish(ctx, { type: 'ultravore', x: 0, y: 0, scale: 0.35, flip: 1, _icon: true }, 0);
  else if (kind === 'star_potion') { ctx.scale(1.25, 1.25); drawFood(ctx, { x: 0, y: 0, kind: 'star_potion' }, 0); }
  else if (kind === 'food_lv') { ctx.scale(1.75, 1.75); drawFood(ctx, { x: 0, y: 0, lv: Math.min(3, (meta.lv || 1) + 1) }, 0); }
  else if (kind === 'food_cap') {
    ctx.scale(1.05, 1.05);
    drawFood(ctx, { x: -8, y: -5, lv: 2 }, 0);
    drawFood(ctx, { x: 8, y: -5, lv: 2 }, 0);
    drawFood(ctx, { x: 0, y: 6, lv: 2 }, 0);
  } else if (kind === 'laser') {
    const lImg = getSprite('laser_icon');
    if (lImg) {
      drawImgFit(ctx, lImg, 48, 38);
    } else {
      ctx.fillStyle = '#ffe047'; ctx.strokeStyle = '#3d0919'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-14, -6, 22, 11, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff4d6d'; ctx.fillRect(6, -3, 10, 5);
      ctx.fillStyle = '#8c3b52'; ctx.fillRect(-10, 4, 8, 9);
    }
  } else if (kind === 'egg') {
    ctx.scale(0.95, 0.95);
    drawEgg(ctx, meta.pieces || 0, 0);
  }
  ctx.restore();
}

export function drawMissile(ctx, m, t) {
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(Math.atan2(m.vy || 0, m.vx || 1));
  const mImg = getSprite('missile');
  if (mImg) {
    const pulse = 1 + Math.sin(t * 28) * 0.06;
    ctx.scale(pulse, 1);
    drawImgFit(ctx, mImg, 36, 18);
  } else {
    ctx.fillStyle = '#ff385c'; ctx.strokeStyle = '#33040e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe047'; ctx.beginPath(); ctx.arc(-11, 0, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
