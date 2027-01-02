// TEMPLE RUN (神廟逃亡) — Authentic 2011 Original Runners, Upgrades, Missions, Zones & Save

export const STORAGE_KEY = 'templerun_save_v1';

// Zone look. Colours are plain sRGB: the sky shader and the fog both show them exactly as written here.
export const ZONES = [
  {
    id: 'temple',
    name: '古神廟苔石道',
    en: 'ANCIENT TEMPLE VIADUCT',
    skyTop: 0x2f8fb4,
    skyHorizon: 0xf3dca6,
    fogColor: 0xd9cba0,
    fogDensity: 0.0076,
    ridgeFar: 0xa9b48c,
    ridgeNear: 0x6f8f66,
    sunColor: 0xffe2a6,
    sunPower: 3.1,
    hemiSky: 0xfff0d2,
    hemiGround: 0x5b6b45,
    hemiPower: 1.75,
    leaf: 0xf4f2d8,
    mote: 0xffe9a8,
    moteRise: 0.1,
  },
  {
    id: 'bridge',
    name: '叢林沼澤木棧道',
    en: 'JUNGLE BOARDWALK',
    skyTop: 0x2f7468,
    skyHorizon: 0xcfe3bd,
    fogColor: 0xa3c4a2,
    fogDensity: 0.0104,
    ridgeFar: 0x86ae93,
    ridgeNear: 0x4b7d62,
    sunColor: 0xf4f6c6,
    sunPower: 2.5,
    hemiSky: 0xe6fbe2,
    hemiGround: 0x3f6a4c,
    hemiPower: 1.95,
    leaf: 0xd8f2d4,
    mote: 0xb8ff7a,
    moteRise: 0.25,
  },
  {
    id: 'cliff',
    name: '崩塌懸崖古道',
    en: 'CRUMBLING CLIFF RUINS',
    skyTop: 0x4a4a7c,
    skyHorizon: 0xffb070,
    fogColor: 0xdb9468,
    fogDensity: 0.0090,
    ridgeFar: 0xb9776a,
    ridgeNear: 0x7a5260,
    sunColor: 0xffb56a,
    sunPower: 3.3,
    hemiSky: 0xffd9bc,
    hemiGround: 0x5c4a58,
    hemiPower: 1.55,
    leaf: 0xffd6ae,
    mote: 0xffc480,
    moteRise: -0.35,
  },
  {
    id: 'inferno',
    name: '聖殿烈焰火廊',
    en: 'FORBIDDEN FIRE TEMPLE',
    skyTop: 0x2a1426,
    skyHorizon: 0xc4512a,
    fogColor: 0x86351f,
    fogDensity: 0.0112,
    ridgeFar: 0x6b2a22,
    ridgeNear: 0x3a1a1e,
    sunColor: 0xff8a4c,
    sunPower: 2.7,
    hemiSky: 0xff9e74,
    hemiGround: 0x4a2420,
    hemiPower: 1.6,
    leaf: 0x86463c,
    mote: 0xff9a3c,
    moteRise: 1.5,
  },
];

// Authentic original 2011 Temple Run character appearances!
export const RUNNERS = [
  {
    id: 'guy',
    name: '探險家蓋伊',
    en: 'Guy Dangerous',
    cost: 0,
    desc: '原版經典主角：紅褐短髮、微破卡其探險短袖襯衫、墨綠長褲與棕色皮靴，輕裝疾馳逃亡！',
    shirt: 0xd6be8c,
    pants: 0x34462c,
    skin: 0xe6b48c,
    hair: 0xb8431a,
    accent: 0x59371e,
    boots: 0x3d2414,
    hairStyle: 'short',
  },
  {
    id: 'scarlett',
    name: '史嘉蕾·福克斯',
    en: 'Scarlett Fox',
    cost: 150,
    desc: '原版經典女探險家：紅棕馬尾辮、俐落暗酒紅探險上衣與黑色長褲，身手矯健。',
    shirt: 0x8f242c,
    pants: 0x24262c,
    skin: 0xf0c29e,
    hair: 0x9e2f16,
    accent: 0x3a281c,
    boots: 0x241812,
    hairStyle: 'ponytail',
  },
  {
    id: 'barry',
    name: '巴瑞·龐茲',
    en: 'Barry Bones',
    cost: 300,
    desc: '原版經典硬漢警官：俐落平頭、深藍警用戰術上衣配金色警徽與深色長褲。',
    shirt: 0x244675,
    pants: 0x1f2430,
    skin: 0x8a5436,
    hair: 0x181414,
    accent: 0xd9ad3c,
    boots: 0x1c1816,
    hairStyle: 'buzz',
  },
  {
    id: 'karma',
    name: '卡瑪·李',
    en: 'Karma Lee',
    cost: 500,
    desc: '原版東方女武者：烏黑長馬尾、翡翠金紋無袖武道服，在神廟間如履平地！',
    shirt: 0x1c6f52,
    pants: 0x1c2220,
    skin: 0xebc09a,
    hair: 0x121216,
    accent: 0xe6b83a,
    boots: 0x241b14,
    hairStyle: 'ponytail',
  },
];

