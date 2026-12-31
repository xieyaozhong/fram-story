// METAL SLUG (越南大戰) — High-Detail 16-Bit NeoGeo Pixel-Art Sprite, 2-Part Articulated Stride & Raster Split-Scroll Renderer
// Loads 24 chroma-keyed transparent PNG sprites + 3 wide painted NeoGeo battlefields with instant white hit-flash masks!

export const HERO_ROSTER = [
  {
    id: 'marco',
    name: 'MARCO',
    zhName: '馬可 · 羅西',
    role: '全能突擊隊長',
    perk: 'MS6：手槍 2 倍火力、連射極快、全槍傷 +15%',
    spriteKey: 'hero_marco',
    accent: '#ff5238',
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 10,
    dmgMult: 1.15,
    pistolDmgMult: 2.0,
    tankArmorBonus: 0,
  },
  {
    id: 'tarma',
    name: 'TARMA',
    zhName: '塔爾馬 · 羅賓',
    role: '戰車王牌技師',
    perk: 'MS6：載具裝甲 +2、載具火力 +30%、抗彈減傷',
    spriteKey: 'hero_tarma',
    accent: '#ffb638',
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 10,
    dmgMult: 1.05,
    slugDmgMult: 1.3,
    tankArmorBonus: 2,
  },
  {
    id: 'eri',
    name: 'ERI',
    zhName: '英里 · 笠本',
    role: '爆破特攻專家',
    perk: 'MS6：開局手榴彈 ×20、單次雙雷連投、爆破 +30%',
    spriteKey: 'hero_eri',
    accent: '#4ae088',
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 20,
    dmgMult: 1.0,
    bombMult: 1.3,
    twinGrenade: true,
    tankArmorBonus: 0,
  },
  {
    id: 'fio',
    name: 'FIO',
    zhName: '菲奧 · 傑爾密',
    role: '重機槍支援手',
    perk: 'MS6：開局自帶 [H] 重機槍、武器補彈量 +50%！',
    spriteKey: 'hero_fio',
    accent: '#5ad4ff',
    startWeapon: 'H',
    startAmmo: 200,
    startBombs: 10,
    dmgMult: 1.0,
    ammoBonus: 1.5,
    tankArmorBonus: 0,
  },
  {
    id: 'ralf',
    name: 'RALF',
    zhName: '拉爾夫 · 瓊斯',
    role: '怒隊硬漢突擊',
    perk: 'MS6：每命硬漢鋼體抗 1 擊 ＋ 機砲拳(近戰破甲)',
    spriteKey: 'hero_ralf',
    accent: '#e8382c',
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 10,
    dmgMult: 1.1,
    toughShield: true,
    meleeKind: 'vulcan_punch',
    tankArmorBonus: 0,
  },
  {
    id: 'clark',
    name: 'CLARK',
    zhName: '克拉克 · 史提爾',
    role: '怒隊摔技專家',
    perk: 'MS6：阿根廷背摔(摔飛敵兵清場) ＋ 連擊分數 ×1.5',
    spriteKey: 'hero_clark',
    accent: '#3c94ff',
    startWeapon: 'pistol',
    startAmmo: Infinity,
    startBombs: 10,
    dmgMult: 1.05,
    meleeKind: 'backbreaker',
    comboScoreMult: 1.5,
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
  C: { code: 'C', name: 'ENEMY CHASER', zh: '追蹤飛彈', color: '#ff64d8', accent: '#fff0a8', callout: 'ENEMY CHASER!' },
  I: { code: 'I', name: 'IRON LIZARD', zh: '自走地雷車', color: '#a8e858', accent: '#fff488', callout: 'IRON LIZARD!' },
  D: { code: 'D', name: 'DROP SHOT', zh: '彈跳地雷槍', color: '#ffa842', accent: '#fff2a0', callout: 'DROP SHOT!' },
  G: { code: 'G', name: 'SUPER GRENADE', zh: '超級榴彈砲', color: '#ff5252', accent: '#ffe668', callout: 'SUPER GRENADE!' },
};

// ==================== ASSET REGISTRY & PRELOADER ====================
const ASSET_PATHS = {
  bg1: './assets/bg/bg1_jungle.jpg?v=hd8',
  bg2_city: './assets/bg/bg2_city.jpg?v=hd8',
  bg3_snow: './assets/bg/bg3_snow.jpg?v=hd8',
  bg2: './assets/bg/bg2_desert.jpg?v=hd8',
  bg5_metropolis: './assets/bg/bg5_metropolis.jpg?v=hd8',
  bg3: './assets/bg/bg3_citadel.jpg?v=hd8',
  bg7_pyramid: './assets/bg/bg7_pyramid.jpg?v=hd8',
  bg8_mothership: './assets/bg/bg8_mothership.jpg?v=hd8',
  bg9_zombie: './assets/bg/bg9_zombie.jpg?v=hd8',
  bg10_space: './assets/bg/bg10_space.jpg?v=hd8',
  bg11_temple: './assets/bg/bg11_temple.jpg?v=hd8',
  bg12_hive: './assets/bg/bg12_hive.jpg?v=hd8',
  hero_marco: './assets/sprites/hero_marco.png',
  hero_tarma: './assets/sprites/hero_tarma.png',
  hero_eri: './assets/sprites/hero_eri.png',
  hero_fio: './assets/sprites/hero_fio.png',
  hero_ralf: './assets/sprites/hero_ralf.png',
  hero_clark: './assets/sprites/hero_clark.png',
  pow_rumi: './assets/sprites/pow_rumi.png',
  sv001: './assets/sprites/sv001.png',
  slug_camel: './assets/sprites/slug_camel.png',
  slug_noid: './assets/sprites/slug_noid.png',
  slug_astro: './assets/sprites/slug_astro.png',
  dicokka: './assets/sprites/dicokka.png',
  enemy_sarubia: './assets/sprites/enemy_sarubia.png',
  enemy_guntruck: './assets/sprites/enemy_guntruck.png',
  rshobu: './assets/sprites/rshobu.png',
  pow: './assets/sprites/pow.png',
  pow_tied: './assets/sprites/pow_tied.png',
  plat_jungle: './assets/sprites/plat_jungle.png',
  plat_city: './assets/sprites/plat_city.png',
  plat_desert: './assets/sprites/plat_desert.png',
  plat_metropolis: './assets/sprites/plat_metropolis.png',
  plat_citadel: './assets/sprites/plat_citadel.png',
  plat_pyramid: './assets/sprites/plat_pyramid.png',
  plat_alien: './assets/sprites/plat_alien.png',
  plat_temple: './assets/sprites/plat_temple.png',
  enemy_rifle: './assets/sprites/enemy_rifle.png',
  enemy_shield: './assets/sprites/enemy_shield.png',
  enemy_arab: './assets/sprites/enemy_arab.png',
  enemy_bazooka: './assets/sprites/enemy_bazooka.png',
  enemy_commando: './assets/sprites/enemy_commando.png',
  enemy_officer: './assets/sprites/enemy_officer.png',
  enemy_mummy: './assets/sprites/enemy_mummy.png',
  enemy_mars: './assets/sprites/enemy_mars.png',
  enemy_zombie: './assets/sprites/enemy_zombie.png',
  enemy_invader: './assets/sprites/enemy_invader.png',
  boss1: './assets/sprites/boss1.png',
  boss_riberts: './assets/sprites/boss_riberts.png',
  boss_tanioh: './assets/sprites/boss_tanioh.png',
  boss2: './assets/sprites/boss2.png',
  boss_walker: './assets/sprites/boss_walker.png',
  boss_allen: './assets/sprites/boss_allen.png',
  boss3: './assets/sprites/boss3.png',
  boss_aeshi: './assets/sprites/boss_aeshi.png',
  boss_ufo: './assets/sprites/boss_ufo.png',
  boss_hermit: './assets/sprites/boss_hermit.png',
  boss_rootmars: './assets/sprites/boss_rootmars.png',
  boss_avatar: './assets/sprites/boss_avatar.png',
  boss_queen: './assets/sprites/boss_queen.png',
  explosion: './assets/sprites/explosion.png',
  prop_crate: './assets/sprites/prop_crate.png',
  prop_barrel: './assets/sprites/prop_barrel.png',
  prop_sandbag: './assets/sprites/prop_sandbag.png',
  prop_tower: './assets/sprites/prop_tower.png',
};

// ==================== 2-PART NEOGEO ARTICULATED WALK/RUN/CROUCH/JUMP RIGS ====================
const CHAR_RIGS = {
  hero_marco:     { waist: 0.64, hipX: -5.2, pants: '#74663f', pantsHi: '#948652', pantsLo: '#4a3d24', boot: '#524028', bootHi: '#745e3c', thighW: 5.2, shinW: 4.4 },
  hero_tarma:     { waist: 0.64, hipX: -5.8, pants: '#5e6232', pantsHi: '#787c42', pantsLo: '#383d1e', boot: '#2e2a28', bootHi: '#4a4642', thighW: 5.3, shinW: 4.5 },
  hero_eri:       { waist: 0.69, hipX: -3.2, pants: '#c4a66a', pantsHi: '#e0c488', pantsLo: '#7e6234', boot: '#644c2e', bootHi: '#8a6c44', skin: '#f2be8a', skinLo: '#c98e5e', thighW: 4.4, shinW: 3.7 },
  hero_fio:       { waist: 0.64, hipX: -3.8, pants: '#426880', pantsHi: '#5a869e', pantsLo: '#264054', boot: '#56442e', bootHi: '#786244', thighW: 4.6, shinW: 3.9 },
  hero_ralf:      { waist: 0.64, hipX: -5.8, pants: '#4c545e', pantsHi: '#687280', pantsLo: '#2c323a', boot: '#2a2826', bootHi: '#4a4644', thighW: 5.3, shinW: 4.5 },
  hero_clark:     { waist: 0.64, hipX: -5.8, pants: '#38568a', pantsHi: '#5276b2', pantsLo: '#20345a', boot: '#2a2826', bootHi: '#4a4644', thighW: 5.3, shinW: 4.5 },
  pow_rumi:       { waist: 0.69, hipX: 2.0,  pants: '#c4a66a', pantsHi: '#e0c488', pantsLo: '#7e6234', boot: '#644c2e', bootHi: '#8a6c44', skin: '#f2be8a', skinLo: '#c98e5e', thighW: 4.3, shinW: 3.6 },
  enemy_rifle:    { waist: 0.64, hipX: 5.8,  pants: '#5b6633', pantsHi: '#768244', pantsLo: '#353c1e', boot: '#2e2e2a', bootHi: '#4a463c', thighW: 4.9, shinW: 4.2 },
  enemy_shield:   { waist: 0.78, hipX: 4.0,  pants: '#5b6633', pantsHi: '#748042', pantsLo: '#363d1e', boot: '#3c4022', bootHi: '#565a34', thighW: 4.6, shinW: 4.0, shortLegs: true },
  enemy_arab:     { waist: 0.64, hipX: 1.5,  pants: '#c4a66a', pantsHi: '#e4cc92', pantsLo: '#7c5d32', boot: '#644626', bootHi: '#8a663a', thighW: 5.2, shinW: 4.2 },
  enemy_bazooka:  { waist: 0.64, hipX: 6.2,  pants: '#494a30', pantsHi: '#626442', pantsLo: '#2c2d1c', boot: '#2e2a26', bootHi: '#4a453c', thighW: 5.0, shinW: 4.2 },
  enemy_commando: { waist: 0.64, hipX: 4.5,  pants: '#c2d2dc', pantsHi: '#edf5fa', pantsLo: '#6e8292', boot: '#3d4c54', bootHi: '#647680', kneePad: '#4c5b68', thighW: 5.0, shinW: 4.2 },
  enemy_officer:  { waist: 0.66, hipX: 5.4,  pants: '#64602e', pantsHi: '#7c783e', pantsLo: '#3e3d1e', boot: '#422e1e', bootHi: '#624630', thighW: 4.8, shinW: 4.0 },
  enemy_mummy:    { waist: 0.62, hipX: 3.0,  pants: '#d2c098', pantsHi: '#f0e2be', pantsLo: '#8c7a56', boot: '#a6946e', bootHi: '#d4c49c', thighW: 4.6, shinW: 3.9 },
  enemy_zombie:   { waist: 0.64, hipX: 4.0,  pants: '#5c663a', pantsHi: '#7a844e', pantsLo: '#384024', boot: '#4a3622', bootHi: '#6e5234', thighW: 4.8, shinW: 4.1 },
  enemy_invader:  { waist: 0.66, hipX: 2.0,  pants: '#683878', pantsHi: '#9656a8', pantsLo: '#3e1e4c', boot: '#482258', bootHi: '#7c4290', thighW: 4.8, shinW: 3.8 },
  boss_allen:     { waist: 0.61, hipX: 10.5, pants: '#646838', pantsHi: '#888e52', pantsLo: '#3c4022', boot: '#4c3e2e', bootHi: '#725e46', thighW: 6.4, shinW: 5.4 },
  pow:            { waist: 0.76, hipX: 0.0,  pants: '#455e72', pantsHi: '#628096', pantsLo: '#283d4c', boot: '#b8b2a4', bootHi: '#eef0ec', skin: '#e8aa72', skinLo: '#b87a48', thighW: 3.6, shinW: 3.0, shortLegs: true },
};

export const SPRITES = {};
const WHITE_MASKS = {};
const LOAD_PROMISES = Object.create(null);
let corePreloadPromise = null;
let idleTrickleStarted = false;

// Build white hit-flash mask lazily on first hit (zero startup canvas stutter!)
function getWhiteMask(key) {
  if (WHITE_MASKS[key]) return WHITE_MASKS[key];
  const img = SPRITES[key];
  if (!img || key.startsWith('bg')) return null;
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff8dc';
    g.fillRect(0, 0, c.width, c.height);
    WHITE_MASKS[key] = c;
    return c;
  } catch {
    return null;
  }
}

function loadSpriteKey(key) {
  if (!key || !ASSET_PATHS[key]) return Promise.resolve(null);
  if (SPRITES[key]) return Promise.resolve(SPRITES[key]);
  if (LOAD_PROMISES[key]) return LOAD_PROMISES[key];
  LOAD_PROMISES[key] = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      SPRITES[key] = img;
      resolve(img);
    };
    img.onerror = () => {
      delete LOAD_PROMISES[key];
      resolve(null);
    };
    img.src = ASSET_PATHS[key];
  });
  return LOAD_PROMISES[key];
}

function startIdleTrickle() {
  if (idleTrickleStarted) return;
  idleTrickleStarted = true;
  const rest = Object.keys(ASSET_PATHS);
  let idx = 0;
  const step = () => {
    while (idx < rest.length && (SPRITES[rest[idx]] || LOAD_PROMISES[rest[idx]])) idx++;
    if (idx >= rest.length) return;
    loadSpriteKey(rest[idx++]).finally(() => {
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        window.requestIdleCallback(step, { timeout: 400 });
      } else {
        setTimeout(step, 90);
      }
    });
  };
  setTimeout(step, 600);
}

// Immediately stream ONLY the assets needed for a specific mission (zero startup hang!)
export function preloadMissionAssets(mission) {
  if (!mission) return Promise.resolve();
  const keys = new Set(['explosion', 'pow', 'pow_tied', 'pow_rumi', 'prop_crate', 'prop_barrel', 'prop_sandbag', 'prop_tower']);
  if (mission.bgKey) keys.add(mission.bgKey);
  if (mission.platKey) keys.add(mission.platKey);
  if (mission.bossSprite) keys.add(mission.bossSprite);
  if (mission.minibossX) keys.add('boss_allen');
  const slugMap = { sv001: 'sv001', camel: 'slug_camel', slugnoid: 'slug_noid', astro: 'slug_astro' };
  keys.add(slugMap[mission.slugKind || 'sv001'] || 'sv001');
  if (mission.zones) {
    for (const z of mission.zones) {
      if (z.bgKey) keys.add(z.bgKey);
      if (z.platKey) keys.add(z.platKey);
    }
  }
  if (mission.routeFork?.altBgKey) keys.add(mission.routeFork.altBgKey);
  const enemySpriteMap = {
    rifleman: 'enemy_rifle', shield: 'enemy_shield', arab: 'enemy_arab', bazooka: 'enemy_bazooka',
    commando: 'enemy_commando', officer: 'enemy_officer', mummy: 'enemy_mummy', mars: 'enemy_mars',
    zombie: 'enemy_zombie', invader: 'enemy_invader', guntruck: 'enemy_guntruck', sarubia: 'enemy_sarubia',
    dicokka: 'dicokka', rshobu: 'rshobu',
  };
  for (const w of (mission.spawns || [])) {
    for (const e of (w.enemies || [])) {
      if (enemySpriteMap[e.kind]) keys.add(enemySpriteMap[e.kind]);
    }
  }
  if (mission.chase?.kind === 'hermit_chase') keys.add('boss_hermit');
  if (mission.chase?.kind === 'convoy_chase') keys.add('dicokka');
  if (mission.chase?.kind === 'chopper_chase') keys.add('rshobu');
  return Promise.all([...keys].map(loadSpriteKey));
}

export function preloadMetalSlugAssets(onReady) {
  if (!corePreloadPromise) {
    // Priority Boot Bundle: 6 Heroes + Mission 1 essentials (~16 files) -> instant crisp start!
    const bootKeys = [
      'hero_marco', 'hero_tarma', 'hero_eri', 'hero_fio', 'hero_ralf', 'hero_clark',
      'bg1', 'sv001', 'explosion', 'pow', 'pow_tied', 'plat_jungle',
      'prop_crate', 'prop_barrel', 'prop_sandbag', 'prop_tower',
      'enemy_rifle', 'enemy_shield', 'enemy_bazooka', 'dicokka', 'rshobu', 'boss1',
    ];
    corePreloadPromise = Promise.all(bootKeys.map(loadSpriteKey)).then((res) => {
      startIdleTrickle();
      return res;
    });
  }
  if (onReady) corePreloadPromise.then(onReady);
  return corePreloadPromise;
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
  const src = (flash && getWhiteMask(key)) || img;
  ctx.drawImage(src, -w * 0.5 + offsetX, -h + offsetY, w, h);
  return true;
}

