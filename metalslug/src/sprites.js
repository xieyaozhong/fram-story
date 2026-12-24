// METAL SLUG (越南大戰) — Authentic 16-bit NeoGeo Pixel-Art Procedural Renderer
// Crisp integer-aligned pixel shapes, 3-tone shading, dark outlines, 2-part animated heroes,
// SV-001 Metal Slug tank, Rebel army, Bearded P.O.W.s, Destructibles & 3 Colossal Multi-Part Bosses!

export const HERO_ROSTER = [
  {
    id: 'marco',
    name: 'MARCO',
    zhName: '馬可 · 羅西',
    role: '全能突擊隊長',
    perk: '主武器火力 +15%、手槍射速極快',
    hair: '#6b3b1e',
    hairHi: '#9e5d34',
    skin: '#f4c094',
    skinSh: '#cc8d60',
    vest: '#c82628',
    vestHi: '#f04e48',
    vestSh: '#7e1216',
    shirt: '#eef0ec',
    pants: '#4c5b3e',
    pantsSh: '#2e3824',
    band: '#d82e2e',
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 10,
    dmgMult: 1.15,
    tankArmorBonus: 0,
  },
  {
    id: 'tarma',
    name: 'TARMA',
    zhName: '塔爾馬 · 羅賓',
    role: '戰車王牌技師',
    perk: 'SV-001 戰車裝甲 +2、載具砲威力 +25%',
    hair: '#2b2420',
    hairHi: '#584b44',
    skin: '#e8b384',
    skinSh: '#be8356',
    vest: '#d9761c',
    vestHi: '#f7a53e',
    vestSh: '#8f470c',
    shirt: '#e6e4dc',
    pants: '#495a42',
    pantsSh: '#2b3626',
    band: null,
    shades: true,
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 10,
    dmgMult: 1.05,
    tankArmorBonus: 2,
  },
  {
    id: 'eri',
    name: 'ERI',
    zhName: '英里 · 笠本',
    role: '爆破特攻專家',
    perk: '初始手榴彈 ×20、爆破範圍與威力 +30%',
    hair: '#e4b844',
    hairHi: '#fae084',
    skin: '#f7c9a0',
    skinSh: '#d0966c',
    vest: '#c8a66c',
    vestHi: '#ebd09a',
    vestSh: '#876a3b',
    shirt: '#d43638',
    pants: '#586248',
    pantsSh: '#363d2b',
    band: '#d42c30',
    ponytail: true,
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 20,
    dmgMult: 1.0,
    bombMult: 1.3,
    tankArmorBonus: 0,
  },
  {
    id: 'fio',
    name: 'FIO',
    zhName: '菲奧 · 傑爾密',
    role: '重機槍支援手',
    perk: '開局自帶 [H] HEAVY MACHINE GUN（200發）！',
    hair: '#784426',
    hairHi: '#ad6d44',
    skin: '#f9ceb0',
    skinSh: '#d29a76',
    vest: '#ece6d4',
    vestHi: '#ffffff',
    vestSh: '#b4ac96',
    shirt: '#627c44',
    pants: '#3a4c6e',
    pantsSh: '#222d44',
    band: '#e4a626',
    glasses: true,
    startWeapon: 'H',
    startAmmo: 200,
    startBombs: 10,
    dmgMult: 1.0,
    tankArmorBonus: 0,
  },
];

export const WEAPON_META = {
  pistol: { code: 'P', name: 'HANDGUN', zh: '軍用手槍', color: '#e6e8ec', accent: '#ffe182', callout: 'PISTOL' },
  H: { code: 'H', name: 'HEAVY MACHINE GUN', zh: '重機槍', color: '#f6d038', accent: '#ff5226', callout: 'HEAVY MACHINE GUN!' },
  S: { code: 'S', name: 'SHOTGUN', zh: '散彈槍', color: '#ff5c38', accent: '#ffe282', callout: 'SHOTGUN!' },
  R: { code: 'R', name: 'ROCKET LAUNCHER', zh: '火箭筒', color: '#4ad468', accent: '#eaff92', callout: 'ROCKET LAUNCHER!' },
  F: { code: 'F', name: 'FLAME SHOT', zh: '火焰噴射器', color: '#ff8a1e', accent: '#fff082', callout: 'FLAME SHOT!' },
  L: { code: 'L', name: 'LASER GUN', zh: '雷射光束槍', color: '#3ce6ff', accent: '#ffffff', callout: 'LASER GUN!' },
};

