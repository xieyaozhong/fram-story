// METAL SLUG (越南大戰) — High-Detail 16-Bit NeoGeo Pixel-Art Sprite, 1.0x Ground & Painted Backdrop Renderer
// Loads 20 chroma-keyed transparent PNG sprites + 3 wide painted NeoGeo battlefields with instant white hit-flash masks!

export const HERO_ROSTER = [
  {
    id: 'marco',
    name: 'MARCO',
    zhName: '馬可 · 羅西',
    role: '全能突擊隊長',
    perk: '主武器火力 +15%、手槍射速極快',
    spriteKey: 'hero_marco',
    accent: '#ff5238',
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
    spriteKey: 'hero_tarma',
    accent: '#ffb638',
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
    spriteKey: 'hero_eri',
    accent: '#4ae088',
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
    spriteKey: 'hero_fio',
    accent: '#5ad4ff',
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

// ==================== ASSET REGISTRY & PRELOADER ====================
const ASSET_PATHS = {
  bg1: './assets/bg/bg1_jungle.jpg',
  bg2: './assets/bg/bg2_desert.jpg',
  bg3: './assets/bg/bg3_citadel.jpg',
  hero_marco: './assets/sprites/hero_marco.png',
  hero_tarma: './assets/sprites/hero_tarma.png',
  hero_eri: './assets/sprites/hero_eri.png',
  hero_fio: './assets/sprites/hero_fio.png',
  sv001: './assets/sprites/sv001.png',
  dicokka: './assets/sprites/dicokka.png',
  rshobu: './assets/sprites/rshobu.png',
  pow: './assets/sprites/pow.png',
  enemy_rifle: './assets/sprites/enemy_rifle.png',
  enemy_shield: './assets/sprites/enemy_shield.png',
  enemy_arab: './assets/sprites/enemy_arab.png',
  enemy_bazooka: './assets/sprites/enemy_bazooka.png',
  boss1: './assets/sprites/boss1.png',
  boss2: './assets/sprites/boss2.png',
  boss3: './assets/sprites/boss3.png',
  explosion: './assets/sprites/explosion.png',
  prop_crate: './assets/sprites/prop_crate.png',
  prop_barrel: './assets/sprites/prop_barrel.png',
  prop_sandbag: './assets/sprites/prop_sandbag.png',
  prop_tower: './assets/sprites/prop_tower.png',
};

export const SPRITES = {};
const WHITE_MASKS = {};
let preloadPromise = null;

function buildWhiteMask(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#fff8dc';
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function preloadMetalSlugAssets(onReady) {
  if (!preloadPromise) {
    const jobs = Object.entries(ASSET_PATHS).map(([key, url]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        SPRITES[key] = img;
        if (!key.startsWith('bg')) {
          try { WHITE_MASKS[key] = buildWhiteMask(img); } catch {}
        }
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    }));
    preloadPromise = Promise.all(jobs);
  }
  if (onReady) preloadPromise.then(onReady);
  return preloadPromise;
}

preloadMetalSlugAssets();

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

function drawSpriteCentered(ctx, key, targetH, flash = false, offsetX = 0, offsetY = 0) {
  const img = SPRITES[key];
  if (!img) return false;
  const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const h = targetH;
  const w = h * ratio;
  const src = flash && WHITE_MASKS[key] ? WHITE_MASKS[key] : img;
  ctx.drawImage(src, -w * 0.5 + offsetX, -h + offsetY, w, h);
  return true;
}

// ==================== 1. PAINTED 16-BIT NEOGEO RASTER SPLIT-SCROLL PARALLAX ====================
export function drawMissionBackground(ctx, missionId, camX, time, W, H, groundY) {
  const bgKey = missionId === 1 ? 'bg1' : (missionId === 2 ? 'bg2' : 'bg3');
  const bgImg = SPRITES[bgKey];

  if (bgImg) {
    // 1A. Authentic NeoGeo Raster Split-Scroll Parallax!
    // Upper sky/scenery (0 .. splitY) scrolls at 0.48x depth, while the hand-painted road/ground strip (splitY .. H)
    // scrolls at TRUE 1.0x world camera speed — preserving 100% painted NeoGeo detail with ZERO foot-sliding!
    const splitY = groundY - 6;
    const natW = bgImg.naturalWidth || 960;
    const natH = bgImg.naturalHeight || 540;
    const srcSplitY = Math.round((splitY / H) * natH);

    const drawMirroredBand = (scrollFactor, sy, sh, dy, dh) => {
      const tileW = W;
      const scroll = camX * scrollFactor;
      const firstTile = Math.floor(scroll / tileW);
      const offsetX = -(scroll - firstTile * tileW);
      for (let i = 0; i < 2; i++) {
        const tileIdx = firstTile + i;
        const drawX = Math.floor(offsetX + i * tileW);
        ctx.save();
        if (Math.abs(tileIdx) % 2 === 1) {
          ctx.translate(drawX + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(bgImg, 0, sy, natW, sh, 0, dy, tileW + 1, dh);
        } else {
          ctx.drawImage(bgImg, 0, sy, natW, sh, drawX, dy, tileW + 1, dh);
        }
        ctx.restore();
      }
    };

    // Upper parallax scenery (0.48x)
    drawMirroredBand(0.48, 0, srcSplitY + 8, 0, splitY + 4);
    // Lower hand-painted road & foreground grass (TRUE 1.0x world-locked!)
    drawMirroredBand(1.0, srcSplitY, natH - srcSplitY, splitY, H - splitY);

    // Subtle 8px soft ambient ground-horizon shadow seam blend between 0.48x & 1.0x bands
    const seamGrad = ctx.createLinearGradient(0, splitY - 4, 0, splitY + 7);
    seamGrad.addColorStop(0, 'rgba(14, 12, 10, 0)');
    seamGrad.addColorStop(0.5, 'rgba(14, 12, 10, 0.24)');
    seamGrad.addColorStop(1, 'rgba(14, 12, 10, 0)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, splitY - 4, W, 11);

    // 1B. Atmospheric Sunlight, Searchlights & Mist Depth Pass
    if (missionId === 1) {
      // Soft slanted tropical sunbeams
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = '#fff5c0';
      for (let i = 0; i < 3; i++) {
        const bx = ((i * 195 - camX * 0.22) % (W + 120) + (W + 120)) % (W + 120) - 60;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 36, 0);
        ctx.lineTo(bx - 30, groundY);
        ctx.lineTo(bx - 64, groundY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // Shimmering waterfall mist specks & jungle fireflies
      for (let i = 0; i < 16; i++) {
        const mx = ((i * 67 + time * 16 - camX * 0.3) % W + W) % W;
        const my = 96 + ((i * 29 + Math.sin(time * 2.2 + i) * 14) % 124);
        px(ctx, mx, my, 2, 2, i % 3 === 0 ? 'rgba(255, 248, 175, 0.5)' : 'rgba(225, 255, 244, 0.42)');
      }
    } else if (missionId === 2) {
      // Warm amber sunset horizon glow + blowing desert dust streaks
      const haze = ctx.createLinearGradient(0, groundY - 68, 0, groundY);
      haze.addColorStop(0, 'rgba(255, 168, 68, 0)');
      haze.addColorStop(1, 'rgba(255, 152, 58, 0.2)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, groundY - 68, W, 68);
      for (let i = 0; i < 18; i++) {
        const dx = W - ((time * 165 + i * 89) % (W + 50)) + 15;
        const dy = 52 + (i * 31) % (groundY - 60);
        px(ctx, dx, dy, 12 + (i % 3) * 4, 1, 'rgba(255, 232, 172, 0.36)');
      }
    } else {
      // Drifting Rebel Citadel anti-aircraft searchlight beams + layered snow blizzard!
      ctx.save();
      for (let s = 0; s < 2; s++) {
        const baseX = s === 0 ? 110 : 365;
        const sway = Math.sin(time * (0.65 + s * 0.25) + s * 2.1) * 90;
        const g = ctx.createLinearGradient(baseX, groundY, baseX + sway, 0);
        g.addColorStop(0, 'rgba(180, 235, 255, 0.14)');
        g.addColorStop(1, 'rgba(180, 235, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(baseX - 8, groundY);
        ctx.lineTo(baseX + 8, groundY);
        ctx.lineTo(baseX + sway + 48, 0);
        ctx.lineTo(baseX + sway - 48, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 46; i++) {
        const fast = i % 3 === 0;
        const sx = ((i * 53 - time * (fast ? 52 : 28) + Math.sin(time * 2 + i) * 12) % W + W) % W;
        const sy = (i * 31 + time * (fast ? 76 : 44)) % H;
        px(ctx, sx, sy, fast ? 2 : 1, fast ? 2 : 1, fast ? 'rgba(245, 252, 255, 0.82)' : 'rgba(210, 235, 255, 0.55)');
      }
    }

    // 1C. 1.0x WORLD-LOCKED NEOGEO GROUND ROAD STRIP (Eliminates parallax foot-sliding completely!)
    drawWorldLockedGround(ctx, missionId, camX, time, W, H, groundY);
    return;
  }

  // Fallback gradient while BG finishes loading (~50ms)
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#20384c');
  sky.addColorStop(0.82, '#4a6852');
  sky.addColorStop(1, '#2c2218');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
}

function drawWorldLockedGround(ctx, missionId, camX, time, W, H, groundY) {
  // Mission 1 Iconic Suspension Bridges (Beveled planks, steel pins & sagging parabolic rope cables!)
  if (missionId === 1) {
    for (const [bx1, bx2] of [[760, 1120], [1680, 1980]]) {
      const sx = Math.round(bx1 - camX);
      const sw = bx2 - bx1;
      if (sx + sw < 0 || sx > W) continue;
      // Dark underside shadow beneath wooden bridge deck
      ctx.fillStyle = 'rgba(12, 8, 4, 0.52)';
      ctx.fillRect(sx, groundY + 6, sw, 6);
      // Heavy timber beams + beveled planks
      pxOut(ctx, sx, groundY - 2, sw, 8, '#7a4a22', '#201006');
      for (let pxX = sx + 1; pxX < sx + sw - 2; pxX += 14) {
        px(ctx, pxX, groundY - 1, 12, 3, '#c98d4e');
        px(ctx, pxX, groundY + 2, 12, 2, '#9a6230');
        px(ctx, pxX + 2, groundY, 2, 1, '#4c2c12');
        px(ctx, pxX + 9, groundY, 2, 1, '#4c2c12');
      }
      // Vertical timber railing posts + parabolic sagging suspension ropes!
      const postStep = 60;
      const posts = [];
      for (let pxX = sx + 8; pxX <= sx + sw - 8; pxX += postStep) {
        posts.push(pxX);
        pxOut(ctx, pxX, groundY - 22, 5, 20, '#6e421e', '#1e1006');
        px(ctx, pxX + 1, groundY - 21, 2, 18, '#a46b38');
        px(ctx, pxX - 1, groundY - 23, 7, 2, '#4a2b12');
      }
      ctx.lineWidth = 1.6;
      for (let i = 0; i < posts.length - 1; i++) {
        const x0 = posts[i] + 2;
        const x1 = posts[i + 1] + 2;
        const xm = (x0 + x1) * 0.5;
        ctx.strokeStyle = '#281808';
        ctx.beginPath();
        ctx.moveTo(x0, groundY - 18);
        ctx.quadraticCurveTo(xm, groundY - 12, x1, groundY - 18);
        ctx.stroke();
        ctx.strokeStyle = '#e0b868';
        ctx.beginPath();
        ctx.moveTo(x0, groundY - 19);
        ctx.quadraticCurveTo(xm, groundY - 13, x1, groundY - 19);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(196, 152, 82, 0.72)';
        ctx.beginPath();
        ctx.moveTo(x0, groundY - 10);
        ctx.quadraticCurveTo(xm, groundY - 7, x1, groundY - 10);
        ctx.stroke();
      }
    }
  }
}

// ==================== 1B. DETAILED ELEVATED PLATFORMS ====================
export function drawPlatform(ctx, pl, missionId) {
  const x = Math.round(pl.x), y = Math.round(pl.y), w = Math.round(pl.w);
  // Under-shadow & steel side brackets
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(x + 2, y + 9, w - 4, 4);

  if (missionId === 3) {
    // Riveted icy steel girder platform
    pxOut(ctx, x, y, w, 9, '#4c627a', '#16202c');
    px(ctx, x + 1, y, w - 2, 3, '#dcf0ff'); // snow crust
    px(ctx, x + 1, y + 3, w - 2, 2, '#8aa6c2');
    for (let rx = x + 6; rx < x + w - 6; rx += 14) {
      px(ctx, rx, y + 6, 3, 2, '#243242');
      px(ctx, rx, y + 5, 2, 1, '#b8d4ec');
    }
  } else if (missionId === 2) {
    // Weathered canyon sandstone & riveted iron rail
    pxOut(ctx, x, y, w, 9, '#8c522c', '#261208');
    px(ctx, x + 1, y, w - 2, 3, '#e2a662');
    for (let rx = x + 10; rx < x + w - 6; rx += 18) {
      px(ctx, rx, y + 2, 2, 7, '#542c12');
    }
    px(ctx, x + 2, y + 6, w - 4, 2, '#5c3016');
  } else {
    // Jungle timber scaffold with planks & iron end caps
    pxOut(ctx, x, y, w, 9, '#7a4a22', '#201006');
    for (let rx = x + 1; rx < x + w - 2; rx += 12) {
      px(ctx, rx, y + 1, 10, 3, '#d09454');
      px(ctx, rx, y + 4, 10, 2, '#9a602e');
    }
    pxOut(ctx, x, y + 1, 4, 7, '#647282', '#1c2028');
    pxOut(ctx, x + w - 4, y + 1, 4, 7, '#647282', '#1c2028');
  }
}

// ==================== 2. HIGH-DETAIL HERO SPRITE (MARCO / TARMA / ERI / FIO) ====================
export function drawHero(ctx, p, time) {
  const h = p.hero;
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));

  // Classic Metal Slug Military Drop-In Parachute when respawning from above!
  if (p.parachuting) {
    ctx.save();
    const sway = Math.sin(time * 6) * 0.08;
    ctx.rotate(sway);
    // Taut parachute rigging lines
    ctx.strokeStyle = '#d8d2be';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-22, -64); ctx.lineTo(-5, -34);
    ctx.moveTo(-9, -66); ctx.lineTo(-2, -34);
    ctx.moveTo(9, -66); ctx.lineTo(2, -34);
    ctx.moveTo(22, -64); ctx.lineTo(5, -34);
    ctx.stroke();
    // Ribbed cream-olive NeoGeo canopy dome
    ctx.fillStyle = '#1c2218';
    ctx.beginPath();
    ctx.arc(0, -64, 25, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ede6cc';
    ctx.beginPath();
    ctx.arc(0, -64, 23, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6c8048';
    ctx.beginPath();
    ctx.arc(0, -64, 23, Math.PI + 0.55, Math.PI + 1.25);
    ctx.lineTo(0, -64);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -64, 23, -1.25, -0.55);
    ctx.lineTo(0, -64);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (p.facing < 0) ctx.scale(-1, 1);

  if (p.invuln > 0 && Math.floor(time * 22) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const running = Math.abs(p.vx) > 12 && p.onGround && !p.crouch;
  const idleBreath = (!running && p.onGround && !p.crouch) ? Math.sin(time * 4.6) * 0.65 : 0;
  const runBob = running ? Math.abs(Math.sin(time * 21)) * 3.5 : 0;
  const runTilt = running ? Math.sin(time * 21) * 0.07 : 0;
  const recoilX = p.fireAnim > 0 ? -2.4 : 0;

  // Ground contact shadow (shrinks gracefully as hero jumps higher!)
  if (p.onGround || p.y > 165) {
    const shScale = Math.max(0.35, 1 - Math.max(0, 232 - p.y) / 140);
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.ellipse(0, Math.max(0, 232 - p.y) > 4 && !p.onGround ? 0 : 0, 14 * shScale, 3.4 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(recoilX, -runBob - idleBreath);
  if (p.crouch) {
    ctx.scale(1.06, 0.76);
  } else if (!p.onGround) {
    ctx.rotate(p.vy < 0 ? -0.1 : 0.06);
  } else {
    ctx.rotate(runTilt);
  }
  if (Math.abs(p.aimAngle) > 0.35 && !p.crouch) {
    ctx.rotate(p.aimAngle * 0.16);
  }

  const drawn = drawSpriteCentered(ctx, h.spriteKey, 45, false, 2, 2);
  if (!drawn) {
    pxOut(ctx, -8, -36, 16, 36, '#d83828');
  }
  ctx.restore();

  // Dynamic Muzzle Starburst Flash & Steel Knife Slash Arc
  const ty = p.crouch ? -15 : (-22 - runBob);
  if (p.knifeTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(10, ty, 22, -1.32, 1.2);
    ctx.stroke();
    ctx.strokeStyle = '#7ee8ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(8, ty, 16, -1.2, 1.08);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, ty - 2, 5, 4);
    ctx.restore();
  } else if (p.fireAnim > 0.025) {
    ctx.save();
    ctx.translate(5, ty);
    ctx.rotate(p.aimAngle);
    const col = p.weapon === 'L' ? '#52f4ff' : (p.weapon === 'F' ? '#ff7818' : (p.weapon === 'S' ? '#ff9628' : '#ffe868'));
    const len = p.weapon === 'S' ? 16 : (p.weapon === 'H' ? 12 : 9);
    const rad = p.weapon === 'S' ? 8 : 5;
    // Starburst outer spikes
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(14, -rad * 0.9);
    ctx.lineTo(14 + len * 1.4, 0);
    ctx.lineTo(14, rad * 0.9);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(21, 0, len * 0.85, rad * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bright incandescent white core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(19, 0, len * 0.45, rad * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ==================== 3. HIGH-DETAIL SV-001 METAL SLUG TANK ====================
export function drawMetalSlug(ctx, tank, time, nearPlayer = false) {
  ctx.save();
  ctx.translate(Math.round(tank.x), Math.round(tank.y));

  // Subtle boarding invitation glow beneath parked SV-001 when player is nearby
  if (nearPlayer && !tank.occupied && !tank.selfDestruct) {
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(time * 9) * 0.14;
    ctx.fillStyle = '#68f0ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (tank.facing < 0) ctx.scale(-1, 1);

  const moving = Math.abs(tank.vx) > 8;
  const bounce = tank.onGround
    ? (moving ? Math.sin(time * 26) * 1.9 : Math.sin(time * 6) * 0.55) + (tank.crouch ? 5 : 0)
    : -2;
  const recoil = tank.cannonRecoil > 0 ? -4.5 : 0;

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 35, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(recoil, bounce);
  if (tank.crouch) ctx.scale(1.04, 0.87);
  const flash = tank.invuln > 0.7;
  drawSpriteCentered(ctx, 'sv001', 55, flash, 0, 2);

  // Rotating side-mounted Vulcan Gatling barrel indicator when occupied!
  if (tank.occupied) {
    ctx.save();
    ctx.translate(10, -24);
    ctx.rotate(tank.vulcanAngle || 0);
    pxOut(ctx, 2, -2, 13, 4, '#92a4b8', '#141820');
    px(ctx, 4, -1, 9, 1, '#e6f2ff');
    if (tank.vulcanFlash > 0) {
      ctx.fillStyle = '#ffe868';
      ctx.beginPath();
      ctx.ellipse(20, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(17, 0, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // Main AP Cannon Muzzle Blast!
  if (tank.cannonRecoil > 0.11) {
    ctx.fillStyle = '#ff7818';
    ctx.beginPath();
    ctx.arc(36, -32 + bounce, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8b8';
    ctx.beginPath();
    ctx.arc(33, -32 + bounce, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Self-Destruct Flaming Slug Attack Aura or Low-HP Damage Flame!
  if (tank.selfDestruct) {
    drawExplosionSprite(ctx, -6, -26, 48, 0.82);
  } else if (tank.hp <= 1 && Math.floor(time * 10) % 2 === 0) {
    drawExplosionSprite(ctx, -4, -40, 24, 0.86);
  }

  ctx.restore();
}

// ==================== 4. HIGH-DETAIL BEARDED P.O.W. PRISONER ====================
export function drawPOW(ctx, pow, time) {
  ctx.save();
  ctx.translate(Math.round(pow.x), Math.round(pow.y));
  if (pow.facing > 0) ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = pow.state === 'flee' ? Math.abs(Math.sin(time * 22)) * 3.8 : 0;
  const tilt = pow.state === 'flee' ? Math.sin(time * 22) * 0.11 : (pow.state === 'tied' ? Math.sin(time * 5 + pow.id) * 0.03 : 0);
  ctx.save();
  ctx.translate(0, -bob);
  if (pow.state === 'tied') {
    ctx.scale(0.95, 0.92);
    ctx.rotate(tilt);
  } else {
    ctx.rotate(tilt);
  }
  drawSpriteCentered(ctx, 'pow', 42, false, 0, 2);
  if (pow.state === 'tied') {
    pxOut(ctx, -11, -24, 22, 3, '#dfb054', '#38240c');
    pxOut(ctx, -11, -17, 22, 3, '#c49238', '#38240c');
    // Tiny floating "HELP!" indicator blinking subtly when player gets close
    if (Math.floor(time * 3 + pow.id) % 3 === 0) {
      ctx.save();
      if (pow.facing > 0) ctx.scale(-1, 1);
      pxOut(ctx, -11, -50, 22, 9, '#fff7dc', '#181410');
      ctx.fillStyle = '#c82018';
      ctx.font = '900 6.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HELP', 0, -43);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.restore();
}

// ==================== 5. HIGH-DETAIL REBEL ARMY (SOLDIERS, TANKS, HELICOPTER) ====================
export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));
  if (e.facing > 0) ctx.scale(-1, 1);

  const flash = e.hitFlash > 0;
  const walkBob = (!e.isVehicle && Math.abs(e.vx) > 8) ? Math.abs(Math.sin(time * 16 + e.seed)) * 2.5 : 0;
  const walkTilt = (!e.isVehicle && Math.abs(e.vx) > 8) ? Math.sin(time * 16 + e.seed) * 0.065 : 0;

  if (e.kind === 'rshobu') {
    const hover = Math.sin(time * 9 + e.seed) * 3;
    ctx.translate(0, Math.round(hover));
    drawSpriteCentered(ctx, 'rshobu', 52, flash, 0, 8);
    if (Math.floor(time * 34) % 2 === 0) {
      px(ctx, -34, -41, 68, 2, 'rgba(235, 246, 255, 0.58)');
    }
    if (e.hp < e.maxHp * 0.45 && Math.floor(time * 10) % 2 === 0) {
      drawExplosionSprite(ctx, 8, -22, 18, 0.8);
    }
  } else if (e.isVehicle) {
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const rumble = Math.abs(e.vx) > 5 ? Math.sin(time * 22 + e.seed) * 1.2 : 0;
    ctx.translate(0, rumble);
    if (e.kind === 'sarubia') {
      ctx.save();
      ctx.scale(0.88, 1.06);
      drawSpriteCentered(ctx, 'dicokka', 52, flash, 0, 2);
      ctx.restore();
    } else if (e.kind === 'guntruck') {
      ctx.save();
      ctx.scale(1.08, 0.88);
      drawSpriteCentered(ctx, 'dicokka', 50, flash, 0, 2);
      ctx.restore();
    } else {
      drawSpriteCentered(ctx, 'dicokka', 54, flash, 0, 2);
    }
    if (e.hp < e.maxHp * 0.45 && Math.floor(time * 11) % 2 === 0) {
      drawExplosionSprite(ctx, 6, -30, 20, 0.82);
    }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -walkBob);
    ctx.rotate(walkTilt);
    const key = e.kind === 'shield' ? 'enemy_shield'
      : e.kind === 'arab' ? 'enemy_arab'
      : e.kind === 'bazooka' ? 'enemy_bazooka'
      : 'enemy_rifle';
    if (e.kind === 'commando') {
      ctx.filter = 'hue-rotate(120deg) saturate(1.25) brightness(1.08)';
    }
    drawSpriteCentered(ctx, key, 43, flash, 0, 2);
    ctx.filter = 'none';
    ctx.restore();

    if (e.alertTimer > 0) {
      pxOut(ctx, -2, -55, 4, 8, '#ffe644', '#220a08');
      pxOut(ctx, -2, -45, 4, 3, '#ffe644', '#220a08');
    }
  }

  ctx.restore();
}

// ==================== 5B. KNOCKED-BACK REBEL DEATH RAGDOLL & FLYING DEBRIS ====================
export function drawCorpse(ctx, c) {
  ctx.save();
  const alpha = Math.max(0, Math.min(1, c.life * 2.2));
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(c.x), Math.round(c.y - 16));
  ctx.rotate(c.rot);
  if (c.facing > 0) ctx.scale(-1, 1);
  if (c.commando) ctx.filter = 'hue-rotate(120deg) saturate(1.25) brightness(1.08)';
  const flash = c.life > c.maxLife - 0.1;
  drawSpriteCentered(ctx, c.spriteKey, 40, flash, 0, 20);
  ctx.filter = 'none';
  ctx.restore();
}

export function drawDebris(ctx, d) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, d.life * 2.4));
  ctx.translate(Math.round(d.x), Math.round(d.y));
  ctx.rotate(d.rot);
  if (d.kind === 'wood') {
    pxOut(ctx, -d.w * 0.5, -d.h * 0.5, d.w, d.h, '#b47438', '#261408');
    px(ctx, -d.w * 0.5 + 1, -d.h * 0.5 + 1, Math.max(1, d.w - 2), 1, '#e6b26a');
  } else {
    pxOut(ctx, -d.w * 0.5, -d.h * 0.5, d.w, d.h, d.color || '#6a7888', '#141820');
    px(ctx, -d.w * 0.5 + 1, -d.h * 0.5 + 1, Math.max(1, d.w - 2), 1, '#d2e2f2');
  }
  ctx.restore();
}

// ==================== 6. HIGH-DETAIL 16-BIT DESTRUCTIBLE PROPS & NEOGEO PICKUPS ====================
export function drawProp(ctx, prop, time = 0) {
  ctx.save();
  const shakeX = prop.hitFlash > 0 ? Math.sin(time * 90) * 1.8 : 0;
  ctx.translate(Math.round(prop.x + shakeX), Math.round(prop.y));
  const flash = prop.hitFlash > 0;

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 0, prop.w * 0.56, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const spec = {
    crate:   { key: 'prop_crate',   h: 31, oy: 2 },
    barrel:  { key: 'prop_barrel',  h: 33, oy: 2 },
    sandbag: { key: 'prop_sandbag', h: 22, oy: 2 },
    tower:   { key: 'prop_tower',   h: 94, oy: 3 },
  }[prop.kind];

  if (!spec || !drawSpriteCentered(ctx, spec.key, spec.h, flash, 0, spec.oy)) {
    pxOut(ctx, -14, -26, 28, 26, flash ? '#fff' : '#b47638', '#2a1608');
  }

  // Danger spark on damaged explosive fuel barrel!
  if (prop.kind === 'barrel' && prop.hp < 4 && Math.floor(time * 16) % 2 === 0) {
    drawExplosionSprite(ctx, 2, -28, 14, 0.88);
  }
  ctx.restore();
}

export function drawPickup(ctx, it, time) {
  ctx.save();
  const bob = Math.sin(time * 7 + it.x) * 2.6;
  ctx.translate(Math.round(it.x), Math.round(it.y + bob));

  // Ground shadow beneath floating pickup
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, -bob, 10, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (it.kind === 'weapon') {
    const m = WEAPON_META[it.weapon] || WEAPON_META.H;
    // Soft glowing weapon-colored aura
    ctx.save();
    ctx.globalAlpha = 0.24 + Math.sin(time * 10) * 0.1;
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(0, -11, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // NeoGeo riveted steel military badge plaque!
    pxOut(ctx, -12, -22, 24, 22, '#9aa8b8', '#12141c');
    px(ctx, -11, -21, 22, 2, '#eef6ff'); // top steel bevel
    px(ctx, -11, -2, 22, 2, '#4a5666'); // bottom bevel
    px(ctx, -9, -19, 18, 16, '#181c28');
    // 4 tiny corner steel rivets
    px(ctx, -11, -20, 2, 2, '#3a424e'); px(ctx, 9, -20, 2, 2, '#3a424e');
    px(ctx, -11, -3, 2, 2, '#3a424e');  px(ctx, 9, -3, 2, 2, '#3a424e');

    // Traveling specular metallic sheen sweep
    const sweep = ((time * 36 + it.x) % 44) - 16;
    if (sweep > -10 && sweep < 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(Math.round(sweep) - 2, -19, 4, 16);
    }

    ctx.font = '900 13px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0e0c12';
    ctx.fillText(m.code, 1, -10);
    ctx.fillStyle = m.color;
    ctx.fillText(m.code, 0, -11);
  } else if (it.kind === 'bomb') {
    pxOut(ctx, -12, -19, 24, 19, '#3e5c30', '#121c0e');
    px(ctx, -11, -18, 22, 4, '#8ec262');
    px(ctx, -11, -14, 22, 1, '#26381c');
    px(ctx, -11, -3, 22, 2, '#24361a');
    ctx.fillStyle = '#141c0e';
    ctx.font = '900 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOMB', 1, -5.5);
    ctx.fillStyle = '#ffe868';
    ctx.fillText('BOMB', 0, -6.5);
  } else if (it.kind === 'meat') {
    // Classic NeoGeo juicy roast drumstick
    pxOut(ctx, -11, -15, 17, 12, '#be4c24', '#2c0e06');
    px(ctx, -9, -14, 11, 4, '#f49a5c');
    px(ctx, -7, -13, 5, 2, '#ffe0b4');
    pxOut(ctx, 5, -12, 8, 5, '#f8f4e8', '#3c3024');
    pxOut(ctx, 11, -14, 3, 9, '#f8f4e8', '#3c3024');
  } else {
    // Spinning Golden NeoGeo Medal with crimson ribbon & sparkle
    pxOut(ctx, -4, -22, 8, 6, '#d62828', '#380a0a');
    px(ctx, -1, -21, 2, 5, '#ffe862');
    const spin = Math.max(3, Math.round(Math.abs(Math.cos(time * 8 + it.x)) * 13));
    pxOut(ctx, -spin / 2, -16, spin, 14, '#ffd838', '#4c2c06');
    px(ctx, -spin / 4, -14, Math.max(1, spin / 2), 9, '#fff8b8');
    if (Math.floor(time * 10 + it.x) % 4 === 0) {
      px(ctx, 5, -18, 3, 1, '#ffffff');
      px(ctx, 6, -19, 1, 3, '#ffffff');
    }
  }
  ctx.restore();
}

// ==================== 7. THREE COLOSSAL HIGH-DETAIL MECHANICAL BOSSES ====================
export function drawBoss(ctx, boss, time) {
  ctx.save();
  ctx.translate(Math.round(boss.x), Math.round(boss.y));
  const flash = boss.hitFlash > 0;
  const hpRatio = Math.max(0, boss.hp / boss.maxHp);

  if (boss.missionId === 3) {
    const hover = Math.sin(time * 4.5) * 6;
    ctx.translate(0, Math.round(hover));
    drawSpriteCentered(ctx, 'boss3', 132, flash, 0, 12);
    if (Math.floor(time * 38) % 2 === 0) {
      px(ctx, -68, -112, 136, 2, 'rgba(225, 244, 255, 0.58)');
    }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 80, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const rumble = Math.sin(time * 18) * 1.2;
    ctx.translate(0, rumble);
    drawSpriteCentered(ctx, boss.missionId === 1 ? 'boss1' : 'boss2', 138, flash, 0, 4);
  }

  // Telegraph Attack Charge Glint (so players can read & dodge Boss special attacks!)
  if (boss.telegraph > 0) {
    const tx = boss.missionId === 3 ? -66 : (boss.missionId === 1 ? -86 : -76);
    const ty = boss.missionId === 3 ? -14 : (boss.missionId === 1 ? -40 : -96);
    const r = 7 + Math.sin(time * 45) * 4;
    ctx.fillStyle = boss.missionId === 3 ? 'rgba(72, 244, 255, 0.85)' : 'rgba(255, 132, 32, 0.88)';
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(tx, ty, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fiery battle-damage blasts flickering on heavily damaged boss hull!
  if (hpRatio < 0.6 && Math.floor(time * 9) % 2 === 0) {
    drawExplosionSprite(ctx, -28, -58, 34, 0.85);
  }
  if (hpRatio < 0.28) {
    drawExplosionSprite(ctx, 24, -76, 40, 0.9);
  }

  ctx.restore();
}

// ==================== 8. ICONIC NEOGEO FIREBALL EXPLOSION SPRITE ====================
export function drawExplosionSprite(ctx, x, y, size, alpha = 1) {
  const img = SPRITES.explosion;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  if (img) {
    ctx.drawImage(img, Math.round(x - size * 0.5), Math.round(y - size * 0.5), Math.round(size), Math.round(size));
  } else {
    ctx.fillStyle = '#ff8820';
    ctx.beginPath();
    ctx.arc(Math.round(x), Math.round(y), size * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ==================== 9. FULL-COLOR 16-BIT HERO SELECT PORTRAITS ====================
export function renderHeroPortrait(canvas, hero) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width, H = canvas.height;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#34465c');
  g.addColorStop(1, '#121824');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Subtle diagonal tactical stripes
  ctx.fillStyle = 'rgba(255,224,108,0.08)';
  for (let i = -H; i < W; i += 14) ctx.fillRect(i, 0, 5, H);
  // Hero color top accent strip
  ctx.fillStyle = hero.accent || '#ffe052';
  ctx.fillRect(0, 0, W, 3);

  const img = SPRITES[hero.spriteKey];
  if (img) {
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const dh = H - 8;
    const dw = dh * ratio;
    ctx.drawImage(img, (W - dw) * 0.5, H - dh - 2, dw, dh);
  }
}