// Draw crisp dark-outlined 2-joint pixel leg (hip -> knee -> ankle + combat boot!)
function drawPixelLeg(ctx, hipX, hipY, thighAng, kneeBend, L1, L2, rig, fwd, isBack, flash) {
  const kx = hipX + Math.sin(thighAng) * L1;
  const ky = hipY + Math.cos(thighAng) * L1;
  let ax = kx + Math.sin(thighAng + kneeBend) * L2;
  let ay = ky + Math.cos(thighAng + kneeBend) * L2;
  // Softly plant boot sole above ground line y = -2.2
  if (ay > -2.2) {
    ay = -2.2;
  }

  const outlineCol = flash ? '#fff8dc' : '#141218';
  const thighCol = flash ? '#fff8dc' : (isBack ? rig.pantsLo : rig.pants);
  const thighHi = flash ? '#fff8dc' : (isBack ? rig.pants : rig.pantsHi);
  const shinCol = flash ? '#fff8dc' : (rig.skin ? (isBack ? rig.skinLo : rig.skin) : thighCol);
  const bootCol = flash ? '#fff8dc' : (isBack ? '#201c1a' : rig.boot);
  const bootHi = flash ? '#fff8dc' : (isBack ? rig.boot : rig.bootHi);

  const drawLimbSeg = (x0, y0, x1, y1, width, fill, hi) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = width + 2.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    ctx.strokeStyle = fill;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    if (hi && !flash) {
      ctx.strokeStyle = hi;
      ctx.lineWidth = Math.max(1.2, width * 0.34);
      ctx.beginPath();
      ctx.moveTo(x0 + fwd * 0.6, y0 - 0.3);
      ctx.lineTo(x1 + fwd * 0.6, y1 - 0.3);
      ctx.stroke();
    }
  };

  // Thigh segment
  drawLimbSeg(hipX, hipY, kx, ky, rig.thighW, thighCol, thighHi);
  // Shin / calf segment
  drawLimbSeg(kx, ky, ax, ay, rig.shinW, shinCol, rig.skin ? null : thighHi);

  // Kneepad accent (Arctic Commando!)
  if (rig.kneePad && !flash) {
    ctx.fillStyle = outlineCol;
    ctx.beginPath();
    ctx.arc(kx + fwd * 0.8, ky, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isBack ? '#34404a' : rig.kneePad;
    ctx.beginPath();
    ctx.arc(kx + fwd * 0.8, ky, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chunky NeoGeo Pixel Combat Boot at ankle (oriented forward along stride!)
  const bootTilt = (thighAng + kneeBend) * 0.28;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-bootTilt);
  ctx.fillStyle = outlineCol;
  ctx.fillRect(fwd > 0 ? -2.8 : -5.6, -2.2, 8.4, 5.2);
  ctx.fillStyle = bootCol;
  ctx.fillRect(fwd > 0 ? -2.0 : -4.8, -1.4, 6.8, 3.6);
  if (!flash) {
    // Lighter toe cap & dark boot tread sole
    ctx.fillStyle = bootHi;
    ctx.fillRect(fwd > 0 ? 1.2 : -4.6, -1.2, 3.2, 1.7);
    ctx.fillStyle = '#141216';
    ctx.fillRect(fwd > 0 ? -2.0 : -4.8, 1.4, 6.8, 1.0);
  }
  ctx.restore();
}

// Draw full 2-part Metal Slug character:
// - Standing idle -> 100% untouched original sprite + gentle breathing
// - Running / Crouching / Jumping -> Articulated 2-joint pixel legs + seamlessly mounted Upper Torso slice!
function drawArticulatedChar(ctx, key, targetH, opts) {
  const {
    fwd = 1,            // +1 if sprite faces RIGHT (heroes), -1 if sprite faces LEFT (enemies/POW)
    mode = 'idle',      // 'idle' | 'run' | 'crouch' | 'jump'
    walkPhase = 0,      // distance-driven stride phase in radians
    aimTilt = 0,        // upper torso aim rotation
    recoilX = 0,        // gunshot kickback along -fwd
    flash = false,      // white hit-flash silhouette
    offsetX = 0,
    offsetY = 2,
    breath = 0,
  } = opts;

  const img = SPRITES[key];
  const rig = CHAR_RIGS[key];
  if (!img) return false;
  const src = (flash && getWhiteMask(key)) || img;
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const ratio = natW / Math.max(1, natH);
  const w = targetH * ratio;
  const h = targetH;

  // Standing idle -> crisp untouched full sprite with subtle idle breathing & upper lean!
  if (!rig || mode === 'idle') {
    ctx.save();
    ctx.translate(recoilX, -breath);
    if (Math.abs(aimTilt) > 0.01) ctx.rotate(aimTilt);
    ctx.drawImage(src, -w * 0.5 + offsetX, -h + offsetY, w, h);
    ctx.restore();
    return true;
  }

  const waist = rig.waist;
  const upperH = h * waist;
  const legZoneH = h * (1 - waist);
  const baseHipY = -legZoneH + offsetY;
  const hipX = rig.hipX + offsetX;
  const L1 = rig.shortLegs ? Math.max(4.6, legZoneH * 0.52) : Math.max(6.8, legZoneH * 0.54);
  const L2 = rig.shortLegs ? Math.max(4.4, legZoneH * 0.48) : Math.max(6.4, legZoneH * 0.49);

  let hipY = baseHipY;
  let torsoLean = 0;
  let bThigh = 0, bKnee = 0, fThigh = 0, fKnee = 0;

  if (mode === 'run') {
    // Classic snappy Metal Slug 8-phase high-knee sprint stride!
    const bounce = Math.abs(Math.cos(walkPhase)) * (rig.shortLegs ? 1.8 : 2.6);
    hipY = baseHipY - bounce;
    torsoLean = fwd * (0.075 + Math.sin(walkPhase * 2) * 0.025);

    const calcStride = (ph) => {
      const s = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));
      const th = fwd * (s * (rig.shortLegs ? 0.68 : 0.88) + 0.1);
      const kn = -fwd * (0.24 + lift * 0.92 + Math.max(0, -s) * 0.54);
      return [th, kn];
    };
    [bThigh, bKnee] = calcStride(walkPhase + Math.PI);
    [fThigh, fKnee] = calcStride(walkPhase);
  } else if (mode === 'crouch') {
    // Tactical Metal Slug low crouch & commando shuffle crawl!
    const shuffle = Math.sin(walkPhase * 1.15);
    const crawl = Math.abs(walkPhase) > 0.001 ? shuffle : 0;
    hipY = baseHipY + (rig.shortLegs ? 3.5 : 5.8) - Math.abs(crawl) * 0.9;
    torsoLean = fwd * 0.05;
    // Front leg planted forward with sharp bent knee, back leg tucked low behind
    fThigh = fwd * (0.98 + crawl * 0.24);
    fKnee = -fwd * (1.28 + crawl * 0.15);
    bThigh = -fwd * (0.45 - crawl * 0.26);
    bKnee = -fwd * (0.95 + crawl * 0.15);
  } else {
    // Iconic Metal Slug mid-air tucked-knee jump silhouette!
    hipY = baseHipY - 2.2;
    torsoLean = -fwd * 0.06;
    fThigh = fwd * 1.02;
    fKnee = -fwd * 1.38;
    bThigh = -fwd * 0.48;
    bKnee = -fwd * 0.72;
  }

  // 1. Back leg (slightly darker depth tone)
  drawPixelLeg(ctx, hipX - fwd * 1.4, hipY + 1.0, bThigh, bKnee, L1, L2, rig, fwd, true, flash);
  // 1B. Solid pelvis bridge behind belt so widest sprint splits never show a waist gap!
  if (!rig.shortLegs) {
    pxOut(ctx, hipX - 4.2, hipY - 1.2, 8.4, 3.8, flash ? '#fff8dc' : rig.pantsLo, flash ? '#fff8dc' : '#141218');
  }
  // 2. Front leg (full vivid palette + knee/boot highlights)
  drawPixelLeg(ctx, hipX + fwd * 1.0, hipY + 0.8, fThigh, fKnee, L1, L2, rig, fwd, false, flash);

  // 3. Upper Torso Slice (0 .. waist + tiny 2.5px belt overlap so waist is 100% seamless!)
  const overlapPx = 2.4;
  const srcCutH = Math.min(natH, Math.round(natH * waist) + 5);
  const dstCutH = upperH + overlapPx;

  ctx.save();
  ctx.translate(hipX + recoilX, hipY + 1.5);
  ctx.rotate(torsoLean + aimTilt);
  ctx.drawImage(
    src,
    0, 0, natW, srcCutH,
    -w * 0.5 + offsetX - hipX, -dstCutH + 1.5, w, dstCutH,
  );
  ctx.restore();
  return true;
}

// ==================== 0B. REAL ARTICULATED WALKING MECH, CAMEL, HERMIT CRAB & SPINNING TREADS ====================
// Bipedal Armored Mech Walking (Slugnoid Player Mech + Iron Strider Walker Boss!)
function drawArticulatedMech(ctx, key, targetH, opts) {
  const {
    fwd = 1,
    mode = 'idle',
    walkPhase = 0,
    waist = 0.62,
    hipX = -2,
    flash = false,
    palette = { mid: '#748ea8', hi: '#a6bed4', lo: '#46586c', joint: '#323e4c', foot: '#3c4a5c' },
    scaleFoot = 1.0,
    offsetY = 2,
  } = opts;
  const img = SPRITES[key];
  if (!img) return false;
  const src = (flash && getWhiteMask(key)) || img;
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const w = targetH * (natW / Math.max(1, natH));
  const h = targetH;

  if (mode === 'idle') {
    ctx.drawImage(src, -w * 0.5, -h + offsetY, w, h);
    return true;
  }

  const upperH = h * waist;
  const legZoneH = h * (1 - waist);
  const baseHipY = -legZoneH + offsetY;
  const L1 = legZoneH * 0.56;
  const L2 = legZoneH * 0.52;
  const thighW = Math.max(5.5, targetH * 0.11);
  const shinW = Math.max(5.0, targetH * 0.10);

  let hipY = baseHipY;
  let torsoRock = 0;
  let bTh = 0, bKn = 0, fTh = 0, fKn = 0;

  if (mode === 'run') {
    const bounce = Math.abs(Math.cos(walkPhase)) * (targetH * 0.055);
    hipY = baseHipY - bounce;
    torsoRock = fwd * (0.05 + Math.sin(walkPhase * 2) * 0.032);
    const calcMechStride = (ph) => {
      const s = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));
      return [fwd * (s * 0.72 + 0.08), -fwd * (0.32 + lift * 0.85 + Math.max(0, -s) * 0.42)];
    };
    [bTh, bKn] = calcMechStride(walkPhase + Math.PI);
    [fTh, fKn] = calcMechStride(walkPhase);
  } else if (mode === 'crouch') {
    hipY = baseHipY + targetH * 0.1;
    fTh = fwd * 0.92; fKn = -fwd * 1.38;
    bTh = -fwd * 0.55; bKn = -fwd * 1.1;
  } else {
    // Mid-air mech jet-jump tucked legs!
    hipY = baseHipY - 3;
    torsoRock = -fwd * 0.07;
    fTh = fwd * 0.85; fKn = -fwd * 1.25;
    bTh = -fwd * 0.45; bKn = -fwd * 0.85;
  }

  const drawMechLeg = (hx, hy, th, kn, isBack) => {
    const kx = hx + Math.sin(th) * L1;
    const ky = hy + Math.cos(th) * L1;
    let ax = kx + Math.sin(th + kn) * L2;
    let ay = ky + Math.cos(th + kn) * L2;
    if (ay > -3 * scaleFoot) ay = -3 * scaleFoot;

    const out = flash ? '#fff8dc' : '#12161e';
    const col = flash ? '#fff8dc' : (isBack ? palette.lo : palette.mid);
    const hi = flash ? '#fff8dc' : (isBack ? palette.mid : palette.hi);
    const seg = (x0, y0, x1, y1, lw) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = out; ctx.lineWidth = lw + 2.6;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (!flash) {
        ctx.strokeStyle = hi; ctx.lineWidth = Math.max(1.5, lw * 0.34);
        ctx.beginPath(); ctx.moveTo(x0 + fwd * 0.8, y0 - 0.5); ctx.lineTo(x1 + fwd * 0.8, y1 - 0.5); ctx.stroke();
      }
    };
    seg(hx, hy, kx, ky, thighW);
    seg(kx, ky, ax, ay, shinW);
    // Hydraulic knee piston hub!
    ctx.fillStyle = out;
    ctx.beginPath(); ctx.arc(kx, ky, thighW * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? '#fff8dc' : palette.joint;
    ctx.beginPath(); ctx.arc(kx, ky, thighW * 0.38, 0, Math.PI * 2); ctx.fill();
    if (!flash) {
      ctx.fillStyle = hi;
      ctx.beginPath(); ctx.arc(kx + fwd * 0.6, ky - 0.6, thighW * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    // Armored Heavy Iron Mech Footpad + Toe Claws!
    const fw = 12 * scaleFoot, fh = 5.2 * scaleFoot;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.fillStyle = out;
    ctx.fillRect(fwd > 0 ? -fw * 0.35 - 1 : -fw * 0.65 - 1, -fh * 0.45 - 1, fw + 2, fh + 2);
    ctx.fillStyle = flash ? '#fff8dc' : (isBack ? palette.lo : palette.foot);
    ctx.fillRect(fwd > 0 ? -fw * 0.35 : -fw * 0.65, -fh * 0.45, fw, fh);
    if (!flash) {
      ctx.fillStyle = hi;
      ctx.fillRect(fwd > 0 ? 0 : -fw * 0.55, -fh * 0.35, fw * 0.45, fh * 0.4);
    }
    ctx.restore();
  };

  const legSpread = targetH * 0.12;
  drawMechLeg(hipX - fwd * legSpread, hipY + 1, bTh, bKn, true);
  // Solid armored pelvis block behind hips
  pxOut(ctx, hipX - legSpread - 4, hipY - 3, legSpread * 2 + 8, 6, flash ? '#fff8dc' : palette.lo, flash ? '#fff8dc' : '#12161e');
  drawMechLeg(hipX + fwd * legSpread * 0.6, hipY + 1, fTh, fKn, false);

  const srcCutH = Math.min(natH, Math.round(natH * waist) + 5);
  const dstCutH = upperH + 3;
  ctx.save();
  ctx.translate(hipX, hipY + 2);
  ctx.rotate(torsoRock);
  ctx.drawImage(src, 0, 0, natW, srcCutH, -w * 0.5 - hipX, -dstCutH + 2, w, dstCutH);
  ctx.restore();
  return true;
}

// 4-Legged Articulated Galloping Camel Slug!
function drawArticulatedCamel(ctx, key, targetH, opts) {
  const { mode = 'idle', walkPhase = 0, flash = false, offsetY = 2 } = opts;
  const img = SPRITES[key];
  if (!img) return false;
  const src = (flash && getWhiteMask(key)) || img;
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const w = targetH * (natW / Math.max(1, natH));
  const h = targetH;

  if (mode === 'idle') {
    ctx.drawImage(src, -w * 0.5, -h + offsetY, w, h);
    return true;
  }

  const waist = 0.67;
  const upperH = h * waist;
  const legZoneH = h * (1 - waist);
  const baseHipY = -legZoneH + offsetY;
  const L1 = legZoneH * 0.54, L2 = legZoneH * 0.5;
  const bounce = mode === 'run' ? Math.abs(Math.sin(walkPhase)) * 2.8 : (mode === 'crouch' ? -4 : 2);
  const hipY = baseHipY - bounce;
  const pitch = mode === 'run' ? Math.cos(walkPhase) * 0.06 : (mode === 'jump' ? -0.14 : 0);

  const drawCamelLeg = (hx, hy, ph, isBack, isFrontPair) => {
    let th, kn;
    if (mode === 'jump') {
      th = isFrontPair ? 0.68 : -0.58;
      kn = isFrontPair ? -0.82 : 0.45;
    } else if (mode === 'crouch') {
      th = isFrontPair ? 0.85 : -0.78;
      kn = isFrontPair ? -1.3 : 1.15;
    } else {
      const s = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));
      th = s * 0.72;
      kn = (isFrontPair ? -1 : 0.55) * (0.2 + lift * 0.75);
    }
    const kx = hx + Math.sin(th) * L1;
    const ky = hy + Math.cos(th) * L1;
    let ax = kx + Math.sin(th + kn) * L2;
    let ay = ky + Math.cos(th + kn) * L2;
    if (ay > -2) ay = -2;
    const out = flash ? '#fff8dc' : '#24180c';
    const col = flash ? '#fff8dc' : (isBack ? '#9e743c' : '#d6ae68');
    const hi = flash ? '#fff8dc' : '#f2d08e';
    const seg = (x0, y0, x1, y1, lw) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = out; ctx.lineWidth = lw + 2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (!flash && !isBack) {
        ctx.strokeStyle = hi; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x0 + 0.5, y0); ctx.lineTo(x1 + 0.5, y1); ctx.stroke();
      }
    };
    seg(hx, hy, kx, ky, 4.0);
    seg(kx, ky, ax, ay, 3.2);
    // Split camel hoof pad
    pxOut(ctx, ax - 2.6, ay - 1.2, 5.6, 3.0, flash ? '#fff8dc' : '#583c1c', out);
  };

  // Authentic 4-beat gallop leg ordering: Back-Rear -> Back-Front -> Near-Rear -> Near-Front!
  drawCamelLeg(-18, hipY + 1, walkPhase + Math.PI * 0.85, true, false);
  drawCamelLeg(8, hipY + 1, walkPhase + Math.PI * 1.45, true, true);
  drawCamelLeg(-14, hipY + 1, walkPhase, false, false);
  drawCamelLeg(12, hipY + 1, walkPhase + Math.PI * 0.55, false, true);

  const srcCutH = Math.min(natH, Math.round(natH * waist) + 5);
  const dstCutH = upperH + 3;
  ctx.save();
  ctx.translate(0, hipY + 2);
  ctx.rotate(pitch);
  ctx.drawImage(src, 0, 0, natW, srcCutH, -w * 0.5, -dstCutH + 2, w, dstCutH);
  ctx.restore();
  return true;
}

// 6-Legged Scuttling Huge Hermit Crab-Tank Dreadnought!
function drawArticulatedHermit(ctx, key, targetH, walkPhase, flash) {
  const img = SPRITES[key];
  if (!img) return false;
  const src = (flash && getWhiteMask(key)) || img;
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const w = targetH * (natW / Math.max(1, natH));
  const h = targetH;
  const waist = 0.74;
  const upperH = h * waist;
  const legZoneH = h * (1 - waist);
  const hipY = -legZoneH + 4;
  const out = flash ? '#fff8dc' : '#1e0a06';

  // 6 segmented scuttling crimson-orange armored crab legs rippling in hexapod wave!
  const anchors = [-42, -24, -8, 10, 26, 42];
  for (let i = 0; i < anchors.length; i++) {
    const isBack = i % 2 === 1;
    const ph = walkPhase + i * 1.08;
    const swingX = Math.sin(ph) * 10;
    const liftY = Math.max(0, Math.cos(ph)) * 9;
    const hx = anchors[i];
    const kx = hx + (hx < 0 ? -10 : 10) + swingX * 0.5;
    const ky = hipY + 8 - liftY * 0.6;
    const ax = hx + (hx < 0 ? -14 : 14) + swingX;
    const ay = Math.min(-1, 0 - liftY);
    const col = flash ? '#fff8dc' : (isBack ? '#9c2c12' : '#dc4a24');
    const hi = flash ? '#fff8dc' : '#ff8248';
    ctx.lineCap = 'round';
    ctx.strokeStyle = out; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.moveTo(hx, hipY); ctx.lineTo(kx, ky); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(hx, hipY); ctx.lineTo(kx, ky); ctx.lineTo(ax, ay); ctx.stroke();
    if (!flash && !isBack) {
      ctx.strokeStyle = hi; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(hx, hipY - 1); ctx.lineTo(kx, ky - 1); ctx.stroke();
    }
  }

  const bodyBob = Math.sin(walkPhase * 2) * 2.8;
  const srcCutH = Math.min(natH, Math.round(natH * waist) + 6);
  ctx.drawImage(src, 0, 0, natW, srcCutH, -w * 0.5, -h + 4 + bodyBob, w, upperH + 5);
  return true;
}

