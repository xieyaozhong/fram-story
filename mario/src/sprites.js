// Authentic 1985 NES 16x16 / 16x24 / 16x32 / 32x32 Pixel-Art Sprite & Tile Bank
// Pure offscreen-canvas pixel grids — razor sharp at native 256x240 integer resolution!

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function drawGrid(rows, pal, flipX = false) {
  const h = rows.length;
  const w = rows[0].length;
  const { c, ctx } = makeCanvas(w, h);
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(flipX ? (w - 1 - x) : x, y, 1, 1);
    }
  }
  return c;
}

// ===== MARIO PIXEL PATTERNS =====
// Palette keys: R=hat/shirt red, B=hair/shoes/overalls brown/blue, S=skin, Y=buttons/gold, W=white, K=black
const MARIO_SMALL = {
  idle: [
    '....RRRRR.......',
    '...RRRRRRRRR....',
    '...BBBSSKS......',
    '..BSBSSSKS......',
    '..BSBBSSSKSS....',
    '..BBSSSSBBBB....',
    '....SSSSSSS.....',
    '...BBRBBBB......',
    '..BBBRBBRBBB....',
    '.BBBBRRRRBBBB...',
    '.SSBRYRRRYBSS...',
    '.SSSRRRRRRSSS...',
    '.SSRRRRRRRRSS...',
    '...RRR..RRR.....',
    '..BBB....BBB....',
    '.BBBB....BBBB...',
  ],
  walk0: [
    '....RRRRR.......',
    '...RRRRRRRRR....',
    '...BBBSSKS......',
    '..BSBSSSKS......',
    '..BSBBSSSKSS....',
    '..BBSSSSBBBB....',
    '....SSSSSSS.....',
    '....BBRBBB......',
    '...BBBRBBBB.....',
    '...BBRRRRRB.....',
    '...BBRRYRRSS....',
    '...RRRRRRRSS....',
    '...RRRRRRR......',
    '....RRR.BBB.....',
    '...BBB..BBBB....',
    '...BBBB.........',
  ],
  walk1: [
    '.....RRRRR......',
    '....RRRRRRRRR...',
    '....BBBSSKS.....',
    '...BSBSSSKS.....',
    '...BSBBSSSKSS...',
    '...BBSSSSBBBB...',
    '.....SSSSSSS....',
    '...BBBRBBB......',
    '..SSSBRBBBB.....',
    '..SSRRRRRRR.....',
    '...BBRYRRRRB....',
    '....RRRRRRRR....',
    '...RRRR..RRR....',
    '..BBB.....BBB...',
    '..BBBB....BBB...',
    '................',
  ],
  walk2: [
    '....RRRRR.......',
    '...RRRRRRRRR....',
    '...BBBSSKS......',
    '..BSBSSSKS......',
    '..BSBBSSSKSS....',
    '..BBSSSSBBBB....',
    '....SSSSSSS.....',
    '....BBRBBB......',
    '...BBBRBBBB.....',
    '..BBBRRRRRBB....',
    '..SSBRYRRRBSS...',
    '..SSRRRRRRRSS...',
    '...RRRR.RRRR....',
    '..BBB....BBB....',
    '..BBB....BBBB...',
    '................',
  ],
  skid: [
    '.....RRRRR......',
    '....RRRRRRRRR...',
    '....BBBSSKS.....',
    '...BSBSSSKS.....',
    '...BSBBSSSKSS...',
    '...BBSSSSBBBB...',
    '.....SSSSSSS....',
    '...BBRBBBB......',
    '..BBBRBBRBBSS...',
    '..BBBRRRRRBSS...',
    '...BBRYRRRYB....',
    '...RRRRRRRR.....',
    '...RRR..RRR.....',
    '..BBB....BBB....',
    '.BBBB....BBB....',
    '................',
  ],
  jump: [
    '............SSS.',
    '....RRRRR...SSS.',
    '...RRRRRRRRRSSS.',
    '...BBBSSKS..BBB.',
    '..BSBSSSKS.BBBB.',
    '..BSBBSSSKSSBB..',
    '..BBSSSSBBBB....',
    '....SSSSSSS.....',
    '..BBBRBBRBBB....',
    '.BBBBRRRRBBBB...',
    '.SSBRYRRRYB.....',
    '.SSRRRRRRRR.....',
    '..RRRR..RRRR.BB.',
    '.BBB.....RRR.BB.',
    '.BBB........BBB.',
    '............BBB.',
  ],
  climb: [
    '....RRRRR.......',
    '...RRRRRRRRR....',
    '...BBBSSKS......',
    '..BSBSSSKS......',
    '..BSBBSSSKSS....',
    '..BBSSSSBBBB....',
    '....SSSSSSS.....',
    '...BBRBBBBSS....',
    '..BBBRBBRBSS....',
    '..BBBRRRRRB.....',
    '..SSBRYRRRB.....',
    '..SSRRRRRRR.....',
    '...RRRRRRR......',
    '...RRR.RRR......',
    '...BBB.BBB......',
    '...BBB.BBB......',
  ],
  dead: [
    '................',
    '....RRRRRRR.....',
    '...RRRRRRRRR....',
    '...BBSSSSSBB....',
    '..BSBKSKSKBSB...',
    '..BSBSSSSSBSB...',
    '..BBBSSSSSBBB...',
    '..SSBBBBBBBSS...',
    '.SS.BBRRRBB.SS..',
    '.S..BRYRYRB..S..',
    '....RRRRRRR.....',
    '...RRRRRRRRR....',
    '..RRRR...RRRR...',
    '..BBB.....BBB...',
    '.BBBB.....BBBB..',
    '................',
  ],
};

