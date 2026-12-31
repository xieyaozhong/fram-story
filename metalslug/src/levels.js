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

export const SERIES_ERAS = [
  { id: 'ms1', label: 'MS1 經典六關', subtitle: '摩登叛亂篇 (M1–M6)', range: [0, 5] },
  { id: 'ms2', label: 'MS2/X 火星篇', subtitle: '木乃伊與飛碟 (M7–M8)', range: [6, 7] },
  { id: 'ms3', label: 'MS3 宇宙決戰', subtitle: '喪屍與根源之腦 (M9–M10)', range: [8, 9] },
  { id: 'ms56', label: 'MS4·5·6 終極篇', subtitle: '邪神與金星女王 (M11–M12)', range: [10, 11] },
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
    rumiX: 1290,
    secrets: [
      { x: 310, y: 128, drop: { kind: 'treasure', item: 'piggy' }, label: '叢林瀑布密寶！' },
      { x: 930, y: 118, drop: { kind: 'weapon', weapon: 'L' }, label: '吊橋隱藏雷射槍！' },
      { x: 1850, y: 122, drop: { kind: 'meat' }, label: '樹冠隱藏烤肉！' },
    ],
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
      { kind: 'crate', x: 365, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 480 },
      { kind: 'tower', x: 560, drop: { kind: 'burger' } },
      { kind: 'sandbag', x: 720 },
      { kind: 'barrel', x: 960 },
      { kind: 'crate', x: 1090, drop: { kind: 'fish' } },
      { kind: 'barrel', x: 1380 },
      { kind: 'tower', x: 1580, drop: { kind: 'weapon', weapon: 'S' } },
      { kind: 'crate', x: 1840, drop: { kind: 'banana' } },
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
    darkStage: true,
    rumiX: 1410,
    secrets: [
      { x: 520, y: 116, drop: { kind: 'treasure', item: 'ring' }, label: '古城鐘樓鑽戒！' },
      { x: 1520, y: 118, drop: { kind: 'weapon', weapon: 'G' }, label: '廢墟隱藏超級榴彈！' },
    ],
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
    darkStage: true,
    rumiX: 1360,
    secrets: [
      { x: 590, y: 120, drop: { kind: 'treasure', item: 'piggy' }, label: '雪崖冰封金豬！' },
      { x: 1780, y: 115, drop: { kind: 'meat' }, label: '雪山軍糧密藏！' },
    ],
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
    rumiX: 1420,
    secrets: [
      { x: 660, y: 124, drop: { kind: 'treasure', item: 'ring' }, label: '峽谷岩洞寶石！' },
      { x: 1710, y: 120, drop: { kind: 'weapon', weapon: 'C' }, label: '峽谷隱藏追蹤彈！' },
    ],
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
    darkStage: true,
    rumiX: 1460,
    secrets: [
      { x: 640, y: 116, drop: { kind: 'treasure', item: 'piggy' }, label: '戰火招牌密寶！' },
      { x: 1880, y: 118, drop: { kind: 'weapon', weapon: 'G' }, label: '都市隱藏重砲箱！' },
    ],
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
    darkStage: true,
    secrets: [
      { x: 620, y: 116, drop: { kind: 'weapon', weapon: 'G' }, label: '要塞旗幟隱藏榴彈！' },
      { x: 1960, y: 116, drop: { kind: 'meat' }, label: '鐵橋軍官密糧！' },
    ],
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

  // ==================== ACT II: METAL SLUG 2 / X ====================
  // MISSION 7: EGYPTIAN MUMMY PYRAMID (Camel Slug, Mummy Transformation, [I] Iron Lizard, Aeshi Nero!)
  {
    id: 7,
    era: 'ms2',
    code: 'MS2/X · MISSION 7',
    shortLabel: 'M7 法老金字塔',
    name: '沙漠古墓與木乃伊金字塔',
    enName: 'PHARAOH MUMMY PYRAMID',
    bgm: 'ms2_pyramid',
    bgKey: 'bg7_pyramid',
    platKey: 'plat_pyramid',
    weather: 'desert',
    slugKind: 'camel',
    bridges: [],
    campfires: [430, 1520],
    darkStage: true,
    rumiX: 1340,
    secrets: [
      { x: 560, y: 114, drop: { kind: 'treasure', item: 'piggy' }, label: '法老之眼黃金豬！' },
      { x: 1680, y: 118, drop: { kind: 'antidote' }, label: '古墓隱藏聖水解藥！' },
    ],
    length: 2660,
    bossX: 2550,
    bossKind: 'aeshi',
    bossSprite: 'boss_aeshi',
    bossName: 'AESHI NERO · 法老古墓巨蛇石像機甲',
    bossHp: 640,
    tankSpawnX: 1120,
    platforms: [
      { x: 420, y: 172, w: 86 },
      { x: 890, y: 168, w: 94 },
      { x: 1460, y: 170, w: 92 },
      { x: 2140, y: 168, w: 92 },
    ],
    props: [
      { kind: 'crate', x: 240, drop: { kind: 'weapon', weapon: 'I' } },
      { kind: 'barrel', x: 470 },
      { kind: 'crate', x: 640, drop: { kind: 'antidote' } },
      { kind: 'sandbag', x: 820 },
      { kind: 'crate', x: 1020, drop: { kind: 'weapon', weapon: 'F' } },
      { kind: 'barrel', x: 1360 },
      { kind: 'crate', x: 1520, drop: { kind: 'antidote' } },
      { kind: 'tower', x: 1720, drop: { kind: 'meat' } },
      { kind: 'crate', x: 1960, drop: { kind: 'treasure', item: 'piggy' } },
      { kind: 'crate', x: 2210, drop: { kind: 'weapon', weapon: 'I' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 740, drop: { kind: 'antidote' } },
      { x: 1080, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 1560, drop: { kind: 'meat' } },
      { x: 1920, drop: { kind: 'weapon', weapon: 'L' } },
      { x: 2240, drop: { kind: 'antidote' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'mummy', x: 390 }, { kind: 'mummy', x: 460 }, { kind: 'arab', x: 525 },
      ] },
      { triggerX: 460, enemies: [
        { kind: 'mummy', x: 730 }, { kind: 'mummy', x: 795 }, { kind: 'officer', x: 860 },
      ] },
      { triggerX: 820, lockX: 840, enemies: [
        { kind: 'mummy', x: 1090 }, { kind: 'mummy', x: 1150 },
        { kind: 'sarubia', x: 1210 }, { kind: 'arab', x: 1255 },
      ] },
      { triggerX: 1320, enemies: [
        { kind: 'mummy', x: 1580 }, { kind: 'mummy', x: 1640 }, { kind: 'dicokka', x: 1740 },
      ] },
      { triggerX: 1780, lockX: 1800, enemies: [
        { kind: 'mummy', x: 2050 }, { kind: 'mummy', x: 2110 }, { kind: 'bazooka', x: 2170 },
        { kind: 'dicokka', x: 2220 }, { kind: 'rshobu', x: 2120, y: 70 },
      ] },
    ],
  },

  // MISSION 8: MARTIAN MOTHERSHIP BETRAYAL ([D] Drop Shot, Mars People, Dai-Manji UFO Mothership!)
  {
    id: 8,
    era: 'ms2',
    code: 'MS2/X · MISSION 8',
    shortLabel: 'M8 火星人母艦',
    name: '摩登遭背叛！火星飛碟大侵攻',
    enName: 'MARTIAN MOTHERSHIP INVASION',
    bgm: 'ms2_ufo',
    bgKey: 'bg8_mothership',
    platKey: 'plat_alien',
    weather: 'cosmic',
    slugKind: 'sv001',
    bridges: [],
    campfires: [],
    darkStage: true,
    secrets: [
      { x: 640, y: 114, drop: { kind: 'weapon', weapon: 'L' }, label: '火星能源管線雷射！' },
      { x: 1760, y: 118, drop: { kind: 'treasure', item: 'ring' }, label: '飛碟隱藏星鑽！' },
    ],
    length: 2720,
    bossX: 2600,
    bossKind: 'ufo_rugname',
    bossSprite: 'boss_ufo',
    bossName: 'DAI-MANJI & RUGNAME · 火星人巨型飛碟母艦',
    bossHp: 720,
    tankSpawnX: 1180,
    platforms: [
      { x: 400, y: 170, w: 92 },
      { x: 920, y: 166, w: 96 },
      { x: 1520, y: 168, w: 94 },
      { x: 2200, y: 166, w: 96 },
    ],
    props: [
      { kind: 'crate', x: 230, drop: { kind: 'weapon', weapon: 'D' } },
      { kind: 'barrel', x: 480 },
      { kind: 'crate', x: 680, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'sandbag', x: 860 },
      { kind: 'barrel', x: 1050 },
      { kind: 'crate', x: 1380, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1560 },
      { kind: 'crate', x: 1840, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'crate', x: 2040, drop: { kind: 'treasure', item: 'ring' } },
      { kind: 'crate', x: 2280, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 760, drop: { kind: 'weapon', weapon: 'D' } },
      { x: 1120, hyakutaro: true, drop: { kind: 'bomb' } },
      { x: 1620, drop: { kind: 'meat' } },
      { x: 1980, drop: { kind: 'weapon', weapon: 'R' } },
      { x: 2250, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'mars', x: 390 }, { kind: 'mars', x: 455 }, { kind: 'mars', x: 520 },
      ] },
      { triggerX: 480, enemies: [
        { kind: 'mars', x: 740 }, { kind: 'mars', x: 805 }, { kind: 'commando', x: 870 },
      ] },
      { triggerX: 840, lockX: 860, enemies: [
        { kind: 'mars', x: 1110 }, { kind: 'mars', x: 1170 }, { kind: 'mars', x: 1230 },
        { kind: 'rshobu', x: 1140, y: 68 },
      ] },
      { triggerX: 1340, enemies: [
        { kind: 'mars', x: 1600 }, { kind: 'mars', x: 1660 }, { kind: 'dicokka', x: 1750 },
      ] },
      { triggerX: 1800, lockX: 1820, enemies: [
        { kind: 'mars', x: 2060 }, { kind: 'mars', x: 2120 }, { kind: 'mars', x: 2180 },
        { kind: 'mars', x: 2240 }, { kind: 'rshobu', x: 2160, y: 64 },
      ] },
    ],
  },

  // ==================== ACT III: METAL SLUG 3 ====================
  // MISSION 9: ZOMBIE CITY & HUGE HERMIT (Zombie Mode + Blood Vomit Beam, Slugnoid Mech, Huge Hermit!)
  {
    id: 9,
    era: 'ms3',
    code: 'MS3 · MISSION 9',
    shortLabel: 'M9 喪屍與巨蟹',
    name: '喪屍感染都市與深海巨蟹戰車',
    enName: 'ZOMBIE CITY & HUGE HERMIT',
    bgm: 'ms3_zombie',
    bgKey: 'bg9_zombie',
    platKey: 'plat_metropolis',
    weather: 'embers',
    slugKind: 'slugnoid',
    bridges: [],
    campfires: [540, 1660],
    darkStage: true,
    rumiX: 1420,
    secrets: [
      { x: 580, y: 116, drop: { kind: 'antidote' }, label: '街燈隱藏抗喪屍藥劑！' },
      { x: 1780, y: 116, drop: { kind: 'weapon', weapon: 'G' }, label: '喪屍街區隱藏榴彈！' },
    ],
    length: 2740,
    bossX: 2620,
    bossKind: 'huge_hermit',
    bossSprite: 'boss_hermit',
    bossName: 'HUGE HERMIT · 深海巨蟹裝甲砲艦',
    bossHp: 740,
    tankSpawnX: 1200,
    platforms: [
      { x: 410, y: 170, w: 92 },
      { x: 920, y: 166, w: 96 },
      { x: 1520, y: 168, w: 94 },
      { x: 2220, y: 166, w: 96 },
    ],
    props: [
      { kind: 'crate', x: 230, drop: { kind: 'weapon', weapon: 'S' } },
      { kind: 'barrel', x: 460 },
      { kind: 'crate', x: 650, drop: { kind: 'antidote' } },
      { kind: 'sandbag', x: 840 },
      { kind: 'barrel', x: 1030 },
      { kind: 'crate', x: 1380, drop: { kind: 'antidote' } },
      { kind: 'tower', x: 1620, drop: { kind: 'weapon', weapon: 'F' } },
      { kind: 'crate', x: 1860, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 2040 },
      { kind: 'crate', x: 2280, drop: { kind: 'weapon', weapon: 'G' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 750, drop: { kind: 'antidote' } },
      { x: 1120, drop: { kind: 'weapon', weapon: 'F' } },
      { x: 1580, drop: { kind: 'antidote' } },
      { x: 1960, drop: { kind: 'meat' } },
      { x: 2250, drop: { kind: 'weapon', weapon: 'R' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'zombie', x: 390 }, { kind: 'zombie', x: 455 }, { kind: 'zombie', x: 520 },
      ] },
      { triggerX: 480, enemies: [
        { kind: 'zombie', x: 740 }, { kind: 'zombie', x: 805 }, { kind: 'officer', x: 870 },
      ] },
      { triggerX: 840, lockX: 860, enemies: [
        { kind: 'zombie', x: 1100 }, { kind: 'zombie', x: 1160 }, { kind: 'zombie', x: 1220 },
        { kind: 'guntruck', x: 1265 },
      ] },
      { triggerX: 1340, enemies: [
        { kind: 'zombie', x: 1600 }, { kind: 'zombie', x: 1665 }, { kind: 'sarubia', x: 1750 },
      ] },
      { triggerX: 1820, lockX: 1840, enemies: [
        { kind: 'zombie', x: 2080 }, { kind: 'zombie', x: 2140 }, { kind: 'zombie', x: 2200 },
        { kind: 'dicokka', x: 2250 }, { kind: 'rshobu', x: 2150, y: 66 },
      ] },
    ],
  },

  // MISSION 10: MS3 COSMIC SPACE ASSAULT (FREE-FLIGHT ASTRO SLUG SPACE SHOOTER -> ROOT MARS!!)
  {
    id: 10,
    era: 'ms3',
    code: 'MS3 · FINAL MISSION 10',
    shortLabel: 'M10 宇宙根源之腦',
    name: '宇宙飛船突擊與火星根源之腦',
    enName: 'ASTRO SLUG SPACE ASSAULT & ROOT MARS',
    bgm: 'ms3_space',
    bgKey: 'bg10_space',
    platKey: 'plat_alien',
    weather: 'space',
    spaceMode: true,
    slugKind: 'astro',
    bridges: [],
    campfires: [],
    secrets: [
      { x: 960, y: 84, drop: { kind: 'weapon', weapon: 'L' }, label: '軌道衛星雷射補給！' },
      { x: 1880, y: 92, drop: { kind: 'treasure', item: 'piggy' }, label: '宇宙隕石黃金豬！' },
    ],
    length: 2680,
    bossX: 2560,
    bossKind: 'root_mars',
    bossSprite: 'boss_rootmars',
    bossName: 'ROOT MARS · 火星人終極主腦「根源之腦」',
    bossHp: 780,
    tankSpawnX: 99999, // Starts directly inside Astro Slug Space Rocket!
    platforms: [],
    props: [
      { kind: 'crate', x: 520, y: 120, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'crate', x: 1180, y: 150, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'crate', x: 1840, y: 110, drop: { kind: 'weapon', weapon: 'G' } },
    ],
    pows: [
      { x: 760, y: 135, drop: { kind: 'bomb' } },
      { x: 1480, y: 125, drop: { kind: 'weapon', weapon: 'L' } },
      { x: 2060, y: 145, drop: { kind: 'meat' } },
    ],
    spawns: [
      { triggerX: 160, enemies: [
        { kind: 'mars', x: 430, y: 95 }, { kind: 'mars', x: 480, y: 165 }, { kind: 'rshobu', x: 530, y: 125 },
      ] },
      { triggerX: 540, enemies: [
        { kind: 'mars', x: 820, y: 82 }, { kind: 'mars', x: 870, y: 145 }, { kind: 'mars', x: 920, y: 195 },
        { kind: 'rshobu', x: 960, y: 110 },
      ] },
      { triggerX: 980, lockX: 1000, enemies: [
        { kind: 'mars', x: 1260, y: 86 }, { kind: 'mars', x: 1320, y: 150 }, { kind: 'mars', x: 1370, y: 200 },
        { kind: 'rshobu', x: 1300, y: 95 }, { kind: 'rshobu', x: 1410, y: 175 },
      ] },
      { triggerX: 1520, enemies: [
        { kind: 'mars', x: 1800, y: 85 }, { kind: 'mars', x: 1860, y: 145 }, { kind: 'mars', x: 1920, y: 205 },
        { kind: 'rshobu', x: 1880, y: 115 },
      ] },
      { triggerX: 1900, lockX: 1920, enemies: [
        { kind: 'mars', x: 2180, y: 80 }, { kind: 'mars', x: 2240, y: 140 }, { kind: 'mars', x: 2300, y: 195 },
        { kind: 'rshobu', x: 2220, y: 90 }, { kind: 'rshobu', x: 2330, y: 165 },
      ] },
    ],
  },

  // ==================== ACT IV: METAL SLUG 4 / 5 / 6 ====================
  // MISSION 11: MS5 FLAME CORRIDOR & AVATAR OF EVIL ([G] Super Grenade, Slugnoid, Avatar of Evil!)
  {
    id: 11,
    era: 'ms56',
    code: 'MS5 · MISSION 11',
    shortLabel: 'M11 托勒密邪神殿',
    name: '火焰神殿與托勒密邪神降臨',
    enName: 'FLAME CORRIDOR & AVATAR OF EVIL',
    bgm: 'ms5_temple',
    bgKey: 'bg11_temple',
    platKey: 'plat_temple',
    weather: 'embers',
    slugKind: 'slugnoid',
    bridges: [],
    campfires: [470, 1580],
    darkStage: true,
    rumiX: 1450,
    secrets: [
      { x: 640, y: 114, drop: { kind: 'treasure', item: 'piggy' }, label: '火焰石柱黃金豬！' },
      { x: 1840, y: 114, drop: { kind: 'weapon', weapon: 'G' }, label: '神殿隱藏超級榴彈！' },
    ],
    length: 2780,
    bossX: 2660,
    bossKind: 'avatar_evil',
    bossSprite: 'boss_avatar',
    bossName: 'AVATAR OF EVIL · 托勒密邪神巨型死神幻影',
    bossHp: 820,
    tankSpawnX: 1220,
    platforms: [
      { x: 420, y: 170, w: 92 },
      { x: 960, y: 166, w: 96 },
      { x: 1560, y: 168, w: 94 },
      { x: 2240, y: 166, w: 96 },
    ],
    props: [
      { kind: 'crate', x: 240, drop: { kind: 'weapon', weapon: 'G' } },
      { kind: 'barrel', x: 480 },
      { kind: 'tower', x: 680, drop: { kind: 'weapon', weapon: 'I' } },
      { kind: 'sandbag', x: 880 },
      { kind: 'barrel', x: 1080 },
      { kind: 'crate', x: 1420, drop: { kind: 'meat' } },
      { kind: 'tower', x: 1700, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'crate', x: 1960, drop: { kind: 'treasure', item: 'piggy' } },
      { kind: 'barrel', x: 2120 },
      { kind: 'crate', x: 2320, drop: { kind: 'weapon', weapon: 'G' } },
    ],
    pows: [
      { x: 350, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 780, drop: { kind: 'weapon', weapon: 'C' } },
      { x: 1140, drop: { kind: 'bomb' } },
      { x: 1600, hyakutaro: true, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 2020, drop: { kind: 'meat' } },
      { x: 2300, drop: { kind: 'weapon', weapon: 'G' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'commando', x: 390 }, { kind: 'shield', x: 455 }, { kind: 'officer', x: 520 },
      ] },
      { triggerX: 490, enemies: [
        { kind: 'bazooka', x: 760 }, { kind: 'commando', x: 825 }, { kind: 'guntruck', x: 900 },
      ] },
      { triggerX: 860, lockX: 880, enemies: [
        { kind: 'officer', x: 1140 }, { kind: 'commando', x: 1200 },
        { kind: 'sarubia', x: 1255 }, { kind: 'dicokka', x: 1320 },
      ] },
      { triggerX: 1380, enemies: [
        { kind: 'commando', x: 1640 }, { kind: 'shield', x: 1700 }, { kind: 'dicokka', x: 1790 },
      ] },
      { triggerX: 1840, lockX: 1860, enemies: [
        { kind: 'officer', x: 2120 }, { kind: 'commando', x: 2180 }, { kind: 'bazooka', x: 2240 },
        { kind: 'dicokka', x: 2290 }, { kind: 'rshobu', x: 2160, y: 66 }, { kind: 'rshobu', x: 2290, y: 80 },
      ] },
    ],
  },

  // MISSION 12: MS6 GRAND FINALE — VENUSIAN INVADER HIVE & INVADER QUEEN!!
  {
    id: 12,
    era: 'ms56',
    code: 'MS6 · GRAND FINAL MISSION 12',
    shortLabel: 'M12 金星終極女王',
    name: '終極異星巢穴與金星寄生女王',
    enName: 'VENUSIAN HIVE · INVADER QUEEN',
    bgm: 'ms6_hive',
    bgKey: 'bg12_hive',
    platKey: 'plat_alien',
    weather: 'cosmic',
    slugKind: 'sv001',
    bridges: [],
    campfires: [],
    darkStage: true,
    secrets: [
      { x: 640, y: 114, drop: { kind: 'weapon', weapon: 'L' }, label: '異星囊泡隱藏雷射！' },
      { x: 1860, y: 114, drop: { kind: 'meat' }, label: '巢穴隱藏烤肉！' },
    ],
    length: 2920,
    bossX: 2800,
    bossKind: 'invader_queen',
    bossSprite: 'boss_queen',
    bossName: 'INVADER QUEEN · 金星終極寄生母體女王',
    bossHp: 940,
    tankSpawnX: 1260,
    platforms: [
      { x: 430, y: 170, w: 92 },
      { x: 980, y: 166, w: 96 },
      { x: 1600, y: 168, w: 94 },
      { x: 2180, y: 166, w: 96 },
      { x: 2480, y: 166, w: 96 },
    ],
    props: [
      { kind: 'crate', x: 230, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'barrel', x: 480 },
      { kind: 'crate', x: 700, drop: { kind: 'weapon', weapon: 'G' } },
      { kind: 'barrel', x: 980 },
      { kind: 'crate', x: 1140, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 1480 },
      { kind: 'crate', x: 1640, drop: { kind: 'weapon', weapon: 'C' } },
      { kind: 'crate', x: 1980, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 2160 },
      { kind: 'crate', x: 2340, drop: { kind: 'treasure', item: 'ring' } },
      { kind: 'crate', x: 2520, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 780, drop: { kind: 'weapon', weapon: 'I' } },
      { x: 1180, drop: { kind: 'weapon', weapon: 'D' } },
      { x: 1580, hyakutaro: true, drop: { kind: 'weapon', weapon: 'G' } },
      { x: 2040, drop: { kind: 'bomb' } },
      { x: 2420, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'invader', x: 390 }, { kind: 'invader', x: 460 }, { kind: 'mars', x: 525 },
      ] },
      { triggerX: 480, enemies: [
        { kind: 'invader', x: 750 }, { kind: 'invader', x: 815 }, { kind: 'invader', x: 880 },
      ] },
      { triggerX: 860, lockX: 880, enemies: [
        { kind: 'invader', x: 1130 }, { kind: 'invader', x: 1190 }, { kind: 'mars', x: 1245 },
        { kind: 'invader', x: 1300 }, { kind: 'rshobu', x: 1180, y: 66 },
      ] },
      { triggerX: 1400, enemies: [
        { kind: 'invader', x: 1660 }, { kind: 'invader', x: 1720 }, { kind: 'mars', x: 1785 }, { kind: 'dicokka', x: 1860 },
      ] },
      { triggerX: 1960, lockX: 1980, enemies: [
        { kind: 'invader', x: 2240 }, { kind: 'invader', x: 2300 }, { kind: 'invader', x: 2360 },
        { kind: 'mars', x: 2420 }, { kind: 'rshobu', x: 2280, y: 64 }, { kind: 'rshobu', x: 2420, y: 80 },
      ] },
    ],
  },
];

