// ============================================================================
// GROW RPG · 成長星球 RPG DX (Classic 8-Panel Authentic EYEZMAZE Engine)
// 4 Full Endings:
//   1. True Hero Ending (Classic 2005 EYEZMAZE Order):
//      house -> tree -> castle -> water -> tower -> rock -> chest -> stairs (25,000 pts)
//   2. Secret Ending #2 — Dragon-Knight Sky Kingdom:
//      rock -> water -> tree -> house -> castle -> chest -> tower -> stairs (30,000 pts)
//   3. Secret Ending #3 — Astral Archmage Empire:
//      tower -> water -> tree -> chest -> rock -> house -> castle -> stairs (28,000 pts)
//   4. Secret Ending #4 — Moonlit Demon-Human Festival:
//      stairs -> house -> water -> tree -> chest -> rock -> castle -> tower (28,000 pts)
// ============================================================================

export const PANELS = [
  { id: 'house',  zh: '村莊',   en: 'HOUSE',  side: 'left',  maxLv: 5, angle: -0.42, hint: '勇者的起點！提供宿屋、道具店、鐵匠與聖職者夥伴' },
  { id: 'tree',   zh: '森林',   en: 'TREE',   side: 'left',  maxLv: 5, angle:  0.38, hint: '提供木材與果實，滿級化為能治癒全隊的世界樹' },
  { id: 'castle', zh: '城堡',   en: 'CASTLE', side: 'left',  maxLv: 5, angle: -1.22, hint: '王國防線與騎士團，為勇者鍛造神聖鎧甲與攻城支援' },
  { id: 'water',  zh: '河川',   en: 'WATER',  side: 'left',  maxLv: 5, angle:  1.15, hint: '灌溉森林、護城河與航海帆船，更能撲滅龍炎與魔火' },
  { id: 'tower',  zh: '魔法塔', en: 'TOWER',  side: 'right', maxLv: 5, angle: -1.88, hint: '大賢者法師加入隊伍，滿級發射星光審判魔導砲' },
  { id: 'rock',   zh: '岩山',   en: 'ROCK',   side: 'right', maxLv: 5, angle: -2.60, hint: '開採秘銀鍛造神兵，但深處沉睡著兇猛的赤紅巨龍！' },
  { id: 'chest',  zh: '寶箱',   en: 'CHEST',  side: 'right', maxLv: 4, angle:  2.80, hint: '封印著傳說聖劍「王者之劍」與神盾的黃金秘寶' },
  { id: 'stairs', zh: '階梯',   en: 'STAIRS', side: 'right', maxLv: 5, angle:  2.05, hint: '通往地底迷宮與魔王城的階梯！最終決戰的號角' },
];

export const PANEL_MAP = Object.fromEntries(PANELS.map((p) => [p.id, p]));
export const MAX_TOTAL_LV = PANELS.reduce((acc, p) => acc + p.maxLv, 0); // 39

export const TRUE_HERO_SEQ     = ['house',  'tree',  'castle', 'water', 'tower', 'rock',  'chest',  'stairs'];
export const DRAGON_KNIGHT_SEQ = ['rock',   'water', 'tree',   'house', 'castle','chest', 'tower',  'stairs'];
export const ARCHMAGE_STAR_SEQ = ['tower',  'water', 'tree',   'chest', 'rock',  'house', 'castle', 'stairs'];
export const DEMON_PACT_SEQ    = ['stairs', 'house', 'water',  'tree',  'chest', 'rock',  'castle', 'tower'];