// Pixel helper for crisp outlined rectangles & organic NeoGeo pixel clusters
function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function pxOut(ctx, x, y, w, h, fill, outline = '#14131a') {
  const rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
  ctx.fillStyle = outline;
  ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
  ctx.fillStyle = fill;
  ctx.fillRect(rx, ry, rw, rh);
}
function pxBlob(ctx, cx, cy, r, fill, hi = null, outline = null) {
  const rx = Math.round(cx), ry = Math.round(cy);
  if (outline) {
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(rx, ry, r + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(rx, ry, r, 0, Math.PI * 2);
  ctx.fill();
  if (hi) {
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.arc(rx - r * 0.25, ry - r * 0.25, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawPalmTree(ctx, x, baseY, h, sway) {
  // Curved ribbed tropical trunk
  for (let i = 0; i < h; i += 5) {
    const p = i / h;
    const curve = Math.sin(p * 1.4) * 8 + p * sway * 0.6;
    const w = Math.max(4, Math.round(10 - p * 4));
    const tx = Math.round(x + curve - w / 2);
    const ty = Math.round(baseY - i - 5);
    pxOut(ctx, tx, ty, w, 6, i % 10 === 0 ? '#6a4428' : '#56361e', '#1e120a');
    px(ctx, tx + 1, ty, Math.max(2, Math.floor(w * 0.35)), 5, '#8c5e3a');
  }
  const topX = Math.round(x + Math.sin(1.4) * 8 + sway * 0.6);
  const topY = Math.round(baseY - h);
  // Sweeping arched palm fronds (6 directions!)
  const fronds = [
    [-34, 8, -18, -10], [-28, -14, -14, -18], [-10, -24, -4, -18],
    [12, -22, 6, -18], [30, -12, 16, -16], [36, 10, 20, -8],
  ];
  for (const [ex, ey, cx, cy] of fronds) {
    ctx.strokeStyle = '#142a16';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + cx + sway * 0.5, topY + cy, topX + ex + sway, topY + ey);
    ctx.stroke();
    ctx.strokeStyle = '#2f6e34';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#6ec256';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(topX, topY - 1);
    ctx.quadraticCurveTo(topX + cx + sway * 0.5, topY + cy - 1, topX + ex * 0.8 + sway, topY + ey * 0.7);
    ctx.stroke();
  }
  // Coconuts!
  pxBlob(ctx, topX - 3, topY + 3, 3, '#58341c', '#82522e', '#1c1008');
  pxBlob(ctx, topX + 3, topY + 4, 3, '#58341c', '#82522e', '#1c1008');
}
function drawBushCluster(ctx, x, baseY, w, h, cDark, cMid, cHi) {
  const steps = Math.max(3, Math.floor(w / 18));
  for (let i = 0; i < steps; i++) {
    const bx = x + (i / (steps - 1)) * w;
    const r = h * (0.48 + ((i * 7) % 3) * 0.12);
    pxBlob(ctx, bx, baseY - r * 0.62, r, cDark, null, '#0d1e12');
  }
  for (let i = 0; i < steps; i++) {
    const bx = x + (i / (steps - 1)) * w;
    const r = h * (0.38 + ((i * 5) % 3) * 0.1);
    pxBlob(ctx, bx, baseY - r * 0.82, r, cMid, cHi);
  }
}

// ==================== 1. PARALLAX 16-BIT PIXEL BACKGROUNDS (3 MISSIONS) ====================
export function drawMissionBackground(ctx, missionId, camX, time, W, H, groundY) {
  const t = time;
  if (missionId === 1) {
    // MISSION 1: JUNGLE BRIDGE & WATERFALL OUTPOST
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#2a6090');
    sky.addColorStop(0.48, '#5ea0b8');
    sky.addColorStop(0.85, '#a8d4b8');
    sky.addColorStop(1, '#588c68');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    // Distant sunlit puffy NeoGeo clouds (0.08x)
    const cx0 = -(camX * 0.08) % 240;
    for (let x = cx0 - 240; x < W + 240; x += 240) {
      pxBlob(ctx, x + 36, 26, 13, 'rgba(225,244,242,0.68)', 'rgba(255,255,255,0.85)');
      pxBlob(ctx, x + 52, 22, 16, 'rgba(232,248,246,0.72)', 'rgba(255,255,255,0.9)');
      pxBlob(ctx, x + 70, 27, 12, 'rgba(220,240,238,0.65)');
      pxBlob(ctx, x + 150, 36, 11, 'rgba(225,242,240,0.58)', 'rgba(255,255,255,0.75)');
      pxBlob(ctx, x + 165, 34, 13, 'rgba(230,246,244,0.62)');
    }

    // Far jagged mossy mountains + terraced cliffs & foaming waterfalls (0.18x)
    const mx0 = -(camX * 0.18) % 260;
    for (let x = mx0 - 260; x < W + 260; x += 260) {
      // Shadowed back peak
      ctx.fillStyle = '#2d575c';
      ctx.beginPath();
      ctx.moveTo(x - 10, groundY);
      ctx.lineTo(x + 36, 86);
      ctx.lineTo(x + 76, 62);
      ctx.lineTo(x + 122, 74);
      ctx.lineTo(x + 178, 52);
      ctx.lineTo(x + 224, 88);
      ctx.lineTo(x + 270, groundY);
      ctx.closePath();
      ctx.fill();
      // Sunlit left cliff face highlights
      ctx.fillStyle = '#487f78';
      ctx.beginPath();
      ctx.moveTo(x + 36, 86);
      ctx.lineTo(x + 76, 62);
      ctx.lineTo(x + 90, 122);
      ctx.lineTo(x + 26, 148);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 152, 88);
      ctx.lineTo(x + 178, 52);
      ctx.lineTo(x + 190, 130);
      ctx.lineTo(x + 148, 136);
      ctx.closePath();
      ctx.fill();

      // Animated pixel waterfall cascade with rock ledges & foaming mist!
      const wfX = Math.round(x + 114);
      px(ctx, wfX - 2, 72, 22, groundY - 72, '#3d98b8');
      px(ctx, wfX + 1, 72, 16, groundY - 72, '#78daf0');
      px(ctx, wfX + 4, 72, 6, groundY - 72, '#cff8ff');
      const foamOff = Math.floor(t * 52) % 14;
      for (let fy = 74 + foamOff; fy < groundY - 8; fy += 14) {
        px(ctx, wfX + 1, fy, 15, 3, '#eefcff');
      }
      // Bubbling waterfall mist clouds
      const mP = Math.sin(t * 7 + x) * 2;
      pxBlob(ctx, wfX + 2, groundY - 8 + mP, 11, 'rgba(220,252,255,0.68)', '#ffffff');
      pxBlob(ctx, wfX + 16, groundY - 6 - mP, 10, 'rgba(215,248,255,0.62)', '#ffffff');
    }

    // Mid lush tropical palms, organic bush clusters & swaying jungle vines (0.42x)
    const tx0 = -(camX * 0.42) % 175;
    for (let x = tx0 - 175; x < W + 175; x += 175) {
      const sway = Math.sin(t * 2.1 + x * 0.03) * 3;
      drawPalmTree(ctx, x + 36, groundY, 108, sway);
      drawPalmTree(ctx, x + 132, groundY, 84, -sway * 0.7);
      drawBushCluster(ctx, x + 64, groundY + 4, 62, 34, '#1b4426', '#2c6c34', '#58a648');
      drawBushCluster(ctx, x - 6, groundY + 4, 44, 24, '#183a22', '#265c2e', '#4b8e40');
      // Swaying jungle vine with leaves
      const vx = Math.round(x + 88 + sway);
      px(ctx, vx, groundY - 120, 2, 56, '#3b7e34');
      px(ctx, vx - 3, groundY - 102, 4, 3, '#6cc24e');
      px(ctx, vx + 2, groundY - 86, 4, 3, '#6cc24e');
    }

    // Foreground Jungle Earth, Mossy Stones & Grass Blades (1.0x)
    px(ctx, 0, groundY, W, H - groundY, '#2b1e16');
    px(ctx, 0, groundY, W, 5, '#4c8e36');
    px(ctx, 0, groundY + 4, W, 3, '#72b84a');
    px(ctx, 0, groundY + 7, W, 8, '#7a5232');
    px(ctx, 0, groundY + 15, W, 12, '#543620');
    const gx0 = -Math.floor(camX) % 32;
    for (let x = gx0 - 32; x < W + 32; x += 32) {
      // Jagged grass blades & mossy stones
      px(ctx, x + 3, groundY - 3, 2, 4, '#7ac64e');
      px(ctx, x + 6, groundY - 2, 2, 3, '#589e3a');
      px(ctx, x + 18, groundY - 2, 3, 3, '#88d458');
      pxOut(ctx, x + 12, groundY + 12, 12, 6, '#645c54', '#261a12');
      px(ctx, x + 13, groundY + 13, 6, 2, '#92887c');
      px(ctx, x + 2, groundY + 23, 14, 5, '#3b2416');
    }
    // River water shimmering under bridge segments (world X: 760..1120 and 1680..1980)
    for (const [bx1, bx2] of [[760, 1120], [1680, 1980]]) {
      const sx = Math.round(bx1 - camX);
      const sw = bx2 - bx1;
      if (sx + sw < 0 || sx > W) continue;
      // River below bridge
      px(ctx, sx, groundY + 6, sw, H - groundY, '#1c5878');
      const wOff = Math.floor(t * 36) % 24;
      for (let rx = sx - wOff; rx < sx + sw; rx += 24) {
        px(ctx, rx, groundY + 16, 12, 3, '#6ad2ea');
        px(ctx, rx + 8, groundY + 28, 10, 2, '#4ba8c4');
      }
      // Wooden bridge deck & rope railing!
      pxOut(ctx, sx, groundY - 2, sw, 10, '#8a582c', '#26160a');
      for (let pxX = sx; pxX < sx + sw; pxX += 14) {
        px(ctx, pxX, groundY - 1, 11, 4, '#b87d44');
        px(ctx, pxX + 12, groundY - 2, 2, 10, '#3a2210');
      }
      // Suspension posts
      for (let pxX = sx + 8; pxX < sx + sw; pxX += 56) {
        pxOut(ctx, pxX, groundY - 24, 5, 22, '#724622', '#201208');
      }
      ctx.strokeStyle = '#c89e5a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 20);
      ctx.lineTo(sx + sw, groundY - 20);
      ctx.stroke();
    }
  } else if (missionId === 2) {
    // MISSION 2: DESERT CANYON & IRON CONVOY (Golden Sunset!)
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#5a1e3c');
    sky.addColorStop(0.4, '#c44a2a');
    sky.addColorStop(0.8, '#f09e3e');
    sky.addColorStop(1, '#f4cf7a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    // Blazing desert sun
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(W * 0.72, 68, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,108,0.28)';
    ctx.beginPath();
    ctx.arc(W * 0.72, 68, 42, 0, Math.PI * 2);
    ctx.fill();

    // Red sandstone mesas (0.16x)
    const mx0 = -(camX * 0.16) % 280;
    for (let x = mx0 - 280; x < W + 280; x += 280) {
      px(ctx, x + 16, 98, 96, groundY - 98, '#96422c');
      px(ctx, x + 28, 84, 72, 16, '#ad5032');
      px(ctx, x + 150, 114, 110, groundY - 114, '#7e3424');
      px(ctx, x + 164, 102, 82, 14, '#9a442c');
    }

    // Mid ruined stone aqueduct arches & desert palms (0.42x)
    const ax0 = -(camX * 0.42) % 180;
    for (let x = ax0 - 180; x < W + 180; x += 180) {
      pxOut(ctx, x + 10, groundY - 84, 18, 84, '#b87646', '#3c1e12');
      pxOut(ctx, x + 10, groundY - 88, 120, 16, '#c88852', '#3c1e12');
      pxOut(ctx, x + 112, groundY - 84, 18, 84, '#b87646', '#3c1e12');
      px(ctx, x + 28, groundY - 72, 84, 10, '#844e2b');
      // Desert rock outcrop
      pxOut(ctx, x + 142, groundY - 34, 30, 34, '#a66238', '#381c10');
    }

    // Desert sand & convoy road (1.0x)
    px(ctx, 0, groundY, W, H - groundY, '#784826');
    px(ctx, 0, groundY, W, 6, '#e2a65a');
    px(ctx, 0, groundY + 6, W, 10, '#c07e3c');
    const gx0 = -Math.floor(camX) % 36;
    for (let x = gx0 - 36; x < W + 36; x += 36) {
      px(ctx, x + 6, groundY + 8, 16, 3, '#a0622c');
      px(ctx, x + 20, groundY + 20, 12, 4, '#5e361c');
    }
    // Windblown dust streaks
    for (let i = 0; i < 14; i++) {
      const dx = W - ((t * 140 + i * 97) % (W + 60)) + 20;
      const dy = 50 + (i * 37) % (groundY - 60);
      px(ctx, dx, dy, 12, 1, 'rgba(255,232,174,0.35)');
    }
  } else {
    // MISSION 3: SNOWY FORTRESS & MORDEN'S IRON CITADEL
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#0f162c');
    sky.addColorStop(0.45, '#1e3054');
    sky.addColorStop(0.85, '#466284');
    sky.addColorStop(1, '#7896b2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    // Sweeping fortress searchlights!
    for (let s = 0; s < 3; s++) {
      const sx = 90 + s * 160;
      const ang = -Math.PI / 2 + Math.sin(t * (0.9 + s * 0.3) + s * 2) * 0.52;
      ctx.fillStyle = 'rgba(210, 238, 255, 0.09)';
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 20);
      ctx.lineTo(sx + Math.cos(ang - 0.08) * 260, groundY - 20 + Math.sin(ang - 0.08) * 260);
      ctx.lineTo(sx + Math.cos(ang + 0.08) * 260, groundY - 20 + Math.sin(ang + 0.08) * 260);
      ctx.closePath();
      ctx.fill();
    }

    // Snow-capped jagged peaks (0.15x)
    const mx0 = -(camX * 0.15) % 240;
    for (let x = mx0 - 240; x < W + 240; x += 240) {
      ctx.fillStyle = '#324866';
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x + 70, 52);
      ctx.lineTo(x + 150, 96);
      ctx.lineTo(x + 210, 62);
      ctx.lineTo(x + 240, groundY);
      ctx.closePath();
      ctx.fill();
      // White snow caps
      ctx.fillStyle = '#d4e8f8';
      ctx.beginPath();
      ctx.moveTo(x + 70, 52);
      ctx.lineTo(x + 48, 86);
      ctx.lineTo(x + 70, 78);
      ctx.lineTo(x + 92, 86);
      ctx.closePath();
      ctx.fill();
    }

    // Mid steel citadel wall, radar dishes & snow pines (0.45x)
    const fx0 = -(camX * 0.45) % 180;
    for (let x = fx0 - 180; x < W + 180; x += 180) {
      pxOut(ctx, x + 8, groundY - 82, 84, 82, '#3d4c5e', '#161d28');
      px(ctx, x + 12, groundY - 76, 76, 8, '#5a6e86');
      // Glowing red citadel slit windows
      px(ctx, x + 22, groundY - 56, 16, 5, '#ff4848');
      px(ctx, x + 56, groundY - 56, 16, 5, '#ff4848');
      // Snow-covered pine
      pxOut(ctx, x + 124, groundY - 64, 28, 64, '#244644', '#0e1e20');
      px(ctx, x + 126, groundY - 62, 24, 10, '#dceefb');
    }

    // Snowy steel tarmac ground (1.0x)
    px(ctx, 0, groundY, W, H - groundY, '#263242');
    px(ctx, 0, groundY, W, 6, '#dceefb');
    px(ctx, 0, groundY + 6, W, 6, '#56687e');
    const gx0 = -Math.floor(camX) % 40;
    for (let x = gx0 - 40; x < W + 40; x += 40) {
      px(ctx, x + 4, groundY + 14, 24, 4, '#3c4c60');
      px(ctx, x + 32, groundY + 8, 4, 4, '#f0b836'); // hazard rivet
    }
    // Falling snowflakes
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 53 - t * 28 + Math.sin(t * 2 + i) * 14) % W + W) % W;
      const sy = ((i * 31 + t * 52) % groundY);
      px(ctx, sx, sy, 2, 2, 'rgba(235,248,255,0.75)');
    }
  }
}

