// 莊家牌: the dealer's own cards. Five places, four rarities; the same card again makes it stronger (★ to ★★★).
// Everything in here either raises your own multiplier or gets in the challenger's way. No DOM.
//
// v: the value at ★, ★★, ★★★. of: the schools it counts for. r: how rare. art: a tile of cardArt.js.
// How it works (all "+X%" add up in one sum; "×" multiplies on its own):
//   on + v          asked by the table for every hand (table.js lists the words); x: true takes the multiplier times v
//   sum(g, v, c, i) settled before the first card: what it adds. g: the night, c: the card itself, i: which leader
//   times(g, v, …)  …or what it is taken times
//   neither         game.js knows it by name
// grows: it keeps a tally (n) and is worth v × n; cap: how far that goes. if: only turns up when it can do something.
export const pc = (x) => `${+(x * 100).toFixed(1)}%`;
const n1 = (x) => +x.toFixed(2);

export const SLOTS = 5;
export const RARITY = {
  1: { name: '普通', color: '#5f8fc9', cost: 4, w: 62 }, 2: { name: '罕見', color: '#3fa66a', cost: 6, w: 29 },
  3: { name: '稀有', color: '#d9534a', cost: 8, w: 8.2 }, 4: { name: '傳說', color: '#a855f7', cost: 14, w: 0.8 },
};
// The main game's editions, in the dealer's terms
export const KIT_EDS = {
  foil: { name: '閃卡', add: 0.12, cost: 2, w: 5, desc: '倍率 +12%' }, holo: { name: '全息', add: 0.25, cost: 3, w: 3, desc: '倍率 +25%' },
  poly: { name: '多彩', x: 1.2, cost: 5, w: 1.6, desc: '倍率 ×1.2' }, neg: { name: '負片', cost: 5, w: 1.4, desc: '不佔位子' },
};

export const PACTS = [{ 2: 0.35, 3: 0.7 }, { 2: 0.42, 3: 0.85 }, { 2: 0.5, 3: 1 }]; // what 同鄉會 makes of a department
export const DEALS = [[1, 1], [3, 1], [2, 2]];   // 老荷官: extra cards at the start of a fight, and after each hand you play
const byN = (g, v, c) => v * (c.n || 0);

