// High-detail 1990s Seibu Arcade Offscreen-Canvas Metallic Sprite Bank for Raiden

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function drawFighter(bank = 0) {
  // bank: -2 (hard left) .. 0 (center) .. +2 (hard right)
  const { c, ctx } = makeCanvas(38, 42);
  const cx = 19;
  const tilt = bank * 0.14; // narrows wing span slightly when banking
  const shift = bank * 1.4;
  const spanScale = 1 - Math.abs(bank) * 0.11;

  // Drop shadow subtle fuselage contour
  ctx.save();
  ctx.translate(cx, 21);

  // Swept delta main wings (classic Fighting Thunder crimson & pearl-white!)
  const lw = Math.round(17 * spanScale);
  const rw = Math.round(17 * spanScale);
  // Wing dark outline
  ctx.fillStyle = '#181e2c';
  ctx.beginPath();
  ctx.moveTo(shift * 0.3, -16);
  ctx.lineTo(shift + rw + 1, 7);
  ctx.lineTo(shift + rw, 12);
  ctx.lineTo(shift + 5, 9);
  ctx.lineTo(shift + 8, 17);
  ctx.lineTo(shift + 2, 17);
  ctx.lineTo(shift, 13);
  ctx.lineTo(shift - 2, 17);
  ctx.lineTo(shift - 8, 17);
  ctx.lineTo(shift - 5, 9);
  ctx.lineTo(shift - lw, 12);
  ctx.lineTo(shift - lw - 1, 7);
  ctx.closePath();
  ctx.fill();

  // Pearl-white inner delta wing armor
  ctx.fillStyle = '#e8eef8';
  ctx.beginPath();
  ctx.moveTo(shift * 0.3, -14);
  ctx.lineTo(shift + rw - 1, 6);
  ctx.lineTo(shift + rw - 2, 10);
  ctx.lineTo(shift + 4, 8);
  ctx.lineTo(shift - 4, 8);
  ctx.lineTo(shift - lw + 2, 10);
  ctx.lineTo(shift - lw + 1, 6);
  ctx.closePath();
  ctx.fill();

  // Metallic wing shading (darker on banked-away side!)
  ctx.fillStyle = '#a4b2cc';
  ctx.beginPath();
  ctx.moveTo(shift * 0.3, -4);
  ctx.lineTo(shift + rw - 2, 7);
  ctx.lineTo(shift + rw - 2, 10);
  ctx.lineTo(shift + 3, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shift * 0.3, -4);
  ctx.lineTo(shift - lw + 2, 7);
  ctx.lineTo(shift - lw + 2, 10);
  ctx.lineTo(shift - 3, 8);
  ctx.closePath();
  ctx.fill();

  // Iconic Raiden crimson wing stripes & wingtip gun pods!
  ctx.fillStyle = '#e52521';
  ctx.fillRect(Math.round(shift - lw + 3), 2, Math.max(2, Math.round(4 * spanScale)), 7);
  ctx.fillRect(Math.round(shift + rw - 3 - Math.round(4 * spanScale)), 2, Math.max(2, Math.round(4 * spanScale)), 7);
  ctx.fillStyle = '#ff6b4a';
  ctx.fillRect(Math.round(shift - lw + 4), 2, 1, 5);
  ctx.fillRect(Math.round(shift + rw - 5), 2, 1, 5);

  // Twin vertical tail stabilizers
  ctx.fillStyle = '#d8221c';
  ctx.fillRect(Math.round(shift - 7), 8, 4, 8);
  ctx.fillRect(Math.round(shift + 3), 8, 4, 8);
  ctx.fillStyle = '#5c6680';
  ctx.fillRect(Math.round(shift - 5), 14, 3, 3);
  ctx.fillRect(Math.round(shift + 2), 14, 3, 3);

  // Central supersonic fuselage spine (white + crimson nose accent)
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.moveTo(shift * 0.2, -18);
  ctx.lineTo(shift * 0.4 + 4, -6);
  ctx.lineTo(shift * 0.5 + 5, 11);
  ctx.lineTo(shift * 0.5 - 5, 11);
  ctx.lineTo(shift * 0.4 - 4, -6);
  ctx.closePath();
  ctx.fill();

  // Crimson nose cone & intake trim
  ctx.fillStyle = '#e52521';
  ctx.beginPath();
  ctx.moveTo(shift * 0.2, -18);
  ctx.lineTo(shift * 0.3 + 2.5, -10);
  ctx.lineTo(shift * 0.3 - 2.5, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(Math.round(shift * 0.4 - 4), 2, 8, 3);

  // Glowing cyan-glass cockpit canopy with highlight
  ctx.fillStyle = '#183868';
  ctx.fillRect(Math.round(shift * 0.3 - 2.5), -9, 5, 8);
  ctx.fillStyle = '#4ad4ff';
  ctx.fillRect(Math.round(shift * 0.3 - 1.5), -8, 3, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(shift * 0.3 - 1), -7, 1, 3);

  // Twin nose cannons
  ctx.fillStyle = '#cfd8ea';
  ctx.fillRect(Math.round(shift * 0.5 - 7), -5, 2, 6);
  ctx.fillRect(Math.round(shift * 0.5 + 5), -5, 2, 6);

  ctx.restore();
  void tilt;
  return c;
}

function drawScout(variant = 'red') {
  const { c, ctx } = makeCanvas(24, 24);
  const main = variant === 'gold' ? '#f5b82e' : variant === 'blue' ? '#3a86e8' : '#d9382c';
  const hi = variant === 'gold' ? '#fff099' : variant === 'blue' ? '#8ce0ff' : '#ff8c70';
  const dk = variant === 'gold' ? '#8c5a08' : variant === 'blue' ? '#163870' : '#6e100c';

  ctx.fillStyle = '#101420';
  ctx.beginPath();
  ctx.moveTo(12, 22);
  ctx.lineTo(23, 8); ctx.lineTo(20, 4); ctx.lineTo(15, 7);
  ctx.lineTo(14, 1); ctx.lineTo(10, 1); ctx.lineTo(9, 7);
  ctx.lineTo(4, 4); ctx.lineTo(1, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = main;
  ctx.beginPath();
  ctx.moveTo(12, 20);
  ctx.lineTo(21, 8); ctx.lineTo(19, 6); ctx.lineTo(14, 8);
  ctx.lineTo(13, 3); ctx.lineTo(11, 3); ctx.lineTo(10, 8);
  ctx.lineTo(5, 6); ctx.lineTo(3, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = hi;
  ctx.fillRect(11, 5, 2, 12);
  ctx.fillStyle = dk;
  ctx.fillRect(6, 9, 3, 3);
  ctx.fillRect(15, 9, 3, 3);
  // Cockpit
  ctx.fillStyle = '#70f0ff';
  ctx.fillRect(10, 11, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(11, 12, 1, 2);
  return c;
}

function drawSupplyCarrier() {
  // Iconic glowing crimson-and-gold Raiden supply plane that drops weapon crystals!
  const { c, ctx } = makeCanvas(40, 34);
  ctx.fillStyle = '#180c10';
  ctx.fillRect(2, 10, 36, 10);
  ctx.fillRect(14, 2, 12, 30);
  ctx.fillRect(9, 25, 22, 6);
  // Wings
  ctx.fillStyle = '#e02820';
  ctx.fillRect(3, 11, 34, 8);
  ctx.fillStyle = '#ff8456';
  ctx.fillRect(4, 11, 32, 3);
  // Gold hazard stripes
  ctx.fillStyle = '#ffd638';
  ctx.fillRect(6, 12, 4, 6);
  ctx.fillRect(30, 12, 4, 6);
  // Fuselage
  ctx.fillStyle = '#f2f4fa';
  ctx.fillRect(15, 3, 10, 28);
  ctx.fillStyle = '#e02820';
  ctx.fillRect(16, 4, 8, 8);
  ctx.fillRect(10, 26, 20, 4);
  // Twin prop nacelles
  ctx.fillStyle = '#48526e';
  ctx.fillRect(10, 8, 4, 13);
  ctx.fillRect(26, 8, 4, 13);
  // Canopy
  ctx.fillStyle = '#62e8ff';
  ctx.fillRect(17, 17, 6, 5);
  return c;
}

function drawGunship() {
  const { c, ctx } = makeCanvas(42, 36);
  // Armored olive/steel twin-engine heavy fighter
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.moveTo(21, 34); ctx.lineTo(39, 14); ctx.lineTo(36, 6);
  ctx.lineTo(26, 9); ctx.lineTo(25, 2); ctx.lineTo(17, 2);
  ctx.lineTo(16, 9); ctx.lineTo(6, 6); ctx.lineTo(3, 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#586e5c';
  ctx.beginPath();
  ctx.moveTo(21, 32); ctx.lineTo(37, 14); ctx.lineTo(34, 8);
  ctx.lineTo(25, 10); ctx.lineTo(24, 4); ctx.lineTo(18, 4);
  ctx.lineTo(17, 10); ctx.lineTo(8, 8); ctx.lineTo(5, 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8aa88e';
  ctx.fillRect(19, 6, 4, 22);
  ctx.fillRect(9, 11, 24, 4);
  // Red twin wing cores & cockpit
  ctx.fillStyle = '#ff4238';
  ctx.fillRect(11, 14, 4, 5);
  ctx.fillRect(27, 14, 4, 5);
  ctx.fillStyle = '#ffd859';
  ctx.fillRect(18, 17, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(19, 18, 2, 3);
  return c;
}

function drawBomber() {
  // Large airborne mid-boss fortress bomber!
  const { c, ctx } = makeCanvas(72, 56);
  ctx.fillStyle = '#121620';
  ctx.fillRect(4, 16, 64, 18);
  ctx.fillRect(26, 4, 20, 48);
  ctx.fillRect(16, 40, 40, 10);
  // Steel armor wings
  ctx.fillStyle = '#5e6b82';
  ctx.fillRect(6, 18, 60, 14);
  ctx.fillStyle = '#9aa8c2';
  ctx.fillRect(7, 18, 58, 5);
  ctx.fillStyle = '#384152';
  ctx.fillRect(7, 28, 58, 4);
  // Fuselage hull
  ctx.fillStyle = '#73829c';
  ctx.fillRect(28, 6, 16, 44);
  ctx.fillStyle = '#b4c2dc';
  ctx.fillRect(30, 8, 12, 36);
  // Tail wing
  ctx.fillStyle = '#5e6b82';
  ctx.fillRect(18, 42, 36, 7);
  // Quad engine pods
  for (const ex of [12, 22, 46, 56]) {
    ctx.fillStyle = '#2a3140';
    ctx.fillRect(ex, 13, 5, 22);
    ctx.fillStyle = '#ff6b2b';
    ctx.fillRect(ex + 1, 11, 3, 3);
  }
  // Glowing red armored core & dome
  ctx.fillStyle = '#e52521';
  ctx.fillRect(31, 20, 10, 10);
  ctx.fillStyle = '#ffd859';
  ctx.fillRect(33, 22, 6, 6);
  ctx.fillStyle = '#5ce1ff';
  ctx.fillRect(32, 36, 8, 7);
  return c;
}

function drawTankBase() {
  const { c, ctx } = makeCanvas(26, 28);
  // Dark armored treads
  ctx.fillStyle = '#1c2026';
  ctx.fillRect(1, 2, 6, 24);
  ctx.fillRect(19, 2, 6, 24);
  ctx.fillStyle = '#48505e';
  for (let y = 3; y < 25; y += 4) {
    ctx.fillRect(2, y, 4, 2);
    ctx.fillRect(20, y, 4, 2);
  }
  // Olive-drab hull
  ctx.fillStyle = '#3b4f32';
  ctx.fillRect(6, 4, 14, 20);
  ctx.fillStyle = '#628054';
  ctx.fillRect(8, 6, 10, 14);
  ctx.fillStyle = '#86a874';
  ctx.fillRect(8, 6, 10, 3);
  return c;
}

function drawBunkerBase() {
  const { c, ctx } = makeCanvas(26, 26);
  ctx.fillStyle = '#202630';
  ctx.beginPath();
  ctx.arc(13, 13, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#68748a';
  ctx.beginPath();
  ctx.arc(13, 13, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa8c0';
  ctx.beginPath();
  ctx.arc(12, 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3342';
  ctx.fillRect(10, 10, 6, 6);
  return c;
}

function drawFrigate() {
  const { c, ctx } = makeCanvas(34, 66);
  // Naval destroyer warship
  ctx.fillStyle = '#182230';
  ctx.beginPath();
  ctx.moveTo(17, 2); ctx.lineTo(31, 18); ctx.lineTo(30, 62);
  ctx.lineTo(4, 62); ctx.lineTo(3, 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#5e6d82';
  ctx.beginPath();
  ctx.moveTo(17, 4); ctx.lineTo(29, 19); ctx.lineTo(28, 60);
  ctx.lineTo(6, 60); ctx.lineTo(5, 19);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8fa0b8';
  ctx.fillRect(10, 16, 14, 40);
  // Bridge superstructure & crimson gun mounts
  ctx.fillStyle = '#384354';
  ctx.fillRect(11, 28, 12, 16);
  ctx.fillStyle = '#cfd8ea';
  ctx.fillRect(13, 30, 8, 10);
  ctx.fillStyle = '#e5382c';
  ctx.fillRect(13, 14, 8, 7);
  ctx.fillRect(13, 49, 8, 7);
  return c;
}

function drawCrater() {
  const { c, ctx } = makeCanvas(24, 24);
  ctx.fillStyle = 'rgba(18, 14, 12, 0.72)';
  ctx.beginPath(); ctx.arc(12, 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(46, 36, 28, 0.8)';
  ctx.beginPath(); ctx.arc(12, 12, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.85)';
  ctx.beginPath(); ctx.arc(12, 12, 4, 0, Math.PI * 2); ctx.fill();
  return c;
}

function drawBossSprite(stageIdx) {
  const sizes = [[124, 80], [140, 88], [136, 92], [150, 96]];
  const [w, h] = sizes[stageIdx] || sizes[0];
  const { c, ctx } = makeCanvas(w, h);
  const cx = w / 2;

  if (stageIdx === 0) {
    // Stage 1: Iconic Raiden Twin-Walker Heavy Spider Tank!
    // Articulated armored mech legs
    ctx.fillStyle = '#2c3628';
    ctx.fillRect(6, 14, 20, 52); ctx.fillRect(w - 26, 14, 20, 52);
    ctx.fillStyle = '#5c7052';
    ctx.fillRect(9, 18, 14, 44); ctx.fillRect(w - 23, 18, 14, 44);
    ctx.fillStyle = '#8aa37c';
    ctx.fillRect(11, 20, 6, 38); ctx.fillRect(w - 17, 20, 6, 38);
    // Main armored fuselage
    ctx.fillStyle = '#182018';
    ctx.fillRect(22, 10, w - 44, 58);
    ctx.fillStyle = '#4e6346';
    ctx.fillRect(25, 13, w - 50, 52);
    ctx.fillStyle = '#7c9670';
    ctx.fillRect(28, 15, w - 56, 16);
    // Twin forward heavy cannon barrels
    ctx.fillStyle = '#38404a';
    ctx.fillRect(32, 58, 10, 20); ctx.fillRect(w - 42, 58, 10, 20);
    ctx.fillStyle = '#8e9db0';
    ctx.fillRect(34, 60, 4, 16); ctx.fillRect(w - 40, 60, 4, 16);
    // Glowing crimson central reactor
    ctx.fillStyle = '#7a0a0e';
    ctx.fillRect(cx - 14, 26, 28, 22);
    ctx.fillStyle = '#ff3824';
    ctx.fillRect(cx - 11, 29, 22, 16);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(cx - 6, 33, 12, 8);
  } else if (stageIdx === 1) {
    // Stage 2: Twin-Hull Cobalt Aerial Dreadnought!
    ctx.fillStyle = '#141e30';
    ctx.fillRect(8, 10, 34, 72); ctx.fillRect(w - 42, 10, 34, 72);
    ctx.fillRect(34, 22, w - 68, 44);
    ctx.fillStyle = '#3a5682';
    ctx.fillRect(11, 13, 28, 66); ctx.fillRect(w - 39, 13, 28, 66);
    ctx.fillRect(36, 25, w - 72, 38);
    ctx.fillStyle = '#7298cc';
    ctx.fillRect(14, 16, 12, 58); ctx.fillRect(w - 26, 16, 12, 58);
    ctx.fillRect(40, 28, w - 80, 12);
    // 4 wing plasma pods
    for (const px of [18, 30, w - 38, w - 26]) {
      ctx.fillStyle = '#ff4a2e';
      ctx.fillRect(px, 64, 8, 12);
    }
    // Central cyan-gold reactor bridge
    ctx.fillStyle = '#102448';
    ctx.fillRect(cx - 16, 32, 32, 24);
    ctx.fillStyle = '#2ce6ff';
    ctx.fillRect(cx - 12, 36, 24, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 6, 40, 12, 8);
  } else if (stageIdx === 2) {
    // Stage 3: Hexa-Core Crimson Sunset Fortress!
    ctx.fillStyle = '#221014';
    ctx.beginPath();
    ctx.moveTo(cx, 4); ctx.lineTo(w - 8, 28); ctx.lineTo(w - 8, h - 24);
    ctx.lineTo(cx, h - 4); ctx.lineTo(8, h - 24); ctx.lineTo(8, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a2c2e';
    ctx.beginPath();
    ctx.moveTo(cx, 8); ctx.lineTo(w - 13, 30); ctx.lineTo(w - 13, h - 26);
    ctx.lineTo(cx, h - 8); ctx.lineTo(13, h - 26); ctx.lineTo(13, 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b85046';
    ctx.fillRect(26, 22, w - 52, 22);
    // 6 glowing power vents
    for (const [vx, vy] of [[24,34],[w-34,34],[24,56],[w-34,56],[cx-20,66],[cx+10,66]]) {
      ctx.fillStyle = '#ffae34';
      ctx.fillRect(vx, vy, 10, 10);
      ctx.fillStyle = '#fff5b8';
      ctx.fillRect(vx + 3, vy + 3, 4, 4);
    }
    // Central core cannon
    ctx.fillStyle = '#ff2a38';
    ctx.beginPath(); ctx.arc(cx, 46, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe878';
    ctx.beginPath(); ctx.arc(cx, 46, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    // Stage 4: Final Crimson-Gold Orbital Star Mothership!
    ctx.fillStyle = '#1a0c18';
    ctx.beginPath();
    ctx.moveTo(cx, 4); ctx.lineTo(w - 4, 34); ctx.lineTo(w - 12, 76);
    ctx.lineTo(cx + 26, 62); ctx.lineTo(cx + 18, h - 4); ctx.lineTo(cx - 18, h - 4);
    ctx.lineTo(cx - 26, 62); ctx.lineTo(12, 76); ctx.lineTo(4, 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#9c1b28';
    ctx.beginPath();
    ctx.moveTo(cx, 8); ctx.lineTo(w - 10, 36); ctx.lineTo(w - 16, 70);
    ctx.lineTo(cx + 24, 58); ctx.lineTo(cx + 14, h - 8); ctx.lineTo(cx - 14, h - 8);
    ctx.lineTo(cx - 24, 58); ctx.lineTo(16, 70); ctx.lineTo(10, 36);
    ctx.closePath();
    ctx.fill();

    // Gold armored trim plates
    ctx.fillStyle = '#f2b830';
    ctx.fillRect(22, 32, 24, 14); ctx.fillRect(w - 46, 32, 24, 14);
    ctx.fillRect(cx - 22, 18, 44, 10);
    ctx.fillStyle = '#fff0a6';
    ctx.fillRect(26, 35, 16, 5); ctx.fillRect(w - 42, 35, 16, 5);

    // Pulsating violet-crimson heart
    ctx.fillStyle = '#c83cff';
    ctx.beginPath(); ctx.arc(cx, 50, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff4d79';
    ctx.beginPath(); ctx.arc(cx, 50, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, 50, 5, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

function drawWeaponOrb(color) {
  const { c, ctx } = makeCanvas(20, 20);
  const pal = {
    vulcan: { rim: '#ff422e', mid: '#ff8a5c', core: '#fff2a6', ltr: 'V' },
    laser:  { rim: '#1c8cff', mid: '#6ce2ff', core: '#ffffff', ltr: 'L' },
    plasma: { rim: '#b43cff', mid: '#e28cff', core: '#ffffff', ltr: 'P' },
  }[color];
  // Outer bevel diamond/hex crystal
  ctx.fillStyle = '#101420';
  ctx.fillRect(2, 2, 16, 16);
  ctx.fillStyle = pal.rim;
  ctx.fillRect(3, 3, 14, 14);
  ctx.fillStyle = pal.mid;
  ctx.fillRect(5, 5, 10, 10);
  ctx.fillStyle = pal.core;
  ctx.fillRect(6, 5, 4, 3);
  ctx.fillStyle = '#120818';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pal.ltr, 10, 11);
  return c;
}

function drawSubPod(letter, bg, hi) {
  const { c, ctx } = makeCanvas(20, 20);
  ctx.fillStyle = '#101420';
  ctx.beginPath(); ctx.arc(10, 10, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.arc(10, 10, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hi;
  ctx.beginPath(); ctx.arc(8, 7, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 10, 11);
  return c;
}

function drawMedal() {
  const { c, ctx } = makeCanvas(16, 18);
  ctx.fillStyle = '#c81c28';
  ctx.fillRect(5, 1, 6, 5);
  ctx.fillStyle = '#1c1406';
  ctx.beginPath(); ctx.arc(8, 11, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5b822';
  ctx.beginPath(); ctx.arc(8, 11, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff4a6';
  ctx.fillRect(6, 8, 3, 3);
  return c;
}

// ===== High-detail pre-rendered metallic PNG sprite bank (original art, see CREDITS.md) =====
const ASSET_VER = 'v1';
export const PNG_KEYS = [
  'player', 'supply', 'scout_red', 'scout_blue', 'scout_gold', 'gunship', 'bomber',
  'frigate', 'tank_base', 'bunker_base', 'turret',
  'boss1', 'boss2', 'boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8',
  'exp_0', 'exp_1', 'exp_2', 'exp_3', 'exp_4', 'exp_5', 'exp_6', 'exp_7',
  'shockwave', 'muzzle_star', 'flare_glow',
];
const SILHOUETTE_KEYS = new Set([
  'player', 'supply', 'scout_red', 'scout_blue', 'scout_gold', 'gunship', 'bomber',
  'frigate', 'tank_base', 'bunker_base', 'turret',
  'boss1', 'boss2', 'boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8',
]);

function makeTinted(img, color) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

const BG_FILES = {
  stage1: 'bg_stage1.jpg',
  stage2: 'bg_stage2.jpg',
  stage3: 'bg_stage3.jpg',
  stage4Space: 'bg_stage4_space.jpg',
  stage4Deck: 'bg_stage4_deck.png',
  stage5: 'bg_stage5.jpg',
  stage6: 'bg_stage6.jpg',
  stage7: 'bg_stage7.jpg',
  stage8: 'bg_stage8.jpg',
};

function loadPngBank(bank) {
  bank.png = {};
  bank.bg = {};
  bank.shadow = {};
  bank.white = {};
  bank.pngLoaded = 0;
  bank.pngTotal = PNG_KEYS.length;
  bank.pngFailed = [];
  for (const key of PNG_KEYS) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      bank.png[key] = img;
      if (SILHOUETTE_KEYS.has(key)) {
        bank.shadow[key] = makeTinted(img, '#000000');
        bank.white[key] = makeTinted(img, '#ffffff');
      }
      bank.pngLoaded++;
    };
    img.onerror = () => { bank.pngFailed.push(key); };
    img.src = `./assets/sprites/${key}.png?${ASSET_VER}`;
  }
  for (const [key, file] of Object.entries(BG_FILES)) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { bank.bg[key] = img; };
    img.onerror = () => { bank.pngFailed.push(`bg/${file}`); };
    img.src = `./assets/bg/${file}?${ASSET_VER}`;
  }
}

export function createRaidenSprites() {
  if (typeof document === 'undefined') return { headless: true };
  const bank = buildProceduralBank();
  loadPngBank(bank);
  return bank;
}

function buildProceduralBank() {
  return {
    player: [-2, -1, 0, 1, 2].map((b) => drawFighter(b)),
    scout: {
      red: drawScout('red'),
      blue: drawScout('blue'),
      gold: drawScout('gold'),
    },
    supply: drawSupplyCarrier(),
    gunship: drawGunship(),
    bomber: drawBomber(),
    tankBase: drawTankBase(),
    bunkerBase: drawBunkerBase(),
    frigate: drawFrigate(),
    crater: drawCrater(),
    bosses: [0, 1, 2, 3].map((i) => drawBossSprite(i)),
    orbs: {
      vulcan: drawWeaponOrb('vulcan'),
      laser: drawWeaponOrb('laser'),
      plasma: drawWeaponOrb('plasma'),
    },
    pods: {
      nuclear: drawSubPod('M', '#e07a14', '#ffe278'),
      homing: drawSubPod('H', '#1ca84a', '#98ffaa'),
      bomb: drawSubPod('B', '#d82428', '#ff9478'),
    },
    medal: drawMedal(),
  };
}