// ==================== 2. 2-PART ANIMATED PLAYABLE HERO (MARCO / TARMA / ERI / FIO) ====================
export function drawHero(ctx, p, time) {
  const h = p.hero;
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));
  if (p.facing < 0) ctx.scale(-1, 1);

  if (p.invuln > 0 && Math.floor(time * 22) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const running = Math.abs(p.vx) > 12 && p.onGround && !p.crouch;
  const runCycle = running ? Math.sin(time * 18) : 0;
  const bob = running ? Math.abs(Math.sin(time * 18)) * 2 : 0;
  const crouchOff = p.crouch ? 9 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.fillRect(-11, -2, 22, 4);

  // --- LOWER BODY (Legs + Combat Boots) ---
  if (p.crouch) {
    pxOut(ctx, -10, -10, 10, 7, h.pants);
    pxOut(ctx, 1, -9, 10, 6, h.pantsSh);
    pxOut(ctx, -11, -5, 8, 5, '#3b2416');
    pxOut(ctx, 4, -5, 8, 5, '#3b2416');
  } else if (!p.onGround) {
    // Mid-air tucked knees!
    pxOut(ctx, -8, -14, 7, 9, h.pants);
    pxOut(ctx, 1, -12, 7, 8, h.pantsSh);
    pxOut(ctx, -9, -7, 8, 5, '#3b2416');
    pxOut(ctx, 2, -6, 8, 5, '#3b2416');
  } else {
    const l1 = Math.round(runCycle * 6);
    const l2 = -l1;
    // Back leg
    pxOut(ctx, -3 + l2, -14, 6, 10, h.pantsSh);
    pxOut(ctx, -3 + l2, -5, 8, 5, '#2b180e');
    // Front leg
    pxOut(ctx, -3 + l1, -14, 6, 10, h.pants);
    pxOut(ctx, -2 + l1, -5, 8, 5, '#4c2f1c');
  }

  // --- UPPER BODY (Torso, Backpack, Head) ---
  const ty = -26 + crouchOff - bob;
  // Military backpack
  pxOut(ctx, -12, ty + 1, 6, 11, '#5d6b42');
  px(ctx, -11, ty + 3, 4, 3, '#83945f');

  // Torso (shirt + tactical vest)
  pxOut(ctx, -6, ty, 12, 13, h.shirt);
  pxOut(ctx, -6, ty, 12, 11, h.vest);
  px(ctx, -4, ty + 1, 5, 8, h.vestHi);
  px(ctx, 2, ty + 1, 3, 9, h.vestSh);
  // Belt + gold buckle
  px(ctx, -6, ty + 11, 12, 2, '#342416');
  px(ctx, 1, ty + 11, 3, 2, '#f2c84b');

  // Head
  const hy = ty - 11;
  pxOut(ctx, -5, hy, 11, 11, h.skin);
  px(ctx, -5, hy + 7, 11, 4, h.skinSh);
  // Hair & Accessories
  pxOut(ctx, -6, hy - 3, 12, 6, h.hair);
  px(ctx, -4, hy - 2, 7, 2, h.hairHi);
  if (h.ponytail) {
    const wave = Math.round(Math.sin(time * 12) * 2);
    pxOut(ctx, -11, hy - 1 + wave, 6, 6, h.hair);
    px(ctx, -10, hy + wave, 4, 3, h.hairHi);
  }
  if (h.band) {
    px(ctx, -6, hy + 1, 12, 2, h.band);
    const tail = Math.round(Math.sin(time * 15) * 2);
    px(ctx, -10, hy + 1 + tail, 4, 2, h.band);
  }
  // Eyes / Shades / Glasses
  if (h.shades) {
    px(ctx, 0, hy + 4, 6, 3, '#161a24');
    px(ctx, 1, hy + 4, 2, 1, '#78c4f4');
  } else if (h.glasses) {
    pxOut(ctx, 0, hy + 3, 5, 4, '#d8f4ff', '#3a2a1c');
    px(ctx, 2, hy + 4, 2, 2, '#241812');
  } else {
    px(ctx, 2, hy + 4, 2, 3, '#16141a');
    px(ctx, 2, hy + 4, 1, 1, '#ffffff');
  }

  // --- WEAPON / KNIFE SLASH / GRENADE ARM ---
  const recoil = p.fireAnim > 0 ? -2 : 0;
  if (p.knifeTimer > 0) {
    // Blazing Metal Slug Combat Knife Slash!
    pxOut(ctx, 4, ty + 2, 9, 4, h.skin);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(8, ty + 4, 18, -1.2, 1.1);
    ctx.stroke();
    ctx.strokeStyle = '#82e4ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, ty + 4, 14, -1.1, 1.0);
    ctx.stroke();
  } else {
    ctx.save();
    ctx.translate(2, ty + 6);
    ctx.rotate(p.aimAngle);
    const w = p.weapon;
    // Arm
    pxOut(ctx, -2 + recoil, -2, 8, 4, h.skin);
    if (w === 'pistol') {
      pxOut(ctx, 6 + recoil, -4, 9, 4, '#6e7684');
      px(ctx, 7 + recoil, -3, 7, 1, '#bcc6d6');
      px(ctx, 6 + recoil, 0, 3, 3, '#3b2416');
    } else if (w === 'H') {
      pxOut(ctx, 2 + recoil, -4, 18, 6, '#4c5460');
      px(ctx, 4 + recoil, -3, 14, 2, '#9ca8ba');
      px(ctx, 6 + recoil, 2, 6, 4, '#d8a62a'); // golden ammo box!
    } else if (w === 'S') {
      pxOut(ctx, 2 + recoil, -4, 17, 5, '#585c66');
      px(ctx, 2 + recoil, -1, 7, 3, '#8c4c26'); // wooden pump stock
      px(ctx, 14 + recoil, -5, 5, 7, '#a8b2c0'); // wide blunderbuss barrel
    } else if (w === 'R') {
      pxOut(ctx, -6 + recoil, -6, 26, 7, '#466838');
      px(ctx, -4 + recoil, -5, 22, 2, '#78a65e');
      px(ctx, 17 + recoil, -7, 4, 9, '#d83a28'); // red warhead rim
    } else if (w === 'F') {
      pxOut(ctx, 2 + recoil, -4, 18, 6, '#b83c1c');
      px(ctx, 4 + recoil, -3, 12, 2, '#ff8e3c');
      px(ctx, 19 + recoil, -3, 3, 4, '#ffe668'); // pilot flame!
    } else if (w === 'L') {
      pxOut(ctx, 2 + recoil, -4, 20, 6, '#384664');
      px(ctx, 5 + recoil, -2, 14, 2, '#4ceeff'); // glowing cyan laser rail!
    }
    // Muzzle flash!
    if (p.fireAnim > 0.04) {
      const fx = w === 'pistol' ? 16 : 22;
      px(ctx, fx, -6, 9, 10, '#fff8c8');
      px(ctx, fx + 4, -4, 8, 6, '#ff8820');
    }
    ctx.restore();
  }

  ctx.restore();
}