const MARIO_BIG = {
  idle: [
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '....RRRRRRRR....',
    '...BBRRRRRRBB...',
    '..BBBRRRRRRBBB..',
    '..BBBBRRRRBBBB..',
    '..BBBRYRRRYRBB..',
    '..SSBRRRRRRBSS..',
    '..SSSRRRRRRSSS..',
    '..SSRRRRRRRRSS..',
    '....RRRRRRRR....',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRR..RRRR...',
    '...RRRR..RRRR...',
    '...RRRR..RRRR...',
    '...RRR....RRR...',
    '...RRR....RRR...',
    '..BBBB....BBBB..',
    '.BBBBB....BBBBB.',
    '.BBBBB....BBBBB.',
    '................',
  ],
  walk0: [
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '....RRRRRRRR....',
    '...BBRRRRRBB....',
    '...BBBRRRRRBB...',
    '...BBBRRRRRBB...',
    '...BBRYRRRYSS...',
    '...BBRRRRRRSS...',
    '....RRRRRRRR....',
    '....RRRRRRRR....',
    '...RRRRRRRRR....',
    '...RRRRRRRRR....',
    '...RRRR.RRRR....',
    '...RRRR..RRR....',
    '...RRR...RRR....',
    '..BBBB...BBB....',
    '..BBBB...BBBB...',
    '..BBB.....BBBB..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  walk1: [
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '....RRRRRRRR....',
    '..SSBBRRRRBB....',
    '..SSBRRRRRBBB...',
    '...BBRRRRRBBSS..',
    '...BBRYRRRYBSS..',
    '....RRRRRRRR....',
    '....RRRRRRRR....',
    '...RRRRRRRRRR...',
    '...RRRR..RRRR...',
    '..RRRR....RRRR..',
    '..RRRR....RRRR..',
    '.BBBB......BBBB.',
    '.BBBB......BBBB.',
    '.BBB........BBB.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  walk2: [
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '....RRRRRRRR....',
    '...BBRRRRRRBB...',
    '..BBBRRRRRRBBB..',
    '..SSBRYRRRYBSS..',
    '..SSRRRRRRRRSS..',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRR..RRRR...',
    '...RRR....RRR...',
    '...RRR....RRR...',
    '..BBBB....BBBB..',
    '..BBBB....BBBBB.',
    '..BBB.....BBBBB.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  skid: [
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '....RRRRRRRR....',
    '...BBRRRRRRBB...',
    '..BBBRRRRRRBBSS.',
    '..BBBRYRRRYBBSS.',
    '...BBRRRRRRBB...',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRR..RRRR...',
    '..RRRR....RRRR..',
    '..BBB......BBB..',
    '.BBBB......BBB..',
    '.BBBB......BBB..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  jump: [
    '.............SSS',
    '.....RRRRRR..SSS',
    '....RRRRRRRRRSSS',
    '....BBBBSSKS.BBB',
    '...BSBSSSSKSBBBB',
    '...BSBBSSSSKSSBB',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '...BBRRRRRRBB...',
    '..BBBRRRRRRBBB..',
    '..SSBRYRRRYBB...',
    '..SSRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '..RRRR...RRRR...',
    '..RRRR....RRRR..',
    '.BBBB.....RRRR..',
    '.BBBB......BBBB.',
    '.BBB.......BBBB.',
    '............BBB.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  crouch: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '...BBRRRRRRBB...',
    '..BBBRYRRRYBBB..',
    '..SSRRRRRRRRSS..',
    '..SSRRRRRRRRSS..',
    '...RRRRRRRRRR...',
    '..BBBB....BBBB..',
    '.BBBBB....BBBBB.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fire: [
    '.....RRRRRR.....',
    '....RRRRRRRRRR..',
    '....BBBBSSKS....',
    '...BSBSSSSKS....',
    '...BSBBSSSSKSS..',
    '...BBBSSSSBBBB..',
    '.....SSSSSSSS...',
    '....RRRRRRRR....',
    '...BBRRRRRRBBB..',
    '...BBRRRRRRBBSSS',
    '...BBRYRRRYBBSSS',
    '...BBRRRRRRBB...',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '...RRRR..RRRR...',
    '...RRRR..RRRR...',
    '...RRR....RRR...',
    '..BBBB....BBBB..',
    '.BBBBB....BBBBB.',
    '.BBBBB....BBBBB.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
};

// Pad all MARIO_BIG frames cleanly to 16x32 with bottom-aligned feet
function padBigFrames(frames) {
  const out = {};
  for (const [k, rows] of Object.entries(frames)) {
    // Trim trailing blank rows, then top-pad to exact 32 height so feet touch y=31!
    let end = rows.length;
    while (end > 0 && rows[end - 1] === '................') end--;
    const used = rows.slice(0, end);
    const padTop = Math.max(0, 32 - used.length);
    out[k] = [...Array(padTop).fill('................'), ...used].slice(0, 32);
  }
  return out;
}
const BIG_PADDED = padBigFrames(MARIO_BIG);

// Mario palettes (Normal, Fire, Starman 3 flashing frames!)
const MARIO_PALS = {
  normal: { R: '#D82800', B: '#887000', S: '#FC9838', Y: '#FCE0A8', K: '#000000' },
  big:    { R: '#D82800', B: '#2038EC', S: '#FC9838', Y: '#F8D820', K: '#000000' },
  fire:   { R: '#FCFCFC', B: '#D82800', S: '#FC9838', Y: '#F8D820', K: '#000000' },
  star0:  { R: '#00A800', B: '#FC9838', S: '#FCE0A8', Y: '#FFFFFF', K: '#000000' },
  star1:  { R: '#D82800', B: '#F8D820', S: '#FFFFFF', Y: '#80D010', K: '#000000' },
  star2:  { R: '#0058F8', B: '#FC74B4', S: '#FCE0A8', Y: '#FFFFFF', K: '#000000' },
};

// ===== ENEMY PIXEL PATTERNS =====
const GOOMBA_0 = [
  '......BBBB......',
  '.....BBBBBB.....',
  '....BBBBBBBB....',
  '...BBBBBBBBBB...',
  '..BBKBBBBBBKBB..',
  '.BBBKWBBBBWKBBB.',
  '.BBBKWKBKWKBBBB.',
  '.BBBBWWBBWWBBBB.',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBSSSSBBBBBB',
  '....SSSSSSSS....',
  '...SSSSSSSSSS...',
  '..KKKKSSSSSKKK..',
  '..KKKKKSSKKKKK..',
  '...KKKK...KKKK..',
  '................',
];
const GOOMBA_1 = GOOMBA_0.map((r, i) => (i >= 12 ? r.split('').reverse().join('') : r));
const GOOMBA_FLAT = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..BBBBBBBBBBBB..',
  '.BBKKBBWWBBKKBB.',
  'BBBBBBBBBBBBBBBB',
  'BBBBSSSSSSSSBBBB',
  '.KKKKSSSSSSKKKK.',
  '..KKKKKKKKKKKK..',
  '................',
];

