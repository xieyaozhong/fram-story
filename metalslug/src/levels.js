// METAL SLUG (越南大戰) — Complete 6-Mission Authentic Arcade Campaign
// Mission 1: Jungle Bridge -> Boss 1: Iron Nokana
// Mission 2: Ruined Canal City -> Boss 2: Hairbuster Riberts (Twin-Rotor VTOL Bomber)
// Mission 3: Snowy Mountain Ridge -> Boss 3: Tani-Oh (Multi-Turret Mountain Dreadnought)
// Mission 4: Red Canyon Convoy -> Boss 4: Shoe & Karn (Desert Armored Dreadnought)
// Mission 5: War-Torn Rebel Metropolis -> Boss 5: Iron Strider (Heavy Assault Walker)
// Final Mission 6: Morden's Final Bridge -> Mini-Boss: Allen O'Neil -> Final Boss: General Morden's Hi-Do!

export const WORLD_W = 480;
export const WORLD_H = 270;
export const GROUND_Y = 232;

// Classic Metal Slug P.O.W. Military Callsign Roster for Authentic Mission-End Parade Tally!
export const POW_CALLSIGNS = [
  'SGT. MARCUS', 'CPL. JONES', 'PVT. TANAKA', 'SGT. MILLER', 'CPL. VANCE',
  'PVT. CHEN', 'SGT. KOWALSKI', 'CPL. RAMIREZ', 'PVT. SATO', 'MAJ. BRIGGS',
  'CPL. OMAR', 'SGT. NOVAK', 'PVT. LIN', 'LT. HAWKINS', 'SGT. ROSSI',
];

