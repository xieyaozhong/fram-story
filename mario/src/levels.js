// Faithful World 1-1, 1-1 Bonus Coin Room, 1-2 (+ Over-Ceiling Warp Zone), 1-3, and 1-4 (Bowser Castle)
// Exact NES SMB1 screen height = 15 tiles (240px @ 16px/tile; rows 0..1 HUD, rows 13..14 ground)

export const TILE = 16;
export const ROWS = 15;

export const T = {
  AIR: 0,
  GROUND: 1,
  BRICK: 2,
  QBLOCK: 3,
  EMPTY: 4,
  HARD: 5,
  PIPE_TL: 6,
  PIPE_TR: 7,
  PIPE_BL: 8,
  PIPE_BR: 9,
  HIDDEN: 10,
  TREE_L: 11,
  TREE_M: 12,
  TREE_R: 13,
  TRUNK: 14,
  BRIDGE: 15,
  LAVA_TOP: 16,
  LAVA_BODY: 17,
  COIN: 18,
};

export function isSolidTile(id) {
  return (
    id === T.GROUND || id === T.BRICK || id === T.QBLOCK || id === T.EMPTY ||
    id === T.HARD || id === T.PIPE_TL || id === T.PIPE_TR || id === T.PIPE_BL ||
    id === T.PIPE_BR || id === T.BRIDGE
  );
}

export function isOneWayTile(id) {
  return id === T.TREE_L || id === T.TREE_M || id === T.TREE_R;
}

function makeGrid(w, h = ROWS) {
  return Array.from({ length: h }, () => new Uint8Array(w));
}

function fillRect(g, x, y, w, h, val) {
  for (let yy = y; yy < y + h; yy++) {
    if (yy < 0 || yy >= g.length) continue;
    for (let xx = x; xx < x + w; xx++) {
      if (xx < 0 || xx >= g[0].length) continue;
      g[yy][xx] = val;
    }
  }
}

function addPipe(g, x, height, bottomY = 13) {
  const topY = bottomY - height;
  g[topY][x] = T.PIPE_TL;
  g[topY][x + 1] = T.PIPE_TR;
  for (let y = topY + 1; y < bottomY; y++) {
    g[y][x] = T.PIPE_BL;
    g[y][x + 1] = T.PIPE_BR;
  }
}

function addTreePlatform(g, x, y, w, hasTrunk = true) {
  g[y][x] = T.TREE_L;
  for (let xx = x + 1; xx < x + w - 1; xx++) g[y][xx] = T.TREE_M;
  g[y][x + w - 1] = T.TREE_R;
  if (hasTrunk && w >= 3) {
    for (let yy = y + 1; yy < ROWS; yy++) {
      for (let xx = x + 1; xx < x + w - 1; xx++) g[yy][xx] = T.TRUNK;
    }
  }
}

function addStairsUp(g, startX, steps, bottomY = 13, flatTop = false) {
  for (let i = 0; i < steps; i++) {
    const h = i + 1;
    fillRect(g, startX + i, bottomY - h, 1, h, T.HARD);
  }
  if (flatTop) {
    fillRect(g, startX + steps, bottomY - steps, 1, steps, T.HARD);
  }
}

function addStairsDown(g, startX, steps, bottomY = 13) {
  for (let i = 0; i < steps; i++) {
    const h = steps - i;
    fillRect(g, startX + i, bottomY - h, 1, h, T.HARD);
  }
}