const KOOPA_0 = [
  '.........YYYY...',
  '........YYYYYY..',
  '.......YYWWYYK..',
  '.......YYWKYYK..',
  '.......YYYYYYY..',
  '......YYYYYYY...',
  '....GGGGYYYY....',
  '...GGWWGGYY.....',
  '..GGWGGWGGYY....',
  '.GGWWGGWWGGY....',
  '.GGGGGGGGGGY....',
  '.GGWWGGWWGGYY...',
  '.GGGGGGGGGGYY...',
  '..GGGGGGGGYYY...',
  '..WWGGGGGGYY....',
  '...WWWWWWWW.....',
  '....YYYY.YYYY...',
  '...YYYY...YYYY..',
  '..YYYY....YYYY..',
  '..YYYY.....YYYY.',
  '................',
  '................',
  '................',
  '................',
];
const KOOPA_1 = [
  '.........YYYY...',
  '........YYYYYY..',
  '.......YYWWYYK..',
  '.......YYWKYYK..',
  '.......YYYYYYY..',
  '......YYYYYYY...',
  '....GGGGYYYY....',
  '...GGWWGGYY.....',
  '..GGWGGWGGYY....',
  '.GGWWGGWWGGY....',
  '.GGGGGGGGGGY....',
  '.GGWWGGWWGGYY...',
  '.GGGGGGGGGGYY...',
  '..GGGGGGGGYYY...',
  '..WWGGGGGGYY....',
  '...WWWWWWWW.....',
  '.....YYYYYYY....',
  '....YYYYYYYY....',
  '....YYYY.YYYY...',
  '....YYYY..YYYY..',
  '................',
  '................',
  '................',
  '................',
];
const KOOPA_SHELL = [
  '................',
  '................',
  '....GGGGGGGG....',
  '..GGWWGGGGWWGG..',
  '.GGWGGWGGWGGWGG.',
  '.GGGGGGGGGGGGGG.',
  'GGWWGGGGGGGGWWGG',
  'GGGGGGGGGGGGGGGG',
  'GGWWGGGGGGGGWWGG',
  'GGGGGGGGGGGGGGGG',
  '.GGGGGGGGGGGGGG.',
  '.WWWWWWWWWWWWWW.',
  '..WWWWWWWWWWWW..',
  '...KKKKKKKKKK...',
  '................',
  '................',
];
const KOOPA_SHELL_WAKE = [
  '................',
  '................',
  '....GGGGGGGG....',
  '..GGWWGGGGWWGG..',
  '.GGWGGWGGWGGWGG.',
  '.GGGGGGGGGGGGGG.',
  'GGWWGGGGGGGGWWGG',
  'GGGGGGGGGGGGGGGG',
  'GGWWGGGGGGGGWWGG',
  'GGGGGGGGGGGGGGGG',
  '.GGGGGGGGGGGGGG.',
  '.WWWWWWWWWWWWWW.',
  '..YYWWWWWWWWYY..',
  '.YYYYKKKKKKYYYY.',
  '................',
  '................',
];

const PIRANHA_OPEN = [
  '..RRR......RRR..',
  '.RRWRR....RRWRR.',
  '.RRWWRR..RRWWRR.',
  'RRWWWRRRRRWWWRRR',
  'RRWWRRRWWWRRWWRR',
  'RRRRRWWWWWWWRRRR',
  'RRRRWW....WWRRRR',
  '.RRRRW....WRRRR.',
  '..RRRRRRRRRRRR..',
  '...RRRRRRRRRR...',
  '....GGGGGGGG....',
  '.....GGGGGG.....',
  '..GG.GGLLGG.GG..',
  '.GGGGGGLLGGGGGG.',
  '.GLLGGGLLGGGLGG.',
  '..GGGGGGGGGGGG..',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '....GGGLLGGG....',
  '...GGGGLLGGGG...',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
];
const PIRANHA_CLOSED = [
  '....RRRRRRRR....',
  '..RRRWRRRRWRRR..',
  '.RRRWWWRRWWWRRR.',
  '.RRWWWRRRRWWWRR.',
  'RRRWWWRRRRWWWRRR',
  'RRRRRRRRRRRRRRRR',
  '.RRRRWWWWWWWRRR.',
  '..RRRRRRRRRRRR..',
  '...RRRRRRRRRR...',
  '....GGGGGGGG....',
  '.....GGGGGG.....',
  '..GG.GGLLGG.GG..',
  '.GGGGGGLLGGGGGG.',
  '.GLLGGGLLGGGLGG.',
  '..GGGGGGGGGGGG..',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '....GGGLLGGG....',
  '...GGGGLLGGGG...',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
  '.....GGLLGG.....',
];

