import {
  TILE, DAYS_PER_SEASON, SEASON_NAMES, WEEKDAYS, WEATHER, WEATHER_NAMES,
  TOOL_TIERS, INDOOR_MAPS, MAP_NAMES, SAVE_KEY, REAL_SEC_PER_10_MIN,
  DIR_VEC, clamp, getWeekday, getHeartInfo,
} from './constants.js';
import {
  TOOLS, UPGRADE_REQS, CROPS, ITEMS, RECIPES, FESTIVALS, NPCS,
  SHOP_HOURS, ANIMAL_PRICES,
} from './data.js';
import { buildStaticMaps, isWaterTile } from './maps.js';
import {
  ROMANCE_IDS, getNextHeartEvent, getRomanceLine, getAffectionLine,
  DATE_SPOTS, buildDateScene, getConfessionPages,
} from './romance.js';

function createInitialFarmTiles() {
  const tiles = {};
  // Starter 3x3 tilled plot right near the road so new players can plant right away!
  for (let y = 11; y <= 13; y++) {
    for (let x = 14; x <= 16; x++) {
      tiles[`${x},${y}`] = { tilled: true, watered: false, crop: null, debris: null };
    }
  }
  // Scatter classic FoMT debris across the rest of the field
  const rng = (() => {
    let s = 20261218;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  })();
  for (let y = 10; y <= 19; y++) {
    for (let x = 13; x <= 27; x++) {
      const k = `${x},${y}`;
      if (tiles[k]) continue;
      // Leave clean border around starter plot
      if (x >= 13 && x <= 17 && y >= 10 && y <= 14) continue;
      const r = rng();
      let debris = null;
      if (r < 0.14) debris = 'weed';
      else if (r < 0.22) debris = 'stone';
      else if (r < 0.29) debris = 'branch';
      else if (r < 0.315) debris = 'stump';
      else if (r < 0.335) debris = 'boulder';
      if (debris) tiles[k] = { tilled: false, watered: false, crop: null, debris };
    }
  }
  return tiles;
}

export class Game {
  constructor(audio) {
    this.audio = audio;
    this.maps = buildStaticMaps();
    this.ui = null;

    this.mode = 'title'; // title, playing, dialogue, menu, sub, fishing, sleep, festival
    this.time = 0; // real elapsed seconds for animations
    this.timeAccum = 0;
    this.fade = 0;
    this.fadeDir = 0;
    this.fadeCb = null;

    this.keys = new Set();
    this.touchDir = null;

    // Charge mechanic (holding tool key for upgraded tools)
    this.charging = false;
    this.chargeTime = 0;
    this.chargeLevel = 0;

    // Action swing animation
    this.swingTimer = 0;
    this.swingDuration = 0.28;
    this.swingTool = null;
    this.swingDir = 'down';
    this.swingTargets = [];
    this.swingChargeLv = 0;
    this.swingRefill = false;
    this.shakeTimer = 0;

    // Ambient particles & floating feedback
    this.particles = [];
    this.ambient = [];
    this.floats = [];
    this.emotes = []; // { x, y, text, color, t }
    this.goddessShowTimer = 0;

    // Romance & Beach cutscene FX
    this.sceneTint = null; // null | 'sunset' | 'warm' | 'night'
    this.heartRainTimer = 0;
    this.heartRain = [];
    this.fireworksTimer = 0;
    this.fireworkSparks = [];
    this.fireworkCooldown = 0;
    this.cutscenePartner = null;

    // Hot spring heal accumulator
    this.soakAccum = 0;

    // Fishing state
    this.fishing = null;

    // Chicken festival state
    this.festivalGame = null;

    // Mine dynamic state (regenerated per floor)
    this.mineFloor = 1;
    this.mineTiles = {};

    // Active NPC entity positions on current map
    this.activeNpcs = [];

    // Pending world state
    this.state = null;

    this._initAmbient();
  }

  hasSave() {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }

  saveGame(silent = false) {
    if (!this.state) return false;
    try {
      const payload = JSON.stringify({
        ...this.state,
        savedAt: Date.now(),
      });
      localStorage.setItem(SAVE_KEY, payload);
      if (!silent) {
        this.audio.sfx('menu');
        this.toast('日記已儲存！');
      }
      return true;
    } catch {
      if (!silent) this.toast('儲存失敗（瀏覽器限制）');
      return false;
    }
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      this.state = JSON.parse(raw);
      this._afterStateReady();
      this.mode = 'playing';
      this.audio.unlock();
      this._updateBGM();
      this.ui.onGameStart();
      this.toast(`歡迎回來，${this.state.playerName}！`);
      return true;
    } catch {
      this.toast('讀取存檔失敗');
      return false;
    }
  }

  startNewGame({ playerName, farmName, dogName, bdaySeason, bdayDay }) {
    const npcState = {};
    for (const id of Object.keys(NPCS)) {
      npcState[id] = { lp: 0, talkedToday: false, giftedToday: false, datedToday: false, huggedToday: false, events: [] };
    }

    this.state = {
      playerName: (playerName || '小彼').trim().slice(0, 6) || '小彼',
      farmName: (farmName || '陽光').trim().slice(0, 6) || '陽光',
      dogName: (dogName || '波奇').trim().slice(0, 6) || '波奇',
      bday: { season: bdaySeason, day: bdayDay },

      year: 1,
      season: 0,
      day: 1,
      minutes: 360, // AM 6:00
      weather: WEATHER.SUNNY,
      tomorrowWeather: WEATHER.SUNNY,

      gold: 1000,
      lumber: 10,
      shippedToday: 0,
      shippedItemsToday: 0,
      shipCollectedToday: false,
      totalEarned: 0,
      totalShipped: 0,
      goddessOfferings: 0,
      goddessOfferedToday: false,
      powerBerries: 0,
      mineBerryFound: false,
      honeyPickedToday: false,
      festivalAttended: {},

      maxStamina: 100,
      stamina: 100,
      fatigue: 0,

      map: 'farm',
      px: 11 * TILE + 8,
      py: 7 * TILE + 8,
      dir: 'down',

      tools: {
        hoe: { owned: true, level: 0 },
        watering_can: { owned: true, level: 0, water: 30 },
        sickle: { owned: true, level: 0 },
        axe: { owned: true, level: 0 },
        hammer: { owned: true, level: 0 },
        fishing_rod: { owned: true, level: 0 },
        bell: { owned: true, level: 0 },
        brush: { owned: false, level: 0 },
        milker: { owned: false, level: 0 },
        shears: { owned: false, level: 0 },
      },
      equippedTool: 'hoe',
      pendingUpgrade: null, // { toolId, level, readyDayKey }

      bagSize: 16,
      bag: [
        { id: 'seed_turnip', qty: 3 },
        { id: 'chicken_feed', qty: 6 },
        { id: 'riceball', qty: 2 },
      ],
      heldIndex: 0,

      farmTiles: createInitialFarmTiles(),
      forage: [], // { x, y, id } on hill
      beachForage: [], // { x, y, id } on beach
      coopEggs: [{ x: 4, y: 5, id: 'egg_s' }],
      coopTroughs: [false, false, false, false],
      barnTroughs: [false, false, false, false],
      incubator: null, // { daysLeft }

      dog: { x: 7.5 * TILE, y: 7.2 * TILE, hearts: 0, petToday: false, vx: 0, vy: 0, timer: 2, angryTimer: 0, hitFlash: 0, fleeDustTimer: 0, barkCooldown: 0 },
      animals: [
        {
          id: 'c1', type: 'chicken', name: '咕咕', map: 'coop',
          x: 6 * TILE, y: 5 * TILE, hearts: 1, fedToday: false, petToday: false,
          brushedToday: false, producedToday: true, woolDays: 0, sick: false,
          daysHungry: 0, champion: false, ageDays: 10, vx: 0, vy: 0, timer: 1.5,
        },
      ],

      npcs: npcState,
      partner: null,
      spouse: null,
      spouseBentoToday: false,
      beachRestedToday: false,
      mail: [
        {
          id: 'welcome',
          read: false,
          title: '來自托馬斯鎮長的歡迎信',
          body: '親愛的新牧場主：\n歡迎來到翠石鎮！這座牧場已經為你準備好了一小塊翻好的田地，背包裡也放了 3 包蕪菁種子與雞飼料。\n\n小秘訣：\n• 站在 3×3 耕地中央按 X 即可一次播種 9 格！\n• 雞舍裡有一隻「咕咕」和一顆新鮮雞蛋，記得天天放飼料。\n• 雜貨店在東邊的翠石鎮（AM 9:00 開門），溫泉、女神之泉與礦場在南邊的後山。\n祝你在這裡度過美好的牧場生活！',
        },
      ],
      tvWatched: false,
      recipesCooked: 0,
      fishCaught: 0,
      maxMineFloor: 1,
    };

    this._spawnDailyForage();
    this._spawnBeachForage();
    this._afterStateReady();
    this.mode = 'playing';
    this.audio.unlock();
    this._updateBGM();
    this.ui.onGameStart();

    // Warm FoMT Day 1 greeting!
    this.startDialogue([
      {
        npc: 'thomas',
        text: `早安，${this.state.playerName}！歡迎來到翠石鎮！\n從今天起，這座「${this.state.farmName}牧場」就由你來經營囉！`,
      },
      {
        npc: 'thomas',
        text: `背包裡放了 3 包蕪菁種子與雞飼料，旁邊也先幫你翻好了一塊 3×3 農地。\n站到耕地中間按 X 就能一次撒下 3×3 種子，再用 Z 拿灑水壺澆水喔！`,
      },
      {
        npc: 'thomas',
        text: `往東走是翠石鎮（雜貨店、鍛造屋、牧場），往南走是後山（溫泉、女神之泉、礦場與河畔）。\n記得把收成丟進屋旁的出貨箱，每天 PM 5:00 會自動結算喔！加油吧！`,
      },
    ]);
  }

  _afterStateReady() {
    this.particles = [];
    this.floats = [];
    this.emotes = [];
    this.goddessShowTimer = 0;
    this.sceneTint = null;
    this.heartRainTimer = 0;
    this.heartRain = [];
    this.fireworksTimer = 0;
    this.fireworkSparks = [];
    this.cutscenePartner = null;
    this.fishing = null;
    // Migrate older saves seamlessly
    if (this.state) {
      if (!this.state.npcs) this.state.npcs = {};
      for (const id of Object.keys(NPCS)) {
        if (!this.state.npcs[id]) this.state.npcs[id] = { lp: 0, talkedToday: false, giftedToday: false, datedToday: false, huggedToday: false, events: [] };
        const st = this.state.npcs[id];
        if (!Array.isArray(st.events)) st.events = [];
        if (st.datedToday === undefined) st.datedToday = false;
        if (st.huggedToday === undefined) st.huggedToday = false;
      }
      if (this.state.partner === undefined) this.state.partner = this.state.spouse || null;
      if (this.state.spouseBentoToday === undefined) this.state.spouseBentoToday = false;
      if (this.state.beachRestedToday === undefined) this.state.beachRestedToday = false;
      if (!Array.isArray(this.state.beachForage)) {
        this.state.beachForage = [];
        this._spawnBeachForage();
      }
      if (this.state.dog) {
        if (this.state.dog.angryTimer === undefined) this.state.dog.angryTimer = 0;
        if (this.state.dog.hitFlash === undefined) this.state.dog.hitFlash = 0;
        if (this.state.dog.fleeDustTimer === undefined) this.state.dog.fleeDustTimer = 0;
        if (this.state.dog.barkCooldown === undefined) this.state.dog.barkCooldown = 0;
      }
    }
    this._syncActiveNpcs();
    this._updateBGM();
  }

  _initAmbient() {
    this.ambient = [];
    for (let i = 0; i < 42; i++) {
      this.ambient.push({
        x: Math.random() * 440,
        y: Math.random() * 260,
        s: 0.6 + Math.random() * 0.9,
        p: Math.random() * Math.PI * 2,
      });
    }
  }

  _updateBGM() {
    if (this.mode === 'title') {
      this.audio.playBGM('spring');
      return;
    }
    if (!this.state) return;
    if (this.state.map === 'mine') this.audio.playBGM('mine');
    else if (INDOOR_MAPS.has(this.state.map)) this.audio.playBGM('indoor');
    else {
      const names = ['spring', 'summer', 'autumn', 'winter'];
      this.audio.playBGM(names[this.state.season]);
    }
  }

  getCurrentMap() {
    return this.maps[this.state ? this.state.map : 'farm'];
  }

  getLocationName() {
    if (!this.state) return '';
    if (this.state.map === 'farm') return `${this.state.farmName}牧場`;
    if (this.state.map === 'mine') return `泉之礦場 B${this.mineFloor}F`;
    return MAP_NAMES[this.state.map] || '';
  }

  getHeldItem() {
    if (!this.state || this.state.heldIndex < 0) return null;
    return this.state.bag[this.state.heldIndex] || null;
  }

  countItem(itemId) {
    return this.state.bag.reduce((sum, s) => sum + (s.id === itemId ? s.qty : 0), 0);
  }

  addItem(itemId, qty = 1) {
    if (!ITEMS[itemId]) return false;
    const existing = this.state.bag.find((s) => s.id === itemId);
    if (existing) {
      existing.qty += qty;
      return true;
    }
    if (this.state.bag.length >= this.state.bagSize) {
      this.toast('背包已經滿了！');
      this.audio.sfx('error');
      return false;
    }
    this.state.bag.push({ id: itemId, qty });
    return true;
  }

  removeItem(itemId, qty = 1) {
    let rem = qty;
    for (let i = this.state.bag.length - 1; i >= 0 && rem > 0; i--) {
      if (this.state.bag[i].id === itemId) {
        const take = Math.min(rem, this.state.bag[i].qty);
        this.state.bag[i].qty -= take;
        rem -= take;
        if (this.state.bag[i].qty <= 0) {
          this.state.bag.splice(i, 1);
          if (this.state.heldIndex >= this.state.bag.length) {
            this.state.heldIndex = this.state.bag.length - 1;
          }
        }
      }
    }
    return rem === 0;
  }

  cycleTool(delta = 1) {
    const owned = Object.values(TOOLS)
      .map((t) => t.id)
      .filter((id) => this.state.tools[id]?.owned && !(this.state.pendingUpgrade && this.state.pendingUpgrade.toolId === id));
    if (!owned.length) return;
    const idx = owned.indexOf(this.state.equippedTool);
    this.state.equippedTool = owned[(idx + delta + owned.length) % owned.length];
    this.audio.sfx('menu');
    this.ui.syncHUD();
  }

  cycleHeldItem(delta = 1) {
    const n = this.state.bag.length;
    if (n === 0) {
      this.state.heldIndex = -1;
      return;
    }
    // Include -1 (empty hands) in cycle so player can easily talk without gifting!
    const total = n + 1;
    const cur = this.state.heldIndex + 1;
    const next = (cur + delta + total) % total;
    this.state.heldIndex = next - 1;
    this.audio.sfx('menu');
    this.ui.syncHUD();
  }

  toast(msg) {
    if (this.ui) this.ui.showToast(msg);
  }

  addFloat(x, y, text, color = '#fff7c2') {
    this.floats.push({ x, y, text, color, t: 1.05 });
  }

  addEmote(x, y, text, color = '#ff5478') {
    this.emotes.push({ x, y, text, color, t: 1.2 });
  }

  spawnBurst(x, y, color, count = 7) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 16 + Math.random() * 34;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 18,
        g: 95,
        color,
        size: Math.random() < 0.5 ? 2 : 1.5,
        t: 0.35 + Math.random() * 0.25,
      });
    }
  }

  startDialogue(pages, onDone = null) {
    this.mode = 'dialogue';
    this.keys.clear();
    this.charging = false;
    this.chargeTime = 0;
    this.ui.openDialogue(pages, () => {
      if (this.mode === 'dialogue') this.mode = 'playing';
      if (onDone) onDone();
      this.ui.syncHUD();
    });
  }

  // ===== Facing Tile & Charge Target Calculation =====
  getFacingTile() {
    const v = DIR_VEC[this.state.dir];
    const tx = Math.floor(this.state.px / TILE) + v.x;
    const ty = Math.floor(this.state.py / TILE) + v.y;
    return { tx, ty };
  }

  getToolTargetTiles(toolId, chargeLv) {
    const { tx, ty } = this.getFacingTile();
    const d = DIR_VEC[this.state.dir];
    const px = -d.y;
    const py = d.x;
    const out = [];
    const push = (x, y) => {
      if (!out.some((o) => o.tx === x && o.ty === y)) out.push({ tx: x, ty: y });
    };

    if (chargeLv <= 0 || toolId === 'fishing_rod' || toolId === 'bell' || toolId === 'brush' || toolId === 'milker' || toolId === 'shears') {
      push(tx, ty);
      return out;
    }

    if (toolId === 'watering_can') {
      if (chargeLv === 1) { // 1x3 forward
        for (let i = 0; i < 3; i++) push(tx + d.x * i, ty + d.y * i);
      } else if (chargeLv === 2) { // 2x3
        for (let i = 0; i < 3; i++) {
          push(tx + d.x * i, ty + d.y * i);
          push(tx + d.x * i + px, ty + d.y * i + py);
        }
      } else if (chargeLv === 3) { // 3x3
        for (let i = 0; i < 3; i++) {
          for (let j = -1; j <= 1; j++) push(tx + d.x * i + px * j, ty + d.y * i + py * j);
        }
      } else { // 3x5 mythril!
        for (let i = 0; i < 5; i++) {
          for (let j = -1; j <= 1; j++) push(tx + d.x * i + px * j, ty + d.y * i + py * j);
        }
      }
    } else if (toolId === 'hoe') {
      const len = [1, 2, 3, 4, 6][chargeLv] || 1;
      for (let i = 0; i < len; i++) push(tx + d.x * i, ty + d.y * i);
    } else if (toolId === 'sickle') {
      if (chargeLv === 1) {
        for (let j = -1; j <= 1; j++) push(tx + px * j, ty + py * j);
      } else if (chargeLv === 2) {
        for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) push(tx + d.x * i + px * j, ty + d.y * i + py * j);
      } else {
        const r = chargeLv >= 4 ? 2 : 1;
        const cx = Math.floor(this.state.px / TILE);
        const cy = Math.floor(this.state.py / TILE);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (dx !== 0 || dy !== 0) push(cx + dx, cy + dy);
        }
      }
    } else {
      push(tx, ty);
    }
    return out;
  }

  getSeedPreviewTiles() {
    const held = this.getHeldItem();
    if (!held || !held.id.startsWith('seed_') || this.state.map !== 'farm') return [];
    const cx = Math.floor(this.state.px / TILE);
    const cy = Math.floor(this.state.py / TILE);
    const out = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        out.push({ tx: cx + dx, ty: cy + dy });
      }
    }
    return out;
  }

  // ===== Tool Execution =====
  beginToolCharge() {
    if (this.mode === 'fishing') {
      this._fishingAction();
      return;
    }
    if (this.mode !== 'playing' || this.swingTimer > 0) return;
    const tId = this.state.equippedTool;
    if (!tId || !this.state.tools[tId]?.owned) return;
    if (this.state.pendingUpgrade && this.state.pendingUpgrade.toolId === tId) {
      this.toast('這把工具正在鍛造屋升級中！');
      return;
    }
    this.charging = true;
    this.chargeTime = 0;
    this.chargeLevel = 0;
  }

  releaseToolCharge() {
    if (!this.charging) return;
    const lv = this.chargeLevel;
    this.charging = false;
    this.chargeTime = 0;
    this.chargeLevel = 0;
    if (this.mode === 'playing') {
      this.useTool(lv);
    }
  }

  spendStamina(cost) {
    let c = cost;
    if (this.state.weather === WEATHER.RAIN && !INDOOR_MAPS.has(this.state.map)) {
      c = Math.ceil(c * 1.2); // slightly tiring in rain, classic FoMT
    }
    if (this.state.minutes >= 1200) c = Math.ceil(c * 1.25); // late night
    if (this.state.stamina >= c) {
      this.state.stamina -= c;
      if (this.state.stamina <= 15 && this.state.stamina + c > 15) {
        this.addEmote(this.state.px, this.state.py - 20, '💦', '#5cb8ff');
      }
    } else {
      const overflow = c - this.state.stamina;
      this.state.stamina = 0;
      this.state.fatigue = Math.min(100, this.state.fatigue + overflow * 2 + 1);
      this.addEmote(this.state.px, this.state.py - 20, '💫', '#7c6bf0');
      if (this.state.fatigue >= 100) {
        this._collapseToClinic();
        return false;
      }
    }
    return true;
  }

  _collapseToClinic() {
    this.audio.sfx('error');
    this.startDialogue([
      { text: '眼前一黑…過度勞累昏倒了！' },
      { npc: 'elise', text: '還好發現得早！你太勉強自己了，在診療所好好睡一覺吧。' },
    ], () => {
      this.state.stamina = Math.floor(this.state.maxStamina * 0.5);
      this.state.fatigue = 30;
      this.advanceDay(true);
    });
  }

  _startSwing(toolId, duration, targets = [], chargeLv = 0, refill = false) {
    this.swingTool = toolId;
    this.swingDuration = duration;
    this.swingTimer = duration;
    this.swingDir = this.state.dir;
    this.swingTargets = targets;
    this.swingChargeLv = chargeLv;
    this.swingRefill = refill;
  }

  useTool(chargeLv = 0) {
    const tId = this.state.equippedTool;
    const tState = this.state.tools[tId];
    if (!tState || !tState.owned) return;
    const map = this.getCurrentMap();
    const { tx, ty } = this.getFacingTile();

    // Watering can refill check
    if (tId === 'watering_can') {
      const ground = map.ground[ty]?.[tx];
      if (isWaterTile(ground) || ground === 'hotspring') {
        const cap = TOOLS.watering_can.maxWater[tState.level];
        tState.water = cap;
        this._startSwing('watering_can', 0.34, [{ tx, ty }], 0, true);
        this.audio.sfx('water');
        this.spawnBurst(tx * TILE + 8, ty * TILE + 8, '#7ad8ff', 14);
        this.toast(`灑水壺已補滿（${cap}）`);
        this.ui.syncHUD();
        return;
      }
      if (tState.water <= 0) {
        this._startSwing('watering_can', 0.24, [], 0, false);
        if (!this._checkHitDog('watering_can_empty', [{ tx, ty }])) {
          this.audio.sfx('error');
          this.toast('灑水壺沒水了！請到牧場水池或河邊補水。');
        }
        return;
      }
    }

    // Fishing rod
    if (tId === 'fishing_rod') {
      const ground = map.ground[ty]?.[tx];
      if (isWaterTile(ground)) {
        this._startFishing(tx, ty);
      } else {
        this._startSwing('fishing_rod', 0.30, [{ tx, ty }], 0, false);
        if (!this._checkHitDog('fishing_rod', [{ tx, ty }])) {
          this.toast('請面對水面按 Z 拋竿！');
        }
      }
      return;
    }

    // Bell
    if (tId === 'bell') {
      this.audio.sfx('bell');
      this._startSwing(tId, 0.38, [{ tx, ty }], 0, false);
      this.addEmote(this.state.px, this.state.py - 20, '♪', '#ffd94a');
      let called = 0;
      for (const a of this.state.animals) {
        if (a.map === this.state.map && a.type !== 'chicken') {
          const dx = this.state.px - a.x;
          const dy = this.state.py - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          a.vx = (dx / dist) * 28;
          a.vy = (dy / dist) * 28;
          a.dir = Math.abs(a.vx) > Math.abs(a.vy) ? (a.vx < 0 ? 'left' : 'right') : (a.vy < 0 ? 'up' : 'down');
          a.timer = 1.4;
          called++;
        }
      }
      if (called > 0) this.toast(`呼喚了 ${called} 隻動物！`);
      return;
    }

    // Animal care tools: brush, milker, shears
    if (tId === 'brush' || tId === 'milker' || tId === 'shears') {
      this._startSwing(tId, tId === 'brush' ? 0.40 : 0.32, [{ tx, ty }], 0, false);
      if ((tId === 'shears' || tId === 'milker') && this._checkHitDog(tId, [{ tx, ty }])) {
        this.ui.syncHUD();
        return;
      }
      const target = this._findNearbyAnimal(28);
      if (!target || target.type === 'chicken' || target.type === 'chick') {
        this.toast('請靠近乳牛或綿羊使用！');
        return;
      }
      if (!this.spendStamina(2)) return;
      if (tId === 'brush') {
        if (!target.brushedToday) {
          target.brushedToday = true;
          target.hearts = Math.min(10, target.hearts + 0.5);
          this.audio.sfx('heart');
          this.addEmote(target.x, target.y - 18, '♥', '#ff5478');
          this.spawnBurst(target.x, target.y - 6, '#ffe899', 8);
          this.toast(`替 ${target.name} 刷毛了，牠好開心！`);
        } else {
          this.toast(`${target.name} 今天已經刷過毛了。`);
        }
      } else if (tId === 'milker') {
        if (target.type !== 'cow') {
          this.toast('只能對乳牛使用擠奶器！');
          return;
        }
        if (target.sick) { this.toast(`${target.name} 生病了，請餵動物藥！`); return; }
        if (target.producedToday) { this.toast(`${target.name} 今天已經擠過奶了。`); return; }
        const milkId = target.hearts >= 7 ? 'milk_l' : target.hearts >= 3 ? 'milk_m' : 'milk_s';
        if (this.addItem(milkId, 1)) {
          target.producedToday = true;
          this.audio.sfx('cow');
          this.addFloat(target.x, target.y - 16, `+${ITEMS[milkId].name}`, '#ffffff');
          this.toast(`獲得了 ${ITEMS[milkId].name}！`);
        }
      } else if (tId === 'shears') {
        if (target.type !== 'sheep') {
          this.toast('只能對綿羊使用剪毛器！');
          return;
        }
        if (target.sick) { this.toast(`${target.name} 生病了，請餵動物藥！`); return; }
        if (target.woolDays > 0) { this.toast(`${target.name} 的羊毛還需要 ${target.woolDays} 天才會長出來。`); return; }
        const woolId = target.hearts >= 7 ? 'wool_l' : target.hearts >= 3 ? 'wool_m' : 'wool_s';
        if (this.addItem(woolId, 1)) {
          target.woolDays = 5;
          this.audio.sfx('sheep');
          this.spawnBurst(target.x, target.y - 6, '#ffffff', 10);
          this.toast(`剪下了 ${ITEMS[woolId].name}！`);
        }
      }
      this.ui.syncHUD();
      return;
    }

    // Standard farming / mining tools
    const targets = this.getToolTargetTiles(tId, chargeLv);
    const dur = tId === 'watering_can' ? 0.36 : 0.30;
    this._startSwing(tId, dur, targets, chargeLv, false);
    if (tId === 'hammer' || tId === 'axe' || (tId === 'hoe' && chargeLv >= 1)) {
      this.shakeTimer = chargeLv >= 2 ? 0.16 : 0.10;
    }

    const staCost = 2 + chargeLv * 2;
    if (!this.spendStamina(staCost)) return;

    let didSomething = false;
    for (const { tx: x, ty: y } of targets) {
      if (this.state.map === 'farm') {
        didSomething = this._applyFarmTool(tId, tState, x, y, chargeLv) || didSomething;
      } else if (this.state.map === 'mine') {
        didSomething = this._applyMineTool(tId, x, y) || didSomething;
      }
    }

    // Sound effects
    if (tId === 'hoe') this.audio.sfx('hoe');
    else if (tId === 'watering_can') {
      tState.water = Math.max(0, tState.water - (1 + chargeLv));
      this.audio.sfx('water');
    } else if (tId === 'axe') this.audio.sfx('chop');
    else if (tId === 'hammer') this.audio.sfx('hammer');
    else if (tId === 'sickle') this.audio.sfx('sickle');

    // Classic FoMT detail: hitting or splashing the dog makes it furious and run away!
    this._checkHitDog(tId, targets);

    this.ui.syncHUD();
  }

  _canDogStand(x, y) {
    if (this.state.map !== 'farm') return false;
    if (x < 1.6 * TILE || x > 27.4 * TILE || y < 2.6 * TILE || y > 19.4 * TILE) return false;
    const map = this.maps.farm;
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (isWaterTile(map.ground[ty]?.[tx])) return false;
    return this._canStand(x, y);
  }

  _checkHitDog(toolId, targets = []) {
    if (this.state.map !== 'farm' || !this.state.dog) return false;
    const d = this.state.dog;
    const dv = DIR_VEC[this.state.dir] || DIR_VEC.down;
    const strikeX = this.state.px + dv.dx * 15;
    const strikeY = this.state.py + dv.dy * 15;
    const hitInFront = Math.hypot(d.x - strikeX, d.y - strikeY) < 18;
    const hitInTiles = targets.some((t) => Math.hypot(d.x - (t.tx * TILE + 8), d.y - (t.ty * TILE + 8)) < 16.5);
    if (!hitInFront && !hitInTiles) return false;

    // Drop affection, trigger angry bark, shake, emote, and bolt away!
    d.hearts = Math.max(0, Number((d.hearts - 0.5).toFixed(2)));
    d.angryTimer = 7.5;
    d.hitFlash = 0.55;
    d.barkCooldown = 1.8;
    d.fleeDustTimer = 0;

    let dx = d.x - this.state.px;
    let dy = d.y - this.state.py;
    const len = Math.hypot(dx, dy);
    if (len < 1) {
      dx = dv.dx;
      dy = dv.dy;
    } else {
      dx /= len;
      dy /= len;
    }
    const fleeSpd = 112;
    d.vx = dx * fleeSpd;
    d.vy = dy * fleeSpd;
    d.dir = Math.abs(d.vx) > Math.abs(d.vy) ? (d.vx < 0 ? 'left' : 'right') : (d.vy < 0 ? 'up' : 'down');

    this.audio.sfx('dog_angry');
    this.shakeTimer = Math.max(this.shakeTimer, 0.12);
    this.addEmote(d.x, d.y - 18, '💢', '#ff3b5c');
    this.addFloat(d.x, d.y - 16, '−♥ 生氣逃走！', '#ff6b81');
    this.spawnBurst(d.x, d.y - 6, toolId === 'watering_can' ? '#70cfff' : '#ff6b81', 10);

    if (toolId === 'watering_can') {
      this.toast(`${this.state.dogName} 被水潑到了！生氣地逃走了…（好感度下降）`);
    } else {
      this.toast(`${this.state.dogName} 被打到了！生氣地逃走了…（好感度下降）`);
    }
    return true;
  }

  _applyFarmTool(tId, tState, x, y, chargeLv) {
    const map = this.maps.farm;
    const b = map.farmBounds;
    if (x < b.x1 || x > b.x2 || y < b.y1 || y > b.y2) return false;
    const key = `${x},${y}`;
    let cell = this.state.farmTiles[key];
    const cx = x * TILE + 8;
    const cy = y * TILE + 8;

    if (tId === 'hoe') {
      if (cell && (cell.debris || cell.crop)) return false;
      if (!cell) cell = this.state.farmTiles[key] = { tilled: false, watered: false, crop: null, debris: null };
      if (!cell.tilled) {
        cell.tilled = true;
        cell.watered = this.state.weather === WEATHER.RAIN;
        this.spawnBurst(cx, cy, '#9c6633', 6);
        return true;
      }
    } else if (tId === 'watering_can') {
      if (tState.water <= 0) return false;
      this.spawnBurst(cx, cy, '#70cfff', 5);
      if (cell && cell.tilled && !cell.watered) {
        cell.watered = true;
        return true;
      }
    } else if (tId === 'sickle') {
      if (cell && cell.debris === 'weed') {
        cell.debris = null;
        this.spawnBurst(cx, cy, '#62c443', 7);
        return true;
      }
      if (cell && cell.crop) {
        cell.crop = null;
        this.spawnBurst(cx, cy, '#8a6c3a', 6);
        return true;
      }
    } else if (tId === 'axe') {
      if (cell && cell.debris === 'branch') {
        cell.debris = null;
        this.state.lumber += 1;
        this.spawnBurst(cx, cy, '#b5763c', 7);
        this.addFloat(cx, cy - 8, '+1 木材', '#f5d08a');
        return true;
      }
      if (cell && cell.debris === 'stump') {
        if (tState.level >= 1 && (chargeLv >= 1 || tState.level >= 2)) {
          cell.debris = null;
          this.state.lumber += 6;
          this.spawnBurst(cx, cy, '#9c6030', 12);
          this.addFloat(cx, cy - 8, '+6 木材！', '#ffe27a');
          return true;
        } else {
          this.toast(tState.level < 1 ? '需要「銅斧頭」以上才能劈開樹樁！' : '長按 Z 蓄力就能劈開樹樁！');
        }
      }
    } else if (tId === 'hammer') {
      if (cell && cell.debris === 'stone') {
        cell.debris = null;
        this.spawnBurst(cx, cy, '#a4acb8', 7);
        return true;
      }
      if (cell && cell.debris === 'boulder') {
        if (tState.level >= 2 && (chargeLv >= 2 || tState.level >= 3)) {
          cell.debris = null;
          this.spawnBurst(cx, cy, '#8e96a3', 14);
          this.toast('敲碎了大岩石！');
          return true;
        } else {
          this.toast(tState.level < 2 ? '需要「銀錘子」以上才能敲碎大岩石！' : '長按 Z 蓄力至 Lv.2 即可敲碎！');
        }
      }
      // Untill empty soil
      if (cell && cell.tilled && !cell.crop && !cell.debris) {
        cell.tilled = false;
        cell.watered = false;
        this.spawnBurst(cx, cy, '#cfa062', 5);
        return true;
      }
    }
    return false;
  }

  // ===== Mine Generator & Tool =====
  enterMine(floor = 1) {
    this.mineFloor = floor;
    if (floor > this.state.maxMineFloor) this.state.maxMineFloor = floor;
    this.mineTiles = {};
    const emptySpots = [];
    for (let y = 2; y <= 10; y++) {
      for (let x = 1; x <= 10; x++) {
        if (x === 5 && y <= 2) continue; // keep entrance clear
        const r = Math.random();
        if (r < 0.28) {
          this.mineTiles[`${x},${y}`] = { rock: true, dug: false, stairs: false };
        } else {
          this.mineTiles[`${x},${y}`] = { rock: false, dug: false, stairs: false };
          emptySpots.push(`${x},${y}`);
        }
      }
    }
    // Always hide a staircase somewhere under a diggable spot!
    const allKeys = Object.keys(this.mineTiles);
    if (allKeys.length) {
      const pick = allKeys[Math.floor(Math.random() * allKeys.length)];
      this.mineTiles[pick].hasStairs = true;
    }
    this.state.map = 'mine';
    this.state.px = 5 * TILE + 8;
    this.state.py = 2 * TILE + 8;
    this.state.dir = 'down';
    this.particles = [];
    this.floats = [];
    this.emotes = [];
    this._syncActiveNpcs();
    this._updateBGM();
    this.toast(`進入 泉之礦場 B${floor}F`);
  }

  _applyMineTool(tId, x, y) {
    const cell = this.mineTiles[`${x},${y}`];
    if (!cell) return false;
    const cx = x * TILE + 8;
    const cy = y * TILE + 8;
    const f = this.mineFloor;

    if (tId === 'hammer' && cell.rock) {
      cell.rock = false;
      this.spawnBurst(cx, cy, '#9e8f7e', 9);
      const r = Math.random();
      let ore = null;
      if (f >= 6 && r < 0.08) ore = 'pink_diamond';
      else if (f >= 5 && r < 0.20) ore = 'orichalcum';
      else if (f >= 4 && r < 0.36) ore = 'mythril';
      else if (f >= 3 && r < 0.50) ore = 'gold_ore';
      else if (f >= 2 && r < 0.62) ore = 'silver';
      else if (r < 0.68) ore = 'copper';
      else if (r < 0.86) ore = 'junk_ore';
      if (ore) {
        if (this.addItem(ore, 1)) {
          this.audio.sfx('pickup');
          this.addFloat(cx, cy - 8, `+${ITEMS[ore].name}`, '#ffe885');
        }
      }
      return true;
    }
    if (tId === 'hoe' && !cell.rock && !cell.dug && !cell.stairs) {
      cell.dug = true;
      this.spawnBurst(cx, cy, '#6b533e', 6);
      if (cell.hasStairs) {
        cell.stairs = true;
        this.audio.sfx('heart');
        this.toast(`發現了通往 B${f + 1}F 的樓梯！`);
        return true;
      }
      // Hidden Power Berry on B5F!
      if (f === 5 && !this.state.mineBerryFound && Math.random() < 0.14) {
        this._grantPowerBerry('在礦場 B5F 的土裡挖到了傳說中的「力之果實」！');
        this.state.mineBerryFound = true;
        return true;
      }
      const r = Math.random();
      if (r < 0.14) {
        if (this.addItem('black_grass', 1)) {
          this.addFloat(cx, cy - 8, '+黑色草', '#b8e0ff');
        }
      } else if (r < 0.30) {
        const g = 10 + f * 5;
        this.state.gold += g;
        this.state.totalEarned += g;
        this.audio.sfx('coin');
        this.addFloat(cx, cy - 8, `+${g}G`, '#ffd952');
      }
      return true;
    }
    return false;
  }

  _grantPowerBerry(msg) {
    this.state.powerBerries += 1;
    this.state.maxStamina += 25;
    this.state.stamina = this.state.maxStamina;
    this.state.fatigue = 0;
    this.audio.sfx('goddess');
    this.startDialogue([
      { text: `${msg}\n最大體力提升了 25 點！（目前上限：${this.state.maxStamina}）` },
    ]);
  }

  // ===== Interact / Pick Up / Plant / Talk / Gift / Ship / Eat =====
  interact() {
    if (this.mode === 'fishing') {
      this._fishingAction();
      return;
    }
    if (this.mode !== 'playing') return;

    const map = this.getCurrentMap();
    const { tx, ty } = this.getFacingTile();
    const held = this.getHeldItem();

    // 0. Check NPC in front
    const npcEnt = this._findFacingNpc();
    if (npcEnt) {
      this._interactNpc(npcEnt.id);
      return;
    }

    // 1. Check nearby Dog / Farm Animal
    if (this.state.map === 'farm') {
      const d = this.state.dog;
      if (Math.hypot(this.state.px - d.x, this.state.py - d.y) < 22) {
        if ((d.angryTimer || 0) > 0) {
          this.audio.sfx('dog_angry');
          d.angryTimer = Math.max(1.8, d.angryTimer - 1.2);
          d.barkCooldown = 1.6;
          this.addEmote(d.x, d.y - 18, '💢', '#ff3b5c');
          this.toast(`${this.state.dogName} 還在生氣！汪汪叫著躲開了…`);
          return;
        }
        this.audio.sfx('dog');
        if (!d.petToday) {
          d.petToday = true;
          d.hearts = Math.min(10, d.hearts + 0.5);
          this.addEmote(d.x, d.y - 16, '♥', '#ff5478');
          this.toast(`${this.state.dogName} 開心地搖著尾巴！（汪汪！）`);
        } else {
          this.addEmote(d.x, d.y - 16, '♪', '#ffe066');
          this.toast(`${this.state.dogName}：汪！`);
        }
        return;
      }
    }
    const animal = this._findNearbyAnimal(22);
    if (animal) {
      if (held && held.id === 'animal_medicine' && animal.sick) {
        animal.sick = false;
        this.removeItem('animal_medicine', 1);
        this.audio.sfx('heart');
        this.addEmote(animal.x, animal.y - 18, '♥', '#52e06e');
        this.toast(`${animal.name} 恢復健康了！`);
        this.ui.syncHUD();
        return;
      }
      if (animal.type === 'chicken' || animal.type === 'chick') this.audio.sfx('chicken');
      else if (animal.type === 'cow') this.audio.sfx('cow');
      else this.audio.sfx('sheep');
      if (!animal.petToday) {
        animal.petToday = true;
        animal.hearts = Math.min(10, animal.hearts + 0.35);
        this.addEmote(animal.x, animal.y - 16, '♥', '#ff5478');
        this.toast(`抱了抱／摸了摸 ${animal.name}！（好感 ${Math.floor(animal.hearts)}♥）`);
      } else {
        this.addEmote(animal.x, animal.y - 16, animal.sick ? '💀' : '♪', animal.sick ? '#9c4ce0' : '#ffe066');
      }
      return;
    }

    // 2. Pick up coop eggs
    if (this.state.map === 'coop') {
      const ei = this.state.coopEggs.findIndex((e) => Math.hypot(e.x * TILE + 8 - this.state.px, e.y * TILE + 8 - this.state.py) < 24);
      if (ei >= 0) {
        const egg = this.state.coopEggs[ei];
        if (this.addItem(egg.id, 1)) {
          this.state.coopEggs.splice(ei, 1);
          this.audio.sfx('pickup');
          this.toast(`撿起了 ${ITEMS[egg.id].name}！`);
          this.ui.syncHUD();
        }
        return;
      }
    }

    // 3. Pick up hill forage
    if (this.state.map === 'hill') {
      const fi = this.state.forage.findIndex((f) => Math.hypot(f.x * TILE + 8 - this.state.px, f.y * TILE + 8 - this.state.py) < 24);
      if (fi >= 0) {
        const item = this.state.forage[fi];
        if (this.addItem(item.id, 1)) {
          this.state.forage.splice(fi, 1);
          this.audio.sfx('pickup');
          this.toast(`採集了 ${ITEMS[item.id].name}！`);
          this.ui.syncHUD();
        }
        return;
      }
    }

    // 3B. Pick up beach shells / starfish
    if (this.state.map === 'beach') {
      const bi = this.state.beachForage.findIndex((f) => Math.hypot(f.x * TILE + 8 - this.state.px, f.y * TILE + 8 - this.state.py) < 24);
      if (bi >= 0) {
        const item = this.state.beachForage[bi];
        if (this.addItem(item.id, 1)) {
          this.state.beachForage.splice(bi, 1);
          this.audio.sfx('pickup');
          this.toast(`在沙灘撿到了 ${ITEMS[item.id].name}！`);
          this.ui.syncHUD();
        }
        return;
      }
    }

    // 4. Festival Trigger in Town Plaza or Beach Pier (Fireworks!)
    const activeFest = this.getActiveFestival();
    if (activeFest && !this.state.festivalAttended[`${this.state.year}_${activeFest.id}`]) {
      if (activeFest.id === 'fireworks' && this.state.map === 'beach' && Math.hypot(this.state.px - 13.5 * TILE, this.state.py - 13.5 * TILE) < 48) {
        this._triggerFestival(activeFest);
        return;
      }
      if (activeFest.id !== 'fireworks' && this.state.map === 'town' && Math.hypot(this.state.px - 14.5 * TILE, this.state.py - 12.5 * TILE) < 42) {
        this._triggerFestival(activeFest);
        return;
      }
    }

    // 5. Map interactables (facing tile or standing tile)
    const hit = this._findInteractable(map, tx, ty) || this._findInteractable(map, Math.floor(this.state.px / TILE), Math.floor(this.state.py / TILE));
    if (hit) {
      this._handleInteractable(hit);
      return;
    }

    // 6. Harvest mature crop on farm (facing or standing tile)
    if (this.state.map === 'farm') {
      const cx = Math.floor(this.state.px / TILE);
      const cy = Math.floor(this.state.py / TILE);
      for (const [hx, hy] of [[tx, ty], [cx, cy]]) {
        const cell = this.state.farmTiles[`${hx},${hy}`];
        if (cell && cell.crop && !cell.crop.wilted) {
          const def = CROPS[cell.crop.id];
          if (cell.crop.days >= def.days) {
            if (this.addItem(def.id, 1)) {
              this.audio.sfx('pickup');
              this.spawnBurst(hx * TILE + 8, hy * TILE + 8, def.color, 8);
              this.addFloat(hx * TILE + 8, hy * TILE, `+${def.name}`, '#fff59d');
              if (def.regrow > 0) {
                cell.crop.days = def.days - def.regrow;
              } else {
                cell.crop = null;
              }
              this.ui.syncHUD();
            }
            return;
          }
        }
      }

      // 7. Plant 3x3 seeds centered on player (classic FoMT!)
      if (held && held.id.startsWith('seed_')) {
        const cropId = held.id.slice(5);
        const def = CROPS[cropId];
        if (def.season !== this.state.season) {
          this.toast(`現在不是種植${def.name}的季節！（需在${SEASON_NAMES[def.season]}季播種）`);
          this.audio.sfx('error');
          return;
        }
        let planted = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const sx = cx + dx;
            const sy = cy + dy;
            const cell = this.state.farmTiles[`${sx},${sy}`];
            if (cell && cell.tilled && !cell.crop && !cell.debris) {
              cell.crop = { id: cropId, days: 0, wilted: false };
              this.spawnBurst(sx * TILE + 8, sy * TILE + 8, '#f5e08e', 4);
              planted++;
            }
          }
        }
        if (planted > 0) {
          this.removeItem(held.id, 1);
          this.audio.sfx('seed');
          this.toast(`播下了 ${planted} 格${def.name}種子！`);
          this.ui.syncHUD();
        } else {
          this.toast('周圍沒有已翻好的空農地！（先用鋤頭翻土）');
          this.audio.sfx('error');
        }
        return;
      }
    }

    // 8. Eat edible held item (if nothing else in front)
    if (held && ITEMS[held.id]?.eat) {
      const def = ITEMS[held.id];
      this.startDialogue([{
        text: `要吃掉「${def.name}」嗎？（體力 ${def.eat.sta >= 0 ? '+' : ''}${def.eat.sta}，疲勞 ${def.eat.fat >= 0 ? '+' : ''}${def.eat.fat}）`,
        choices: [
          { label: '吃掉', onSelect: () => this.eatItem(held.id) },
          { label: '先留著', onSelect: () => {} },
        ],
      }]);
    }
  }

  eatItem(itemId) {
    const def = ITEMS[itemId];
    if (!def || !def.eat) return;
    if (!this.removeItem(itemId, 1)) return;
    this.audio.sfx('eat');
    this.state.stamina = clamp(this.state.stamina + def.eat.sta, 0, this.state.maxStamina);
    this.state.fatigue = clamp(this.state.fatigue + def.eat.fat, 0, 100);
    this.addFloat(this.state.px, this.state.py - 18, def.eat.sta >= 0 ? `體力+${def.eat.sta}` : `體力${def.eat.sta}`, def.eat.sta >= 0 ? '#9ef57a' : '#ff7a7a');
    if (this.state.fatigue >= 100) this._collapseToClinic();
    this.ui.syncHUD();
  }

  _findInteractable(map, tx, ty) {
    return map.interactables.find((it) => tx >= it.x && tx < it.x + it.w && ty >= it.y && ty < it.y + it.h);
  }

  _handleInteractable(hit) {
    const held = this.getHeldItem();
    switch (hit.action) {
      case 'ship': {
        if (!held) {
          this.toast(`出貨箱（今日待結算：${this.state.shippedToday} G，PM 5:00 結算）`);
          return;
        }
        const def = ITEMS[held.id];
        if (!def || !def.sell) {
          this.toast('這個物品不能出貨喔！');
          this.audio.sfx('error');
          return;
        }
        this.removeItem(held.id, 1);
        this.state.shippedToday += def.sell;
        this.state.shippedItemsToday += 1;
        this.state.totalShipped += 1;
        this.audio.sfx('ship');
        this.addFloat(hit.x * TILE + 16, hit.y * TILE, `出貨 +${def.sell}G`, '#ffe26a');
        this.toast(`已將 ${def.name} 投入出貨箱（${def.sell}G）`);
        this.ui.syncHUD();
        break;
      }
      case 'mailbox': {
        this.mode = 'sub';
        this.ui.openMailbox();
        break;
      }
      case 'water': {
        this.toast('裝備「灑水壺」按 Z 可補滿水，裝備「釣竿」按 Z 可釣魚！');
        break;
      }
      case 'honey': {
        if (this.state.honeyPickedToday) {
          this.toast('今天的蜂蜜已經採完了，明天再來吧。');
        } else if (this.state.season === 3) {
          this.toast('冬天蜜蜂在冬眠，沒有蜂蜜。');
        } else if (this.addItem('honey', 1)) {
          this.state.honeyPickedToday = true;
          this.audio.sfx('pickup');
          this.toast('從蘋果樹採到了「蜂蜜」！');
          this.ui.syncHUD();
        }
        break;
      }
      case 'bed': {
        this.startDialogue([{
          text: '要寫好日記上床睡覺，迎接明天嗎？\n（會自動存檔並回復體力）',
          choices: [
            { label: '睡覺', onSelect: () => this.advanceDay(false) },
            { label: '還不睡', onSelect: () => {} },
          ],
        }]);
        break;
      }
      case 'diary': {
        this.mode = 'sub';
        this.ui.openDiary();
        break;
      }
      case 'tv': {
        this.mode = 'sub';
        this.ui.openTV();
        break;
      }
      case 'calendar': {
        this.mode = 'menu';
        this.ui.openMenu('calendar');
        break;
      }
      case 'kitchen': {
        this.mode = 'sub';
        this.ui.openKitchen();
        break;
      }
      case 'shop': {
        this.mode = 'sub';
        this.ui.openShop(hit.shopId);
        break;
      }
      case 'feed_bin': {
        const feedId = hit.kind === 'chicken' ? 'chicken_feed' : 'fodder';
        const cnt = this.countItem(feedId);
        this.toast(`背包內有 ${ITEMS[feedId].name} ×${cnt}。手持飼料對著飼料槽按 X 即可放入！`);
        break;
      }
      case 'trough': {
        const arr = hit.kind === 'coop' ? this.state.coopTroughs : this.state.barnTroughs;
        const feedId = hit.kind === 'coop' ? 'chicken_feed' : 'fodder';
        if (arr[hit.index]) {
          this.toast('這個飼料槽已經放滿飼料了！');
          return;
        }
        if (this.countItem(feedId) <= 0) {
          this.toast(`沒有${ITEMS[feedId].name}了！請去翠石鎮的巴爺牧場購買。`);
          this.audio.sfx('error');
          return;
        }
        this.removeItem(feedId, 1);
        arr[hit.index] = true;
        this.audio.sfx('pickup');
        this.toast(`放入了 1 份${ITEMS[feedId].name}！`);
        this.ui.syncHUD();
        break;
      }
      case 'incubator': {
        if (this.state.incubator) {
          this.toast(`孵化箱裡的蛋還需要 ${this.state.incubator.daysLeft} 天孵化！`);
          return;
        }
        const chickens = this.state.animals.filter((a) => a.map === 'coop').length;
        if (chickens >= 4) {
          this.toast('雞舍已經住滿 4 隻雞囉！');
          return;
        }
        if (held && ['egg_s', 'egg_m', 'egg_l', 'egg_g'].includes(held.id)) {
          this.removeItem(held.id, 1);
          this.state.incubator = { daysLeft: 3 };
          this.audio.sfx('heart');
          this.toast('把雞蛋放進孵化箱了！3 天後會孵出可愛小雞！');
          this.ui.syncHUD();
        } else {
          this.toast('手持「雞蛋」對孵化箱按 X，3 天後就能孵出小雞！');
        }
        break;
      }
      case 'hotspring': {
        if (held && ['egg_s', 'egg_m', 'egg_l', 'egg_g'].includes(held.id)) {
          this.removeItem(held.id, 1);
          this.addItem('spa_egg', 1);
          this.audio.sfx('water');
          this.spawnBurst(hit.x * TILE + 32, hit.y * TILE + 16, '#ffffff', 12);
          this.toast('叮咚！煮出了香嫩的「溫泉蛋」！');
          this.ui.syncHUD();
        } else {
          this.toast('直接走進溫泉池就能回復體力！手持雞蛋按 X 可煮溫泉蛋。');
        }
        break;
      }
      case 'goddess': {
        if (!held) {
          this.toast('手持農作物、花朵或蜂蜜對著女神之泉按 X 供奉吧！');
          return;
        }
        if (held.id === 'blue_feather') {
          this.toast('青色羽毛是珍貴的求婚信物，不能丟進去喔！');
          return;
        }
        const gDef = NPCS.goddess;
        const itemDef = ITEMS[held.id];
        this.removeItem(held.id, 1);
        this.audio.sfx('goddess');
        this.goddessShowTimer = 3.5;
        this.spawnBurst(6.5 * TILE, 5.5 * TILE, '#9effea', 18);
        let react = '登登登〜♪ 謝謝你的禮物！我挺喜歡的呢，明天也歡迎再來喔！';
        if (gDef.love.includes(held.id)) {
          react = `登登登〜♪ 哇啊，是「${itemDef.name}」！這是我最喜歡的東西了，你好棒喔♡`;
        } else if (gDef.dislike.includes(held.id)) {
          react = '登登登〜…呃，這個有點微妙耶，下次換成花朵或農作物吧！';
        }
        if (!this.state.goddessOfferedToday && !gDef.dislike.includes(held.id)) {
          this.state.goddessOfferedToday = true;
          this.state.goddessOfferings += 1;
        }
        const cnt = this.state.goddessOfferings;
        this.startDialogue([
          { npc: 'goddess', text: react },
          { npc: 'goddess', text: `（已累積供奉女神 ${cnt} 次！第 5 次可獲得力之果實喔♪）` },
        ], () => {
          if (cnt === 5 && this.state.powerBerries === 0 + (this.state.mineBerryFound ? 1 : 0)) {
            this._grantPowerBerry('女神大人滿懷感謝地贈送了你一顆「力之果實」！');
          } else if (cnt > 0 && cnt % 10 === 0) {
            this.state.gold += 500;
            this.toast('女神大人的祝福！獲得了 500G！');
          }
          this.goddessShowTimer = 0;
        });
        this.ui.syncHUD();
        break;
      }
      case 'beach_view': {
        if (!this.state.beachRestedToday) {
          this.state.beachRestedToday = true;
          this.state.stamina = clamp(this.state.stamina + 10, 0, this.state.maxStamina);
          this.state.fatigue = clamp(this.state.fatigue - 10, 0, 100);
          this.audio.sfx('water');
          this.startDialogue([{ text: '微鹹的海風輕輕拂過臉龐，聽著一波波浪花聲感覺神清氣爽！\n（體力 +10，疲勞 -10）' }]);
        } else {
          const fav = this.state.spouse || this.state.partner;
          this.startDialogue([{ text: fav ? `閃耀的大海真美…下次也再和 ${NPCS[fav].name} 一起來這裡看夕陽吧♡` : '蔚藍的大海一望無際，真是個適合談戀愛與約會的好地方♪' }]);
        }
        break;
      }
      case 'sign': {
        this.startDialogue([{ text: hit.text }]);
        break;
      }
    }
  }

  // ===== NPC Schedules, Talk, Gift & Proposal =====
  _syncActiveNpcs() {
    this.activeNpcs = [];
    if (!this.state) return;
    const isRain = this.state.weather === WEATHER.RAIN || this.state.weather === WEATHER.STORM;
    const m = this.state.minutes;

    for (const def of Object.values(NPCS)) {
      if (def.id === 'goddess') continue;
      // Spouse stays in farmhouse!
      if (this.state.spouse === def.id) {
        if (this.state.map === 'house') {
          this.activeNpcs.push({ id: def.id, x: 3 * TILE + 8, y: 3 * TILE + 8, dir: 'down' });
        }
        continue;
      }
      const slot = def.schedule.find((s) => m < s.until) || def.schedule[def.schedule.length - 1];
      if (!slot) continue;
      const loc = isRain && slot.rain ? slot.rain : slot;
      if (loc.map === this.state.map) {
        this.activeNpcs.push({ id: def.id, x: loc.x * TILE + 8, y: loc.y * TILE + 8, dir: 'down' });
      }
    }
  }

  _findFacingNpc() {
    const d = DIR_VEC[this.state.dir];
    const fx = this.state.px + d.x * 16;
    const fy = this.state.py + d.y * 16;
    for (const n of this.activeNpcs) {
      if (Math.hypot(n.x - fx, n.y - fy) < 18) return n;
    }
    return null;
  }

  _findNearbyAnimal(radius) {
    let best = null;
    let bestD = radius;
    for (const a of this.state.animals) {
      if (a.map !== this.state.map) continue;
      const d = Math.hypot(a.x - this.state.px, a.y - this.state.py);
      if (d < bestD) { best = a; bestD = d; }
    }
    return best;
  }

  getRelation(npcId) {
    if (!this.state) return 'friend';
    if (this.state.spouse === npcId) return 'married';
    if (this.state.partner === npcId) return 'dating';
    return 'friend';
  }

  _interactNpc(npcId) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    const held = this.getHeldItem();
    const isBday = def.bday && def.bday.season === this.state.season && def.bday.day === this.state.day;
    const isInOwnShop = def.shop && this.state.map === `shop_${def.shop}`;

    // Shopkeepers behind counter
    if (isInOwnShop) {
      if (!held && !def.marriageable) {
        this.mode = 'sub';
        this.ui.openShop(def.shop);
        return;
      }
      const choices = [
        { label: '打開商店', onSelect: () => { this.mode = 'sub'; this.ui.openShop(def.shop); } },
      ];
      if (def.marriageable && !held) {
        choices.push({ label: `💬 和${def.name}聊天／約會`, onSelect: () => this._talkToRomanceNpc(npcId) });
      }
      if (held) {
        const heldDef = ITEMS[held.id];
        if (held.id === 'preserved_flower' || held.id === 'blue_feather') {
          choices.unshift({ label: `💐 遞出「${heldDef.name}」`, onSelect: () => this._handleSpecialRomanceItem(npcId) });
        } else {
          choices.push({ label: `送出「${heldDef.name}」`, onSelect: () => this._giveGiftToNpc(npcId, isBday) });
        }
      }
      choices.push({ label: '沒事', onSelect: () => {} });
      this.startDialogue([{ npc: npcId, text: '歡迎光臨！請問今天需要什麼幫忙？', choices }]);
      return;
    }

    // Preserved Flower (Confession) & Blue Feather (Proposal)
    if (held && (held.id === 'preserved_flower' || held.id === 'blue_feather')) {
      this._handleSpecialRomanceItem(npcId);
      return;
    }

    // Gifting
    if (held) {
      this._giveGiftToNpc(npcId, isBday);
      return;
    }

    // Romanceable NPC menu / Heart Events / Chat
    if (def.marriageable) {
      this._talkToRomanceNpc(npcId);
      return;
    }

    // Normal townspeople conversation
    if (!st.talkedToday) {
      st.talkedToday = true;
      st.lp = clamp(st.lp + 12, 0, 700);
    }
    let text;
    if ((this.state.weather === WEATHER.RAIN || this.state.weather === WEATHER.STORM) && def.lines.rain) {
      text = def.lines.rain;
    } else {
      const arr = def.lines.hi;
      text = arr[(this.state.day + Math.floor(Math.random() * arr.length)) % arr.length];
    }
    this.startDialogue([{ npc: npcId, text }]);
  }

  _handleSpecialRomanceItem(npcId) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    const held = this.getHeldItem();
    if (!held) return;

    if (held.id === 'preserved_flower') {
      if (!def.marriageable) {
        this.startDialogue([{ npc: npcId, text: '喔呵，永恆之花要送給真正心儀的告白對象喔！' }]);
        return;
      }
      if (this.state.spouse === npcId || this.state.partner === npcId) {
        this.startDialogue([{ npc: npcId, text: '我們已經是在一起的戀人了喔♡ 你的心意我每天都感受得到♪' }]);
        return;
      }
      if (st.lp < 200) {
        this.startDialogue([{ npc: npcId, text: `咦…是「永恆之花」！？謝謝你的心意，但我們再多認識彼此一點（需達藍心 200+，目前 ${st.lp}）再送給我吧♪` }]);
        return;
      }
      this.removeItem('preserved_flower', 1);
      this.state.partner = npcId;
      st.lp = clamp(st.lp + 50, 0, 700);
      this.heartRainTimer = 7;
      this.fireworksTimer = 4;
      this.audio.sfx('goddess');
      this.startDialogue(getConfessionPages(npcId, this.state.playerName), () => {
        this.saveGame(true);
      });
      return;
    }

    if (held.id === 'blue_feather') {
      if (!def.marriageable) {
        this.startDialogue([{ npc: npcId, text: '喔呵，青色羽毛要送給真正心儀的對象才行喔！' }]);
        return;
      }
      if (this.state.spouse) {
        this.startDialogue([{ npc: npcId, text: '你已經有幸福的伴侶了，要好好珍惜喔！' }]);
        return;
      }
      if (this.state.partner !== npcId) {
        this.startDialogue([{ npc: npcId, text: '青色羽毛！？在求婚之前，先送我雜貨店的「永恆之花」告白成為戀人吧♡' }]);
        return;
      }
      if (st.lp < 500) {
        this.startDialogue([{ npc: npcId, text: `謝謝你！等我們的感情再加深一點（需達橙心／紅心 500+，目前 ${st.lp}），我就答應你的求婚♡` }]);
        return;
      }
      this.removeItem('blue_feather', 1);
      this.state.spouse = npcId;
      const ret = { map: this.state.map, px: this.state.px, py: this.state.py, dir: this.state.dir };
      this.state.map = 'beach';
      this.state.px = 13 * TILE + 8;
      this.state.py = 14 * TILE + 8;
      this.state.dir = 'right';
      this.cutscenePartner = { id: npcId, x: 14 * TILE + 4, y: 14 * TILE + 8, dir: 'left' };
      this.sceneTint = 'sunset';
      this.heartRainTimer = 10;
      this.fireworksTimer = 8;
      this.particles = [];
      this._syncActiveNpcs();
      this.audio.sfx('goddess');
      this.startDialogue([
        { text: '（海風輕拂、夕陽染紅翠石海灘，你們在全鎮住民的見證下舉辦了海邊婚禮！）' },
        { npc: npcId, text: `這是…青色羽毛！？\n${this.state.playerName}，我願意！！能和你一起在「${this.state.farmName}牧場」共度一生，是我最大的夢想♡` },
        { npc: 'thomas', text: `【鐘聲響起♪ 婚禮祝福】\n恭喜 ${this.state.playerName} 與 ${def.name} 結為連理！祝你們永遠幸福美滿！` },
        { npc: npcId, text: '從今天起我會搬進牧場的家裡陪你，每天早上還會幫你準備愛心便當喔♡' },
      ], () => {
        this.state.map = ret.map;
        this.state.px = ret.px;
        this.state.py = ret.py;
        this.state.dir = ret.dir;
        this.cutscenePartner = null;
        this.sceneTint = null;
        this._syncActiveNpcs();
        this.saveGame(true);
      });
    }
  }

  _talkToRomanceNpc(npcId) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    const rel = this.getRelation(npcId);

    // 1. Auto-trigger pending Heart Event!
    const nextEv = getNextHeartEvent(npcId, st);
    if (nextEv) {
      this._playHeartEvent(npcId, nextEv.index, nextEv.event);
      return;
    }

    // 2. Spouse morning Love Bento (once/day)
    if (rel === 'married' && !this.state.spouseBentoToday) {
      this.state.spouseBentoToday = true;
      const got = this.addItem('love_bento', 1);
      if (got) {
        this.audio.sfx('heart');
        this.heartRainTimer = 2.2;
        this.startDialogue([
          { npc: npcId, text: `早安，${this.state.playerName}♡ 這是我早起為你做的「愛心便當」，記得帶在身上補充體力喔！` },
          { text: '獲得了「愛心便當」！（體力 +65，疲勞 -35）' },
        ]);
        return;
      }
    }

    // 3. Romance action menu!
    const choices = [
      { label: '💬 聊天', onSelect: () => this._doRomanceChat(npcId) },
      { label: `💐 邀約約會${st.datedToday ? '（今日已約）' : st.lp < 100 ? '（需紫心）' : ''}`, onSelect: () => this._openDateMenu(npcId) },
    ];
    if (rel === 'dating' || rel === 'married') {
      choices.push({ label: `💕 牽手／擁抱${st.huggedToday ? '（今日已互動）' : ''}`, onSelect: () => this._doAffection(npcId) });
    }
    choices.push({ label: '先走了', onSelect: () => {} });

    const hi = getHeartInfo(st.lp);
    const greet = rel === 'married' ? `親愛的，怎麼啦♡` : rel === 'dating' ? `${this.state.playerName}♡ 要一起做什麼呢？` : `嗨，${this.state.playerName}！`;
    this.startDialogue([{ npc: npcId, text: `${greet}（${hi.name}）`, choices }]);
  }

  _doRomanceChat(npcId) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    if (!st.talkedToday) {
      st.talkedToday = true;
      st.lp = clamp(st.lp + 12, 0, 700);
      const ent = this.activeNpcs.find((n) => n.id === npcId);
      if (ent) this.addEmote(ent.x, ent.y - 20, '♪', '#ffe066');
    }
    const isRain = this.state.weather === WEATHER.RAIN || this.state.weather === WEATHER.STORM;
    const text = getRomanceLine(npcId, def, st, { isRain, map: this.state.map, relation: this.getRelation(npcId), day: this.state.day });
    this.startDialogue([{ npc: npcId, text }]);
  }

  _doAffection(npcId) {
    const st = this.state.npcs[npcId];
    if (st.huggedToday) {
      this.startDialogue([{ npc: npcId, text: '嘿嘿，今天已經抱過囉〜明天再繼續黏在一起吧♡' }]);
      return;
    }
    st.huggedToday = true;
    st.lp = clamp(st.lp + 20, 0, 700);
    this.state.stamina = clamp(this.state.stamina + 15, 0, this.state.maxStamina);
    this.state.fatigue = clamp(this.state.fatigue - 10, 0, 100);
    this.audio.sfx('heart');
    this.heartRainTimer = 3.2;
    this.startDialogue([
      { npc: npcId, text: getAffectionLine(npcId, this.state.playerName, this.state.spouse === npcId) },
      { text: '（好感度 +20 ｜ 幸福感讓你回復了體力 +15、疲勞 -10！）' },
    ]);
  }

  _openDateMenu(npcId) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    if (st.datedToday) {
      this.startDialogue([{ npc: npcId, text: '今天的約會超開心！明天再約我出去玩吧♡' }]);
      return;
    }
    if (st.lp < 100) {
      this.startDialogue([{ npc: npcId, text: `好期待呀！等我們再熟一點（紫心 100+，目前 ${st.lp}）就一起去海邊約會吧♪` }]);
      return;
    }
    const choices = DATE_SPOTS.map((spot) => ({
      label: spot.label,
      onSelect: () => {
        if (spot.cost > 0 && this.state.gold < spot.cost) {
          this.toast(`金幣不足！（需要 ${spot.cost} G）`);
          this.audio.sfx('error');
          return;
        }
        if (spot.cost > 0) this.state.gold -= spot.cost;
        this._playDate(npcId, spot);
      },
    }));
    choices.push({ label: '下次再約', onSelect: () => {} });
    this.startDialogue([{ npc: npcId, text: `真的嗎！？好耶〜${this.state.playerName} 想帶我去哪裡約會呢？`, choices }]);
  }

  _playDate(npcId, spot) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    st.datedToday = true;
    const ret = { map: this.state.map, px: this.state.px, py: this.state.py, dir: this.state.dir };
    const scene = buildDateScene(npcId, spot.id, this.state.playerName);

    this.state.map = spot.map;
    this.state.px = spot.x * TILE + 8;
    this.state.py = spot.y * TILE + 8;
    this.state.dir = 'right';
    this.cutscenePartner = { id: npcId, x: (spot.x + 1) * TILE + 4, y: spot.y * TILE + 8, dir: 'left' };
    this.sceneTint = spot.tint;
    this.particles = [];
    this._syncActiveNpcs();
    this.audio.sfx('heart');

    const finishDate = (reply, extraLp) => {
      const oldH = getHeartInfo(st.lp).name;
      const gain = spot.bonus + extraLp;
      st.lp = clamp(st.lp + gain, 0, 700);
      const newH = getHeartInfo(st.lp).name;
      this.heartRainTimer = 3.8;
      this.audio.sfx('heart');
      const pages = [
        { npc: npcId, text: reply },
        { text: `（和 ${def.name} 的約會圓滿結束！好感度 +${gain}）` },
      ];
      if (oldH !== newH) pages.push({ text: `${def.name} 的好感度上升到了「${newH}」♥！` });
      this.startDialogue(pages, () => {
        this.state.map = ret.map;
        this.state.px = ret.px;
        this.state.py = ret.py;
        this.state.dir = ret.dir;
        this.state.minutes = Math.min(1320, this.state.minutes + 60);
        this.cutscenePartner = null;
        this.sceneTint = null;
        this.particles = [];
        this._syncActiveNpcs();
        this.ui.syncHUD();
      });
    };

    this.startDialogue([
      { npc: npcId, text: scene.intro[0] },
      {
        npc: npcId,
        text: scene.intro[1],
        choices: scene.choices.map((ch) => ({ label: ch.label, onSelect: () => finishDate(ch.reply, ch.bonus) })),
      },
    ]);
  }

  _playHeartEvent(npcId, evIdx, ev) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    st.events.push(evIdx);
    const ret = { map: this.state.map, px: this.state.px, py: this.state.py, dir: this.state.dir };
    const isSunsetBeach = ev.scene === 'beach_sunset';

    if (isSunsetBeach) {
      this.state.map = 'beach';
      this.state.px = 13 * TILE + 8;
      this.state.py = 14 * TILE + 8;
      this.state.dir = 'right';
      this.cutscenePartner = { id: npcId, x: 14 * TILE + 4, y: 14 * TILE + 8, dir: 'left' };
      this.sceneTint = 'sunset';
      this.particles = [];
      this._syncActiveNpcs();
    }
    this.audio.sfx('goddess');
    this.heartRainTimer = 3.5;

    const finishEv = (reply, lp) => {
      st.lp = clamp(st.lp + lp, 0, 700);
      this.heartRainTimer = 4.2;
      this.audio.sfx('heart');
      this.startDialogue([
        { npc: npcId, text: reply },
        { text: `✨ 【${ev.title}】完成！（好感度 +${lp}）` },
      ], () => {
        if (isSunsetBeach) {
          this.state.map = ret.map;
          this.state.px = ret.px;
          this.state.py = ret.py;
          this.state.dir = ret.dir;
          this.cutscenePartner = null;
          this.sceneTint = null;
          this.particles = [];
          this._syncActiveNpcs();
        }
        this.saveGame(true);
      });
    };

    const pages = [{ text: `💖 觸發特別劇情：【${ev.title}】` }];
    for (let i = 0; i < ev.intro.length - 1; i++) {
      pages.push({ npc: npcId, text: ev.intro[i] });
    }
    pages.push({
      npc: npcId,
      text: ev.intro[ev.intro.length - 1],
      choices: ev.choices.map((ch) => ({ label: ch.label, onSelect: () => finishEv(ch.reply, ch.lp) })),
    });
    this.startDialogue(pages);
  }

  _giveGiftToNpc(npcId, isBday) {
    const def = NPCS[npcId];
    const st = this.state.npcs[npcId];
    const held = this.getHeldItem();
    if (!held) return;
    if (st.giftedToday) {
      this.startDialogue([{ npc: npcId, text: '今天已經收過你的禮物囉，謝謝你的心意！（按 E 可切換成空手對話）' }]);
      return;
    }
    const itemId = held.id;
    const itemDef = ITEMS[itemId];
    this.removeItem(itemId, 1);
    st.giftedToday = true;

    let delta = 18;
    let line = def.lines.neutral || '謝謝你！';
    let emote = '♪';
    if (def.love.includes(itemId)) { delta = 60; line = def.lines.love; emote = '♥'; this.audio.sfx('heart'); }
    else if (def.like.includes(itemId)) { delta = 35; line = def.lines.like; emote = '♪'; this.audio.sfx('heart'); }
    else if (def.dislike.includes(itemId)) { delta = -15; line = def.lines.dislike; emote = '💦'; this.audio.sfx('error'); }
    else this.audio.sfx('pickup');

    if (isBday && delta > 0) {
      delta *= 3;
      line = `今天是我的生日！謝謝你記得，還送我「${itemDef.name}」♡\n` + line;
    }
    const oldH = getHeartInfo(st.lp).name;
    st.lp = clamp(st.lp + delta, 0, 700);
    const newH = getHeartInfo(st.lp).name;

    const ent = this.activeNpcs.find((n) => n.id === npcId);
    if (ent) this.addEmote(ent.x, ent.y - 20, emote, emote === '♥' ? '#ff4070' : '#ffe066');

    const pages = [{ npc: npcId, text: line }];
    if (def.marriageable && oldH !== newH && delta > 0) {
      pages.push({ text: `${def.name} 的好感度上升到了「${newH}」♥！` });
    }
    this.startDialogue(pages);
  }

  // ===== Fishing Minigame =====
  _startFishing(tx, ty) {
    if (!this.spendStamina(2)) return;
    this.mode = 'fishing';
    this.audio.sfx('water');
    this.fishing = {
      bx: tx * TILE + 8,
      by: ty * TILE + 8,
      phase: 'wait', // wait, bite
      timer: 1.4 + Math.random() * 2.8,
      castTimer: 0.28,
    };
    this.spawnBurst(this.fishing.bx, this.fishing.by, '#a8e6ff', 7);
    this.ui.syncFishing(this.fishing);
  }

  _fishingAction() {
    if (!this.fishing) return;
    if (this.fishing.phase === 'bite') {
      const r = Math.random();
      let loot = 'fish_s';
      if (this.state.map === 'beach') {
        if (this.state.season === 2 && r < 0.06) loot = 'fish_fossil';
        else if (this.state.season === 1 && r < 0.08) loot = 'pirate_treasure';
        else if (r < 0.20) loot = 'tuna';
        else if (r < 0.48) loot = 'sea_bream';
        else if (r < 0.84) loot = 'squid';
        else loot = 'boot';
      } else {
        if (this.state.season === 1 && r < 0.06) loot = 'pirate_treasure';
        else if (r < 0.16) loot = 'fish_l';
        else if (r < 0.44) loot = 'fish_m';
        else if (r < 0.85) loot = 'fish_s';
        else loot = 'boot';
      }
      this.audio.sfx(loot === 'boot' ? 'error' : 'heart');
      this.spawnBurst(this.fishing.bx, this.fishing.by, '#ffffff', 12);
      if (this.addItem(loot, 1)) {
        if (loot !== 'boot') this.state.fishCaught += 1;
        this.toast(`釣到了「${ITEMS[loot].name}」！`);
      }
    } else {
      this.toast('太早拉竿了，魚還沒咬鉤！');
    }
    const fbx = this.fishing.bx, fby = this.fishing.by;
    this.fishing = null;
    this.mode = 'playing';
    this._startSwing('fishing_rod', 0.26, [{ tx: Math.floor(fbx / TILE), ty: Math.floor(fby / TILE) }], 0, false);
    this.ui.syncFishing(null);
    this.ui.syncHUD();
  }

  // ===== Festivals =====
  getActiveFestival() {
    if (!this.state) return null;
    const f = FESTIVALS.find((x) => x.season === this.state.season && x.day === this.state.day);
    if (!f) return null;
    if (f.id === 'starry_night' || f.id === 'fireworks') {
      return this.state.minutes >= 1080 && this.state.minutes <= 1320 ? f : null;
    }
    return this.state.minutes >= 600 && this.state.minutes <= 1080 ? f : null;
  }

  _triggerFestival(fest) {
    const key = `${this.state.year}_${fest.id}`;
    if (fest.id === 'spring_fest') {
      this.state.festivalAttended[key] = true;
      for (const id of Object.keys(this.state.npcs)) {
        this.state.npcs[id].lp = clamp(this.state.npcs[id].lp + 35, 0, 700);
      }
      this.audio.sfx('goddess');
      this.startDialogue([
        { npc: 'thomas', text: '各位！「春之花見祭」正式開始！在漫天櫻花下盡情享受吧！' },
        { text: '你和翠石鎮的大家在玫瑰廣場賞櫻、分享點心，度過了愉快的下午！\n（全體住民好感度大幅上升！）' },
      ], () => {
        this.state.minutes = Math.max(this.state.minutes, 1080);
      });
    } else if (fest.id === 'chicken_fest') {
      const hens = this.state.animals.filter((a) => a.type === 'chicken');
      if (!hens.length) {
        this.startDialogue([{ npc: 'thomas', text: '今天是「鬥雞祭」！可惜你的雞舍裡還沒有成年母雞可以出賽。明年再來吧！' }]);
        return;
      }
      const best = hens.sort((a, b) => b.hearts - a.hearts)[0];
      this.startDialogue([{
        npc: 'thomas',
        text: `歡迎參加「鬥雞祭」！要派愛雞「${best.name}」（${Math.floor(best.hearts)}♥）出戰嗎？`,
        choices: [
          { label: '出戰！', onSelect: () => this._startChickenBattle(best, key) },
          { label: '再看看', onSelect: () => {} },
        ],
      }]);
    } else if (fest.id === 'harvest_fest') {
      const held = this.getHeldItem();
      if (!held || !ITEMS[held.id]) {
        this.startDialogue([{ npc: 'thomas', text: '「收穫祭」大湯鍋滾燙出爐！請先在手上拿一項食材（按 E 切換），再回來投入鍋裡吧！' }]);
        return;
      }
      const itemId = held.id;
      const def = ITEMS[itemId];
      this.startDialogue([{
        npc: 'thomas',
        text: `要把「${def.name}」投入收穫祭大湯鍋嗎？`,
        choices: [
          {
            label: '放進去！',
            onSelect: () => {
              this.removeItem(itemId, 1);
              this.state.festivalAttended[key] = true;
              if (itemId === 'poison_mushroom' || itemId === 'boot') {
                this.audio.sfx('error');
                for (const id of Object.keys(this.state.npcs)) this.state.npcs[id].lp = clamp(this.state.npcs[id].lp - 15, 0, 700);
                this.startDialogue([
                  { npc: 'thomas', text: '咕嘟…唔啊啊啊！！這是什麼神秘的暗黑湯頭！？全場都暈倒啦！！' },
                  { text: '（經典牧場物語名場面！下次還是放新鮮蔬菜或松茸吧…）' },
                ]);
              } else {
                const bonus = (def.sell || 50) >= 120 ? 60 : 35;
                for (const id of Object.keys(this.state.npcs)) this.state.npcs[id].lp = clamp(this.state.npcs[id].lp + bonus, 0, 700);
                this.audio.sfx('goddess');
                this.startDialogue([
                  { npc: 'thomas', text: '喔呵呵呵！！太美味了！大家的笑容簡直比秋天的太陽還要燦爛！' },
                  { text: `（收穫祭大成功！全體住民好感度 +${bonus}！）` },
                ]);
              }
            },
          },
          { label: '換一個', onSelect: () => {} },
        ],
      }]);
    } else if (fest.id === 'fireworks') {
      const candidates = [...ROMANCE_IDS].sort((a, b) => this.state.npcs[b].lp - this.state.npcs[a].lp);
      const choices = candidates.map((cid) => ({
        label: `${NPCS[cid].name}${this.state.spouse === cid ? ' 💍' : this.state.partner === cid ? ' 💕' : ''}`,
        onSelect: () => {
          this.state.festivalAttended[key] = true;
          this.state.npcs[cid].lp = clamp(this.state.npcs[cid].lp + 80, 0, 700);
          this.state.px = 13 * TILE + 8;
          this.state.py = 14 * TILE + 8;
          this.state.dir = 'down';
          this.cutscenePartner = { id: cid, x: 14 * TILE + 4, y: 14 * TILE + 8, dir: 'down' };
          this.sceneTint = 'night';
          this.fireworksTimer = 11;
          this.heartRainTimer = 5;
          this.audio.sfx('goddess');
          this.startDialogue([
            { text: '（蹦——！蹦——！五彩繽紛的大煙火在翠石海灘的夜空與海面上綻放！）' },
            { npc: cid, text: `哇啊…倒映在海面上的煙火好美！能和 ${this.state.playerName} 並肩一起看，我永遠不會忘記這個夏夜♡` },
            { text: `🎆（和 ${NPCS[cid].name} 共度了浪漫的海邊煙火大會！好感度 +80！）` },
          ], () => {
            this.cutscenePartner = null;
            this.sceneTint = null;
            this.state.minutes = Math.max(this.state.minutes, 1320);
          });
        },
      }));
      this.startDialogue([{ text: '「海邊煙火大會」即將開始！要邀請哪一位夥伴一起在碼頭上看煙火呢？', choices }]);
    } else if (fest.id === 'starry_night') {
      this.state.festivalAttended[key] = true;
      const partner = this.state.spouse || this.state.partner || [...ROMANCE_IDS].sort((a, b) => this.state.npcs[b].lp - this.state.npcs[a].lp)[0];
      this.state.npcs[partner].lp = clamp(this.state.npcs[partner].lp + 55, 0, 700);
      this.audio.sfx('goddess');
      this.startDialogue([
        { npc: partner, text: `哇，下雪的星夜好美喔…能和 ${this.state.playerName} 一起仰望星空，真是今年最棒的回憶♡` },
        { text: `（和 ${NPCS[partner].name} 度過了浪漫的星夜祭！好感度大幅提升！）` },
      ]);
    }
  }

  _startChickenBattle(chicken, key) {
    this.mode = 'festival';
    this.festivalGame = { chicken, key, pos: 50, foePower: 17 - Math.min(8, chicken.hearts * 0.8) };
    this.ui.openChickenFestival(chicken);
  }

  cheerChicken() {
    if (!this.festivalGame || this.mode !== 'festival') return;
    this.festivalGame.pos += 6.2 + this.festivalGame.chicken.hearts * 0.25;
    this.audio.sfx('chicken');
  }

  // ===== Shop, Ranch, Blacksmith, Kitchen =====
  buyItem(itemId, qty = 1) {
    const def = ITEMS[itemId];
    if (!def || !def.buy) return false;
    const cost = def.buy * qty;
    if (this.state.gold < cost) {
      this.toast('金幣不足！');
      this.audio.sfx('error');
      return false;
    }
    if (!this.addItem(itemId, qty)) return false;
    this.state.gold -= cost;
    this.audio.sfx('coin');
    this.toast(`購買了 ${def.name} ×${qty}！`);
    this.ui.syncHUD();
    return true;
  }

  buyBagUpgrade() {
    if (this.state.bagSize >= 24) return false;
    const cost = 1200;
    if (this.state.gold < cost) { this.toast('金幣不足！'); this.audio.sfx('error'); return false; }
    this.state.gold -= cost;
    this.state.bagSize = 24;
    this.audio.sfx('heart');
    this.toast('背包升級為 24 格大背包！');
    this.ui.syncHUD();
    return true;
  }

  buyTool(toolId) {
    const def = TOOLS[toolId];
    const st = this.state.tools[toolId];
    if (!def || !def.buy || st.owned) return false;
    if (this.state.gold < def.buy) { this.toast('金幣不足！'); this.audio.sfx('error'); return false; }
    this.state.gold -= def.buy;
    st.owned = true;
    this.audio.sfx('coin');
    this.toast(`獲得了「${def.name}」！`);
    this.ui.syncHUD();
    return true;
  }

  upgradeTool(toolId) {
    const st = this.state.tools[toolId];
    const req = UPGRADE_REQS[st.level + 1];
    if (!req) return false;
    if (this.state.gold < req.gold) { this.toast('金幣不足！'); this.audio.sfx('error'); return false; }
    if (this.countItem(req.ore) < req.oreCount) {
      this.toast(`需要 ${ITEMS[req.ore].name} ×${req.oreCount}！`);
      this.audio.sfx('error');
      return false;
    }
    this.state.gold -= req.gold;
    this.removeItem(req.ore, req.oreCount);
    st.level += 1;
    if (toolId === 'watering_can') st.water = TOOLS.watering_can.maxWater[st.level];
    this.audio.sfx('goddess');
    this.toast(`叮噹！${TOOLS[toolId].name}已鍛造升級為「${TOOL_TIERS[st.level]}${TOOLS[toolId].name}」！（長按 Z 蓄力）`);
    this.ui.syncHUD();
    return true;
  }

  buyAnimal(type) {
    const info = ANIMAL_PRICES[type];
    const isCoop = type === 'chicken';
    const targetMap = isCoop ? 'coop' : 'barn';
    const count = this.state.animals.filter((a) => a.map === targetMap).length;
    if (count >= 4) {
      this.toast(isCoop ? '雞舍已經住滿 4 隻雞了！' : '動物小屋已經住滿 4 隻動物了！');
      this.audio.sfx('error');
      return false;
    }
    if (this.state.gold < info.price) {
      this.toast('金幣不足！');
      this.audio.sfx('error');
      return false;
    }
    const defaultNames = {
      chicken: ['小花', '布丁', '波波', '糰子'],
      cow: ['哞哞', '牛奶糖', '雪球', '斑斑'],
      sheep: ['咩咩', '棉花糖', '雲朵', '毛毛'],
    }[type];
    const name = defaultNames[count % defaultNames.length];
    this.state.gold -= info.price;
    this.state.animals.push({
      id: `${type}_${Date.now()}`,
      type, name, map: targetMap,
      x: (3 + count * 1.5) * TILE,
      y: 5 * TILE,
      hearts: 0, fedToday: false, petToday: false, brushedToday: false,
      producedToday: false, woolDays: 0, sick: false, daysHungry: 0,
      champion: false, ageDays: 10, vx: 0, vy: 0, timer: 1.5,
    });
    this.audio.sfx(type);
    this.toast(`歡迎「${name}」加入${isCoop ? '雞舍' : '動物小屋'}！`);
    this.ui.syncHUD();
    return true;
  }

  canCook(recipe) {
    for (const ing of recipe.ingredients) {
      if (ing.id && this.countItem(ing.id) < ing.qty) return false;
      if (ing.any) {
        const total = ing.any.reduce((s, id) => s + this.countItem(id), 0);
        if (total < ing.qty) return false;
      }
    }
    return true;
  }

  cookRecipe(recipe) {
    if (!this.canCook(recipe)) { this.toast('食材不足！'); this.audio.sfx('error'); return false; }
    for (const ing of recipe.ingredients) {
      if (ing.id) this.removeItem(ing.id, ing.qty);
      else if (ing.any) {
        let need = ing.qty;
        for (const id of ing.any) {
          const have = this.countItem(id);
          if (have > 0 && need > 0) {
            const take = Math.min(have, need);
            this.removeItem(id, take);
            need -= take;
          }
        }
      }
    }
    this.addItem(recipe.id, 1);
    this.state.recipesCooked += 1;
    this.audio.sfx('heart');
    this.toast(`料理完成！獲得「${ITEMS[recipe.id].name}」！`);
    this.ui.syncHUD();
    return true;
  }

  // ===== Daily Rollover =====
  _rollWeather(season) {
    const r = Math.random();
    if (season === 3) return r < 0.35 ? WEATHER.SNOW : r < 0.42 ? WEATHER.STORM : WEATHER.SUNNY;
    if (season === 1) return r < 0.18 ? WEATHER.RAIN : r < 0.25 ? WEATHER.STORM : WEATHER.SUNNY;
    return r < 0.24 ? WEATHER.RAIN : WEATHER.SUNNY;
  }

  _spawnDailyForage() {
    const pool = [
      ['bamboo', 'blue_grass', 'moondrop', 'moondrop'], // Spring
      ['red_grass', 'wild_grape', 'pink_cat', 'pink_cat'], // Summer
      ['mushroom', 'matsutake', 'chestnut', 'poison_mushroom'], // Autumn
      ['white_grass', 'white_grass', 'blue_grass'], // Winter
    ][this.state.season];
    const spots = this.maps.hill.forageSpots;
    this.state.forage = [];
    for (const [x, y] of spots) {
      if (Math.random() < 0.48) {
        this.state.forage.push({ x, y, id: pool[Math.floor(Math.random() * pool.length)] });
      }
    }
  }

  _spawnBeachForage() {
    const pool = this.state.season === 0
      ? ['shell_pink', 'shell_blue', 'seaweed', 'seaweed']
      : ['shell_pink', 'shell_blue', 'starfish', 'shell_pink'];
    const spots = this.maps.beach.forageSpots;
    this.state.beachForage = [];
    for (const [x, y] of spots) {
      if (Math.random() < 0.52) {
        this.state.beachForage.push({ x, y, id: pool[Math.floor(Math.random() * pool.length)] });
      }
    }
  }

  _collectShipment(silent = false) {
    if (this.state.shippedToday > 0) {
      const amt = this.state.shippedToday;
      this.state.gold += amt;
      this.state.totalEarned += amt;
      this.state.shippedToday = 0;
      this.state.shippedItemsToday = 0;
      if (!silent) {
        this.audio.sfx('coin');
        this.toast(`薩克收走了出貨箱！入帳 +${amt.toLocaleString()} G`);
      }
      return amt;
    }
    return 0;
  }

  advanceDay(fromCollapse = false) {
    const s = this.state;
    const prevLabel = `第 ${s.year} 年 ${SEASON_NAMES[s.season]} ${s.day} 日 (${WEEKDAYS[getWeekday(s.season, s.day)]})`;
    const lateShip = this._collectShipment(true);
    const summary = [];
    if (lateShip > 0) summary.push(`📦 夜間結算出貨收入：+${lateShip.toLocaleString()} G`);

    // Next date
    let seasonChanged = false;
    s.day += 1;
    if (s.day > DAYS_PER_SEASON) {
      s.day = 1;
      s.season += 1;
      seasonChanged = true;
      if (s.season >= 4) {
        s.season = 0;
        s.year += 1;
      }
    }
    s.minutes = 360; // AM 6:00
    s.weather = s.tomorrowWeather;
    s.tomorrowWeather = this._rollWeather(s.season);
    s.shipCollectedToday = false;
    s.goddessOfferedToday = false;
    s.honeyPickedToday = false;
    s.tvWatched = false;

    // Recover stamina & fatigue
    if (!fromCollapse) {
      s.stamina = s.maxStamina;
      s.fatigue = Math.max(0, s.fatigue - 55);
    }

    // Crops grow!
    let grownCount = 0;
    let wiltedCount = 0;
    const autoWater = s.weather === WEATHER.RAIN || s.weather === WEATHER.STORM;
    for (const cell of Object.values(s.farmTiles)) {
      if (cell.crop) {
        const def = CROPS[cell.crop.id];
        if (seasonChanged && def.season !== s.season) {
          cell.crop.wilted = true;
          wiltedCount++;
        } else if (!cell.crop.wilted && cell.watered) {
          cell.crop.days = Math.min(def.days, cell.crop.days + 1);
          if (cell.crop.days === def.days) grownCount++;
        }
      }
      if (cell.tilled) {
        cell.watered = autoWater;
      }
    }
    if (grownCount > 0) summary.push(`🌱 有 ${grownCount} 格作物成熟可以採收了！`);
    if (wiltedCount > 0) summary.push(`🍂 換季了，${wiltedCount} 格上季作物枯萎了（可用鐮刀割除）。`);
    if (seasonChanged) summary.push(`✨ 迎接新季節：${SEASON_NAMES[s.season]}季！雜貨店已上架當季種子！`);
    if (autoWater) summary.push(`🌧️ 今天早晨是${WEATHER_NAMES[s.weather]}，田地已自動澆濕！`);

    // Incubator
    if (s.incubator) {
      s.incubator.daysLeft -= 1;
      if (s.incubator.daysLeft <= 0) {
        s.incubator = null;
        if (s.animals.filter((a) => a.map === 'coop').length < 4) {
          const idx = s.animals.filter((a) => a.map === 'coop').length;
          const cname = ['小黃', '啾啾', '蛋黃', '皮皮'][idx % 4];
          s.animals.push({
            id: `chick_${Date.now()}`, type: 'chick', name: cname, map: 'coop',
            x: 3 * TILE, y: 6 * TILE, hearts: 1, fedToday: false, petToday: false,
            brushedToday: false, producedToday: false, woolDays: 0, sick: false,
            daysHungry: 0, champion: false, ageDays: 0, vx: 0, vy: 0, timer: 1,
          });
          summary.push(`🐣 恭喜！孵化箱孵出了可愛的小雞「${cname}」！`);
        }
      }
    }

    // Animals eat from troughs & produce eggs!
    let eggsLaid = 0;
    for (const a of s.animals) {
      const troughs = a.map === 'coop' ? s.coopTroughs : s.barnTroughs;
      const ti = troughs.indexOf(true);
      if (ti >= 0) {
        troughs[ti] = false;
        a.daysHungry = 0;
        a.fedToday = true;
      } else {
        a.daysHungry += 1;
        a.fedToday = false;
        a.hearts = Math.max(0, a.hearts - 0.5);
        if (a.daysHungry >= 3) a.sick = true;
      }
      a.ageDays += 1;
      if (a.type === 'chick' && a.ageDays >= 3) {
        a.type = 'chicken';
        summary.push(`🐔 小雞「${a.name}」長大成母雞了！`);
      }
      if (a.type === 'chicken' && a.fedToday && !a.sick && s.coopEggs.length < 4) {
        const eggId = a.champion ? 'egg_g' : a.hearts >= 7 ? 'egg_l' : a.hearts >= 3 ? 'egg_m' : 'egg_s';
        s.coopEggs.push({ x: 3 + s.coopEggs.length * 1.5, y: 4 + (s.coopEggs.length % 2), id: eggId });
        eggsLaid++;
      }
      if (a.type === 'sheep' && a.woolDays > 0) a.woolDays -= 1;
      a.petToday = false;
      a.brushedToday = false;
      a.producedToday = false;
    }
    if (eggsLaid > 0) summary.push(`🥚 雞舍的母雞下了 ${eggsLaid} 顆新鮮雞蛋！`);

    // Dog & NPC daily reset
    s.dog.petToday = false;
    s.dog.angryTimer = 0;
    s.dog.hitFlash = 0;
    s.dog.barkCooldown = 0;
    s.dog.x = 7.5 * TILE;
    s.dog.y = 7.2 * TILE;
    s.dog.vx = 0;
    s.dog.vy = 0;
    s.spouseBentoToday = false;
    s.beachRestedToday = false;
    for (const st of Object.values(s.npcs)) {
      st.talkedToday = false;
      st.giftedToday = false;
      st.datedToday = false;
      st.huggedToday = false;
    }

    // Check upcoming festival letter
    const todayFest = FESTIVALS.find((f) => f.season === s.season && f.day === s.day);
    if (todayFest) {
      summary.push(`🎉 今天是「${todayFest.name}」！別忘了去${todayFest.id === 'fireworks' ? '翠石海灘碼頭' : '翠石鎮廣場'}參加！`);
    }

    // Refresh forage
    this._spawnDailyForage();
    this._spawnBeachForage();

    // Wake up in farmhouse
    s.map = 'house';
    s.px = 7 * TILE + 8;
    s.py = 3 * TILE + 8;
    s.dir = 'down';
    this._syncActiveNpcs();

    if (!summary.length) summary.push('平靜而美好的一天過去了。體力已恢復滿滿！');
    summary.push(`💰 目前所持金：${s.gold.toLocaleString()} G`);
    summary.push(`☀ 今日天氣：${WEATHER_NAMES[s.weather]}`);

    this.saveGame(true);
    this.mode = 'sleep';
    this.ui.openSleepOverlay(prevLabel, summary);
  }

  finishWakeUp() {
    this.mode = 'playing';
    this.audio.sfx('rooster');
    this._updateBGM();
    this.ui.syncHUD();
  }

  // ===== Map Warp & Collision =====
  isSolid(tx, ty) {
    const map = this.getCurrentMap();
    if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return true;
    const g = map.ground[ty][tx];
    if (g === 'wall' || g === 'mine_wall' || g === 'water' || g === 'goddess_water' || g === 'ocean' || g === 'cliff') return true;
    for (const r of map.solid) {
      if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) return true;
    }
    if (this.state.map === 'farm') {
      const cell = this.state.farmTiles[`${tx},${ty}`];
      if (cell && cell.debris && cell.debris !== 'weed') return true;
      if (cell && cell.crop && !cell.crop.wilted && CROPS[cell.crop.id].tall && cell.crop.days >= 2) return true;
    }
    if (this.state.map === 'mine') {
      const cell = this.mineTiles[`${tx},${ty}`];
      if (cell && cell.rock) return true;
    }
    return false;
  }

  _canStand(px, py) {
    const r = 4.2;
    const pts = [
      [px - r, py - 2],
      [px + r, py - 2],
      [px - r, py + 4],
      [px + r, py + 4],
    ];
    for (const [x, y] of pts) {
      if (this.isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) return false;
    }
    return true;
  }

  _warpTo(to, tx, ty, dir, enterMine = false) {
    if (this.fadeDir !== 0) return;
    this.audio.sfx('door');
    this.fadeDir = 1;
    this.fadeCb = () => {
      if (enterMine) {
        this.enterMine(1);
      } else {
        this.state.map = to;
        this.state.px = tx * TILE + 8;
        this.state.py = ty * TILE + 8;
        this.state.dir = dir || this.state.dir;
        this.particles = [];
        this.floats = [];
        this.emotes = [];
        this._syncActiveNpcs();
        this._updateBGM();
      }
      this.ui.syncHUD();
      this.fadeDir = -1;
    };
  }

  // ===== Context Action Hint =====
  getActionHint() {
    if (this.mode !== 'playing' || !this.state) return '';
    const map = this.getCurrentMap();
    const { tx, ty } = this.getFacingTile();
    const npc = this._findFacingNpc();
    if (npc) {
      const held = this.getHeldItem();
      const def = NPCS[npc.id];
      if (held && held.id === 'preserved_flower' && def.marriageable) return `X 送永恆之花向${def.name}告白`;
      if (held && held.id === 'blue_feather' && def.marriageable) return `X 向${def.name}求婚`;
      if (def.shop && this.state.map === `shop_${def.shop}`) return `X 與${def.name}交易`;
      if (held) return `X 送 ${ITEMS[held.id].name} 給${def.name}`;
      if (def.marriageable && getNextHeartEvent(npc.id, this.state.npcs[npc.id])) return `X ✨ ${def.name}（愛情事件！）`;
      return def.marriageable ? `X 與${def.name}聊天／約會` : `X 與${def.name}對話`;
    }
    if (this.state.map === 'farm' && Math.hypot(this.state.px - this.state.dog.x, this.state.py - this.state.dog.y) < 22) {
      return (this.state.dog.angryTimer || 0) > 0
        ? `X 安撫生氣的${this.state.dogName}`
        : `X 摸摸${this.state.dogName}`;
    }
    const animal = this._findNearbyAnimal(22);
    if (animal) return `X 摸摸／照顧 ${animal.name}`;
    if (this.state.map === 'coop' && this.state.coopEggs.some((e) => Math.hypot(e.x * TILE + 8 - this.state.px, e.y * TILE + 8 - this.state.py) < 24)) {
      return 'X 撿起雞蛋';
    }
    if (this.state.map === 'hill' && this.state.forage.some((f) => Math.hypot(f.x * TILE + 8 - this.state.px, f.y * TILE + 8 - this.state.py) < 24)) {
      return 'X 採集山菜／花朵';
    }
    if (this.state.map === 'beach' && this.state.beachForage.some((f) => Math.hypot(f.x * TILE + 8 - this.state.px, f.y * TILE + 8 - this.state.py) < 24)) {
      return 'X 撿起海邊貝殼／海星';
    }
    const fest = this.getActiveFestival();
    if (fest && !this.state.festivalAttended[`${this.state.year}_${fest.id}`]) {
      if (fest.id === 'fireworks' && this.state.map === 'beach' && Math.hypot(this.state.px - 13.5 * TILE, this.state.py - 13.5 * TILE) < 48) {
        return `X 參加「${fest.name}」🎆`;
      }
      if (fest.id !== 'fireworks' && this.state.map === 'town' && Math.hypot(this.state.px - 14.5 * TILE, this.state.py - 12.5 * TILE) < 42) {
        return `X 參加「${fest.name}」！`;
      }
    }
    const hit = this._findInteractable(map, tx, ty) || this._findInteractable(map, Math.floor(this.state.px / TILE), Math.floor(this.state.py / TILE));
    if (hit && hit.label) return `X ${hit.label}`;
    if (this.state.map === 'farm') {
      const cell = this.state.farmTiles[`${tx},${ty}`] || this.state.farmTiles[`${Math.floor(this.state.px / TILE)},${Math.floor(this.state.py / TILE)}`];
      if (cell && cell.crop && !cell.crop.wilted && cell.crop.days >= CROPS[cell.crop.id].days) {
        return `X 採收 ${CROPS[cell.crop.id].name}`;
      }
      const held = this.getHeldItem();
      if (held && held.id.startsWith('seed_')) {
        const hasSpot = this.getSeedPreviewTiles().some((t) => {
          const c = this.state.farmTiles[`${t.tx},${t.ty}`];
          return c && c.tilled && !c.crop && !c.debris;
        });
        if (hasSpot) return `X 播種 3×3 ${ITEMS[held.id].name}`;
      }
    }
    return '';
  }

  // ===== Main Update Loop =====
  update(dt) {
    const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05);
    this.time += step;

    // Fade transition
    if (this.fadeDir === 1) {
      this.fade = Math.min(1, this.fade + step * 5.2);
      if (this.fade >= 1 && this.fadeCb) {
        const cb = this.fadeCb;
        this.fadeCb = null;
        cb();
      }
      return;
    } else if (this.fadeDir === -1) {
      this.fade = Math.max(0, this.fade - step * 5.2);
      if (this.fade <= 0) this.fadeDir = 0;
    }

    // Update ambient weather/petals
    this._updateAmbient(step);

    if (this.mode === 'title') return;

    // Particles, floats, emotes
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += p.g * step;
      p.t -= step;
      if (p.t <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 18 * step;
      f.t -= step;
      if (f.t <= 0) this.floats.splice(i, 1);
    }
    for (let i = this.emotes.length - 1; i >= 0; i--) {
      this.emotes[i].t -= step;
      if (this.emotes[i].t <= 0) this.emotes.splice(i, 1);
    }
    if (this.goddessShowTimer > 0) this.goddessShowTimer -= step;
    if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - step);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - step);

    // Heart rain FX (confession, dates, heart events, wedding)
    if (this.heartRainTimer > 0) {
      this.heartRainTimer -= step;
      if (Math.random() < 0.45) {
        this.heartRain.push({
          x: Math.random() * 768,
          y: 440,
          vx: (Math.random() - 0.5) * 28,
          vy: -(55 + Math.random() * 55),
          size: 12 + Math.random() * 10,
          color: ['#ff4d79', '#ff85a2', '#ff2e63', '#ffb3c6'][Math.floor(Math.random() * 4)],
          t: 2.6 + Math.random() * 1.4,
        });
      }
    }
    for (let i = this.heartRain.length - 1; i >= 0; i--) {
      const h = this.heartRain[i];
      h.x += h.vx * step; h.y += h.vy * step; h.t -= step;
      if (h.t <= 0 || h.y < -24) this.heartRain.splice(i, 1);
    }

    // Fireworks FX (Summer 24 Fireworks Festival, Confession, Wedding)
    if (this.fireworksTimer > 0) {
      this.fireworksTimer -= step;
      this.fireworkCooldown -= step;
      if (this.fireworkCooldown <= 0) {
        this.fireworkCooldown = 0.55 + Math.random() * 0.45;
        const cx = 110 + Math.random() * 548;
        const cy = 60 + Math.random() * 150;
        const palette = [['#ff5978','#ffd166','#ffffff'],['#5ce1e6','#7b68ee','#ffffff'],['#ffe066','#ff8c42','#fff4b8'],['#80ed99','#38b000','#ffffff']][Math.floor(Math.random() * 4)];
        for (let i = 0; i < 24; i++) {
          const a = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.15;
          const sp = 55 + Math.random() * 95;
          this.fireworkSparks.push({
            x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            color: palette[i % palette.length], t: 0.9 + Math.random() * 0.45,
          });
        }
      }
    }
    for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
      const sp = this.fireworkSparks[i];
      sp.x += sp.vx * step; sp.y += sp.vy * step; sp.vy += 42 * step; sp.t -= step;
      if (sp.t <= 0) this.fireworkSparks.splice(i, 1);
    }

    // Fishing update
    if (this.mode === 'fishing' && this.fishing) {
      if (this.fishing.castTimer > 0) this.fishing.castTimer = Math.max(0, this.fishing.castTimer - step);
      this.fishing.timer -= step;
      if (this.fishing.phase === 'wait' && this.fishing.timer <= 0) {
        this.fishing.phase = 'bite';
        this.fishing.timer = 1.35;
        this.audio.sfx('bite');
        this.spawnBurst(this.fishing.bx, this.fishing.by, '#ffffff', 10);
        this.ui.syncFishing(this.fishing);
      } else if (this.fishing.phase === 'bite' && this.fishing.timer <= 0) {
        this.toast('魚兒跑掉了！');
        this.fishing = null;
        this.mode = 'playing';
        this.ui.syncFishing(null);
      }
      return;
    }

    // Chicken festival update
    if (this.mode === 'festival' && this.festivalGame) {
      const fg = this.festivalGame;
      fg.pos -= fg.foePower * step;
      this.ui.syncChickenFestival(fg.pos);
      if (fg.pos >= 100 || fg.pos <= 0) {
        const won = fg.pos >= 100;
        this.state.festivalAttended[fg.key] = true;
        this.festivalGame = null;
        this.ui.closeChickenFestival();
        if (won) {
          fg.chicken.champion = true;
          this.state.gold += 500;
          for (const id of Object.keys(this.state.npcs)) this.state.npcs[id].lp = clamp(this.state.npcs[id].lp + 45, 0, 700);
          this.audio.sfx('goddess');
          this.startDialogue([
            { npc: 'thomas', text: `優勝！！恭喜「${fg.chicken.name}」奪得鬥雞祭冠軍！！` },
            { text: `「${fg.chicken.name}」以後每天都會下珍貴的「黃金蛋」了！另外獲得獎金 500G！` },
          ]);
        } else {
          this.audio.sfx('error');
          this.startDialogue([{ npc: 'thomas', text: '好可惜！差一點點就贏了，明年多抱抱牠提升好感度再來挑戰吧！' }]);
        }
      }
      return;
    }

    if (this.mode !== 'playing') return;

    // In-game clock (paused indoors, classic FoMT!)
    if (!INDOOR_MAPS.has(this.state.map)) {
      this.timeAccum += step;
      if (this.timeAccum >= REAL_SEC_PER_10_MIN) {
        this.timeAccum -= REAL_SEC_PER_10_MIN;
        this.state.minutes += 10;
        // 5:00 PM Zack shipping collection!
        if (this.state.minutes >= 1020 && !this.state.shipCollectedToday) {
          this.state.shipCollectedToday = true;
          this._collectShipment(false);
        }
        // Midnight exhaustion
        if (this.state.minutes >= 1440) {
          this.toast('已經深夜 12 點了，睏得受不了…');
          this.advanceDay(false);
          return;
        }
        this._syncActiveNpcs();
        this.ui.syncHUD();
      }
    }

    // Tool charging
    if (this.charging) {
      const maxLv = this.state.tools[this.state.equippedTool]?.level || 0;
      if (maxLv > 0) {
        this.chargeTime += step;
        const nextLv = Math.min(maxLv, Math.floor(this.chargeTime / 0.42));
        if (nextLv > this.chargeLevel) {
          this.chargeLevel = nextLv;
          this.audio.sfx(nextLv === maxLv ? 'charge_max' : 'charge');
          this.spawnBurst(this.state.px, this.state.py - 8, nextLv === maxLv ? '#fff078' : '#ffb829', 6);
        }
      }
    }

    // Player movement
    if (this.swingTimer <= 0 && !this.charging) {
      let mx = 0, my = 0;
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.touchDir === 'left') mx -= 1;
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touchDir === 'right') mx += 1;
      if (this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.touchDir === 'up') my -= 1;
      if (this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.touchDir === 'down') my += 1;

      if (mx !== 0 || my !== 0) {
        const slow = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
        const spd = slow ? 48 : 86;
        const len = Math.hypot(mx, my);
        mx = (mx / len) * spd * step;
        my = (my / len) * spd * step;
        if (Math.abs(mx) > Math.abs(my)) this.state.dir = mx < 0 ? 'left' : 'right';
        else this.state.dir = my < 0 ? 'up' : 'down';

        if (this._canStand(this.state.px + mx, this.state.py)) this.state.px += mx;
        if (this._canStand(this.state.px, this.state.py + my)) this.state.py += my;
        this.isMoving = true;
      } else {
        this.isMoving = false;
      }
    } else {
      this.isMoving = false;
    }

    // Check warps
    const ptx = Math.floor(this.state.px / TILE);
    const pty = Math.floor(this.state.py / TILE);
    const map = this.getCurrentMap();
    const warp = map.warps.find((w) => w.x === ptx && w.y === pty);
    if (warp) {
      if (warp.shopGate) {
        const h = SHOP_HOURS[warp.shopGate];
        const dow = getWeekday(this.state.season, this.state.day);
        if (dow === h.closedDay || this.state.minutes < h.open || this.state.minutes >= h.close) {
          this.state.py += 10;
          this.toast(`現在非營業時間！（${h.label}）`);
          this.audio.sfx('error');
        } else {
          this._warpTo(warp.to, warp.tx, warp.ty, warp.dir);
        }
      } else {
        this._warpTo(warp.to, warp.tx, warp.ty, warp.dir, !!warp.enterMine);
      }
    }

    // Mine downward stairs check
    if (this.state.map === 'mine') {
      const mcell = this.mineTiles[`${ptx},${pty}`];
      if (mcell && mcell.stairs) {
        mcell.stairs = false;
        this.audio.sfx('door');
        this.enterMine(this.mineFloor + 1);
      }
    }

    // Hot spring soak recovery
    if (this.state.map === 'hill') {
      const hs = map.hotSpringRect;
      if (ptx >= hs.x1 && ptx <= hs.x2 && pty >= hs.y1 && pty <= hs.y2) {
        this.soakAccum += step;
        if (Math.random() < 0.14) {
          this.particles.push({
            x: this.state.px + (Math.random() - 0.5) * 14,
            y: this.state.py - 4,
            vx: (Math.random() - 0.5) * 6,
            vy: -12,
            g: 0,
            color: 'rgba(255,255,255,0.75)',
            size: 2,
            t: 0.7,
          });
        }
        if (this.soakAccum >= 0.45) {
          this.soakAccum = 0;
          if (this.state.stamina < this.state.maxStamina || this.state.fatigue > 0) {
            this.state.stamina = Math.min(this.state.maxStamina, this.state.stamina + 4);
            this.state.fatigue = Math.max(0, this.state.fatigue - 5);
            this.addFloat(this.state.px, this.state.py - 16, '♨回復', '#a8fff6');
            this.ui.syncHUD();
          }
        }
      }
    }

    // Chimney smoke & ambient animal wander
    if (this.state.map === 'farm' && Math.random() < 0.08) {
      this.particles.push({
        x: 8 * TILE + 79 + (Math.random() - 0.5) * 3,
        y: 2 * TILE,
        vx: 4 + Math.random() * 4,
        vy: -10 - Math.random() * 4,
        g: -1,
        color: 'rgba(255, 250, 240, 0.55)',
        size: 3,
        t: 1.4,
      });
    }
    this._updateAnimals(step);
    this.ui.syncFrame();
  }

  _updateAnimals(step) {
    const moveWander = (ent, minX, maxX, minY, maxY, spd) => {
      ent.timer -= step;
      if (ent.timer <= 0) {
        ent.timer = 1.2 + Math.random() * 2.5;
        if (Math.random() < 0.45) { ent.vx = 0; ent.vy = 0; }
        else {
          const a = Math.random() * Math.PI * 2;
          ent.vx = Math.cos(a) * spd;
          ent.vy = Math.sin(a) * spd;
          ent.dir = Math.abs(ent.vx) > Math.abs(ent.vy) ? (ent.vx < 0 ? 'left' : 'right') : (ent.vy < 0 ? 'up' : 'down');
        }
      }
      ent.x = clamp(ent.x + ent.vx * step, minX, maxX);
      ent.y = clamp(ent.y + ent.vy * step, minY, maxY);
    };
    if (this.state.map === 'farm') {
      this._updateDog(step, moveWander);
    }
    for (const a of this.state.animals) {
      if (a.map === this.state.map) {
        const maxX = a.map === 'coop' ? 9 * TILE : 11 * TILE;
        const maxY = a.map === 'coop' ? 7 * TILE : 8 * TILE;
        moveWander(a, 2 * TILE, maxX, 3.2 * TILE, maxY, a.type === 'cow' ? 12 : 16);
      }
    }
  }

  _steerDogAlong(d, targetAngle, spd, step) {
    const offsets = [0, 0.55, -0.55, 1.15, -1.15, 1.85, -1.85, 2.5, -2.5];
    const probe = Math.max(6, spd * step * 2.5);
    for (const off of offsets) {
      const a = targetAngle + off;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const nx = d.x + ux * spd * step;
      const ny = d.y + uy * spd * step;
      if (this._canDogStand(nx, ny) && this._canDogStand(d.x + ux * probe, d.y + uy * probe)) {
        d.x = nx;
        d.y = ny;
        d.vx = ux * spd;
        d.vy = uy * spd;
        d.dir = Math.abs(d.vx) > Math.abs(d.vy) ? (d.vx < 0 ? 'left' : 'right') : (d.vy < 0 ? 'up' : 'down');
        return true;
      }
    }
    // Fallback single-axis slide
    const ux = Math.cos(targetAngle);
    const uy = Math.sin(targetAngle);
    let moved = false;
    if (this._canDogStand(d.x + ux * spd * step, d.y)) { d.x += ux * spd * step; d.vx = ux * spd; moved = true; } else { d.vx = 0; }
    if (this._canDogStand(d.x, d.y + uy * spd * step)) { d.y += uy * spd * step; d.vy = uy * spd; moved = true; } else { d.vy = 0; }
    if (moved) {
      d.dir = Math.abs(d.vx) > Math.abs(d.vy) ? (d.vx < 0 ? 'left' : 'right') : (d.vy < 0 ? 'up' : 'down');
    }
    return moved;
  }

  _updateDog(step, moveWander) {
    const d = this.state.dog;
    if (!d) return;
    if ((d.hitFlash || 0) > 0) d.hitFlash = Math.max(0, d.hitFlash - step);
    if ((d.barkCooldown || 0) > 0) d.barkCooldown = Math.max(0, d.barkCooldown - step);

    if ((d.angryTimer || 0) > 0) {
      d.angryTimer = Math.max(0, d.angryTimer - step);
      const dx = d.x - this.state.px;
      const dy = d.y - this.state.py;
      const dist = Math.hypot(dx, dy);

      // Re-bark & bolt if player chases closely while dog is angry!
      if (dist < 54 && (d.barkCooldown || 0) <= 0) {
        d.barkCooldown = 2.0;
        d.angryTimer = Math.max(d.angryTimer, 4.2);
        this.audio.sfx('dog_angry');
        this.addEmote(d.x, d.y - 18, '💢', '#ff3b5c');
      }

      if (dist < 122 || d.angryTimer > 3.6) {
        const awayAngle = dist > 0.5 ? Math.atan2(dy, dx) : Math.atan2((DIR_VEC[this.state.dir] || DIR_VEC.down).dy, (DIR_VEC[this.state.dir] || DIR_VEC.down).dx);
        const spd = dist < 76 ? 112 : 84;
        const moved = this._steerDogAlong(d, awayAngle, spd, step);
        d.fleeDustTimer = (d.fleeDustTimer || 0) - step;
        if (moved && d.fleeDustTimer <= 0) {
          d.fleeDustTimer = 0.12;
          this.particles.push({
            x: d.x + (Math.random() - 0.5) * 6,
            y: d.y + 4,
            vx: -d.vx * 0.14 + (Math.random() - 0.5) * 8,
            vy: -12 - Math.random() * 8,
            g: 20,
            color: '#f2e4c8',
            size: 2.2,
            t: 0.36,
          });
        }
      } else {
        // Safe distance: catch breath & sulk angrily
        d.vx = 0;
        d.vy = 0;
      }
      return;
    }

    // Calmly trot back toward the cozy doghouse yard if it fled far away
    const inYard = d.x >= 6 * TILE && d.x <= 12 * TILE && d.y >= 7 * TILE && d.y <= 11 * TILE;
    if (!inYard) {
      const homeAngle = Math.atan2(8.4 * TILE - d.y, 8.8 * TILE - d.x);
      this._steerDogAlong(d, homeAngle, 38, step);
      return;
    }

    // Normal cozy yard wandering (obstacle-safe)
    const prevX = d.x, prevY = d.y;
    moveWander(d, 6 * TILE, 12 * TILE, 7 * TILE, 11 * TILE, 22);
    if (!this._canDogStand(d.x, d.y)) {
      d.x = prevX;
      d.y = prevY;
      d.vx = 0;
      d.vy = 0;
      d.timer = 0.25;
    }
  }

  _updateAmbient(step) {
    const w = this.state ? this.state.weather : WEATHER.SUNNY;
    const s = this.state ? this.state.season : 0;
    for (const a of this.ambient) {
      if (w === WEATHER.RAIN || w === WEATHER.STORM) {
        a.x -= 95 * step * a.s;
        a.y += 220 * step * a.s;
      } else if (w === WEATHER.SNOW || s === 3) {
        a.x += Math.sin(this.time * 1.5 + a.p) * 14 * step;
        a.y += 26 * step * a.s;
      } else if (s === 0 || s === 2) {
        a.x += (14 + Math.sin(this.time + a.p) * 10) * step;
        a.y += 16 * step * a.s;
      }
      if (a.y > 250) { a.y = -8; a.x = Math.random() * 440; }
      if (a.x < -10) a.x = 420;
      if (a.x > 430) a.x = -5;
    }
  }
}