// ==================== 3. ICONIC SV-001 METAL SLUG TANK ====================
export function drawMetalSlug(ctx, tank, time) {
  ctx.save();
  ctx.translate(Math.round(tank.x), Math.round(tank.y));
  if (tank.facing < 0) ctx.scale(-1, 1);

  const moving = Math.abs(tank.vx) > 8;
  const bounce = tank.onGround
    ? (moving ? Math.sin(time * 24) * 1.5 : Math.sin(time * 6) * 0.6) + (tank.crouch ? 5 : 0)
    : -2;
  const recoil = tank.cannonRecoil > 0 ? -4 : 0;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.fillRect(-34, -3, 68, 6);

  // --- CATERPILLAR TREADS & 4 ROAD WHEELS ---
  pxOut(ctx, -30, -14, 60, 13, '#2d3038', '#121318');
  px(ctx, -28, -13, 56, 3, '#585f6e');
  const treadShift = Math.floor((tank.wheelPhase || 0) * 10) % 8;
  for (let tx = -28 + treadShift; tx < 28; tx += 8) {
    px(ctx, tx, -2, 4, 2, '#7c8494');
    px(ctx, tx, -14, 4, 2, '#7c8494');
  }
  for (const wx of [-22, -8, 8, 22]) {
    pxOut(ctx, wx - 4, -11, 8, 8, '#6a7584', '#1b1d24');
    px(ctx, wx - 2, -9, 4, 4, '#b8c4d4');
  }

  // --- CHUNKY ROUNDED SILVER-BLUE HULL (Iconic SV-001 silhouette!) ---
  const hy = Math.round(-36 + bounce);
  pxOut(ctx, -26, hy + 8, 52, 16, '#8da0b2', '#171b24');
  px(ctx, -24, hy + 10, 48, 5, '#c6d6e4'); // top metallic shine
  px(ctx, -24, hy + 19, 48, 4, '#5a6b7c'); // lower shade
  // Domed turret cupola
  pxOut(ctx, -18, hy - 4, 34, 15, '#9ab0c4', '#171b24');
  px(ctx, -14, hy - 2, 24, 5, '#dceaf6');
  // Red star / SV-001 decal
  px(ctx, -14, hy + 12, 12, 6, '#26303d');
  px(ctx, -12, hy + 14, 8, 2, '#f2c84b');
  px(ctx, 6, hy + 12, 6, 5, '#d62828'); // red badge

  // Top commander hatch (pops open when occupied or idle)
  pxOut(ctx, -10, hy - 8, 16, 4, '#6a7e92', '#171b24');
  if (tank.selfDestruct) {
    // Flaming SV-001 Slug Attack!!
    px(ctx, -20, hy - 14, 38, 16, '#ff6818');
    px(ctx, -12, hy - 18, 22, 12, '#ffe868');
  }

  // --- BULBOUS MAIN CANNON BARREL ---
  pxOut(ctx, 14 + recoil, hy + 1, 19, 8, '#6e8092', '#171b24');
  px(ctx, 15 + recoil, hy + 2, 16, 2, '#c8dae8');
  pxOut(ctx, 30 + recoil, hy - 1, 6, 12, '#4a5a6c', '#171b24'); // muzzle brake
  if (tank.cannonRecoil > 0.12) {
    px(ctx, 37, hy - 4, 14, 16, '#fff4a8');
    px(ctx, 42, hy - 1, 12, 10, '#ff6818');
  }

  // --- 360° ROTATING VULCAN GATLING SIDE-MOUNT ---
  ctx.save();
  ctx.translate(4, hy + 13);
  ctx.rotate(tank.vulcanAngle || 0);
  pxOut(ctx, -4, -4, 18, 7, '#3f4754', '#14161e');
  px(ctx, 0, -3, 14, 2, '#9ca8b8');
  px(ctx, 0, 1, 14, 1, '#9ca8b8');
  if (tank.vulcanFlash > 0) {
    px(ctx, 15, -5, 9, 9, '#fff6b0');
    px(ctx, 19, -3, 7, 5, '#ff8020');
  }
  ctx.restore();

  // Armor damage sparks / smoke cues
  if (tank.hp <= 2 && Math.floor(time * 8) % 2 === 0) {
    px(ctx, -8, hy - 12, 6, 6, 'rgba(60,60,68,0.75)');
  }
  if (tank.hp <= 1) {
    px(ctx, -4, hy - 10, 8, 8, '#ff7820');
    px(ctx, -2, hy - 8, 4, 4, '#fff080');
  }

  ctx.restore();
}

