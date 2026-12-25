import { HANDS, RARITY_INFO } from './data.js';
import { paintWhenReady, preloadImages } from './illustrations.js';

// 240 px tiles in row order, keyed by permanent IDs so changing the shop
// order cannot change a card's artwork. The title only needs the small table sheet.
const sheets = {
  "table": "joker stone back",
  "jokers-1": "greedy lusty wrathful gluttonous jolly zany mad crazy droll sly crafty half banner mystic even_steven odd_todd scholar smiley chad photograph",
  "jokers-2": "ice_cream popcorn gros_michel cavendish golden green supernova constellation steel_joker four_fingers baron duo tribe blueprint abstract scary_face walkie juggler drunkard blue_joker",
  "jokers-3": "raised_fist egg runner fibonacci hiker bull burglar hack sock dusk acrobat card_sharp ramen midas matador luchador trio family order obelisk",
  "jokers-4": "brainstorm tamer fortune_teller cartomancer stone_joker marble castle trading hit_road shoot_moon mime blackboard bootstraps to_moon rocket erosion glass_joker hologram dna flower_pot",
  "jokers-5": "ancient seeing_double campfire swashbuckler gift_card stencil baseball riffraff dice lucky_cat bloodstone ride_bus wee throwback stuntman business reserved court eight_ball satellite",
  "jokers-6": "vagabond hallucination loyalty selzer trousers mail faceless burnt space certificate square splash flash golden_ticket tour_guide wily clever devious todo superposition",
  "jokers-7": "seance sixth_sense arrowhead onyx rough_gem idol drivers cloud9 delayed bounty troubadour merry_andy turtle_bean mr_bones regular ringmaster royal_pair phantom alchemist",
  "jokers-8": "detective umbrella lighthouse trophy chameleon yinyang lantern reflection beat snowball sprout piggy pawn_ticket roulette abacus topple beehive sculptor gravekeeper candle",
  "jokers-9": "echo_chamber pinata time_capsule magnet curtain_call paper_crane blackjack black_cat shapeshifter stamp_album vending disco boomerang chain_letter hot_potato jack_box sundial tightrope last_will gacha",
  "jokers-10": "jenga cuckoo loan_shark odd_one staircase gambler_fallacy symphony understudy hydra magnifier yo_yo lottery stock butterfly nesting_doll compass vampire ladder prophet parasite",
  "jokers-11": "fossil pet_rock golem moai stonehenge geode skipping_stone sisyphus",
  "court": "S14 H14 C14 D14 S11 H11 C11 D11 S12 H12 C12 D12 S13 H13 C13 D13",
  "arcana": "magician empress emperor hierophant lovers chariot justice hermit wheel strength hanged death temperance devil priestess star moon sun world fool tower judgement",
  "spectral": "talisman deja_vu trance medium aura cryptid familiar grim sigil immolate wraith ectoplasm hex black_hole soul",
  "planets": "pluto mercury uranus venus saturn jupiter earth mars neptune planetx ceres eris",
  "vouchers": "overstock clearance seed_money grabber wasteful paint_brush crystal_ball reroll_surplus",
  "packs": "arcana celestial buffoon standard jumbo_arc mega_cel spectral jumbo_buf jumbo_std"
};
const tiles = new Map();
for (const [name, keys] of Object.entries(sheets)) {
  keys.split(' ').forEach((key, index) => tiles.set(key, { name, index }));
}

// While a sheet is still downloading the card is drawn in its final layout
// with this dim panel where the picture goes, instead of the old vector art.
function loadingBlit(ctx, dx, dy, w, h) {
  const g = ctx.createLinearGradient(0, dy, 0, dy + h);
  g.addColorStop(0, '#262b4d'); g.addColorStop(1, '#0d1022');
  ctx.fillStyle = g; ctx.fillRect(dx, dy, w, h);
  const r = ctx.createRadialGradient(dx + w / 2, dy + h * 0.45, 4, dx + w / 2, dy + h * 0.45, Math.max(w, h) * 0.55);
  r.addColorStop(0, 'rgba(255,236,190,0.12)'); r.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = r; ctx.fillRect(dx, dy, w, h);
}

// The old vector art is only used when an illustration really can't be loaded.
let vectorOnly = false;
export function asVector(paint) {
  vectorOnly = true;
  try { paint(); } finally { vectorOnly = false; }
}

export function withTile(canvas, key, render, fallback) {
  if (vectorOnly) return false;
  const tile = tiles.get(key);
  return paintWhenReady(canvas, tile && '../cards/' + tile.name + '.webp', img => {
    const cols = img.naturalWidth / 240;
    const x = tile.index % cols * 240, y = Math.floor(tile.index / cols) * 240;
    // Inset the sample to avoid picking up adjacent faces when scaling down.
    render((ctx, dx, dy, w, h) => ctx.drawImage(img, x + 1, y + 1, 238, 238, dx, dy, w, h));
  }, fallback ? { placeholder: () => render(loadingBlit), fallback } : {});
}

