import { TOOL_TIER_COLORS } from './constants.js';
import { CROPS, NPCS } from './data.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function circle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r + 0.25) {
        ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
      }
    }
  }
}

function drawGrid(ctx, ox, oy, rows, pal) {
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch !== '.' && ch !== ' ' && pal[ch]) {
        ctx.fillStyle = pal[ch];
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}

function outlineRect(ctx, x, y, w, h, fill, border = '#3f2312', hi = null) {
  px(ctx, x, y, w, h, border);
  px(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  if (hi) px(ctx, x + 1, y + 1, w - 2, 1, hi);
}

const SEASON_GRASS = [
  // Spring - bright warm FoMT green
  { base: '#72bf49', mid: '#63ad3d', hi: '#8ad45e', dark: '#4d8f2d', leaf: '#48a836', leafD: '#2e7520', leafH: '#76d455', flower: ['#fff7d6', '#ff9ec4', '#ffe252'] },
  // Summer - rich vibrant green
  { base: '#50a63b', mid: '#42912f', hi: '#6cc24e', dark: '#317322', leaf: '#2d8f34', leafD: '#1b6120', leafH: '#54bf58', flower: ['#ffdf3b', '#ff6e7f', '#ffffff'] },
  // Autumn - golden ochre amber
  { base: '#c99438', mid: '#b5802b', hi: '#dead4e', dark: '#8f601d', leaf: '#d96226', leafD: '#943512', leafH: '#f5a136', flower: ['#e85828', '#f5c242', '#b83c1d'] },
  // Winter - crisp soft snow
  { base: '#e4f1fa', mid: '#cfe4f5', hi: '#f7fbff', dark: '#adc9e3', leaf: '#dcebf7', leafD: '#98b7d4', leafH: '#ffffff', flower: ['#bdd6ed', '#ffffff', '#d3e7f7'] },
];

export function createSpriteBank() {
  const bank = {
    tiles: {},
    crops: {},
    buildings: {},
    objects: {},
    player: {},
    npcs: {},
    portraits: {},
    animals: {},
    icons: {},
    weather: {},
  };

  // ===== 1. TILES (16x16) =====
  for (let s = 0; s < 4; s++) {
    const pal = SEASON_GRASS[s];
    for (let v = 0; v < 4; v++) {
      const { c, ctx } = makeCanvas(16, 16);
      px(ctx, 0, 0, 16, 16, pal.base);
      // Soft textured dither flecks
      const pts = [
        [2,3],[9,1],[13,6],[5,11],[11,13],[1,14],[7,7],[14,12],
      ];
      pts.forEach(([x, y], i) => {
        px(ctx, (x + v * 3) % 16, (y + v * 5) % 16, 1, 1, i % 2 === 0 ? pal.mid : pal.hi);
      });
      if (v === 1) {
        // Tiny grass tufts
        px(ctx, 3, 6, 1, 2, pal.dark); px(ctx, 4, 7, 1, 1, pal.mid); px(ctx, 5, 6, 1, 2, pal.dark);
        px(ctx, 11, 11, 1, 2, pal.dark); px(ctx, 12, 12, 1, 1, pal.mid);
      } else if (v === 2) {
        // Cute seasonal tiny flower / fallen leaf
        const fc = pal.flower[0];
        const fc2 = pal.flower[1];
        px(ctx, 4, 10, 2, 2, fc); px(ctx, 4, 11, 1, 1, pal.dark);
        px(ctx, 11, 4, 2, 2, fc2); px(ctx, 12, 5, 1, 1, '#f5b82e');
        if (s === 0) { px(ctx, 8, 12, 1, 1, '#ffb8d4'); }
      } else if (v === 3) {
        // Clover patch
        px(ctx, 6, 4, 2, 1, pal.hi); px(ctx, 5, 5, 4, 1, pal.mid);
        px(ctx, 10, 12, 2, 1, pal.hi);
      }
      bank.tiles[`grass_${s}_${v}`] = c;
    }

    // Seasonal tall tree (32x44)
    {
      const { c, ctx } = makeCanvas(32, 44);
      // Trunk
      px(ctx, 12, 26, 8, 15, '#472814');
      px(ctx, 13, 26, 6, 14, '#7d4a26');
      px(ctx, 14, 27, 2, 12, '#9e6238');
      px(ctx, 11, 39, 10, 3, '#472814');
      px(ctx, 12, 39, 8, 2, '#6b3e1f');
      // Lush layered canopy (classic FoMT puffy silhouette)
      circle(ctx, 16, 17, 13, '#3b2414');
      circle(ctx, 9, 20, 8, '#3b2414');
      circle(ctx, 23, 20, 8, '#3b2414');
      circle(ctx, 16, 11, 10, '#3b2414');

      const lD = s === 0 ? '#2f7a22' : pal.leafD;
      const lM = s === 0 ? '#4cb337' : pal.leaf;
      const lH = s === 0 ? '#84e05c' : pal.leafH;

      circle(ctx, 16, 17, 12, lD);
      circle(ctx, 9, 20, 7, lD);
      circle(ctx, 23, 20, 7, lD);
      circle(ctx, 16, 15, 11, lM);
      circle(ctx, 10, 18, 6, lM);
      circle(ctx, 22, 18, 6, lM);
      circle(ctx, 15, 10, 8, lM);
      circle(ctx, 14, 9, 6, lH);
      circle(ctx, 9, 15, 3, lH);
      circle(ctx, 21, 14, 3, lH);
      // Leaf dot texture
      [[11,13],[18,11],[13,18],[20,19],[8,20],[23,17]].forEach(([x,y]) => px(ctx, x, y, 2, 1, lH));
      if (s === 0) {
        // Subtle spring blossoms
        [[11,11],[19,9],[15,15],[9,18],[22,16]].forEach(([x,y]) => px(ctx, x, y, 2, 2, '#ffd1e3'));
      }
      if (s === 3) {
        // Snowy cap highlights
        circle(ctx, 15, 8, 6, '#ffffff');
        circle(ctx, 9, 14, 3, '#ffffff');
        circle(ctx, 21, 13, 3, '#ffffff');
      }
      bank.objects[`tree_${s}`] = c;
    }

    // Honey / Apple tree on farm
    {
      const { c, ctx } = makeCanvas(32, 44);
      ctx.drawImage(bank.objects[`tree_${s}`], 0, 0);
      // Little beehive hanging on branch
      px(ctx, 21, 25, 6, 7, '#4a2b10');
      px(ctx, 22, 26, 4, 5, '#f2b82e');
      px(ctx, 22, 27, 4, 1, '#c98814');
      px(ctx, 22, 29, 4, 1, '#c98814');
      px(ctx, 23, 28, 2, 1, '#3b1f08');
      if (s === 2) {
        // Red apples in autumn!
        [[10,16],[16,13],[21,18],[13,21]].forEach(([x,y]) => {
          px(ctx, x, y, 3, 3, '#d93025');
          px(ctx, x, y, 1, 1, '#ff948c');
        });
      }
      bank.objects[`honey_tree_${s}`] = c;
    }
  }

  // Farm untitled dirt / path
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#d4a668');
    px(ctx, 0, 0, 16, 1, '#deb57a');
    [[2,4],[10,2],[6,10],[13,11],[3,13],[11,6],[8,14],[14,3]].forEach(([x,y], i) => {
      px(ctx, x, y, i % 3 === 0 ? 2 : 1, 1, i % 2 === 0 ? '#be8e52' : '#e3be86');
    });
    bank.tiles.dirt = c;
  }
  // Soft sandy road path
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#e6c98e');
    [[3,3],[11,5],[6,12],[13,13],[2,9],[9,2]].forEach(([x,y], i) => {
      px(ctx, x, y, 2, 1, i % 2 === 0 ? '#d4b474' : '#f2dbb0');
    });
    bank.tiles.path = c;
  }
  // Town cobblestone
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#9c9282');
    outlineRect(ctx, 0, 0, 8, 8, '#cfc5b4', '#7d7363', '#e8e0d1');
    outlineRect(ctx, 8, 0, 8, 8, '#c2b8a6', '#7d7363', '#ded6c5');
    outlineRect(ctx, 0, 8, 5, 8, '#c2b8a6', '#7d7363', '#ded6c5');
    outlineRect(ctx, 5, 8, 7, 8, '#d4cab9', '#7d7363', '#ede6d8');
    outlineRect(ctx, 12, 8, 4, 8, '#bfb5a3', '#7d7363', '#d9d0bf');
    bank.tiles.cobble = c;
  }
  // Plaza warm brick tile
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#c7a47b');
    outlineRect(ctx, 0, 0, 8, 8, '#e6cba8', '#a38058', '#f5e2c6');
    outlineRect(ctx, 8, 0, 8, 8, '#dcbf99', '#a38058', '#edd6b7');
    outlineRect(ctx, 0, 8, 8, 8, '#dcbf99', '#a38058', '#edd6b7');
    outlineRect(ctx, 8, 8, 8, 8, '#e6cba8', '#a38058', '#f5e2c6');
    bank.tiles.plaza = c;
  }
  // Tilled dry soil (iconic FoMT horizontal ridges!)
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#d4a668');
    px(ctx, 1, 1, 14, 14, '#70441c');
    px(ctx, 1, 2, 14, 3, '#a86e39');
    px(ctx, 2, 2, 12, 1, '#c2884f');
    px(ctx, 1, 6, 14, 3, '#a86e39');
    px(ctx, 2, 6, 12, 1, '#c2884f');
    px(ctx, 1, 10, 14, 4, '#a86e39');
    px(ctx, 2, 10, 12, 1, '#c2884f');
    px(ctx, 1, 14, 14, 1, '#5c3614');
    bank.tiles.tilled = c;
  }
  // Tilled watered soil (rich dark moist brown)
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#b8894f');
    px(ctx, 1, 1, 14, 14, '#361d0a');
    px(ctx, 1, 2, 14, 3, '#5c3517');
    px(ctx, 2, 2, 12, 1, '#704320');
    px(ctx, 1, 6, 14, 3, '#5c3517');
    px(ctx, 2, 6, 12, 1, '#704320');
    px(ctx, 1, 10, 14, 4, '#5c3517');
    px(ctx, 2, 10, 12, 1, '#704320');
    px(ctx, 1, 14, 14, 1, '#291406');
    bank.tiles.watered = c;
  }
  // Animated water (2 frames)
  for (let f = 0; f < 2; f++) {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#3b9be0');
    px(ctx, 0, 0, 16, 2, '#5cb4f2');
    const ox = f * 4;
    px(ctx, (2 + ox) % 14, 4, 4, 1, '#9cd8ff');
    px(ctx, (9 - ox + 14) % 13, 9, 5, 1, '#9cd8ff');
    px(ctx, (4 + ox) % 13, 13, 3, 1, '#2b80c2');
    bank.tiles[`water_${f}`] = c;

    // Hot spring turquoise water
    const h = makeCanvas(16, 16);
    px(h.ctx, 0, 0, 16, 16, '#52d1c6');
    px(h.ctx, (2 + ox) % 13, 5, 4, 1, '#b8fff8');
    px(h.ctx, (8 - ox + 13) % 12, 11, 5, 1, '#99f5ec');
    bank.tiles[`hotspring_${f}`] = h.c;

    // Goddess emerald sparkling water
    const g = makeCanvas(16, 16);
    px(g.ctx, 0, 0, 16, 16, '#2ea8c4');
    px(g.ctx, (1 + ox) % 13, 4, 4, 1, '#a6f7ff');
    px(g.ctx, (7 + ox) % 13, 10, 4, 1, '#7cf2d4');
    if (f === 0) px(g.ctx, 11, 5, 2, 2, '#ffffff');
    else px(g.ctx, 4, 12, 2, 2, '#ffffff');
    bank.tiles[`goddess_water_${f}`] = g.c;
  }
  // Wooden floor (house & shops)
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#d9a466');
    for (let y = 0; y < 16; y += 4) {
      px(ctx, 0, y, 16, 1, '#e8b97d');
      px(ctx, 0, y + 3, 16, 1, '#a8743c');
    }
    px(ctx, 7, 0, 1, 4, '#a8743c');
    px(ctx, 13, 4, 1, 4, '#a8743c');
    px(ctx, 4, 8, 1, 4, '#a8743c');
    px(ctx, 10, 12, 1, 4, '#a8743c');
    bank.tiles.wood_floor = c;
  }
  // Barn/Coop warm dirt-straw floor
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#c79c63');
    [[2,3],[9,6],[5,12],[13,10],[12,2]].forEach(([x,y]) => {
      px(ctx, x, y, 3, 1, '#e8c96b');
      px(ctx, x + 1, y + 1, 1, 1, '#a37740');
    });
    bank.tiles.straw_floor = c;
  }
  // Indoor wall
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#f2dfb8');
    px(ctx, 0, 0, 16, 3, '#7a4726');
    px(ctx, 0, 11, 16, 5, '#b87d46');
    px(ctx, 0, 11, 16, 1, '#63381b');
    px(ctx, 0, 15, 16, 1, '#472611');
    px(ctx, 8, 3, 1, 8, '#e3cb9e');
    bank.tiles.wall = c;
  }
  // Rug
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#b83c3c');
    px(ctx, 1, 1, 14, 14, '#e0584c');
    px(ctx, 3, 3, 10, 10, '#f2c15a');
    px(ctx, 5, 5, 6, 6, '#e0584c');
    bank.tiles.rug = c;
  }
  // Door mat (exit indicator)
  {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.drawImage(bank.tiles.wood_floor, 0, 0);
    outlineRect(ctx, 1, 3, 14, 10, '#d99041', '#5c3314', '#f2b86b');
    px(ctx, 6, 6, 4, 2, '#fff0c2');
    px(ctx, 7, 8, 2, 2, '#fff0c2');
    bank.tiles.mat = c;
  }
  // Bridge
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#8f5629');
    for (let x = 0; x < 16; x += 4) {
      px(ctx, x, 1, 3, 14, '#c48345');
      px(ctx, x, 2, 1, 12, '#dea05f');
    }
    px(ctx, 0, 0, 16, 2, '#5c3415');
    px(ctx, 0, 14, 16, 2, '#5c3415');
    bank.tiles.bridge = c;
  }
  // Mine floor & wall & dug dirt
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#8c7258');
    [[2,3],[11,2],[5,10],[13,12],[8,6]].forEach(([x,y], i) => {
      px(ctx, x, y, 2, 1, i % 2 === 0 ? '#735c45' : '#a3886b');
    });
    bank.tiles.mine_floor = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#4f3f33');
    outlineRect(ctx, 0, 0, 16, 12, '#695546', '#2e241c', '#826b59');
    px(ctx, 4, 3, 5, 4, '#59483b');
    px(ctx, 11, 5, 3, 4, '#786252');
    bank.tiles.mine_wall = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.drawImage(bank.tiles.mine_floor, 0, 0);
    px(ctx, 2, 2, 12, 12, '#594533');
    px(ctx, 3, 3, 10, 10, '#6b533e');
    bank.tiles.mine_dug = c;
  }
  // Stairs down & up
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 1, 1, 14, 14, '#1f1812');
    for (let i = 0; i < 4; i++) {
      px(ctx, 2, 2 + i * 3, 12, 2, i % 2 === 0 ? '#b89f84' : '#8f775f');
    }
    bank.tiles.stairs_down = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.drawImage(bank.tiles.mine_floor, 0, 0);
    px(ctx, 3, 0, 2, 16, '#5c3414');
    px(ctx, 11, 0, 2, 16, '#5c3414');
    px(ctx, 3, 0, 1, 16, '#c28140');
    px(ctx, 11, 0, 1, 16, '#c28140');
    for (let y = 2; y < 15; y += 3) px(ctx, 4, y, 8, 2, '#d99a52');
    bank.tiles.stairs_up = c;
  }
  // Cliff / rock border
  {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, '#6e5c4b');
    px(ctx, 0, 0, 16, 4, '#599c38');
    px(ctx, 0, 4, 16, 2, '#3c6e24');
    px(ctx, 2, 7, 5, 7, '#87725e');
    px(ctx, 9, 8, 5, 6, '#5c4c3d');
    bank.tiles.cliff = c;
  }
  // Wooden fence
  {
    const { c, ctx } = makeCanvas(16, 16);
    outlineRect(ctx, 2, 3, 4, 12, '#c48345', '#472710', '#e3a664');
    outlineRect(ctx, 10, 3, 4, 12, '#c48345', '#472710', '#e3a664');
    outlineRect(ctx, 0, 6, 16, 3, '#b87639', '#472710', '#d99652');
    outlineRect(ctx, 0, 10, 16, 3, '#b87639', '#472710', '#d99652');
    bank.objects.fence = c;
  }
  // Hot spring rock rim
  {
    const { c, ctx } = makeCanvas(16, 16);
    circle(ctx, 8, 9, 7, '#45403b');
    circle(ctx, 8, 8, 6, '#8f887d');
    circle(ctx, 6, 6, 3, '#b8b0a4');
    bank.objects.rock_rim = c;
  }

  // ===== 2. DEBRIS & MINE ROCKS (16x16) =====
  {
    const { c, ctx } = makeCanvas(16, 16); // weed
    px(ctx, 7, 6, 2, 8, '#2b6e1e');
    px(ctx, 4, 8, 3, 5, '#46a332');
    px(ctx, 9, 7, 3, 6, '#46a332');
    px(ctx, 3, 10, 2, 3, '#68c94b');
    px(ctx, 11, 9, 2, 4, '#68c94b');
    px(ctx, 6, 5, 2, 2, '#68c94b');
    px(ctx, 5, 13, 6, 2, '#215216');
    bank.objects.weed = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16); // stone
    circle(ctx, 8, 10, 5, '#3b3c40');
    circle(ctx, 8, 9, 4, '#9298a1');
    circle(ctx, 7, 8, 2, '#c5ccd6');
    bank.objects.stone = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16); // boulder (needs hammer lv2+)
    circle(ctx, 8, 9, 7, '#2f3136');
    circle(ctx, 8, 8, 6, '#717882');
    circle(ctx, 6, 6, 3, '#a4acb8');
    px(ctx, 9, 9, 2, 1, '#3f444d');
    px(ctx, 10, 10, 2, 1, '#3f444d');
    bank.objects.boulder = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16); // branch
    px(ctx, 3, 11, 10, 3, '#3d220e');
    px(ctx, 4, 11, 8, 2, '#996030');
    px(ctx, 5, 10, 4, 1, '#bf7f47');
    px(ctx, 9, 8, 3, 3, '#3d220e');
    px(ctx, 10, 8, 2, 2, '#b0723b');
    bank.objects.branch = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16); // stump (needs axe lv1+)
    px(ctx, 2, 6, 12, 9, '#3b210e');
    px(ctx, 3, 8, 10, 6, '#7d4a23');
    px(ctx, 5, 9, 2, 4, '#9c6032');
    px(ctx, 3, 5, 10, 4, '#d9ab6e');
    px(ctx, 5, 6, 6, 2, '#b58447');
    px(ctx, 7, 6, 2, 1, '#855827');
    bank.objects.stump = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 16); // mine rock
    circle(ctx, 8, 9, 6, '#2b241e');
    circle(ctx, 8, 8, 5, '#7a6c5d');
    circle(ctx, 6, 6, 2, '#a89785');
    px(ctx, 10, 9, 2, 2, '#5c5044');
    bank.objects.mine_rock = c;
  }

  // ===== 3. CROPS (16x20, 4 stages + wilted) =====
  {
    const { c, ctx } = makeCanvas(16, 20);
    [[5,12],[10,11],[7,15],[11,15],[4,16]].forEach(([x,y]) => {
      px(ctx, x, y, 2, 1, '#f0d88b');
      px(ctx, x, y + 1, 1, 1, '#9c7830');
    });
    bank.crops.stage_0 = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 20);
    px(ctx, 7, 13, 2, 4, '#2f7a22');
    px(ctx, 4, 11, 3, 3, '#5ec73e');
    px(ctx, 9, 11, 3, 3, '#5ec73e');
    px(ctx, 5, 11, 1, 1, '#a2f279');
    px(ctx, 10, 11, 1, 1, '#a2f279');
    bank.crops.stage_1 = c;
  }
  {
    const { c, ctx } = makeCanvas(16, 20);
    px(ctx, 4, 10, 8, 7, '#634824');
    px(ctx, 6, 7, 4, 5, '#7d5c30');
    px(ctx, 3, 13, 3, 3, '#4a3519');
    px(ctx, 10, 12, 3, 3, '#4a3519');
    bank.crops.wilted = c;
  }
  for (const crop of Object.values(CROPS)) {
    // Stage 2 (growing)
    const s2 = makeCanvas(16, 20);
    if (crop.tall) {
      // Wooden trellis poles
      px(s2.ctx, 4, 4, 2, 14, '#7d4d23');
      px(s2.ctx, 10, 4, 2, 14, '#7d4d23');
      px(s2.ctx, 3, 7, 10, 1, '#a36834');
      px(s2.ctx, 3, 12, 10, 1, '#a36834');
      circle(s2.ctx, 8, 12, 4, crop.leaf);
      circle(s2.ctx, 6, 9, 3, '#59bf40');
    } else {
      circle(s2.ctx, 8, 13, 5, '#25611b');
      circle(s2.ctx, 8, 12, 4, crop.leaf);
      circle(s2.ctx, 6, 10, 2, '#73d950');
      circle(s2.ctx, 10, 11, 2, '#5ec73e');
    }
    bank.crops[`${crop.id}_2`] = s2.c;

    // Stage 3 (mature harvestable!)
    const s3 = makeCanvas(16, 20);
    if (crop.tall) {
      px(s3.ctx, 4, 2, 2, 16, '#6e421c');
      px(s3.ctx, 10, 2, 2, 16, '#6e421c');
      px(s3.ctx, 3, 5, 10, 1, '#9c6230');
      circle(s3.ctx, 8, 9, 6, '#1f5416');
      circle(s3.ctx, 8, 8, 5, crop.leaf);
      circle(s3.ctx, 6, 6, 3, '#67cf48');
      // Hanging ripe fruits
      [[5,10],[10,8],[8,13]].forEach(([x,y]) => {
        circle(s3.ctx, x, y, 2, '#3d1e0d');
        circle(s3.ctx, x, y, 1.5, crop.color);
        px(s3.ctx, x - 1, y - 1, 1, 1, '#ffffff');
      });
    } else {
      // Leaf crown + plump root/fruit peeking out
      circle(s3.ctx, 8, 14, 5, '#3b2010');
      circle(s3.ctx, 8, 13, 4, crop.color);
      px(s3.ctx, 6, 11, 2, 2, '#ffffff');
      circle(s3.ctx, 5, 9, 3, '#215918');
      circle(s3.ctx, 11, 9, 3, '#215918');
      circle(s3.ctx, 5, 8, 2.5, crop.leaf);
      circle(s3.ctx, 11, 8, 2.5, crop.leaf);
      circle(s3.ctx, 8, 7, 2.5, '#6cd44a');
      if (crop.id === 'strawberry') {
        circle(s3.ctx, 5, 14, 2, crop.color);
        circle(s3.ctx, 11, 13, 2, crop.color);
        circle(s3.ctx, 8, 15, 2, crop.color);
        px(s3.ctx, 5, 13, 1, 1, '#ffe066');
        px(s3.ctx, 11, 12, 1, 1, '#ffe066');
      }
    }
    bank.crops[`${crop.id}_3`] = s3.c;
  }

  // ===== 4. BUILDINGS & PROPS =====
  function makeBuilding(tw, th, opts) {
    const w = tw * 16;
    const h = th * 16;
    const { c, ctx } = makeCanvas(w, h);
    const roofH = Math.floor(h * 0.48);
    // Main wall body
    outlineRect(ctx, 3, roofH - 4, w - 6, h - roofH + 2, opts.wall, '#3b2110');
    // Subtle wall planks or shading
    px(ctx, 4, roofH - 3, w - 8, 3, opts.wallShadow || 'rgba(0,0,0,0.12)');
    if (opts.planks) {
      for (let y = roofH + 2; y < h - 4; y += 5) {
        px(ctx, 4, y, w - 8, 1, opts.plankColor || '#b5804a');
      }
    }
    // Corner wooden beams
    px(ctx, 3, roofH - 4, 4, h - roofH + 2, '#5c3416');
    px(ctx, w - 7, roofH - 4, 4, h - roofH + 2, '#5c3416');
    // Stone foundation
    outlineRect(ctx, 3, h - 6, w - 6, 5, '#8f887d', '#3b2110', '#b5ada0');

    // Roof (pitched trapezoid)
    for (let y = 0; y < roofH; y++) {
      const inset = Math.max(0, Math.floor((roofH - y) * 0.28));
      const rx = inset;
      const rw = w - inset * 2;
      px(ctx, rx, y, rw, 1, '#3b2110');
      if (y > 1 && y < roofH - 2) {
        const stripe = Math.floor(y / 4) % 2 === 0 ? opts.roof : opts.roof2;
        px(ctx, rx + 2, y, rw - 4, 1, stripe);
        if (y % 4 === 0) px(ctx, rx + 2, y, rw - 4, 1, opts.roofHi);
      }
    }
    // Roof ridge beam
    px(ctx, Math.floor(roofH * 0.28) + 1, 2, w - Math.floor(roofH * 0.28) * 2 - 2, 3, opts.roofHi);

    // Chimney
    if (opts.chimney) {
      const cx = w - 22;
      outlineRect(ctx, cx, 0, 10, 18, '#a85a42', '#3b2110', '#d17b5e');
      outlineRect(ctx, cx - 1, 0, 12, 4, '#6e3827', '#3b2110');
    }

    // Door (centered on doorTileX if provided)
    const dx = opts.doorX ?? Math.floor(w / 2 - 8);
    outlineRect(ctx, dx, h - 22, 16, 20, '#6e3f1d', '#2b1508', '#9c5f30');
    px(ctx, dx + 2, h - 20, 12, 16, '#874f25');
    px(ctx, dx + 11, h - 12, 2, 2, '#f5cc47'); // knob
    // Stone step
    outlineRect(ctx, dx - 2, h - 3, 20, 3, '#c7bfb2', '#3b2110');

    // Windows
    const wins = opts.windows || [];
    for (const wx of wins) {
      outlineRect(ctx, wx, roofH + 5, 14, 12, '#7ec8f2', '#3b2110', '#b8e6ff');
      px(ctx, wx + 6, roofH + 5, 2, 12, '#5c3416');
      px(ctx, wx, roofH + 10, 14, 2, '#5c3416');
      // Flower box under window
      outlineRect(ctx, wx - 1, roofH + 17, 16, 4, '#8c5327', '#3b2110');
      px(ctx, wx + 1, roofH + 15, 3, 2, '#ff6b8b');
      px(ctx, wx + 6, roofH + 15, 3, 2, '#ffe052');
      px(ctx, wx + 11, roofH + 15, 2, 2, '#ff6b8b');
    }

    // Awning for shops
    if (opts.awning) {
      for (let x = 8; x < w - 8; x += 6) {
        const col = Math.floor(x / 6) % 2 === 0 ? opts.awning : '#fffaf0';
        px(ctx, x, roofH - 3, 6, 6, col);
      }
      px(ctx, 7, roofH - 4, w - 14, 1, '#3b2110');
      px(ctx, 7, roofH + 3, w - 14, 1, '#3b2110');
    }

    // Roof plaque / emblem
    if (opts.emblem) {
      const ex = Math.floor(w / 2 - 7);
      const ey = Math.floor(roofH * 0.42);
      outlineRect(ctx, ex, ey, 14, 12, '#fff5d6', '#3b2110');
      opts.emblem(ctx, ex + 2, ey + 2);
    }

    // Silo on right of barn
    if (opts.silo) {
      const sx = w - 22;
      outlineRect(ctx, sx, 14, 20, h - 16, '#e8e0cf', '#3b2110', '#ffffff');
      for (let y = 24; y < h - 8; y += 8) px(ctx, sx + 1, y, 18, 2, '#b0a694');
      circle(ctx, sx + 10, 14, 10, '#3b2110');
      circle(ctx, sx + 10, 14, 9, '#c93e32');
      circle(ctx, sx + 7, 11, 4, '#eb6559');
    }
    return c;
  }

  bank.buildings.farmhouse = makeBuilding(6, 5, {
    roof: '#c94c32', roof2: '#b03c25', roofHi: '#e87458',
    wall: '#fae8c3', planks: true, plankColor: '#e6cf9e',
    chimney: true, doorX: 48, windows: [12, 68],
  });
  bank.buildings.coop = makeBuilding(4, 4, {
    roof: '#d49a35', roof2: '#bd8526', roofHi: '#f0bc54',
    wall: '#f2d9a2', planks: true, plankColor: '#d9bc7e',
    doorX: 32, windows: [8],
    emblem: (ctx, x, y) => {
      circle(ctx, x + 5, y + 4, 3, '#ffffff');
      px(ctx, x + 4, y + 1, 2, 1, '#e03c3c');
      px(ctx, x + 7, y + 3, 2, 1, '#f5a623');
    },
  });
  bank.buildings.barn = makeBuilding(6, 5, {
    roof: '#a82c24', roof2: '#8f221b', roofHi: '#cf483e',
    wall: '#d94538', planks: true, plankColor: '#b83227',
    doorX: 32, windows: [8, 52], silo: true,
    emblem: (ctx, x, y) => {
      px(ctx, x + 1, y + 1, 8, 6, '#ffffff');
      px(ctx, x + 2, y + 2, 2, 2, '#2b2b30');
      px(ctx, x + 6, y + 4, 2, 2, '#2b2b30');
    },
  });
  bank.buildings.shop_general = makeBuilding(5, 4, {
    roof: '#3b8c6e', roof2: '#2e7359', roofHi: '#5cb392',
    wall: '#fff0cc', awning: '#3ca374', doorX: 32, windows: [10, 56],
    emblem: (ctx, x, y) => {
      circle(ctx, x + 5, y + 5, 3, '#e83848');
      px(ctx, x + 4, y + 1, 3, 2, '#3ea832');
    },
  });
  bank.buildings.shop_smith = makeBuilding(5, 4, {
    roof: '#525b66', roof2: '#3f4752', roofHi: '#75808f',
    wall: '#d1b594', planks: true, plankColor: '#b39572', chimney: true,
    doorX: 32, windows: [10, 56],
    emblem: (ctx, x, y) => {
      px(ctx, x + 1, y + 2, 8, 3, '#4a525c');
      px(ctx, x + 3, y + 5, 4, 2, '#4a525c');
    },
  });
  bank.buildings.shop_ranch = makeBuilding(5, 4, {
    roof: '#b86832', roof2: '#9c5424', roofHi: '#d9894e',
    wall: '#f7e6c4', awning: '#d47c35', doorX: 32, windows: [10, 56],
    emblem: (ctx, x, y) => {
      circle(ctx, x + 5, y + 4, 3, '#f7f7f7');
      px(ctx, x + 3, y + 5, 4, 2, '#ffa8b8');
    },
  });
  bank.buildings.shop_clinic = makeBuilding(5, 4, {
    roof: '#3b82c4', roof2: '#2c69a3', roofHi: '#62a7e6',
    wall: '#f5f9fc', doorX: 32, windows: [10, 56],
    emblem: (ctx, x, y) => {
      px(ctx, x + 4, y + 1, 2, 6, '#e03c3c');
      px(ctx, x + 2, y + 3, 6, 2, '#e03c3c');
    },
  });
  bank.buildings.shop_inn = makeBuilding(5, 4, {
    roof: '#8f3448', roof2: '#752638', roofHi: '#b84f65',
    wall: '#f5dec0', awning: '#b83c4c', doorX: 32, windows: [10, 56],
    emblem: (ctx, x, y) => {
      px(ctx, x + 2, y + 2, 6, 5, '#f2b82e');
      px(ctx, x + 2, y + 1, 6, 2, '#ffffff');
    },
  });

  // Shipping Bin (32x22)
  {
    const { c, ctx } = makeCanvas(32, 22);
    outlineRect(ctx, 1, 5, 30, 16, '#a6652e', '#381e0b', '#d18c4b');
    for (let x = 7; x < 28; x += 6) px(ctx, x, 6, 1, 14, '#6e3f18');
    // Dark open top slot
    outlineRect(ctx, 4, 2, 24, 6, '#3d220d', '#241205');
    // Iron straps
    px(ctx, 2, 11, 28, 2, '#4a4e54');
    px(ctx, 2, 17, 28, 2, '#4a4e54');
    // Gold badge
    px(ctx, 13, 9, 6, 6, '#f5c23b');
    px(ctx, 14, 10, 4, 4, '#d98f16');
    bank.objects.shipping_bin = c;
  }
  // Mailbox (16x24)
  for (const hasMail of [false, true]) {
    const { c, ctx } = makeCanvas(16, 24);
    outlineRect(ctx, 6, 12, 4, 11, '#8c5327', '#381e0b');
    outlineRect(ctx, 2, 4, 12, 9, '#d9483b', '#381e0b', '#f2786d');
    px(ctx, 4, 7, 6, 2, '#3b1c18');
    if (hasMail) {
      px(ctx, 12, 0, 3, 6, '#ffe052');
      outlineRect(ctx, 3, 0, 9, 6, '#ffffff', '#381e0b');
      px(ctx, 5, 2, 5, 1, '#e04040');
    }
    bank.objects[hasMail ? 'mailbox_new' : 'mailbox'] = c;
  }
  // Doghouse (24x22)
  {
    const { c, ctx } = makeCanvas(24, 22);
    outlineRect(ctx, 2, 8, 20, 13, '#d99c57', '#3b2110');
    for (let y = 0; y < 10; y++) {
      const ins = Math.max(0, 9 - y);
      px(ctx, ins, y, 24 - ins * 2, 2, '#427ec4');
    }
    px(ctx, 0, 9, 24, 1, '#261408');
    outlineRect(ctx, 8, 13, 8, 8, '#2b160a', '#4a2810');
    bank.objects.doghouse = c;
  }
  // Signpost (16x20)
  {
    const { c, ctx } = makeCanvas(16, 20);
    outlineRect(ctx, 6, 11, 4, 8, '#7d4a22', '#381e0b');
    outlineRect(ctx, 1, 3, 14, 9, '#e0a963', '#381e0b', '#f5c989');
    px(ctx, 3, 6, 10, 1, '#6e401b');
    px(ctx, 4, 9, 8, 1, '#6e401b');
    bank.objects.sign = c;
  }
  // Lantern post (16x28)
  {
    const { c, ctx } = makeCanvas(16, 28);
    outlineRect(ctx, 6, 10, 4, 17, '#3f444d', '#1c1f24');
    outlineRect(ctx, 4, 3, 8, 8, '#ffe37a', '#1c1f24', '#fff9d1');
    px(ctx, 3, 2, 10, 2, '#2d3138');
    bank.objects.lantern = c;
  }
  // Mine entrance (48x40)
  {
    const { c, ctx } = makeCanvas(48, 40);
    circle(ctx, 24, 24, 20, '#362e27');
    circle(ctx, 24, 22, 18, '#6e5e4f');
    circle(ctx, 18, 15, 8, '#8a7765');
    // Dark cave opening
    circle(ctx, 24, 28, 10, '#14100d');
    px(ctx, 14, 26, 20, 14, '#14100d');
    // Timber support arch
    outlineRect(ctx, 11, 18, 4, 22, '#8c5327', '#2b1608');
    outlineRect(ctx, 33, 18, 4, 22, '#8c5327', '#2b1608');
    outlineRect(ctx, 9, 15, 30, 5, '#a66530', '#2b1608', '#cf894a');
    bank.objects.mine_entrance = c;
  }
  // Waterfall strip (32x48, 2 frames)
  for (let f = 0; f < 2; f++) {
    const { c, ctx } = makeCanvas(32, 48);
    px(ctx, 0, 0, 32, 48, '#54c2f0');
    px(ctx, 2, 0, 28, 48, '#7ad8ff');
    for (let y = 0; y < 48; y += 8) {
      const yy = (y + f * 4) % 48;
      px(ctx, 5, yy, 4, 5, '#d9f5ff');
      px(ctx, 15, (yy + 3) % 48, 5, 5, '#ffffff');
      px(ctx, 24, (yy + 1) % 48, 3, 5, '#d9f5ff');
    }
    // Foam at bottom
    circle(ctx, 8, 45, 4, '#ffffff');
    circle(ctx, 16, 46, 5, '#ffffff');
    circle(ctx, 24, 45, 4, '#ffffff');
    bank.objects[`waterfall_${f}`] = c;
  }

  // Indoor furniture
  { // Bed (20x30)
    const { c, ctx } = makeCanvas(20, 30);
    outlineRect(ctx, 1, 1, 18, 28, '#8c5327', '#381e0b');
    outlineRect(ctx, 3, 3, 14, 7, '#ffffff', '#b8b0a4'); // pillow
    outlineRect(ctx, 3, 10, 14, 16, '#d94c4c', '#7a1f1f', '#f07878'); // quilt
    px(ctx, 3, 10, 14, 4, '#fff2d1'); // folded sheet
    bank.objects.bed = c;
  }
  { // TV (18x20)
    const { c, ctx } = makeCanvas(18, 20);
    outlineRect(ctx, 1, 4, 16, 14, '#5c4b3c', '#261b12');
    outlineRect(ctx, 3, 6, 12, 9, '#5ec4e8', '#1a2b36', '#a8ebff');
    px(ctx, 6, 1, 1, 3, '#4a4e54');
    px(ctx, 11, 1, 1, 3, '#4a4e54');
    bank.objects.tv = c;
  }
  { // Diary desk (16x16)
    const { c, ctx } = makeCanvas(16, 16);
    outlineRect(ctx, 1, 3, 14, 12, '#b87639', '#381e0b', '#e0a05e');
    outlineRect(ctx, 4, 4, 8, 6, '#3b75b8', '#1a3554');
    px(ctx, 6, 6, 4, 2, '#ffe066');
    bank.objects.diary = c;
  }
  { // Calendar (16x16)
    const { c, ctx } = makeCanvas(16, 16);
    outlineRect(ctx, 2, 1, 12, 14, '#ffffff', '#381e0b');
    px(ctx, 3, 2, 10, 4, '#d94141');
    for (let y = 8; y <= 12; y += 2) {
      for (let x = 4; x <= 10; x += 2) px(ctx, x, y, 1, 1, '#555');
    }
    bank.objects.calendar = c;
  }
  { // Kitchen counter (32x20)
    const { c, ctx } = makeCanvas(32, 20);
    outlineRect(ctx, 1, 2, 30, 17, '#e8d8be', '#3b2110', '#ffffff');
    px(ctx, 2, 10, 28, 8, '#c78c50');
    circle(ctx, 9, 6, 3, '#333');
    circle(ctx, 21, 6, 3, '#333');
    circle(ctx, 9, 6, 1, '#ff6a33');
    bank.objects.kitchen = c;
  }
  { // Feed dispenser / box
    const { c, ctx } = makeCanvas(16, 18);
    outlineRect(ctx, 1, 2, 14, 15, '#c48345', '#3b2110', '#e3a664');
    outlineRect(ctx, 3, 4, 10, 6, '#f2cc52', '#7a5a14');
    bank.objects.dispenser = c;
  }
  { // Feed trough (empty / full)
    for (const full of [false, true]) {
      const { c, ctx } = makeCanvas(16, 14);
      outlineRect(ctx, 1, 3, 14, 10, '#8c5327', '#381e0b');
      px(ctx, 3, 5, 10, 6, full ? '#f2cc49' : '#4a2a12');
      if (full) {
        px(ctx, 4, 5, 8, 2, '#ffe885');
      }
      bank.objects[full ? 'trough_full' : 'trough_empty'] = c;
    }
  }
  { // Incubator (empty / egg)
    for (const hasEgg of [false, true]) {
      const { c, ctx } = makeCanvas(16, 18);
      outlineRect(ctx, 2, 4, 12, 13, '#d99c52', '#381e0b');
      circle(ctx, 8, 9, 4, '#f2d16b');
      if (hasEgg) {
        circle(ctx, 8, 8, 3, '#381e0b');
        circle(ctx, 8, 8, 2, '#ffffff');
        px(ctx, 7, 7, 1, 1, '#ffe699');
      }
      bank.objects[hasEgg ? 'incubator_egg' : 'incubator_empty'] = c;
    }
  }
  { // Shop counter tile (16x16)
    const { c, ctx } = makeCanvas(16, 16);
    outlineRect(ctx, 0, 2, 16, 14, '#c78544', '#381e0b', '#f2bd7e');
    px(ctx, 0, 7, 16, 2, '#7d4a1e');
    bank.objects.counter = c;
  }
  { // Festival soup pot (24x24)
    const { c, ctx } = makeCanvas(24, 24);
    circle(ctx, 12, 14, 9, '#222428');
    circle(ctx, 12, 12, 7, '#f59b2e');
    px(ctx, 9, 10, 3, 2, '#ffe27a');
    px(ctx, 14, 13, 2, 2, '#62c443');
    bank.objects.soup_pot = c;
  }
  { // Plaza fountain (32x32)
    const { c, ctx } = makeCanvas(32, 32);
    circle(ctx, 16, 17, 14, '#59554e');
    circle(ctx, 16, 16, 13, '#d9d2c5');
    circle(ctx, 16, 16, 10, '#4ab2f0');
    circle(ctx, 16, 16, 4, '#e6dfd3');
    px(ctx, 14, 6, 4, 10, '#cfc7b8');
    circle(ctx, 16, 6, 4, '#a8e6ff');
    bank.objects.fountain = c;
  }

  // ===== 5. HUMANOID SPRITES (16x24, 4 dirs x 3 frames) =====
  function makeHumanoid(pal, opts = {}) {
    const out = {};
    for (const dir of ['down', 'up', 'left', 'right']) {
      out[dir] = [];
      for (let f = 0; f < 3; f++) {
        const { c, ctx } = makeCanvas(16, 24);
        const bob = f === 1 ? -1 : f === 2 ? -1 : 0;
        const stepL = f === 1 ? -1 : f === 2 ? 1 : 0;
        const stepR = -stepL;
        const ol = '#381f10';

        // Legs / Boots
        px(ctx, 4, 19 + stepL, 3, 4, ol);
        px(ctx, 9, 19 + stepR, 3, 4, ol);
        px(ctx, 5, 19 + stepL, 1, 3, '#6e3f1d');
        px(ctx, 10, 19 + stepR, 1, 3, '#6e3f1d');

        // Torso / Outfit
        outlineRect(ctx, 3, 12 + bob, 10, 8, pal.outfit, ol);
        if (opts.farmer) {
          // Classic FoMT overalls + red bandana + white shirt!
          px(ctx, 4, 13 + bob, 8, 2, '#fff5d1'); // shirt
          px(ctx, 5, 12 + bob, 6, 2, '#e03c31'); // red bandana!
          px(ctx, 4, 15 + bob, 8, 4, '#2f6fc4'); // blue overalls
          px(ctx, 5, 14 + bob, 1, 2, '#2f6fc4');
          px(ctx, 10, 14 + bob, 1, 2, '#2f6fc4');
          px(ctx, 5, 15 + bob, 1, 1, '#ffd94a'); // buttons
          px(ctx, 10, 15 + bob, 1, 1, '#ffd94a');
        } else {
          px(ctx, 5, 13 + bob, 6, 2, pal.outfit2 || '#ffffff');
          if (opts.skirt) {
            px(ctx, 3, 17 + bob, 10, 3, pal.outfit);
            px(ctx, 4, 19 + bob, 8, 1, pal.outfit2 || '#fff');
          }
          if (opts.goddess) {
            px(ctx, 2, 14 + bob, 12, 8, '#d9fff0');
            px(ctx, 5, 14 + bob, 6, 8, '#ffffff');
          }
        }

        // Arms
        px(ctx, 2, 13 + bob + stepR, 2, 4, pal.skin);
        px(ctx, 12, 13 + bob + stepL, 2, 4, pal.skin);

        // Head
        outlineRect(ctx, 3, 3 + bob, 10, 10, pal.skin, ol);

        // Face features
        if (dir === 'down') {
          px(ctx, 5, 8 + bob, 2, 2, pal.eye || '#2b1b12');
          px(ctx, 9, 8 + bob, 2, 2, pal.eye || '#2b1b12');
          px(ctx, 5, 8 + bob, 1, 1, '#ffffff');
          px(ctx, 9, 8 + bob, 1, 1, '#ffffff');
          px(ctx, 4, 10 + bob, 1, 1, '#ff9e9e');
          px(ctx, 11, 10 + bob, 1, 1, '#ff9e9e');
          if (opts.mustache) px(ctx, 5, 11 + bob, 6, 1, pal.hair);
        } else if (dir === 'left') {
          px(ctx, 4, 8 + bob, 2, 2, pal.eye || '#2b1b12');
          px(ctx, 4, 8 + bob, 1, 1, '#ffffff');
        } else if (dir === 'right') {
          px(ctx, 10, 8 + bob, 2, 2, pal.eye || '#2b1b12');
          px(ctx, 11, 8 + bob, 1, 1, '#ffffff');
        }

        // Hair / Hat
        if (opts.farmer) {
          // Iconic blue backwards cap!
          outlineRect(ctx, 2, 1 + bob, 12, 6, '#2b6ec9', ol, '#5ca0f2');
          if (dir === 'down') {
            px(ctx, 5, 4 + bob, 6, 2, '#ffe052'); // front cap band
            px(ctx, 4, 6 + bob, 2, 2, '#7d4a22'); // hair peeking
            px(ctx, 10, 6 + bob, 2, 2, '#7d4a22');
          } else if (dir === 'up') {
            px(ctx, 4, 5 + bob, 8, 2, '#1c4d94'); // backwards brim
            px(ctx, 4, 7 + bob, 8, 4, '#7d4a22');
          } else if (dir === 'left') {
            px(ctx, 12, 4 + bob, 3, 2, '#1c4d94'); // brim pointing back!
          } else {
            px(ctx, 1, 4 + bob, 3, 2, '#1c4d94');
          }
        } else {
          // Hair cap
          outlineRect(ctx, 2, 2 + bob, 12, 5, pal.hair, ol, pal.hair);
          px(ctx, 3, 2 + bob, 10, 1, pal.hairD);
          if (dir === 'up') {
            px(ctx, 3, 4 + bob, 10, 9, pal.hair);
          } else if (dir === 'down') {
            px(ctx, 3, 5 + bob, 2, 3, pal.hair);
            px(ctx, 11, 5 + bob, 2, 3, pal.hair);
          }
          if (opts.longHair) {
            px(ctx, 2, 6 + bob, 2, 8, pal.hair);
            px(ctx, 12, 6 + bob, 2, 8, pal.hair);
          }
          if (opts.nurseCap) {
            outlineRect(ctx, 5, 0 + bob, 6, 3, '#ffffff', ol);
            px(ctx, 7, 1 + bob, 2, 1, '#75b8f0');
          }
          if (opts.topHat) {
            outlineRect(ctx, 4, 0 + bob, 8, 4, '#2c3547', ol);
            px(ctx, 2, 3 + bob, 12, 1, '#e8c44a');
          }
          if (opts.goddess) {
            px(ctx, 5, 1 + bob, 6, 2, '#ffd94a');
          }
        }
        out[dir].push(c);
      }
    }
    return out;
  }

  bank.player = makeHumanoid(
    { skin: '#ffe0c0', outfit: '#2f6fc4', eye: '#2b1b12' },
    { farmer: true }
  );

  for (const npc of Object.values(NPCS)) {
    bank.npcs[npc.id] = makeHumanoid(npc.palette, {
      skirt: npc.marriageable,
      longHair: npc.id === 'vivi' || npc.id === 'karena' || npc.id === 'anzu' || npc.id === 'goddess',
      nurseCap: npc.id === 'elise',
      topHat: npc.id === 'thomas',
      mustache: npc.id === 'thomas' || npc.id === 'barley' || npc.id === 'saiba' || npc.id === 'dudley',
      goddess: npc.id === 'goddess',
    });

    // 32x32 Expressive Pixel Portrait!
    const { c, ctx } = makeCanvas(32, 32);
    const p = npc.palette;
    const ol = '#381f10';
    // Soft background gradient
    px(ctx, 0, 0, 32, 16, npc.id === 'goddess' ? '#c2fff0' : '#d6ecff');
    px(ctx, 0, 16, 32, 16, npc.id === 'goddess' ? '#e8fff9' : '#f5e8c8');
    // Back hair for long-haired characters
    if (npc.marriageable || npc.id === 'goddess') {
      circle(ctx, 16, 17, 11, ol);
      circle(ctx, 16, 17, 10, p.hairD);
      px(ctx, 6, 16, 20, 16, p.hairD);
      px(ctx, 7, 16, 18, 16, p.hair);
    }
    // Shoulders & outfit
    outlineRect(ctx, 5, 23, 22, 10, p.outfit, ol);
    px(ctx, 11, 24, 10, 8, p.outfit2 || '#ffffff');
    // Neck
    px(ctx, 13, 21, 6, 4, p.skin);
    px(ctx, 13, 21, 6, 1, '#deb592');
    // Head
    circle(ctx, 16, 14, 9, ol);
    circle(ctx, 16, 14, 8, p.skin);
    // Cheeks
    px(ctx, 9, 17, 3, 2, '#ffaba8');
    px(ctx, 20, 17, 3, 2, '#ffaba8');
    // Expressive eyes with catchlights
    px(ctx, 11, 13, 3, 3, p.eye);
    px(ctx, 18, 13, 3, 3, p.eye);
    px(ctx, 11, 13, 1, 1, '#ffffff');
    px(ctx, 18, 13, 1, 1, '#ffffff');
    px(ctx, 10, 12, 4, 1, ol);
    px(ctx, 18, 12, 4, 1, ol);
    // Smile
    px(ctx, 14, 19, 4, 1, '#c46458');
    px(ctx, 13, 18, 1, 1, '#c46458');
    px(ctx, 18, 18, 1, 1, '#c46458');
    // Mustache / beard
    if (['thomas', 'barley', 'saiba', 'dudley'].includes(npc.id)) {
      px(ctx, 11, 18, 10, 2, p.hair);
      px(ctx, 12, 17, 8, 1, p.hair);
    }
    if (npc.id === 'leon') {
      // Glasses
      outlineRect(ctx, 9, 12, 6, 5, 'rgba(200,240,255,0.28)', '#2c3545');
      outlineRect(ctx, 17, 12, 6, 5, 'rgba(200,240,255,0.28)', '#2c3545');
      px(ctx, 15, 14, 2, 1, '#2c3545');
    }
    // Hair top & bangs
    circle(ctx, 16, 10, 9, p.hair);
    px(ctx, 7, 10, 18, 2, p.hair);
    px(ctx, 8, 11, 3, 3, p.hair);
    px(ctx, 14, 11, 4, 2, p.hair);
    px(ctx, 21, 11, 3, 3, p.hair);
    // Hair shine arc
    px(ctx, 11, 5, 10, 2, 'rgba(255,255,255,0.35)');
    // Unique accessories
    if (npc.id === 'elise') {
      outlineRect(ctx, 10, 1, 12, 5, '#ffffff', ol);
      px(ctx, 15, 2, 2, 3, '#75b8f0');
    } else if (npc.id === 'thomas') {
      outlineRect(ctx, 8, 0, 16, 7, '#2c3547', ol);
      px(ctx, 5, 6, 22, 2, '#2c3547');
      px(ctx, 8, 5, 16, 1, '#e8c44a');
    } else if (npc.id === 'vivi') {
      // Cute pink hair ribbon
      px(ctx, 10, 3, 4, 3, '#ff3b77');
      px(ctx, 18, 3, 4, 3, '#ff3b77');
      px(ctx, 14, 4, 4, 2, '#ffe066');
    } else if (npc.id === 'anzu') {
      px(ctx, 10, 4, 12, 2, '#ffe270'); // headband
    } else if (npc.id === 'goddess') {
      px(ctx, 10, 2, 12, 3, '#ffd94a');
      px(ctx, 15, 1, 2, 2, '#52ffe0');
    }
    bank.portraits[npc.id] = c;
  }

  // ===== 6. ANIMALS =====
  // Dog (16x16)
  {
    const { c, ctx } = makeCanvas(16, 16);
    circle(ctx, 8, 10, 5, '#3b2110');
    circle(ctx, 8, 10, 4, '#f0be75');
    circle(ctx, 8, 6, 4, '#3b2110');
    circle(ctx, 8, 6, 3.5, '#f5cc89');
    // Floppy brown ears
    px(ctx, 3, 5, 2, 5, '#8c5223');
    px(ctx, 11, 5, 2, 5, '#8c5223');
    // Eyes & nose
    px(ctx, 6, 6, 1, 1, '#1f1208');
    px(ctx, 9, 6, 1, 1, '#1f1208');
    px(ctx, 7, 7, 2, 1, '#3b2110');
    // Iconic red FoMT bandana!
    px(ctx, 5, 9, 6, 2, '#e03c31');
    // Paws
    px(ctx, 5, 13, 2, 2, '#fff0d1');
    px(ctx, 9, 13, 2, 2, '#fff0d1');
    bank.animals.dog = c;
  }
  // Chick (16x16)
  {
    const { c, ctx } = makeCanvas(16, 16);
    circle(ctx, 8, 10, 4, '#5c3c0e');
    circle(ctx, 8, 10, 3, '#ffe34d');
    px(ctx, 7, 9, 1, 1, '#261705');
    px(ctx, 10, 9, 1, 1, '#261705');
    px(ctx, 8, 10, 2, 1, '#f28722');
    px(ctx, 6, 13, 1, 2, '#d97214');
    px(ctx, 9, 13, 1, 2, '#d97214');
    bank.animals.chick = c;
  }
  // Chicken (16x16, normal & gold winner)
  for (const gold of [false, true]) {
    const { c, ctx } = makeCanvas(16, 16);
    circle(ctx, 8, 10, 6, '#3b2110');
    circle(ctx, 8, 10, 5, gold ? '#ffe066' : '#ffffff');
    circle(ctx, 7, 9, 3, gold ? '#fff4b3' : '#f0f0f5');
    // Red comb
    px(ctx, 6, 2, 2, 3, '#e0342b');
    px(ctx, 8, 3, 2, 2, '#e0342b');
    // Eyes & beak
    px(ctx, 6, 8, 1, 1, '#261705');
    px(ctx, 10, 8, 1, 1, '#261705');
    px(ctx, 8, 9, 2, 2, '#f59c1d');
    px(ctx, 6, 14, 1, 2, '#f59c1d');
    px(ctx, 9, 14, 1, 2, '#f59c1d');
    bank.animals[gold ? 'chicken_gold' : 'chicken'] = c;
  }
  // Iconic Chubby FoMT Bubble Cow (24x24)
  {
    const { c, ctx } = makeCanvas(24, 24);
    circle(ctx, 12, 14, 9, '#2b1b10');
    circle(ctx, 12, 14, 8, '#ffffff');
    // Spots
    circle(ctx, 7, 13, 3, '#2b2b30');
    circle(ctx, 17, 15, 2.5, '#2b2b30');
    // Head
    circle(ctx, 12, 9, 6, '#2b1b10');
    circle(ctx, 12, 9, 5, '#ffffff');
    // Horns & ears
    px(ctx, 6, 3, 2, 3, '#e8d49c');
    px(ctx, 16, 3, 2, 3, '#e8d49c');
    px(ctx, 4, 7, 3, 2, '#2b2b30');
    px(ctx, 17, 7, 3, 2, '#2b2b30');
    // Cute pink snout
    outlineRect(ctx, 7, 10, 10, 5, '#ffb5c5', '#8c4b59');
    px(ctx, 9, 12, 1, 1, '#733845');
    px(ctx, 14, 12, 1, 1, '#733845');
    // Eyes
    px(ctx, 9, 7, 2, 2, '#1f1208');
    px(ctx, 13, 7, 2, 2, '#1f1208');
    px(ctx, 9, 7, 1, 1, '#ffffff');
    px(ctx, 13, 7, 1, 1, '#ffffff');
    // Hooves
    px(ctx, 6, 20, 3, 3, '#2b2b30');
    px(ctx, 15, 20, 3, 3, '#2b2b30');
    bank.animals.cow = c;
  }
  // Fluffy Sheep (22x20)
  for (const wool of [true, false]) {
    const { c, ctx } = makeCanvas(22, 20);
    if (wool) {
      circle(ctx, 11, 11, 8, '#4a3d30');
      circle(ctx, 7, 10, 5, '#fff8e6');
      circle(ctx, 15, 10, 5, '#fff8e6');
      circle(ctx, 11, 7, 5, '#ffffff');
      circle(ctx, 11, 13, 5, '#f2e6cc');
    } else {
      circle(ctx, 11, 12, 6, '#5c4132');
      circle(ctx, 11, 12, 5, '#f2c4b3');
    }
    circle(ctx, 11, 11, 4, '#3b2416');
    circle(ctx, 11, 11, 3, '#ffe0c4');
    px(ctx, 6, 9, 2, 3, '#5c3c24');
    px(ctx, 14, 9, 2, 3, '#5c3c24');
    px(ctx, 9, 10, 1, 2, '#1f1208');
    px(ctx, 12, 10, 1, 2, '#1f1208');
    px(ctx, 7, 17, 2, 3, '#3b2416');
    px(ctx, 13, 17, 2, 3, '#3b2416');
    bank.animals[wool ? 'sheep' : 'sheep_sheared'] = c;
  }

  // ===== 7. ICONS (16x16) =====
  bank.getToolIcon = (toolId, level = 0) => {
    const key = `tool_${toolId}_${level}`;
    if (bank.icons[key]) return bank.icons[key];
    const { c, ctx } = makeCanvas(16, 16);
    const m = TOOL_TIER_COLORS[level] || TOOL_TIER_COLORS[0];
    const w = '#a86832';
    const ol = '#2b1608';
    const handle = () => {
      for (let i = 0; i < 10; i++) {
        px(ctx, 2 + i, 13 - i, 2, 2, ol);
        px(ctx, 2 + i, 13 - i, 1, 1, w);
      }
    };
    if (toolId === 'hoe') {
      handle();
      outlineRect(ctx, 7, 1, 7, 4, m, ol, '#ffffff');
      outlineRect(ctx, 11, 4, 4, 5, m, ol);
    } else if (toolId === 'watering_can') {
      outlineRect(ctx, 4, 6, 9, 7, m, ol, '#ffffff');
      px(ctx, 12, 7, 3, 2, m);
      px(ctx, 14, 5, 2, 2, '#6ed0ff');
      outlineRect(ctx, 2, 7, 3, 4, 'transparent', ol);
      px(ctx, 6, 4, 5, 2, ol);
    } else if (toolId === 'sickle') {
      handle();
      outlineRect(ctx, 6, 1, 7, 3, m, ol, '#ffffff');
      outlineRect(ctx, 5, 3, 3, 4, m, ol);
    } else if (toolId === 'axe') {
      handle();
      outlineRect(ctx, 8, 1, 6, 6, m, ol, '#ffffff');
      px(ctx, 13, 2, 2, 4, '#ffffff');
    } else if (toolId === 'hammer') {
      handle();
      outlineRect(ctx, 7, 1, 7, 6, m, ol, '#ffffff');
    } else if (toolId === 'fishing_rod') {
      for (let i = 0; i < 12; i++) px(ctx, 2 + i, 13 - i, 2, 1, '#9c6230');
      px(ctx, 13, 3, 1, 9, '#d9f2ff');
      px(ctx, 12, 11, 3, 2, '#e03c3c');
    } else if (toolId === 'bell') {
      circle(ctx, 8, 9, 5, ol);
      circle(ctx, 8, 9, 4, '#f5c842');
      px(ctx, 7, 3, 2, 2, '#a86832');
      px(ctx, 7, 12, 2, 2, '#d98f16');
    } else if (toolId === 'brush') {
      outlineRect(ctx, 2, 4, 12, 5, '#b87236', ol, '#e39e5c');
      for (let x = 3; x <= 11; x += 2) px(ctx, x, 9, 1, 4, '#f5e6c4');
    } else if (toolId === 'milker') {
      outlineRect(ctx, 4, 5, 8, 8, '#d9e3eb', ol, '#ffffff');
      px(ctx, 2, 7, 3, 2, '#4a4e54');
      px(ctx, 6, 3, 4, 2, '#7a8a99');
    } else if (toolId === 'shears') {
      px(ctx, 4, 3, 2, 9, '#cfdce6');
      px(ctx, 10, 3, 2, 9, '#cfdce6');
      px(ctx, 6, 9, 4, 3, '#d9483b');
    }
    bank.icons[key] = c;
    return c;
  };

  bank.getItemIcon = (itemId) => {
    if (!itemId) return null;
    if (bank.icons[itemId]) return bank.icons[itemId];
    const { c, ctx } = makeCanvas(16, 16);
    const ol = '#381f10';
    if (itemId.startsWith('seed_')) {
      const cid = itemId.slice(5);
      const crop = CROPS[cid];
      outlineRect(ctx, 2, 2, 12, 13, '#f2dfb3', ol, '#ffffff');
      px(ctx, 3, 3, 10, 2, '#d9a45b');
      circle(ctx, 8, 9, 3, crop ? crop.color : '#5cb844');
      px(ctx, 7, 6, 2, 2, '#3ea832');
    } else if (CROPS[itemId]) {
      const crop = CROPS[itemId];
      circle(ctx, 8, 10, 5, ol);
      circle(ctx, 8, 10, 4, crop.color);
      px(ctx, 6, 8, 2, 2, '#ffffff');
      px(ctx, 6, 3, 4, 4, crop.leaf);
    } else if (itemId.startsWith('egg_') || itemId === 'spa_egg') {
      const col = itemId === 'egg_g' ? '#ffd94a' : itemId === 'spa_egg' ? '#fff0cf' : '#ffffff';
      circle(ctx, 8, 9, 5, ol);
      circle(ctx, 8, 9, 4, col);
      px(ctx, 6, 7, 2, 2, '#ffffff');
      if (itemId === 'spa_egg') {
        px(ctx, 6, 2, 1, 2, '#9ee8ff');
        px(ctx, 9, 1, 1, 2, '#9ee8ff');
      }
    } else if (itemId.startsWith('milk_') || itemId === 'hot_milk' || itemId === 'strawberry_milk') {
      const col = itemId === 'strawberry_milk' ? '#ff9ec4' : '#ffffff';
      outlineRect(ctx, 5, 5, 6, 9, col, ol);
      outlineRect(ctx, 6, 2, 4, 3, '#e03c3c', ol);
      px(ctx, 6, 8, 4, 3, itemId === 'hot_milk' ? '#ffe070' : '#7ac2f5');
    } else if (itemId.startsWith('wool_')) {
      circle(ctx, 8, 9, 5, ol);
      circle(ctx, 6, 8, 3, '#fffdf5');
      circle(ctx, 10, 8, 3, '#fffdf5');
      circle(ctx, 8, 10, 3, '#f2e8cf');
    } else if (['junk_ore','copper','silver','gold_ore','mythril','orichalcum','pink_diamond'].includes(itemId)) {
      const cmap = { junk_ore: '#7a7a7a', copper: '#d97841', silver: '#cfdce6', gold_ore: '#f5c227', mythril: '#4ce0f5', orichalcum: '#f55b9b', pink_diamond: '#ff85d8' };
      circle(ctx, 8, 9, 5, ol);
      circle(ctx, 8, 9, 4, cmap[itemId]);
      px(ctx, 6, 7, 2, 2, '#ffffff');
    } else if (itemId.endsWith('_grass')) {
      const cmap = { blue_grass: '#3b8ef0', red_grass: '#e03c3c', black_grass: '#2d2d36', white_grass: '#f5fbff' };
      px(ctx, 7, 6, 2, 8, ol);
      circle(ctx, 5, 8, 3, cmap[itemId]);
      circle(ctx, 11, 8, 3, cmap[itemId]);
      circle(ctx, 8, 5, 3, cmap[itemId]);
    } else if (itemId === 'moondrop' || itemId === 'pink_cat') {
      const col = itemId === 'moondrop' ? '#ffe047' : '#ff85b3';
      px(ctx, 7, 8, 2, 6, '#3ea832');
      circle(ctx, 8, 6, 4, col);
      circle(ctx, 8, 6, 1.5, '#ffffff');
    } else if (itemId.startsWith('fish_')) {
      const col = itemId === 'fish_l' ? '#e85d38' : itemId === 'fish_m' ? '#3b82c4' : '#63b8e8';
      circle(ctx, 8, 8, 4, ol);
      circle(ctx, 8, 8, 3, col);
      px(ctx, 11, 6, 3, 4, col);
      px(ctx, 6, 7, 1, 1, '#ffffff');
    } else if (itemId === 'blue_feather') {
      for (let i = 0; i < 10; i++) {
        px(ctx, 3 + i, 12 - i, 4, 3, '#3b9eff');
        px(ctx, 4 + i, 11 - i, 2, 1, '#b8e8ff');
      }
    } else if (itemId === 'chicken_feed' || itemId === 'fodder') {
      outlineRect(ctx, 3, 3, 10, 11, itemId === 'chicken_feed' ? '#f2cc52' : '#7ac246', ol);
      px(ctx, 5, 6, 6, 2, '#fff8d6');
    } else if (itemId === 'honey') {
      outlineRect(ctx, 4, 5, 8, 9, '#f5b31d', ol, '#ffe37a');
      outlineRect(ctx, 5, 3, 6, 2, '#ffffff', ol);
    } else {
      // Cozy food / misc icon
      const cmap = {
        bamboo: '#b89448', wild_grape: '#7a3eb8', mushroom: '#c9884c', matsutake: '#8c5327',
        poison_mushroom: '#a832d9', chestnut: '#7d3a1d', boot: '#5c4636', pirate_treasure: '#f5c227',
        riceball: '#ffffff', bread: '#e0a052', chocolate: '#633519', grape_juice: '#8c2d9e',
        stew: '#e87a38', apple_pie: '#d99041', turnip_salad: '#72cf4e', fried_egg: '#ffffff',
        baked_yam: '#b8326a', veggie_soup: '#f08c2e', bodigizer: '#3bc46e', turbojolt: '#3b8ef0',
        animal_medicine: '#ff6e9c',
      };
      circle(ctx, 8, 9, 5, ol);
      circle(ctx, 8, 9, 4, cmap[itemId] || '#e0b060');
      if (itemId === 'riceball') px(ctx, 6, 11, 4, 2, '#222');
      if (itemId === 'fried_egg') circle(ctx, 8, 9, 2, '#f5c227');
      px(ctx, 6, 7, 1, 1, '#ffffff');
    }
    bank.icons[itemId] = c;
    return c;
  };

  // Weather icons (16x16)
  for (const w of ['sunny', 'rain', 'snow', 'storm']) {
    const { c, ctx } = makeCanvas(16, 16);
    if (w === 'sunny') {
      circle(ctx, 8, 8, 4, '#f5a623');
      circle(ctx, 8, 8, 3, '#ffe047');
      [[8,1],[8,13],[1,8],[13,8],[3,3],[11,3],[3,11],[11,11]].forEach(([x,y]) => px(ctx, x, y, 2, 2, '#f5a623'));
    } else if (w === 'rain') {
      circle(ctx, 6, 6, 3, '#8fa3b5'); circle(ctx, 10, 6, 3, '#8fa3b5'); circle(ctx, 8, 4, 3, '#b8c8d6');
      px(ctx, 4, 11, 1, 3, '#3b9eff'); px(ctx, 8, 12, 1, 3, '#3b9eff'); px(ctx, 12, 11, 1, 3, '#3b9eff');
    } else if (w === 'snow') {
      circle(ctx, 8, 8, 2, '#9cd8ff');
      [[8,2],[8,12],[2,8],[12,8],[4,4],[11,4],[4,11],[11,11]].forEach(([x,y]) => px(ctx, x, y, 2, 2, '#62b8f5'));
    } else {
      circle(ctx, 6, 5, 3, '#4f5963'); circle(ctx, 10, 5, 3, '#4f5963');
      px(ctx, 7, 8, 3, 2, '#ffe047'); px(ctx, 6, 10, 3, 2, '#ffe047'); px(ctx, 8, 12, 2, 3, '#f5a623');
    }
    bank.weather[w] = c;
  }

  return bank;
}

export function blitToCanvas(targetCanvas, srcCanvas) {
  const ctx = targetCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  if (srcCanvas) {
    ctx.drawImage(srcCanvas, 0, 0, targetCanvas.width, targetCanvas.height);
  }
}