// ==================== 4. BEARDED P.O.W. PRISONER (俘虜大叔!) ====================
export function drawPOW(ctx, pow, time) {
  ctx.save();
  ctx.translate(Math.round(pow.x), Math.round(pow.y));
  if (pow.facing < 0) ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(-9, -2, 18, 4);

  if (pow.state === 'tied') {
    // Tied up sitting/standing waiting to be freed!
    pxOut(ctx, -7, -11, 14, 10, '#446894'); // tattered blue shorts
    pxOut(ctx, -7, -23, 14, 13, '#ebb88c'); // bare torso
    // Thick yellow-tan rope bindings!
    px(ctx, -8, -20, 16, 3, '#d4a652');
    px(ctx, -8, -14, 16, 3, '#b88636');
    // Head + iconic shaggy white-blond hair & huge beard!
    pxOut(ctx, -6, -34, 12, 11, '#f4c69c');
    pxOut(ctx, -8, -37, 16, 7, '#e2d8b4', '#2c261c');
    pxOut(ctx, -7, -26, 14, 7, '#efe8cc', '#2c261c'); // big beard!
    px(ctx, -3, -30, 2, 2, '#181414');
    px(ctx, 2, -30, 2, 2, '#181414');
  } else {
    const run = pow.state === 'flee' ? Math.sin(time * 20) * 5 : 0;
    const bob = pow.state === 'flee' ? Math.abs(Math.sin(time * 20)) * 2 : 0;
    // Running legs
    pxOut(ctx, -4 + run, -11, 5, 10, '#ebb88c');
    pxOut(ctx, 0 - run, -11, 5, 10, '#d09b70');
    pxOut(ctx, -6, -15 - bob, 12, 6, '#446894');
    // Torso
    pxOut(ctx, -6, -26 - bob, 12, 12, '#f2c298');
    // Head + shaggy beard
    pxOut(ctx, -5, -36 - bob, 11, 10, '#f4c69c');
    pxOut(ctx, -7, -39 - bob, 15, 6, '#e2d8b4', '#2c261c');
    pxOut(ctx, -6, -28 - bob, 13, 6, '#efe8cc', '#2c261c');
    if (pow.state === 'salute') {
      // Snappy salute!
      pxOut(ctx, 5, -34, 5, 10, '#f2c298');
    } else {
      // Waving arms while sprinting off!
      pxOut(ctx, -10, -28 - bob, 5, 8, '#f2c298');
      pxOut(ctx, 6, -30 - bob, 5, 8, '#f2c298');
    }
  }
  ctx.restore();
}