// Fetch every card sheet in the background so cards show their art at once.
export function preloadCardSheets() {
  preloadImages(Object.keys(sheets).map((name) => '../cards/' + name + '.webp')); // same keys withTile uses
}

const W = 176, H = 244;
function surface(canvas) {
  canvas.width = W * 1.5;
  canvas.height = H * 1.5;
  const ctx = canvas.getContext('2d');
  ctx.scale(1.5, 1.5);
  ctx.imageSmoothingQuality = 'high';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  return ctx;
}

function gradient(ctx, colors, y = 0, end = H) {
  const g = ctx.createLinearGradient(0, y, 0, end);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function rim(ctx, accent) {
  ctx.strokeStyle = gradient(ctx, ['#fff3cd', accent, '#53361d', '#ffe5ac', accent]);
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(4, 4, W - 8, H - 8, 13); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(9, 9, W - 18, H - 18, 9); ctx.stroke();
}

function jewel(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = color; ctx.strokeStyle = '#ffedb7'; ctx.lineWidth = 1.5;
  ctx.fillRect(-4, -4, 8, 8); ctx.strokeRect(-4, -4, 8, 8);
  ctx.restore();
}

function title(ctx, str, y, size, color = '#fff8e8') {
  ctx.fillStyle = color;
  ctx.font = '900 ' + size + 'px "Noto Sans TC", sans-serif';
  ctx.fillText(str, W / 2, y, W - 30);
}

export function paintIllustratedCard(canvas, kind, def, fallback) {
  return withTile(canvas, def.id, blit => {
    const ctx = surface(canvas);
    const rarity = RARITY_INFO[def.rarity];
    const accent = {
      joker: rarity?.color, tarot: '#edb6ff', spectral: def.rare ? '#ffd557' : '#78eeff',
      planet: '#76bbff', voucher: def.color, pack: def.color,
    }[kind];
    const extra = kind === 'planet' ? '升級 · ' + HANDS[def.hand].name
      : kind === 'pack' ? def.count + ' 選 ' + def.choose : '';
    const seam = extra ? 166 : 185;

    // A full illustration, a recessed nameplate and a coloured metal edge.
    ctx.fillStyle = '#0b0c18'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(5, 5, W - 10, H - 10, 11); ctx.clip();
    blit(ctx, 5, 5, W - 10, seam - 4);
    ctx.fillStyle = gradient(ctx, ['#07091400', '#070914a8', '#070914'], seam - 22, seam + 4);
    ctx.fillRect(5, seam - 22, W - 10, 26);
    ctx.fillStyle = gradient(ctx, [accent, '#111529', '#080d1b'], seam - 16, H);
    ctx.fillRect(5, seam, W - 10, H - seam);
    ctx.fillStyle = '#060b19aa'; ctx.fillRect(5, seam, W - 10, H - seam);
    ctx.restore();
    rim(ctx, accent);
    ctx.strokeStyle = '#f6d092'; ctx.lineWidth = 1.6;
    if (kind === 'voucher') ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(9, seam); ctx.lineTo(W - 9, seam); ctx.stroke();
    ctx.setLineDash([]);
    const count = { common: 1, uncommon: 2, rare: 3, legendary: 4 }[def.rarity] || 1;
    for (let i = 0; i < count; i++) jewel(ctx, W / 2 + (i - (count - 1) / 2) * 15, seam, accent);
    title(ctx, def.name, seam + (extra ? 24 : 25), extra ? 22 : 24);
    if (extra) title(ctx, extra, 219, 18, '#ffe499');

    if (kind === 'tarot' || kind === 'spectral') {
      ctx.fillStyle = kind === 'tarot' ? '#34144e' : '#08283e';
      ctx.strokeStyle = accent;
      ctx.beginPath(); ctx.roundRect(9, 9, 42, 31, [9, 0, 9, 0]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe7ad'; ctx.font = 'bold 19px serif';
      ctx.fillText(def.sym, 30, 26, 36);
    }
    if (kind === 'pack') {
      for (let x = 13; x < W - 13; x += 6) {
        ctx.fillStyle = '#fff3c3a8'; ctx.fillRect(x, 4, 3, 9); ctx.fillRect(x, H - 13, 3, 9);
      }
    }
  }, fallback);
}

export function paintIllustratedBack(canvas, color, fallback) {
  return withTile(canvas, 'back', blit => {
    const ctx = surface(canvas);
    ctx.fillStyle = gradient(ctx, [color, '#0c1225', color]); ctx.fillRect(0, 0, W, H);
    blit(ctx, 6, 40, 164, 164);
    for (const y of [25, H - 25]) {
      for (let x = 28; x <= 148; x += 20) jewel(ctx, x, y, x === 88 ? '#ffdf80' : '#242238');
    }
    rim(ctx, '#f3c36e');
  }, fallback);
}