// Animated Rolling Tank Caterpillar Treads & Spinning Road-Wheels!
function drawRollingTreads(ctx, halfW, wheelPhase, yOff = -4, wheelCount = 4) {
  ctx.save();
  // Animated moving tread cleats along the bottom track contact zone
  const step = (halfW * 2) / 9;
  const shift = ((wheelPhase * 10) % step + step) % step;
  ctx.fillStyle = '#181c22';
  ctx.fillRect(-halfW, yOff - 1, halfW * 2, 4);
  for (let x = -halfW + shift; x < halfW - 2; x += step) {
    ctx.fillStyle = '#8fa0b2';
    ctx.fillRect(Math.round(x), yOff, 3, 2);
  }
  // Spinning steel bogie wheel spokes!
  for (let i = 0; i < wheelCount; i++) {
    const wx = -halfW * 0.72 + (wheelCount > 1 ? (i / (wheelCount - 1)) * (halfW * 1.44) : 0);
    const wy = yOff - 3;
    ctx.fillStyle = '#2c343e';
    ctx.beginPath(); ctx.arc(wx, wy, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8d6e4';
    ctx.lineWidth = 1.1;
    const ang = wheelPhase * 2.6 + i * 0.6;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(ang) * 2.5, wy + Math.sin(ang) * 2.5);
    ctx.lineTo(wx - Math.cos(ang) * 2.5, wy - Math.sin(ang) * 2.5);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================== 0C. GLOBAL MOTION TRAILS & PERSISTENT GROUND TRACKS ====================
export function drawGroundTrack(ctx, tr) {
  ctx.save();
  const alpha = Math.max(0, Math.min(0.68, (tr.life / tr.maxLife) * 0.68));
  ctx.globalAlpha = alpha;
  const rx = Math.round(tr.x), ry = Math.round(tr.y);
  if (tr.kind === 'tread') {
    ctx.fillStyle = '#181410';
    ctx.fillRect(rx - 5, ry - 1, 10, 3);
    ctx.fillStyle = 'rgba(255, 232, 185, 0.28)';
    ctx.fillRect(rx - 4, ry, 2, 1);
    ctx.fillRect(rx + 1, ry, 2, 1);
  } else if (tr.kind === 'mech') {
    ctx.fillStyle = '#16120e';
    ctx.fillRect(rx - 7, ry - 1, 14, 3.5);
    ctx.fillStyle = 'rgba(130, 150, 170, 0.35)';
    ctx.fillRect(rx - 6, ry + 2, 12, 1);
  } else if (tr.kind === 'hoof') {
    ctx.fillStyle = '#362414';
    ctx.fillRect(rx - 2, ry - 1, 5, 2.5);
  } else {
    // Boot print on jungle mud / desert sand / snow!
    ctx.fillStyle = tr.color || '#221a12';
    ctx.fillRect(rx - 3, ry - 1, 6, 2);
  }
  ctx.restore();
}

export function drawMotionTrail(ctx, mt) {
  ctx.save();
  const ratio = Math.max(0, mt.life / mt.maxLife);
  if (mt.kind === 'ribbon') {
    // Smooth glowing kinetic trajectory line behind rockets, shells, lasers, grenades & flying helmets!
    ctx.globalAlpha = ratio * (mt.alpha || 0.72);
    ctx.strokeStyle = mt.color || '#ffe878';
    ctx.lineWidth = Math.max(1, (mt.width || 3) * ratio);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mt.x1, mt.y1);
    ctx.lineTo(mt.x2, mt.y2);
    ctx.stroke();
  } else if (mt.kind === 'ring') {
    // Expanding propulsion / shockwave / stomp ring!
    const rad = (mt.r0 || 6) + (1 - ratio) * (mt.rGrow || 16);
    ctx.globalAlpha = ratio * 0.68;
    ctx.strokeStyle = mt.color || '#86f0ff';
    ctx.lineWidth = Math.max(1, 2.4 * ratio);
    ctx.beginPath();
    ctx.ellipse(Math.round(mt.x), Math.round(mt.y), rad, rad * (mt.squash || 0.38), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mt.kind === 'ghost' && mt.spriteKey) {
    // Translucent NeoGeo dash / slide / jet-jump afterimage silhouette!
    ctx.globalAlpha = ratio * 0.38;
    ctx.translate(Math.round(mt.x), Math.round(mt.y));
    if (mt.facing < 0) ctx.scale(-1, 1);
    drawSpriteCentered(ctx, mt.spriteKey, mt.h || 44, true, 0, 2);
  }
  ctx.restore();
}

// ==================== 1. SEAMLESS HD 3-LAYER PANORAMIC PARALLAX + MULTI-ZONE MAP TRANSITION ====================
// Cached static atmospheric & horizon gradients (zero per-frame gradient allocations!)
const BG_GRAD_CACHE = new WeakMap();
function getBgGrads(ctx, groundY) {
  let entry = BG_GRAD_CACHE.get(ctx);
  if (!entry || entry.groundY !== groundY) {
    const splitY = groundY - 6;
    const skySplitY = Math.round(groundY * 0.42);
    const skyMist = ctx.createLinearGradient(0, skySplitY - 12, 0, skySplitY + 14);
    skyMist.addColorStop(0, 'rgba(210, 236, 248, 0)');
    skyMist.addColorStop(0.5, 'rgba(210, 236, 248, 0.14)');
    skyMist.addColorStop(1, 'rgba(210, 236, 248, 0)');
    const seam = ctx.createLinearGradient(0, splitY - 6, 0, splitY + 8);
    seam.addColorStop(0, 'rgba(14, 12, 10, 0)');
    seam.addColorStop(0.5, 'rgba(14, 12, 10, 0.22)');
    seam.addColorStop(1, 'rgba(14, 12, 10, 0)');
    const desert = ctx.createLinearGradient(0, groundY - 68, 0, groundY);
    desert.addColorStop(0, 'rgba(255, 168, 68, 0)');
    desert.addColorStop(1, 'rgba(255, 152, 58, 0.2)');
    const ember = ctx.createLinearGradient(0, groundY - 76, 0, groundY);
    ember.addColorStop(0, 'rgba(255, 86, 28, 0)');
    ember.addColorStop(1, 'rgba(255, 92, 32, 0.16)');
    const vignette = ctx.createLinearGradient(0, 0, 0, groundY + 40);
    vignette.addColorStop(0, 'rgba(6, 10, 18, 0.14)');
    vignette.addColorStop(0.2, 'rgba(6, 10, 18, 0)');
    vignette.addColorStop(0.84, 'rgba(6, 10, 18, 0)');
    vignette.addColorStop(1, 'rgba(6, 8, 12, 0.26)');
    entry = { groundY, skyMist, seam, desert, ember, vignette };
    BG_GRAD_CACHE.set(ctx, entry);
  }
  return entry;
}

function drawBgLayer(ctx, bgImg, weather, camX, time, W, H, groundY, tint = null) {
  const splitY = groundY - 6;
  const natW = bgImg.naturalWidth || 1200;
  const natH = bgImg.naturalHeight || 756;
  const srcSplitY = Math.round((splitY / H) * natH);
  // Preserve 100% natural 1:1 artwork proportions (no horizontal stretch & ZERO mirror/horizontal seam!)
  const tileW = Math.max(W * 0.82, Math.round(H * (natW / Math.max(1, natH))));

  const drawSeamlessBand = (scrollFactor, sy, sh, dy, dh) => {
    const scroll = ((camX * scrollFactor) % tileW + tileW) % tileW;
    let drawX = -scroll;
    while (drawX < W + 2) {
      ctx.drawImage(bgImg, 0, sy, natW, sh, drawX, dy, tileW + 0.8, dh);
      drawX += tileW;
    }
  };

  if (weather === 'space') {
    drawSeamlessBand(0.4, 0, natH, 0, H);
    for (let i = 0; i < 42; i++) {
      const speed = i % 3 === 0 ? 190 : 85;
      const sx = W - (((time * speed + i * 67) % (W + 40)) - 20);
      const sy = (i * 29) % H;
      px(ctx, sx, sy, i % 3 === 0 ? 9 : 2, 1, i % 4 === 0 ? '#86f2ff' : '#ffffff');
    }
  } else {
    // Unbroken Full-HD Scenic Panorama (0.46x) + World-Locked Foreground Ground Road (1.0x) — ZERO Cut Lines!
    drawSeamlessBand(0.46, 0, srcSplitY + 8, 0, splitY + 4);
    drawSeamlessBand(1.0, srcSplitY, natH - srcSplitY, splitY, H - splitY);
    const grads = getBgGrads(ctx, groundY);
    ctx.fillStyle = grads.seam;
    ctx.fillRect(0, splitY - 6, W, 14);
    ctx.fillStyle = grads.vignette;
    ctx.fillRect(0, 0, W, H);
  }
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);
  }
}

export function drawMissionBackground(ctx, missionOrId, camX, time, W, H, groundY, zoneOverride = null, transition = null) {
  const mission = typeof missionOrId === 'object' && missionOrId
    ? missionOrId
    : { id: Number(missionOrId) || 1, bgKey: 'bg1', weather: 'jungle', bridges: [[760, 1120], [1680, 1980]] };
  const bgKey = zoneOverride?.bgKey || mission.bgKey || 'bg1';
  const weather = zoneOverride?.weather || mission.weather || 'jungle';
  const tint = zoneOverride?.tint || null;
  const bgImg = SPRITES[bgKey] || SPRITES.bg1;

  if (bgImg) {
    // Crossfade previous Zone smoothly into new Zone during mid-stage map transition!
    if (transition && transition.alpha > 0 && SPRITES[transition.fromBgKey]) {
      drawBgLayer(ctx, SPRITES[transition.fromBgKey], transition.fromWeather || weather, camX, time, W, H, groundY, transition.fromTint || null);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, 1 - transition.alpha));
      drawBgLayer(ctx, bgImg, weather, camX, time, W, H, groundY, tint);
      ctx.restore();
    } else {
      drawBgLayer(ctx, bgImg, weather, camX, time, W, H, groundY, tint);
    }

    if (weather === 'space') return;

    // 1B. Mission-Specific Atmospheric Depth & Weather Pass
    if (weather === 'cosmic') {
      // Glowing cyan & alien-violet spores drifting across Martian Mothership & Venusian Hive!
      for (let i = 0; i < 24; i++) {
        const cx = ((i * 59 - time * 24 + Math.sin(time * 2 + i) * 16) % W + W) % W;
        const cy = (i * 37 + Math.cos(time * 1.8 + i) * 18) % (groundY - 8);
        px(ctx, cx, cy, 2, 2, i % 2 === 0 ? 'rgba(92, 246, 255, 0.65)' : 'rgba(220, 96, 255, 0.58)');
      }
    } else if (weather === 'jungle') {
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = '#fff5c0';
      for (let i = 0; i < 3; i++) {
        const bx = ((i * 195 - camX * 0.22) % (W + 120) + (W + 120)) % (W + 120) - 60;
        ctx.beginPath();
        ctx.moveTo(bx, 0); ctx.lineTo(bx + 36, 0); ctx.lineTo(bx - 30, groundY); ctx.lineTo(bx - 64, groundY);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 16; i++) {
        const mx = ((i * 67 + time * 16 - camX * 0.3) % W + W) % W;
        const my = 96 + ((i * 29 + Math.sin(time * 2.2 + i) * 14) % 124);
        px(ctx, mx, my, 2, 2, i % 3 === 0 ? 'rgba(255, 248, 175, 0.5)' : 'rgba(225, 255, 244, 0.42)');
      }
    } else if (weather === 'desert') {
      ctx.fillStyle = getBgGrads(ctx, groundY).desert;
      ctx.fillRect(0, groundY - 68, W, 68);
      for (let i = 0; i < 18; i++) {
        const dx = W - ((time * 165 + i * 89) % (W + 50)) + 15;
        const dy = 52 + (i * 31) % (groundY - 60);
        px(ctx, dx, dy, 12 + (i % 3) * 4, 1, 'rgba(255, 232, 172, 0.36)');
      }
    } else if (weather === 'embers') {
      // Burning city ash & glowing crimson embers drifting upward across war-torn sky!
      ctx.fillStyle = getBgGrads(ctx, groundY).ember;
      ctx.fillRect(0, groundY - 76, W, 76);
      for (let i = 0; i < 26; i++) {
        const ex = ((i * 47 - time * (16 + (i % 4) * 6) + Math.sin(time * 2 + i) * 14) % W + W) % W;
        const ey = (H - ((i * 31 + time * (22 + (i % 3) * 12)) % H));
        px(ctx, ex, ey, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, i % 2 === 0 ? 'rgba(255, 168, 56, 0.72)' : 'rgba(255, 94, 42, 0.58)');
      }
    } else {
      // Snowy Mountain Ridge & Morden's Final Bridge: Searchlights + Layered Blizzard!
      ctx.save();
      for (let s = 0; s < 2; s++) {
        const baseX = s === 0 ? 110 : 365;
        const sway = Math.sin(time * (0.65 + s * 0.25) + s * 2.1) * 90;
        const g = ctx.createLinearGradient(baseX, groundY, baseX + sway, 0);
        g.addColorStop(0, 'rgba(180, 235, 255, 0.14)');
        g.addColorStop(1, 'rgba(180, 235, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(baseX - 8, groundY); ctx.lineTo(baseX + 8, groundY);
        ctx.lineTo(baseX + sway + 48, 0); ctx.lineTo(baseX + sway - 48, 0);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 46; i++) {
        const fast = i % 3 === 0;
        const sx = ((i * 53 - time * (fast ? 52 : 28) + Math.sin(time * 2 + i) * 12) % W + W) % W;
        const sy = (i * 31 + time * (fast ? 76 : 44)) % H;
        px(ctx, sx, sy, fast ? 2 : 1, fast ? 2 : 1, fast ? 'rgba(245, 252, 255, 0.82)' : 'rgba(210, 235, 255, 0.55)');
      }
    }

    drawWorldLockedBridges(ctx, mission, camX, time, W, H, groundY);
    return;
  }

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#20384c');
  sky.addColorStop(0.82, '#4a6852');
  sky.addColorStop(1, '#2c2218');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
}

function drawWorldLockedBridges(ctx, mission, camX, time, W, H, groundY) {
  const bridges = mission.bridges || [];
  const isSteel = mission.id === 6;
  const isStone = mission.id === 2;
  for (const [bx1, bx2] of bridges) {
    const sx = Math.round(bx1 - camX);
    const sw = bx2 - bx1;
    if (sx + sw < 0 || sx > W) continue;
    ctx.fillStyle = 'rgba(12, 8, 4, 0.52)';
    ctx.fillRect(sx, groundY + 6, sw, 6);
    if (isSteel) {
      // Morden's Final Steel Assault Bridge (riveted icy girders + hazard posts!)
      pxOut(ctx, sx, groundY - 2, sw, 8, '#54687e', '#141e2a');
      for (let pxX = sx + 2; pxX < sx + sw - 4; pxX += 16) {
        px(ctx, pxX, groundY - 1, 13, 3, '#a4c0da');
        px(ctx, pxX + 2, groundY + 1, 2, 1, '#243242');
      }
      for (let pxX = sx + 8; pxX <= sx + sw - 8; pxX += 64) {
        pxOut(ctx, pxX, groundY - 22, 5, 20, '#46586c', '#121a24');
        px(ctx, pxX + 1, groundY - 19, 3, 4, '#f0c438');
      }
      ctx.strokeStyle = '#92b0cc';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(sx + 8, groundY - 18); ctx.lineTo(sx + sw - 8, groundY - 18); ctx.stroke();
    } else if (isStone) {
      // Mission 2 Ruined European Stone Canal Bridge parapet!
      pxOut(ctx, sx, groundY - 2, sw, 8, '#8e867c', '#242020');
      for (let pxX = sx + 2; pxX < sx + sw - 4; pxX += 18) {
        px(ctx, pxX, groundY - 1, 15, 3, '#c8c0b4');
      }
      for (let pxX = sx + 6; pxX <= sx + sw - 12; pxX += 42) {
        pxOut(ctx, pxX, groundY - 16, 12, 14, '#9a9288', '#242020');
        px(ctx, pxX + 1, groundY - 15, 10, 3, '#d4ccc0');
      }
    } else {
      // Mission 1 Iconic Jungle Suspension Bridge with sagging parabolic hemp ropes!
      pxOut(ctx, sx, groundY - 2, sw, 8, '#7a4a22', '#201006');
      for (let pxX = sx + 1; pxX < sx + sw - 2; pxX += 14) {
        px(ctx, pxX, groundY - 1, 12, 3, '#c98d4e');
        px(ctx, pxX, groundY + 2, 12, 2, '#9a6230');
        px(ctx, pxX + 2, groundY, 2, 1, '#4c2c12');
        px(ctx, pxX + 9, groundY, 2, 1, '#4c2c12');
      }
      const posts = [];
      for (let pxX = sx + 8; pxX <= sx + sw - 8; pxX += 60) {
        posts.push(pxX);
        pxOut(ctx, pxX, groundY - 22, 5, 20, '#6e421e', '#1e1006');
        px(ctx, pxX + 1, groundY - 21, 2, 18, '#a46b38');
        px(ctx, pxX - 1, groundY - 23, 7, 2, '#4a2b12');
      }
      ctx.lineWidth = 1.6;
      for (let i = 0; i < posts.length - 1; i++) {
        const x0 = posts[i] + 2, x1 = posts[i + 1] + 2, xm = (x0 + x1) * 0.5;
        ctx.strokeStyle = '#281808';
        ctx.beginPath(); ctx.moveTo(x0, groundY - 18); ctx.quadraticCurveTo(xm, groundY - 12, x1, groundY - 18); ctx.stroke();
        ctx.strokeStyle = '#e0b868';
        ctx.beginPath(); ctx.moveTo(x0, groundY - 19); ctx.quadraticCurveTo(xm, groundY - 13, x1, groundY - 19); ctx.stroke();
        ctx.strokeStyle = 'rgba(196, 152, 82, 0.72)';
        ctx.beginPath(); ctx.moveTo(x0, groundY - 10); ctx.quadraticCurveTo(xm, groundY - 7, x1, groundY - 10); ctx.stroke();
      }
    }
  }
}