function buildWorld1_1() {
  const W = 212;
  const g = makeGrid(W);
  const blocks = {}; // "x,y" -> { content, coins }

  // Ground segments with exact iconic 1-1 chasms!
  fillRect(g, 0, 13, 69, 2, T.GROUND);
  fillRect(g, 71, 13, 15, 2, T.GROUND);
  fillRect(g, 89, 13, 64, 2, T.GROUND);
  fillRect(g, 155, 13, W - 155, 2, T.GROUND);

  // Iconic opening screen!
  g[9][16] = T.QBLOCK; blocks['16,9'] = { content: 'coin' };
  g[9][20] = T.BRICK;
  g[9][21] = T.QBLOCK; blocks['21,9'] = { content: 'powerup' };
  g[9][22] = T.BRICK;
  g[9][23] = T.QBLOCK; blocks['23,9'] = { content: 'coin' };
  g[9][24] = T.BRICK;
  g[5][22] = T.QBLOCK; blocks['22,5'] = { content: 'coin' };

  // 4 progressively taller green warp pipes (4th leads to Secret Bonus Room!)
  addPipe(g, 28, 2);
  addPipe(g, 38, 3);
  addPipe(g, 46, 4);
  addPipe(g, 57, 4);

  // Legendary hidden 1-UP Green Mushroom block before first pit!
  g[8][64] = T.HIDDEN; blocks['64,8'] = { content: '1up' };

  // Post-chasm powerup & high brick highway
  g[9][77] = T.BRICK;
  g[9][78] = T.QBLOCK; blocks['78,9'] = { content: 'powerup' };
  g[9][79] = T.BRICK;
  fillRect(g, 80, 5, 8, 1, T.BRICK);

  // Multi-coin block & high ? block
  fillRect(g, 91, 5, 3, 1, T.BRICK);
  g[5][94] = T.QBLOCK; blocks['94,5'] = { content: 'coin' };
  g[9][94] = T.BRICK; blocks['94,9'] = { content: 'coin10', coins: 8 };

  // Classic Starman hidden in brick!
  g[9][100] = T.BRICK;
  g[9][101] = T.BRICK; blocks['101,9'] = { content: 'star' };

  // Triple ? blocks + high powerup
  g[9][106] = T.QBLOCK; blocks['106,9'] = { content: 'coin' };
  g[9][109] = T.QBLOCK; blocks['109,9'] = { content: 'coin' };
  g[9][112] = T.QBLOCK; blocks['112,9'] = { content: 'coin' };
  g[5][109] = T.QBLOCK; blocks['109,5'] = { content: 'powerup' };

  // Brick island & overhead platforms
  g[9][118] = T.BRICK;
  fillRect(g, 121, 5, 3, 1, T.BRICK);
  g[5][128] = T.BRICK;
  g[5][129] = T.QBLOCK; blocks['129,5'] = { content: 'coin' };
  g[5][130] = T.QBLOCK; blocks['130,5'] = { content: 'coin' };
  g[5][131] = T.BRICK;
  g[9][129] = T.BRICK;
  g[9][130] = T.BRICK;

  // Twin pyramid staircases & chasm staircase
  addStairsUp(g, 134, 4);
  addStairsDown(g, 140, 4);
  addStairsUp(g, 148, 4, 13, true);
  addStairsDown(g, 155, 4);

  // Bonus room return pipe + final ? row + pipe
  addPipe(g, 163, 2);
  g[9][168] = T.BRICK;
  g[9][169] = T.BRICK;
  g[9][170] = T.QBLOCK; blocks['170,9'] = { content: 'coin' };
  g[9][171] = T.BRICK;
  addPipe(g, 179, 2);

  // Grand 8-step Flagpole staircase!
  addStairsUp(g, 181, 8, 13, true);
  g[12][198] = T.HARD; // flagpole pedestal

  return {
    id: '1-1',
    name: 'WORLD 1-1',
    label: '1-1 草原',
    theme: 'overworld',
    bgm: 'overworld',
    sky: '#5C94FC',
    width: W,
    time: 400,
    spawn: { x: 2.5, y: 12 },
    checkpointX: 95,
    flagpoleX: 198,
    castleX: 202,
    grid: g,
    blocks,
    warps: [
      { type: 'down', x: 57, y: 9, target: '1-1_bonus', spawnX: 2.5, spawnY: 3 },
    ],
    platforms: [],
    firebars: [],
    enemies: [
      { type: 'goomba', x: 22, y: 12 },
      { type: 'goomba', x: 40, y: 12 },
      { type: 'goomba', x: 51, y: 12 },
      { type: 'goomba', x: 52.8, y: 12 },
      { type: 'goomba', x: 80, y: 4 },
      { type: 'goomba', x: 82, y: 4 },
      { type: 'goomba', x: 97, y: 12 },
      { type: 'goomba', x: 98.8, y: 12 },
      { type: 'koopa', color: 'green', x: 107, y: 12 },
      { type: 'goomba', x: 114, y: 12 },
      { type: 'goomba', x: 115.8, y: 12 },
      { type: 'goomba', x: 124, y: 12 },
      { type: 'goomba', x: 125.8, y: 12 },
      { type: 'goomba', x: 128, y: 12 },
      { type: 'goomba', x: 129.8, y: 12 },
      { type: 'goomba', x: 174, y: 12 },
      { type: 'goomba', x: 175.8, y: 12 },
    ],
    nextStageIndex: 1,
  };
}

