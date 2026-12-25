// METAL SLUG (越南大戰) — 3-Mission Campaign Layouts, P.O.W.s, Destructibles, SV-001 Drops & Boss Configs

export const WORLD_W = 480;
export const WORLD_H = 270;
export const GROUND_Y = 232;

export const MISSIONS = [
  {
    id: 1,
    code: 'MISSION 1',
    name: '叢林大橋突襲',
    enName: 'JUNGLE BRIDGE ASSAULT',
    bgm: 'mission1',
    length: 2520,
    bossX: 2420,
    bossName: 'IRON NOKANA · 鐵蜥蜴重裝砲塔戰車',
    bossHp: 420,
    tankSpawnX: 1180,
    platforms: [
      { x: 430, y: 174, w: 72 },
      { x: 860, y: 172, w: 96 },
      { x: 1460, y: 172, w: 80 },
      { x: 2110, y: 170, w: 84 },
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
      { kind: 'crate', x: 1840, drop: { kind: 'bomb' } },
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
      // Opening jungle skirmish led by Rebel Field Officer!
      { triggerX: 160, enemies: [
        { kind: 'rifleman', x: 380 }, { kind: 'rifleman', x: 435 }, { kind: 'officer', x: 500 },
      ] },
      { triggerX: 400, enemies: [
        { kind: 'shield', x: 640 }, { kind: 'rifleman', x: 695 }, { kind: 'bazooka', x: 750 },
      ] },
      // Bridge battle + Sarubia Armored Tank & Helicopter R-Shobu!
      { triggerX: 740, lockX: 760, enemies: [
        { kind: 'rifleman', x: 1030 }, { kind: 'officer', x: 1085 },
        { kind: 'sarubia', x: 1130 }, { kind: 'rshobu', x: 1060, y: 74 },
      ] },
      // Post-bridge SV-001 Tank Rampage!
      { triggerX: 1220, enemies: [
        { kind: 'rifleman', x: 1480 }, { kind: 'shield', x: 1530 }, { kind: 'bazooka', x: 1600 },
        { kind: 'dicokka', x: 1680 },
      ] },
      // Final outpost before Boss 1
      { triggerX: 1680, lockX: 1700, enemies: [
        { kind: 'rifleman', x: 1970 }, { kind: 'shield', x: 2020 },
        { kind: 'guntruck', x: 2090 }, { kind: 'rshobu', x: 2040, y: 72 },
      ] },
    ],
  },
  {
    id: 2,
    code: 'MISSION 2',
    name: '紅砂峽谷裝甲車隊',
    enName: 'DESERT CANYON CONVOY',
    bgm: 'mission2',
    length: 2640,
    bossX: 2540,
    bossName: 'DESERT DREADNOUGHT · 紅砂裝甲巨艦',
    bossHp: 560,
    tankSpawnX: 1140,
    platforms: [
      { x: 460, y: 172, w: 80 },
      { x: 960, y: 170, w: 92 },
      { x: 1600, y: 170, w: 88 },
      { x: 2220, y: 168, w: 88 },
    ],
    props: [
      { kind: 'crate', x: 240, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 440 },
      { kind: 'sandbag', x: 640 },
      { kind: 'crate', x: 820, drop: { kind: 'weapon', weapon: 'R' } },
      { kind: 'barrel', x: 1040 },
      { kind: 'tower', x: 1380, drop: { kind: 'bomb' } },
      { kind: 'barrel', x: 1540 },
      { kind: 'crate', x: 1760, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'barrel', x: 1980 },
      { kind: 'crate', x: 2260, drop: { kind: 'weapon', weapon: 'S' } },
    ],
    pows: [
      { x: 350, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 740, drop: { kind: 'weapon', weapon: 'F' } },
      { x: 1090, drop: { kind: 'bomb' } },
      { x: 1520, drop: { kind: 'weapon', weapon: 'L' } },
      { x: 1890, drop: { kind: 'meat' } },
      { x: 2210, drop: { kind: 'weapon', weapon: 'R' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'arab', x: 390 }, { kind: 'arab', x: 450 }, { kind: 'bazooka', x: 520 },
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
        { kind: 'arab', x: 2070 }, { kind: 'shield', x: 2120 },
        { kind: 'dicokka', x: 2190 }, { kind: 'rshobu', x: 2100, y: 68 }, { kind: 'rshobu', x: 2220, y: 84 },
      ] },
    ],
  },
  {
    id: 3,
    code: 'FINAL MISSION',
    name: '冰原要塞與摩登元帥',
    enName: "MORDEN'S IRON CITADEL",
    bgm: 'mission3',
    length: 2740,
    bossX: 2630,
    bossName: "GENERAL MORDEN'S HI-DO · 摩登元帥空中重砲母艦",
    bossHp: 680,
    tankSpawnX: 1200,
    platforms: [
      { x: 440, y: 172, w: 86 },
      { x: 1000, y: 168, w: 94 },
      { x: 1640, y: 168, w: 90 },
      { x: 2300, y: 166, w: 96 },
    ],
    props: [
      { kind: 'crate', x: 230, drop: { kind: 'weapon', weapon: 'L' } },
      { kind: 'barrel', x: 480 },
      { kind: 'tower', x: 680, drop: { kind: 'weapon', weapon: 'H' } },
      { kind: 'barrel', x: 960 },
      { kind: 'crate', x: 1120, drop: { kind: 'bomb' } },
      { kind: 'barrel', x: 1460 },
      { kind: 'tower', x: 1700, drop: { kind: 'weapon', weapon: 'R' } },
      { kind: 'crate', x: 1940, drop: { kind: 'meat' } },
      { kind: 'barrel', x: 2080 },
      { kind: 'crate', x: 2350, drop: { kind: 'weapon', weapon: 'L' } },
    ],
    pows: [
      { x: 340, drop: { kind: 'weapon', weapon: 'H' } },
      { x: 780, drop: { kind: 'weapon', weapon: 'R' } },
      { x: 1150, drop: { kind: 'weapon', weapon: 'S' } },
      { x: 1580, drop: { kind: 'weapon', weapon: 'L' } },
      { x: 1980, drop: { kind: 'bomb' } },
      { x: 2310, drop: { kind: 'weapon', weapon: 'H' } },
    ],
    spawns: [
      { triggerX: 150, enemies: [
        { kind: 'commando', x: 390 }, { kind: 'commando', x: 455 }, { kind: 'officer', x: 520 },
      ] },
      { triggerX: 480, enemies: [
        { kind: 'commando', x: 750 }, { kind: 'bazooka', x: 810 }, { kind: 'dicokka', x: 890 },
      ] },
      { triggerX: 850, lockX: 870, enemies: [
        { kind: 'commando', x: 1130 }, { kind: 'commando', x: 1190 },
        { kind: 'sarubia', x: 1240 }, { kind: 'rshobu', x: 1180, y: 68 },
      ] },
      { triggerX: 1360, enemies: [
        { kind: 'shield', x: 1620 }, { kind: 'commando', x: 1680 },
        { kind: 'dicokka', x: 1760 }, { kind: 'guntruck', x: 1850 },
      ] },
      { triggerX: 1860, lockX: 1880, enemies: [
        { kind: 'commando', x: 2150 }, { kind: 'bazooka', x: 2210 },
        { kind: 'dicokka', x: 2270 }, { kind: 'rshobu', x: 2160, y: 64 }, { kind: 'rshobu', x: 2280, y: 80 },
      ] },
    ],
  },
];
