// METAL SLUG (越南大戰) — High-Detail 16-Bit NeoGeo Pixel-Art Sprite & Painted Backdrop Renderer
// Loads 16 chroma-keyed transparent PNG sprites + 3 wide painted NeoGeo battlefields with instant white hit-flash masks!

export const HERO_ROSTER = [
  {
    id: 'marco',
    name: 'MARCO',
    zhName: '馬可 · 羅西',
    role: '全能突擊隊長',
    perk: '主武器火力 +15%、手槍射速極快',
    spriteKey: 'hero_marco',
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

// Kick off preload immediately on module import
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

// Draw sprite bottom-centered at (0, 0) with aspect ratio preserved + optional crisp white hit-flash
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

// ==================== 1. PAINTED 16-BIT NEOGEO PARALLAX BATTLEFIELDS ====================
export function drawMissionBackground(ctx, missionId, camX, time, W, H, groundY) {
  const bgKey = missionId === 1 ? 'bg1' : (missionId === 2 ? 'bg2' : 'bg3');
  const bgImg = SPRITES[bgKey];

  if (bgImg) {
    // Seamless mirrored parallax scroll of our 16-bit NeoGeo painted battlefield!
    const tileW = W;
    const scroll = camX * 0.58;
    const firstTile = Math.floor(scroll / tileW);
    const offsetX = -(scroll - firstTile * tileW);

    for (let i = 0; i < 2; i++) {
      const tileIdx = firstTile + i;
      const drawX = Math.floor(offsetX + i * tileW);
      ctx.save();
      if (Math.abs(tileIdx) % 2 === 1) {
        ctx.translate(drawX + tileW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, tileW + 1, H);
      } else {
        ctx.drawImage(bgImg, drawX, 0, tileW + 1, H);
      }
      ctx.restore();
    }

    // Subtle atmospheric ground contrast line & animated ambient weather!
    if (missionId === 1) {
      // Shimmering jungle fireflies / waterfall mist specks
      for (let i = 0; i < 12; i++) {
        const mx = ((i * 67 + time * 18) % W);
        const my = 110 + ((i * 29 + Math.sin(time * 2 + i) * 14) % 110);
        px(ctx, mx, my, 2, 2, 'rgba(225, 255, 240, 0.42)');
      }
      // Subtle wooden suspension bridge railing markers over Mission 1 bridge spans
      for (const [bx1, bx2] of [[760, 1120], [1680, 1980]]) {
        const sx = Math.round(bx1 - camX);
        const sw = bx2 - bx1;
        if (sx + sw < 0 || sx > W) continue;
        pxOut(ctx, sx, groundY - 1, sw, 7, '#8e5a2c', '#241408');
        for (let pxX = sx; pxX < sx + sw; pxX += 14) {
          px(ctx, pxX, groundY, 11, 3, '#c4864a');
        }
        for (let pxX = sx + 8; pxX < sx + sw; pxX += 56) {
          pxOut(ctx, pxX, groundY - 20, 4, 19, '#724622', '#201208');
        }
        ctx.strokeStyle = 'rgba(214, 174, 102, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx, groundY - 17);
        ctx.lineTo(sx + sw, groundY - 17);
        ctx.stroke();
      }
    } else if (missionId === 2) {
      // Golden desert dust streaks drifting across sunset canyon
      for (let i = 0; i < 16; i++) {
        const dx = W - ((time * 155 + i * 89) % (W + 40)) + 10;
        const dy = 56 + (i * 31) % (groundY - 64);
        px(ctx, dx, dy, 10, 1, 'rgba(255, 232, 172, 0.35)');
      }
    } else {
      // Drifting arctic blizzard snowflakes across Morden's Citadel!
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 53 - time * 32 + Math.sin(time * 2 + i) * 14) % W + W) % W;
        const sy = (i * 31 + time * 58) % H;
        px(ctx, sx, sy, 2, 2, 'rgba(235, 248, 255, 0.72)');
      }
    }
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

// ==================== 2. HIGH-DETAIL HERO SPRITE (MARCO / TARMA / ERI / FIO) ====================
export function drawHero(ctx, p, time) {
  const h = p.hero;
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));
  if (p.facing < 0) ctx.scale(-1, 1);

  if (p.invuln > 0 && Math.floor(time * 22) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const running = Math.abs(p.vx) > 12 && p.onGround && !p.crouch;
  const runBob = running ? Math.abs(Math.sin(time * 20)) * 3.5 : 0;
  const runTilt = running ? Math.sin(time * 20) * 0.065 : 0;
  const recoilX = p.fireAnim > 0 ? -2.2 : 0;

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(recoilX, -runBob);
  if (p.crouch) {
    ctx.scale(1.06, 0.76);
  } else if (!p.onGround) {
    ctx.rotate(-0.08);
  } else {
    ctx.rotate(runTilt);
  }
  // Slight upward/downward aim lean so aiming up & shooting down feels ultra-responsive!
  if (Math.abs(p.aimAngle) > 0.35 && !p.crouch) {
    ctx.rotate(p.aimAngle * 0.16);
  }

  const drawn = drawSpriteCentered(ctx, h.spriteKey, 45, false, 2, 2);
  if (!drawn) {
    pxOut(ctx, -8, -36, 16, 36, '#d83828');
  }
  ctx.restore();

  // Dynamic Muzzle Flash & Weapon Energy Glow (tracks exact 8-way aimAngle!)
  const ty = p.crouch ? -15 : (-22 - runBob);
  if (p.knifeTimer > 0) {
    // Blazing Steel Combat Knife Slash Arc!
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(10, ty, 20, -1.25, 1.15);
    ctx.stroke();
    ctx.strokeStyle = '#7ee8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, ty, 15, -1.15, 1.05);
    ctx.stroke();
  } else if (p.fireAnim > 0.03) {
    ctx.save();
    ctx.translate(4, ty);
    ctx.rotate(p.aimAngle);
    const col = p.weapon === 'L' ? '#52f4ff' : (p.weapon === 'F' ? '#ff7818' : '#ffe868');
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(22, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(19, 0, 5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ==================== 3. HIGH-DETAIL SV-001 METAL SLUG TANK ====================
export function drawMetalSlug(ctx, tank, time) {
  ctx.save();
  ctx.translate(Math.round(tank.x), Math.round(tank.y));
  if (tank.facing < 0) ctx.scale(-1, 1);

  const moving = Math.abs(tank.vx) > 8;
  const bounce = tank.onGround
    ? (moving ? Math.sin(time * 24) * 1.8 : Math.sin(time * 6) * 0.6) + (tank.crouch ? 5 : 0)
    : -2;
  const recoil = tank.cannonRecoil > 0 ? -4 : 0;

  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(recoil, bounce);
  if (tank.crouch) ctx.scale(1.04, 0.88);
  const flash = tank.invuln > 0.7;
  drawSpriteCentered(ctx, 'sv001', 54, flash, 0, 2);
  ctx.restore();

  // Main Cannon Muzzle Blast!
  if (tank.cannonRecoil > 0.12) {
    ctx.fillStyle = '#ff7818';
    ctx.beginPath();
    ctx.arc(36, -32 + bounce, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8b8';
    ctx.beginPath();
    ctx.arc(33, -32 + bounce, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vulcan Gatling Aim Flash
  if (tank.vulcanFlash > 0) {
    ctx.save();
    ctx.translate(10, -24 + bounce);
    ctx.rotate(tank.vulcanAngle || 0);
    ctx.fillStyle = '#ffe868';
    ctx.beginPath();
    ctx.ellipse(18, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Self-Destruct Flaming Slug Attack Aura!
  if (tank.selfDestruct) {
    drawExplosionSprite(ctx, -6, -26, 46, 0.78);
  } else if (tank.hp <= 1 && Math.floor(time * 10) % 2 === 0) {
    drawExplosionSprite(ctx, -4, -40, 22, 0.85);
  }

  ctx.restore();
}

// ==================== 4. HIGH-DETAIL BEARDED P.O.W. PRISONER ====================
export function drawPOW(ctx, pow, time) {
  ctx.save();
  ctx.translate(Math.round(pow.x), Math.round(pow.y));
  if (pow.facing > 0) ctx.scale(-1, 1); // pow.png faces slightly left; mirror when facing right

  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = pow.state === 'flee' ? Math.abs(Math.sin(time * 20)) * 3.5 : 0;
  const tilt = pow.state === 'flee' ? Math.sin(time * 20) * 0.1 : 0;
  ctx.save();
  ctx.translate(0, -bob);
  if (pow.state === 'tied') {
    ctx.scale(0.95, 0.92);
  } else {
    ctx.rotate(tilt);
  }
  drawSpriteCentered(ctx, 'pow', 42, false, 0, 2);
  if (pow.state === 'tied') {
    // Thick yellow-tan prisoner ropes bound across chest & arms!
    pxOut(ctx, -11, -24, 22, 3, '#dfb054', '#38240c');
    pxOut(ctx, -11, -17, 22, 3, '#c49238', '#38240c');
  }
  ctx.restore();
  ctx.restore();
}

// ==================== 5. HIGH-DETAIL REBEL ARMY (SOLDIERS, TANKS, HELICOPTER) ====================
export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));
  // All enemy sprites in assets/sprites/ are drawn FACING LEFT!
  // So mirror horizontally ONLY when e.facing > 0!
  if (e.facing > 0) ctx.scale(-1, 1);

  const flash = e.hitFlash > 0;
  const walkBob = (!e.isVehicle && Math.abs(e.vx) > 8) ? Math.abs(Math.sin(time * 16 + e.seed)) * 2.5 : 0;
  const walkTilt = (!e.isVehicle && Math.abs(e.vx) > 8) ? Math.sin(time * 16 + e.seed) * 0.06 : 0;

  if (e.kind === 'rshobu') {
    const hover = Math.sin(time * 9 + e.seed) * 3;
    ctx.translate(0, Math.round(hover));
    drawSpriteCentered(ctx, 'rshobu', 52, flash, 0, 8);
    // Shimmering rotor motion line
    if (Math.floor(time * 32) % 2 === 0) {
      px(ctx, -32, -41, 64, 2, 'rgba(235, 246, 255, 0.55)');
    }
  } else if (e.isVehicle) {
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const rumble = Math.abs(e.vx) > 5 ? Math.sin(time * 22 + e.seed) * 1.2 : 0;
    ctx.translate(0, rumble);
    if (e.kind === 'sarubia') {
      // Slightly taller olive armored rolling-bomb tank variant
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
      // Elite arctic commando (cool steel-blue hue shift on rifleman!)
      ctx.filter = 'hue-rotate(120deg) saturate(1.25) brightness(1.08)';
    }
    drawSpriteCentered(ctx, key, 43, flash, 0, 2);
    ctx.filter = 'none';
    ctx.restore();

    // Comical NeoGeo yellow `!` panic exclamation when first alerted!
    if (e.alertTimer > 0) {
      pxOut(ctx, -2, -55, 4, 8, '#ffe644', '#220a08');
      pxOut(ctx, -2, -45, 4, 3, '#ffe644', '#220a08');
    }
  }

  ctx.restore();
}

// ==================== 6. DESTRUCTIBLE SCENERY & ITEM CRATES ====================
export function drawProp(ctx, prop) {
  ctx.save();
  ctx.translate(Math.round(prop.x), Math.round(prop.y));
  const flash = prop.hitFlash > 0;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-prop.w * 0.45, -2, prop.w * 0.9, 4);

  if (prop.kind === 'crate') {
    pxOut(ctx, -14, -26, 28, 26, flash ? '#fff' : '#b47638', '#2a1608');
    px(ctx, -12, -24, 24, 4, '#e2ac64');
    px(ctx, -12, -16, 24, 2, '#7c4c1e');
    px(ctx, -12, -8, 24, 2, '#7c4c1e');
    ctx.strokeStyle = '#683b14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, -23); ctx.lineTo(11, -3);
    ctx.moveTo(11, -23); ctx.lineTo(-11, -3);
    ctx.stroke();
    px(ctx, -13, -25, 4, 4, '#8490a0'); px(ctx, 9, -25, 4, 4, '#8490a0');
    px(ctx, -13, -5, 4, 4, '#8490a0'); px(ctx, 9, -5, 4, 4, '#8490a0');
  } else if (prop.kind === 'barrel') {
    pxOut(ctx, -10, -28, 20, 28, flash ? '#fff' : '#c82626', '#2c0808');
    px(ctx, -8, -26, 4, 24, '#f66c56');
    px(ctx, 5, -26, 4, 24, '#841414');
    px(ctx, -11, -21, 22, 3, '#ecc236');
    px(ctx, -11, -9, 22, 3, '#ecc236');
    px(ctx, -3, -17, 6, 6, '#ffe458');
    px(ctx, -1, -16, 2, 3, '#220808');
  } else if (prop.kind === 'tower') {
    pxOut(ctx, -22, -74, 6, 74, '#6e421c', '#201208');
    pxOut(ctx, 16, -74, 6, 74, '#6e421c', '#201208');
    pxOut(ctx, -28, -50, 56, 7, flash ? '#fff' : '#965c2c', '#241408');
    pxOut(ctx, -30, -82, 60, 10, flash ? '#fff' : '#b27238', '#241408');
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
  const bob = Math.sin(time * 7 + it.x) * 2.5;
  ctx.translate(Math.round(it.x), Math.round(it.y + bob));

  if (it.kind === 'weapon') {
    const m = WEAPON_META[it.weapon] || WEAPON_META.H;
    pxOut(ctx, -11, -21, 22, 21, '#d8bc6c', '#141218');
    px(ctx, -9, -19, 18, 17, '#1b1d28');
    ctx.fillStyle = m.color;
    ctx.font = '900 13px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.code, 0, -10);
  } else if (it.kind === 'bomb') {
    pxOut(ctx, -11, -18, 22, 18, '#3f5a32', '#141e10');
    px(ctx, -9, -16, 18, 4, '#88b45e');
    ctx.fillStyle = '#ffe868';
    ctx.font = '900 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOMB', 0, -6);
  } else if (it.kind === 'meat') {
    pxOut(ctx, -10, -14, 16, 11, '#c8582c', '#2c1008');
    px(ctx, -7, -12, 8, 4, '#f09256');
    pxOut(ctx, 5, -11, 7, 5, '#f8f4e8', '#3c3024');
  } else {
    const spin = Math.max(3, Math.round(Math.abs(Math.cos(time * 8 + it.x)) * 12));
    pxOut(ctx, -spin / 2, -16, spin, 14, '#ffd838', '#4c2c06');
    px(ctx, -spin / 4, -14, Math.max(1, spin / 2), 8, '#fff8b8');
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
    // Shimmering twin top rotors
    if (Math.floor(time * 38) % 2 === 0) {
      px(ctx, -68, -112, 136, 2, 'rgba(225, 244, 255, 0.55)');
    }
  } else {
    // Massive ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 78, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const rumble = Math.sin(time * 18) * 1.2;
    ctx.translate(0, rumble);
    drawSpriteCentered(ctx, boss.missionId === 1 ? 'boss1' : 'boss2', 138, flash, 0, 4);
  }

  // Fiery damage explosions flickering on damaged boss hull!
  if (hpRatio < 0.55 && Math.floor(time * 9) % 2 === 0) {
    drawExplosionSprite(ctx, -28, -58, 34, 0.85);
  }
  if (hpRatio < 0.25) {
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
  g.addColorStop(1, '#141a26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,224,108,0.08)';
  for (let i = -H; i < W; i += 14) ctx.fillRect(i, 0, 5, H);

  const img = SPRITES[hero.spriteKey];
  if (img) {
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const dh = H - 8;
    const dw = dh * ratio;
    ctx.drawImage(img, (W - dw) * 0.5, H - dh - 3, dw, dh);
  }
}
