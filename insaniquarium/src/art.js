// Glossy, expressive PopCap-2004-inspired procedural canvas renderer for all creatures & items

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
  const { flip = 1, hiding = false, hasPearl = false, openAmt = 0, angry = false, glowing = false } = opts;
  ctx.save();
  ctx.scale(flip, 1);
  const bob = Math.sin(t * 4.5) * 2.5;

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
  }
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
  if (fd.kind === 'star_potion') {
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
  if (kind === 'guppy') drawFish(ctx, { type: 'guppy', x: 0, y: 0, stage: 1, scale: 0.62, flip: 1 }, 0);
  else if (kind === 'carnivore') drawFish(ctx, { type: 'carnivore', x: 0, y: 0, scale: 0.44, flip: 1 }, 0);
  else if (kind === 'starcatcher') drawFish(ctx, { type: 'starcatcher', x: 0, y: 0, scale: 0.56, flip: 1 }, 0);
  else if (kind === 'cruncher') drawFish(ctx, { type: 'cruncher', x: 0, y: 0, scale: 0.54, flip: 1 }, 0);
  else if (kind === 'beetlemuncher') drawFish(ctx, { type: 'beetlemuncher', x: 0, y: 0, scale: 0.42, flip: 1 }, 0);
  else if (kind === 'breeder') drawFish(ctx, { type: 'breeder', x: 0, y: 0, scale: 0.48, flip: 1 }, 0);
  else if (kind === 'ultravore') drawFish(ctx, { type: 'ultravore', x: 0, y: 0, scale: 0.28, flip: 1 }, 0);
  else if (kind === 'star_potion') { ctx.scale(1.25, 1.25); drawFood(ctx, { x: 0, y: 0, kind: 'star_potion' }, 0); }
  else if (kind === 'food_lv') { ctx.scale(1.6, 1.6); drawFood(ctx, { x: 0, y: 0, lv: Math.min(3, (meta.lv || 1) + 1) }, 0); }
  else if (kind === 'food_cap') {
    ctx.scale(0.95, 0.95);
    drawFood(ctx, { x: -8, y: -5, lv: 2 }, 0);
    drawFood(ctx, { x: 8, y: -5, lv: 2 }, 0);
    drawFood(ctx, { x: 0, y: 6, lv: 2 }, 0);
  } else if (kind === 'laser') {
    ctx.fillStyle = '#ffe047'; ctx.strokeStyle = '#3d0919'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-14, -6, 22, 11, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff4d6d'; ctx.fillRect(6, -3, 10, 5);
    ctx.fillStyle = '#8c3b52'; ctx.fillRect(-10, 4, 8, 9);
  } else if (kind === 'egg') {
    ctx.scale(0.78, 0.78);
    drawEgg(ctx, meta.pieces || 0, 0);
  }
  ctx.restore();
}