function buildWorld1_1_Bonus() {
  const W = 16;
  const g = makeGrid(W);
  fillRect(g, 0, 13, W, 2, T.GROUND);
  fillRect(g, 0, 2, 1, 11, T.BRICK); // left wall
  fillRect(g, 4, 2, 7, 1, T.BRICK);  // ceiling beam
  fillRect(g, 4, 10, 7, 3, T.BRICK); // coin pedestal!
  // 19 classic shimmering underground coins (5 + 7 + 7)!
  for (let x = 5; x <= 9; x++) g[5][x] = T.COIN;
  for (let x = 4; x <= 10; x++) g[7][x] = T.COIN;
  for (let x = 4; x <= 10; x++) g[9][x] = T.COIN;
  // Side-entry exit pipe on right!
  fillRect(g, 15, 2, 1, 11, T.BRICK);
  g[11][13] = T.PIPE_TL; g[11][14] = T.PIPE_TR;
  g[12][13] = T.PIPE_BL; g[12][14] = T.PIPE_BR;

  return {
    id: '1-1_bonus',
    name: 'WORLD 1-1',
    label: '1-1 地下金幣室',
    theme: 'underground',
    bgm: 'underground',
    sky: '#000000',
    width: W,
    time: 400,
    isBonusRoom: true,
    spawn: { x: 2.5, y: 3 },
    grid: g,
    blocks: {},
    warps: [
      { type: 'right', x: 12.6, y: 11, target: 'return', spawnX: 163.5, spawnY: 11 },
    ],
    platforms: [],
    firebars: [],
    enemies: [],
  };
}