// ==================== FULL-LENGTH ARCADE STAGE EXPANSION: MULTI-ZONE MAP TRANSITIONS, CHASE SEQUENCES & 12 BOSS ARENAS ====================
const MISSION_STAGE_FLOW = {
  1: {
    bossArena: 'fortress_plaza',
    tankEarlyX: 680,
    zones: [
      { startX: 0, name: 'AREA 1 · 叢林瀑布與吊橋', bgKey: 'bg1', weather: 'jungle', platKey: 'plat_jungle' },
      { startX: 1880, name: 'AREA 2 · 叛軍前線廢城哨站', bgKey: 'bg2_city', weather: 'embers', platKey: 'plat_city', tint: 'rgba(255, 110, 40, 0.08)' },
      { startX: 4160, name: 'BOSS ARENA · 鐵蜥蜴要塞廣場', bgKey: 'bg2_city', weather: 'embers', platKey: 'plat_citadel', darkStage: true, tint: 'rgba(20, 12, 18, 0.18)' },
    ],
    chase: { startX: 2260, endX: 3680, kind: 'convoy_chase', speed: 68, title: 'CHASE!! 裝甲車隊追擊！', sub: '後方叛軍重裝戰車逼近！全速向前衝刺或回頭火力壓制！' },
    z2Enemies: ['rifleman', 'shield', 'officer', 'sarubia', 'guntruck'],
  },
  2: {
    bossArena: 'airstrip',
    tankEarlyX: 760,
    zones: [
      { startX: 0, name: 'AREA 1 · 廢墟運河古城', bgKey: 'bg2_city', weather: 'embers', platKey: 'plat_city' },
      { startX: 1920, name: 'AREA 2 · 戰火內城高架道', bgKey: 'bg5_metropolis', weather: 'embers', platKey: 'plat_metropolis', darkStage: true },
      { startX: 4240, name: 'BOSS ARENA · 軍用轟炸機跑道', bgKey: 'bg5_metropolis', weather: 'embers', platKey: 'plat_metropolis', darkStage: true, tint: 'rgba(255, 76, 36, 0.1)' },
    ],
    chase: { startX: 2300, endX: 3740, kind: 'chopper_chase', speed: 72, title: 'AIR RAID CHASE!! 空襲追擊！', sub: '叛軍武裝直升機低空掃射投彈！加速突破跑道封鎖線！' },
    z2Enemies: ['shield', 'bazooka', 'officer', 'dicokka', 'rshobu'],
  },
  3: {
    bossArena: 'rail_bridge',
    tankEarlyX: 740,
    zones: [
      { startX: 0, name: 'AREA 1 · 冰封雪山絕壁', bgKey: 'bg3_snow', weather: 'snow', platKey: 'plat_citadel', darkStage: true },
      { startX: 1940, name: 'AREA 2 · 雪崩鐵道峽谷', bgKey: 'bg3', weather: 'snow', platKey: 'plat_citadel', darkStage: true, tint: 'rgba(60, 130, 210, 0.12)' },
      { startX: 4300, name: 'BOSS ARENA · 裝甲鐵道終點橋', bgKey: 'bg3_snow', weather: 'snow', platKey: 'plat_citadel', darkStage: true },
    ],
    chase: { startX: 2320, endX: 3780, kind: 'avalanche_chase', speed: 74, title: 'AVALANCHE CHASE!! 雪崩追擊！', sub: '後方暴雪崩塌吞噬山道！快突破雪地突擊隊防線！' },
    z2Enemies: ['commando', 'bazooka', 'officer', 'sarubia', 'rshobu'],
  },
  4: {
    bossArena: 'canyon_citadel',
    tankEarlyX: 720,
    zones: [
      { startX: 0, name: 'AREA 1 · 紅砂峽谷公路', bgKey: 'bg2', weather: 'desert', platKey: 'plat_desert' },
      { startX: 1960, name: 'AREA 2 · 沙漠裝甲車隊追擊道', bgKey: 'bg7_pyramid', weather: 'desert', platKey: 'plat_pyramid', tint: 'rgba(255, 132, 42, 0.1)' },
      { startX: 4320, name: 'BOSS ARENA · 紅砂雙塔要塞陣地', bgKey: 'bg2', weather: 'desert', platKey: 'plat_desert', darkStage: true, tint: 'rgba(68, 28, 12, 0.18)' },
    ],
    chase: { startX: 2340, endX: 3800, kind: 'convoy_chase', speed: 74, title: 'CONVOY CHASE!! 沙漠裝甲追逐戰！', sub: '重裝戰車車隊從沙塵中猛衝而來！邊衝邊掃射障礙！' },
    z2Enemies: ['arab', 'bazooka', 'guntruck', 'dicokka', 'rshobu'],
  },
  5: {
    bossArena: 'metro_square',
    tankEarlyX: 740,
    zones: [
      { startX: 0, name: 'AREA 1 · 戰火都市外環街區', bgKey: 'bg5_metropolis', weather: 'embers', platKey: 'plat_metropolis', darkStage: true },
      { startX: 2000, name: 'AREA 2 · 崩壞古城大道', bgKey: 'bg2_city', weather: 'embers', platKey: 'plat_city', darkStage: true, tint: 'rgba(255, 86, 36, 0.12)' },
      { startX: 4400, name: 'BOSS ARENA · 市政重工廣場', bgKey: 'bg5_metropolis', weather: 'embers', platKey: 'plat_metropolis', darkStage: true },
    ],
    chase: { startX: 2380, endX: 3860, kind: 'chopper_chase', speed: 76, title: 'URBAN PURSUIT!! 都市空地夾擊！', sub: '空中炮艦低空追擊！突破重砲戰線抵達市政廣場！' },
    z2Enemies: ['commando', 'officer', 'shield', 'dicokka', 'guntruck'],
  },
  6: {
    bossArena: 'morden_deck',
    tankEarlyX: 760,
    zones: [
      { startX: 0, name: 'AREA 1 · 摩登要塞外圍鐵橋', bgKey: 'bg3', weather: 'snow', platKey: 'plat_citadel', darkStage: true },
      { startX: 2150, name: 'AREA 2 · 要塞核心突破戰', bgKey: 'bg5_metropolis', weather: 'embers', platKey: 'plat_citadel', darkStage: true, tint: 'rgba(180, 32, 24, 0.12)' },
      { startX: 4620, name: 'FINAL ARENA · 摩登元帥司令空艦甲板', bgKey: 'bg3', weather: 'snow', platKey: 'plat_citadel', darkStage: true },
    ],
    chase: { startX: 2560, endX: 4040, kind: 'chopper_chase', speed: 78, title: 'FINAL BRIDGE CHASE!! 摩登空艦掃射！', sub: '穿越狂戰士艾倫之後，摩登親衛隊展開最終追擊！' },
    z2Enemies: ['commando', 'officer', 'bazooka', 'dicokka', 'sarubia'],
  },
  7: {
    bossArena: 'pharaoh_chamber',
    tankEarlyX: 520, // Early Camel Slug gallop right through Zone 1 -> Tomb Map Transition -> Chase!
    zones: [
      { startX: 0, name: 'AREA 1 · 沙漠營地與金字塔入口', bgKey: 'bg2', weather: 'desert', platKey: 'plat_desert' },
      { startX: 1920, name: 'AREA 2 · 法老古墓地下密道', bgKey: 'bg7_pyramid', weather: 'desert', platKey: 'plat_pyramid', darkStage: true, tint: 'rgba(42, 20, 62, 0.16)' },
      { startX: 4280, name: 'BOSS ARENA · 法老巨蛇祭壇密室', bgKey: 'bg7_pyramid', weather: 'desert', platKey: 'plat_pyramid', darkStage: true, tint: 'rgba(20, 10, 36, 0.24)' },
    ],
    chase: { startX: 2300, endX: 3760, kind: 'flame_chase', speed: 72, title: 'TOMB TRAP CHASE!! 古墓火牆追擊！', sub: '法老機關啟動！騎乘駱駝戰車全速奔馳逃離古墓火浪！' },
    z2Enemies: ['mummy', 'arab', 'officer', 'sarubia', 'dicokka'],
  },
  8: {
    bossArena: 'ufo_deck',
    tankEarlyX: 740,
    zones: [
      { startX: 0, name: 'AREA 1 · 叛軍防空前線', bgKey: 'bg5_metropolis', weather: 'embers', platKey: 'plat_metropolis', darkStage: true },
      { startX: 1960, name: 'AREA 2 · 火星飛碟登艦甲板', bgKey: 'bg8_mothership', weather: 'cosmic', platKey: 'plat_alien', darkStage: true },
      { startX: 4360, name: 'BOSS ARENA · 火星母艦牽引光束核區', bgKey: 'bg8_mothership', weather: 'cosmic', platKey: 'plat_alien', darkStage: true, tint: 'rgba(30, 120, 210, 0.14)' },
    ],
    chase: { startX: 2340, endX: 3820, kind: 'alien_chase', speed: 76, title: 'UFO PURSUIT!! 火星飛碟能量追擊！', sub: '母艦電漿障壁逼近！突破火星人軍團直攻主飛碟！' },
    z2Enemies: ['mars', 'commando', 'rshobu', 'dicokka'],
  },
  9: {
    bossArena: 'hermit_highway',
    tankEarlyX: 480, // Early bipedal walking Slugnoid Mech right from early stage through Highway Chase!!
    zones: [
      { startX: 0, name: 'AREA 1 · 深夜喪屍感染都市', bgKey: 'bg9_zombie', weather: 'embers', platKey: 'plat_metropolis', darkStage: true },
      { startX: 1960, name: 'AREA 2 · 經典巨蟹戰車公路追逐戰', bgKey: 'bg2', weather: 'desert', platKey: 'plat_desert', darkStage: true, tint: 'rgba(42, 24, 52, 0.16)' },
      { startX: 4380, name: 'BOSS ARENA · 海岸高架公路終點防線', bgKey: 'bg9_zombie', weather: 'embers', platKey: 'plat_metropolis', darkStage: true },
    ],
    chase: { startX: 2240, endX: 3840, kind: 'hermit_chase', speed: 76, title: 'HUGE HERMIT CHASE!! 深海巨蟹公路大追殺！', sub: 'MS3 經典橋段！六足巨蟹戰車在後方狂追，駕駛雙足機甲全速突圍！' },
    z2Enemies: ['zombie', 'officer', 'guntruck', 'sarubia', 'rshobu'],
  },
  10: {
    bossArena: 'rootmars_core',
    tankEarlyX: 99999,
    zones: [
      { startX: 0, name: 'AREA 1 · 地球軌道太空突破', bgKey: 'bg10_space', weather: 'space', platKey: 'plat_alien' },
      { startX: 1940, name: 'AREA 2 · 火星母艦外殼艦隊走廊', bgKey: 'bg8_mothership', weather: 'space', platKey: 'plat_alien', tint: 'rgba(56, 20, 118, 0.2)' },
      { startX: 4300, name: 'BOSS ARENA · 火星母艦根源之腦核心', bgKey: 'bg10_space', weather: 'space', platKey: 'plat_alien', tint: 'rgba(110, 24, 150, 0.18)' },
    ],
    chase: { startX: 2300, endX: 3760, kind: 'alien_chase', speed: 80, title: 'WARP FLEET CHASE!! 異星電漿風暴追擊！', sub: '太空母艦防禦電漿波逼近！駕駛 Astro Slug 全速突破！' },
    z2Enemies: ['mars', 'rshobu'],
  },
  11: {
    bossArena: 'evil_altar',
    tankEarlyX: 520, // Early Slugnoid walking mech!
    zones: [
      { startX: 0, name: 'AREA 1 · 托勒密古代遺跡外苑', bgKey: 'bg7_pyramid', weather: 'desert', platKey: 'plat_pyramid', darkStage: true },
      { startX: 1980, name: 'AREA 2 · 火焰神殿長廊大逃亡', bgKey: 'bg11_temple', weather: 'embers', platKey: 'plat_temple', darkStage: true },
      { startX: 4440, name: 'BOSS ARENA · 托勒密邪神召喚祭壇', bgKey: 'bg11_temple', weather: 'embers', platKey: 'plat_temple', darkStage: true, tint: 'rgba(140, 18, 28, 0.16)' },
    ],
    chase: { startX: 2360, endX: 3880, kind: 'flame_chase', speed: 78, title: 'FLAME CORRIDOR!! 煉獄火牆追逐戰！', sub: 'MS5 經典火焰長廊崩塌！全速逃離烈焰直衝邪神祭壇！' },
    z2Enemies: ['commando', 'officer', 'shield', 'dicokka', 'sarubia'],
  },
  12: {
    bossArena: 'queen_throne',
    tankEarlyX: 740,
    zones: [
      { startX: 0, name: 'AREA 1 · 崩塌異星母艦前線', bgKey: 'bg8_mothership', weather: 'cosmic', platKey: 'plat_alien', darkStage: true },
      { startX: 2040, name: 'AREA 2 · 金星寄生蟲巢深層通道', bgKey: 'bg12_hive', weather: 'cosmic', platKey: 'plat_alien', darkStage: true },
      { startX: 4580, name: 'GRAND FINAL ARENA · 金星母體女王王座', bgKey: 'bg12_hive', weather: 'cosmic', platKey: 'plat_alien', darkStage: true, tint: 'rgba(110, 18, 128, 0.2)' },
    ],
    chase: { startX: 2420, endX: 3980, kind: 'alien_chase', speed: 80, title: 'HIVE SWARM CHASE!! 異星蟲潮大追擊！', sub: 'MS6 最終決戰前夕！寄生能量狂潮湧來，殺出重圍迎戰女王！' },
    z2Enemies: ['invader', 'mars', 'dicokka', 'rshobu'],
  },
};

