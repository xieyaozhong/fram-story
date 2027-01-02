import { HANDS, RARITY_INFO, TRINE_MAP } from './data.js';
import { paintWhenReady, preloadImages } from './illustrations.js';
import { tidy } from './kept.js';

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
  "jokers-12": "phoenix octo_dealer kaleidoscope prism gavel janus clover gougu all_in grimoire pocket_watch one_sword spirit_stone",
  "jokers-13": "powder_keg defuser chain_blast pyrotechnist scavenger slow_match charger dynamo solar_panel tesla_coil power_strip electric_eel gemini twin_studio seesaw minimalist bulk_buy tombstone soul_banner raven",
  "court": "S14 H14 C14 D14 S11 H11 C11 D11 S12 H12 C12 D12 S13 H13 C13 D13",
  "arcana": "magician empress emperor hierophant lovers chariot justice hermit wheel strength hanged death temperance devil priestess star moon sun world fool tower judgement",
  "spectral": "talisman deja_vu trance medium aura cryptid familiar grim sigil immolate wraith ectoplasm hex black_hole soul",
  "planets": "pluto mercury uranus venus saturn jupiter earth mars neptune planetx ceres eris",
  "zodiac": "z_aries z_taurus z_gemini z_cancer z_leo z_virgo z_libra z_scorpio z_sagittarius z_capricorn z_aquarius z_pisces zodiac jumbo_zod ev_whats_your_sign",
  "jokers-zodiac": "zodiac_wheel one_star pocket_scope orion_belt southern_cross ophiuchus",
  "vouchers": "overstock clearance seed_money grabber wasteful paint_brush crystal_ball reroll_surplus",
  "vouchers-2": "vip_card neon_sign big_pack free_pack gift_threshold window_shopping staff_door overtime welcome opening_night informant recast observatory workshop refill blank",
  "packs": "arcana celestial buffoon standard jumbo_arc mega_cel spectral jumbo_buf jumbo_std",
  // Encounter icons: "ev_" + the encounter's id, so they can never collide with a card of the same name
  "events-1": "ev_pawn_window ev_drunk_bet ev_stargazer ev_smuggler ev_fountain ev_cardsharp ev_blackout ev_informant ev_lost_found ev_mender ev_coupon ev_old_friend ev_tailor ev_dye_vat ev_medusa_mirror ev_photocopier ev_barber ev_lift_boy ev_laundry ev_goldsmith",
  "events-2": "ev_glassblower ev_clover ev_wax_stall ev_recycler ev_tattoo ev_stray_cat ev_loan_office ev_safe_deposit ev_piano_tip ev_black_market ev_slot_machine ev_lucky_cat ev_busker ev_toll_guard ev_cursed_chip ev_tax_window ev_flash_sale ev_vending ev_voucher_desk ev_tarot_reader",
  "events-3": "ev_locker ev_meteor_shower ev_professor ev_weatherman ev_photo_booth ev_saw_box ev_joker_union ev_barter ev_auction ev_costume_trunk ev_high_roller ev_purist ev_debt_collector ev_night_kitchen ev_mirror_hall ev_time_clock ev_shrine ev_investor ev_fortune_machine ev_twin_dealers",
  "events-4": "ev_ghost_gambler ev_elevator_stuck ev_quarry ev_jade_gamble ev_sculptor ev_fossil_hunter ev_stone_lions ev_touchstone ev_rockslide ev_stone_soup",
  "season-2": "gravedigger wisp meng_po sow_discord two_birds big_bang perpetual bunshin charon ev_fireworks_stall ev_battery_swap ev_twin_vendors ev_midnight_grave ev_two_invitations ev_peacemaker ev_cloud_fisher ev_wish_mine junk",
  // 莊家牌 (reverse/kit.js): "dk_" + the card's id. The other cards there borrow an encounter icon.
  "dealer": "dk_sleeve dk_notes dk_interest dk_ante dk_roster dk_recall dk_encore dk_chain dk_icebox dk_seal dk_ledger dk_fee dk_roll dk_scale dk_tips dk_again dk_score dk_shred dk_spring dk_drown dk_gong dk_heir dk_grudge dk_tumbler",
  "dealer-2": "dk_bag dk_parrot dk_loaded dk_both dk_piggy dk_thrift dk_pennies dk_mentor dk_family dk_twin dk_bow dk_few dk_kings dk_loyal dk_extend dk_hypno dk_bump dk_clock dk_straw dk_meter dk_ticket dk_trio dk_stars dk_zero",
  "dealer-3": "dk_burner dk_dragon dk_snow dk_wall dk_volley dk_candle dk_stencil dk_phoenix dk_rose dk_spade dk_brick dk_clover dk_mono dk_goat dk_thin dk_shards dk_printer dk_nonstop dk_chief dk_swan dk_faceless dk_gilded"
};
const tiles = new Map();
for (const [name, keys] of Object.entries(sheets)) {
  keys.split(' ').forEach((key, index) => tiles.set(key, { name, index }));
}