// Iconic 32x32 Bowser (Koopa King) facing LEFT!
const BOWSER_0 = [
  '..........WW..WW................',
  '.........WWWWWWWW...............',
  '........GGWWGGWWGG..............',
  '.......GGGGGGGGGGGG.............',
  '......GGWWKKGGGGGWW.............',
  '.....GGGWWKGGGGGGWWW............',
  '....GGGGGGGGGGGGGGGWW...........',
  '..GGGGGGGGGGGGGGGGGGGGWW........',
  '.GGGGWWGGGGGGGGGGGGGGWWGG.......',
  '.GGGGGGGGGGGGGGGGGGGGGGGGW......',
  '..GGWWGGGGGGGGGGGGGGGGGGGWW.....',
  '...GGGGGGGGGGGGGGGGGGGGGGGGG....',
  '....GGGGGGGGGGGGGGGGGGWWGGGGW...',
  '......GGGGYYYYYYYYGGGWWGGGGWW...',
  '....GGGGGYYYYYYYYYYGGGGGGGGGG...',
  '...WWGGGYYYYYYYYYYYYGGGGGGGGGG..',
  '..WWWGGYYYYYYYYYYYYYYGGWWGGGGGW.',
  '...GGGGYYYYYYYYYYYYYYGGGGGGGGGG.',
  '....GGGYYYYYYYYYYYYYYGGGGGGGGGG.',
  '....GGGGYYYYYYYYYYYYGGGGWWGGGGG.',
  '.....GGGGYYYYYYYYYYGGGGGGGGGGGW.',
  '......GGGGYYYYYYYYGGGGGGGGGGGG..',
  '.......GGGGGGGGGGGGGGGGGGGGGG...',
  '.......GGGGGG..GGGGGGGGGGGGG....',
  '......GGGGGG....GGGGGGGGGGG.....',
  '.....GGGGGG......GGGGGGGGGG.....',
  '....GGGGGG........GGGGGGGGG.....',
  '....GGGGGG........GGGGGGGG......',
  '...WWGGGG..........WWGGGG.......',
  '..WWWGGGG.........WWWGGGG.......',
  '..WWWWWWW.........WWWWWWW.......',
  '................................',
];
const BOWSER_FIRE = BOWSER_0.map((row, y) => {
  if (y === 8) return '.GGGGWWG....GGGGGGGGGWWGG.......';
  if (y === 9) return 'GGGGG.......GGGGGGGGGGGGGW......';
  if (y === 10) return '.GGWW......GGGGGGGGGGGGGGWW.....';
  if (y === 11) return '..GGGGWWGGGGGGGGGGGGGGGGGGGG....';
  return row;
});

const TOAD_SPRITE = [
  '.....WWWWWW.....',
  '...WWWRRRRWWW...',
  '..WWWRRRRRRWWW..',
  '.WWWRRRRRRRRWWW.',
  '.WWRRRRRRRRRRWW.',
  'WWWRRRRRRRRRRWWW',
  'WWWRRRWWWWRRRWWW',
  'WWWWWWWWWWWWWWWW',
  '.WWWWWWWWWWWWWW.',
  '...SSSSSSSSSS...',
  '...SSKSSSSKSS...',
  '...SSKSSSSKSS...',
  '....SSSSSSSS....',
  '...BBWWWWWWBB...',
  '..BBBBWWWWBBBB..',
  '..SSBBWWWWBBSS..',
  '..SSBBBBBBBBSS..',
  '....WWWWWWWW....',
  '....WWWWWWWW....',
  '....WWW..WWW....',
  '...BBBB..BBBB...',
  '..BBBBB..BBBBB..',
  '................',
  '................',
];

// ===== POWERUPS & COLLECTIBLES =====
const MUSHROOM_GRID = [
  '.....KKKKKK.....',
  '...KKRRRRRRKK...',
  '..KRRWWWRRRWWK..',
  '.KRRWWWWWRRWWWK.',
  '.KRWWWWWRRRWWWK.',
  'KRRRWWWWRRRRRWWK',
  'KRRRRRRRRRRRRRRK',
  'KWWWRRRRRRRWWWWK',
  'KWWWRRRRRRRWWWWK',
  'KWWKKKKKKKKKKWWK',
  '.KKSSSSSSSSSSKK.',
  '..KSSSKSSKSSSK..',
  '..KSSSKSSKSSSK..',
  '..KSSSSSSSSSSK..',
  '...KKSSSSSSKK...',
  '.....KKKKKK.....',
];

