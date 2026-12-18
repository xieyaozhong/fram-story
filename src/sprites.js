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

function outlineRect(ctx, x, y, w, h, fill, border = '#3f2312', hi = null) {
  px(ctx, x, y, w, h, border);
  if (fill !== 'transparent') px(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  if (hi) px(ctx, x + 1, y + 1, w - 2, 1, hi);
}

function loadImg(src) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') { resolve(null); return; }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function slice32(sheet, col, row, tw = 1, th = 1) {
  const { c, ctx } = makeCanvas(tw * 32, th * 32);
  ctx.drawImage(sheet, col * 32, row * 32, tw * 32, th * 32, 0, 0, tw * 32, th * 32);
  return c;
}

// Tint non-green fruit pixels of a sliced LPC crop sprite while preserving lush green leaves!
function tintNonGreen(srcCanvas, hex) {
  const { c, ctx } = makeCanvas(srcCanvas.width, srcCanvas.height);
  ctx.drawImage(srcCanvas, 0, 0);
  try {
    const id = ctx.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    const tr = parseInt(hex.slice(1, 3), 16);
    const tg = parseInt(hex.slice(3, 5), 16);
    const tb = parseInt(hex.slice(5, 7), 16);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      if (lum < 0.16) continue; // keep crisp dark outlines
      // Keep leaves (green clearly dominates red & blue)
      if (g > r + 14 && g > b + 10) continue;
      // Keep wooden brown stems
      if (r > g && g > b && (r - b) < 70 && lum < 0.45) continue;
      const boost = 0.45 + lum * 0.85;
      d[i] = Math.min(255, Math.round(tr * boost));
      d[i + 1] = Math.min(255, Math.round(tg * boost));
      d[i + 2] = Math.min(255, Math.round(tb * boost));
    }
    ctx.putImageData(id, 0, 0);
  } catch {
    // Fallback if canvas is tainted or mocked
  }
  return c;
}

// Tint gray metal head of a tool icon for Copper/Silver/Gold/Mythril tiers
function tintMetal(srcCanvas, level) {
  if (level <= 0) return srcCanvas;
  const hex = TOOL_TIER_COLORS[level];
  const { c, ctx } = makeCanvas(srcCanvas.width, srcCanvas.height);
  ctx.drawImage(srcCanvas, 0, 0);
  try {
    const id = ctx.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    const tr = parseInt(hex.slice(1, 3), 16);
    const tg = parseInt(hex.slice(3, 5), 16);
    const tb = parseInt(hex.slice(5, 7), 16);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const lum = (r + g + b) / 765;
      if (lum < 0.2) continue;
      // Neutral/cool metal pixels (low saturation, not warm brown handle)
      if (max - min < 42 || b >= r) {
        const k = 0.55 + lum * 0.72;
        d[i] = Math.min(255, Math.round(tr * k));
        d[i + 1] = Math.min(255, Math.round(tg * k));
        d[i + 2] = Math.min(255, Math.round(tb * k));
      }
    }
    ctx.putImageData(id, 0, 0);
  } catch {}
  return c;
}