export const MISSIONS = [
  // ==================== MISSION 1: JUNGLE BRIDGE ====================
  {
    id: 1,
    code: 'MISSION 1',
    shortLabel: 'M1 叢林大橋',
    name: '叢林瀑布與木橋突襲',
    enName: 'JUNGLE BRIDGE ASSAULT',
    bgm: 'mission1',
    bgKey: 'bg1',
    platKey: 'plat_jungle',
    weather: 'jungle',
    bridges: [[760, 1120], [1680, 1980]],
    campfires: [395, 1465],
    length: 2560,
    bossX: 2450,
    bossKind: 'iron_nokana',
    bossSprite: 'boss1',
    bossName: 'IRON NOKANA · 鐵蜥蜴重裝砲塔戰車',
    bossHp: 420,
    tankSpawnX: 1180,
    platforms: [
      { x: 430, y: 174, w: 76 },
      { x: 860, y: 172, w: 96 },
      { x: 1460, y: 172, w: 84 },
      { x: 2110, y: 170, w: 88 },
    ],
    props: [
      { kind: 'crate', x: 250, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 480 },
      { kind: 'tower', x: 560, drop: { kind: 'bomb' } },
      { kind: 'sandbag', x: 720 },
      { kind: 'barrel', x: 960 },
      { kind: 'crate', x: 1090, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1380 },
      { kind: 'tower', x: 1580, drop: { kind: 'weapon', weapon: 'S' } },
      { kind: 'crate', x: 1840, drop: { kind: 'treasure', item: 'piggy' } },
      { kind: 'barrel', x: 1960 },
      { kind: 'crate', x: 2180, drop: { kind: 'weapon', weapon: 'R' } },
    ],
    pows: [
      { x: 330, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 670, drop: { kind: 'bomb' } },
      { x: 1020, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 1420, drop: { kind: 'meat' } },
      { x: 1790, drop: { kind: 'weapon', weapon: 'F' } },
      { x: 2120, drop: { kind: 'weapon', weapon: 'H' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'rifleman', x: 380, relaxing: true }, { kind: 'rifleman', x: 435, relaxing: true }, { kind: 'officer', x: 500 },
      ] },
      { triggerX: 400, enemies: [
        { kind: 'shield', x: 640 }, { kind: 'rifleman', x: 695 }, { kind: 'bazooka', x: 750 },
      ] },
      { triggerX: 740, lockX: 760, enemies: [
        { kind: 'rifleman', x: 1030 }, { kind: 'officer', x: 1085 },
        { kind: 'sarubia', x: 1130 }, { kind: 'rshobu', x: 1060, y: 74 },
      ] },
      { triggerX: 1220, enemies: [
        { kind: 'rifleman', x: 1455, relaxing: true }, { kind: 'shield', x: 1530 }, { kind: 'bazooka', x: 1600 },
        { kind: 'dicokka', x: 1680 },
      ] },
      { triggerX: 1680, lockX: 1700, enemies: [
        { kind: 'rifleman', x: 1970 }, { kind: 'shield', x: 2020 },
        { kind: 'guntruck', x: 2090 }, { kind: 'rshobu', x: 2040, y: 72 },
      ] },
    ],
  },

  // ==================== MISSION 2: RUINED CANAL CITY ====================
  {
    id: 2,
    code: 'MISSION 2',
    shortLabel: 'M2 廢墟古城',
    name: '廢墟運河城鎮與雙塔砲台',
    enName: 'RUINED CANAL CITY',
    bgm: 'mission2',
    bgKey: 'bg2_city',
    platKey: 'plat_city',
    weather: 'embers',
    bridges: [[900, 1210]],
    campfires: [680, 1740],
    length: 2620,
    bossX: 2510,
    bossKind: 'riberts',
    bossSprite: 'boss_riberts',
    bossName: 'HAIRBUSTER RIBERTS · 巨型雙槳空中轟炸機',
    bossHp: 490,
    tankSpawnX: 1240,
    platforms: [
      { x: 380, y: 174, w: 84 },
      { x: 740, y: 168, w: 94 },
      { x: 1140, y: 174, w: 84 },
      { x: 1620, y: 168, w: 96 },
      { x: 2180, y: 170, w: 92 },
    ],
    props: [
      { kind: 'crate', x: 240, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'sandbag', x: 460 },
      { kind: 'barrel', x: 560 },
      { kind: 'tower', x: 640, drop: { kind: 'meat' } },
      { kind: 'crate', x: 850, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 1050 },
      { kind: 'crate', x: 1380, drop: { kind: 'meat' } },
      { kind: 'tower', x: 1540, drop: { kind: 'weapon', weapon: 'S' } },
      { kind: 'barrel', x: 1820 },
      { kind: 'crate', x: 1960, drop: { kind: 'treasure', item: 'ring' } },
      { kind: 'crate', x: 2210, drop: { kind: 'weapon', weapon: 'C' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 760, drop: { kind: 'meat' } },
      { x: 1120, hyakutaro: true, drop: { kind: 'bomb' } }, // LEGENDARY HADOUKEN P.O.W. HYAKUTARO!
      { x: 1580, drop: { kind: 'weapon', weapon: 'R' } },
      { x: 1920, drop: { kind: 'weapon', weapon: 'F' } },
      { x: 2240, drop: { kind: 'weapon', weapon: 'H' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'rifleman', x: 410 }, { kind: 'shield', x: 470 }, { kind: 'bazooka', x: 540 },
      ] },
      { triggerX: 460, enemies: [
        { kind: 'rifleman', x: 690, relaxing: true }, { kind: 'officer', x: 760 }, { kind: 'guntruck', x: 830 },
      ] },
      { triggerX: 840, lockX: 860, enemies: [
        { kind: 'shield', x: 1120 }, { kind: 'bazooka', x: 1180 },
        { kind: 'dicokka', x: 1220 }, { kind: 'rshobu', x: 1140, y: 70 },
      ] },
      { triggerX: 1340, enemies: [
        { kind: 'officer', x: 1620 }, { kind: 'rifleman', x: 1680 }, { kind: 'sarubia', x: 1750 },
      ] },
      { triggerX: 1760, lockX: 1780, enemies: [
        { kind: 'rifleman', x: 2040 }, { kind: 'shield', x: 2090 }, { kind: 'bazooka', x: 2150 },
        { kind: 'dicokka', x: 2190 }, { kind: 'rshobu', x: 2080, y: 68 },
      ] },
    ],
  },

  // ==================== MISSION 3: SNOWY MOUNTAIN RIDGE ====================
  {
    id: 3,
    code: 'MISSION 3',
    shortLabel: 'M3 冰封雪山',
    name: '冰封雪山絕壁與鐵道防線',
    enName: 'SNOWY MOUNTAIN RIDGE',
    bgm: 'mission3',
    bgKey: 'bg3_snow',
    platKey: 'plat_citadel',
    weather: 'snow',
    bridges: [],
    campfires: [510, 1620],
    length: 2660,
    bossX: 2550,
    bossKind: 'tanioh',
    bossSprite: 'boss_tanioh',
    bossName: 'TANI-OH · 雪山超重型多砲塔巨型戰車',
    bossHp: 560,
    tankSpawnX: 1160,
    platforms: [
      { x: 420, y: 172, w: 86 },
      { x: 880, y: 166, w: 94 },
      { x: 1420, y: 170, w: 88 },
      { x: 1960, y: 166, w: 92 },
      { x: 2240, y: 170, w: 86 },
    ],
    props: [
      { kind: 'crate', x: 240, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 460 },
      { kind: 'tower', x: 640, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'sandbag', x: 820 },
      { kind: 'crate', x: 960, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1320 },
      { kind: 'crate', x: 1520, drop: { kind: 'meat' } },
      { kind: 'tower', x: 1720, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'barrel', x: 1920 },
      { kind: 'crate', x: 2120, drop: { kind: 'treasure', item: 'piggy' } },
      { kind: 'crate', x: 2290, drop: { kind: 'weapon', weapon: 'R' } },
    ],
    pows: [
      { x: 350, drop: { kind: 'weapon', weapon: 'F' } },
      { x: 740, drop: { kind: 'bomb' } },
      { x: 1100, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 1560, drop: { kind: 'meat' } },
      { x: 1880, drop: { kind: 'weapon', weapon: 'L' } },
      { x: 2210, drop: { kind: 'weapon', weapon: 'H' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'commando', x: 390 }, { kind: 'rifleman', x: 460, relaxing: true }, { kind: 'officer', x: 525 },
      ] },
      { triggerX: 480, enemies: [
        { kind: 'shield', x: 740 }, { kind: 'commando', x: 810 }, { kind: 'sarubia', x: 890 },
      ] },
      { triggerX: 840, lockX: 860, enemies: [
        { kind: 'commando', x: 1120 }, { kind: 'bazooka', x: 1185 },
        { kind: 'dicokka', x: 1230 }, { kind: 'rshobu', x: 1150, y: 70 },
      ] },
      { triggerX: 1340, enemies: [
        { kind: 'commando', x: 1600, relaxing: true }, { kind: 'officer', x: 1665 }, { kind: 'guntruck', x: 1760 },
      ] },
      { triggerX: 1800, lockX: 1820, enemies: [
        { kind: 'commando', x: 2090 }, { kind: 'shield', x: 2145 },
        { kind: 'sarubia', x: 2210 }, { kind: 'rshobu', x: 2120, y: 66 }, { kind: 'rshobu', x: 2240, y: 82 },
      ] },
    ],
  },

  // ==================== MISSION 4: RED CANYON CONVOY ====================
  {
    id: 4,
    code: 'MISSION 4',
    shortLabel: 'M4 紅砂峽谷',
    name: '紅砂峽谷裝甲車隊',
    enName: 'RED CANYON CONVOY',
    bgm: 'mission4',
    bgKey: 'bg2',
    platKey: 'plat_desert',
    weather: 'desert',
    bridges: [],
    campfires: [420, 1590],
    length: 2680,
    bossX: 2570,
    bossKind: 'shoe_karn',
    bossSprite: 'boss2',
    bossName: 'SHOE & KARN · 紅砂雙塔裝甲巨艦',
    bossHp: 610,
    tankSpawnX: 1160,
    platforms: [
      { x: 460, y: 172, w: 84 },
      { x: 960, y: 170, w: 94 },
      { x: 1600, y: 170, w: 90 },
      { x: 2220, y: 168, w: 90 },
    ],
    props: [
      { kind: 'crate', x: 240, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 440 },
      { kind: 'sandbag', x: 640 },
      { kind: 'crate', x: 820, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'barrel', x: 1040 },
      { kind: 'tower', x: 1380, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1540 },
      { kind: 'crate', x: 1760, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'barrel', x: 1980 },
      { kind: 'crate', x: 2080, drop: { kind: 'treasure', item: 'ring' } },
      { kind: 'crate', x: 2260, drop: { kind: 'weapon', weapon: 'S' } },
    ],
    pows: [
      { x: 350, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 740, drop: { kind: 'weapon', weapon: 'F' } },
      { x: 1090, drop: { kind: 'meat' } },
      { x: 1520, hyakutaro: true, drop: { kind: 'weapon', weapon: 'L' } }, // HYAKUTARO IN MISSION 4!
      { x: 1890, drop: { kind: 'meat' } },
      { x: 2210, drop: { kind: 'weapon', weapon: 'R' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'arab', x: 390 }, { kind: 'arab', x: 455 }, { kind: 'bazooka', x: 520 },
      ] },
      { triggerX: 460, enemies: [
        { kind: 'guntruck', x: 740 }, { kind: 'arab', x: 790 }, { kind: 'officer', x: 845 },
      ] },
      { triggerX: 800, lockX: 820, enemies: [
        { kind: 'arab', x: 1080 }, { kind: 'sarubia', x: 1150 },
        { kind: 'dicokka', x: 1210 }, { kind: 'rshobu', x: 1120, y: 72 },
      ] },
      { triggerX: 1320, enemies: [
        { kind: 'bazooka', x: 1580 }, { kind: 'arab', x: 1640 },
        { kind: 'dicokka', x: 1740 }, { kind: 'guntruck', x: 1820 },
      ] },
      { triggerX: 1780, lockX: 1800, enemies: [
        { kind: 'arab', x: 2070 }, { kind: 'shield', x: 2120 }, { kind: 'officer', x: 2165 },
        { kind: 'dicokka', x: 2210 }, { kind: 'rshobu', x: 2100, y: 68 }, { kind: 'rshobu', x: 2230, y: 84 },
      ] },
    ],
  },

  // ==================== MISSION 5: WAR-TORN REBEL METROPOLIS ====================
  {
    id: 5,
    code: 'MISSION 5',
    shortLabel: 'M5 戰火都市',
    name: '戰火都市防衛線',
    enName: 'WAR-TORN METROPOLIS',
    bgm: 'mission5',
    bgKey: 'bg5_metropolis',
    platKey: 'plat_metropolis',
    weather: 'embers',
    bridges: [],
    campfires: [620, 1810],
    length: 2740,
    bossX: 2630,
    bossKind: 'walker',
    bossSprite: 'boss_walker',
    bossName: 'IRON STRIDER · 重裝多砲雙足機甲',
    bossHp: 670,
    tankSpawnX: 1220,
    platforms: [
      { x: 400, y: 170, w: 92 },
      { x: 920, y: 166, w: 96 },
      { x: 1500, y: 168, w: 94 },
      { x: 2040, y: 166, w: 92 },
      { x: 2310, y: 170, w: 88 },
    ],
    props: [
      { kind: 'crate', x: 230, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'sandbag', x: 440 },
      { kind: 'barrel', x: 520 },
      { kind: 'tower', x: 700, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 980 },
      { kind: 'crate', x: 1120, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1460 },
      { kind: 'tower', x: 1700, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'crate', x: 1940, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 2090 },
      { kind: 'crate', x: 2200, drop: { kind: 'treasure', item: 'piggy' } },
      { kind: 'crate', x: 2350, drop: { kind: 'weapon', weapon: 'R' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 790, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 1160, drop: { kind: 'bomb' } },
      { x: 1590, drop: { kind: 'weapon', weapon: 'C' } },
      { x: 1980, drop: { kind: 'meat' } },
      { x: 2310, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'rifleman', x: 390 }, { kind: 'shield', x: 455 }, { kind: 'bazooka', x: 520 }, { kind: 'officer', x: 580 },
      ] },
      { triggerX: 500, enemies: [
        { kind: 'guntruck', x: 780 }, { kind: 'commando', x: 840 }, { kind: 'bazooka', x: 910 },
      ] },
      { triggerX: 860, lockX: 880, enemies: [
        { kind: 'officer', x: 1140 }, { kind: 'shield', x: 1190 },
        { kind: 'dicokka', x: 1245 }, { kind: 'sarubia', x: 1300 }, { kind: 'rshobu', x: 1180, y: 68 },
      ] },
      { triggerX: 1380, enemies: [
        { kind: 'commando', x: 1640 }, { kind: 'arab', x: 1700 }, { kind: 'guntruck', x: 1780 }, { kind: 'dicokka', x: 1860 },
      ] },
      { triggerX: 1860, lockX: 1880, enemies: [
        { kind: 'officer', x: 2140 }, { kind: 'commando', x: 2195 }, { kind: 'bazooka', x: 2255 },
        { kind: 'dicokka', x: 2295 }, { kind: 'rshobu', x: 2160, y: 64 }, { kind: 'rshobu', x: 2280, y: 80 },
      ] },
    ],
  },

  // ==================== FINAL MISSION 6: MORDEN'S FINAL BRIDGE ====================
  {
    id: 6,
    code: 'FINAL MISSION',
    shortLabel: 'M6 摩登決戰',
    name: '摩登要塞鐵橋最終決戰',
    enName: "FINAL BRIDGE · MORDEN'S CITADEL",
    bgm: 'mission6',
    bgKey: 'bg3',
    platKey: 'plat_citadel',
    weather: 'snow',
    bridges: [[780, 1180], [1740, 2120]],
    campfires: [],
    length: 2960,
    minibossX: 1720, // ALLEN O'NEIL ("C'MON BOY!") GATEKEEPER MINI-BOSS!
    bossX: 2840,
    bossKind: 'morden_hido',
    bossSprite: 'boss3',
    bossName: "GENERAL MORDEN'S HI-DO · 摩登元帥空中重砲母艦",
    bossHp: 760,
    tankSpawnX: 1260,
    platforms: [
      { x: 440, y: 172, w: 88 },
      { x: 1000, y: 168, w: 94 },
      { x: 1580, y: 168, w: 92 },
      { x: 2180, y: 168, w: 92 },
      { x: 2510, y: 166, w: 98 },
    ],
    props: [
      { kind: 'crate', x: 230, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'barrel', x: 480 },
      { kind: 'tower', x: 680, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 960 },
      { kind: 'crate', x: 1120, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1460 },
      { kind: 'crate', x: 1590, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'tower', x: 1960, drop: { kind: 'weapon', weapon: 'R' } },
      { kind: 'crate', x: 2140, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 2280 },
      { kind: 'crate', x: 2410, drop: { kind: 'treasure', item: 'ring' } },
      { kind: 'crate', x: 2550, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 780, drop: { kind: 'weapon', weapon: 'R' } },
      { x: 1150, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 1540, hyakutaro: true, drop: { kind: 'weapon', weapon: 'C' } }, // HYAKUTARO JOINS FINAL ASSAULT!
      { x: 2040, drop: { kind: 'bomb' } },
      { x: 2290, drop: { kind: 'meat' } },
      { x: 2520, drop: { kind: 'weapon', weapon: 'H' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'commando', x: 390 }, { kind: 'commando', x: 455 }, { kind: 'officer', x: 520 },
      ] },
      { triggerX: 480, enemies: [
        { kind: 'commando', x: 750 }, { kind: 'bazooka', x: 810 }, { kind: 'dicokka', x: 890 },
      ] },
      { triggerX: 850, lockX: 870, enemies: [
        { kind: 'commando', x: 1130 }, { kind: 'shield', x: 1190 },
        { kind: 'sarubia', x: 1240 }, { kind: 'rshobu', x: 1180, y: 68 },
      ] },
      // Final push after defeating Allen O'Neil before General Morden!
      { triggerX: 1860, enemies: [
        { kind: 'officer', x: 2140 }, { kind: 'commando', x: 2195 },
        { kind: 'dicokka', x: 2270 }, { kind: 'guntruck', x: 2350 },
      ] },
      { triggerX: 2160, lockX: 2180, enemies: [
        { kind: 'commando', x: 2440 }, { kind: 'bazooka', x: 2500 },
        { kind: 'dicokka', x: 2560 }, { kind: 'rshobu', x: 2450, y: 64 }, { kind: 'rshobu', x: 2580, y: 80 },
      ] },
    ],
  },
];