const FLOWER_GRID = [
  '....KKKKKKKK....',
  '..KKCCCCCCCCKK..',
  '.KCCYYYYYYYYCCK.',
  'KCCYYWWWWWWYYCCK',
  'KCYWWKWWWWKWWYCK',
  'KCYWWKWWWWKWWYCK',
  'KCCYYWWWWWWYYCCK',
  '.KCCYYYYYYYYCCK.',
  '..KKCCCCCCCCKK..',
  '....KKKGGKKK....',
  '.KK...KGGK...KK.',
  'KGGK..KGGK..KGGK',
  'KGGGKKKGGKKKGGGK',
  '.KGGGGGGGGGGGGK.',
  '..KKGGGGGGGGKK..',
  '....KKKKKKKK....',
];

const STAR_GRID = [
  '.......KK.......',
  '......KYYK......',
  '......KYYK......',
  '.....KYYYYK.....',
  '.KKKKYYYYYYKKKK.',
  'KYYYYYYYYYYYYYYK',
  '.KYYYYKYYKYYYYK.',
  '..KYYYKYYKYYYK..',
  '...KYYKYYKYYK...',
  '...KYYYYYYYYK...',
  '..KYYYYYYYYYYK..',
  '..KYYYYYYYYYYK..',
  '.KYYYYYKKYYYYYK.',
  '.KYYYYK..KYYYYK.',
  '.KYYKK....KKYYK.',
  '..KK........KK..',
];

const COIN_0 = [
  '.....KKKKKK.....',
  '....KYYYYYYK....',
  '...KYYWWWWYYK...',
  '...KYWWOOYWYK...',
  '..KYYWOOYYWYYK..',
  '..KYYWOOYYWYYK..',
  '..KYYWOOYYWYYK..',
  '..KYYWOOYYWYYK..',
  '..KYYWOOYYWYYK..',
  '..KYYWOOYYWYYK..',
  '..KYYWOOYYWYYK..',
  '...KYWOOYYWYK...',
  '...KYYOOOOYYK...',
  '....KYYYYYYK....',
  '.....KKKKKK.....',
  '................',
];
const COIN_1 = [
  '......KKKK......',
  '.....KYYYYK.....',
  '.....KYWWYK.....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYWOOYK....',
  '....KYYOOYYK....',
  '.....KYYYYK.....',
  '.....KYYYYK.....',
  '......KKKK......',
  '................',
];
const COIN_2 = [
  '.......KK.......',
  '......KYYK......',
  '......KWWK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '......KYYK......',
  '.......KK.......',
  '................',
];

const FIREBALL_GRID = [
  '..RRRR..',
  '.ROYYOR.',
  'ROYWYYOR',
  'RYWWWWYR',
  'RYWWWWYR',
  'ROYYWYOR',
  '.ROYYOR.',
  '..RRRR..',
];

const AXE_GRID = [
  '.......KKK......',
  '.....KKYYYKK....',
  '....KYYYYWWYK...',
  '...KYYYWWWWYYK..',
  '..KYYYWWWWWWYK..',
  '..KYYWWWWWWWYK..',
  '..KYYYYYYYYYYK..',
  '...KKYYYYYYKK...',
  '.....KKYYKK.....',
  '......KBBK......',
  '......KBBK......',
  '......KBBK......',
  '......KBBK......',
  '......KBBK......',
  '.....KBBBBK.....',
  '.....KKKKKK.....',
];

// ===== TILE BUILDERS =====
function buildGroundTile(theme) {
  const { c, ctx } = makeCanvas(16, 16);
  const cols = {
    overworld: { bg: '#C84C0C', hi: '#FC9838', dk: '#000000' },
    underground: { bg: '#0058F8', hi: '#3CBCFC', dk: '#000000' },
    castle: { bg: '#747474', hi: '#BCBCBC', dk: '#000000' },
  }[theme] || { bg: '#C84C0C', hi: '#FC9838', dk: '#000000' };
  ctx.fillStyle = cols.bg;
  ctx.fillRect(0, 0, 16, 16);
  // Crisp classic SMB1 cracked stone cobble block!
  ctx.fillStyle = cols.hi;
  ctx.fillRect(1, 0, 8, 1); ctx.fillRect(0, 1, 1, 7);
  ctx.fillRect(11, 0, 4, 1); ctx.fillRect(10, 1, 1, 5);
  ctx.fillRect(1, 9, 4, 1); ctx.fillRect(0, 10, 1, 5);
  ctx.fillRect(7, 9, 8, 1); ctx.fillRect(6, 10, 1, 5);
  ctx.fillStyle = cols.dk;
  // Horizontal seams
  ctx.fillRect(0, 8, 16, 1);
  ctx.fillRect(0, 15, 16, 1);
  // Vertical jagged cracks
  ctx.fillRect(9, 0, 1, 8);
  ctx.fillRect(15, 0, 1, 8);
  ctx.fillRect(5, 8, 1, 8);
  ctx.fillRect(15, 8, 1, 8);
  // Bevel shadow dots
  ctx.fillRect(8, 7, 1, 1); ctx.fillRect(14, 7, 1, 1);
  ctx.fillRect(4, 14, 1, 1); ctx.fillRect(14, 14, 1, 1);
  return c;
}

