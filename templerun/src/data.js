// TEMPLE RUN (神廟逃亡) — Characters, Store Upgrades, Missions, Zones & Save Persistence

export const STORAGE_KEY = 'templerun_save_v1';

export const ZONES = [
  {
    id: 'temple',
    name: '古神廟石道',
    en: 'ANCIENT VIADUCT',
    skyTop: 0x1d689c,
    skyHorizon: 0xe6c88a,
    fogColor: 0xd0bc86,
    fogDensity: 0.0074,
    sunColor: 0xfff0c4,
    ambientColor: 0x6f8e76,
    stoneTint: 0xd6ccb6,
  },
  {
    id: 'bridge',
    name: '峽谷木吊橋',
    en: 'JUNGLE SUSPENSION BRIDGE',
    skyTop: 0x186c6e,
    skyHorizon: 0xaadcc0,
    fogColor: 0x90c4ac,
    fogDensity: 0.0082,
    sunColor: 0xfff4cc,
    ambientColor: 0x5c9480,
    stoneTint: 0xc8b498,
  },
  {
    id: 'cliff',
    name: '斷崖遺跡道',
    en: 'CRUMBLING CLIFF LEDGE',
    skyTop: 0x2f3b6e,
    skyHorizon: 0xe6965e,
    fogColor: 0xcc8456,
    fogDensity: 0.0082,
    sunColor: 0xffc482,
    ambientColor: 0x826a66,
    stoneTint: 0xc9b8a4,
  },
  {
    id: 'inferno',
    name: '聖殿烈焰廊',
    en: 'FORBIDDEN FIRE TEMPLE',
    skyTop: 0x24122a,
    skyHorizon: 0xa83b24,
    fogColor: 0x7a2a1e,
    fogDensity: 0.0094,
    sunColor: 0xff9256,
    ambientColor: 0x6e3e36,
    stoneTint: 0xa68e82,
  },
];

export const RUNNERS = [
  {
    id: 'guy',
    name: '探險家蓋伊',
    en: 'Guy Dangerous',
    cost: 0,
    desc: '經典神廟逃亡主角，身穿卡其探險衣與皮背包，靈活穩健。',
    shirt: 0xc8b07c,
    pants: 0x4b3b2b,
    skin: 0xe6b48a,
    hair: 0x3b2416,
    accent: 0x8c2d19,
    hat: true,
  },
  {
    id: 'scarlett',
    name: '史嘉蕾·福克斯',
    en: 'Scarlett Fox',
    cost: 150,
    desc: '狡黠敏捷的遺跡盜寶專家，酒紅背心與黑長褲，身手矯健。',
    shirt: 0xa82838,
    pants: 0x24262e,
    skin: 0xf0c29e,
    hair: 0xb83818,
    accent: 0xf2c248,
    hat: false,
  },
  {
    id: 'barry',
    name: '巴瑞·龐茲',
    en: 'Barry Bones',
    cost: 300,
    desc: '前都市警官出身的鐵血探險家，深藍戰術服配金色徽章。',
    shirt: 0x264878,
    pants: 0x1e2430,
    skin: 0x8e5838,
    hair: 0x181414,
    accent: 0xffd24c,
    hat: false,
  },
  {
    id: 'karma',
    name: '卡瑪·李',
    en: 'Karma Lee',
    cost: 500,
    desc: '傳奇東方武術家，翡翠金紋勁裝，翻越古神廟如履平地！',
    shirt: 0x1e7c5e,
    pants: 0x1d2624,
    skin: 0xebc09a,
    hair: 0x141418,
    accent: 0xffcc42,
    hat: false,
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
    desc: '延長磁鐵時間並擴大吸取金幣的磁場範圍。',
    statLabel: (lv) => `${(8 + lv * 2.5).toFixed(1)} 秒`,
  },
  {
    id: 'shield',
    name: '幽靈護盾',
    en: 'Invisibility',
    icon: '🛡️',
    maxLv: 5,
    costs: [50, 120, 220, 360, 550],
    desc: '延長無敵透明護盾持續時間，免疫障礙物與跌倒。',
    statLabel: (lv) => `${(7 + lv * 2.5).toFixed(1)} 秒`,
  },
  {
    id: 'boost',
    name: '極速衝刺',
    en: 'Mega Boost',
    icon: '⚡',
    maxLv: 5,
    costs: [75, 160, 280, 420, 620],
    desc: '自動轉彎並撞碎一切障礙，升級大幅增加衝刺距離！',
    statLabel: (lv) => `${200 + lv * 90} 公尺`,
  },
  {
    id: 'megacoin',
    name: '巨型金幣',
    en: 'Mega Coin',
    icon: '🪙',
    maxLv: 5,
    costs: [40, 100, 190, 320, 500],
    desc: '拾取巨型金幣時直接獲得海量金幣爆發獎勵！',
    statLabel: (lv) => `+${40 + lv * 25} 枚`,
  },
  {
    id: 'coinval',
    name: '高價寶幣',
    en: 'Coin Values',
    icon: '💎',
    maxLv: 5,
    costs: [80, 180, 320, 500, 750],
    desc: '提早出現 2 倍紅幣與 3 倍藍寶石金幣，賺幣速度倍增！',
    statLabel: (lv) => `紅幣 ${Math.max(150, 750 - lv * 120)}m 起`,
  },
];

export const MISSIONS = [
  { id: 'dist_500',   title: '初入古廟',     desc: '單場逃亡達到 500 公尺',       reward: 80,  check: (r) => r.distance >= 500 },
  { id: 'coins_100',  title: '奪寶獵人',     desc: '單場收集 100 枚金幣',         reward: 100, check: (r) => r.coins >= 100 },
  { id: 'turns_8',    title: '神廟疾轉手',   desc: '單場成功完成 8 次 90° 急轉彎', reward: 100, check: (r) => r.turns >= 8 },
  { id: 'dist_1200',  title: '穿越吊橋',     desc: '單場逃亡達到 1,200 公尺',     reward: 180, check: (r) => r.distance >= 1200 },
  { id: 'score_25k',  title: '傳說分數',     desc: '單場分數突破 25,000 分',      reward: 220, check: (r) => r.score >= 25000 },
  { id: 'power_3',    title: '神力加身',     desc: '單場拾取 3 個道具',           reward: 150, check: (r) => r.powerups >= 3 },
  { id: 'dist_2500',  title: '聖殿征服者',   desc: '單場逃亡達到 2,500 公尺',     reward: 350, check: (r) => r.distance >= 2500 },
  { id: 'score_80k',  title: '神廟逃亡之王', desc: '單場分數突破 80,000 分',      reward: 500, check: (r) => r.score >= 80000 },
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