export const KIT = [
  // ===== 暗手 =====
  { id: 'glove', name: '三隻手', art: 'ev_wax_stall', r: 1, of: ['sleight'], v: [1, 2, 3], start: true, desc: (v) => `每位挑戰者上樓前，多拿 ${v} 張暗手。` },
  { id: 'watch', name: '把風的', art: 'ev_stargazer', r: 2, of: ['sleight'], v: [1, 2, 3], start: true, desc: (v) => `每一場用掉的${v > 1 ? `前 ${v}` : '第 1 '}張暗手會回到手上。水晶球每位多 1 次。` },
  { id: 'sleeve', name: '夾層', art: 'dk_sleeve', r: 1, of: ['sleight'], v: [0.3, 0.45, 0.6], on: 'sly', start: true, desc: (v) => `使出暗手之後，你的下一手倍率 +${pc(v)}。` },
  { id: 'notes', name: '小抄', art: 'dk_notes', r: 2, of: ['sleight'], v: [0.015, 0.022, 0.03], grows: true, sum: byN, start: true, desc: (v) => `你每使出 1 張暗手，整晚倍率 +${pc(v)}。` },
  { id: 'bag', name: '百寶袋', art: 'dk_bag', r: 1, of: ['sleight'], v: [0.08, 0.12, 0.16], on: 'stash', desc: (v) => `手上每留著 1 張暗手，倍率 +${pc(v)}。暗手上限 +2。` },
  { id: 'parrot', name: '學舌', art: 'dk_parrot', r: 1, of: ['sleight'], v: [0.6, 0.9, 1.2], on: 'echo', desc: (v) => `打出和他上一手一樣的牌型，那一手倍率 +${pc(v)}。` },
  { id: 'loaded', name: '灌鉛骰', art: 'dk_loaded', r: 1, of: ['sleight'], v: [0.5, 0.75, 1], on: 'roll', desc: (v) => `每一手發牌時擲一次，倍率 +0～${pc(v)}。擲出多少，出牌前就看得到。` },
  { id: 'both', name: '左右手', art: 'dk_both', r: 3, of: ['sleight'], v: [1], nocopy: true, desc: () => '每一輪可以多使 1 張暗手。' },
  // ===== 籌碼 =====
  { id: 'rent', name: '加租', art: 'ev_pawn_window', r: 1, of: ['purse'], v: [2, 3, 4], start: true, desc: (v) => `每趕走 1 位，多拿 ${v} 枚黑籌碼。` },
  { id: 'interest', name: '利息', art: 'dk_interest', r: 1, of: ['purse'], v: [2, 4, 6], start: true, desc: (v) => `每趕走 1 位，手上每有 4 枚黑籌碼就多拿 1 枚（最多 ${v} 枚）。` },
  { id: 'regular', name: '熟客價', art: 'ev_coupon', r: 1, of: ['purse', 'setup'], v: [1, 2, 3], desc: (v) => `場地和奇遇都便宜 ${v} 枚。` },
  { id: 'ante', name: '押注', art: 'dk_ante', r: 1, of: ['purse', 'streak'], v: [0.22, 0.33, 0.44], sum: (g, v) => (g.mods?.ante || (g.phase === 'plan' && g.chips >= 2) ? v : 0), start: true, desc: (v) => `每一場開打時自動押 2 枚黑籌碼，倍率 +${pc(v)}；趕走他就拿回 4 枚。` },
  { id: 'cat', name: '招財貓', art: 'ev_lucky_cat', r: 1, of: ['purse'], v: [1, 2, 3], desc: (v) => `你每出一手，有 1/3 機率拿 ${v} 枚黑籌碼。` },
  { id: 'piggy', name: '撲滿', art: 'dk_piggy', r: 1, of: ['purse'], v: [2, 3, 4], grows: true, unit: '賣價 +', plain: true, desc: (v) => `每趕走 1 位，這張牌的賣價 +${v}。` },
  { id: 'thrift', name: '惜牌', art: 'dk_thrift', r: 1, of: ['purse'], v: [0.1, 0.15, 0.2], on: 'kept', desc: (v) => `每留著 1 次棄牌沒用，倍率 +${pc(v)}。` },
  { id: 'pennies', name: '零錢桶', art: 'dk_pennies', r: 1, of: ['purse', 'drill'], v: [0.09, 0.135, 0.18], on: 'low', desc: (v) => `每張計分的 2～5，那一手倍率 +${pc(v)}。` },
  // ===== 同門 =====
  { id: 'pact', name: '同鄉會', art: 'ev_joker_union', r: 2, of: ['kin'], v: [1, 2, 3], if: 'pact', nocopy: true, desc: (v) => `同部門的默契提高：2 位 +${pc(PACTS[v - 1][2])}、3 位 +${pc(PACTS[v - 1][3])}。` },
  { id: 'home', name: '主場', art: 'ev_shrine', r: 1, of: ['kin', 'setup'], v: [0.6, 0.8, 1], if: 'staff', nocopy: true, desc: (v) => `首領在自己部門的場地上，倍率加成從 +20% 變成 +${pc(v)}。` },
  { id: 'stairs', name: '高門檻', art: 'ev_rockslide', r: 1, of: ['kin'], v: [0.15, 0.23, 0.32], sum: (g, v) => v, start: true, desc: (v) => `三位首領的倍率都 +${pc(v)}。` },
  { id: 'roster', name: '輪值表', art: 'dk_roster', r: 1, of: ['kin'], v: [0.2, 0.3, 0.4], if: 'bench', sum: (g, v, c, i) => (g.prev !== g.leaders[i].id ? v : 0), start: true, desc: (v) => `坐鎮的和上一場不同人，倍率 +${pc(v)}。` },
  { id: 'mentor', name: '師徒', art: 'dk_mentor', r: 1, of: ['kin'], v: [0.08, 0.12, 0.16], sum: (g, v, c, i) => v * g.leaders[i].lv, desc: (v) => `坐鎮的首領每被提拔過 1 次，倍率再 +${pc(v)}。` },
  { id: 'family', name: '全家福', art: 'dk_family', r: 1, of: ['kin', 'streak'], v: [0.18, 0.27, 0.36], sum: (g, v) => (g.fallen() ? 0 : v), desc: (v) => `三位首領都還站著，倍率 +${pc(v)}。` },
  { id: 'twin', name: '雙人房', art: 'dk_twin', r: 1, of: ['kin', 'drill'], v: [0.2, 0.3, 0.4], on: 'pairs', desc: (v) => `打出的牌型裡有對子（對子、兩對、三條、葫蘆、四條），那一手倍率 +${pc(v)}。` },
  // ===== 壓軸 =====
  { id: 'night', name: '夜班', art: 'ev_stray_cat', r: 1, of: ['finale'], v: [0.3, 0.48, 0.66], on: 'late', start: true, desc: (v) => `你每一場第 3 手起，倍率 +${pc(v)}。` },
  { id: 'throne', name: '壓軸', art: 'ev_goldsmith', r: 1, of: ['finale'], v: [0.7, 1, 1.4], on: 'last', start: true, desc: (v) => `你每一場的最後一手，倍率 +${pc(v)}。` },
  { id: 'recall', name: '返場', art: 'dk_recall', r: 2, of: ['finale'], v: [0.35, 0.52, 0.7], on: 'recall', start: true, desc: (v) => `這一場每打過 1 種牌型，你的最後一手倍率 +${pc(v)}。` },
  { id: 'encore', name: '大結局', art: 'dk_encore', r: 2, of: ['finale', 'streak'], v: [0.12, 0.18, 0.24], grows: true, on: 'last', desc: (v) => `每趕走 1 位，你的最後一手倍率 +${pc(v)}。` },
  { id: 'soup', name: '慢火湯', art: 'ev_stone_soup', r: 1, of: ['finale'], v: [0.14, 0.21, 0.28], on: 'nth', desc: (v) => `這一場你每打過 1 手，之後的倍率 +${pc(v)}。` },
  { id: 'bow', name: '謝幕', art: 'dk_bow', r: 1, of: ['finale'], v: [0.18, 0.27, 0.36], on: 'bow', desc: (v) => `你的最後一手，每張計分的牌倍率 +${pc(v)}。` },
  { id: 'few', name: '小而美', art: 'dk_few', r: 1, of: ['finale'], v: [0.35, 0.52, 0.7], on: 'few', desc: (v) => `打出 3 張以下，那一手倍率 +${pc(v)}。` },
  { id: 'kings', name: '留一手', art: 'dk_kings', r: 3, of: ['finale'], v: [1.3, 1.4, 1.5], on: 'king', x: true, desc: (v) => `出牌時，每有 1 張 K 留在手上，倍率 ×${n1(v)}。` },
  { id: 'loyal', name: '集點卡', art: 'dk_loyal', r: 2, of: ['finale', 'drill'], v: [1.8, 2.2, 2.6], on: 'fifth', x: true, desc: (v) => `你整晚每打第 5 手，那一手倍率 ×${n1(v)}。` },
  // ===== 設局 =====
  { id: 'hire', name: '擴編', art: 'ev_costume_trunk', r: 1, of: ['setup'], v: [1, 2, 3], start: true, desc: (v) => `每位挑戰者上樓前，多抽 ${v} 張場地或奇遇。` },
  { id: 'busker', name: '賣唱的', art: 'ev_busker', r: 1, of: ['setup'], v: [0.2, 0.3, 0.4], sum: (g, v) => (g.fooled() ? v : 0), start: true, desc: (v) => `奇遇的上鉤率 +${pc(v)}；上鉤的那一場，倍率也 +${pc(v)}。` },
  { id: 'chain', name: '連環計', art: 'dk_chain', r: 2, of: ['setup'], v: [0.03, 0.045, 0.06], grows: true, sum: byN, start: true, desc: (v) => `奇遇每成功 1 次，整晚倍率 +${pc(v)}。` },
  { id: 'extend', name: '加場', art: 'dk_extend', r: 2, of: ['setup'], v: [1, 2, 3], nocopy: true, desc: (v) => `場地用完不拆，免費留給後面 ${v} 位挑戰者。` },
  { id: 'hypno', name: '催眠鐘', art: 'dk_hypno', r: 1, of: ['setup'], v: [0.2, 0.3, 0.4], desc: (v) => `他每一場的第一手，得分 −${pc(v)}。` },
  { id: 'special', name: '主打牌', art: 'ev_tarot_reader', r: 2, of: ['setup', 'cut'], v: [0.26, 0.4, 0.54], on: 'star', desc: (v, g) => `每張計分的${g?.star ? `「${STAR(g.star)}」` : '主打點數'}，那一手倍率 +${pc(v)}。主打的點數每位挑戰者換一次。` },
  // ===== 封牌 =====
  { id: 'draft', name: '穿堂風', art: 'ev_laundry', r: 2, of: ['lock'], v: [1, 2, 3], start: true, nocopy: true, desc: (v) => ['他的手牌上限 −1。', '他的手牌上限 −1，每一場少 1 次棄牌。', '他的手牌上限 −1，每一場少 2 次棄牌。'][v - 1] },
  { id: 'icebox', name: '冰窖', art: 'dk_icebox', r: 1, of: ['lock'], v: [1, 2, 3], start: true, desc: (v) => `每一場開始時，隨機停用他 ${v} 張小丑牌，直到他打完第 1 手。` },
  { id: 'seal', name: '封條', art: 'dk_seal', r: 2, of: ['lock'], v: [1, 2, 3], start: true, desc: (v) => `他打最後一手時，最強的 ${v} 張小丑牌不能發動。` },
  { id: 'ledger', name: '黑名單', art: 'dk_ledger', r: 2, of: ['lock'], v: [0.012, 0.018, 0.024], grows: true, sum: byN, desc: (v) => `每停用過他 1 張小丑牌，整晚倍率 +${pc(v)}。` },
  { id: 'bump', name: '減速帶', art: 'dk_bump', r: 2, of: ['lock', 'rake'], v: [0.06, 0.09, 0.12], desc: (v) => `他每一手的得分 −${pc(v)}。` },
  { id: 'clock', name: '掐碼錶', art: 'dk_clock', r: 3, of: ['lock'], v: [1], desc: () => '他每一場少 1 次出牌（最少留 1 次）。' },
  // ===== 抽水 =====
  { id: 'fee', name: '手續費', art: 'dk_fee', r: 1, of: ['rake'], v: [0.25, 0.38, 0.5], start: true, desc: (v) => `他每一場的第一手，抽 ${pc(v)} 加進你的分數。` },
  { id: 'straw', name: '吸管', art: 'dk_straw', r: 1, of: ['rake'], v: [0.045, 0.07, 0.095], start: true, desc: (v) => `他每一手的得分，抽 ${pc(v)} 加進你的分數。` },
  { id: 'roll', name: '滾利', art: 'dk_roll', r: 2, of: ['rake', 'purse'], v: [0.012, 0.018, 0.025], grows: true, cap: 8, start: true, desc: (v) => `每趕走 1 位，之後他每一手的得分就多抽 ${pc(v)} 給你（最多算 8 位）。`, unit: '抽 ' },
  { id: 'scale', name: '對帳單', art: 'dk_scale', r: 2, of: ['rake', 'stand'], v: [0.15, 0.22, 0.3], start: true, desc: (v) => `他分數領先你的時候，每一手抽 ${pc(v)} 加進你的分數。` },
  { id: 'tips', name: '小費箱', art: 'dk_tips', r: 1, of: ['rake', 'purse'], v: [2, 3, 4], if: 'rake', desc: (v) => `從他的得分裡抽到分數，又趕走了他，就多拿 ${v} 枚黑籌碼。` },
  { id: 'meter', name: '計程表', art: 'dk_meter', r: 2, of: ['rake'], v: [0.012, 0.018, 0.024], grows: true, sum: byN, if: 'rake', desc: (v) => `你每從他的一手裡抽到分數，整晚倍率 +${pc(v)}。` },
  { id: 'ticket', name: '門票', art: 'dk_ticket', r: 1, of: ['rake', 'purse'], v: [2, 3, 4], desc: (v) => `他每出一手，就付你 1 枚黑籌碼（每一場最多 ${v} 枚）。` },
  // ===== 練牌 =====
  { id: 'dealer', name: '老荷官', art: 'ev_old_friend', r: 2, of: ['drill'], v: [1, 2, 3], start: true, nocopy: true, desc: (v) => (v === 2 ? '你開局多發 3 張牌，每出完一手再多發 1 張。' : `你開局和每出完一手，都多發 ${v === 3 ? 2 : 1} 張牌。`) },
  { id: 'again', name: '一招鮮', art: 'dk_again', r: 1, of: ['drill'], v: [0.4, 0.6, 0.8], on: 'again', start: true, desc: (v) => `打出這一場已經打過的牌型，那一手倍率 +${pc(v)}。` },
  { id: 'score', name: '牌譜', art: 'dk_score', r: 1, of: ['drill'], v: [0.42, 0.63, 0.84], on: 'fav', start: true, desc: (v) => `打出你整晚最常打的牌型，那一手倍率 +${pc(v)}。` },
  { id: 'luck', name: '換手氣', art: 'ev_clover', r: 1, of: ['toss', 'drill'], v: [1, 2, 3], start: true, desc: (v) => `你每一場多 ${v} 次棄牌。` },
  { id: 'trio', name: '三重奏', art: 'dk_trio', r: 1, of: ['drill'], v: [0.36, 0.54, 0.72], on: 'three', desc: (v) => `打出三條、葫蘆或四條，那一手倍率 +${pc(v)}。` },
  { id: 'vips', name: '貴賓席', art: 'ev_purist', r: 1, of: ['drill'], v: [0.08, 0.12, 0.16], on: 'face', desc: (v) => `每張計分的 J、Q、K，那一手倍率 +${pc(v)}。` },
  { id: 'stars', name: '滿天星', art: 'dk_stars', r: 2, of: ['drill'], v: [0.035, 0.05, 0.065], sum: (g, v) => v * g.kit.reduce((n, c) => n + c.lv, 0), desc: (v) => `你的莊家牌每有 1 顆星，倍率 +${pc(v)}。` },
  // ===== 棄牌 =====
  { id: 'shred', name: '碎紙機', art: 'dk_shred', r: 1, of: ['toss'], v: [0.002, 0.003, 0.004], grows: true, sum: byN, start: true, desc: (v) => `你整晚每棄掉 10 張牌，倍率 +${pc(v * 10)}。` },
  { id: 'spring', name: '彈簧', art: 'dk_spring', r: 1, of: ['toss'], v: [0.2, 0.3, 0.4], on: 'spring', start: true, desc: (v) => `棄牌之後的那一手，這一輪每棄過 1 次，倍率 +${pc(v)}。` },
  { id: 'drown', name: '拖下水', art: 'dk_drown', r: 2, of: ['toss', 'lock'], v: [1, 2, 3], start: true, desc: (v) => `你每棄牌 1 次，就弄濕他手上點數最大的 ${v} 張牌，這一場不算分。` },
  { id: 'zero', name: '斷捨離', art: 'dk_zero', r: 1, of: ['toss'], v: [0.28, 0.42, 0.56], on: 'empty', desc: (v) => `棄牌次數用完以後，倍率 +${pc(v)}。` },
  { id: 'trash', name: '撿破爛', art: 'ev_lost_found', r: 1, of: ['toss'], v: [0.02, 0.03, 0.04], on: 'mess', desc: (v) => `他每棄掉 1 張牌，你這一場的倍率 +${pc(v)}。` },
  { id: 'burner', name: '焚化爐', art: 'dk_burner', r: 2, of: ['toss', 'cut'], v: [2, 3, 4], nocopy: true, desc: (v) => `每一場的第一次棄牌如果只棄 1 張，那張牌就永遠離開牌靴，你拿 ${v} 枚黑籌碼。` },
  // ===== 連莊 =====
  { id: 'wins', name: '連勝簿', art: 'ev_professor', r: 1, of: ['streak'], v: [0.04, 0.06, 0.08], sum: (g, v) => v * Math.min(8, g.streak), start: true, desc: (v) => `每連續趕走 1 位，倍率 +${pc(v)}（最多算 8 位）；有首領倒下就重算。` },
  { id: 'crowd', name: '圍觀', art: 'ev_photo_booth', r: 1, of: ['streak', 'purse'], v: [2, 3, 5], start: true, desc: (v) => `大勝（分數是他的 2 倍以上）時，再多拿 ${v} 枚黑籌碼。` },
  { id: 'gong', name: '大排場', art: 'dk_gong', r: 2, of: ['streak'], v: [0.04, 0.06, 0.08], grows: true, sum: byN, desc: (v) => `每大勝 1 次，整晚倍率 +${pc(v)}。` },
  { id: 'door', name: '開門紅', art: 'ev_safe_deposit', r: 1, of: ['streak'], v: [0.5, 0.75, 1], on: 'first', start: true, desc: (v) => `你每一場的第一手，倍率 +${pc(v)}。` },
  { id: 'dragon', name: '長龍', art: 'dk_dragon', r: 1, of: ['streak'], v: [0.6, 0.9, 1.2], on: 'run', desc: (v) => `打出順子或同花順，那一手倍率 +${pc(v)}。` },
  { id: 'snow', name: '雪球', art: 'dk_snow', r: 2, of: ['streak'], v: [0.03, 0.045, 0.06], grows: true, sum: byN, desc: (v) => `你每出一手，整晚倍率 +${pc(v)}；一棄牌就全部歸零。` },
  { id: 'wall', name: '合照牆', art: 'dk_wall', r: 3, of: ['streak'], v: [0.12, 0.18, 0.24], grows: true, times: (g, v, c) => 1 + v * (c.n || 0), unit: '×', desc: (v) => `每趕走 1 位貴客，倍率乘數 +${n1(v)}（從 ×1 開始）。` },
  { id: 'volley', name: '連珠炮', art: 'dk_volley', r: 2, of: ['streak'], v: [1.22, 1.33, 1.44], times: (g, v) => (g.routed ? v : 1), desc: (v) => `上一場大勝的話，這一場倍率 ×${n1(v)}。` },
  // ===== 哀兵 =====
  { id: 'heir', name: '遺志', art: 'dk_heir', r: 1, of: ['stand'], v: [0.2, 0.3, 0.4], if: 'fallen', sum: (g, v) => v * g.fallen(), start: true, desc: (v) => `每倒下 1 位首領，倍率 +${pc(v)}。` },
  { id: 'grudge', name: '血債', art: 'dk_grudge', r: 1, of: ['stand'], v: [0.3, 0.45, 0.6], if: 'fallen', sum: (g, v) => (g.marked() ? v : 0), start: true, desc: (v) => `挑戰者打倒過你的首領，對他倍率就 +${pc(v)}。` },
  { id: 'tumbler', name: '不倒翁', art: 'dk_tumbler', r: 2, of: ['stand'], v: [1], once: 1, nocopy: true, start: true, desc: () => '首領要倒下的時候，替他站住一次。用過就沒了。' },
  { id: 'candle', name: '蠟燭', art: 'dk_candle', r: 1, of: ['stand'], v: [0.55, 0.75, 0.95], sum: (g, v, c) => Math.max(0, v - 0.1 * (c.n || 0)), burns: true, desc: (v) => `倍率 +${pc(v)}，但每趕走 1 位就燒掉 10%，燒完就沒了。` },
  { id: 'stencil', name: '空城計', art: 'dk_stencil', r: 2, of: ['stand', 'setup'], v: [1.08, 1.12, 1.16], times: (g, v) => v ** (1 + g.room()), desc: (v) => `每空著 1 格莊家牌的位子，倍率 ×${n1(v)}（這張自己也算 1 格）。` },
  { id: 'phoenix', name: '浴火', art: 'dk_phoenix', r: 3, of: ['stand'], v: [1.45, 1.7, 1.95], times: (g, v) => (g.standing().length === 1 ? v : 1), desc: (v) => `只剩最後一位首領時，倍率 ×${n1(v)}。` },
  // ===== 改牌 =====
  { id: 'polish', name: '雕牌師', art: 'ev_sculptor', r: 1, of: ['cut'], v: [1, 2, 3], start: true, desc: (v) => `每位挑戰者上樓前，隨機替牌靴裡 ${v} 張牌加上增強。` },
  { id: 'rose', name: '紅玫瑰', art: 'dk_rose', r: 1, of: ['cut'], v: [0.07, 0.105, 0.14], on: 'H', start: true, desc: (v) => `每張計分的紅心 ♥，那一手倍率 +${pc(v)}。` },
  { id: 'spade', name: '黑鐵鏟', art: 'dk_spade', r: 1, of: ['cut'], v: [0.07, 0.105, 0.14], on: 'S', start: true, desc: (v) => `每張計分的黑桃 ♠，那一手倍率 +${pc(v)}。` },
  { id: 'brick', name: '金磚', art: 'dk_brick', r: 1, of: ['cut'], v: [0.07, 0.105, 0.14], on: 'D', start: true, desc: (v) => `每張計分的方塊 ♦，那一手倍率 +${pc(v)}。` },
  { id: 'clover', name: '苜蓿草', art: 'dk_clover', r: 1, of: ['cut'], v: [0.07, 0.105, 0.14], on: 'C', start: true, desc: (v) => `每張計分的梅花 ♣，那一手倍率 +${pc(v)}。` },
  { id: 'mono', name: '清一色', art: 'dk_mono', r: 1, of: ['cut'], v: [0.42, 0.63, 0.84], on: 'suited', desc: (v) => `打出同花或同花順，那一手倍率 +${pc(v)}。` },
  { id: 'goat', name: '領頭羊', art: 'dk_goat', r: 3, of: ['cut'], v: [1, 2, 3], desc: (v) => `計分的牌裡點數最大的那張，籌碼和加成多算 ${v} 次。` },
  { id: 'thin', name: '瘦牌靴', art: 'dk_thin', r: 2, of: ['cut', 'toss'], v: [0.04, 0.06, 0.08], sum: (g, v) => v * Math.max(0, 52 - g.shoe.length), desc: (v) => `牌靴每比 52 張少 1 張，倍率 +${pc(v)}。` },
  { id: 'shards', name: '玻璃心', art: 'dk_shards', r: 2, of: ['cut', 'stand'], v: [0.12, 0.18, 0.24], grows: true, sum: byN, if: 'glass', desc: (v) => `你的玻璃牌每碎掉 1 張，整晚倍率 +${pc(v)}。` },
  { id: 'printer', name: '影分身', art: 'dk_printer', r: 3, of: ['cut'], v: [1], nocopy: true, desc: () => '每一場的第一手如果只打 1 張牌，就在牌靴裡多放 1 張一模一樣的。' },
  // ===== 誰都用得上 =====
  { id: 'copy', name: '雙面人', art: 'ev_twin_dealers', r: 3, of: [], v: [1], nocopy: true, desc: () => '複製右邊那張莊家牌的效果。' },
  { id: 'medic', name: '醫務室', art: 'ev_mender', r: 2, of: [], v: [1], once: 2, now: true, if: 'fallen', desc: () => '立刻扶起一位倒下的首領，不佔位子。' },
  // ===== 傳說 =====
  { id: 'nonstop', name: '不夜城', art: 'dk_nonstop', r: 4, of: ['finale'], v: [0.25], sum: (g, v) => v, nocopy: true, desc: (v) => `你的每一手都算最後一手，倍率再 +${pc(v)}。` },
  { id: 'chief', name: '總經理', art: 'dk_chief', r: 4, of: [], v: [1], nocopy: true, desc: () => '你的每一張莊家牌都算你的流派，流派最高可以到 Lv.7。' },
  { id: 'swan', name: '黑天鵝', art: 'dk_swan', r: 4, of: ['stand'], v: [2.2], on: 'behind', x: true, desc: (v) => `出牌時分數落後給他，倍率 ×${n1(v)}。` },
  { id: 'faceless', name: '無面人', art: 'dk_faceless', r: 4, of: ['cut'], v: [1], nocopy: true, desc: () => '你的牌全部都算人頭牌；真正的 J、Q、K，還算任何花色。' },
  { id: 'gilded', name: '金手套', art: 'dk_gilded', r: 4, of: ['sleight'], v: [1.18], on: 'trick', x: true, desc: (v) => `這一場每使過 1 張暗手，倍率 ×${n1(v)}。` },
];
const STAR = (r) => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[r] || r);
export const KIT_MAP = Object.fromEntries(KIT.map((c) => [c.id, c]));
export const kitOf = (school) => KIT.filter((c) => c.of.includes(school));
export const maxStars = (id) => KIT_MAP[id].v.length;
export const descOf = (id, lv = 1, g = null) => KIT_MAP[id].desc(KIT_MAP[id].v[lv - 1], g);

// Nights begun before there were schools: their house rules turn into the cards they became.
export const FROM_RULES = { sweet: 'busker', cold: 'draft', scout: 'watch', streak: 'wins', medic: null };