function buildBrickTile(theme) {
  const { c, ctx } = makeCanvas(16, 16);
  const cols = {
    overworld: { bg: '#C84C0C', hi: '#FC9838', mortar: '#000000' },
    underground: { bg: '#0058F8', hi: '#3CBCFC', mortar: '#000000' },
    castle: { bg: '#747474', hi: '#BCBCBC', mortar: '#000000' },
  }[theme] || { bg: '#C84C0C', hi: '#FC9838', mortar: '#000000' };
  ctx.fillStyle = cols.bg;
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = cols.hi;
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillStyle = cols.mortar;
  for (let y = 3; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
  ctx.fillRect(7, 0, 1, 4); ctx.fillRect(15, 0, 1, 4);
  ctx.fillRect(3, 4, 1, 4); ctx.fillRect(11, 4, 1, 4);
  ctx.fillRect(7, 8, 1, 4); ctx.fillRect(15, 8, 1, 4);
  ctx.fillRect(3, 12, 1, 4); ctx.fillRect(11, 12, 1, 4);
  return c;
}

function buildHardTile(theme) {
  const { c, ctx } = makeCanvas(16, 16);
  const cols = {
    overworld: { bg: '#C84C0C', hi: '#FC9838', dk: '#000000' },
    underground: { bg: '#0058F8', hi: '#3CBCFC', dk: '#000000' },
    castle: { bg: '#747474', hi: '#BCBCBC', dk: '#000000' },
  }[theme] || { bg: '#C84C0C', hi: '#FC9838', dk: '#000000' };
  ctx.fillStyle = cols.bg;
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = cols.hi;
  ctx.fillRect(0, 0, 15, 2);
  ctx.fillRect(0, 0, 2, 15);
  ctx.fillRect(3, 3, 10, 1);
  ctx.fillRect(3, 3, 1, 10);
  ctx.fillStyle = cols.dk;
  ctx.fillRect(0, 14, 16, 2);
  ctx.fillRect(14, 0, 2, 16);
  ctx.fillRect(4, 12, 9, 1);
  ctx.fillRect(12, 4, 1, 9);
  return c;
}

function buildQBlock(frame) {
  const { c, ctx } = makeCanvas(16, 16);
  const fills = ['#E49C00', '#FC9838', '#C84C0C'];
  const bg = fills[frame % 3];
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = bg;
  ctx.fillRect(1, 1, 14, 14);
  ctx.fillStyle = '#FCE0A8';
  ctx.fillRect(1, 1, 13, 1);
  ctx.fillRect(1, 1, 1, 13);
  // Corner rivets
  ctx.fillStyle = '#000000';
  ctx.fillRect(2, 2, 1, 1); ctx.fillRect(13, 2, 1, 1);
  ctx.fillRect(2, 13, 1, 1); ctx.fillRect(13, 13, 1, 1);
  // Classic '?' glyph + drop shadow
  const qPts = [
    [5,4],[6,3],[7,3],[8,3],[9,3],[10,4],[10,5],[10,6],[9,7],[8,7],[7,8],[7,9],
    [7,11],[7,12],
  ];
  ctx.fillStyle = '#000000';
  for (const [x, y] of qPts) ctx.fillRect(x + 1, y + 1, 1, 1);
  ctx.fillStyle = '#FCE0A8';
  for (const [x, y] of qPts) ctx.fillRect(x, y, 1, 1);
  return c;
}

function buildEmptyBlock(theme) {
  const { c, ctx } = makeCanvas(16, 16);
  const bg = theme === 'underground' ? '#0040A8' : theme === 'castle' ? '#585858' : '#9C4A00';
  const hi = theme === 'underground' ? '#3CBCFC' : theme === 'castle' ? '#9C9C9C' : '#DC8838';
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = bg;
  ctx.fillRect(1, 1, 14, 14);
  ctx.fillStyle = hi;
  ctx.fillRect(1, 1, 13, 1); ctx.fillRect(1, 1, 1, 13);
  ctx.fillStyle = '#000000';
  ctx.fillRect(2, 2, 1, 1); ctx.fillRect(13, 2, 1, 1);
  ctx.fillRect(2, 13, 1, 1); ctx.fillRect(13, 13, 1, 1);
  return c;
}

function buildPipeTiles(theme) {
  const pal = theme === 'underground'
    ? { hi: '#88E8F8', mid: '#00A8B8', dk: '#005868', ol: '#000000' }
    : { hi: '#80D010', mid: '#00A800', dk: '#005800', ol: '#000000' };

  const makeLip = (isRight) => {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = pal.mid;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = pal.hi;
    ctx.fillRect(0, 1, 16, 2);
    if (!isRight) {
      ctx.fillRect(2, 1, 4, 14);
      ctx.fillRect(7, 1, 1, 14);
      ctx.fillStyle = pal.ol;
      ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
    } else {
      ctx.fillStyle = pal.dk;
      ctx.fillRect(9, 1, 5, 14);
      ctx.fillRect(7, 1, 1, 14);
      ctx.fillStyle = pal.ol;
      ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(15, 0, 1, 16);
    }
    return c;
  };
  const makeBody = (isRight) => {
    const { c, ctx } = makeCanvas(16, 16);
    if (!isRight) {
      ctx.fillStyle = pal.mid; ctx.fillRect(2, 0, 14, 16);
      ctx.fillStyle = pal.hi; ctx.fillRect(4, 0, 4, 16); ctx.fillRect(9, 0, 1, 16);
      ctx.fillStyle = pal.ol; ctx.fillRect(1, 0, 1, 16);
    } else {
      ctx.fillStyle = pal.mid; ctx.fillRect(0, 0, 14, 16);
      ctx.fillStyle = pal.dk; ctx.fillRect(8, 0, 5, 16); ctx.fillRect(6, 0, 1, 16);
      ctx.fillStyle = pal.ol; ctx.fillRect(14, 0, 1, 16);
    }
    return c;
  };
  return { tl: makeLip(false), tr: makeLip(true), bl: makeBody(false), br: makeBody(true) };
}

function buildTreeTiles() {
  const mkCap = (kind) => {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#00A800';
    ctx.fillRect(0, 2, 16, 12);
    ctx.fillStyle = '#80D010';
    ctx.fillRect(kind === 'l' ? 2 : 0, 1, kind === 'l' || kind === 'r' ? 14 : 16, 4);
    ctx.fillStyle = '#005800';
    ctx.fillRect(0, 13, 16, 2);
    ctx.fillStyle = '#000000';
    ctx.fillRect(kind === 'l' ? 2 : 0, 0, kind === 'l' || kind === 'r' ? 14 : 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    if (kind === 'l') { ctx.fillRect(0, 2, 1, 13); ctx.fillRect(1, 1, 1, 1); }
    if (kind === 'r') { ctx.fillRect(15, 2, 1, 13); ctx.fillRect(14, 1, 1, 1); }
    // Leaf dither highlights
    ctx.fillStyle = '#B8F818';
    ctx.fillRect(4, 3, 2, 2); ctx.fillRect(10, 5, 2, 2);
    return c;
  };
  const { c: trunk, ctx: tctx } = makeCanvas(16, 16);
  tctx.fillStyle = '#A85418'; tctx.fillRect(2, 0, 12, 16);
  tctx.fillStyle = '#FC9838'; tctx.fillRect(4, 0, 3, 16);
  tctx.fillStyle = '#582800'; tctx.fillRect(11, 0, 3, 16);
  tctx.fillStyle = '#000000'; tctx.fillRect(1, 0, 1, 16); tctx.fillRect(14, 0, 1, 16);
  return { l: mkCap('l'), m: mkCap('m'), r: mkCap('r'), trunk };
}

function buildBridgeTile() {
  const { c, ctx } = makeCanvas(16, 16);
  ctx.fillStyle = '#FC9838'; ctx.fillRect(0, 4, 16, 6);
  ctx.fillStyle = '#FCE0A8'; ctx.fillRect(0, 4, 16, 2);
  ctx.fillStyle = '#C84C0C'; ctx.fillRect(0, 8, 16, 2);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 3, 16, 1); ctx.fillRect(0, 10, 16, 1);
  ctx.fillRect(4, 4, 1, 6); ctx.fillRect(12, 4, 1, 6);
  // Handrail
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 16, 2);
  ctx.fillRect(2, 2, 2, 2); ctx.fillRect(12, 2, 2, 2);
  return c;
}