function buildWorld1_2() {
  const W = 192;
  const g = makeGrid(W);
  const blocks = {};

  // Underground floor with classic chasms & overworld exit courtyard!
  fillRect(g, 0, 13, 80, 2, T.GROUND);
  fillRect(g, 83, 13, 37, 2, T.GROUND);
  fillRect(g, 122, 13, 16, 2, T.GROUND);
  fillRect(g, 146, 13, 7, 2, T.GROUND);
  fillRect(g, 160, 13, W - 160, 2, T.GROUND);

  // Iconic underground ceiling bricks (runnable on top to reach the SECRET WARP ZONE!)
  fillRect(g, 6, 2, 142, 1, T.BRICK);
  fillRect(g, 0, 2, 1, 11, T.BRICK);

  // Opening 5 ? blocks (1st = powerup!)
  for (let x = 10; x <= 14; x++) {
    g[9][x] = T.QBLOCK;
    blocks[`${x},9`] = { content: x === 10 ? 'powerup' : 'coin' };
  }

  // Iconic stepped pillar hurdles with coins
  const pillars = [[17,1],[19,2],[21,3],[23,4],[25,4],[27,3],[29,2],[31,2]];
  for (const [px, ph] of pillars) fillRect(g, px, 13 - ph, 1, ph, T.HARD);
  g[10][18] = T.COIN; g[9][20] = T.COIN; g[8][22] = T.COIN;
  g[8][26] = T.COIN; g[9][28] = T.COIN;

  // Brick alcoves with coins, 10-coin block & Starman!
  fillRect(g, 39, 9, 4, 1, T.BRICK);
  fillRect(g, 41, 6, 5, 1, T.BRICK);
  for (let x = 41; x <= 44; x++) g[5][x] = T.COIN;
  g[8][45] = T.BRICK; blocks['45,8'] = { content: 'star' };

  // Classic brick tunnel chamber with floating coins
  fillRect(g, 52, 5, 12, 1, T.BRICK);
  fillRect(g, 54, 9, 8, 1, T.BRICK);
  blocks['56,9'] = { content: 'coin10', coins: 8 };
  for (let x = 55; x <= 60; x++) g[8][x] = T.COIN;

  // Powerup block before pit
  g[9][69] = T.QBLOCK; blocks['69,9'] = { content: 'powerup' };
  fillRect(g, 68, 5, 5, 1, T.BRICK);
  for (let x = 68; x <= 72; x++) g[4][x] = T.COIN;

  // Step blocks over pit
  fillRect(g, 84, 9, 4, 1, T.BRICK);
  for (let x = 84; x <= 87; x++) g[8][x] = T.COIN;

  // Iconic triple Piranha Plant pipes!
  addPipe(g, 103, 3);
  addPipe(g, 109, 4);
  addPipe(g, 115, 2);

  // Brick stair bridge & elevator gaps!
  addStairsUp(g, 132, 4);

  // Main exit pipe at x=163 -> jumps straight to outdoor flagpole section at x=176?
  // Better: exit right through x=150..158 elevator to normal exit pipe x=162 (pops into outdoor courtyard x=172..191)
  // OR ride elevator at x=155 UP onto ceiling y=1 and walk right into the WARP ZONE at x=161..171!
  addPipe(g, 150, 3); // normal exit pipe (press down/right or walk past!)
  // Ceiling Warp Zone chamber (y=2..6, x=158..173) with 3 labeled Warp Pipes!
  fillRect(g, 158, 6, 15, 1, T.BRICK);
  addPipe(g, 160, 2, 6); // Pipe 2 -> 1-2
  addPipe(g, 164, 2, 6); // Pipe 3 -> 1-3
  addPipe(g, 168, 2, 6); // Pipe 4 -> 1-4

  // Outdoor finish staircase + Flagpole + Castle (x=166..191)
  addStairsUp(g, 166, 5, 13, true);
  g[12][179] = T.HARD;

  return {
    id: '1-2',
    name: 'WORLD 1-2',
    label: '1-2 地下道',
    theme: 'underground',
    bgm: 'underground',
    sky: '#000000',
    width: W,
    time: 400,
    spawn: { x: 2.5, y: 12 },
    checkpointX: 85,
    flagpoleX: 179,
    castleX: 183,
    warpZoneLabel: { x: 159, y: 3, text: 'WELCOME TO WARP ZONE!', pipes: [{ x: 160, label: '2' }, { x: 164, label: '3' }, { x: 168, label: '4' }] },
    grid: g,
    blocks,
    warps: [
      { type: 'down', x: 160, y: 4, targetStageIndex: 1 },
      { type: 'down', x: 164, y: 4, targetStageIndex: 2 },
      { type: 'down', x: 168, y: 4, targetStageIndex: 3 },
    ],
    platforms: [
      { x: 140, y: 11, w: 3, axis: 'y', min: 3.5, max: 13.5, speed: 28, dir: -1 },
      { x: 155, y: 5, w: 3, axis: 'y', min: 2.5, max: 12.5, speed: 30, dir: 1 },
    ],
    firebars: [],
    enemies: [
      { type: 'goomba', x: 14, y: 12 },
      { type: 'goomba', x: 15.6, y: 12 },
      { type: 'koopa', color: 'green', x: 35, y: 12 },
      { type: 'koopa', color: 'red', x: 46, y: 12 },
      { type: 'goomba', x: 60, y: 12 },
      { type: 'goomba', x: 62, y: 12 },
      { type: 'goomba', x: 75, y: 12 },
      { type: 'koopa', color: 'red', x: 96, y: 12 },
      { type: 'piranha', x: 103.5, pipeTopY: 10 },
      { type: 'piranha', x: 109.5, pipeTopY: 9 },
      { type: 'piranha', x: 115.5, pipeTopY: 11 },
      { type: 'goomba', x: 127, y: 12 },
      { type: 'goomba', x: 129, y: 12 },
    ],
    nextStageIndex: 2,
  };
}