function buildProceduralProps() {
  const obj = {};
  // Doghouse (48x44 @ 32px scale)
  {
    const { c, ctx } = makeCanvas(48, 44);
    outlineRect(ctx, 4, 16, 40, 26, '#d99a54', '#3b2110');
    for (let y = 20; y < 40; y += 6) px(ctx, 6, y, 36, 1, '#b07436');
    for (let y = 0; y < 20; y++) {
      const ins = Math.max(0, 18 - y);
      px(ctx, ins, y, 48 - ins * 2, 2, y < 2 ? '#261408' : (Math.floor(y / 5) % 2 === 0 ? '#3b78bf' : '#3165a3'));
    }
    px(ctx, 0, 18, 48, 2, '#261408');
    outlineRect(ctx, 16, 26, 16, 16, '#291509', '#4a2810');
    obj.doghouse = c;
  }
  // Mailbox (32x48)
  for (const hasMail of [false, true]) {
    const { c, ctx } = makeCanvas(32, 48);
    outlineRect(ctx, 12, 24, 8, 22, '#8c5327', '#381e0b');
    outlineRect(ctx, 4, 8, 24, 18, '#d44438', '#381e0b', '#f2786d');
    px(ctx, 8, 14, 12, 4, '#3b1c18');
    if (hasMail) {
      px(ctx, 25, 2, 5, 11, '#ffe052');
      outlineRect(ctx, 6, 1, 18, 12, '#ffffff', '#381e0b');
      px(ctx, 10, 5, 10, 2, '#e04040');
    }
    obj[hasMail ? 'mailbox_new' : 'mailbox'] = c;
  }
  // Lantern post (32x56)
  {
    const { c, ctx } = makeCanvas(32, 56);
    outlineRect(ctx, 13, 20, 6, 34, '#3f444d', '#1c1f24');
    outlineRect(ctx, 9, 50, 14, 4, '#2d3138', '#14161a');
    outlineRect(ctx, 8, 6, 16, 16, '#ffe37a', '#1c1f24', '#fff9d1');
    px(ctx, 6, 4, 20, 4, '#2d3138');
    px(ctx, 12, 10, 8, 8, '#fffbe0');
    obj.lantern = c;
  }
  // TV (36x40)
  {
    const { c, ctx } = makeCanvas(36, 40);
    outlineRect(ctx, 2, 8, 32, 28, '#5c4b3c', '#261b12');
    outlineRect(ctx, 6, 12, 20, 18, '#5ec4e8', '#1a2b36', '#a8ebff');
    px(ctx, 28, 14, 4, 4, '#d9c49e');
    px(ctx, 28, 22, 4, 4, '#d9c49e');
    px(ctx, 12, 2, 2, 6, '#4a4e54');
    px(ctx, 22, 2, 2, 6, '#4a4e54');
    obj.tv = c;
  }
  // Diary desk (32x32)
  {
    const { c, ctx } = makeCanvas(32, 32);
    outlineRect(ctx, 2, 6, 28, 24, '#b87639', '#381e0b', '#e0a05e');
    outlineRect(ctx, 8, 8, 16, 12, '#3b75b8', '#1a3554');
    px(ctx, 12, 12, 8, 4, '#ffe066');
    obj.diary = c;
  }
  // Calendar (32x32)
  {
    const { c, ctx } = makeCanvas(32, 32);
    outlineRect(ctx, 4, 2, 24, 28, '#ffffff', '#381e0b');
    px(ctx, 6, 4, 20, 8, '#d94141');
    for (let y = 16; y <= 24; y += 4) for (let x = 8; x <= 20; x += 4) px(ctx, x, y, 2, 2, '#555');
    obj.calendar = c;
  }
  // Trough (32x28)
  for (const full of [false, true]) {
    const { c, ctx } = makeCanvas(32, 28);
    outlineRect(ctx, 2, 6, 28, 20, '#8c5327', '#381e0b');
    px(ctx, 6, 10, 20, 12, full ? '#f2cc49' : '#4a2a12');
    if (full) px(ctx, 8, 10, 16, 4, '#ffe885');
    obj[full ? 'trough_full' : 'trough_empty'] = c;
  }
  // Incubator (32x36)
  for (const hasEgg of [false, true]) {
    const { c, ctx } = makeCanvas(32, 36);
    outlineRect(ctx, 4, 8, 24, 26, '#d99c52', '#381e0b');
    circle(ctx, 16, 18, 8, '#f2d16b');
    if (hasEgg) {
      circle(ctx, 16, 16, 6, '#381e0b');
      circle(ctx, 16, 16, 4.5, '#ffffff');
      px(ctx, 14, 14, 2, 2, '#ffe699');
    }
    obj[hasEgg ? 'incubator_egg' : 'incubator_empty'] = c;
  }
  // Plaza fountain (64x64)
  {
    const { c, ctx } = makeCanvas(64, 64);
    circle(ctx, 32, 35, 27, '#59554e');
    circle(ctx, 32, 33, 25, '#dcd5c8');
    circle(ctx, 32, 33, 19, '#3fa8e8');
    circle(ctx, 32, 33, 15, '#5cc0f7');
    circle(ctx, 32, 33, 8, '#ebe5d9');
    px(ctx, 28, 12, 8, 20, '#cfc7b8');
    circle(ctx, 32, 12, 7, '#a8e6ff');
    circle(ctx, 32, 10, 4, '#e6f9ff');
    obj.fountain = c;
  }
  // Soup pot (48x48)
  {
    const { c, ctx } = makeCanvas(48, 48);
    circle(ctx, 24, 28, 18, '#222428');
    circle(ctx, 24, 24, 14, '#f59b2e');
    circle(ctx, 20, 20, 4, '#ffe27a');
    circle(ctx, 29, 25, 3, '#62c443');
    obj.soup_pot = c;
  }
  // Fallback placeholders (for headless verification if images unavailable)
  for (const k of ['weed','stone','boulder','branch','stump','mine_rock','rock_rim','sign','shipping_bin','counter','dispenser','bed','kitchen','mine_entrance','scarecrow','boat','palm_tree','palm_tree_winter','umbrella_red','umbrella_blue','beach_blanket','bench']) {
    const { c, ctx } = makeCanvas(32, 32);
    outlineRect(ctx, 4, 4, 24, 24, '#888', '#333');
    obj[k] = c;
  }
  return obj;
}