// ==================== 5. REBEL ARMY ENEMIES (SOLDIERS, TANKS, HELICOPTER) ====================
export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));
  if (e.facing < 0) ctx.scale(-1, 1);

  const flash = e.hitFlash > 0;

  if (e.kind === 'rifleman' || e.kind === 'shield' || e.kind === 'bazooka' || e.kind === 'arab' || e.kind === 'commando') {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(-10, -2, 20, 4);

    const walk = Math.abs(e.vx) > 8 ? Math.sin(time * 14 + e.seed) * 5 : 0;
    const uni = e.kind === 'arab' ? '#d8c89c' : (e.kind === 'commando' ? '#4e6280' : '#4f6d42');
    const uniSh = e.kind === 'arab' ? '#9e8c62' : (e.kind === 'commando' ? '#2c394d' : '#314628');
    const helm = e.kind === 'arab' ? '#e8e0cc' : (e.kind === 'commando' ? '#88a4c4' : '#3d5832');

    // Legs & boots
    pxOut(ctx, -4 + walk, -13, 5, 9, flash ? '#fff' : uni);
    pxOut(ctx, 0 - walk, -13, 5, 9, flash ? '#fff' : uniSh);
    pxOut(ctx, -4 + walk, -5, 7, 5, '#261a14');
    pxOut(ctx, 0 - walk, -5, 7, 5, '#261a14');

    // Torso
    pxOut(ctx, -6, -25, 12, 13, flash ? '#fff' : uni);
    px(ctx, -5, -16, 10, 2, '#2a1c14'); // belt
    // Head + iconic oversized NeoGeo helmet!
    pxOut(ctx, -5, -35, 10, 10, flash ? '#fff' : '#eab68a');
    pxOut(ctx, -8, -40, 16, 8, flash ? '#fff' : helm);
    if (e.kind === 'arab') {
      px(ctx, -2, -39, 4, 4, '#d43638'); // turban jewel
    } else {
      px(ctx, -6, -39, 10, 2, 'rgba(255,255,255,0.28)'); // helmet shine
    }
    px(ctx, 2, -31, 2, 2, '#16141a');

    // Comical `!` panic exclamation when first alerted!
    if (e.alertTimer > 0) {
      pxOut(ctx, -2, -52, 4, 7, '#ffe644', '#220a08');
      pxOut(ctx, -2, -43, 4, 3, '#ffe644', '#220a08');
    }

    // Weapon / Riot Shield
    if (e.kind === 'shield') {
      pxOut(ctx, 6, -32, 9, 28, flash ? '#fff' : '#6c7c92', '#161b26');
      px(ctx, 8, -28, 4, 20, '#9eb2cc');
      px(ctx, 9, -22, 3, 6, '#262e3d'); // viewport slit
    } else if (e.kind === 'bazooka') {
      pxOut(ctx, -8, -29, 24, 6, '#3d4c32');
      px(ctx, 14, -30, 4, 8, '#d43828');
    } else if (e.kind === 'arab') {
      // Curved scimitar
      pxOut(ctx, 6, -28, 4, 14, '#d8e4f0');
      px(ctx, 8, -32, 5, 6, '#ffffff');
    } else {
      pxOut(ctx, 2, -22, 15, 4, '#3e424c');
      px(ctx, 2, -20, 5, 3, '#724624');
    }
  } else if (e.kind === 'sarubia' || e.kind === 'dicokka' || e.kind === 'guntruck') {
    const w = e.w, h = e.h;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(-w * 0.5, -3, w, 6);

    if (e.kind === 'guntruck') {
      // Rebel Technical Pickup with Mounted Gun!
      pxOut(ctx, -34, -22, 68, 14, flash ? '#fff' : '#8c7648', '#1c1610');
      pxOut(ctx, 4, -34, 24, 14, flash ? '#fff' : '#a88f5a', '#1c1610');
      px(ctx, 16, -31, 10, 7, '#64a2c4'); // windshield
      // Rear turret gun
      pxOut(ctx, -22, -38, 12, 16, '#48505a');
      pxOut(ctx, -38, -36, 22, 5, '#2e343d');
      // Wheels
      for (const wx of [-22, 18]) {
        pxOut(ctx, wx - 7, -12, 14, 12, '#22242a');
        px(ctx, wx - 3, -8, 6, 4, '#9ea8b8');
      }
    } else if (e.kind === 'sarubia') {
      // Iconic Tall Rolling Mortar Tank (Sarubia)
      pxOut(ctx, -28, -12, 56, 11, '#2c3038');
      for (const wx of [-20, -6, 8, 20]) pxOut(ctx, wx - 3, -9, 6, 6, '#727e8e');
      pxOut(ctx, -26, -34, 52, 23, flash ? '#fff' : '#586e46', '#182214');
      px(ctx, -22, -32, 44, 5, '#84a26a');
      // Open front rolling-bomb chute
      pxOut(ctx, -30, -24, 10, 12, '#242830');
      pxOut(ctx, -16, -42, 28, 9, flash ? '#fff' : '#4a5e3c', '#182214');
    } else {
      // Classic Armored Di-Cokka Rebel Tank!
      pxOut(ctx, -34, -13, 68, 12, '#282c34');
      for (const wx of [-24, -10, 4, 18, 28]) pxOut(ctx, wx - 4, -10, 7, 7, '#6e7888');
      pxOut(ctx, -32, -28, 64, 16, flash ? '#fff' : '#4c623a', '#151e12');
      px(ctx, -28, -26, 56, 4, '#7a9860');
      // Dome turret + long cannon
      pxOut(ctx, -16, -42, 34, 15, flash ? '#fff' : '#5e7848', '#151e12');
      px(ctx, -12, -40, 22, 4, '#92b276');
      pxOut(ctx, -40, -37, 26, 6, '#3a4832', '#151e12');
    }
  } else if (e.kind === 'rshobu') {
    // Iconic R-Shobu Rebel Attack Helicopter!
    const bob = Math.sin(time * 9 + e.seed) * 3;
    ctx.translate(0, Math.round(bob));
    // Spinning pixel rotor blur!
    const rLen = Math.floor(time * 40) % 2 === 0 ? 44 : 26;
    px(ctx, -rLen, -34, rLen * 2, 3, '#c8d4e0');
    px(ctx, -3, -34, 6, 8, '#3a424e');
    // Tail boom & tail rotor
    pxOut(ctx, 18, -18, 28, 8, flash ? '#fff' : '#586c48', '#161e14');
    px(ctx, 42, -26, 4, 16, '#9eb0c4');
    // Armored fuselarge & yellow cockpit
    pxOut(ctx, -28, -26, 50, 22, flash ? '#fff' : '#526842', '#161e14');
    px(ctx, -24, -24, 36, 5, '#7c9a64');
    pxOut(ctx, -26, -21, 18, 11, '#e4b838', '#1e221a'); // cockpit glass
    px(ctx, -23, -19, 8, 4, '#fff2a4');
    // Bomb bay / underside skids
    px(ctx, -18, -4, 34, 3, '#2e343e');
    pxOut(ctx, -12, -7, 12, 6, '#c83428');
  }

  ctx.restore();
}

