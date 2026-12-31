// 貴客: every third challenger has made a name for himself. What he is known for works against you for that whole fight.
// Pure data; game.js and table.js do what fx says:
//   hands, discards, size   fewer of your own        guest   a rule for your hands (table.js, GUEST and short())
//   off                     your cards of one suit ('suit') or with a face ('face') are worth nothing
//   fog                     how many of the cards you draw lie face down
//   toll                    chips he walks off with whenever you play a hand
//   tricks                  how many tricks work on him      wise    he sees through every bait that can be refused
//   blank / jam / repo      your leftmost card, one at random every hand, one more after every hand: out of action
//   plain                   your school counts as Lv.1       proof   his Jokers cannot be switched off
//   more, moreD, mul, share his own hands, discards, score, and his cut of what you score
//   sack                    what is left of your total after your second hand     loose   the leader's ability does nothing to him
// k: what is put on the table to make up for it, so that every one of them is about as hard (found by simulation).
export const TITLES = [
  { id: 'thief', name: '神偷', art: 'smuggler', k: 0.88, fx: { toll: 2 }, desc: '你每出一手，他就偷走 2 枚黑籌碼。' },
  { id: 'guarded', name: '帶保鑣的', art: 'locker', k: 0.97, fx: { tricks: 1 }, desc: '這一場最多只能對他使 1 張暗手。' },
  { id: 'wise', name: '老江湖', art: 'professor', k: 0.9, fx: { wise: true }, desc: '除了躲不掉的，奇遇一定被他看穿。' },
  { id: 'auditor', name: '查帳員', art: 'tax_window', k: 0.93, fx: { blank: true }, needs: 'kit', desc: '你最左邊的莊家牌，這一場不能發動。' },
  { id: 'skeptic', name: '拆招的', art: 'medusa_mirror', k: 0.92, fx: { plain: true }, desc: '你的流派，這一場只算 Lv.1。' },
  { id: 'hasty', name: '急性子', art: 'time_clock', k: 1.13, fx: { hands: 1 }, desc: '你這一場少 1 次出牌。' },
  { id: 'tidy', name: '有潔癖的', art: 'laundry', k: 1.13, fx: { discards: 2 }, desc: '你這一場少 2 次棄牌。' },
  { id: 'rowdy', name: '人來瘋', art: 'joker_union', k: 1.24, fx: { size: 2 }, desc: '你這一場手牌上限 −2。' },
  { id: 'dim', name: '吹燈的', art: 'blackout', k: 1.24, fx: { fog: 0.25 }, desc: '你抽到的牌，每 4 張有 1 張蓋著。' },
  { id: 'picky', name: '挑花色的', art: 'tattoo', k: 1.13, fx: { off: 'suit' }, desc: '你的一種花色，這一場不算分。' },
  { id: 'rude', name: '不給面子的', art: 'barber', k: 1.02, fx: { off: 'face' }, desc: '你的 J、Q、K，這一場不算分。' },
  { id: 'reader', name: '讀心師', art: 'fortune_machine', k: 1.07, fx: { guest: 'once' }, desc: '你重複打同一種牌型，那一手只算一半。' },
  { id: 'grand', name: '愛看排場的', art: 'high_roller', k: 0.95, fx: { guest: 'five' }, desc: '你每一手都要打滿 5 張牌。' },
  { id: 'copycat', name: '模仿犯', art: 'mirror_hall', k: 0.96, fx: { share: 0.08 }, desc: '你每一手的得分，他也拿 8%。' },
  { id: 'iron', name: '鐵布衫', art: 'stone_lions', k: 0.92, fx: { proof: true }, desc: '他的小丑牌，不會被你停用。' },
  { id: 'owl', name: '夜貓子', art: 'stray_cat', k: 1.02, fx: { more: 1 }, desc: '他這一場多 1 次出牌。' },
  { id: 'whale', name: '大戶', art: 'purist', k: 1.04, fx: { mul: 1.2, pay: 6 }, desc: '他的得分 +20%；趕走他，多拿 6 枚黑籌碼。' },
  { id: 'shy', name: '慢熟的', art: 'elevator_stuck', k: 1.04, fx: { guest: 'slow' }, desc: '你的第一手只算一半。' },
  { id: 'killjoy', name: '掃興的', art: 'drunk_bet', k: 1.05, fx: { guest: 'damp' }, desc: '你的最後一手只算一半。' },
  { id: 'jammer', name: '鬧場的', art: 'busker', k: 0.94, fx: { jam: true }, needs: 'kit', desc: '每一手隨機有 1 張莊家牌不能發動。' },
  // the twelfth guest: 踢館
  { id: 'saint', name: '賭聖', art: 'lucky_cat', k: 1, final: true, fx: { more: 1, moreD: 2 }, desc: '他這一場多 1 次出牌、多 2 次棄牌。' },
  { id: 'repo', name: '收傢伙的', art: 'debt_collector', k: 1, final: true, needs: 'kit', fx: { repo: true }, desc: '你每出一手，就有 1 張莊家牌被他收走，這一場不能再發動。' },
  { id: 'wrecker', name: '拆塔的', art: 'quarry', k: 1.1, final: true, fx: { sack: 0.7 }, desc: '你打完第 2 手時，累積的分數少三成。' },
  { id: 'silencer', name: '封口的', art: 'tailor', k: 1.1, final: true, fx: { plain: true, tricks: 0 }, desc: '你的流派只算 Lv.1，暗手也不能使。' },
  { id: 'heirloom', name: '搶椅子的', art: 'shrine', k: 0.93, final: true, fx: { loose: true, mul: 1.1 }, desc: '坐鎮首領的干擾對他沒有用，他的得分還 +10%。' },
];
export const TITLE_MAP = Object.fromEntries(TITLES.map((t) => [t.id, t]));
export const TWICE = 1.12; // two at once are worse than one after the other
export const ACT = 3, ACTS = 4, DAWN = ACT * ACTS; // three guests to an act, four acts to a night
export const isVip = (wave) => wave % ACT === 0;
export const isLast = (wave) => wave % DAWN === 0;
export const actOf = (wave) => Math.floor((Math.max(1, wave) - 1) / ACT) + 1;

// ===== 桌檔: how hard a night is. Every table keeps the rules of the ones before it. =====
export const STAKES = [
  { id: 1, name: '白桌', color: '#e8e2d4', ink: '#2b1a22', desc: '撐過 12 位挑戰者，天就亮了。' },
  { id: 2, name: '紅桌', color: '#d8434b', ink: '#fff', desc: '一般的挑戰者，少付你 2 枚黑籌碼。' },
  { id: 3, name: '綠桌', color: '#2f9e5b', ink: '#fff', desc: '越晚上樓的挑戰者，比以前更強。' },
  { id: 4, name: '黑桌', color: '#2b2b38', ink: '#fff', desc: '每位貴客都有兩種本事。' },
  { id: 5, name: '藍桌', color: '#2f73d8', ink: '#fff', desc: '你每一場少 1 次棄牌。' },
  { id: 6, name: '紫桌', color: '#8b45c9', ink: '#fff', desc: '越晚上樓的挑戰者，再更強一些。' },
  { id: 7, name: '橘桌', color: '#e8862a', ink: '#2b1a00', desc: '後場的東西都貴 1 枚。' },
  { id: 8, name: '金桌', color: '#e6b450', ink: '#2b1a00', desc: '首領倒下時，帶走你最右邊的莊家牌。' },
];