function buildLavaTiles() {
  const frames = [];
  for (let f = 0; f < 2; f++) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#D82800';
    ctx.fillRect(0, 4, 16, 12);
    ctx.fillStyle = '#FC9838';
    for (let x = 0; x < 16; x++) {
      const wave = Math.round(Math.sin((x / 16) * Math.PI * 2 + f * Math.PI) * 1.5);
      ctx.fillRect(x, 3 + wave, 1, 3);
    }
    ctx.fillStyle = '#FCE0A8';
    ctx.fillRect(f === 0 ? 3 : 10, 4, 3, 1);
    frames.push(c);
  }
  const { c: body, ctx: bctx } = makeCanvas(16, 16);
  bctx.fillStyle = '#D82800'; bctx.fillRect(0, 0, 16, 16);
  bctx.fillStyle = '#FC9838'; bctx.fillRect(3, 5, 3, 2); bctx.fillRect(10, 11, 4, 2);
  return { top: frames, body };
}

export function createSpriteBank() {
  if (typeof document === 'undefined') {
    // Headless Node fallback stub
    return { headless: true };
  }

  const bank = {
    mario: { small: {}, big: {} },
    goomba: {},
    koopa: { green: {}, red: {} },
    piranha: {},
    bowser: {},
    toad: null,
    items: {},
    tiles: {},
    brickShard: {},
    fireball: [],
    axe: [],
    wing: [],
  };

  // Build Mario sprite variants (small & big x palettes x poses x L/R)
  for (const [palName, pal] of Object.entries(MARIO_PALS)) {
    bank.mario.small[palName] = {};
    bank.mario.big[palName] = {};
    for (const [pose, grid] of Object.entries(MARIO_SMALL)) {
      bank.mario.small[palName][pose] = {
        r: drawGrid(grid, pal, false),
        l: drawGrid(grid, pal, true),
      };
    }
    for (const [pose, grid] of Object.entries(BIG_PADDED)) {
      bank.mario.big[palName][pose] = {
        r: drawGrid(grid, pal, false),
        l: drawGrid(grid, pal, true),
      };
    }
  }

  // Goomba (overworld brown, underground teal, castle grey)
  const goombaPals = {
    overworld: { B: '#A84808', S: '#FCE0A8', W: '#FFFFFF', K: '#000000' },
    underground: { B: '#008898', S: '#A8F0F8', W: '#FFFFFF', K: '#000000' },
    castle: { B: '#848484', S: '#DCDCDC', W: '#FFFFFF', K: '#000000' },
  };
  for (const [th, pal] of Object.entries(goombaPals)) {
    bank.goomba[th] = {
      w0: drawGrid(GOOMBA_0, pal),
      w1: drawGrid(GOOMBA_1, pal),
      flat: drawGrid(GOOMBA_FLAT, pal),
    };
  }

  // Koopa Troopa (green & red)
  const koopaPals = {
    green: { G: '#00A800', W: '#FFFFFF', Y: '#FC9838', K: '#000000' },
    red:   { G: '#D82800', W: '#FFFFFF', Y: '#FC9838', K: '#000000' },
  };
  for (const [col, pal] of Object.entries(koopaPals)) {
    bank.koopa[col] = {
      w0r: drawGrid(KOOPA_0, pal, false),
      w0l: drawGrid(KOOPA_0, pal, true),
      w1r: drawGrid(KOOPA_1, pal, false),
      w1l: drawGrid(KOOPA_1, pal, true),
      shell: drawGrid(KOOPA_SHELL, pal),
      wake: drawGrid(KOOPA_SHELL_WAKE, pal),
    };
  }

  // Paratroopa flapping wings
  const wing0 = ['..WWWW..','.WWWWWW.','WWWWW...','WWWW....','..WW....','........'];
  const wing1 = ['........','..WW....','WWWW....','WWWWW...','.WWWWWW.','..WWWW..'];
  bank.wing = [
    drawGrid(wing0, { W: '#FFFFFF' }),
    drawGrid(wing1, { W: '#FFFFFF' }),
  ];

  // Piranha Plant
  const pPal = { R: '#D82800', W: '#FFFFFF', G: '#00A800', L: '#80D010' };
  bank.piranha = {
    open: drawGrid(PIRANHA_OPEN, pPal),
    closed: drawGrid(PIRANHA_CLOSED, pPal),
  };

  // Bowser (facing left & right)
  const bPal = { G: '#00A800', Y: '#FC9838', W: '#FFFFFF', K: '#000000' };
  bank.bowser = {
    walkL: drawGrid(BOWSER_0, bPal, false),
    walkR: drawGrid(BOWSER_0, bPal, true),
    fireL: drawGrid(BOWSER_FIRE, bPal, false),
    fireR: drawGrid(BOWSER_FIRE, bPal, true),
  };

  // Toad retainer
  bank.toad = drawGrid(TOAD_SPRITE, { W: '#FFFFFF', R: '#D82800', S: '#FC9838', B: '#2038EC', K: '#000000' });

  // Powerups & collectibles
  bank.items.mushroom = drawGrid(MUSHROOM_GRID, { R: '#D82800', W: '#FFFFFF', S: '#FCE0A8', K: '#000000' });
  bank.items.oneup = drawGrid(MUSHROOM_GRID, { R: '#00A800', W: '#FFFFFF', S: '#FCE0A8', K: '#000000' });
  bank.items.flower = [
    drawGrid(FLOWER_GRID, { C: '#D82800', Y: '#FC9838', W: '#FFFFFF', G: '#00A800', K: '#000000' }),
    drawGrid(FLOWER_GRID, { C: '#FC9838', Y: '#FCE0A8', W: '#FFFFFF', G: '#80D010', K: '#000000' }),
    drawGrid(FLOWER_GRID, { C: '#00A800', Y: '#80D010', W: '#FFFFFF', G: '#D82800', K: '#000000' }),
    drawGrid(FLOWER_GRID, { C: '#FFFFFF', Y: '#F8D820', W: '#D82800', G: '#00A800', K: '#000000' }),
  ];
  bank.items.star = [
    drawGrid(STAR_GRID, { Y: '#F8D820', K: '#000000' }),
    drawGrid(STAR_GRID, { Y: '#FC9838', K: '#D82800' }),
    drawGrid(STAR_GRID, { Y: '#80D010', K: '#005800' }),
    drawGrid(STAR_GRID, { Y: '#FFFFFF', K: '#0058F8' }),
  ];
  const cPal = { Y: '#F8D820', W: '#FCE0A8', O: '#C84C0C', K: '#000000' };
  bank.items.coin = [
    drawGrid(COIN_0, cPal),
    drawGrid(COIN_1, cPal),
    drawGrid(COIN_2, cPal),
    drawGrid(COIN_1, cPal),
  ];

  // Spinning fireball & glowing axe
  bank.fireball = [
    drawGrid(FIREBALL_GRID, { R: '#D82800', O: '#FC9838', Y: '#F8D820', W: '#FFFFFF' }),
    drawGrid(FIREBALL_GRID, { R: '#FC9838', O: '#D82800', Y: '#FFFFFF', W: '#F8D820' }),
  ];
  bank.axe = [
    drawGrid(AXE_GRID, { Y: '#F8D820', W: '#FFFFFF', B: '#C84C0C', K: '#000000' }),
    drawGrid(AXE_GRID, { Y: '#FC9838', W: '#FCE0A8', B: '#A83800', K: '#000000' }),
  ];

  // Tiles per theme
  for (const th of ['overworld', 'underground', 'castle']) {
    bank.tiles[th] = {
      ground: buildGroundTile(th),
      brick: buildBrickTile(th),
      hard: buildHardTile(th),
      empty: buildEmptyBlock(th),
      pipe: buildPipeTiles(th),
    };
    const { c: sc, ctx: sctx } = makeCanvas(8, 8);
    sctx.fillStyle = th === 'underground' ? '#0058F8' : th === 'castle' ? '#747474' : '#C84C0C';
    sctx.fillRect(0, 0, 8, 8);
    sctx.fillStyle = th === 'underground' ? '#3CBCFC' : th === 'castle' ? '#BCBCBC' : '#FC9838';
    sctx.fillRect(0, 0, 7, 2); sctx.fillRect(0, 0, 2, 7);
    sctx.fillStyle = '#000000';
    sctx.fillRect(0, 7, 8, 1); sctx.fillRect(7, 0, 1, 8);
    bank.brickShard[th] = sc;
  }
  bank.tiles.qblock = [buildQBlock(0), buildQBlock(1), buildQBlock(2), buildQBlock(1)];
  bank.tiles.tree = buildTreeTiles();
  bank.tiles.bridge = buildBridgeTile();
  bank.tiles.lava = buildLavaTiles();

  return bank;
}