export const ENDING_META = {
  true_hero: {
    id: 'true_hero',
    badge: '⚔️ TRUE ENDING · 原作完美真結局！',
    title: '傳說聖劍勇者 · 魔王討伐',
    short: '⚔️ 聖劍真結局',
    theme: 'meadow',
    rank: '評價 S 傳說勇者 · 25,000 pts',
    score: 25000,
    seq: TRUE_HERO_SEQ,
    accent: '#2f9e52',
    desc: '完美復刻 2005 EYEZMAZE 原作唯一真解法！8 大要素全數達 Lv.MAX，勇者集結法師與妖精夥伴、討伐赤紅巨龍、拔出黃金聖劍，最終聯合魔法塔與王國城堡一舉擊潰魔王城，世界迎來永恆和平！',
    clue: '經典王道順序：先建立「村莊 → 森林 → 城堡」穩固人類王國，引「河川」灌溉與航海，再建「魔法塔」後才喚醒「岩山」巨龍、開「寶箱」奪聖劍，最後開啟「階梯」決戰魔王！',
  },
  dragon_knight: {
    id: 'dragon_knight',
    badge: '🐉 SECRET ENDING #2 · 龍魂隱藏結局！',
    title: '蒼穹龍騎士與黃金飛龍王國',
    short: '🐉 龍騎士結局',
    theme: 'dragon',
    rank: '評價 S+ 龍魂傳說 · 30,000 pts',
    score: 30000,
    seq: DRAGON_KNIGHT_SEQ,
    accent: '#e06418',
    desc: '隱藏奇蹟路線！開局喚醒「岩山」後立刻以「河川」冷卻火山、用「森林」果實安撫赤龍，原本兇猛的紅龍竟化為與勇者締結契約的黃金守護飛龍！決戰時勇者御龍降臨，龍息一擊淨化魔王城！',
    clue: '隱藏提示：別等到最後才放岩山！試著以「岩山 → 河川 → 森林」開局馴服遠古巨龍，再依序建村莊、城堡、寶箱、魔法塔，最後迎戰魔王！',
  },
  archmage_star: {
    id: 'archmage_star',
    badge: '🔮 SECRET ENDING #3 · 星界魔導結局！',
    title: '星界大賢者 · 蒼穹魔導帝國',
    short: '🔮 星界魔導結局',
    theme: 'arcane',
    rank: '評價 S+ 星界至尊 · 28,000 pts',
    score: 28000,
    seq: ARCHMAGE_STAR_SEQ,
    accent: '#7c4dff',
    desc: '隱藏魔法文明路線！從「魔法塔」起手並以「河川」與「世界樹」灌注源源不絕的魔力，再直開「寶箱」喚醒星界法典！整顆星球化為水晶魔導星，勇者覺醒為星界大賢者，以超新星結界封印魔王！',
    clue: '隱藏提示：以「魔法塔 → 河川 → 森林 → 寶箱」四連魔力共鳴起手，再補上岩山、村莊、城堡，最後才開啟階梯發動星界封印！',
  },
  demon_pact: {
    id: 'demon_pact',
    badge: '😈 SECRET ENDING #4 · 魔王和解結局！',
    title: '月夜星光 · 人魔共存慶典王國',
    short: '😈 魔王和解結局',
    theme: 'demon',
    rank: '評價 S+ 奇蹟和解 · 28,000 pts',
    score: 28000,
    seq: DEMON_PACT_SEQ,
    accent: '#d83878',
    desc: '超反轉溫馨隱藏結局！第 1 回合就開啟「階梯」讓年幼的小魔王爬出地底，立刻用「村莊」麵包、「河川」清泉與「森林」果實款待他！魔王竟戴上慶典皇冠與勇者擊掌和解，全星球燃起魔導煙火大慶典！',
    clue: '隱藏提示：顛覆常識！第 1 回合直接放「階梯」，緊接著立刻用「村莊 → 河川 → 森林 → 寶箱」以愛感化小魔王，最後補齊岩山、城堡、魔法塔！',
  },
};

export const ENDING_KEYS = ['true_hero', 'dragon_knight', 'archmage_star', 'demon_pact'];