export const UPGRADES = [
  {
    id: 'magnet',
    name: '磁鐵吸金',
    en: 'Coin Magnet',
    icon: '🧲',
    maxLv: 5,
    costs: [50, 120, 220, 360, 550],
    desc: '延長馬蹄磁鐵時間並擴大吸取周圍古幣的磁場範圍。',
    statLabel: (lv) => `${(8 + lv * 2.5).toFixed(1)} 秒`,
  },
  {
    id: 'shield',
    name: '隱形護盾',
    en: 'Invisibility',
    icon: '🛡️',
    maxLv: 5,
    costs: [50, 120, 220, 360, 550],
    desc: '延長透明無敵護盾時間，自由穿越樹根、噴火與拱門陷阱。',
    statLabel: (lv) => `${(7 + lv * 2.5).toFixed(1)} 秒`,
  },
  {
    id: 'boost',
    name: '極速衝刺',
    en: 'Mega Boost',
    icon: '⚡',
    maxLv: 5,
    costs: [75, 160, 280, 420, 620],
    desc: '自動轉彎並高速衝破一切阻礙，升級大幅延長衝刺距離！',
    statLabel: (lv) => `${200 + lv * 90} 公尺`,
  },
  {
    id: 'megacoin',
    name: '巨型金幣',
    en: 'Mega Coin',
    icon: '🪙',
    maxLv: 5,
    costs: [40, 100, 190, 320, 500],
    desc: '拾取巨型馬雅金幣時直接獲得大量金幣爆發獎勵！',
    statLabel: (lv) => `+${40 + lv * 25} 枚`,
  },
  {
    id: 'coinval',
    name: '高價寶幣',
    en: 'Coin Values',
    icon: '💎',
    maxLv: 5,
    costs: [80, 180, 320, 500, 750],
    desc: '提早解鎖 2 倍紅寶石幣與 3 倍藍寶石幣，累積財富倍增！',
    statLabel: (lv) => `紅幣 ${Math.max(150, 750 - lv * 120)}m 起`,
  },
];

export const MISSIONS = [
  { id: 'dist_500',   title: '初入古廟',     desc: '單場逃亡達到 500 公尺',        reward: 80,  check: (r) => r.distance >= 500 },
  { id: 'coins_100',  title: '奪寶獵人',     desc: '單場收集 100 枚金幣',          reward: 100, check: (r) => r.coins >= 100 },
  { id: 'turns_8',    title: '神廟疾轉手',   desc: '單場成功完成 8 次 90° 急轉彎', reward: 100, check: (r) => r.turns >= 8 },
  { id: 'dist_1200',  title: '穿越沼澤棧道', desc: '單場逃亡達到 1,200 公尺',      reward: 180, check: (r) => r.distance >= 1200 },
  { id: 'score_25k',  title: '傳說分數',     desc: '單場分數突破 25,000 分',       reward: 220, check: (r) => r.score >= 25000 },
  { id: 'power_3',    title: '神力加身',     desc: '單場拾取 3 個強化道具',        reward: 150, check: (r) => r.powerups >= 3 },
  { id: 'dist_2500',  title: '聖殿征服者',   desc: '單場逃亡達到 2,500 公尺',      reward: 350, check: (r) => r.distance >= 2500 },
  { id: 'score_80k',  title: '神廟逃亡之王', desc: '單場分數突破 80,000 分',       reward: 500, check: (r) => r.score >= 80000 },
];

export function defaultSave() {
  return {
    coins: 120,
    bestScore: 0,
    bestDist: 0,
    totalRuns: 0,
    selectedRunner: 'guy',
    unlockedRunners: ['guy'],
    upgrades: { magnet: 0, shield: 0, boost: 0, megacoin: 0, coinval: 0 },
    completedMissions: [],
    // what the player has already managed to do once or twice; drives the first-run hints
    learn: { jump: 0, slide: 0, dodge: 0, turn: 0, tilt: 0 },
    settings: { music: true, sfx: true, quality: 'auto', pads: 'auto', haptics: true, tilt: true, tiltSense: 'mid' },
    swiper: 0,    // swipes seen so far; the on-screen pads step aside for people who swipe
    tiltLessons: 0, // runs that opened with the stretch for trying to lean the phone
    autoLevel: 0, // quality step this device settled on last time
  };
}

export function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return defaultSave();
    const base = defaultSave();
    return {
      ...base,
      ...raw,
      upgrades: { ...base.upgrades, ...(raw.upgrades || {}) },
      unlockedRunners: Array.isArray(raw.unlockedRunners) && raw.unlockedRunners.length
        ? raw.unlockedRunners : ['guy'],
      completedMissions: Array.isArray(raw.completedMissions) ? raw.completedMissions : [],
      learn: { ...base.learn, ...(raw.learn || {}) },
      settings: { ...base.settings, ...(raw.settings || {}) },
    };
  } catch {
    return defaultSave();
  }
}

export function persistSave(save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {}
}

export function getMultiplier(save) {
  return 1 + (save.completedMissions?.length || 0);
}

export function getRunnerById(id) {
  return RUNNERS.find((r) => r.id === id) || RUNNERS[0];
}