function buildWorld1_3() {
  const W = 172;
  const g = makeGrid(W);
  const blocks = {};

  // Starting ground & ending castle ground
  fillRect(g, 0, 13, 16, 2, T.GROUND);
  fillRect(g, 138, 13, W - 138, 2, T.GROUND);

  // Iconic athletic treetop / mushroom platforms suspended high over the sky!
  addTreePlatform(g, 18, 11, 5);
  for (let x = 19; x <= 21; x++) g[9][x] = T.COIN;

  addTreePlatform(g, 25, 8, 6);
  addTreePlatform(g, 28, 12, 5);
  for (let x = 26; x <= 29; x++) g[6][x] = T.COIN;

  addTreePlatform(g, 34, 6, 6);
  addTreePlatform(g, 42, 9, 8);
  for (let x = 44; x <= 47; x++) g[7][x] = T.COIN;

  addTreePlatform(g, 52, 7, 5);
  g[5][59] = T.QBLOCK; blocks['59,5'] = { content: 'powerup' };

  addTreePlatform(g, 64, 11, 8);
  addTreePlatform(g, 74, 8, 7);
  for (let x = 75; x <= 79; x++) g[6][x] = T.COIN;

  addTreePlatform(g, 89, 10, 6);
  addTreePlatform(g, 97, 7, 7);
  addTreePlatform(g, 106, 11, 6);
  for (let x = 98; x <= 102; x++) g[5][x] = T.COIN;

  addTreePlatform(g, 114, 9, 7);
  addTreePlatform(g, 129, 10, 7);
  for (let x = 130; x <= 134; x++) g[8][x] = T.COIN;

  // Classic ending staircase, Flagpole & Castle!
  addStairsUp(g, 144, 7, 13, true);
  g[12][158] = T.HARD;

  return {
    id: '1-3',
    name: 'WORLD 1-3',
    label: '1-3 高空巨木橋',
    theme: 'overworld',
    bgm: 'overworld',
    sky: '#5C94FC',
    width: W,
    time: 300,
    spawn: { x: 2.5, y: 12 },
    checkpointX: 74,
    flagpoleX: 158,
    castleX: 162,
    grid: g,
    blocks,
    warps: [],
    platforms: [
      { x: 58, y: 9.5, w: 3, axis: 'x', min: 57.5, max: 61.5, speed: 24, dir: 1 },
      { x: 83, y: 8.5, w: 3, axis: 'y', min: 5.5, max: 11.5, speed: 26, dir: 1 },
      { x: 123, y: 9.5, w: 3, axis: 'x', min: 122, max: 126.5, speed: 26, dir: 1 },
    ],
    firebars: [],
    enemies: [
      { type: 'koopa', color: 'red', x: 27, y: 7 },
      { type: 'goomba', x: 36, y: 5 },
      { type: 'goomba', x: 38, y: 5 },
      { type: 'paratroopa', color: 'red', x: 47, y: 6, minY: 4, maxY: 10 },
      { type: 'koopa', color: 'red', x: 67, y: 10 },
      { type: 'paratroopa', color: 'green', x: 78, y: 7 },
      { type: 'goomba', x: 92, y: 9 },
      { type: 'paratroopa', color: 'red', x: 103, y: 5, minY: 4, maxY: 10 },
      { type: 'koopa', color: 'red', x: 117, y: 8 },
      { type: 'koopa', color: 'green', x: 141, y: 12 },
    ],
    nextStageIndex: 3,
  };
}