const LEVEL_NAMES = {
  house:  ['', '紅頂小屋', '雙屋宿店', '鐵匠村莊', '聖堂城鎮', '★ 勇者聖都'],
  tree:   ['', '嫩綠樹苗', '翠綠森林', '妖精果林', '聖樹神殿', '★ 黃金世界樹'],
  castle: ['', '石造哨堡', '護城要塞', '皇家城塞', '蒼穹巨城', '★ 黃金主權王城'],
  water:  ['', '清澈湧泉', '環星河川', '帆船聖湖', '精靈飛瀑', '★ 蒼藍大洋艦隊'],
  tower:  ['', '石砌瞭望塔', '見習魔法塔', '星象觀測塔', '魔導光柱塔', '★ 星界大賢者塔'],
  rock:   ['', '灰岩小丘', '鐵礦山脈', '秘銀龍火山', '水晶鍛造峰', '★ 鑽石星輝聖峰'],
  chest:  ['', '木製寶箱', '白銀秘箱', '黃金戰甲箱', '★ 聖劍王者秘寶'],
  stairs: ['', '地底石階', '幽暗地牢', '魔族要塞', '黑曜魔王城', '★ 覺醒真魔王城'],
};

export function getLevelName(id, lv) {
  const arr = LEVEL_NAMES[id];
  if (!arr) return `Lv.${lv}`;
  return arr[Math.max(0, Math.min(arr.length - 1, lv))] || `Lv.${lv}`;
}

export function seqPrefixMatch(seq, target) {
  if (seq.length > target.length) return false;
  for (let i = 0; i < seq.length; i++) if (seq[i] !== target[i]) return false;
  return true;
}

export function createInitialState() {
  return {
    turn: 0,
    placed: [],
    levels: Object.fromEntries(PANELS.map((p) => [p.id, 0])),
    status: {},
    rpg: {
      heroLv: 1,
      heroHp: 100,
      heroMaxHp: 100,
      heroGear: 'novice', // novice | knight | paladin | dragon_lord | archmage | diplomat
      heroTitle: '見習勇者',
      party: { mage: false, fairy: false, dragonAlly: false },
      slimeAlive: false,
      dragonState: 'none', // none | awake | slain | tamed
      demonState: 'none',  // none | lurking | awakened | defeated | befriended
      bossHp: 0,
      bossMaxHp: 5000,
      bossName: '闇黑大魔王',
    },
    flags: {
      theme: 'meadow', // meadow | dragon | arcane | demon
      riverFlowing: false,
      galleonSailing: false,
      excaliburDrawn: false,
      worldTreeBloom: false,
      towerBeamCharged: false,
      demonCitadelRisen: false,
      festivalMode: false,
      ending: null, // true_hero | dragon_knight | archmage_star | demon_pact | hero_victory | hero_defeat
    },
    history: [],
  };
}

function addLv(state, id, delta = 1) {
  const p = PANEL_MAP[id];
  if (!p) return false;
  const cur = state.levels[id] || 0;
  if (cur <= 0) return false;
  const next = Math.max(1, Math.min(p.maxLv, cur + delta));
  if (next === cur) return false;
  state.levels[id] = next;
  return true;
}

function syncHeroPower(state) {
  const total = Object.values(state.levels).reduce((a, b) => a + b, 0);
  const r = state.rpg;
  const baseLv = Math.min(99, Math.max(1, Math.round(1 + total * 2.45 + (r.dragonState === 'slain' || r.dragonState === 'tamed' ? 8 : 0))));
  r.heroLv = Math.max(r.heroLv, baseLv);
  r.heroMaxHp = Math.min(999, 100 + r.heroLv * 9);
  r.heroHp = r.heroMaxHp;

  if (state.flags.theme === 'dragon' && r.dragonState === 'tamed') {
    r.heroGear = 'dragon_lord';
    r.heroTitle = '蒼穹龍騎士';
  } else if (state.flags.theme === 'arcane' && state.levels.tower >= 4) {
    r.heroGear = 'archmage';
    r.heroTitle = '星界大賢者';
  } else if (state.flags.theme === 'demon' && r.demonState === 'befriended') {
    r.heroGear = 'diplomat';
    r.heroTitle = '和平慶典勇者';
  } else if (state.flags.excaliburDrawn || state.levels.chest >= 4) {
    r.heroGear = 'paladin';
    r.heroTitle = '聖劍傳說勇者';
  } else if (state.levels.castle >= 2 || state.levels.house >= 3) {
    r.heroGear = 'knight';
    r.heroTitle = '白銀王國騎士';
  } else {
    r.heroGear = 'novice';
    r.heroTitle = '見習冒險勇者';
  }

  r.party.mage = state.levels.tower >= 2;
  r.party.fairy = state.levels.tree >= 3 || state.levels.house >= 4;
  r.party.dragonAlly = r.dragonState === 'tamed';
}