// Where a sheet is. When its tiles are put in another order (some added, some taken out) it gets a new address by
// itself: a picture kept on the device from before would show the wrong ones.
const paths = Object.fromEntries(Object.entries(sheets).map(([name, keys]) => {
  let mark = 0;
  for (const c of keys) mark = (mark * 31 + c.charCodeAt(0)) >>> 0;
  return [name, `../cards/${name}.webp?${mark.toString(36)}`];
}));
const sheetPath = (name) => paths[name];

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
  return paintWhenReady(canvas, tile && sheetPath(tile.name), img => {
    const cols = img.naturalWidth / 240;
    const x = tile.index % cols * 240, y = Math.floor(tile.index / cols) * 240;
    // Inset the sample to avoid picking up adjacent faces when scaling down.
    render((ctx, dx, dy, w, h) => ctx.drawImage(img, x + 1, y + 1, 238, 238, dx, dy, w, h));
  }, fallback ? { placeholder: () => render(loadingBlit), fallback } : {});
}

// Encounter icons: one square tile each, painted to fill the canvas.
export const hasEventIcon = (id) => tiles.has('ev_' + id);
export function paintEventIcon(canvas, id, size = 240) {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const render = (blit) => { ctx.clearRect(0, 0, size, size); blit(ctx, 0, 0, size, size); };
  // Shown only if the sheet cannot be loaded at all
  const plain = () => {
    render(loadingBlit);
    ctx.fillStyle = 'rgba(255,236,190,0.6)';
    ctx.font = `900 ${Math.round(size * 0.44)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', size / 2, size / 2);
  };
  if (!withTile(canvas, 'ev_' + id, render, plain)) plain();
}

// Any tile of any sheet as a plain square picture (achievement medals).
export function paintTile(canvas, key, size = 160) {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const render = (blit) => { ctx.clearRect(0, 0, size, size); blit(ctx, 0, 0, size, size); };
  const plain = () => render(loadingBlit);
  if (!withTile(canvas, key, render, plain)) plain();
}

// Fetch card sheets in the background so cards show their art at once: the ones with these cards, or all of them
// (the dealer's own only for those who play that page). Whatever is asked for last is fetched first.
export const preloadCards = (keys) => preloadImages(keys.map((key) => tiles.get(key)?.name).filter(Boolean).map(sheetPath));
export const preloadCardSheets = (dealer = true) => preloadImages(Object.keys(sheets).filter((name) => dealer || !name.startsWith('dealer')).map(sheetPath));
export const tidyCardSheets = () => tidy('../cards/', Object.keys(sheets).map(sheetPath));

// The twelve signs of the zodiac as pen strokes in a 24 × 24 box: the character ♈ would come out as an emoji on a phone.
export const SIGN_GLYPHS = {
  z_aries: 'M12 21V10.5M12 10.5C12 5.4 9.8 3.4 7.6 3.4S4 5 4 7c0 1.7 1 2.9 2.6 3.1M12 10.5C12 5.4 14.2 3.4 16.4 3.4S20 5 20 7c0 1.7-1 2.9-2.6 3.1',
  z_taurus: 'M4.6 3C5.2 7.6 8.2 9.8 12 9.8S18.8 7.6 19.4 3M12 9.8a5.6 5.6 0 1 0 .01 0',
  z_gemini: 'M4.6 3.4c4.6 2.4 10.2 2.4 14.8 0M4.6 20.6c4.6-2.4 10.2-2.4 14.8 0M8.8 5v14M15.2 5v14',
  z_cancer: 'M7.4 6.9a2.7 2.7 0 1 0 .01 0M16.6 11.7a2.7 2.7 0 1 0 .01 0M4.7 9.4C5.9 5.2 13.4 3.4 20.4 7M19.3 14.6C18.1 18.8 10.6 20.6 3.6 17',
  z_leo: 'M7.2 12.4a2.8 2.8 0 1 0 .01 0M9.6 13.8C8.6 11 7.2 9.2 8 6.6C9 3.4 14 2.6 15.8 5.6C17.6 8.8 14 12.4 13.6 16.2C13.3 19.4 16 21 19.2 18.6',
  z_virgo: 'M3.4 5.2C4.8 5.2 5.4 6 5.4 7.6V17.6M5.4 8C6 5 9.4 4.6 9.4 8V17.6M9.4 8C10 5 13.4 4.6 13.4 8V16.4C13.4 19 15 20.8 17.6 21.2M13.4 10.2C15 7.4 19.6 7.8 19.4 11.6C19.2 15.4 15 18.8 11 20.8',
  z_libra: 'M3.6 20H20.4M3.6 15.6H9.4C7.4 14.4 6.6 12.6 6.6 10.8C6.6 7.6 8.9 5 12 5S17.4 7.6 17.4 10.8C17.4 12.6 16.6 14.4 14.6 15.6H20.4',
  z_scorpio: 'M3 5.2C4.4 5.2 5 6 5 7.6V17.6M5 8C5.6 5 9 4.6 9 8V17.6M9 8C9.6 5 13 4.6 13 8V16.6C13 18.8 14.4 19.8 16.2 19.8H20.6M18 17L20.8 19.8L18 22.6',
  z_sagittarius: 'M4 20L19.6 4.4M11.4 4.2H19.8V12.6M6 11.4L12.6 18',
  z_capricorn: 'M3.4 4.6C5.8 4.6 6.8 6.4 6.8 9V16M6.8 9C7.2 6.2 8.8 4.6 10.6 4.6S13.6 6 13.6 8.8V16C13.6 19 12 20.8 9.6 20.8M13.6 15.2A3.5 3.5 0 1 1 17 18.6C15.2 18.6 13.9 17.4 13.6 15.2',
  z_aquarius: 'M3 10.2L6.8 6.6L10.2 10.2L13.8 6.6L17.2 10.2L21 6.6M3 17.6L6.8 14L10.2 17.6L13.8 14L17.2 17.6L21 14',
  z_pisces: 'M5.6 3.2C10 8 10 16 5.6 20.8M18.4 3.2C14 8 14 16 18.4 20.8M4 12H20',
};
// Draws a sign's strokes size px wide, centred on (x, y), in the pen the context holds
export function strokeSign(ctx, id, x, y, size) {
  const k = size / 24;
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2); ctx.scale(k, k);
  ctx.lineWidth /= k; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(SIGN_GLYPHS[id]));
  ctx.restore();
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

// Place the sign over the nameplate seam so it never covers the subject's face.
function signMedallion(ctx, id, y, accent) {
  const x = W / 2;
  ctx.save();
  ctx.fillStyle = gradient(ctx, [accent, '#181932', '#090924'], y - 20, y + 16);
  ctx.strokeStyle = gradient(ctx, ['#fff8d5', '#ba7934', '#ffe9a4', '#a76a2c'], y - 18, y + 18);
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff2cb'; ctx.lineWidth = 2.7;
  strokeSign(ctx, id, x, y, 27);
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
      planet: '#76bbff', voucher: def.color, pack: def.color, sign: TRINE_MAP[def.el]?.color,
    }[kind];
    const extra = kind === 'planet' ? '升級 · ' + HANDS[def.hand].name
      : kind === 'pack' ? def.count + ' 選 ' + def.choose : '';
    const seam = extra ? 166 : 185;

    // A full illustration, a recessed nameplate and a coloured metal edge.
    ctx.fillStyle = '#0b0c18'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(5, 5, W - 10, H - 10, 11); ctx.clip();
    // Keep the zodiac silhouettes and pack fans inside the inner gold rim.
    const inset = kind === 'sign' || (kind === 'pack' && def.kind === 'sign') ? 9 : 5;
    blit(ctx, inset, inset, W - 2 * inset, seam + 1 - inset);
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
    if (kind === 'sign') {
      signMedallion(ctx, def.id, seam - 5, accent);
      title(ctx, def.name, seam + 30, 24);
      return;
    }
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