for (const m of MISSIONS) {
  const flow = MISSION_STAGE_FLOW[m.id];
  if (!flow) continue;
  const oldLen = m.length;
  const bossZoneX = flow.zones[flow.zones.length - 1].startX;
  const newLen = bossZoneX + WORLD_W;

  m.zones = flow.zones;
  m.chase = flow.chase;
  m.bossArena = flow.bossArena;
  m.bossArenaX = bossZoneX;
  m.length = newLen;
  m.bossX = newLen - 110;
  if (flow.tankEarlyX && flow.tankEarlyX < 90000) m.tankSpawnX = flow.tankEarlyX;
  else if (m.spaceMode) m.tankSpawnX = 92;
  if (m.minibossX) m.minibossX = 1780; // Allen O'Neil guards entry to Zone 2 in M6 (zero conflict with 2160 lock wave!)

  // Expand bridges into Zone 2 for bridge-themed missions (M1, M2, M6)
  if (m.id === 1) m.bridges.push([2580, 2940], [3440, 3780]);
  if (m.id === 2) m.bridges.push([2860, 3220]);
  if (m.id === 6) m.bridges.push([2880, 3300], [3720, 4120]);

  // Add rich Zone 2 & Pre-Boss Depot platforms, destructible cover/barrels, P.O.W.s, campfires, secret & 4 fresh ambush waves!
  const z2Start = flow.zones[1].startX;
  const isSpace = !!m.spaceMode;
  const weapons = ['H', 'S', 'R', 'F', 'L', 'C', 'I', 'D', 'G'];
  const pickW = (n) => weapons[(m.id * 3 + n) % weapons.length];
  const foods = ['meat', 'canned', 'burger', 'fish', 'banana', 'apple'];
  const pickFood = (n) => foods[(m.id + n) % foods.length];
  const treasures = [
    { kind: 'treasure', item: 'piggy' },
    { kind: 'treasure', item: 'bear' },
    { kind: 'treasure', item: 'gem' },
    { kind: 'treasure', item: 'ring' },
    { kind: 'medal' },
    { kind: 'treasure', item: 'idol' },
  ];
  const pickTr = (n) => treasures[(m.id * 2 + n) % treasures.length];

  // Scripted Red-White Parachute Air-Drop Supply Deliveries throughout every ground mission!
  m.airdrops = isSpace ? [] : [
    { triggerX: 95, x: 255, drop: { kind: 'weapon', weapon: m.id === 1 ? 'H' : pickW(0) } },
    { triggerX: 880, x: 1090, drop: { kind: m.id % 2 === 0 ? 'gas' : 'ammo' } },
    { triggerX: flow.chase.startX + 320, x: flow.chase.startX + 540, drop: { kind: 'weapon', weapon: pickW(2) } },
    { triggerX: bossZoneX - 260, x: bossZoneX - 48, drop: { kind: 'gas' } },
  ];

  if (!isSpace) {
    m.platforms.push(
      { x: z2Start - 172, y: 164, w: 96 }, // Branching Route A jump platform right at fork signpost!
      { x: z2Start + 280, y: 170, w: 94 },
      { x: z2Start + 820, y: 166, w: 96 },
      { x: z2Start + 1380, y: 170, w: 94 },
      { x: z2Start + 1880, y: 168, w: 96 },
      { x: bossZoneX + 46, y: 168, w: 96 },
      { x: bossZoneX + 188, y: 164, w: 92 },
    );
    if (m.campfires.length) m.campfires.push(z2Start + 580);
  }

  // Iconic MS3 Branching Route Fork at Zone 1 -> Zone 2 transition!
  const altBgPool = ['bg7_pyramid', 'bg3_snow', 'bg11_temple', 'bg8_mothership', 'bg2_city'];
  m.routeFork = isSpace ? null : {
    x: z2Start - 125,
    y: GROUND_Y,
    altBgKey: altBgPool[m.id % altBgPool.length],
    altName: 'ROUTE A · 秘密上層奇襲路線',
  };

  // Famous Metal Slug Village Chicken Life-Cycle Easter Egg (Hen -> Egg -> Chick -> Golden Egg!)
  m.chickens = (!isSpace && [1, 2, 4, 5, 7, 9, 11].includes(m.id))
    ? [{ x: 188, stage: 'hen' }, { x: z2Start + 360, stage: 'egg' }]
    : [];

  // Water Puddle Splash Zones (Jungle River, Ruined Canal City, Flooded Zombie Street!)
  m.waterZones = m.id === 1 ? [[40, 620], [1160, 1640]]
    : (m.id === 2 ? [[120, 860], [1260, 1850]]
      : (m.id === 9 ? [[60, 1100]] : []));

  m.props.push(
    { kind: 'tent', x: 595, drop: { kind: 'emblem' } }, // Destructible Military Canvas Tent hiding MS4 Metalish Emblem!
    { kind: 'crate', x: z2Start + 160, y: isSpace ? 130 : undefined, drop: { kind: 'weapon', weapon: pickW(1) } },
    { kind: 'barrel', x: z2Start + 460, y: isSpace ? 160 : undefined },
    { kind: 'tent', x: z2Start + 650, drop: { kind: pickFood(0) } },
    { kind: 'sandbag', x: z2Start + 720, y: isSpace ? 110 : undefined },
    { kind: 'crate', x: z2Start + 1040, y: isSpace ? 140 : undefined, drop: { kind: pickFood(1) } },
    { kind: 'barrel', x: z2Start + 1320, y: isSpace ? 120 : undefined },
    { kind: 'tower', x: z2Start + 1580, y: isSpace ? 150 : undefined, drop: { kind: 'weapon', weapon: pickW(2) } },
    { kind: 'crate', x: z2Start + 1920, y: isSpace ? 130 : undefined, drop: pickTr(1) },
    { kind: 'crate', x: bossZoneX - 90, y: isSpace ? 125 : undefined, drop: { kind: 'ammo' } },
  );

  m.pows.push(
    { x: z2Start + 320, y: isSpace ? 125 : undefined, drop: { kind: 'weapon', weapon: pickW(4) } },
    { x: z2Start + 1120, y: isSpace ? 150 : undefined, drop: { kind: 'bomb' } },
    { x: z2Start + 1780, y: isSpace ? 120 : undefined, drop: { kind: pickFood(2) } },
    { x: bossZoneX - 150, y: isSpace ? 140 : undefined, drop: { kind: 'weapon', weapon: 'H' } },
  );

  if (m.secrets) {
    m.secrets.push(
      { x: z2Start + 960, y: isSpace ? 90 : 114, drop: pickTr(3), label: '二區隱藏寶物！' },
      { x: bossZoneX + 120, y: isSpace ? 86 : 108, drop: { kind: 'treasure', item: 'idol' }, label: '魔王戰場黃金雕像！' },
    );
  }

  // Enrich Zone 1 early crates with classic Metal Slug food variety (canned rations / fish / banana / burger)!
  if (!isSpace && m.props.length > 5 && m.props[5].drop?.kind === 'meat') {
    m.props[5].drop = { kind: pickFood(3) };
  }

  // Add 4 dynamic Zone 2 & Chase-sequence ambush waves (including Rebel Paratroopers!) leading seamlessly up to the Boss Arena!
  const pool = flow.z2Enemies;
  const pickE = (n) => pool[n % pool.length];
  const z2Waves = [
    {
      triggerX: z2Start + 60,
      enemies: isSpace
        ? [{ kind: 'mars', x: z2Start + 340, y: 86 }, { kind: 'mars', x: z2Start + 400, y: 168 }, { kind: 'rshobu', x: z2Start + 460, y: 120 }]
        : [{ kind: pickE(0), x: z2Start + 340 }, { kind: pickE(1), x: z2Start + 410, parachuting: true }, { kind: pickE(2), x: z2Start + 480 }],
    },
    {
      triggerX: flow.chase.startX + 140,
      enemies: isSpace
        ? [{ kind: 'mars', x: flow.chase.startX + 420, y: 92 }, { kind: 'rshobu', x: flow.chase.startX + 490, y: 156 }, { kind: 'mars', x: flow.chase.startX + 550, y: 122 }]
        : [{ kind: pickE(0), x: flow.chase.startX + 410, parachuting: true }, { kind: pickE(1), x: flow.chase.startX + 470 }, { kind: pickE(3), x: flow.chase.startX + 540 }],
    },
    {
      triggerX: flow.chase.startX + 760,
      enemies: isSpace
        ? [{ kind: 'mars', x: flow.chase.startX + 1040, y: 82 }, { kind: 'mars', x: flow.chase.startX + 1110, y: 184 }, { kind: 'rshobu', x: flow.chase.startX + 1180, y: 126 }]
        : [{ kind: pickE(1), x: flow.chase.startX + 1030 }, { kind: pickE(2), x: flow.chase.startX + 1095, parachuting: true }, { kind: pickE(4), x: flow.chase.startX + 1165 }],
    },
    {
      triggerX: flow.chase.endX + 40,
      lockX: flow.chase.endX + 60,
      enemies: isSpace
        ? [{ kind: 'mars', x: flow.chase.endX + 330, y: 80 }, { kind: 'mars', x: flow.chase.endX + 390, y: 145 }, { kind: 'rshobu', x: flow.chase.endX + 430, y: 100 }, { kind: 'rshobu', x: flow.chase.endX + 480, y: 185 }]
        : [{ kind: pickE(0), x: flow.chase.endX + 330 }, { kind: pickE(2), x: flow.chase.endX + 390, parachuting: true }, { kind: pickE(3), x: flow.chase.endX + 450 }, { kind: 'rshobu', x: flow.chase.endX + 410, y: 68 }],
    },
  ];
  // Remove any old late spawn waves past z2Start to avoid duplicates, then append full Zone 2 waves!
  m.spawns = m.spawns.filter((w) => w.triggerX < oldLen - 400);
  // Add an iconic Rebel Paratrooper drop into early Wave 2 on ground missions!
  if (!isSpace && m.spawns[1]?.enemies && !m.spawns[1].enemies.some((e) => e.parachuting)) {
    m.spawns[1].enemies.push({ kind: m.id >= 7 ? pickE(0) : 'rifleman', x: (m.spawns[1].enemies[0]?.x || 650) + 45, parachuting: true });
  }
  m.spawns.push(...z2Waves);
}