// ============================================================================
// Pure deterministic simulation of any chosen sequence (1..8 panels)
// ============================================================================
export function simulateSequence(sequence) {
  const state = createInitialState();

  for (let idx = 0; idx < sequence.length; idx++) {
    const id = sequence[idx];
    if (!PANEL_MAP[id] || state.placed.includes(id)) continue;

    state.turn = idx + 1;
    const prefix = sequence.slice(0, idx + 1);
    const events = [];

    const onTrue   = seqPrefixMatch(prefix, TRUE_HERO_SEQ);
    const onDragon = seqPrefixMatch(prefix, DRAGON_KNIGHT_SEQ);
    const onArcane = seqPrefixMatch(prefix, ARCHMAGE_STAR_SEQ);
    const onDemon  = seqPrefixMatch(prefix, DEMON_PACT_SEQ);

    // 1. Place new panel at Lv.1
    state.placed.push(id);
    state.levels[id] = 1;
    state.status[id] = 'ok';
    events.push({
      type: 'place', target: id,
      msg: `第 ${state.turn} 回合：在星球上配置了【${PANEL_MAP[id].zh}】！`,
    });

    // Immediate special arrival flavour
    if (id === 'house' && state.turn === 1) {
      events.push({ type: 'hero_action', target: 'house', msg: '🛡️ 紅屋頂村莊誕生！勇者從村口踏上討伐魔王的旅程！' });
    } else if (id === 'water') {
      state.flags.riverFlowing = true;
      events.push({ type: 'combo', from: 'water', target: 'water', msg: '💧 聖泉湧出！清澈河川環繞整顆奇幻星球！' });
    } else if (id === 'stairs' && state.turn === 1) {
      state.rpg.slimeAlive = true;
      state.rpg.demonState = 'lurking';
      events.push({ type: 'hero_action', target: 'stairs', msg: '😈 地底階梯開啟！可愛的小魔王探出頭，好像有點寂寞…' });
    } else if (id === 'stairs' && state.turn < 8) {
      state.rpg.slimeAlive = true;
      state.rpg.demonState = 'awakened';
      state.flags.demonCitadelRisen = true;
      events.push({ type: 'mishap', target: 'stairs', msg: '😈 過早開啟魔王迷宮！魔物與史萊姆湧出四處搗亂！' });
    }

    // 2. Grow previously placed panels
    const prevPlaced = state.placed.slice(0, -1);
    for (const pid of prevPlaced) {
      const p = PANEL_MAP[pid];
      const cur = state.levels[pid];
      if (cur >= p.maxLv) continue;

      let canGrow = true;
      let blockMsg = '';

      if (pid === 'house' && cur >= 2 && state.levels.tree === 0 && state.levels.water === 0) {
        canGrow = false;
        state.status.house = 'need_mat';
        blockMsg = '🏠 村莊缺乏木材與水源，擴建暫時停滯…';
      }
      if (pid === 'castle' && cur >= 2 && state.levels.tree === 0 && state.levels.rock === 0) {
        canGrow = false;
        state.status.castle = 'need_mat';
        blockMsg = '🏰 城堡缺少木石建材，暫時無法升級要塞…';
      }
      if (pid === 'chest' && cur >= 2 && state.levels.rock === 0 && state.levels.tower === 0 && state.levels.castle === 0) {
        canGrow = false;
        state.status.chest = 'locked';
        blockMsg = '🎁 寶箱封印過強，需要魔法或秘銀鑰匙才能解封！';
      }
      if (pid === 'house' && state.rpg.demonState === 'awakened' && state.levels.castle < 2 && !onDemon) {
        canGrow = false;
        state.status.house = 'raided';
        blockMsg = '😈 魔物襲擊村莊！沒有城堡守護，村民不敢出門！';
      }

      if (canGrow) {
        state.status[pid] = 'ok';
        if (addLv(state, pid, 1)) {
          const isMax = state.levels[pid] >= p.maxLv;
          events.push({
            type: isMax ? 'max' : 'levelup',
            target: pid,
            msg: isMax
              ? `★【${p.zh}】進化至 Lv.MAX「${getLevelName(pid, p.maxLv)}」！`
              : `⬆️【${p.zh}】成長至 Lv.${state.levels[pid]}（${getLevelName(pid, state.levels[pid])}）！`,
          });
        }
      } else if (blockMsg) {
        events.push({ type: 'mishap', target: pid, msg: blockMsg });
      }
    }

    // 3. Organic RPG Chain Reactions & Special Story Beats!
    // (a) Forest + Water -> Lush World Tree & Galleon
    if (id === 'water' && state.levels.tree > 0) {
      if (addLv(state, 'tree', 1)) {
        events.push({ type: 'combo', from: 'water', target: 'tree', msg: '🌳 聖河滋潤森林！妖精現身加入勇者隊伍！' });
      }
    }
    if (state.levels.water >= 3 && !state.flags.galleonSailing) {
      state.flags.galleonSailing = true;
      events.push({ type: 'combo', from: 'water', target: 'water', msg: '⛵ 聖湖波光粼粼！勇者揚起大帆船橫渡星海！' });
    }
    if (state.levels.tree >= 5 && !state.flags.worldTreeBloom) {
      state.flags.worldTreeBloom = true;
      events.push({ type: 'beam', from: 'tree', target: 'house', msg: '🌿 黃金世界樹綻放生命之光，治癒並祝福整支勇者隊伍！' });
    }

    // (b) Tower placed -> Wizard joins!
    if (id === 'tower' && state.levels.water > 0) {
      if (addLv(state, 'tower', 1)) {
        events.push({ type: 'combo', from: 'water', target: 'tower', msg: '🔮 聖水映照星象，魔法塔魔力充盈！大賢者法師加入隊伍！' });
      }
    }

    // (c) Rock -> Red Dragon Awakens! (Combat or Taming!)
    if (id === 'rock' && !onDragon && !onDemon) {
      state.rpg.dragonState = 'awake';
      if (state.levels.water >= 2 && state.levels.tower >= 1 && state.levels.castle >= 2) {
        state.rpg.dragonState = 'slain';
        state.rpg.heroLv = Math.max(state.rpg.heroLv, 74);
        events.push({
          type: 'boss_clash', from: 'house', target: 'rock', damage: 2450,
          msg: '🐉 赤紅巨龍自火山甦醒！勇者與大賢者聯手激戰，成功討伐巨龍奪得秘銀礦脈！',
        });
        addLv(state, 'rock', 1);
      } else if (state.levels.water === 0 && state.levels.castle === 0 && state.turn > 1) {
        events.push({
          type: 'mishap', target: 'rock',
          msg: '🔥 赤紅巨龍甦醒噴出烈焰！勇者裝備與水源不足，被逼退了！',
        });
      }
    }

    // (d) Chest -> Holy Excalibur!
    if (id === 'chest' && (state.levels.rock >= 1 || state.levels.tower >= 2 || state.levels.castle >= 2)) {
      if (addLv(state, 'chest', 1)) {
        state.flags.excaliburDrawn = true;
        events.push({
          type: 'beam', from: 'chest', target: 'house',
          msg: '⚔️ 黃金秘寶解封！勇者高舉傳說聖劍「王者之劍」與神聖之盾，光芒照耀全星！',
        });
      }
    }

    // =========================================================================
    // 4. FOUR AUTHENTIC / SECRET ROUTE CINEMATIC CHECKPOINTS
    // =========================================================================

    // ROUTE A: TRUE HERO (EYEZMAZE 2005 Classic Order)
    if (onTrue) {
      if (state.turn === 5) {
        // Tower placed -> full kingdom resonance
        addLv(state, 'tower', 1);
      }
      if (state.turn === 6) {
        // Rock placed -> Dragon slain + Mythril boost!
        addLv(state, 'rock', 2);
      }
      if (state.turn === 7) {
        // Chest placed -> Excalibur awakens + boosts rock/tower/chest!
        addLv(state, 'chest', 2);
        addLv(state, 'rock', 1);
        addLv(state, 'tower', 1);
        state.flags.excaliburDrawn = true;
        events.push({
          type: 'max', target: 'chest',
          msg: '★ 傳說秘寶全開！勇者換上黃金聖鎧與王者之劍，全隊戰力達最高峰！',
        });
      }
      if (state.turn === 8) {
        // STAIRS -> GRAND FINALE DEMON KING BOSS BATTLE!
        for (const p of PANELS) state.levels[p.id] = p.maxLv;
        state.flags.demonCitadelRisen = true;
        state.flags.towerBeamCharged = true;
        state.flags.worldTreeBloom = true;
        state.flags.galleonSailing = true;
        state.flags.excaliburDrawn = true;
        state.rpg.heroLv = 99;
        state.rpg.demonState = 'defeated';
        state.rpg.bossHp = 0;
        state.flags.ending = 'true_hero';
        events.push({
          type: 'transform', theme: 'meadow', target: 'stairs',
          msg: '😈 黑曜魔王城自地底衝出！闇黑大魔王覺醒，最終決戰展開！',
        });
        events.push({
          type: 'beam', from: 'tower', target: 'stairs',
          msg: '⚡ 大賢者塔發射星光審判砲！王國艦隊與世界樹全力支援勇者！',
        });
        events.push({
          type: 'boss_clash', from: 'castle', target: 'stairs', damage: 9999,
          msg: '⚔️ 勇者使出「王者聖劍斬」打出 9999 致命暴擊！魔王化為漫天星光消散！',
        });
        events.push({
          type: 'ending', ending: 'true_hero', target: 'stairs',
          msg: '🏆 恭喜達成【原作真結局：傳說聖劍勇者 · 魔王討伐】全 Lv.MAX 25,000 pts!!',
        });
      }
    }

    // ROUTE B: SECRET #2 — DRAGON-KNIGHT SKY KINGDOM
    if (onDragon) {
      if (state.turn === 3) {
        // rock -> water -> tree: Pacify & Bond with Golden Sky Dragon!
        state.flags.theme = 'dragon';
        state.rpg.dragonState = 'tamed';
        state.rpg.party.dragonAlly = true;
        addLv(state, 'rock', 1);
        addLv(state, 'tree', 1);
        events.push({
          type: 'transform', theme: 'dragon', target: 'rock',
          msg: '🐉 聖水與世界樹果實感化了赤紅巨龍！黃金蒼穹飛龍甦醒並與勇者締結龍魂契約！',
        });
      }
      if (state.turn === 6) {
        state.flags.excaliburDrawn = true;
        addLv(state, 'chest', 2);
        events.push({
          type: 'beam', from: 'chest', target: 'rock',
          msg: '🔥 黃金寶箱喚醒龍騎士聖槍！飛龍與勇者合體衝向夕陽雲海！',
        });
      }
      if (state.turn === 8) {
        for (const p of PANELS) state.levels[p.id] = p.maxLv;
        state.flags.demonCitadelRisen = true;
        state.flags.worldTreeBloom = true;
        state.flags.galleonSailing = true;
        state.rpg.heroLv = 99;
        state.rpg.demonState = 'defeated';
        state.rpg.bossHp = 0;
        state.flags.ending = 'dragon_knight';
        events.push({
          type: 'boss_clash', from: 'rock', target: 'stairs', damage: 9999,
          msg: '🐉 蒼穹龍騎士御龍降臨！黃金龍息貫穿黑曜魔王城，一擊淨化闇黑大魔王！',
        });
        events.push({
          type: 'ending', ending: 'dragon_knight', target: 'stairs',
          msg: '🐉 恭喜達成【隱藏結局 2：蒼穹龍騎士與黃金飛龍王國】30,000 pts!!',
        });
      }
    }

    // ROUTE C: SECRET #3 — ASTRAL ARCHMAGE EMPIRE
    if (onArcane) {
      if (state.turn === 4) {
        // tower -> water -> tree -> chest: Astral Crystal Ascension!
        state.flags.theme = 'arcane';
        state.flags.excaliburDrawn = true;
        state.flags.towerBeamCharged = true;
        addLv(state, 'tower', 1);
        addLv(state, 'chest', 2);
        events.push({
          type: 'transform', theme: 'arcane', target: 'tower',
          msg: '🔮 魔法塔、聖泉、世界樹與星界寶箱四重魔力共鳴！整顆星球昇華為蒼穹魔導星！',
        });
      }
      if (state.turn === 5) {
        state.rpg.dragonState = 'slain';
        addLv(state, 'rock', 2);
        events.push({
          type: 'beam', from: 'tower', target: 'rock',
          msg: '✨ 大賢者以星界冰晶陣瞬息封印岩山巨龍，收服鑽石魔導礦脈！',
        });
      }
      if (state.turn === 8) {
        for (const p of PANELS) state.levels[p.id] = p.maxLv;
        state.flags.demonCitadelRisen = true;
        state.flags.worldTreeBloom = true;
        state.flags.galleonSailing = true;
        state.rpg.heroLv = 99;
        state.rpg.demonState = 'defeated';
        state.rpg.bossHp = 0;
        state.flags.ending = 'archmage_star';
        events.push({
          type: 'beam', from: 'tower', target: 'stairs',
          msg: '🔮 星界大賢者詠唱終極禁咒「超新星審判」，七彩魔法陣徹底淨化魔王城！',
        });
        events.push({
          type: 'boss_clash', from: 'tower', target: 'stairs', damage: 9999,
          msg: '✨ 魔導超新星炸裂！闇黑大魔王化為星塵，星界帝國邁入永恆黃金時代！',
        });
        events.push({
          type: 'ending', ending: 'archmage_star', target: 'stairs',
          msg: '🔮 恭喜達成【隱藏結局 3：星界大賢者 · 蒼穹魔導帝國】28,000 pts!!',
        });
      }
    }

    // ROUTE D: SECRET #4 — MOONLIT DEMON-HUMAN FESTIVAL
    if (onDemon) {
      if (state.turn === 2) {
        state.rpg.slimeAlive = false;
        state.rpg.demonState = 'befriended';
        addLv(state, 'stairs', 1);
        events.push({
          type: 'combo', from: 'house', target: 'stairs',
          msg: '🍞 勇者遞上剛出爐的村莊麵包！小魔王感動地擦擦眼淚，收起三叉戟成了好朋友！',
        });
      }
      if (state.turn === 4) {
        state.flags.theme = 'demon';
        state.flags.festivalMode = true;
        state.flags.demonCitadelRisen = true;
        addLv(state, 'stairs', 1);
        addLv(state, 'tree', 1);
        events.push({
          type: 'transform', theme: 'demon', target: 'stairs',
          msg: '🏮 人類與魔族在聖泉與世界樹下舉辦月夜星光慶典！魔王城點亮萬盞暖光燈籠！',
        });
      }
      if (state.turn === 6) {
        state.rpg.dragonState = 'tamed';
        state.rpg.party.dragonAlly = true;
        addLv(state, 'rock', 2);
        events.push({
          type: 'combo', from: 'chest', target: 'rock',
          msg: '🐉 就連赤紅巨龍都被慶典香氣吸引，帶著寶石前來一起狂歡！',
        });
      }
      if (state.turn === 8) {
        for (const p of PANELS) state.levels[p.id] = p.maxLv;
        state.flags.excaliburDrawn = true;
        state.flags.worldTreeBloom = true;
        state.flags.galleonSailing = true;
        state.flags.towerBeamCharged = true;
        state.rpg.heroLv = 99;
        state.rpg.demonState = 'befriended';
        state.rpg.bossHp = 0;
        state.flags.ending = 'demon_pact';
        events.push({
          type: 'beam', from: 'tower', target: 'stairs',
          msg: '🎆 大賢者塔點燃月夜魔導煙火！勇者與魔王高舉金杯乾杯，締造千年和平奇蹟！',
        });
        events.push({
          type: 'ending', ending: 'demon_pact', target: 'stairs',
          msg: '😈 恭喜達成【隱藏結局 4：月夜星光 · 人魔共存慶典王國】28,000 pts!!',
        });
      }
    }

    // 5. Turn 8 Fallback Evaluation for Custom Non-Perfect Sequences!
    if (state.turn === 8 && !state.flags.ending) {
      const totalLv = Object.values(state.levels).reduce((a, b) => a + b, 0);
      state.flags.demonCitadelRisen = true;
      if (totalLv >= 31 && state.levels.castle >= 3 && state.levels.house >= 3) {
        state.rpg.demonState = 'defeated';
        state.rpg.bossHp = 0;
        state.flags.ending = 'hero_victory';
        events.push({
          type: 'boss_clash', from: 'castle', target: 'stairs', damage: 4800,
          msg: '⚔️ 苦戰之後，勇者成功擊退大魔王！但仍有要素未達極限，再調整順序試試全 Lv.MAX！',
        });
        events.push({
          type: 'ending', ending: 'hero_victory', target: 'stairs',
          msg: `🌟 魔王擊退成功！（總等級 ${totalLv} / ${MAX_TOTAL_LV}）再微調順序就能解鎖 4 大完美結局！`,
        });
      } else {
        state.rpg.demonState = 'awakened';
        state.rpg.bossHp = 2800;
        state.flags.ending = 'hero_defeat';
        events.push({
          type: 'mishap', target: 'stairs',
          msg: '💥 糟糕！勇者裝備與夥伴成長不足，被大魔王一記衝擊波彈飛啦！',
        });
        events.push({
          type: 'ending', ending: 'hero_defeat', target: 'stairs',
          msg: `💫 勇者暫時撤退…（總等級 ${totalLv} / ${MAX_TOTAL_LV}）查看提示調整進化順序再挑戰！`,
        });
      }
    }

    syncHeroPower(state);
    state.history.push({ turn: state.turn, panelId: id, events });
  }

  return state;
}