export function createSpriteBank() {
  const { c: blank32 } = makeCanvas(32, 32);
  const bank = {
    world: {},
    trees: {},
    buildings: {},
    objects: buildProceduralProps(),
    chars: {},
    portraits: {},
    animals: {},
    crops: {},
    sheets: {},
    icons: {},
    weather: {},
    blank32,
  };

  // Fallback placeholders for headless Node verification
  for (const id of ['player', ...Object.keys(NPCS)]) {
    const { c } = makeCanvas(512, 256);
    bank.chars[id] = c;
    const { c: pc } = makeCanvas(128, 128);
    bank.portraits[id] = pc;
  }
  bank.chars.player_swing = makeCanvas(384, 256).c;
  for (const a of ['chicken', 'chicken_gold', 'chick', 'cow', 'sheep', 'sheep_sheared', 'dog']) {
    const { c } = makeCanvas(128, 128);
    bank.animals[a] = c;
  }
  for (const b of ['farmhouse','coop','barn','shop_general','shop_smith','shop_ranch','shop_clinic','shop_inn','beach_shack']) {
    const { c } = makeCanvas(160, 128);
    bank.buildings[b] = c;
  }

  // Fallback seed/sprout/wilted crops (32x64)
  {
    const { c, ctx } = makeCanvas(32, 64);
    [[10,48],[20,46],[14,54],[22,53],[8,55],[17,49]].forEach(([x,y]) => {
      px(ctx, x, y, 4, 2, '#f5de90');
      px(ctx, x, y + 2, 3, 2, '#9c7830');
    });
    bank.crops.stage_0 = c;
  }
  {
    const { c, ctx } = makeCanvas(32, 64);
    px(ctx, 14, 48, 4, 8, '#2f7a22');
    circle(ctx, 11, 46, 4, '#5ec73e');
    circle(ctx, 21, 46, 4, '#5ec73e');
    bank.crops.stage_1 = c;
  }
  {
    const { c, ctx } = makeCanvas(32, 64);
    circle(ctx, 16, 48, 9, '#634824');
    circle(ctx, 14, 44, 6, '#7d5c30');
    bank.crops.wilted = c;
  }
  for (const crop of Object.values(CROPS)) {
    const { c: c2 } = makeCanvas(32, 64);
    const { c: c3 } = makeCanvas(32, 64);
    bank.crops[`${crop.id}_2`] = c2;
    bank.crops[`${crop.id}_3`] = c3;
  }

  // Weather icons (24x24)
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

  bank.getToolIcon = (toolId, level = 0) => {
    const key = `tool_${toolId}_${level}`;
    if (bank.icons[key]) return bank.icons[key];
    const items1 = bank.sheets.items1;
    let out = null;
    if (items1) {
      if (toolId === 'hoe') out = tintMetal(slice32(items1, 4, 8), level);
      else if (toolId === 'sickle') out = tintMetal(slice32(items1, 3, 9), level);
      else if (toolId === 'axe') out = tintMetal(slice32(items1, 1, 2), level);
      else if (toolId === 'hammer') out = tintMetal(slice32(items1, 11, 2), level);
      else if (toolId === 'fishing_rod') out = slice32(items1, 12, 7);
    }
    if (!out) {
      const { c, ctx } = makeCanvas(16, 16);
      const m = TOOL_TIER_COLORS[level] || TOOL_TIER_COLORS[0];
      const ol = '#2b1608';
      if (toolId === 'watering_can') {
        outlineRect(ctx, 4, 6, 9, 7, m, ol, '#ffffff');
        px(ctx, 12, 7, 3, 2, m);
        px(ctx, 14, 5, 2, 2, '#6ed0ff');
        outlineRect(ctx, 2, 7, 3, 4, 'transparent', ol);
        px(ctx, 6, 4, 5, 2, ol);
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
      } else {
        outlineRect(ctx, 5, 5, 6, 6, m, ol);
      }
      out = c;
    }
    bank.icons[key] = out;
    return out;
  };

  bank.getItemIcon = (itemId) => {
    if (!itemId) return null;
    if (bank.icons[itemId]) return bank.icons[itemId];
    const items1 = bank.sheets.items1;
    const plants = bank.sheets.plants;
    const ff = bank.sheets.ff;
    let out = null;

    if (plants) {
      if (itemId === 'tomato') out = slice32(plants, 0, 11);
      else if (itemId === 'potato') out = slice32(plants, 1, 11);
      else if (itemId === 'carrot') out = slice32(plants, 2, 11);
      else if (itemId === 'cucumber') out = slice32(plants, 5, 11);
      else if (itemId === 'corn') out = slice32(plants, 6, 11);
      else if (itemId === 'green_pepper') out = tintNonGreen(slice32(plants, 4, 11), '#3ec44e');
      else if (itemId === 'eggplant') out = tintNonGreen(slice32(plants, 5, 11), '#7e32c4');
      else if (itemId === 'sweet_potato') out = tintNonGreen(slice32(plants, 1, 11), '#bf3672');
      else if (itemId === 'onion') out = tintNonGreen(slice32(plants, 2, 11), '#e8b954');
      else if (itemId === 'turnip') out = tintNonGreen(slice32(plants, 3, 11), '#f7f7f7');
    }
    if (!out && items1) {
      if (itemId === 'bread') out = slice32(items1, 7, 6);
      else if (itemId === 'fried_egg') out = slice32(items1, 8, 6);
      else if (itemId === 'turnip_salad') out = slice32(items1, 5, 6);
      else if (itemId === 'boot') out = slice32(items1, 13, 3);
      else if (itemId === 'pirate_treasure') out = slice32(items1, 14, 1);
      else if (itemId === 'bodigizer') out = slice32(items1, 5, 5);
      else if (itemId === 'turbojolt') out = slice32(items1, 4, 5);
      else if (itemId === 'animal_medicine') out = slice32(items1, 3, 5);
      else if (itemId === 'pink_diamond') out = tintNonGreen(slice32(items1, 15, 1), '#ff80d5');
      else if (itemId === 'mythril') out = slice32(items1, 15, 1);
      else if (itemId === 'orichalcum') out = tintNonGreen(slice32(items1, 12, 3), '#ff4f9a');
      else if (itemId === 'gold_ore') out = tintNonGreen(slice32(items1, 12, 3), '#f5c227');
      else if (itemId === 'silver') out = tintNonGreen(slice32(items1, 12, 3), '#cfdce6');
      else if (itemId === 'copper') out = tintNonGreen(slice32(items1, 12, 3), '#d97841');
      else if (itemId === 'junk_ore') out = tintNonGreen(slice32(items1, 12, 3), '#75757a');
      else if (itemId === 'chicken_feed') out = slice32(items1, 4, 2);
      else if (itemId === 'fodder') out = tintNonGreen(slice32(items1, 4, 2), '#6ebd42');
      else if (itemId === 'stew') out = slice32(items1, 2, 9);
    }
    if (!out && ff) {
      if (itemId === 'fish_s') out = slice32(ff, 18, 1);
      else if (itemId === 'fish_m') out = slice32(ff, 18, 3);
      else if (itemId === 'fish_l') out = slice32(ff, 18, 5);
      else if (itemId === 'sea_bream') out = tintNonGreen(slice32(ff, 18, 1), '#ff7896');
      else if (itemId === 'tuna') out = tintNonGreen(slice32(ff, 18, 5), '#3b6fc4');
      else if (itemId === 'squid') out = tintNonGreen(slice32(ff, 18, 3), '#fff0dc');
      else if (itemId === 'fish_fossil') out = tintNonGreen(slice32(ff, 18, 3), '#c9b38c');
    }
    if (!out) {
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
        if (itemId === 'spa_egg') { px(ctx, 6, 2, 1, 2, '#9ee8ff'); px(ctx, 9, 1, 1, 2, '#9ee8ff'); }
      } else if (itemId.startsWith('milk_') || itemId === 'hot_milk' || itemId === 'strawberry_milk') {
        const col = itemId === 'strawberry_milk' ? '#ff9ec4' : '#ffffff';
        outlineRect(ctx, 5, 5, 6, 9, col, ol);
        outlineRect(ctx, 6, 2, 4, 3, '#e03c3c', ol);
        px(ctx, 6, 8, 4, 3, itemId === 'hot_milk' ? '#ffe070' : '#7ac2f5');
      } else if (itemId.startsWith('wool_')) {
        circle(ctx, 8, 9, 5, ol);
        circle(ctx, 6, 8, 3, '#fffdf5'); circle(ctx, 10, 8, 3, '#fffdf5'); circle(ctx, 8, 10, 3, '#f2e8cf');
      } else if (itemId.endsWith('_grass')) {
        const cmap = { blue_grass: '#3b8ef0', red_grass: '#e03c3c', black_grass: '#2d2d36', white_grass: '#f5fbff' };
        px(ctx, 7, 6, 2, 8, ol);
        circle(ctx, 5, 8, 3, cmap[itemId]); circle(ctx, 11, 8, 3, cmap[itemId]); circle(ctx, 8, 5, 3, cmap[itemId]);
      } else if (itemId === 'moondrop' || itemId === 'pink_cat') {
        const col = itemId === 'moondrop' ? '#ffe047' : '#ff85b3';
        px(ctx, 7, 8, 2, 6, '#3ea832');
        circle(ctx, 8, 6, 4, col); circle(ctx, 8, 6, 1.5, '#ffffff');
      } else if (itemId === 'preserved_flower') {
        outlineRect(ctx, 5, 9, 6, 6, '#fff0c9', ol);
        px(ctx, 6, 11, 4, 2, '#e84878');
        circle(ctx, 5, 6, 3, '#ff6b9d');
        circle(ctx, 11, 6, 3, '#ff9ec4');
        circle(ctx, 8, 4, 3, '#ff3b77');
        circle(ctx, 8, 5, 1, '#fff6a6');
      } else if (itemId === 'love_bento') {
        outlineRect(ctx, 2, 4, 12, 10, '#ff8fab', ol, '#ffc2d1');
        px(ctx, 7, 4, 2, 10, '#ffe066');
        px(ctx, 2, 8, 12, 2, '#ffe066');
        px(ctx, 7, 7, 2, 2, '#e0245e');
      } else if (itemId === 'shell_pink' || itemId === 'shell_blue') {
        const col = itemId === 'shell_pink' ? '#ff9ec4' : '#63c5f2';
        circle(ctx, 8, 9, 5, ol);
        circle(ctx, 8, 8, 4, col);
        px(ctx, 6, 6, 1, 5, '#ffffff');
        px(ctx, 9, 6, 1, 5, '#ffffff');
        px(ctx, 7, 12, 2, 2, '#fff0d1');
      } else if (itemId === 'starfish') {
        px(ctx, 7, 2, 2, 12, '#ffcf86');
        px(ctx, 2, 7, 12, 2, '#ffcf86');
        px(ctx, 4, 4, 8, 8, '#ffe6b8');
        px(ctx, 7, 7, 2, 2, '#ff8fa3');
      } else if (itemId === 'seaweed') {
        // Wavy green coastal kelp ribbon
        px(ctx, 3, 10, 10, 3, '#1a4d2b');
        px(ctx, 4, 10, 8, 2, '#349c54');
        px(ctx, 5, 7, 7, 3, '#1a4d2b');
        px(ctx, 6, 7, 5, 2, '#4bc46d');
        px(ctx, 7, 4, 5, 3, '#349c54');
        px(ctx, 8, 5, 2, 1, '#8ef0a4');
      } else if (itemId === 'shaved_ice') {
        outlineRect(ctx, 4, 9, 8, 5, '#ffffff', '#3b75b8');
        circle(ctx, 8, 7, 4, '#70e0ff');
        px(ctx, 5, 4, 6, 2, '#ff6b9d');
        px(ctx, 6, 6, 4, 1, '#ffe066');
      } else if (itemId === 'pineapple_juice') {
        outlineRect(ctx, 5, 5, 6, 9, '#ffd23f', ol, '#fff3b0');
        px(ctx, 10, 2, 1, 5, '#ff4d6d');
      } else if (itemId === 'blue_feather') {
        for (let i = 0; i < 10; i++) {
          px(ctx, 3 + i, 12 - i, 4, 3, '#3b9eff');
          px(ctx, 4 + i, 11 - i, 2, 1, '#b8e8ff');
        }
      } else if (itemId === 'honey') {
        outlineRect(ctx, 4, 5, 8, 9, '#f5b31d', ol, '#ffe37a');
        outlineRect(ctx, 5, 3, 6, 2, '#ffffff', ol);
      } else {
        const cmap = {
          bamboo: '#b89448', wild_grape: '#7a3eb8', mushroom: '#c9884c', matsutake: '#8c5327',
          poison_mushroom: '#a832d9', chestnut: '#7d3a1d', riceball: '#ffffff',
          chocolate: '#633519', grape_juice: '#8c2d9e', apple_pie: '#d99041',
          baked_yam: '#b8326a', veggie_soup: '#f08c2e', seaweed: '#2f8a4c',
          grilled_corn: '#f5b822', yakisoba: '#b86228',
        };
        circle(ctx, 8, 9, 5, ol);
        circle(ctx, 8, 9, 4, cmap[itemId] || '#e0b060');
        if (itemId === 'riceball') px(ctx, 6, 11, 4, 2, '#222');
        px(ctx, 6, 7, 1, 1, '#ffffff');
      }
      out = c;
    }
    bank.icons[itemId] = out;
    return out;
  };

  return bank;
}