// ==================== 1C. ICONIC REBEL OUTPOST CAMPFIRE & SIMMERING SOUP POT ====================
export function drawCampfire(ctx, x, y, time) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  // Warm firelight glow on ground
  ctx.fillStyle = `rgba(255, 138, 36, ${(0.22 + Math.sin(time * 16) * 0.06).toFixed(2)})`;
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  // Classic Metal Slug wooden tripod poles holding simmering iron soup pot!
  ctx.strokeStyle = '#24140a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(0, -29); ctx.lineTo(14, 0);
  ctx.moveTo(0, -29); ctx.lineTo(0, -19);
  ctx.stroke();
  ctx.strokeStyle = '#8b582c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(0, -29); ctx.lineTo(14, 0);
  ctx.stroke();
  // Crossed charred firewood logs & stones
  pxOut(ctx, -10, -4, 20, 4, '#6e3e1c', '#1e1008');
  pxOut(ctx, -7, -6, 14, 3, '#8c5228', '#1e1008');
  px(ctx, -11, -3, 4, 3, '#6e7278');
  px(ctx, 7, -3, 4, 3, '#6e7278');
  // Flickering 16-bit layered flames licking underside of pot
  const f1 = 10 + Math.sin(time * 22 + x) * 3;
  const f2 = 6 + Math.cos(time * 28 + x) * 2;
  ctx.fillStyle = '#ff4e14';
  ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(0, -5 - f1); ctx.lineTo(7, -5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffaa24';
  ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(1, -5 - f2 - 3); ctx.lineTo(4, -5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6a4';
  ctx.fillRect(-2, -9, 4, 4);
  // Hanging Cast-Iron Camp Stew Cauldron!
  const potSway = Math.sin(time * 3.2 + x) * 0.8;
  ctx.save();
  ctx.translate(potSway, -16);
  pxOut(ctx, -7, -4, 14, 8, '#363c46', '#101218');
  px(ctx, -6, -3, 12, 2, '#5c6676');
  px(ctx, -8, -5, 16, 2, '#22262e'); // rim
  // Bubbling golden curry / stew gleam + rising savory steam wisps!
  px(ctx, -5, -5, 10, 1.5, '#f4b848');
  for (let i = 0; i < 3; i++) {
    const ph = (time * 1.4 + i * 0.33 + x * 0.01) % 1;
    ctx.fillStyle = `rgba(245, 248, 255, ${(0.55 * (1 - ph)).toFixed(2)})`;
    const sx = Math.sin(ph * 6 + i * 2) * 3.5 + (i - 1) * 3;
    const sy = -7 - ph * 16;
    ctx.beginPath(); ctx.arc(sx, sy, 1.8 + ph * 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// Destructible Bridge Scorch Mark & Flickering Charred Planks!
export function drawBridgeScorch(ctx, bf, time) {
  ctx.save();
  ctx.translate(Math.round(bf.x), Math.round(bf.y));
  const alpha = Math.min(1, bf.life * 0.45);
  ctx.globalAlpha = alpha;
  // Charred dark blast scar on bridge planks
  ctx.fillStyle = 'rgba(18, 12, 8, 0.82)';
  ctx.fillRect(-13, -2, 26, 7);
  px(ctx, -10, -1, 20, 3, '#38180c');
  // Flickering lingering ember flame tongues!
  for (let i = -1; i <= 1; i++) {
    const fh = 5 + Math.sin(time * 24 + bf.x + i * 2) * 2.5;
    ctx.fillStyle = i === 0 ? '#ff6a18' : '#e83814';
    ctx.beginPath();
    ctx.moveTo(i * 6 - 3, -1); ctx.lineTo(i * 6, -1 - fh); ctx.lineTo(i * 6 + 3, -1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe868';
    ctx.fillRect(i * 6 - 1, -3, 2, 2);
  }
  ctx.restore();
}

// Hidden Secret Shoot-Spot Golden Glint / Hit Sparkle!
export function drawSecretGlint(ctx, sec, time) {
  if (sec.found) return;
  const rx = Math.round(sec.x), ry = Math.round(sec.y);
  // Very subtle periodic glint every ~3.2s so observant Metal Slug veterans can spot secrets!
  const ambientPulse = Math.sin(time * 2.1 + sec.x * 0.1);
  if (sec.glintTimer > 0) {
    ctx.save();
    ctx.translate(rx, ry);
    const sz = 7 + Math.sin(time * 42) * 3;
    ctx.fillStyle = 'rgba(255, 232, 82, 0.38)';
    ctx.beginPath(); ctx.arc(0, 0, sz + 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(-sz, -1.5, sz * 2, 3);
    ctx.fillRect(-1.5, -sz, 3, sz * 2);
    ctx.restore();
  } else if (ambientPulse > 0.94) {
    ctx.save();
    ctx.globalAlpha = (ambientPulse - 0.94) / 0.06 * 0.72;
    ctx.fillStyle = '#ffe878';
    ctx.fillRect(rx - 4, ry, 9, 1);
    ctx.fillRect(rx, ry - 4, 1, 9);
    ctx.restore();
  }
}

// ==================== 1B. DETAILED 16-BIT NEOGEO 3-SLICE ELEVATED PLATFORMS ====================
export function drawPlatform(ctx, pl, missionOrId) {
  const x = Math.round(pl.x), y = Math.round(pl.y), w = Math.round(pl.w);
  const key = (typeof missionOrId === 'object' && missionOrId?.platKey)
    ? missionOrId.platKey
    : (missionOrId === 3 || missionOrId === 6 ? 'plat_citadel' : (missionOrId === 4 ? 'plat_desert' : 'plat_jungle'));
  const img = SPRITES[key] || SPRITES.plat_jungle;

  if (img) {
    const natW = img.naturalWidth || 160;
    const natH = img.naturalHeight || 36;
    // Draw at 0.62x logical scale (~22px total sprite height including vines/icicles),
    // aligning walkable top surface (pixel row 4) right onto pl.y!
    const dstH = 22;
    const scale = dstH / natH;
    const topPad = Math.round(4 * scale);
    const dy = y - topPad;
    const capSrc = 28;
    const capDst = Math.min(Math.floor(w * 0.32), Math.round(capSrc * scale));
    const midDst = Math.max(0, w - capDst * 2);

    // Subtle soft air-depth shadow behind underside beams
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(x + 3, y + 9, w - 6, 4);

    // 3-Slice crisp render: Left end-cap (rope/iron/hazard) + Mid plank/stone/truss + Right end-cap!
    ctx.drawImage(img, 0, 0, capSrc, natH, x, dy, capDst, dstH);
    if (midDst > 0) {
      ctx.drawImage(img, capSrc, 0, natW - capSrc * 2, natH, x + capDst, dy, midDst, dstH);
    }
    ctx.drawImage(img, natW - capSrc, 0, capSrc, natH, x + w - capDst, dy, capDst, dstH);
    return;
  }

  // Fallback while sprite finishes preloading
  pxOut(ctx, x, y, w, 9, missionId === 3 ? '#4c627a' : '#7a4a22', '#201006');
}

// ==================== 1D. AUTHENTIC NEOGEO 5-PANEL MILITARY PARACHUTE & COLLAPSING CHUTE ANIMATION ====================
export function drawParachuteCanopy(ctx, opts = {}) {
  const {
    theme = 'hero',      // 'hero' (cream/olive) | 'supply' (crimson/ivory) | 'rebel' (olive/sage)
    time = 0,
    seed = 0,
    topY = -66,          // canopy base Y relative to entity feet
    attachY = -34,       // where shroud lines connect to harness/crate
    radius = 25,
    swayAmp = 0.14,
    flash = false,
  } = opts;

  const palettes = {
    hero:   { a: '#f0e7c8', b: '#697f46', hi: '#fffbe8', inner: '#394626', bar: '#8c683c' },
    supply: { a: '#e03428', b: '#fff6de', hi: '#ff7a68', inner: '#661614', bar: '#a67a42' },
    rebel:  { a: '#5e7238', b: '#8aa058', hi: '#b4c878', inner: '#2c381c', bar: '#6e5834' },
  };
  const pal = palettes[theme] || palettes.hero;
  const sway = Math.sin(time * 5.0 + seed) * swayAmp;
  const breathe = 1 + Math.sin(time * 8.2 + seed) * 0.035;

  ctx.save();
  ctx.translate(0, attachY);
  ctx.rotate(sway);
  const dy = topY - attachY;
  const R = radius;

  // 1. 6 Taut Converging Shroud Lines + Spreader Harness Bar!
  const attachHalf = Math.max(4, R * 0.24);
  const tips = [-0.96, -0.58, -0.2, 0.2, 0.58, 0.96];
  ctx.strokeStyle = 'rgba(20, 18, 14, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < tips.length; i++) {
    const tx = tips[i] * R * breathe;
    const bx = ((i / (tips.length - 1)) * 2 - 1) * attachHalf;
    ctx.moveTo(tx, dy + 1);
    ctx.lineTo(bx, -1);
  }
  ctx.stroke();

  ctx.strokeStyle = flash ? '#ffffff' : '#dfd7be';
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  for (let i = 0; i < tips.length; i++) {
    const tx = tips[i] * R * breathe;
    const bx = ((i / (tips.length - 1)) * 2 - 1) * attachHalf;
    ctx.moveTo(tx, dy + 1);
    ctx.lineTo(bx, -1);
  }
  ctx.stroke();

  // Wooden/steel cargo harness spreader bar & metal clip rings!
  pxOut(ctx, -attachHalf - 1, -2.5, attachHalf * 2 + 2, 3, flash ? '#ffffff' : pal.bar, '#181410');
  px(ctx, -attachHalf, -2, 2, 2, '#d8e4f0');
  px(ctx, attachHalf - 2, -2, 2, 2, '#d8e4f0');

  // 2. Shadowed Inner Underside Cavity (iconic NeoGeo dome depth!)
  ctx.save();
  ctx.scale(breathe, 1);
  ctx.fillStyle = flash ? '#fff8dc' : pal.inner;
  ctx.beginPath();
  ctx.ellipse(0, dy + 1, R * 0.95, R * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Outer Dark Pixel Outline Dome + 5 Scalloped Fabric Gore Panels!
  ctx.fillStyle = flash ? '#ffffff' : '#181a14';
  ctx.beginPath();
  ctx.arc(0, dy, R + 1.5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  const panelAngles = [Math.PI, Math.PI * 1.2, Math.PI * 1.4, Math.PI * 1.6, Math.PI * 1.8, Math.PI * 2];
  for (let i = 0; i < 5; i++) {
    const a0 = panelAngles[i], a1 = panelAngles[i + 1];
    const x0 = Math.cos(a0) * R, x1 = Math.cos(a1) * R;
    const xm = (x0 + x1) * 0.5;
    ctx.fillStyle = flash ? '#fff8dc' : (i % 2 === 0 ? pal.a : pal.b);
    ctx.beginPath();
    ctx.moveTo(0, dy - R * 0.96);
    ctx.arc(0, dy, R, a0, a1);
    // Scalloped bottom vent arch between shroud line tips!
    ctx.quadraticCurveTo(xm, dy - 3.6, x0, dy + 0.5);
    ctx.closePath();
    ctx.fill();
    // Crisp fabric panel seam line
    ctx.strokeStyle = flash ? '#ffffff' : 'rgba(22, 20, 16, 0.62)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, dy - R * 0.96);
    ctx.quadraticCurveTo(x0 * 0.52, dy - R * 0.62, x0, dy + 0.5);
    ctx.stroke();
  }

  // Sunlit highlight crescent on top-left gores
  if (!flash) {
    ctx.fillStyle = 'rgba(255, 255, 240, 0.28)';
    ctx.beginPath();
    ctx.arc(-R * 0.22, dy - R * 0.14, R * 0.62, Math.PI * 1.08, Math.PI * 1.58);
    ctx.lineTo(0, dy - R * 0.4);
    ctx.closePath();
    ctx.fill();
  }

  // Top reinforced apex vent cap!
  pxOut(ctx, -3.5, dy - R - 1.5, 7, 3, flash ? '#ffffff' : pal.bar, '#181410');
  ctx.restore();
  ctx.restore();
}

// Authentic NeoGeo Post-Landing Detached & Crumpling Parachute Canopy!
export function drawCollapsedChute(ctx, ch, time) {
  ctx.save();
  const prog = Math.max(0, Math.min(1, 1 - ch.life / ch.maxLife));
  const alpha = ch.life < 0.26 ? (ch.life / 0.26) : 1;
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.translate(Math.round(ch.x), Math.round(ch.y));

  const palettes = {
    hero:   { a: '#f0e7c8', b: '#697f46', inner: '#394626' },
    supply: { a: '#e03428', b: '#fff6de', inner: '#661614' },
    rebel:  { a: '#5e7238', b: '#8aa058', inner: '#2c381c' },
  };
  const pal = palettes[ch.theme] || palettes.hero;
  const R = ch.radius || 24;

  if (ch.cut) {
    // Shot mid-air: canopy balloons upward & flutters off in the wind with dangling severed ropes!
    ctx.rotate(ch.rot || 0);
    const flutter = 1 + Math.sin(time * 22 + ch.x) * 0.12;
    ctx.scale(flutter, 0.82);
    ctx.strokeStyle = '#dfd7be';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (const tx of [-14, -5, 5, 14]) {
      ctx.moveTo(tx, 0);
      ctx.quadraticCurveTo(tx + Math.sin(time * 18 + tx) * 4, 8, tx + 2, 16);
    }
    ctx.stroke();
    ctx.fillStyle = '#181a14';
    ctx.beginPath(); ctx.arc(0, 0, R + 1, Math.PI, 0); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? pal.a : pal.b;
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.9);
      ctx.arc(0, 0, R, Math.PI + i * (Math.PI / 5), Math.PI + (i + 1) * (Math.PI / 5));
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Classic Metal Slug Landed Detach: canopy settles gently onto the ground & folds flat!
    const squishY = Math.max(0.22, 1 - prog * 0.85);
    const spreadX = 1 + prog * 0.34;
    ctx.rotate(ch.tilt * (1 - prog * 0.5));
    // Slack curling shroud cords pooling near ground
    if (prog < 0.65) {
      ctx.strokeStyle = 'rgba(220, 212, 186, 0.72)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const tx of [-14, -4, 6, 14]) {
        ctx.moveTo(tx * spreadX * 0.7, 0);
        ctx.quadraticCurveTo(tx * 0.5, 6 * (1 - prog), tx * 0.25, 10 * (1 - prog));
      }
      ctx.stroke();
    }
    ctx.scale(spreadX, squishY);
    ctx.fillStyle = '#181a14';
    ctx.beginPath(); ctx.arc(0, 0, R + 1.5, Math.PI, 0); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? pal.a : pal.b;
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.9);
      ctx.arc(0, 0, R, Math.PI + i * (Math.PI / 5), Math.PI + (i + 1) * (Math.PI / 5));
      ctx.closePath();
      ctx.fill();
    }
    // Fold creases on deflating silk!
    ctx.strokeStyle = 'rgba(24, 22, 18, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-R * 0.75, -R * 0.22); ctx.quadraticCurveTo(0, -R * 0.45, R * 0.75, -R * 0.22);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================== 2. HIGH-DETAIL 2-PART ARTICULATED HERO (MARCO / TARMA / ERI / FIO / RALF / CLARK) ====================
export function drawHero(ctx, p, time) {
  const h = p.hero;
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));

  // Authentic NeoGeo 5-Panel Military Drop-In Parachute when respawning from above!
  if (p.parachuting) {
    drawParachuteCanopy(ctx, {
      theme: 'hero',
      time,
      seed: 1.2,
      topY: -66,
      attachY: -34,
      radius: 25,
      swayAmp: 0.13,
    });
  }

  if (p.facing < 0) ctx.scale(-1, 1);

  if (p.invuln > 0 && Math.floor(time * 22) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const running = Math.abs(p.vx) > 10 && p.onGround && !p.crouch;
  const mode = !p.onGround ? 'jump' : (p.crouch ? 'crouch' : (running ? 'run' : 'idle'));
  const celebHop = p.celebrating ? Math.abs(Math.sin(time * 9.5)) * 10 : 0;
  const idleBreath = mode === 'idle' ? Math.sin(time * 4.6) * 0.65 + celebHop : 0;
  const strideBounce = mode === 'run' ? Math.abs(Math.cos(p.walkPhase || 0)) * 2.6 : 0;
  const recoilX = p.fireAnim > 0 ? -2.4 : 0;
  const aimTilt = (!p.crouch && Math.abs(p.aimAngle) > 0.25) ? p.aimAngle * 0.28 : 0;

  // Classic Mission Complete Hero Celebration Speech Bubble!
  if (p.celebrating) {
    ctx.save();
    if (p.facing < 0) ctx.scale(-1, 1);
    pxOut(ctx, -22, -62 - celebHop, 44, 11, '#fff6d4', '#1c0c08');
    ctx.fillStyle = '#d8281c';
    ctx.font = '900 7.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YEAH!!', 0, -54 - celebHop);
    ctx.restore();
  }

  // Ground contact shadow (tracks elevation & Fat Mode!)
  if (p.onGround || p.y > 165) {
    const shScale = Math.max(0.35, 1 - Math.max(0, 232 - p.y) / 140) * (p.fatTimer > 0 ? 1.28 : 1);
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 0, (mode === 'run' ? 15 : 13.5) * shScale, 3.4 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  // Iconic Series Transformations: FAT MODE, MUMMY MODE, ZOMBIE MODE & MS5 COMBAT SLIDE!
  if (p.slideTimer > 0) {
    ctx.translate(4, 3);
    ctx.rotate(-0.48);
    ctx.scale(1.06, 0.72);
  } else if (p.fatTimer > 0) {
    ctx.scale(1.32, 1.04);
  }

  let drawn = false;
  if (p.mummyTimer > 0 && SPRITES.enemy_mummy) {
    // MS2/X Bandaged Mummy Transformation!
    ctx.save();
    ctx.scale(-1, 1); // enemy_mummy faces left; mirror so hero mummy faces right!
    drawn = drawArticulatedChar(ctx, 'enemy_mummy', 44, {
      fwd: -1,
      mode: mode === 'jump' ? 'jump' : (running ? 'run' : 'idle'),
      walkPhase: (p.walkPhase || 0) * 0.75,
      offsetY: 2,
      breath: idleBreath,
    });
    ctx.restore();
  } else if (p.zombieTimer > 0 && SPRITES.enemy_zombie) {
    // MS3 Infected Undead Zombie Transformation!
    ctx.save();
    ctx.scale(-1, 1);
    drawn = drawArticulatedChar(ctx, 'enemy_zombie', 44, {
      fwd: -1,
      mode: mode === 'jump' ? 'jump' : (running ? 'run' : 'idle'),
      walkPhase: (p.walkPhase || 0) * 0.75,
      offsetY: 2,
      breath: idleBreath,
    });
    ctx.restore();
  } else {
    drawn = drawArticulatedChar(ctx, h.spriteKey, 45, {
      fwd: 1,
      mode,
      walkPhase: p.crouch ? (Math.abs(p.vx) > 5 ? (p.walkPhase || 0) : 0) : (p.walkPhase || 0),
      aimTilt,
      recoilX,
      flash: false,
      offsetX: 2,
      offsetY: 2,
      breath: idleBreath,
    });
  }
  ctx.restore();
  if (!drawn) {
    pxOut(ctx, -8, -36, 16, 36, '#d83828');
  }

  // LEGENDARY MS3 ZOMBIE FULL-SCREEN CRIMSON BLOOD-VOMIT BEAM!!
  if (p.bloodBeamTimer > 0) {
    ctx.save();
    const beamW = 390;
    const pulse = 18 + Math.sin(time * 48) * 5;
    ctx.fillStyle = 'rgba(180, 12, 24, 0.86)';
    ctx.fillRect(10, -28 - pulse * 0.5, beamW, pulse + 16);
    ctx.fillStyle = '#ff2838';
    ctx.fillRect(10, -24 - pulse * 0.35, beamW, pulse * 0.7 + 8);
    ctx.fillStyle = '#ffa8b0';
    ctx.fillRect(10, -20, beamW, 5);
    ctx.restore();
  }

  // Ralf MS6 Tough Armor Shield subtle aura & shockwave block flash!
  if (p.toughShield && p.mummyTimer <= 0 && p.zombieTimer <= 0) {
    ctx.save();
    ctx.globalAlpha = 0.22 + Math.sin(time * 8) * 0.08;
    ctx.strokeStyle = '#68d4ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, -21, 14, 21, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (p.shieldFlash > 0) {
    ctx.save();
    const r = 14 + (0.35 - p.shieldFlash) * 58;
    ctx.globalAlpha = Math.min(1, p.shieldFlash * 3);
    ctx.strokeStyle = '#92f4ff';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, -22, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // AUTHENTIC METAL SLUG CHARACTER IDLE QUIRKS (standing still > 2.6s!)
  if (mode === 'idle' && !p.celebrating && (p.idleTimer || 0) > 2.6 && p.mummyTimer <= 0 && p.zombieTimer <= 0 && p.fireAnim <= 0) {
    const it = p.idleTimer - 2.6;
    if (h.id === 'marco') {
      // Marco blows an expanding pink bubblegum bubble that pops!
      const cyc = it % 2.4;
      if (cyc < 1.85) {
        const br = 1.6 + (cyc / 1.85) * 4.8;
        ctx.fillStyle = '#ff7eb6';
        ctx.beginPath(); ctx.arc(9, -31, br, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#68143c'; ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffe8f4';
        ctx.beginPath(); ctx.arc(7.5, -32.5, br * 0.34, 0, Math.PI * 2); ctx.fill();
      } else if (cyc < 2.08) {
        ctx.strokeStyle = '#ff98c8'; ctx.lineWidth = 1.2;
        for (let a = 0; a < 6; a++) {
          const ang = a * (Math.PI / 3);
          ctx.beginPath(); ctx.moveTo(9 + Math.cos(ang) * 3, -31 + Math.sin(ang) * 3);
          ctx.lineTo(9 + Math.cos(ang) * 7, -31 + Math.sin(ang) * 7); ctx.stroke();
        }
      }
    } else if (h.id === 'tarma') {
      // Tarma's shades flash a cool white sparkle glint!
      if (Math.sin(it * 5.2) > 0.2) {
        const sz = 4 + Math.sin(it * 10) * 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6 - sz, -34, sz * 2, 1.5);
        ctx.fillRect(6, -34 - sz, 1.5, sz * 2);
      }
    } else if (h.id === 'eri') {
      // Eri flicks open her silver Zippo lighter with a tiny dancing flame!
      pxOut(ctx, 13, -24, 4, 6, '#c8d6e4', '#181c24');
      const fh = 4 + Math.sin(time * 28) * 1.6;
      ctx.fillStyle = '#ff7818';
      ctx.beginPath(); ctx.moveTo(13, -24); ctx.lineTo(15, -24 - fh); ctx.lineTo(17, -24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff698';
      ctx.fillRect(14.5, -26.5, 1.5, 2.5);
    } else if (h.id === 'fio') {
      // Fio adjusts her glasses with a cute cyan-white glint!
      if (Math.sin(it * 4.8) > 0) {
        ctx.fillStyle = '#a8f4ff';
        ctx.fillRect(5, -35, 6, 1.5);
        ctx.fillRect(7.5, -37.5, 1.5, 6);
      }
    } else if (h.id === 'ralf') {
      // Ralf puffs fiery fighting spirit steam & flexes headband!
      const sp = (it * 1.4) % 1;
      ctx.fillStyle = `rgba(255, 232, 190, ${(0.65 * (1 - sp)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(10 + sp * 7, -31 - sp * 10, 2 + sp * 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (h.id === 'clark') {
      // Clark tips his royal-blue Ikari cap visor with cool shine!
      if (Math.sin(it * 4.5) > 0.15) {
        ctx.fillStyle = '#92d8ff';
        ctx.fillRect(10, -40, 7, 1.5);
        ctx.fillRect(13, -42.5, 1.5, 6);
      }
    }
  }

  // Dynamic Muzzle Starburst Flash, Rising Smoke Wisp, Knife Slash (or Fat Mode Giant Fork!), Ralf Vulcan Punch & Clark Backbreaker!
  const ty = p.crouch ? -15 : (-22 - strideBounce);
  if (p.vulcanPunchTimer > 0) {
    // RALF JONES ICONIC BLAZING VULCAN PUNCH MULTI-FIST BARRAGE!!
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const fx = 16 + i * 9 + Math.sin(time * 90 + i * 2) * 3;
      const fy = ty - 6 + i * 6 + Math.cos(time * 80 + i) * 2;
      ctx.fillStyle = i === 1 ? '#ff3818' : '#ff9c24';
      ctx.beginPath(); ctx.ellipse(fx, fy, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff498';
      ctx.beginPath(); ctx.ellipse(fx + 2, fy, 5.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 224, 96, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(14, ty, 26, -0.95, 0.95); ctx.stroke();
    ctx.restore();
  } else if (p.backbreakerTimer > 0) {
    // CLARK STILL ICONIC ARGENTINE BACKBREAKER GRAPPLE SHOCKWAVE!!
    ctx.save();
    ctx.strokeStyle = '#68d4ff';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(4, ty - 4, 24, -Math.PI * 0.9, 0.4); ctx.stroke();
    ctx.strokeStyle = '#ffe868';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(6, ty - 4, 19, -Math.PI * 0.85, 0.35); ctx.stroke();
    ctx.restore();
  } else if (p.knifeTimer > 0) {
    ctx.save();
    const isFat = p.fatTimer > 0;
    ctx.strokeStyle = isFat ? '#ffe458' : 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = isFat ? 6 : 4;
    ctx.beginPath(); ctx.arc(10, ty, isFat ? 28 : 22, -1.32, 1.2); ctx.stroke();
    ctx.strokeStyle = isFat ? '#ff7828' : '#7ee8ff';
    ctx.lineWidth = isFat ? 3 : 2.2;
    ctx.beginPath(); ctx.arc(8, ty, isFat ? 21 : 16, -1.2, 1.08); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(isFat ? 32 : 26, ty - 2, isFat ? 7 : 5, 4);
    ctx.restore();
  } else if (p.fireAnim > 0.025) {
    ctx.save();
    ctx.translate(5, ty);
    ctx.rotate(p.aimAngle);
    const col = p.weapon === 'L' ? '#52f4ff' : (p.weapon === 'F' ? '#ff7818' : (p.weapon === 'S' ? '#ff9628' : '#ffe868'));
    const len = p.weapon === 'S' ? 16 : (p.weapon === 'H' ? 12 : 9);
    const rad = p.weapon === 'S' ? 8 : 5;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(14, -rad * 0.9);
    ctx.lineTo(14 + len * 1.4, 0);
    ctx.lineTo(14, rad * 0.9);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(21, 0, len * 0.85, rad * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(19, 0, len * 0.45, rad * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (p.muzzleSmoke > 0) {
    // Authentic tiny curled gunsmoke wisp drifting up from warm barrel after firing!
    ctx.save();
    const prog = 1 - p.muzzleSmoke / 0.5;
    ctx.globalAlpha = Math.max(0, (1 - prog) * 0.52);
    ctx.fillStyle = '#e8ecf2';
    ctx.beginPath();
    ctx.arc(20 + Math.sin(prog * 7) * 2.5, ty - 2 - prog * 14, 2.2 + prog * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ==================== 3. ALL 4 PLAYABLE SLUGS (SV-001 / CAMEL SLUG / SLUGNOID / ASTRO SLUG) ====================
export function drawMetalSlug(ctx, tank, time, nearPlayer = false, darkStage = false) {
  ctx.save();
  ctx.translate(Math.round(tank.x), Math.round(tank.y));
  const kind = tank.kind || 'sv001';
  const isSpace = kind === 'astro';

  if (nearPlayer && !tank.occupied && !tank.selfDestruct && !isSpace) {
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(time * 9) * 0.14;
    ctx.fillStyle = '#68f0ff';
    ctx.beginPath(); ctx.ellipse(0, 0, 38, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (tank.facing < 0 && !isSpace) ctx.scale(-1, 1);

  const moving = Math.abs(tank.vx) > 8;
  const bounce = isSpace
    ? Math.sin(time * 8) * 2.2
    : (tank.onGround
      ? (moving ? Math.sin(time * (kind === 'camel' ? 18 : 26)) * (kind === 'slugnoid' ? 2.6 : 1.9) : Math.sin(time * 6) * 0.55) + (tank.crouch ? 5 : 0)
      : -2);
  const recoil = tank.cannonRecoil > 0 ? -4.5 : 0;

  // Authentic Metal Slug Night-Stage Volumetric Vehicle Headlight Cone!!
  if (darkStage && !isSpace && tank.occupied && !tank.selfDestruct) {
    ctx.save();
    const lampX = kind === 'slugnoid' ? 18 : 24;
    const lampY = (kind === 'slugnoid' ? -34 : -24) + bounce;
    const beamGrad = ctx.createLinearGradient(lampX, lampY, lampX + 128, lampY + 18);
    beamGrad.addColorStop(0, 'rgba(255, 244, 178, 0.36)');
    beamGrad.addColorStop(0.6, 'rgba(255, 224, 128, 0.14)');
    beamGrad.addColorStop(1, 'rgba(255, 224, 128, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY - 4);
    ctx.lineTo(lampX + 132, lampY - 26);
    ctx.lineTo(lampX + 132, lampY + 30);
    ctx.lineTo(lampX, lampY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath(); ctx.arc(lampX, lampY, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (!isSpace) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.ellipse(0, 0, 35, 5.2, 0, 0, Math.PI * 2); ctx.fill();
  }

  ctx.save();
  ctx.translate(recoil, bounce);
  if (isSpace) {
    ctx.rotate((tank.vy || 0) * 0.0011);
  } else if (tank.crouch) {
    ctx.scale(1.04, 0.87);
  }
  const flash = tank.invuln > 0.7;
  const spKey = kind === 'camel' ? 'slug_camel'
    : (kind === 'slugnoid' ? 'slug_noid' : (isSpace ? 'slug_astro' : 'sv001'));
  const spH = kind === 'camel' ? 58 : (kind === 'slugnoid' ? 58 : (isSpace ? 44 : 55));

  if (kind === 'slugnoid') {
    // HUMAN-FORM MECH REALLY WALKS WITH 2 HYDRAULIC ARMORED LEGS!!
    const mode = !tank.onGround ? 'jump' : (tank.crouch ? 'crouch' : (moving ? 'run' : 'idle'));
    drawArticulatedMech(ctx, 'slug_noid', spH, {
      fwd: 1,
      mode,
      walkPhase: tank.walkPhase || 0,
      waist: 0.62,
      hipX: -2,
      flash,
      palette: { mid: '#748ea8', hi: '#b0cae0', lo: '#44566a', joint: '#2c3846', foot: '#3d4c5e' },
      scaleFoot: 1.0,
      offsetY: 2,
    });
  } else if (kind === 'camel') {
    // CAMEL SLUG REALLY GALLOPS WITH 4 ARTICULATED DESERT LEGS!!
    const mode = !tank.onGround ? 'jump' : (tank.crouch ? 'crouch' : (moving ? 'run' : 'idle'));
    drawArticulatedCamel(ctx, 'slug_camel', spH, {
      mode,
      walkPhase: tank.walkPhase || 0,
      flash,
      offsetY: 2,
    });
  } else {
    if (!drawSpriteCentered(ctx, spKey, spH, flash, 0, isSpace ? 22 : 2)) {
      drawSpriteCentered(ctx, 'sv001', 55, flash, 0, 2);
    }
    if (kind === 'sv001' && moving && !flash) {
      drawRollingTreads(ctx, 25, tank.wheelPhase || 0, -2, 4);
    }
  }

  // Slugnoid Mech Double-Jump Twin Jet Boost Thruster Flames!!
  if (kind === 'slugnoid' && tank.jetTimer > 0) {
    const jf = 14 + Math.sin(time * 55) * 4;
    for (const jx of [-10, 10]) {
      ctx.fillStyle = '#38d8ff';
      ctx.beginPath(); ctx.moveTo(jx - 4, 2); ctx.lineTo(jx, 2 + jf); ctx.lineTo(jx + 4, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(jx - 2, 2); ctx.lineTo(jx, 2 + jf * 0.55); ctx.lineTo(jx + 2, 2); ctx.closePath(); ctx.fill();
    }
  }

  // Astro Slug glowing rocket exhaust thruster!
  if (isSpace) {
    const fl = 14 + Math.sin(time * 42) * 5;
    ctx.fillStyle = '#ff6818';
    ctx.beginPath(); ctx.ellipse(-34 - fl * 0.35, 0, fl * 0.7, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff498';
    ctx.beginPath(); ctx.ellipse(-30, 0, fl * 0.38, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  }

  if (tank.occupied) {
    ctx.save();
    ctx.translate(isSpace ? 12 : 10, isSpace ? 2 : -24);
    ctx.rotate(tank.vulcanAngle || 0);
    if (!isSpace) {
      pxOut(ctx, 2, -2, 13, 4, '#92a4b8', '#141820');
      px(ctx, 4, -1, 9, 1, '#e6f2ff');
    }
    if (tank.vulcanFlash > 0) {
      ctx.fillStyle = '#ffe868';
      ctx.beginPath(); ctx.ellipse(20, 0, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(17, 0, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  if (tank.cannonRecoil > 0.11) {
    ctx.fillStyle = '#ff7818';
    ctx.beginPath(); ctx.arc(36, (isSpace ? 0 : -32) + bounce, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8b8';
    ctx.beginPath(); ctx.arc(33, (isSpace ? 0 : -32) + bounce, 7, 0, Math.PI * 2); ctx.fill();
  }

  if (tank.selfDestruct) {
    drawExplosionSprite(ctx, -6, -26, 48, 0.82);
  } else if (tank.hp <= 1 && Math.floor(time * 10) % 2 === 0) {
    drawExplosionSprite(ctx, -4, isSpace ? -14 : -40, 24, 0.86);
  }

  ctx.restore();
}

// ==================== 4. HIGH-DETAIL BEARDED P.O.W. PRISONER (WITH FRANTIC FLEE STRIDE!) ====================
export function drawPOW(ctx, pow, time) {
  ctx.save();
  ctx.translate(Math.round(pow.x), Math.round(pow.y));
  if (pow.facing > 0) ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 3, 0, 0, Math.PI * 2); ctx.fill();

  if (pow.state === 'flee') {
    drawArticulatedChar(ctx, 'pow', 42, {
      fwd: -1,
      mode: 'run',
      walkPhase: time * 24,
      offsetY: 2,
    });
  } else if (pow.state === 'tied') {
    // Dedicated 16-bit braided-rope bound P.O.W. with subtle struggling wriggle!
    const wrigglePhase = (time * 1.4 + pow.id * 0.7) % 2.4;
    const struggling = wrigglePhase < 0.45;
    const tilt = struggling ? Math.sin(time * 38) * 0.065 : Math.sin(time * 3.5 + pow.id) * 0.015;
    const hop = struggling ? Math.abs(Math.sin(time * 32)) * 1.4 : 0;
    ctx.save();
    ctx.translate(0, -hop);
    ctx.rotate(tilt);
    if (!drawSpriteCentered(ctx, 'pow_tied', 41, false, 1, 2)) {
      drawSpriteCentered(ctx, 'pow', 41, false, 0, 2);
    }
    // Golden aura around hidden Legendary Hadouken P.O.W. Hyakutaro!
    if (pow.hyakutaro) {
      ctx.save();
      ctx.globalAlpha = 0.25 + Math.sin(time * 9) * 0.12;
      ctx.strokeStyle = '#68f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -20, 15, 22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (Math.floor(time * 3 + pow.id) % 3 === 0) {
      ctx.save();
      if (pow.facing > 0) ctx.scale(-1, 1);
      pxOut(ctx, -12, -49, 24, 9, '#fff7dc', '#181410');
      ctx.fillStyle = '#c82018';
      ctx.font = '900 6.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HELP!', 0, -42);
      ctx.restore();
    }
    ctx.restore();
  } else if (pow.state === 'dig') {
    // ICONIC METAL SLUG BEAT 2: P.O.W. leans forward & digs deep inside his denim shorts for a surprise gift!!
    const rummage = Math.sin(time * 48) * 1.8;
    ctx.save();
    ctx.translate(rummage * 0.6, 2);
    ctx.rotate(-0.14);
    ctx.scale(1.03, 0.94);
    drawSpriteCentered(ctx, 'pow', 41, false, 0, 2);
    // Tiny comic rustle lines around pockets!
    ctx.strokeStyle = '#ffe878';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, -13); ctx.lineTo(-15, -16);
    ctx.moveTo(11, -13); ctx.lineTo(15, -16);
    ctx.stroke();
    ctx.restore();
  } else {
    // Beat 3: Joyful saluting pose immediately after tossing gift!
    const popBounce = pow.timer > 0.5 ? Math.sin((0.65 - pow.timer) / 0.15 * Math.PI) * 4 : 0;
    ctx.save();
    ctx.translate(0, -popBounce);
    drawSpriteCentered(ctx, 'pow', 42, false, 0, 2);
    ctx.restore();
  }
  ctx.restore();
}

// ==================== 4C. ICONIC WANDERING SUPPLY RUNNER — RUMI AIKAWA (相川留美)! ====================
export function drawRumi(ctx, rumi, time) {
  ctx.save();
  ctx.translate(Math.round(rumi.x), Math.round(rumi.y));

  // Speech bubble ("SUPPLY!" / "WHOA! SORRY!")
  if (rumi.shoutTimer > 0 && rumi.shoutText) {
    pxOut(ctx, -26, -59, 52, 11, '#fff6e0', '#24140a');
    ctx.fillStyle = '#d82820';
    ctx.font = '900 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(rumi.shoutText, 0, -51);
  }

  // pow_rumi faces RIGHT natively; mirror when running LEFT
  if (rumi.facing < 0) ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 3.2, 0, 0, Math.PI * 2); ctx.fill();

  const stumble = rumi.stumbleTimer > 0 ? Math.sin(time * 42) * 0.24 : 0;
  ctx.save();
  ctx.rotate(stumble);
  drawArticulatedChar(ctx, 'pow_rumi', 45, {
    fwd: 1,
    mode: Math.abs(rumi.vx) > 6 ? 'run' : 'idle',
    walkPhase: rumi.walkPhase || 0,
    offsetY: 2,
    breath: Math.sin(time * 6) * 0.6,
  });
  ctx.restore();
  ctx.restore();
}

// ==================== 4B. LEGENDARY HADOUKEN ALLY — HYAKUTARO ICHIMONJI! ====================
export function drawHyakutaro(ctx, ally, time) {
  ctx.save();
  ctx.translate(Math.round(ally.x), Math.round(ally.y));
  if (ally.facing > 0) ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 3, 0, 0, Math.PI * 2); ctx.fill();

  // Subtle heroic cyan-gold ki aura
  ctx.save();
  ctx.globalAlpha = 0.2 + Math.sin(time * 11) * 0.08;
  ctx.fillStyle = '#56ecff';
  ctx.beginPath(); ctx.ellipse(0, -18, 13, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  const moving = Math.abs(ally.vx) > 8;
  drawArticulatedChar(ctx, 'pow', 42, {
    fwd: -1,
    mode: moving ? 'run' : 'idle',
    walkPhase: ally.walkPhase || 0,
    recoilX: ally.castAnim > 0 ? 3.5 : 0,
    offsetY: 2,
    breath: Math.sin(time * 6) * 0.7,
  });

  // Blazing Blue Hadouken Palm Energy Burst!
  if (ally.castAnim > 0.04) {
    ctx.fillStyle = '#3ce6ff';
    ctx.beginPath(); ctx.arc(-16, -21, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-16, -21, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ==================== 5. ULTRA-DETAILED REBEL ARMY (SOLDIERS, OFFICER, TANKS, HELICOPTER) ====================
function drawEnemyHpBar(ctx, e, barY) {
  if (e.hp >= e.maxHp) return;
  const bw = e.isVehicle ? 36 : 22;
  const ratio = Math.max(0, e.hp / e.maxHp);
  pxOut(ctx, -bw * 0.5, barY, bw, 3, '#1a1216', '#0a080c');
  const col = ratio > 0.5 ? '#5ae868' : (ratio > 0.25 ? '#ffd438' : '#ff3a28');
  px(ctx, -bw * 0.5, barY, Math.max(1, Math.round(bw * ratio)), 3, col);
}

export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));

  // Iconic Rebel Paratrooper Olive Canopy descending from the sky!
  if (e.parachuting) {
    drawParachuteCanopy(ctx, {
      theme: 'rebel',
      time,
      seed: e.seed || 0,
      topY: -66,
      attachY: -34,
      radius: 23,
      swayAmp: 0.16,
      flash: e.hitFlash > 0,
    });
  }

  // Un-mirrored mini HP bar for damaged armored/elite units!
  if (e.isVehicle || e.kind === 'shield' || e.kind === 'commando' || e.kind === 'officer' || e.kind === 'invader') {
    drawEnemyHpBar(ctx, e, e.kind === 'rshobu' ? -48 : (e.isVehicle ? -58 : -52));
  }

  // Un-mirrored Rebel Officer tactical command bubble ("FIRE!" / "CHARGE!")
  if (e.shoutTimer > 0 && e.shoutText) {
    ctx.save();
    const bob = Math.sin(time * 18) * 1.5;
    pxOut(ctx, -20, -64 + bob, 40, 11, '#fff6d8', '#1c1008');
    ctx.fillStyle = '#d42018';
    ctx.font = '900 7.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(e.shoutText, 0, -56 + bob);
    ctx.restore();
  }

  // All enemy sprites face LEFT by default; mirror ONLY when e.facing > 0
  if (e.facing > 0) ctx.scale(-1, 1);

  const flash = e.hitFlash > 0;
  const recoil = e.fireAnim > 0 ? 3.2 : 0; // kicks RIGHT (+X) when firing LEFT (-X)

  if (e.kind === 'rshobu') {
    const hover = Math.sin(time * 9 + e.seed) * 3;
    ctx.translate(0, Math.round(hover));
    ctx.rotate(e.bankAngle || 0);
    drawSpriteCentered(ctx, 'rshobu', 52, flash, 0, 8);
    // Shimmering rotor wash disc
    if (Math.floor(time * 34) % 2 === 0) {
      px(ctx, -35, -41, 70, 2, 'rgba(235, 246, 255, 0.62)');
    }
    // Authentic red/green wingtip aviation navigation strobe!
    if (!flash && Math.floor(time * 6) % 2 === 0) {
      px(ctx, -26, -15, 2, 2, '#ff3434');
      px(ctx, 25, -24, 2, 2, '#48ff78');
    }
    if (e.fireAnim > 0.04) {
      ctx.fillStyle = '#ffe868';
      ctx.beginPath(); ctx.arc(-20, -8, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (e.hp < e.maxHp * 0.45 && Math.floor(time * 10) % 2 === 0) {
      drawExplosionSprite(ctx, 8, -22, 18, 0.8);
    }
  } else if (e.isVehicle) {
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.beginPath(); ctx.ellipse(0, 0, 35, 5, 0, 0, Math.PI * 2); ctx.fill();
    const rumble = Math.abs(e.vx) > 5 ? Math.sin(time * 24 + e.seed) * 1.2 : Math.sin(time * 6 + e.seed) * 0.4;
    ctx.translate(recoil, rumble);

    const vehKey = e.kind === 'sarubia' ? 'enemy_sarubia'
      : (e.kind === 'guntruck' ? 'enemy_guntruck' : 'dicokka');
    const vehH = e.kind === 'sarubia' ? 56 : (e.kind === 'guntruck' ? 48 : 54);
    drawSpriteCentered(ctx, vehKey, vehH, flash, 0, 2);
    if (Math.abs(e.vx) > 4 && !flash) {
      drawRollingTreads(ctx, e.kind === 'guntruck' ? 28 : 24, -(e.walkPhase || 0), -2, e.kind === 'guntruck' ? 3 : 4);
    }

    // Cannon / Heavy MG Muzzle Blast Flash!
    if (e.fireAnim > 0.03) {
      const mx = e.kind === 'guntruck' ? -24 : (e.kind === 'sarubia' ? -28 : -38);
      const my = e.kind === 'guntruck' ? -38 : (e.kind === 'sarubia' ? -36 : -36);
      ctx.fillStyle = '#ff7818';
      ctx.beginPath(); ctx.arc(mx, my, e.kind === 'guntruck' ? 7 : 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8c4';
      ctx.beginPath(); ctx.arc(mx + 2, my, e.kind === 'guntruck' ? 4 : 6, 0, Math.PI * 2); ctx.fill();
    }
    if (e.hp < e.maxHp * 0.45 && Math.floor(time * 11) % 2 === 0) {
      drawExplosionSprite(ctx, 6, -30, 20, 0.82);
    }
  } else {
    // INFANTRY SOLDIERS (True 2-Part Articulated Stride, Crouch-Aim, Startled Jump & Acrobatic Flip!)
    const jumpLift = e.alertJump > 0 ? Math.sin((e.alertJump / 0.22) * Math.PI) * 8 : 0;
    const shieldVib = e.shieldShake > 0 ? Math.sin(time * 120) * 2.2 : 0;

    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 3, 0, 0, Math.PI * 2); ctx.fill();

    const key = e.kind === 'shield' ? 'enemy_shield'
      : e.kind === 'arab' ? 'enemy_arab'
      : e.kind === 'bazooka' ? 'enemy_bazooka'
      : e.kind === 'commando' ? 'enemy_commando'
      : e.kind === 'officer' ? 'enemy_officer'
      : e.kind === 'mummy' ? 'enemy_mummy'
      : e.kind === 'mars' ? 'enemy_mars'
      : e.kind === 'zombie' ? 'enemy_zombie'
      : e.kind === 'invader' ? 'enemy_invader'
      : 'enemy_rifle';

    ctx.save();
    ctx.translate(shieldVib, -jumpLift);

    if (e.kind === 'mars') {
      // Hovering Martian octopus invader bobbing smoothly!
      const bob = Math.sin(time * 7 + e.seed) * 4;
      ctx.translate(recoil, bob - 6);
      drawSpriteCentered(ctx, 'enemy_mars', 42, flash, 0, 2);
    } else if (e.flipTimer > 0) {
      // Acrobatic Arabian Scimitar Front-Flip!!
      ctx.translate(0, -22);
      ctx.rotate(-e.flipAngle);
      drawSpriteCentered(ctx, key, 43, flash, 0, 22);
    } else {
      const moving = Math.abs(e.vx) > 6;
      const mode = jumpLift > 1 ? 'jump' : (e.crouching ? 'crouch' : (moving ? 'run' : 'idle'));
      const breath = mode === 'idle' ? Math.sin(time * 4.2 + e.seed) * 0.55 : 0;

      drawArticulatedChar(ctx, key, 44, {
        fwd: -1,
        mode,
        walkPhase: e.walkPhase || 0,
        recoilX: recoil,
        flash,
        offsetY: 2,
        breath,
      });

      // Shield trooper cracked armor dents when below 50% HP!
      if (e.kind === 'shield' && e.hp < e.maxHp * 0.55 && !flash) {
        ctx.strokeStyle = '#181c22';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-14, -28); ctx.lineTo(-8, -22); ctx.lineTo(-11, -16);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Telegraph glint on gun barrel just before enemy fires (0.2s readable tell!)
    const muzY = e.crouching ? -17 : (e.kind === 'bazooka' ? -27 : -23);
    const muzX = e.kind === 'bazooka' ? -21 : (e.kind === 'officer' ? -20 : -22);
    if (e.aimTelegraph > 0) {
      ctx.fillStyle = '#fff49c';
      ctx.fillRect(muzX - 3, muzY - 1, 6, 2);
      ctx.fillRect(muzX - 1, muzY - 3, 2, 6);
    }

    // Vivid Enemy Muzzle Flash / RPG Backblast / Arab Scimitar Slash Arc!
    if (e.fireAnim > 0.03) {
      if (e.kind === 'arab') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-10, -22, 18, Math.PI * 0.65, Math.PI * 1.45); ctx.stroke();
        ctx.strokeStyle = '#ffe478';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(-10, -22, 14, Math.PI * 0.72, Math.PI * 1.38); ctx.stroke();
      } else {
        const fCol = e.kind === 'commando' ? '#52f4ff' : '#ff9824';
        ctx.fillStyle = fCol;
        ctx.beginPath(); ctx.ellipse(muzX - 4, muzY, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(muzX - 2, muzY, 3.5, 2, 0, 0, Math.PI * 2); ctx.fill();
        // Bazooka RPG rear exhaust backblast!
        if (e.kind === 'bazooka') {
          ctx.fillStyle = '#ff7818';
          ctx.beginPath(); ctx.ellipse(22, muzY, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe878';
          ctx.beginPath(); ctx.ellipse(20, muzY, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // ICONIC REBEL COMEDIC IDLE ROUTINES (Newspaper / Campfire Roasting Stick / Sleeping Zzz / Binoculars) + Surrender White Flag + Coward Tank Flee!!
    if (e.relaxing && !flash) {
      const rt = e.idleRoutine || (e.scoutPose ? 'binoculars' : 'roast');
      if (rt === 'binoculars') {
        pxOut(ctx, -15, -34, 8, 5, '#3d4c2c', '#12160c');
        px(ctx, -15, -33, 2, 3, '#88e8ff');
        if (Math.floor(time * 3 + e.seed) % 2 === 0) {
          ctx.fillStyle = 'rgba(136, 232, 255, 0.32)';
          ctx.beginPath(); ctx.moveTo(-16, -32); ctx.lineTo(-34, -39); ctx.lineTo(-34, -25); ctx.closePath(); ctx.fill();
        }
      } else if (rt === 'newspaper') {
        // Casually reading folded newspaper ("NEWS")!
        const sway = Math.sin(time * 3 + e.seed) * 0.8;
        pxOut(ctx, -20, -35 + sway, 12, 14, '#f4eed8', '#242018');
        px(ctx, -19, -33 + sway, 10, 2, '#343028');
        px(ctx, -19, -29 + sway, 8, 1, '#686258');
        px(ctx, -19, -26 + sway, 9, 1, '#686258');
        px(ctx, -19, -23 + sway, 6, 1, '#686258');
      } else if (rt === 'sleep') {
        // Dozing off with rising Zzz bubbles!
        const zp = (time * 0.9 + e.seed) % 1;
        ctx.save();
        if (e.facing > 0) ctx.scale(-1, 1);
        ctx.fillStyle = `rgba(220, 244, 255, ${(1 - zp).toFixed(2)})`;
        ctx.font = '900 8px monospace';
        ctx.fillText(zp < 0.5 ? 'z' : 'Z', 4 + Math.sin(zp * 6) * 3, -44 - zp * 14);
        ctx.restore();
      } else {
        // Roasting a fish / skewered ration on a wooden stick over campfire!
        ctx.strokeStyle = '#6c421e'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-28, -14 + Math.sin(time * 4 + e.seed)); ctx.stroke();
        pxOut(ctx, -31, -16 + Math.sin(time * 4 + e.seed), 7, 4, '#d88844', '#2c1406');
      }
    }
    if (e.surrendering && !flash) {
      // Waving tiny white surrender flag begging for mercy!
      const wave = Math.sin(time * 16 + e.seed) * 3;
      ctx.strokeStyle = '#6e4c26'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-8, -28); ctx.lineTo(-12, -52); ctx.stroke();
      pxOut(ctx, -12, -52, 13, 8, '#ffffff', '#222630');
      px(ctx, -10 + wave * 0.25, -49, 8, 2, '#d8e0ea');
      ctx.save();
      if (e.facing > 0) ctx.scale(-1, 1);
      pxOut(ctx, -20, -65, 40, 10, '#fff7dc', '#1c0c08');
      ctx.fillStyle = '#244898'; ctx.font = '900 6.8px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MERCY!', 0, -58);
      ctx.restore();
    } else if (e.fleeing && !flash) {
      // Cowardly fleeing rebel screaming "TANK!!" with flying sweat drops!
      ctx.fillStyle = '#8ef4ff';
      ctx.fillRect(-10, -40 - Math.abs(Math.sin(time * 24)) * 5, 2, 3);
      ctx.fillRect(8, -38 - Math.abs(Math.cos(time * 24)) * 4, 2, 3);
      ctx.save();
      if (e.facing > 0) ctx.scale(-1, 1);
      pxOut(ctx, -19, -62, 38, 10, '#fff7dc', '#1c0c08');
      ctx.fillStyle = '#d42018'; ctx.font = '900 7px monospace'; ctx.textAlign = 'center';
      ctx.fillText('TANK!!', 0, -55);
      ctx.restore();
    }
    if (e.alertTimer > 0) {
      pxOut(ctx, -2, -56 - jumpLift, 4, 8, '#ffe644', '#220a08');
      pxOut(ctx, -2, -46 - jumpLift, 4, 3, '#ffe644', '#220a08');
      if (e.panicBubble && e.alertTimer > 0.25) {
        ctx.save();
        if (e.facing > 0) ctx.scale(-1, 1);
        pxOut(ctx, -18, -68 - jumpLift, 36, 10, '#fff7dc', '#1c0c08');
        ctx.fillStyle = '#d42018';
        ctx.font = '900 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('AAAH!', 0, -61 - jumpLift);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

// ==================== 5B. KNOCKED-BACK REBEL DEATHS (FLAME-RUNNING, LASER X-RAY SKELETON & FLYING HELMET!) ====================
export function drawCorpse(ctx, c, time = 0) {
  ctx.save();
  const alpha = Math.max(0, Math.min(1, c.life * 2.2));
  ctx.globalAlpha = alpha;

  if (c.skeleton) {
    // ICONIC METAL SLUG [L] LASER X-RAY SKELETON SHOCK DEATH!!
    const jitter = Math.sin(time * 90 + c.x) * 2.2;
    ctx.translate(Math.round(c.x + jitter), Math.round(c.y));
    const zapFlash = Math.floor(time * 36) % 2 === 0;
    ctx.fillStyle = zapFlash ? 'rgba(64, 240, 255, 0.55)' : 'rgba(20, 48, 86, 0.72)';
    ctx.beginPath(); ctx.ellipse(0, -19, 13, 21, 0, 0, Math.PI * 2); ctx.fill();
    const bone = zapFlash ? '#ffffff' : '#8ef8ff';
    // Glowing skull, jaw, spine, ribcage & limbs
    pxOut(ctx, -5, -37, 10, 9, bone, '#0b2234');
    px(ctx, -3, -34, 2, 2, '#0b2234'); px(ctx, 1, -34, 2, 2, '#0b2234'); // eye sockets
    pxOut(ctx, -2, -28, 4, 15, bone, '#0b2234'); // spine
    for (let r = 0; r < 3; r++) px(ctx, -6, -26 + r * 4, 12, 2, bone); // ribs
    px(ctx, -10, -25, 4, 11, bone); px(ctx, 6, -25, 4, 11, bone); // raised shocked arms
    px(ctx, -5, -12, 3, 12, bone); px(ctx, 2, -12, 3, 12, bone); // legs
    ctx.restore();
    return;
  }

  if (c.burningRunTimer > 0) {
    // ICONIC METAL SLUG [F] FLAME-SHOT PANIC SPRINTING SOLDIER ENGULFED IN FIRE!!
    ctx.translate(Math.round(c.x), Math.round(c.y));
    if (c.facing > 0) ctx.scale(-1, 1);
    drawArticulatedChar(ctx, c.spriteKey, 42, {
      fwd: -1,
      mode: 'run',
      walkPhase: time * 30,
      flash: Math.floor(time * 24) % 2 === 0,
      offsetY: 2,
    });
    // Flickering engulfing flames around panicking soldier!
    for (let i = 0; i < 3; i++) {
      const fx = Math.sin(time * 28 + i * 2) * 7;
      const fy = -10 - i * 11;
      const r = 6.5 + Math.sin(time * 36 + i) * 2.5;
      ctx.fillStyle = i === 2 ? '#ffe858' : '#ff5a14';
      ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (c.pancake) {
    // ICONIC METAL SLUG FLATTENED PAPER-THIN TANK-CRUSH PANCAKE DEATH!!
    ctx.translate(Math.round(c.x), Math.round(c.y));
    if (c.facing > 0) ctx.scale(-1, 1);
    ctx.scale(1.42, 0.16);
    drawSpriteCentered(ctx, c.spriteKey, 40, c.life > c.maxLife - 0.08, 0, 2);
    ctx.restore();
    return;
  }

  ctx.translate(Math.round(c.x), Math.round(c.y - 16));
  ctx.rotate(c.rot);
  if (c.facing > 0) ctx.scale(-1, 1);
  const flash = c.life > c.maxLife - 0.1;
  drawSpriteCentered(ctx, c.spriteKey, 40, flash, 0, 20);
  ctx.restore();
}

export function drawDebris(ctx, d) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, d.life * 2.4));
  ctx.translate(Math.round(d.x), Math.round(d.y));
  ctx.rotate(d.rot);
  if (d.kind === 'paper') {
    // Fluttering newspaper sheet dropped by a startled rebel!
    pxOut(ctx, -5, -3.5, 10, 7, '#f6f0dc', '#322c24');
    px(ctx, -4, -2, 8, 1, '#6a645a');
    px(ctx, -4, 0, 6, 1, '#6a645a');
  } else if (d.kind === 'feather') {
    // Soft floating white chicken feather!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (d.kind === 'helmet') {
    // Iconic spinning olive-drab Rebel Steel Helmet flying off KO'd soldiers!
    ctx.fillStyle = '#14180e';
    ctx.beginPath(); ctx.arc(0, 0, 5.6, Math.PI, 0); ctx.lineTo(6.5, 1.5); ctx.lineTo(-6.5, 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5c7238';
    ctx.beginPath(); ctx.arc(0, 0, 4.4, Math.PI, 0); ctx.lineTo(5.2, 0.8); ctx.lineTo(-5.2, 0.8); ctx.closePath(); ctx.fill();
    px(ctx, -2.5, -3.5, 3, 1.5, '#92b05e'); // metallic dome shine
  } else if (d.kind === 'wood') {
    pxOut(ctx, -d.w * 0.5, -d.h * 0.5, d.w, d.h, '#b47438', '#261408');
    px(ctx, -d.w * 0.5 + 1, -d.h * 0.5 + 1, Math.max(1, d.w - 2), 1, '#e6b26a');
  } else if (d.kind === 'rope') {
    // Snapped braided hemp rope fragment flying off freed P.O.W.!
    pxOut(ctx, -d.w * 0.5, -d.h * 0.5, d.w, d.h, '#cfa056', '#28180a');
    px(ctx, -d.w * 0.5 + 1, -d.h * 0.5, Math.max(1, d.w * 0.45), 1, '#f4d488');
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
  ctx.beginPath(); ctx.ellipse(0, 0, prop.w * 0.56, 3.8, 0, 0, Math.PI * 2); ctx.fill();

  if (prop.kind === 'tent') {
    // Classic Destructible Olive Military Command Tent with Dark Flap & Painted Star!
    const fCol = flash ? '#fff8dc' : '#586c3a';
    const hiCol = flash ? '#fff8dc' : '#7a9252';
    const loCol = flash ? '#fff8dc' : '#384624';
    // Tent guy ropes staked into ground
    ctx.strokeStyle = '#a89264'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-26, -16); ctx.lineTo(-34, 0); ctx.moveTo(26, -16); ctx.lineTo(34, 0); ctx.stroke();
    // Pitched canvas body
    ctx.fillStyle = '#181e12';
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-22, -26); ctx.lineTo(0, -38); ctx.lineTo(22, -26); ctx.lineTo(28, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = fCol;
    ctx.beginPath(); ctx.moveTo(-26, -1); ctx.lineTo(-20, -25); ctx.lineTo(0, -36); ctx.lineTo(20, -25); ctx.lineTo(26, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath(); ctx.moveTo(-24, -1); ctx.lineTo(-19, -24); ctx.lineTo(0, -35); ctx.lineTo(-4, -1); ctx.closePath(); ctx.fill();
    // Dark parted tent entrance flap + star stencil!
    ctx.fillStyle = '#161a14';
    ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(0, -22); ctx.lineTo(8, -1); ctx.closePath(); ctx.fill();
    px(ctx, -15, -18, 4, 4, '#f0e8c8');
    px(ctx, 11, -18, 4, 4, loCol);
    if (prop.hp < prop.maxHp * 0.5 && Math.floor(time * 14) % 2 === 0) {
      drawExplosionSprite(ctx, -4, -26, 22, 0.85);
    }
    ctx.restore();
    return;
  }

  const spec = {
    crate:   { key: 'prop_crate',   h: 31, oy: 2 },
    barrel:  { key: 'prop_barrel',  h: 33, oy: 2 },
    sandbag: { key: 'prop_sandbag', h: 22, oy: 2 },
    tower:   { key: 'prop_tower',   h: 94, oy: 3 },
  }[prop.kind];

  if (!spec || !drawSpriteCentered(ctx, spec.key, spec.h, flash, 0, spec.oy)) {
    pxOut(ctx, -14, -26, 28, 26, flash ? '#fff' : '#b47638', '#2a1608');
  }

  if (prop.kind === 'barrel' && prop.hp < 4 && Math.floor(time * 16) % 2 === 0) {
    drawExplosionSprite(ctx, 2, -28, 14, 0.88);
  }
  ctx.restore();
}

export function drawPickup(ctx, it, time, groundY = 232) {
  // Authentic NeoGeo arcade blink right before expiring!
  if (it.life !== undefined && it.life < 3.0 && Math.floor(time * 16) % 2 === 0) return;

  ctx.save();
  const inAir = !!it.parachuting;
  const swayX = inAir ? Math.sin(time * 4.2 + (it.seed || it.x)) * 1.5 : 0;
  const bob = inAir ? 0 : (it.onGround ? Math.sin(time * 6.5 + it.x) * 1.6 : 0);
  const rx = Math.round(it.x + swayX);
  const ry = Math.round(it.y + bob);

  // Projected ground shadow directly on road surface so airborne parachute drops are easy to track!
  const elev = Math.max(0, groundY - it.y);
  const shScale = Math.max(0.28, 1 - elev / 220);
  ctx.fillStyle = `rgba(0,0,0,${(0.38 * shScale).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(rx, Math.round(Math.min(groundY, Math.max(it.y, groundY))), 11 * shScale, 2.8 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(rx, ry);

  // Authentic Metal Slug Air-Drop 5-Panel Red & White Supply Parachute!
  if (it.parachuting) {
    drawParachuteCanopy(ctx, {
      theme: 'supply',
      time,
      seed: it.seed || it.x * 0.1,
      topY: -54,
      attachY: -23,
      radius: 23,
      swayAmp: 0.18,
      flash: (it.chuteFlash || 0) > 0,
    });
    // Cargo harness sling straps wrapping around the drop box!
    ctx.strokeStyle = '#6c4c24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-5, -23); ctx.lineTo(-9, -18);
    ctx.moveTo(5, -23); ctx.lineTo(9, -18);
    ctx.stroke();
  }

  if (it.kind === 'weapon') {
    // HD METALLIC BEVELED NEOGEO WEAPON CRATE (H / S / R / F / L / C / I / D / G)
    const m = WEAPON_META[it.weapon] || WEAPON_META.H;
    // Soft additive energy aura glow behind crate
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.22 + Math.sin(time * 10 + it.x) * 0.08;
    ctx.fillStyle = m.color;
    ctx.beginPath(); ctx.arc(0, -11.5, 16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Heavy metallic brushed-steel outer housing with 3D beveled borders & 4 rivets
    const frameGrad = ctx.createLinearGradient(-12, -23, 12, 0);
    frameGrad.addColorStop(0, '#eef6ff');
    frameGrad.addColorStop(0.35, '#9eacb8');
    frameGrad.addColorStop(0.75, '#5a6878');
    frameGrad.addColorStop(1, '#343e4c');
    pxOut(ctx, -12, -23, 24, 23, frameGrad, '#0d1017');
    px(ctx, -11, -22, 22, 1.5, 'rgba(255,255,255,0.75)');
    px(ctx, -11, -22, 1.5, 21, 'rgba(225,240,255,0.45)');
    px(ctx, -11, -1.5, 22, 1.5, 'rgba(18,24,34,0.75)');

    // Deep glossy recessed screen interior
    const screenGrad = ctx.createLinearGradient(0, -20, 0, -3);
    screenGrad.addColorStop(0, '#1e2638');
    screenGrad.addColorStop(0.5, '#0f1420');
    screenGrad.addColorStop(1, '#1a2030');
    ctx.fillStyle = screenGrad;
    ctx.fillRect(-9, -20, 18, 17);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-8.8, -19.8, 17.6, 16.6);

    // 4 gleaming corner steel bolts
    for (const [rvx, rvy] of [[-10.5, -21], [9.5, -21], [-10.5, -2.5], [9.5, -2.5]]) {
      ctx.fillStyle = '#242c36';
      ctx.beginPath(); ctx.arc(rvx, rvy, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2f8ff';
      ctx.fillRect(rvx - 0.6, rvy - 0.7, 0.9, 0.9);
    }

    // Diagonal glass sheen sweep
    const sweep = ((time * 38 + it.x) % 44) - 16;
    if (sweep > -9 && sweep < 9) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(sweep - 3, -20); ctx.lineTo(sweep + 1.5, -20);
      ctx.lineTo(sweep - 3, -3);  ctx.lineTo(sweep - 7.5, -3);
      ctx.closePath(); ctx.fill();
    }

    // Bold HD NeoGeo Embossed Weapon Emblem
    ctx.font = '900 13.5px "Black Ops One", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#080a10';
    ctx.strokeText(m.code, 0, -11);
    ctx.fillStyle = m.color;
    ctx.fillText(m.code, 0, -11);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-4, -17, 8, 1);
    if (Math.floor(time * 9 + it.x) % 4 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7.5, -21, 5, 1);
      ctx.fillRect(9.5, -23, 1, 5);
    }
  } else if (it.kind === 'bomb') {
    // HD OLIVE STEEL GRENADE CRATE ("BOMB") WITH TOP HANDLE & BRASS LATCHES!
    pxOut(ctx, -5, -24, 10, 4, '#6e844c', '#121c0e');
    px(ctx, -3, -22, 6, 2, '#162010');
    const bGrad = ctx.createLinearGradient(0, -20, 0, 0);
    bGrad.addColorStop(0, '#78ad50');
    bGrad.addColorStop(0.28, '#4a6e36');
    bGrad.addColorStop(1, '#263a1c');
    pxOut(ctx, -13, -20, 26, 20, bGrad, '#0e160a');
    px(ctx, -12, -19, 24, 2, 'rgba(218,255,172,0.45)');
    px(ctx, -12, -14, 24, 1.4, '#1a2812');
    pxOut(ctx, -9, -15, 3, 4.5, '#f0c848', '#2c1e06');
    pxOut(ctx, 6, -15, 3, 4.5, '#f0c848', '#2c1e06');
    ctx.font = '900 8px "Black Ops One", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0e140a';
    ctx.strokeText('BOMB', 0, -4.5);
    ctx.fillStyle = '#ffe85c';
    ctx.fillText('BOMB', 0, -4.5);
  } else if (it.kind === 'ammo') {
    // HD HEAVY AMMO CRATE ("AMMO" WITH GLEAMING BRASS BULLET BELT!)
    const aGrad = ctx.createLinearGradient(0, -20, 0, 0);
    aGrad.addColorStop(0, '#7c9456');
    aGrad.addColorStop(0.3, '#4c5e36');
    aGrad.addColorStop(1, '#26301b');
    pxOut(ctx, -13, -20, 26, 20, aGrad, '#0f140a');
    px(ctx, -12, -19, 24, 1.5, 'rgba(220,245,175,0.4)');
    for (let i = -9; i <= 7; i += 5) {
      pxOut(ctx, i, -17, 3, 6.5, '#f0bc38', '#261806');
      px(ctx, i + 0.5, -17, 1.2, 2.5, '#fff8c0');
    }
    ctx.font = '900 7.5px "Black Ops One", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0c1208';
    ctx.strokeText('AMMO', 0, -3.5);
    ctx.fillStyle = '#92f4ff';
    ctx.fillText('AMMO', 0, -3.5);
  } else if (it.kind === 'gas') {
    // ICONIC METAL SLUG RED STEEL FUEL JERRYCAN ("GAS" — REPAIRS SLUG ARMOR!)
    pxOut(ctx, 3, -24, 5, 4, '#d4dde6', '#181414');   // angled spout cap
    pxOut(ctx, -7, -23, 9, 3, '#c82820', '#240808');  // carry grip
    pxOut(ctx, -9, -20, 18, 20, '#d82e24', '#260808');
    px(ctx, -8, -19, 4, 17, '#ff6852');               // left highlight
    // Embossed military X-rib stamping on Jerrycan side!
    ctx.strokeStyle = '#7e1410'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(6, -4); ctx.moveTo(6, -16); ctx.lineTo(-6, -4); ctx.stroke();
    px(ctx, -6, -12, 12, 5, '#ffe452');
    ctx.fillStyle = '#240a08'; ctx.font = '900 5.5px monospace'; ctx.textAlign = 'center';
    ctx.fillText('GAS', 0, -7.5);
  } else if (it.kind === 'antidote') {
    // MS2/3 HOLY ANTIDOTE / MEDKIT CURE FLASK WITH SPARKLING BUBBLES!
    ctx.save();
    ctx.globalAlpha = 0.25 + Math.sin(time * 9) * 0.1;
    ctx.fillStyle = '#4effc4';
    ctx.beginPath(); ctx.arc(0, -11, 13, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    pxOut(ctx, -3, -24, 6, 4, '#d8a668', '#221408'); // cork stopper
    pxOut(ctx, -4, -20, 8, 3, '#e6eef4', '#16242c'); // glass neck
    pxOut(ctx, -7, -17, 14, 16, '#28d8a2', '#10342a');
    px(ctx, -5, -15, 10, 5, '#96ffe2');
    px(ctx, -1, -13, 2, 8, '#ffffff');
    px(ctx, -4, -10, 8, 2, '#ffffff');
  } else if (it.kind === 'meat') {
    // ICONIC METAL SLUG ROAST HAM / TURKEY LEG ON BONE!
    pxOut(ctx, -12, -16, 18, 13, '#be4a20', '#2c0e06');
    px(ctx, -10, -15, 13, 5, '#f29656');
    px(ctx, -8, -14, 6, 2, '#ffe4ba');
    px(ctx, -4, -9, 7, 2, '#8a2c10');
    pxOut(ctx, 5, -12, 8, 5, '#f8f4e8', '#3c3024');
    pxOut(ctx, 11, -14, 3, 9, '#f8f4e8', '#3c3024');
  } else if (it.kind === 'fish') {
    // CLASSIC METAL SLUG WHOLE SALTED FISH!
    pxOut(ctx, 7, -14, 6, 9, '#5e96b8', '#142430');  // forked tail fin
    pxOut(ctx, -11, -15, 19, 10, '#78b4d8', '#142430');
    px(ctx, -9, -14, 14, 3, '#cdeeff');              // shiny top scale sheen
    px(ctx, -8, -8, 13, 2, '#e6f6ff');               // silver belly
    px(ctx, -8, -12, 2, 2, '#101418');               // eye
    px(ctx, -4, -13, 1.5, 6, '#345870');             // gill line
  } else if (it.kind === 'banana') {
    // CLASSIC METAL SLUG GOLDEN BANANA BUNCH!
    pxOut(ctx, -3, -21, 5, 4, '#547828', '#1c280c'); // green stalk
    for (const [bx, by, w] of [[-10, -17, 13], [-6, -14, 15], [-2, -11, 14]]) {
      pxOut(ctx, bx, by, w, 5, '#ffe038', '#4a3008');
      px(ctx, bx + 2, by + 1, w - 5, 2, '#fff8a4');
      px(ctx, bx + w - 2, by + 2, 2, 2, '#5c3810');  // brown tip
    }
  } else if (it.kind === 'apple') {
    // CLASSIC GLOSSY RED APPLE!
    px(ctx, -1, -21, 2, 4, '#5a3618');
    pxOut(ctx, 1, -21, 5, 3, '#52c844', '#163810');  // crisp green leaf
    pxOut(ctx, -7, -17, 14, 14, '#e02824', '#380a08');
    px(ctx, -5, -15, 4, 5, '#ff8878');
    px(ctx, -4, -14, 2, 2, '#ffffff');               // glossy shine dot
  } else if (it.kind === 'canned') {
    // AUTHENTIC METAL SLUG MILITARY C-RATION TIN CAN WITH CURLED LID!
    pxOut(ctx, -8, -21, 16, 4, '#d2dce6', '#181e26'); // tin top rim
    pxOut(ctx, 5, -24, 5, 4, '#b0bcc8', '#181e26');   // peeled-back curled lid!
    pxOut(ctx, -8, -17, 16, 15, '#c82824', '#280a0a');
    px(ctx, -7, -13, 14, 6, '#f6e8b8');               // cream ration band
    px(ctx, -5, -11, 10, 2, '#c82824');
    px(ctx, -7, -4, 14, 2, '#a8b6c4');                // bottom silver rim
  } else if (it.kind === 'burger') {
    // ICONIC DELUXE CHEESEBURGER!
    pxOut(ctx, -9, -18, 18, 6, '#e09638', '#3c1e08'); // domed top bun
    px(ctx, -6, -17, 2, 1, '#fff6cc'); px(ctx, 0, -17, 2, 1, '#fff6cc'); px(ctx, 5, -16, 2, 1, '#fff6cc'); // sesame seeds
    px(ctx, -10, -12, 20, 2.5, '#52c844');            // lettuce
    px(ctx, -9, -10, 18, 2.5, '#ffe038');             // melted cheddar
    pxOut(ctx, -9, -8, 18, 4, '#6e2e16', '#240e06');  // beef patty
    pxOut(ctx, -9, -4, 18, 3.5, '#d48830', '#3c1e08');// bottom bun
  } else if (it.kind === 'treasure' && it.item === 'piggy') {
    // CLASSIC METAL SLUG GOLDEN PIGGY BANK (+5,000 pts!)
    pxOut(ctx, -10, -16, 20, 14, '#ffd838', '#4c2c06');
    px(ctx, -8, -15, 14, 4, '#fff8b0');
    pxOut(ctx, -12, -12, 4, 5, '#f6b824', '#4c2c06'); // snout
    px(ctx, -6, -12, 2, 2, '#221406');                // eye
    px(ctx, -2, -16, 6, 2, '#4c2c06');                // coin slot
    px(ctx, -8, -2, 3, 3, '#c88814'); px(ctx, 4, -2, 3, 3, '#c88814');
    if (Math.floor(time * 8 + it.x) % 3 === 0) { px(ctx, 6, -17, 5, 1, '#ffffff'); px(ctx, 8, -19, 1, 5, '#ffffff'); }
  } else if (it.kind === 'treasure' && it.item === 'bear') {
    // ULTRA-CLASSIC METAL SLUG TEDDY BEAR (+5,000 pts!)
    pxOut(ctx, -7, -23, 5, 5, '#9e6234', '#2a1608');  // left ear
    pxOut(ctx, 2, -23, 5, 5, '#9e6234', '#2a1608');   // right ear
    pxOut(ctx, -6, -20, 12, 9, '#b87642', '#2a1608'); // head
    px(ctx, -3, -15, 6, 4, '#e6be8c');                // tan muzzle
    px(ctx, -3, -18, 1.5, 1.5, '#18100a'); px(ctx, 1.5, -18, 1.5, 1.5, '#18100a');
    pxOut(ctx, -7, -11, 14, 10, '#a66838', '#2a1608');// torso
    px(ctx, -3, -12, 6, 2.5, '#e02828');              // red bowtie!
    px(ctx, -4, -9, 8, 6, '#dcaf7a');                 // plush belly
  } else if (it.kind === 'treasure' && it.item === 'idol') {
    // LEGENDARY GOLDEN PHARAOH TREASURE IDOL (+10,000 pts!)
    ctx.save();
    ctx.globalAlpha = 0.3 + Math.sin(time * 12) * 0.14;
    ctx.fillStyle = '#ffe852';
    ctx.beginPath(); ctx.arc(0, -13, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    pxOut(ctx, -7, -24, 14, 7, '#ffd838', '#482806'); // crown headdress
    px(ctx, -5, -23, 10, 2, '#38d8ff');               // turquoise crown band
    pxOut(ctx, -5, -17, 10, 8, '#f6c428', '#482806'); // golden face
    px(ctx, -3, -15, 2, 2, '#28ff98'); px(ctx, 1, -15, 2, 2, '#28ff98'); // emerald eyes
    pxOut(ctx, -8, -9, 16, 8, '#e8ae1e', '#482806');  // pedestal base
    px(ctx, -6, -8, 12, 2, '#fff6a4');
  } else if (it.kind === 'treasure' && it.item === 'gem') {
    // FACETED RUBY / SAPPHIRE JEWEL (+2,000 pts!)
    const isBlue = Math.round(it.x) % 2 === 0;
    const c1 = isBlue ? '#2898ff' : '#e82448';
    const c2 = isBlue ? '#8ef4ff' : '#ff98ae';
    ctx.fillStyle = '#180c1c';
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(9, -12); ctx.lineTo(0, -2); ctx.lineTo(-9, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(7, -12); ctx.lineTo(0, -4); ctx.lineTo(-7, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(4, -12); ctx.lineTo(-3, -12); ctx.closePath(); ctx.fill();
    if (Math.floor(time * 10 + it.x) % 3 === 0) { px(ctx, -2, -16, 5, 1, '#ffffff'); px(ctx, 0, -18, 1, 5, '#ffffff'); }
  } else if (it.kind === 'treasure' && it.item === 'ring') {
    // SPARKLING DIAMOND RING (+3,000 pts!)
    pxOut(ctx, -5, -19, 10, 7, '#64f2ff', '#14344c');
    px(ctx, -3, -18, 5, 3, '#ffffff');
    ctx.strokeStyle = '#ffd838';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.stroke();
    if (Math.floor(time * 10 + it.x) % 3 === 0) { px(ctx, 2, -21, 5, 1, '#ffffff'); px(ctx, 4, -23, 1, 5, '#ffffff'); }
  } else if (it.kind === 'emblem') {
    // ICONIC MS4 METALISH GOLDEN FEVER EMBLEM!!
    ctx.save();
    ctx.globalAlpha = 0.34 + Math.sin(time * 14) * 0.14;
    ctx.fillStyle = '#ffe048';
    ctx.beginPath(); ctx.arc(0, -13, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#381208';
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(10, -18); ctx.lineTo(10, -8); ctx.lineTo(0, -2); ctx.lineTo(-10, -8); ctx.lineTo(-10, -18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd430';
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(8, -17); ctx.lineTo(8, -9); ctx.lineTo(0, -4); ctx.lineTo(-8, -9); ctx.lineTo(-8, -17);
    ctx.closePath(); ctx.fill();
    px(ctx, -4, -16, 8, 6, '#e02820');
    px(ctx, -2, -15, 4, 4, '#fff8b8');
  } else if (it.kind === 'golden_egg') {
    // LEGENDARY VILLAGE CHICKEN GOLDEN EGG (+5,000 pts!)
    ctx.save();
    ctx.globalAlpha = 0.3 + Math.sin(time * 12) * 0.12;
    ctx.fillStyle = '#ffe852';
    ctx.beginPath(); ctx.arc(0, -9, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#4c2c06';
    ctx.beginPath(); ctx.ellipse(0, -9, 6.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd838';
    ctx.beginPath(); ctx.ellipse(0, -9, 5.2, 7.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath(); ctx.ellipse(-1.8, -12, 1.8, 2.8, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (it.kind === 'medal') {
    // CLASSIC METAL SLUG MILITARY HONOR MEDAL WITH RED RIBBON (+1,000 pts!)
    pxOut(ctx, -5, -23, 10, 8, '#d82828', '#380a0a');
    px(ctx, -2, -22, 4, 7, '#ffffff');
    px(ctx, -1, -22, 2, 7, '#3468d8');
    const mCol = it.tier === 'bronze' ? '#d47c38' : (it.tier === 'silver' ? '#d8e4f0' : '#ffd838');
    pxOut(ctx, -6, -15, 12, 12, mCol, '#4c2c06');
    px(ctx, -4, -13, 8, 8, '#fff6d8');
    px(ctx, -2, -11, 4, 4, mCol);
  } else {
    // SPINNING GOLD COIN (+1,000 pts!)
    const spin = Math.max(3, Math.round(Math.abs(Math.cos(time * 9 + it.x)) * 13));
    pxOut(ctx, -spin / 2, -17, spin, 14, '#ffd838', '#4c2c06');
    px(ctx, -spin / 4, -15, Math.max(1, spin / 2), 9, '#fff8b8');
    if (Math.floor(time * 10 + it.x) % 4 === 0) {
      px(ctx, 5, -19, 4, 1, '#ffffff');
      px(ctx, 7, -21, 1, 5, '#ffffff');
    }
  }
  ctx.restore();
}

// ==================== 6B. FAMOUS METAL SLUG CHICKEN LIFE-CYCLE EASTER EGG (EGG -> CHICK -> HEN -> GOLDEN EGG!) ====================
export function drawChicken(ctx, ch, time) {
  ctx.save();
  ctx.translate(Math.round(ch.x), Math.round(ch.y));
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 0, ch.stage === 'egg' ? 5 : 8, 2, 0, 0, Math.PI * 2); ctx.fill();

  if (ch.stage === 'egg') {
    const wiggle = Math.sin(time * 18 + ch.seed) * (ch.age > 3.5 ? 0.2 : 0.04);
    ctx.rotate(wiggle);
    ctx.fillStyle = '#382a1c';
    ctx.beginPath(); ctx.ellipse(0, -6, 5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8f0dc';
    ctx.beginPath(); ctx.ellipse(0, -6, 4, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    px(ctx, -2, -8, 1.5, 2, '#ffffff');
  } else if (ch.stage === 'chick') {
    if (ch.facing < 0) ctx.scale(-1, 1);
    const hop = Math.abs(Math.sin(time * 14 + ch.seed)) * 3;
    ctx.translate(0, -hop);
    px(ctx, -2, -2, 1.5, 3, '#e88a24'); px(ctx, 1, -2, 1.5, 3, '#e88a24');
    pxOut(ctx, -4, -9, 8, 7, '#ffe448', '#4c3408');
    px(ctx, 2, -7, 1.5, 1.5, '#181410'); // eye
    px(ctx, 4, -6, 3, 2, '#ff7e18');     // tiny beak
  } else {
    // Full Adult Village Hen (or shimmering Golden Hen!)
    if (ch.facing < 0) ctx.scale(-1, 1);
    const peck = (Math.sin(time * 3.2 + ch.seed) > 0.72) ? 0.35 : 0;
    const walkBob = Math.abs(ch.vx) > 2 ? Math.abs(Math.sin(time * 14 + ch.seed)) * 2 : 0;
    ctx.translate(0, -walkBob);
    ctx.rotate(peck);
    const body = ch.stage === 'golden_hen' ? '#ffe048' : '#f8f6ee';
    const wing = ch.stage === 'golden_hen' ? '#f0a818' : '#dcd8cc';
    px(ctx, -2, -3, 1.5, 4, '#e88a24'); px(ctx, 2, -3, 1.5, 4, '#e88a24');
    pxOut(ctx, -7, -12, 13, 9, body, '#28221c');
    px(ctx, -5, -10, 7, 5, wing);         // wing
    pxOut(ctx, 3, -17, 6, 7, body, '#28221c'); // head
    px(ctx, 4, -20, 4, 3, '#e02820');     // red comb!
    px(ctx, 7, -15, 1.5, 1.5, '#141210'); // eye
    px(ctx, 9, -14, 3, 2, '#ff8e18');     // beak
    px(ctx, -9, -14, 3, 4, body);         // tail feathers
  }
  ctx.restore();
}

// ==================== 6C. ICONIC MS3 BRANCHING ROUTE FORK SIGNPOST (ROUTE A ⬆ vs ROUTE B ➡) ====================
export function drawRouteFork(ctx, fork, time) {
  if (!fork || fork.chosen) return;
  const rx = Math.round(fork.x), ry = Math.round(fork.y);
  const pulse = Math.sin(time * 8) * 3;
  ctx.save();
  ctx.translate(rx, ry);

  // Heavy wooden/steel military fork signpost pole
  pxOut(ctx, -3, -64, 6, 64, '#6e5232', '#1c1208');
  px(ctx, -1, -62, 2, 60, '#9c784a');

  // UPPER ROUTE A Signboard (Electric Cyan-Gold glowing arrow pointing UP-RIGHT!)
  ctx.save();
  ctx.translate(0, -56 + pulse * 0.4);
  pxOut(ctx, -36, -15, 76, 15, '#143858', '#68f2ff');
  ctx.fillStyle = '#ffe868';
  ctx.font = '900 7.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('⬆ ROUTE A 跳上秘道', 2, -5);
  ctx.restore();

  // LOWER ROUTE B Signboard (Fiery Amber-Red glowing arrow pointing RIGHT!)
  ctx.save();
  ctx.translate(pulse * 0.5, -34);
  pxOut(ctx, -36, -14, 76, 14, '#5a1c14', '#ff9838');
  ctx.fillStyle = '#fff4c8';
  ctx.font = '900 7.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('➡ ROUTE B 正面強攻', 2, -4.5);
  ctx.restore();

  ctx.restore();
}

// ==================== 7. ALL 6 COLOSSAL BOSSES + ALLEN O'NEIL GATEKEEPER MINI-BOSS ====================
export function drawBoss(ctx, boss, time) {
  ctx.save();
  ctx.translate(Math.round(boss.x), Math.round(boss.y));
  const flash = boss.hitFlash > 0;
  const hpRatio = Math.max(0, boss.hp / boss.maxHp);
  const kind = boss.kind || (boss.missionId === 6 ? 'morden_hido' : 'iron_nokana');
  const spKey = boss.spriteKey || 'boss1';

  // Allen O'Neil shout callout bubble ("C'MON BOY!" / "GO HOME!")
  if (kind === 'allen' && boss.shoutTimer > 0 && boss.shoutText) {
    pxOut(ctx, -34, -76, 68, 12, '#fff5d4', '#1c0c08');
    ctx.fillStyle = '#d82018';
    ctx.font = '900 7.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(boss.shoutText, 0, -68);
  }

  if (kind === 'allen') {
    // Muscular bald M60 sergeant Allen O'Neil — REAL articulated sprinting boots!!
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
    const moving = Math.abs(boss.vx || 0) > 6;
    const recoil = boss.fireAnim > 0 ? 3 : 0;
    drawArticulatedChar(ctx, 'boss_allen', 58, {
      fwd: -1,
      mode: moving ? 'run' : 'idle',
      walkPhase: boss.walkPhase || (time * 12),
      recoilX: recoil,
      flash,
      offsetY: 2,
      breath: Math.sin(time * 5) * 0.8,
    });
    if (boss.fireAnim > 0.03) {
      ctx.fillStyle = '#ff9824';
      ctx.beginPath(); ctx.ellipse(-30, -30, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(-26, -30, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  const isAerial = ['morden_hido', 'riberts', 'ufo_rugname', 'root_mars', 'avatar_evil'].includes(kind);
  if (isAerial) {
    const hover = Math.sin(time * (kind === 'avatar_evil' ? 3.5 : 4.5)) * 7;
    ctx.translate(0, Math.round(hover));
    // Glowing hovering thruster / energy wave rings beneath aerial bosses!
    if (!flash) {
      ctx.save();
      ctx.globalAlpha = 0.25 + Math.sin(time * 16) * 0.1;
      ctx.strokeStyle = (kind === 'ufo_rugname' || kind === 'root_mars') ? '#5ef2ff' : (kind === 'avatar_evil' ? '#ff4438' : '#ffe888');
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 8, 48 + Math.sin(time * 12) * 6, 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    const drawH = kind === 'riberts' ? 124 : (kind === 'ufo_rugname' ? 128 : (kind === 'avatar_evil' ? 148 : 138));
    if (!drawSpriteCentered(ctx, spKey, drawH, flash, 0, 14)) {
      drawSpriteCentered(ctx, 'boss3', 132, flash, 0, 12);
    }
    if (Math.floor(time * 38) % 2 === 0) {
      if (kind === 'riberts') {
        px(ctx, -64, -98, 46, 2, 'rgba(225, 244, 255, 0.65)');
        px(ctx, 18, -98, 46, 2, 'rgba(225, 244, 255, 0.65)');
      } else if (kind === 'morden_hido') {
        px(ctx, -68, -112, 136, 2, 'rgba(225, 244, 255, 0.58)');
      }
    }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.ellipse(0, 0, 84, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    const drawH = kind === 'invader_queen' ? 148 : (kind === 'aeshi' ? 142 : 138);
    if (kind === 'walker') {
      // IRON STRIDER HEAVY MECH BOSS REALLY STOMPS WITH MASSIVE BIPEDAL ARMORED LEGS!!
      drawArticulatedMech(ctx, spKey, drawH, {
        fwd: -1,
        mode: 'run',
        walkPhase: boss.walkPhase || (time * 4.5),
        waist: 0.56,
        hipX: 4,
        flash,
        palette: { mid: '#646e52', hi: '#8e9a76', lo: '#3d4534', joint: '#282e24', foot: '#384030' },
        scaleFoot: 2.1,
        offsetY: 4,
      });
    } else if (kind === 'huge_hermit') {
      // HUGE HERMIT GIANT CRAB TANK REALLY SCUTTLES WITH 6 ARTICULATED CRAB LEGS!!
      drawArticulatedHermit(ctx, spKey, drawH, boss.walkPhase || (time * 8), flash);
    } else {
      const rumble = Math.sin(time * 18) * 1.2;
      ctx.translate(0, rumble);
      if (!drawSpriteCentered(ctx, spKey, drawH, flash, 0, 4)) {
        drawSpriteCentered(ctx, kind === 'tanioh' ? 'boss2' : 'boss1', 138, flash, 0, 4);
      }
      if (['iron_nokana', 'tanioh', 'shoe_karn'].includes(kind) && !flash) {
        drawRollingTreads(ctx, 54, boss.walkPhase || (time * 3), -4, 6);
      }
    }
  }

  if (boss.telegraph > 0) {
    const tx = isAerial ? -64 : (kind === 'iron_nokana' ? -86 : -78);
    const ty = isAerial ? -18 : (kind === 'iron_nokana' ? -40 : -88);
    const r = 7 + Math.sin(time * 45) * 4;
    const isCyan = ['morden_hido', 'tanioh', 'aeshi', 'ufo_rugname', 'root_mars'].includes(kind);
    ctx.fillStyle = isCyan ? 'rgba(72, 244, 255, 0.85)' : 'rgba(255, 132, 32, 0.88)';
    ctx.beginPath(); ctx.arc(tx, ty, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(tx, ty, r * 0.48, 0, Math.PI * 2); ctx.fill();
  }

  if (hpRatio < 0.6 && Math.floor(time * 9) % 2 === 0) {
    drawExplosionSprite(ctx, -28, -58, 34, 0.85);
  }
  if (hpRatio < 0.28) {
    drawExplosionSprite(ctx, 24, -76, 40, 0.9);
  }

  ctx.restore();
}

// ==================== 7B. ALL 12 DEDICATED HAND-CRAFTED BOSS ARENA SETPIECES ====================
export function drawBossArena(ctx, arenaKind, arenaX, time, W, H, groundY) {
  if (!arenaKind) return;
  const x0 = Math.round(arenaX);
  const w = W;
  const blink = Math.floor(time * 4) % 2 === 0;
  ctx.save();

  if (arenaKind === 'fortress_plaza') {
    // M1 Iron Nokana: Rebel Fortress Concrete Bastion Wall, Broken Gate, Waving Red Banners & Hazard Stripes!
    pxOut(ctx, x0, groundY - 76, w, 76, '#50565c', '#181a1e');
    for (let x = x0 + 10; x < x0 + w - 16; x += 48) {
      px(ctx, x, groundY - 72, 42, 68, '#626a72');
      px(ctx, x + 2, groundY - 70, 38, 4, '#8894a0');
      // Red rebel war banners fluttering!
      if ((x - x0) % 96 === 10) {
        const wave = Math.sin(time * 8 + x) * 2;
        pxOut(ctx, x + 12, groundY - 64, 18, 34, '#b82020', '#240808');
        px(ctx, x + 16 + wave * 0.4, groundY - 54, 10, 10, '#ffe052');
      }
    }
    // Giant Armored Boss Hangar Archway on right side!
    pxOut(ctx, x0 + w - 165, groundY - 118, 150, 118, '#363c44', '#121418');
    pxOut(ctx, x0 + w - 150, groundY - 104, 120, 104, '#14161c', '#0a0c10');
    // Warning yellow/black hazard floor curb
    for (let x = x0; x < x0 + w; x += 24) {
      px(ctx, x, groundY - 4, 12, 4, '#f0c430');
      px(ctx, x + 12, groundY - 4, 12, 4, '#1c1c20');
    }
    // Flashing fortress red alarm lights
    for (const lx of [x0 + 28, x0 + w - 158, x0 + w - 22]) {
      ctx.fillStyle = blink ? '#ff3428' : '#6e1410';
      ctx.beginPath(); ctx.arc(lx, groundY - 82, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (arenaKind === 'airstrip') {
    // M2 Hairbuster Riberts: Military Bomber Airstrip Tarmac, Approach Lights & Control Tower!
    pxOut(ctx, x0 + 18, groundY - 130, 48, 130, '#4e5862', '#181c22'); // Control tower
    pxOut(ctx, x0 + 10, groundY - 144, 64, 24, '#2a3846', '#10161e');
    px(ctx, x0 + 14, groundY - 140, 56, 12, '#78c8e8'); // Glass cab
    // Runway tarmac dashed centerline & flashing approach beacons
    px(ctx, x0, groundY - 4, w, 14, '#2d3238');
    for (let x = x0 + 16; x < x0 + w - 16; x += 44) {
      px(ctx, x, groundY + 1, 24, 3, '#f2e8c8');
      ctx.fillStyle = ((Math.floor(time * 6) + Math.floor(x / 44)) % 3 === 0) ? '#ffe852' : '#ff4824';
      ctx.beginPath(); ctx.arc(x + 12, groundY - 6, 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (arenaKind === 'rail_bridge') {
    // M3 Tani-Oh: Armored Steel Railway Bridge, Cross-Truss Girders & Flashing Railroad Signals!
    for (let x = x0; x < x0 + w; x += 64) {
      pxOut(ctx, x, groundY - 110, 8, 110, '#46586e', '#121822');
      ctx.strokeStyle = '#6e86a0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 4, groundY - 108); ctx.lineTo(x + 64, groundY - 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 64, groundY - 108); ctx.lineTo(x + 4, groundY - 12); ctx.stroke();
    }
    pxOut(ctx, x0, groundY - 114, w, 10, '#5a6e86', '#121822');
    // Heavy steel railway rails & wooden ties!
    pxOut(ctx, x0, groundY - 3, w, 5, '#8ca4be', '#18202a');
    for (let x = x0; x < x0 + w; x += 14) px(ctx, x, groundY + 2, 8, 3, '#58381e');
    // Flashing twin red railway crossing lights
    pxOut(ctx, x0 + 26, groundY - 58, 4, 58, '#8c9aa8', '#141820');
    ctx.fillStyle = blink ? '#ff2c24' : '#4a1010';
    ctx.beginPath(); ctx.arc(x0 + 22, groundY - 48, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = !blink ? '#ff2c24' : '#4a1010';
    ctx.beginPath(); ctx.arc(x0 + 34, groundY - 48, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (arenaKind === 'canyon_citadel') {
    // M4 Shoe & Karn: Red Sandstone Desert Artillery Citadel & Spinning Radar Dish!
    pxOut(ctx, x0, groundY - 62, w, 62, '#8a4e2e', '#2c1408');
    for (let x = x0; x < x0 + w; x += 36) {
      pxOut(ctx, x, groundY - 76, 22, 16, '#a4623c', '#2c1408');
    }
    // Rotating desert radar dish on left tower
    pxOut(ctx, x0 + 32, groundY - 106, 12, 44, '#5a6672', '#14181e');
    const dishW = Math.max(6, Math.abs(Math.cos(time * 2.2)) * 28);
    pxOut(ctx, x0 + 38 - dishW * 0.5, groundY - 120, dishW, 18, '#c8d4e0', '#182028');
  } else if (arenaKind === 'metro_square') {
    // M5 Iron Strider: Ruined Metropolis Monument Plaza & Sparking Broken Streetlamps!
    pxOut(ctx, x0 + 24, groundY - 82, 46, 82, '#5a626c', '#181c22');
    px(ctx, x0 + 30, groundY - 76, 34, 24, '#7c8692');
    for (const lx of [x0 + 96, x0 + 240, x0 + 390]) {
      pxOut(ctx, lx, groundY - 86, 4, 86, '#3e4650', '#10141a');
      pxOut(ctx, lx - 6, groundY - 90, 16, 6, '#ffe888', '#141820');
      if (Math.random() < 0.14) {
        ctx.fillStyle = '#8ef4ff';
        ctx.fillRect(lx - 4 + Math.random() * 8, groundY - 82, 2, 6);
      }
    }
    for (let x = x0; x < x0 + w; x += 28) px(ctx, x, groundY - 2, 24, 5, '#727c88');
  } else if (arenaKind === 'morden_deck') {
    // M6 General Morden Hi-Do: Fortress Command Helipad Deck, Giant Rebel `X` Emblem & Anti-Air Spotlights!
    pxOut(ctx, x0, groundY - 6, w, 16, '#3e4a58', '#101620');
    for (let x = x0; x < x0 + w; x += 24) {
      px(ctx, x, groundY - 5, 12, 4, '#ffe048');
      px(ctx, x + 12, groundY - 5, 12, 4, '#181a20');
    }
    // Giant Command Helipad Emblem & Sweeping Crimson Spotlights!
    pxOut(ctx, x0 + w * 0.5 - 56, groundY - 88, 112, 82, '#2c3440', '#10141c');
    ctx.strokeStyle = '#d82820'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x0 + w * 0.5 - 24, groundY - 72); ctx.lineTo(x0 + w * 0.5 + 24, groundY - 24);
    ctx.moveTo(x0 + w * 0.5 + 24, groundY - 72); ctx.lineTo(x0 + w * 0.5 - 24, groundY - 24);
    ctx.stroke();
    for (const sx of [x0 + 34, x0 + w - 34]) {
      const sway = Math.sin(time * 2 + sx) * 58;
      ctx.fillStyle = 'rgba(255, 68, 48, 0.16)';
      ctx.beginPath(); ctx.moveTo(sx - 6, groundY - 6); ctx.lineTo(sx + 6, groundY - 6);
      ctx.lineTo(sx + sway + 34, 0); ctx.lineTo(sx + sway - 34, 0); ctx.closePath(); ctx.fill();
    }
  } else if (arenaKind === 'pharaoh_chamber') {
    // M7 Aeshi Nero: Ancient Egyptian Hieroglyph Pillars & Blazing Emerald-Gold Braziers!
    for (const pxX of [x0 + 24, x0 + 132, x0 + 348, x0 + w - 48]) {
      pxOut(ctx, pxX, groundY - 150, 26, 150, '#b89452', '#2c1e0c');
      px(ctx, pxX + 4, groundY - 144, 18, 140, '#d8b46c');
      for (let gy = groundY - 130; gy < groundY - 20; gy += 22) {
        px(ctx, pxX + 8, gy, 10, 4, '#6e4e20');
        px(ctx, pxX + 10, gy + 6, 6, 4, '#38c8a2');
      }
    }
    for (const bx of [x0 + 76, x0 + w - 76]) {
      pxOut(ctx, bx - 10, groundY - 24, 20, 24, '#7a5828', '#201408');
      const fl = 14 + Math.sin(time * 24 + bx) * 4;
      ctx.fillStyle = '#ff6a18';
      ctx.beginPath(); ctx.moveTo(bx - 8, groundY - 24); ctx.lineTo(bx, groundY - 24 - fl); ctx.lineTo(bx + 8, groundY - 24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff278';
      ctx.beginPath(); ctx.moveTo(bx - 4, groundY - 24); ctx.lineTo(bx, groundY - 24 - fl * 0.6); ctx.lineTo(bx + 4, groundY - 24); ctx.closePath(); ctx.fill();
    }
  } else if (arenaKind === 'ufo_deck') {
    // M8 Dai-Manji & Rugname: Martian Alloy Hangar Floor & Glowing Cyan Tractor-Beam Conduits!
    pxOut(ctx, x0, groundY - 5, w, 15, '#3a4a62', '#101824');
    for (let x = x0 + 20; x < x0 + w - 20; x += 68) {
      pxOut(ctx, x, groundY - 4, 34, 4, '#44e8ff', '#102438');
      ctx.fillStyle = 'rgba(68, 232, 255, 0.14)';
      ctx.fillRect(x + 4, 24, 26, groundY - 28);
    }
  } else if (arenaKind === 'hermit_highway') {
    // M9 Huge Hermit: Shattered Coastal Highway Overpass, Broken Guardrails & Flashing Road Hazard Cones!
    pxOut(ctx, x0, groundY - 3, w, 16, '#484c54', '#16181e');
    for (let x = x0 + 10; x < x0 + w - 10; x += 52) {
      px(ctx, x, groundY + 3, 28, 3, '#ffd844');
      pxOut(ctx, x + 6, groundY - 16, 4, 14, '#7a8492', '#181c24');
    }
    pxOut(ctx, x0, groundY - 14, w, 4, '#b8c4d0', '#181c24');
    for (const cx of [x0 + 36, x0 + 188]) {
      pxOut(ctx, cx - 5, groundY - 12, 10, 12, '#ff6a18', '#220c06');
      px(ctx, cx - 3, groundY - 7, 6, 2, '#ffffff');
    }
  } else if (arenaKind === 'rootmars_core') {
    // M10 Root Mars: Cosmic Mothership Bio-Tech Brain Chamber Conduits!
    for (const cy of [28, H - 30]) {
      pxOut(ctx, x0, cy - 8, w, 16, '#3c2458', '#140822');
      for (let x = x0 + 16; x < x0 + w; x += 48) {
        ctx.fillStyle = blink ? '#c868ff' : '#58e8ff';
        ctx.beginPath(); ctx.arc(x, cy, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (arenaKind === 'evil_altar') {
    // M11 Avatar of Evil: Ptolemaic Obsidian Pillars & Glowing Crimson Hellfire Runes!
    for (const pxX of [x0 + 22, x0 + 148, x0 + 332, x0 + w - 48]) {
      pxOut(ctx, pxX, groundY - 156, 26, 156, '#2e2230', '#0c0810');
      ctx.fillStyle = `rgba(255, 62, 34, ${(0.55 + Math.sin(time * 8 + pxX) * 0.35).toFixed(2)})`;
      for (let ry = groundY - 134; ry < groundY - 18; ry += 24) {
        ctx.fillRect(pxX + 8, ry, 10, 4);
        ctx.fillRect(pxX + 11, ry - 3, 4, 10);
      }
    }
    ctx.fillStyle = 'rgba(255, 52, 24, 0.22)';
    ctx.fillRect(x0, groundY - 10, w, 12);
  } else if (arenaKind === 'queen_throne') {
    // M12 Invader Queen: Bioluminescent Venusian Hive Egg Pods & Pulsing Bio-Veins!
    for (let x = x0 + 22; x < x0 + w - 22; x += 72) {
      const pulse = Math.sin(time * 5 + x) * 2;
      ctx.fillStyle = '#48185a';
      ctx.beginPath(); ctx.ellipse(x, groundY - 16, 14 + pulse * 0.4, 18 + pulse * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a842e8';
      ctx.beginPath(); ctx.ellipse(x - 2, groundY - 20, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8ef8ff';
      ctx.beginPath(); ctx.arc(x - 3, groundY - 22, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ==================== 7C. CHASE SEQUENCE ACTIVE PURSUERS (HUGE HERMIT / CONVOY / GUNSHIP / SWARM!) ====================
export function drawPursuer(ctx, pur, time) {
  ctx.save();
  ctx.translate(Math.round(pur.x), Math.round(pur.y));
  const flash = pur.hitFlash > 0;
  if (pur.kind === 'hermit_chase') {
    // Legendary MS3 Highway Chase: Huge Hermit scuttling relentlessly from the left (mirrored facing RIGHT)!
    ctx.save();
    ctx.scale(-1, 1);
    drawArticulatedHermit(ctx, 'boss_hermit', 132, pur.walkPhase || (time * 12), flash);
    ctx.restore();
  } else if (pur.kind === 'convoy_chase') {
    // Armored Rebel Di-Cokka + Sarubia Convoy roaring from the left with spinning treads!
    ctx.save();
    ctx.scale(-1, 1);
    drawSpriteCentered(ctx, 'dicokka', 66, flash, 0, 2);
    drawRollingTreads(ctx, 28, -(pur.walkPhase || time * 14), -2, 4);
    ctx.restore();
  } else if (pur.kind === 'chopper_chase') {
    // Hi-Do / R-Shobu Strafing Gunship sweeping from left!
    const bob = Math.sin(time * 9) * 5;
    ctx.translate(0, bob);
    ctx.save();
    ctx.scale(-1, 1);
    drawSpriteCentered(ctx, 'rshobu', 64, flash, 0, 8);
    if (Math.floor(time * 36) % 2 === 0) px(ctx, -40, -50, 80, 2, 'rgba(235, 248, 255, 0.7)');
    ctx.restore();
  } else {
    // Rolling Flame Wall / Alien Swarm / Snow Avalanche Wall surging from the left!
    const isAlien = pur.kind === 'alien_chase';
    const isSnow = pur.kind === 'avalanche_chase';
    const c1 = isAlien ? '#9c32e8' : (isSnow ? '#d8f0ff' : '#ff4e14');
    const c2 = isAlien ? '#5ef2ff' : (isSnow ? '#ffffff' : '#ffe858');
    for (let i = 0; i < 6; i++) {
      const yy = -18 - i * 32;
      const r = 24 + Math.sin(time * 18 + i * 1.4) * 6;
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(Math.sin(time * 12 + i) * 8, yy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(6, yy, r * 0.55, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ==================== 8. HD NEOGEO FIREBALL EXPLOSION SPRITE + ADDITIVE FIERY BLOOM ====================
export function drawExplosionSprite(ctx, x, y, size, alpha = 1) {
  const img = SPRITES.explosion;
  ctx.save();
  const a = Math.max(0, Math.min(1, alpha));
  // Warm additive explosion bloom halo!
  if (size >= 26 && a > 0.2) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * 0.26;
    ctx.fillStyle = '#ff8a24';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = a;
  if (img) {
    ctx.drawImage(img, x - size * 0.5, y - size * 0.5, size, size);
  } else {
    ctx.fillStyle = '#ff8820';
    ctx.beginPath(); ctx.arc(x, y, size * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ==================== 9. FULL-COLOR HD HERO SELECT PORTRAITS ====================
export function renderHeroPortrait(canvas, hero) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const W = canvas.width, H = canvas.height;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#384e68');
  g.addColorStop(1, '#101622');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,224,108,0.08)';
  for (let i = -H; i < W; i += 22) ctx.fillRect(i, 0, 8, H);
  ctx.fillStyle = hero.accent || '#ffe052';
  ctx.fillRect(0, 0, W, 6);

  const img = SPRITES[hero.spriteKey];
  if (img) {
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const dh = H - 14;
    const dw = dh * ratio;
    ctx.drawImage(img, (W - dw) * 0.5, H - dh - 4, dw, dh);
  }
}