export function getSummaryMeta(state) {
  const end = state.flags.ending;
  if (end && ENDING_META[end]) return ENDING_META[end];

  const totalLv = Object.values(state.levels).reduce((a, b) => a + b, 0);
  const maxCnt = PANELS.filter((p) => (state.levels[p.id] || 0) >= p.maxLv).length;
  const weak = PANELS.filter((p) => (state.levels[p.id] || 0) < p.maxLv)
    .sort((a, b) => (state.levels[a.id] || 0) - (state.levels[b.id] || 0))
    .slice(0, 2)
    .map((p) => `【${p.zh}】`)
    .join('、');

  if (end === 'hero_victory') {
    return {
      badge: '🌟 VICTORY · 魔王擊退！',
      title: '勇者凱旋歸來（接近完美！）',
      rank: `評價 A 騎士 · 總等級 ${totalLv} / ${MAX_TOTAL_LV}`,
      desc: `你已經成功讓勇者討伐了大魔王！目前有 ${maxCnt} / 8 項達 Lv.MAX。試著更早配置核心王國設施，並在最後才開啟【階梯】迎戰魔王！`,
      clue: `本次未滿級要素：${weak || '無'}。點擊「💡 提示與圖鑑」可探索全部 4 大滿級結局！`,
    };
  }
  return {
    badge: '💥 RETRY · 勇者被魔王彈飛！',
    title: '魔王城太強啦，先練功再戰！',
    rank: `評價 B 冒險者 · 總等級 ${totalLv} / ${MAX_TOTAL_LV}`,
    desc: `大魔王的戰力超乎預期，勇者還在成長中！GROW RPG 的關鍵是先壯大村莊、森林、城堡與水源，裝備聖劍後再挑戰岩山巨龍與魔王階梯。`,
    clue: `提示：特別留意 ${weak || '【村莊】與【森林】'} 的擺放時機；若第 1 回合就放【階梯】並立刻用村莊款待，還有超反轉隱藏結局！`,
  };
}