export async function loadSpriteBank() {
  const bank = createSpriteBank();
  const base = './assets/';
  const jobs = [];
  const queue = (target, key, rel) => {
    jobs.push(loadImg(base + rel).then((img) => { if (img) target[key] = img; }));
  };

  // World tiles & autotiles
  for (let s = 0; s < 4; s++) {
    queue(bank.world, `grass_${s}`, `world/grass_${s}.png`);
    queue(bank.world, `watergrass_${s}`, `world/watergrass_${s}.png`);
    queue(bank.trees, `tree_${s}`, `trees/tree_${s}.png`);
    queue(bank.trees, `honey_tree_${s}`, `trees/honey_tree_${s}.png`);
  }
  for (const k of ['dirt','sand','sandwater','ocean','pier','fence','waterfall','hotspring','goddess_water','plowed_dry','plowed_wet','cobble','plaza','bridge','mine_floor','mine_wall','mine_dug','stairs_up','stairs_down','cliff','wood_floor','straw_floor','wall','rug','mat']) {
    queue(bank.world, k, `world/${k}.png`);
  }
  for (const b of ['farmhouse','coop','barn','shop_general','shop_smith','shop_ranch','shop_clinic','shop_inn','beach_shack']) {
    queue(bank.buildings, b, `buildings/${b}.png`);
  }
  for (const p of ['shipping_bin','sign','scarecrow','stone','boulder','mine_rock','rock_rim','weed','branch','stump','mine_entrance','bed','kitchen','counter','dispenser','boat','palm_tree','palm_tree_winter','umbrella_red','umbrella_blue','beach_blanket','bench']) {
    queue(bank.objects, p, `props/${p}.png`);
  }
  for (const a of ['chicken','chicken_gold','chick','cow','sheep','sheep_sheared','dog']) {
    queue(bank.animals, a, `animals/${a}.png`);
  }
  for (const id of ['player', ...Object.keys(NPCS)]) {
    queue(bank.chars, id, `chars/${id}.png`);
    queue(bank.portraits, id, `portraits/${id}.png`);
  }
  queue(bank.chars, 'player_swing', 'chars/player_swing.png');
  queue(bank.sheets, 'plants', 'sheets/plants.png');
  queue(bank.sheets, 'ff', 'sheets/farming_fishing.png');
  queue(bank.sheets, 'items1', 'sheets/items1.png');

  await Promise.all(jobs);

  // Build crisp 32x64 crop growth stages from Daniel Eddeland's plants.png!
  const pl = bank.sheets.plants;
  if (pl) {
    bank.crops.stage_1 = slice32(pl, 3, 0, 1, 2);
    const cropMap = {
      tomato:       { col: 0, tint: null },
      potato:       { col: 1, tint: null },
      carrot:       { col: 2, tint: null },
      turnip:       { col: 3, tint: '#f7f7f7' },
      cucumber:     { col: 5, tint: null },
      corn:         { col: 6, tint: null },
      strawberry:   { col: 4, tint: '#ff3b5c' },
      onion:        { col: 2, tint: '#f0c45a' },
      pineapple:    { col: 3, tint: '#f2a81d' },
      eggplant:     { col: 4, tint: '#8b36d4' },
      sweet_potato: { col: 1, tint: '#c43678' },
      green_pepper: { col: 4, tint: '#3ec44e' },
    };
    for (const [id, info] of Object.entries(cropMap)) {
      bank.crops[`${id}_2`] = slice32(pl, info.col, 4, 1, 2);
      const ripe = slice32(pl, info.col, 6, 1, 2);
      bank.crops[`${id}_3`] = info.tint ? tintNonGreen(ripe, info.tint) : ripe;
    }
    bank.crops.wilted = tintNonGreen(slice32(pl, 1, 2, 1, 2), '#6e4e26');
  }

  return bank;
}

export function blitToCanvas(targetCanvas, srcCanvas, smooth = false) {
  const ctx = targetCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = smooth;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  if (srcCanvas) {
    ctx.drawImage(srcCanvas, 0, 0, targetCanvas.width, targetCanvas.height);
  }
}

export function blitFrame(targetCanvas, sheet, sx, sy, sw, sh) {
  const ctx = targetCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  if (sheet) {
    ctx.drawImage(sheet, sx, sy, sw, sh, 0, 0, targetCanvas.width, targetCanvas.height);
  }
}