// ==================== 6. DESTRUCTIBLE SCENERY & ITEM CRATES ====================
export function drawProp(ctx, prop) {
  ctx.save();
  ctx.translate(Math.round(prop.x), Math.round(prop.y));
  const flash = prop.hitFlash > 0;
  if (prop.kind === 'crate') {
    // Detailed diagonal-braced wooden NeoGeo supply crate!
    pxOut(ctx, -14, -26, 28, 26, flash ? '#fff' : '#b27438', '#2a1608');
    px(ctx, -12, -24, 24, 4, '#dfa660');
    px(ctx, -12, -16, 24, 2, '#7c4c1e');
    px(ctx, -12, -8, 24, 2, '#7c4c1e');
    // Diagonal wood cross-brace + iron corner rivets
    ctx.strokeStyle = '#6c3e16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, -23); ctx.lineTo(11, -3);
    ctx.moveTo(11, -23); ctx.lineTo(-11, -3);
    ctx.stroke();
    px(ctx, -13, -25, 4, 4, '#768292'); px(ctx, 9, -25, 4, 4, '#768292');
    px(ctx, -13, -5, 4, 4, '#768292'); px(ctx, 9, -5, 4, 4, '#768292');
  } else if (prop.kind === 'barrel') {
    // Shaded cylindrical red fuel drum with hazard bands & warning triangle!
    pxOut(ctx, -10, -28, 20, 28, flash ? '#fff' : '#c82626', '#2c0808');
    px(ctx, -8, -26, 4, 24, '#f46854');
    px(ctx, 5, -26, 4, 24, '#841414');
    px(ctx, -11, -21, 22, 3, '#e8be32');
    px(ctx, -11, -9, 22, 3, '#e8be32');
    px(ctx, -3, -17, 6, 6, '#ffe458');
    px(ctx, -1, -16, 2, 3, '#220808');
  } else if (prop.kind === 'tower') {
    // Tall destructible wooden sniper watchtower!
    pxOut(ctx, -22, -74, 6, 74, '#6e421c', '#201208');
    pxOut(ctx, 16, -74, 6, 74, '#6e421c', '#201208');
    pxOut(ctx, -28, -50, 56, 7, flash ? '#fff' : '#965c2c', '#241408');
    pxOut(ctx, -30, -82, 60, 10, flash ? '#fff' : '#b27238', '#241408');
    // Sandbags on top
    pxOut(ctx, -24, -92, 16, 10, '#c8b482', '#3a301e');
    pxOut(ctx, 8, -92, 16, 10, '#c8b482', '#3a301e');
  } else if (prop.kind === 'sandbag') {
    pxOut(ctx, -18, -16, 36, 16, flash ? '#fff' : '#c2ae7a', '#362c1c');
    px(ctx, -16, -9, 32, 2, '#86744c');
    px(ctx, -2, -16, 2, 16, '#86744c');
  }
  ctx.restore();
}

export function drawPickup(ctx, it, time) {
  ctx.save();
  const bob = Math.sin(time * 7 + it.x) * 2;
  ctx.translate(Math.round(it.x), Math.round(it.y + bob));

  if (it.kind === 'weapon') {
    const m = WEAPON_META[it.weapon] || WEAPON_META.H;
    pxOut(ctx, -11, -20, 22, 20, '#2a303e', '#101218');
    px(ctx, -10, -19, 20, 18, '#d4b868');
    px(ctx, -8, -17, 16, 14, '#1b1d28');
    ctx.fillStyle = m.color;
    ctx.font = '900 13px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.code, 0, -10);
  } else if (it.kind === 'bomb') {
    pxOut(ctx, -10, -18, 20, 18, '#3f5a32', '#141e10');
    px(ctx, -8, -16, 16, 4, '#88b45e');
    ctx.fillStyle = '#ffe868';
    ctx.font = '900 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOMB', 0, -6);
  } else if (it.kind === 'meat') {
    // Classic comic bone-in roast meat (+2000 pts + full tank repair if in tank!)
    pxOut(ctx, -10, -14, 16, 11, '#c8582c', '#2c1008');
    px(ctx, -7, -12, 8, 4, '#f09256');
    pxOut(ctx, 5, -11, 7, 5, '#f8f4e8', '#3c3024');
  } else {
    // Sparkling Gold Coin / Gem (+1000 pts)
    const spin = Math.max(3, Math.round(Math.abs(Math.cos(time * 8 + it.x)) * 12));
    pxOut(ctx, -spin / 2, -16, spin, 14, '#ffd838', '#4c2c06');
    px(ctx, -spin / 4, -14, Math.max(1, spin / 2), 8, '#fff8b8');
  }
  ctx.restore();
}