function buildWorld1_4() {
  const W = 158;
  const g = makeGrid(W);
  const blocks = {};

  // Dungeon stone ceiling & walls
  fillRect(g, 0, 2, W, 2, T.GROUND);
  fillRect(g, 0, 4, 1, 11, T.GROUND);

  // Starting elevated entrance walkway -> stairs down
  fillRect(g, 1, 8, 5, 7, T.GROUND);
  fillRect(g, 6, 9, 2, 6, T.GROUND);
  fillRect(g, 8, 10, 2, 5, T.GROUND);
  fillRect(g, 10, 11, 4, 4, T.GROUND);

  // Lava pit 1 (14..16)
  fillRect(g, 14, 13, 3, 1, T.LAVA_TOP);
  fillRect(g, 14, 14, 3, 1, T.LAVA_BODY);

  // Stone bridge 1 (17..23)
  fillRect(g, 17, 11, 7, 4, T.GROUND);

  // Lava pit 2 (24..26)
  fillRect(g, 24, 13, 3, 1, T.LAVA_TOP);
  fillRect(g, 24, 14, 3, 1, T.LAVA_BODY);

  // Main fortress hall (27..95) with Fire Bars & Powerup!
  fillRect(g, 27, 11, 24, 4, T.GROUND);
  g[7][30] = T.QBLOCK; blocks['30,7'] = { content: 'powerup' };

  // Fire bar mounts
  g[8][36] = T.EMPTY;
  g[10][46] = T.EMPTY;

  // Lava pit 3 (51..54) + stepping pillar + lava pit 4 (57..59)
  fillRect(g, 51, 13, 9, 1, T.LAVA_TOP);
  fillRect(g, 51, 14, 9, 1, T.LAVA_BODY);
  fillRect(g, 54, 10, 3, 5, T.GROUND);
  g[9][55] = T.EMPTY;

  // Mid dungeon hall (60..104) with split ceiling/floor & coins!
  fillRect(g, 60, 11, 45, 4, T.GROUND);
  fillRect(g, 66, 4, 14, 2, T.GROUND); // low stone overhang
  for (let x = 68; x <= 75; x++) g[8][x] = T.COIN;
  g[7][72] = T.EMPTY; // firebar mount
  g[10][84] = T.EMPTY; // firebar mount
  g[7][94] = T.EMPTY; // firebar mount

  // Stepped walkway before Bowser arena (105..124)
  fillRect(g, 105, 13, 19, 1, T.LAVA_TOP);
  fillRect(g, 105, 14, 19, 1, T.LAVA_BODY);
  fillRect(g, 106, 10, 5, 1, T.GROUND);
  fillRect(g, 114, 9, 4, 1, T.GROUND);
  g[6][115] = T.QBLOCK; blocks['115,6'] = { content: 'powerup' };
  fillRect(g, 120, 10, 5, 5, T.GROUND);

  // ===== BOWSER'S BRIDGE ARENA (125..157) =====
  fillRect(g, 125, 13, 14, 1, T.LAVA_TOP);
  fillRect(g, 125, 14, 14, 1, T.LAVA_BODY);
  fillRect(g, 125, 10, 14, 1, T.BRIDGE); // 14-tile collapsible Bowser bridge reaching Axe bank!
  // Upper jump platform above Bowser (classic NES safe route!)
  fillRect(g, 128, 6, 6, 1, T.BRICK);

  // Stone bank behind Axe + Rescue Chamber!
  fillRect(g, 139, 10, 19, 5, T.GROUND);
  fillRect(g, 156, 4, 2, 6, T.GROUND); // end wall

  return {
    id: '1-4',
    name: 'WORLD 1-4',
    label: '1-4 庫巴城堡',
    theme: 'castle',
    bgm: 'castle',
    sky: '#000000',
    width: W,
    time: 300,
    isCastle: true,
    spawn: { x: 2.5, y: 7 },
    checkpointX: 62,
    axe: { x: 139, y: 9 },
    bridgeRange: { x1: 125, x2: 138, y: 10 },
    toadPos: { x: 149, y: 10 },
    grid: g,
    blocks,
    warps: [],
    platforms: [],
    firebars: [
      { x: 36.5, y: 8.5, len: 5, speed: 1.7, angle: 0 },
      { x: 46.5, y: 10.5, len: 5, speed: -1.8, angle: 1.4 },
      { x: 55.5, y: 9.5, len: 5, speed: 1.6, angle: 0.7 },
      { x: 72.5, y: 7.5, len: 5, speed: -1.9, angle: 2.2 },
      { x: 84.5, y: 10.5, len: 5, speed: 1.8, angle: 0.3 },
      { x: 94.5, y: 7.5, len: 5, speed: -1.7, angle: 1.1 },
    ],
    enemies: [
      { type: 'podaboo', x: 15, baseY: 14, peakY: 6.5, phase: 0 },
      { type: 'podaboo', x: 25, baseY: 14, peakY: 6.5, phase: 1.8 },
      { type: 'podaboo', x: 52, baseY: 14, peakY: 6.5, phase: 0.9 },
      { type: 'podaboo', x: 112, baseY: 14, peakY: 6.0, phase: 0.4 },
      { type: 'bowser', x: 133, y: 10, minX: 126.5, maxX: 136.0 },
    ],
    nextStageIndex: 0, // Loops back to 1-1 after Victory!
  };
}

export const STAGE_BUILDERS = [
  buildWorld1_1,
  buildWorld1_2,
  buildWorld1_3,
  buildWorld1_4,
];

export const BONUS_BUILDERS = {
  '1-1_bonus': buildWorld1_1_Bonus,
};