// ==================== 7. THREE COLOSSAL MULTI-PART MECHANICAL BOSSES ====================
export function drawBoss(ctx, boss, time) {
  ctx.save();
  ctx.translate(Math.round(boss.x), Math.round(boss.y));
  const flash = boss.hitFlash > 0;
  const hpRatio = Math.max(0, boss.hp / boss.maxHp);
  const pulse = 0.5 + 0.5 * Math.sin(time * 12);

  if (boss.missionId === 1) {
    // BOSS 1: IRON NOKANA (鐵蜥蜴重裝砲塔堡壘戰車 — 雙層升降主砲塔!)
    const rise = Math.round((1 - hpRatio) * 26); // rises dramatically as damaged!
    // Massive caterpillar treads
    pxOut(ctx, -76, -24, 152, 24, '#262a32', '#101218');
    for (let wx = -64; wx <= 64; wx += 18) {
      pxOut(ctx, wx - 6, -19, 13, 13, '#6c7686', '#161820');
      px(ctx, wx - 3, -16, 7, 7, '#aebac8');
    }
    // Lower armored hull & front flame prow
    pxOut(ctx, -72, -62, 144, 40, flash ? '#fff' : '#4f6246', '#141a12');
    px(ctx, -68, -58, 136, 8, '#7a946c');
    px(ctx, -68, -32, 136, 8, '#32402c');
    // Front extending flamethrower nozzle
    pxOut(ctx, -94, -44, 24, 12, '#3d4652', '#12161c');
    px(ctx, -98, -42, 6, 8, '#ff7820');

    // Hydraulic rising upper fortress tower!
    const ty = -104 - rise;
    pxOut(ctx, -38, ty + 34, 76, 16 + rise, '#3a424c', '#12161c'); // hydraulic piston
    pxOut(ctx, -56, ty, 112, 42, flash ? '#fff' : '#5e7452', '#141a12');
    px(ctx, -50, ty + 4, 100, 7, '#92ae80');
    // Twin mortar barrels
    pxOut(ctx, -76, ty + 8, 24, 11, '#3e4650', '#12161c');
    pxOut(ctx, -72, ty + 24, 20, 9, '#3e4650', '#12161c');
    // Glowing exposed Reactor Core weak-point!
    pxOut(ctx, -20, ty + 14, 28, 18, flash ? '#fff' : (pulse > 0.5 ? '#ff3a28' : '#b81a14'), '#180808');
    px(ctx, -14, ty + 18, 16, 10, '#ffe868');
  } else if (boss.missionId === 2) {
    // BOSS 2: DESERT DREADNOUGHT (紅砂重型裝甲巨艦)
    pxOut(ctx, -84, -22, 168, 22, '#2b2420', '#120e0c');
    for (let wx = -72; wx <= 72; wx += 20) {
      pxOut(ctx, wx - 7, -18, 14, 14, '#887254', '#1e1610');
      px(ctx, wx - 3, -14, 6, 6, '#d8be92');
    }
    // Lower sand-tan armored dreadnought hull
    pxOut(ctx, -80, -72, 160, 52, flash ? '#fff' : '#9c7848', '#261a10');
    px(ctx, -76, -68, 152, 9, '#cfa870');
    px(ctx, -76, -30, 152, 8, '#664a28');
    // Rotating Vulcan sponson
    pxOut(ctx, -98, -50, 26, 10, '#444c58', '#141820');
    // Mid-deck 4-tube Missile Pod
    pxOut(ctx, -64, -104, 88, 34, flash ? '#fff' : '#7a6242', '#20160e');
    for (let my = -98; my <= -78; my += 10) {
      pxOut(ctx, -72, my, 12, 6, '#c82824', '#1a0a08');
    }
    // Upper armored command bridge & heavy siege cannon
    pxOut(ctx, -36, -132, 94, 30, flash ? '#fff' : '#b48e58', '#24180e');
    pxOut(ctx, -88, -124, 54, 12, '#3a424c', '#12161c');
    // Glowing molten power core
    pxOut(ctx, -26, -60, 32, 22, flash ? '#fff' : (pulse > 0.5 ? '#ff7818' : '#c83412'), '#1a0806');
    px(ctx, -20, -55, 20, 12, '#fff494');
  } else {
    // BOSS 3: GENERAL MORDEN'S HI-DO COMMAND GUNSHIP (摩登元帥空中重砲母艦!)
    const hover = Math.round(Math.sin(time * 4.5) * 6);
    ctx.translate(0, hover);
    // Twin huge top rotor blades!
    const rW = Math.floor(time * 45) % 2 === 0 ? 78 : 44;
    px(ctx, -36 - rW * 0.6, -98, rW * 1.2, 4, '#d8e8f8');
    px(ctx, 32 - rW * 0.6, -98, rW * 1.2, 4, '#d8e8f8');
    px(ctx, -39, -96, 6, 14, '#36404e');
    px(ctx, 29, -96, 6, 14, '#36404e');
    // Heavy twin-engine dark-steel armored gunship body
    pxOut(ctx, -78, -82, 156, 56, flash ? '#fff' : '#3a4c5e', '#101620');
    px(ctx, -74, -78, 148, 9, '#6a849e');
    px(ctx, -74, -36, 148, 8, '#222d3a');
    // Crimson Morden X-emblem & cockpit
    pxOut(ctx, -72, -72, 34, 22, '#f0c438', '#1c2028');
    px(ctx, -68, -68, 16, 8, '#fff6b2');
    // General Morden laughing in the open side command bay!!
    pxOut(ctx, -18, -74, 34, 30, '#161b26', '#0c0e14');
    // Morden sprite (beret, beard, crimson cape, laughing fists!)
    const laugh = Math.round(Math.sin(time * 16) * 1.5);
    pxOut(ctx, -6, -58 + laugh, 12, 14, '#3a4a38'); // trenchcoat
    px(ctx, -8, -56 + laugh, 16, 4, '#b82028'); // crimson sash
    pxOut(ctx, -5, -69 + laugh, 10, 10, '#eab88c'); // face
    px(ctx, -6, -63 + laugh, 12, 4, '#5e4632'); // mustache/beard
    px(ctx, -6, -72 + laugh, 13, 4, '#242c38'); // officer beret
    px(ctx, -1, -67 + laugh, 4, 2, '#101014'); // eyepatch!
    // Underslung Plasma Cannon + Twin Missile Pods
    pxOut(ctx, -62, -26, 42, 14, '#2a323e', '#10141c');
    pxOut(ctx, -74, -24, 14, 10, boss.laserCharge > 0 ? '#52f4ff' : '#d82828', '#141820');
    pxOut(ctx, 18, -26, 44, 14, '#5a3232', '#180c0c');
    // Exposed glowing central Mars-Tech Reactor
    pxOut(ctx, 26, -68, 28, 22, flash ? '#fff' : (pulse > 0.5 ? '#48f0ff' : '#1888c8'), '#0a1826');
    px(ctx, 32, -62, 16, 10, '#ffffff');
  }

  // Damage fire & billowing smoke on boss when < 50% HP!
  if (hpRatio < 0.55 && Math.floor(time * 10) % 2 === 0) {
    px(ctx, -40, -56, 14, 14, '#ff6818');
    px(ctx, -36, -52, 8, 8, '#ffe868');
  }
  if (hpRatio < 0.25) {
    px(ctx, 22, -72, 16, 16, '#ff5018');
    px(ctx, 26, -68, 8, 8, '#fff498');
  }

  ctx.restore();
}

// ==================== 8. PORTRAIT THUMBNAIL RENDERER FOR CHARACTER SELECT ====================
export function renderHeroPortrait(canvas, hero) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width, H = canvas.height;
  // Dramatic military steel background
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a384c');
  g.addColorStop(1, '#121822');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Subtle diagonal military stripes
  ctx.fillStyle = 'rgba(255,220,120,0.06)';
  for (let i = -H; i < W; i += 16) {
    ctx.fillRect(i, 0, 6, H);
  }
  ctx.save();
  ctx.scale(2.4, 2.4);
  drawHero(ctx, {
    hero, x: W / 4.8, y: H / 2.4 - 4, vx: 0, facing: 1, onGround: true,
    crouch: false, invuln: 0, fireAnim: 0, knifeTimer: 0,
    aimAngle: -0.15, weapon: hero.startWeapon,
  }, 0.2);
  ctx.restore();
}
