// 成就: what can be earned in 小丑牌 and in 莊家牌, and the book that keeps track of it.
// No DOM in here. Each entry either listens for something happening (on + test) or counts towards
// a goal (goal + at), and `at` may read the main game's profile, so old records are honoured.
import { BOSS_BLINDS, BOSS_DUOS, DECKS, HANDS, HAND_ORDER, JOKERS, JOKER_MAP, BUILDS, EVENTS, SIGNS, TRINES, ACT_GIFTS, VOLT_MAX, FUSE, ROCK_CARRY } from './data.js';
import { renamed, trineNamed } from './renamed.js';

export const ACH_KEY = 'jester_achievements_v1';
export const TIERS = { 1: { name: '銅', color: '#c98a53' }, 2: { name: '銀', color: '#b9c7d6' }, 3: { name: '金', color: '#f5c23b' } };

const LEGENDS = JOKERS.filter((j) => j.rarity === 'legendary').map((j) => j.id);
const FINISHERS = BOSS_BLINDS.filter((b) => b.finisher).map((b) => b.id);
const PLAIN_HANDS = HAND_ORDER.filter((h) => !HANDS[h].secret);
const SECRET_HANDS = HAND_ORDER.filter((h) => HANDS[h].secret);
const has = (o, ids) => ids.filter((id) => o && o[id]).length;
const isBoss = (e) => e.run.currentBlind?.kind === 'boss';
const floor = (m) => Math.max(m.bestAnte || 1, 1);
const DUOS = BOSS_DUOS.map((d) => d.id);
export const buildsHeld = (run) => BUILDS.map((b) => ({ id: b.id, n: run.jokers.filter((j) => b.core.includes(j.id) || b.support.includes(j.id) || b.legend === j.id).length }));

// art: a tile of the card sheets ('ev_…' are encounter icons), 'boss|id' or 'char|id'
export const MAIN = [
  { cat: '登塔', list: [
    { id: 'first_blind', tier: 1, art: 'welcome', name: '開張', desc: '打贏第一場盲注。', on: 'win', test: () => true, old: (m) => floor(m) > 1 },
    { id: 'floor4', tier: 1, art: 'ev_mirror_hall', name: '鏡子裡的贏家', desc: '通過第 4 關「鏡廳」。', goal: 1, at: (b, m) => (m.stagesCleared?.[4] ? 1 : 0) },
    { id: 'act1', tier: 2, art: 'joker', name: '笑聲要回來了', desc: '通過第 8 關，看到第一幕的結局。', goal: 1, at: (b, m) => Math.min(1, m.wins || 0) },
    { id: 'act2', tier: 3, art: 'boss|house', name: '輪到他離席', desc: '通過第 12 關，看到第二幕的結局。', goal: 1, at: (b, m) => Math.min(1, m.trueWins || 0) },
    { id: 'act3', tier: 3, art: 'boss|sun_orb', name: '天上也有人發牌', desc: '通過第 16 關，看到第三幕的結局。', goal: 1, at: (b, m) => Math.min(1, m.skyWins || 0) },
    { id: 'act4', tier: 3, art: 'boss|fate', name: '最後一張牌是你發的', desc: '通過第 20 關，看到第四幕的結局。', goal: 1, at: (b, m) => Math.min(1, m.starWins || 0) },
    { id: 'wins5', tier: 2, art: 'regular', name: '老主顧', desc: '通過第 8 關 5 次。', goal: 5, at: (b, m) => m.wins || 0 },
    { id: 'endless15', tier: 2, art: 'ev_lift_boy', name: '塔沒有頂', desc: '走到第 15 關。', goal: 15, at: (b, m) => floor(m) },
    { id: 'endless20', tier: 3, art: 'black_hole', name: '樓梯還在往上', desc: '走到第 20 關。', goal: 20, at: (b, m) => floor(m) },
    { id: 'endless25', tier: 3, art: 'ev_wish_mine', name: '數到沒有數字', desc: '走到第 25 關。', goal: 25, at: (b, m) => floor(m) },
    { id: 'gifts_all', tier: 2, art: 'ev_lost_found', name: '伴手禮', desc: `中場休息時，${ACT_GIFTS.length} 樣東西都帶上樓過。`, goal: ACT_GIFTS.length, at: (b) => b.size('gifts') },
    { id: 'all_partners', tier: 2, art: 'ev_joker_union', name: '全員到齊', desc: `解鎖全部 ${DECKS.length} 位搭檔。`, goal: DECKS.length, at: (b, m) => DECKS.filter((d) => !d.unlock || (d.unlock.boss ? m.bossesDefeated?.[d.unlock.boss] : m.stagesCleared?.[d.unlock.stage])).length },
    { id: 'decks3', tier: 2, art: 'trio', name: '換副牌也一樣', desc: '用 3 款不同的牌組通過第 8 關。', goal: 3, at: (b) => b.size('deckWins') },
    { id: 'decks11', tier: 3, art: 'court', name: '每一副牌都贏過', desc: `用全部 ${DECKS.length} 款牌組通過第 8 關。`, goal: DECKS.length, at: (b) => b.size('deckWins') },
  ] },
  { cat: '新搭檔', list: [
    { id: 'p_twin', tier: 1, art: 'char|twin', name: '鏡子裡外', desc: '用雙雙照出來的分身，湊出四條以上的牌型。', on: 'hand', test: (e) => e.run.played.some((c) => c.mirror) && !!e.plan.evalResult.contains.four_of_a_kind },
    { id: 'p_powder', tier: 1, art: 'char|powder', name: '說好數到三', desc: `把阿轟點著的牌等到 ×${FUSE[FUSE.length - 1]} 才打出去。`, on: 'hand', test: (e) => e.run.played.some((c) => c.lit != null && c.fuse >= FUSE.length - 1) },
    { id: 'p_moon', tier: 2, art: 'char|moon', name: '月圓之夜', desc: '第 3 關以後，讓滿月正好落在 Boss 戰，並且打贏。', on: 'win', test: (e) => isBoss(e) && e.run.ante >= 3 && e.run.moon()?.id === 'full' },
    { id: 'p_volt', tier: 1, art: 'char|volt', name: '一次亮完', desc: `讓阿伏把 ${VOLT_MAX} 格電全部放進同一手。`, on: 'hand', test: (e) => e.plan.surge >= VOLT_MAX },
    { id: 'p_rock', tier: 2, art: 'char|rock', name: '八張牌的一手', desc: `打出 5 張牌，再讓磐爺多丟 ${ROCK_CARRY} 顆石頭。`, on: 'hand', test: (e) => e.run.deckId === 'rock' && e.run.played.length >= 5 + ROCK_CARRY },
    { id: 'p_nine', tier: 2, art: 'char|nine', name: '貓有九條命', desc: '靠小九用命換來的那一手過關。', on: 'win', test: (e) => e.run.deckId === 'nine' && e.run.rescued > 0 },
  ] },
  { cat: '魔王', list: [
    { id: 'boss1', tier: 1, art: 'boss|hook', name: '第一個攔路的', desc: '擊敗第一位 Boss。', goal: 1, at: (b, m) => Math.min(1, Object.keys(m.bossesDefeated || {}).length) },
    { id: 'boss20', tier: 2, art: 'boss|wall', name: '一半的塔', desc: '擊敗過 20 位不同的 Boss。', goal: 20, at: (b, m) => has(m.bossesDefeated, BOSS_BLINDS.map((x) => x.id)) },
    { id: 'boss39', tier: 3, art: 'boss|crown', name: '沒有人攔得住', desc: `擊敗過全部 ${BOSS_BLINDS.length} 位 Boss。`, goal: BOSS_BLINDS.length, at: (b, m) => has(m.bossesDefeated, BOSS_BLINDS.map((x) => x.id)) },
    { id: 'relics', tier: 3, art: 'boss|vessel', name: '聖物收藏家', desc: `擊敗過全部 ${FINISHERS.length} 位終局 Boss。`, goal: FINISHERS.length, at: (b, m) => has(m.bossesDefeated, FINISHERS) },
    { id: 'duo1', tier: 1, art: 'boss|tooth', name: '二對一也行', desc: '打敗第一組雙 Boss。', goal: 1, at: (b, m) => Math.min(1, has(m.duosBeaten, DUOS)) },
    { id: 'duo10', tier: 2, art: 'boss|parrot', name: '成雙成對', desc: '打敗過 10 組不同的雙 Boss。', goal: 10, at: (b, m) => has(m.duosBeaten, DUOS) },
    { id: 'duo_all', tier: 3, art: 'boss|moon_orb', name: '專業拆夥', desc: `打敗過全部 ${DUOS.length} 組雙 Boss。`, goal: DUOS.length, at: (b, m) => has(m.duosBeaten, DUOS) },
    { id: 'duo_both', tier: 2, art: 'two_birds', name: '兩邊都看穿', desc: '同一場雙 Boss 戰裡，把兩位都趕下牌桌。', on: 'win', test: (e) => !!e.run.currentBlind?.boss2 && (e.run.bossesGone || 0) >= 2 },
    { id: 'weak10', tier: 1, art: 'detective', name: '看穿', desc: '打中破綻、讓 Boss 能力失效，累計 10 次。', goal: 10, at: (b) => b.n('weak') },
    { id: 'weak50', tier: 2, art: 'ev_informant', name: '全都寫在臉上', desc: '打中破綻、讓 Boss 能力失效，累計 50 次。', goal: 50, at: (b) => b.n('weak') },
    { id: 'forms15', tier: 2, art: 'boss|mask', name: '換了衣服也認得', desc: '擊敗過 15 種 Boss 變種。', goal: 15, at: (b) => b.size('forms') },
    { id: 'one_hand', tier: 2, art: 'one_sword', name: '一刀兩斷', desc: '第 3 關以後，只用 1 手打敗 Boss。', on: 'win', test: (e) => isBoss(e) && e.run.ante >= 3 && e.run.roundHands === 1 },
    { id: 'no_discard', tier: 1, art: 'delayed', name: '手上這些就夠了', desc: '一張都不棄，打敗 Boss。', on: 'win', test: (e) => isBoss(e) && !e.run.roundDiscards },
    { id: 'last_breath', tier: 1, art: 'dusk', name: '最後一口氣', desc: '用最後一次出牌打敗 Boss。', on: 'win', test: (e) => isBoss(e) && e.run.handsLeft === 0 },
  ] },
  { cat: '牌型與分數', list: [
    { id: 'hands9', tier: 1, art: 'runner', name: '基本功', desc: `打出過全部 ${PLAIN_HANDS.length} 種基本牌型。`, goal: PLAIN_HANDS.length, at: (b) => b.count('hands', PLAIN_HANDS) },
    { id: 'hands_secret', tier: 3, art: 'family', name: '不存在的牌型', desc: `打出過全部 ${SECRET_HANDS.length} 種隱藏牌型。`, goal: SECRET_HANDS.length, at: (b) => b.count('hands', SECRET_HANDS) },
    { id: 'four_types', tier: 2, art: 'symphony', name: '什麼都會一點', desc: '同一回合打出 4 種不同的牌型。', on: 'hand', test: (e) => new Set(e.run.usedHandsThisRound || []).size >= 4 },
    { id: 'lv10', tier: 2, art: 'observatory', name: '練到爐火純青', desc: '把任何一種牌型升到 Lv.10。', goal: 10, at: (b) => b.n('topLevel') },
    { id: 'lv20', tier: 3, art: 'star', name: '一招走天下', desc: '把任何一種牌型升到 Lv.20。', goal: 20, at: (b) => b.n('topLevel') },
    { id: 'score5', tier: 1, art: 'half', name: '十萬一手', desc: '單手得分 100,000 以上。', on: 'hand', test: (e) => e.plan.handTotal >= 1e5, old: (m) => (m.bestHand || 0) >= 1e5 },
    { id: 'score6', tier: 2, art: 'space', name: '百萬一手', desc: '單手得分 1,000,000 以上。', on: 'hand', test: (e) => e.plan.handTotal >= 1e6, old: (m) => (m.bestHand || 0) >= 1e6 },
    { id: 'score9', tier: 3, art: 'supernova', name: '數字寫不下了', desc: '單手得分 1,000,000,000 以上。', on: 'hand', test: (e) => e.plan.handTotal >= 1e9, old: (m) => (m.bestHand || 0) >= 1e9 },
  ] },
  { cat: '牌種與星座', list: [
    { id: 'boom3', tier: 1, art: 'chain_blast', name: '轟', desc: '一手炸掉 3 張以上的炸藥牌。', on: 'hand', test: (e) => e.plan.bombs >= 3 },
    { id: 'charged', tier: 1, art: 'charger', name: '充飽了', desc: '把一張電池牌充到 6 格。', on: 'state', test: (e) => e.run.deck.some((c) => c.enh === 'battery' && c.charge >= 6) },
    { id: 'twins5', tier: 2, art: 'gemini', name: '五張等於十張', desc: '一手打出 5 張都會計分的雙生牌。', on: 'hand', test: (e) => e.plan.evalResult.scoringCards.filter((c) => c.enh === 'twin').length >= 5 },
    { id: 'spirits8', tier: 2, art: 'wisp', name: '墓園客滿', desc: '棄牌堆裡同時躺著 8 張亡魂牌。', on: 'state', test: (e) => e.run.discardPile.filter((c) => c.enh === 'spirit').length >= 8 },
    { id: 'signs_all', tier: 2, art: 'pocket_scope', name: '星盤點滿', desc: `用過全部 ${SIGNS.length} 種星座牌。`, goal: SIGNS.length, at: (b) => b.count('signs', SIGNS.map((t) => t.id)) },
    { id: 'trines_all', tier: 3, art: 'southern_cross', name: '四象俱全', desc: `連成過全部 ${TRINES.length} 種大三角。`, goal: TRINES.length, at: (b) => b.count('trines', TRINES.map((t) => t.id)) },
    { id: 'trines3', tier: 3, art: 'ophiuchus', name: '今晚星象真好', desc: '同一局連成 3 個大三角。', on: 'state', test: (e) => e.run.trines.length >= 3 },
  ] },
  { cat: '小丑牌與流派', list: [
    { id: 'own50', tier: 1, art: 'stamp_album', name: '集郵', desc: '擁有過 50 種不同的小丑牌。', goal: 50, at: (b) => b.size('jokers') },
    { id: 'own150', tier: 2, art: 'abstract', name: '塔裡都是熟人', desc: '擁有過 150 種不同的小丑牌。', goal: 150, at: (b) => b.size('jokers') },
    { id: 'own_all', tier: 3, art: 'ev_costume_trunk', name: '一個都不少', desc: `擁有過全部 ${JOKERS.length} 種小丑牌。`, goal: JOKERS.length, at: (b) => b.count('jokers', JOKERS.map((j) => j.id)) },
    { id: 'legend1', tier: 2, art: 'soul', name: '傳說降臨', desc: '得到第一張傳說小丑牌。', goal: 1, at: (b) => Math.min(1, b.count('jokers', LEGENDS)) },
    { id: 'legends', tier: 3, art: 'ringmaster', name: `${LEGENDS.length} 段傳說`, desc: `擁有過全部 ${LEGENDS.length} 張傳說小丑牌。`, goal: LEGENDS.length, at: (b) => b.count('jokers', LEGENDS) },
    { id: 'negative', tier: 1, art: 'ectoplasm', name: '負負得正', desc: '擁有一張負片版本的小丑牌。', on: 'state', test: (e) => e.run.jokers.some((j) => j.ed === 'neg') },
    { id: 'eight', tier: 2, art: 'riffraff', name: '擠不下了', desc: '同時擁有 8 張小丑牌。', on: 'state', test: (e) => e.run.jokers.length >= 8 },
    { id: 'shiny', tier: 2, art: 'hologram', name: '閃閃發光', desc: '5 張以上的小丑牌，每一張都帶著版本。', on: 'state', test: (e) => e.run.jokers.length >= 5 && e.run.jokers.every((j) => j.ed) },
    { id: 'grown', tier: 2, art: 'snowball', name: '越養越大', desc: '把一張小丑牌養到 ×5 倍率以上。', on: 'state', test: (e) => e.run.jokers.some((j) => (j.state?.xmult || 1) >= 5) },
    { id: 'build4', tier: 1, art: 'compass', name: '找到路了', desc: '同時擁有 4 張同一個流派的小丑牌。', on: 'state', test: (e) => buildsHeld(e.run).some((x) => x.n >= 4) },
    { id: 'builds16', tier: 3, art: 'world', name: '每條路都走過', desc: `在每一個流派（共 ${BUILDS.length} 種）都湊到過 4 張小丑牌。`, goal: BUILDS.length, at: (b) => b.size('builds') },
    { id: 'stone15', tier: 2, art: 'golem', name: '鐵石心腸', desc: '牌組裡同時有 15 張石頭牌。', on: 'state', test: (e) => e.run.deck.filter((c) => c.enh === 'stone').length >= 15 },
  ] },
  { cat: '錢、奇遇與挑戰', list: [
    { id: 'money50', tier: 1, art: 'piggy', name: '口袋很深', desc: '身上有 $50。', on: 'state', test: (e) => e.run.money >= 50 },
    { id: 'money150', tier: 2, art: 'midas', name: '金庫也是這樣開始的', desc: '身上有 $150。', on: 'state', test: (e) => e.run.money >= 150 },
    { id: 'broke', tier: 2, art: 'vagabond', name: '身無分文也要上', desc: '第 3 關以後，身上 $0 打敗 Boss。', on: 'win', test: (e) => isBoss(e) && e.run.ante >= 3 && e.run.money <= 0 },
    { id: 'vouchers8', tier: 2, art: 'overstock', name: '券券在握', desc: '同一局擁有 8 張優惠券。', on: 'state', test: (e) => e.run.vouchers.length >= 8 },
    { id: 'events35', tier: 1, art: 'tour_guide', name: '什麼人都遇過', desc: '遇過 35 種塔內奇遇。', goal: 35, at: (b, m) => Object.keys(m.eventsSeen || {}).length },
    { id: 'events_all', tier: 3, art: 'ev_meteor_shower', name: '所有的夜晚', desc: `遇過全部 ${EVENTS.length} 種塔內奇遇。`, goal: EVENTS.length, at: (b, m) => has(Object.fromEntries(Object.keys(m.eventsSeen || {}).map((k) => [k, 1])), EVENTS.map((x) => x.id)) },
    { id: 'wager', tier: 1, art: 'ev_high_roller', name: '願賭服輸，但沒輸', desc: '贏下一場奇遇裡的對賭。', on: 'win', test: (e) => (e.run.cashout?.rows || []).some((r) => /對賭贏了/.test(r.label)) },
    { id: 'skips6', tier: 2, art: 'throwback', name: '有門不走', desc: '一局之內跳過 6 次盲注。', on: 'state', test: (e) => e.run.skips >= 6 },
    { id: 'thin', tier: 2, art: 'erosion', name: '瘦身成功', desc: '牌組只剩 30 張以下，打敗 Boss。', on: 'win', test: (e) => isBoss(e) && e.run.deck.length <= 30 },
    { id: 'alone', tier: 3, art: 'stuntman', name: '不靠別人', desc: '第 3 關以後，一張小丑牌都沒有，打敗 Boss。', on: 'win', test: (e) => isBoss(e) && e.run.ante >= 3 && e.run.jokers.length === 0 },
    { id: 'no_reroll', tier: 3, art: 'reroll_surplus', name: '有什麼就買什麼', desc: '整局不重擲商店，通過第 8 關。', on: 'state', test: (e) => e.run.phase === 'victory' && e.run.victoryKind === 'act1' && e.run.feat?.whole && !e.run.feat.rerolls },
  ] },
  { cat: '隱藏', list: [
    { id: 'h_exact', tier: 2, art: 'ev_time_clock', secret: true, name: '剛剛好', desc: '過關時，得分只比目標多不到 1%。', on: 'win', test: (e) => e.run.roundScore >= e.run.targetScore && e.run.roundScore < e.run.targetScore * 1.01 },
    { id: 'h_overkill', tier: 2, art: 'ev_rockslide', secret: true, name: '太用力了', desc: '一手打出目標分數的 100 倍。', on: 'hand', test: (e) => e.plan.handTotal >= e.run.targetScore * 100 },
    { id: 'h_red', tier: 3, art: 'char|red', secret: true, name: '他戴著你的臉', desc: '不靠任何搭檔，用無名小丑的紅色牌組打敗莊家。', on: 'win', test: (e) => e.run.currentBlind?.boss?.id === 'house' && e.run.deckId === 'red' },
    { id: 'h_noon', tier: 3, art: 'boss|sun_orb', secret: true, name: '天亮不了，或黑不了', desc: '在第 16 關只趕走日輪或月輪其中一位，再打敗落單的另一位。', on: 'win', test: (e) => e.run.currentBlind?.duo === 'orrery' && e.run.bossesGone === 1 },
    { id: 'h_script', tier: 3, art: 'ev_old_friend', secret: true, name: '不照劇本', desc: '在第 20 關，沒有一手是照命運寫的打，還是贏了。', on: 'win', test: (e) => e.run.currentBlind?.duo === 'sisters' && !e.run.fateFollowed },
    { id: 'h_first', tier: 1, art: 'ev_lost_found', secret: true, name: '明天再來', desc: '在第 1 關就輸掉。', on: 'over', test: (e) => e.run.ante === 1 },
    { id: 'h_banana', tier: 1, art: 'gros_michel', secret: true, name: '滅絕事件', desc: '親眼看著大米歇爾蕉滅絕。', on: 'state', test: (e) => !!e.run.grosExtinct },
  ] },
];

// ---------------------------------------------------------------- 莊家牌
export const DEALER_CARDS = 95; // how many there are (reverse/kit.js; the tests compare)
export const REVERSE = [
  { cat: '坐莊', list: [
    { id: 'r_first', tier: 1, art: 'ev_voucher_desk', name: '開門大吉', desc: '第一次把挑戰者趕下樓。', on: 'r_fight', test: (e) => e.out.won },
    { id: 'r_five', tier: 1, art: 'ev_joker_union', name: '訪客名單', desc: '趕走 5 位不同的挑戰者。', goal: 5, at: (b) => b.size('r_beaten') },
    { id: 'r_all', tier: 2, art: 'ev_photo_booth', name: '十一位都來過了', desc: '趕走全部 11 位挑戰者（可以分好幾晚）。', goal: 11, at: (b) => b.size('r_beaten') },
    { id: 'r_night4', tier: 1, art: 'ev_elevator_stuck', name: '站穩腳步', desc: '同一晚趕走 4 位挑戰者。', goal: 4, at: (b) => b.n('r_night') },
    { id: 'r_night7', tier: 2, art: 'ev_toll_guard', name: '閉門羹', desc: '同一晚趕走 7 位挑戰者。', goal: 7, at: (b) => b.n('r_night') },
    { id: 'r_night11', tier: 3, art: 'ev_shrine', name: '守住霓虹塔', desc: '同一晚趕走 11 位挑戰者。', goal: 11, at: (b) => b.n('r_night') },
    { id: 'r_night16', tier: 3, art: 'ev_stargazer', name: '燈一直沒有熄', desc: '同一晚趕走 16 位挑戰者。', goal: 16, at: (b) => b.n('r_night') },
    { id: 'r_falls', tier: 2, art: 'ev_stone_lions', name: '門口的鈴鐺掉了一地', desc: '累計趕走 50 位挑戰者。', goal: 50, at: (b) => b.n('r_falls') },
    { id: 'r_black', tier: 2, art: 'char|black', name: '今晚換我值夜', desc: '趕走夜鴉。', on: 'r_fight', test: (e) => e.out.won && e.out.who === 'black' },
  ] },
  { cat: '首領', list: [
    { id: 'r_masters3', tier: 1, art: 'boss|bell', name: '換張臉坐坐', desc: '3 位不同的塔頂首領趕走過挑戰者。', goal: 3, at: (b) => b.size('r_masters') },
    { id: 'r_masters8', tier: 3, art: 'boss|looking_glass', name: '莊家的八張臉', desc: '塔頂 8 位首領都趕走過挑戰者。', goal: 8, at: (b) => b.size('r_masters') },
    { id: 'r_staff', tier: 3, art: 'ev_professor', name: '人事檔案', desc: '31 位手下都當過首領，也都趕走過挑戰者。', goal: 31, at: (b) => b.size('r_staff') },
    { id: 'r_pact3', tier: 1, art: 'ev_twin_dealers', name: '全部門出動', desc: '三名同部門的首領都還站著，趕走挑戰者。', on: 'r_fight', test: (e) => e.out.won && e.pact >= 3 },
    { id: 'r_home', tier: 2, art: 'ev_laundry', name: '主場優勢', desc: '首領在自己部門的場地上趕走挑戰者 5 次。', goal: 5, at: (b) => b.n('r_home') },
    { id: 'r_counter', tier: 2, art: 'ev_clover', name: '對症下藥', desc: '用標著「剋」的首領趕走挑戰者 10 次。', goal: 10, at: (b) => b.n('r_counter') },
    { id: 'r_solo', tier: 3, art: 'boss|crown', name: '背水一戰', desc: '只剩一名首領之後，又趕走 3 位挑戰者。', on: 'r_fight', test: (e) => e.out.won && e.game.stats.solo >= 3 },
    { id: 'r_learn', tier: 1, art: 'ev_wax_stall', name: '練出新招', desc: '讓一位首領練出新的招式。', on: 'r_fight', test: (e) => !!e.out.learnt },
    { id: 'r_medic', tier: 2, art: 'ev_mender', name: '起來，還沒完', desc: '扶起一位倒下的首領。', on: 'r_card', test: (e) => e.id === 'medic' },
  ] },
  { cat: '流派與莊家牌', list: [
    { id: 'r_school4', tier: 1, art: 'dk_sleeve', name: '換個手法', desc: '用 4 種不同的流派趕走過挑戰者。', goal: 4, at: (b) => b.size('r_schools') },
    { id: 'r_school11', tier: 3, art: 'dk_ledger', name: '十二門功夫', desc: '12 種流派都趕走過挑戰者。', goal: 12, at: (b) => b.size('r_schools') },
    { id: 'r_open7', tier: 2, art: 'dk_score', name: '偷師', desc: '學會 8 種原本不會的流派。', goal: 8, at: (b) => b.size('r_opened') },
    { id: 'r_secret', tier: 1, art: 'dk_chain', name: '奧義', desc: '把流派練到 Lv.4，學會奧義。', on: 'r_card', test: (e) => e.game.level() >= 4 },
    { id: 'r_master', tier: 3, art: 'dk_gong', name: '一派宗師', desc: '流派 Lv.5 的時候，趕走今晚第 7 位以後的挑戰者。', on: 'r_fight', test: (e) => e.out.won && e.out.level >= 5 && e.game.sent >= 7 },
    { id: 'r_star3', tier: 1, art: 'dk_encore', name: '三顆星', desc: '把一張莊家牌升到 3 星。', on: 'r_card', test: (e) => e.game.kit.some((c) => c.lv >= 3) },
    { id: 'r_full5', tier: 2, art: 'dk_recall', name: '滿桌', desc: '手上 5 張莊家牌都有 2 星以上。', on: 'r_card', test: (e) => e.game.kit.length === 5 && e.game.kit.every((c) => c.lv >= 2) },
    { id: 'r_kit20', tier: 1, art: 'dk_tips', name: '收牌成冊', desc: '拿過 20 種不同的莊家牌。', goal: 20, at: (b) => b.size('r_kit') },
    { id: 'r_kitall', tier: 3, art: 'dk_roll', name: '整副莊家牌', desc: `${DEALER_CARDS} 種莊家牌都拿過。`, goal: DEALER_CARDS, at: (b) => b.size('r_kit') },
    { id: 'r_legend', tier: 3, art: 'dk_swan', name: '只在傳說裡', desc: '拿到一張傳說莊家牌。', on: 'r_card', test: (e) => e.game.kit.some((c) => ['nonstop', 'chief', 'swan', 'faceless', 'gilded'].includes(c.id)) },
  ] },
  { cat: '天亮與貴客', list: [
    { id: 'r_dawn1', tier: 2, art: 'sun', name: '天亮了', desc: '一晚撐過 12 位挑戰者。', goal: 1, at: (b) => Math.min(1, b.n('r_dawns')) },
    { id: 'r_dawn5', tier: 3, art: 'dk_nonstop', name: '全年無休', desc: '撐到天亮 5 次。', goal: 5, at: (b) => b.n('r_dawns') },
    { id: 'r_dawnset', tier: 3, art: 'dk_faceless', name: '六種天亮的方法', desc: '用 6 種不同的流派撐到天亮。', goal: 6, at: (b) => b.size('r_dawnset') },
    { id: 'r_stake4', tier: 2, art: 'ev_high_roller', name: '換張桌子', desc: '在黑桌（或更難的桌檔）撐到天亮。', goal: 4, at: (b) => b.n('r_stake') },
    { id: 'r_stake8', tier: 3, art: 'dk_brick', name: '金桌的主人', desc: '在金桌撐到天亮。', goal: 8, at: (b) => b.n('r_stake') },
    { id: 'r_full3', tier: 3, art: 'dk_family', name: '一位都沒少', desc: '三名首領都站著，撐到天亮。', on: 'r_fight', test: (e) => !!e.out.dawn && e.game.standing().length === 3 },
    { id: 'r_vip1', tier: 1, art: 'ev_purist', name: '貴客慢走', desc: '趕走第一位貴客。', goal: 1, at: (b) => Math.min(1, b.n('r_vips')) },
    { id: 'r_vip25', tier: 2, art: 'dk_ticket', name: '貴客名冊', desc: '累計趕走 25 位貴客。', goal: 25, at: (b) => b.n('r_vips') },
    { id: 'r_titles', tier: 3, art: 'dk_wall', name: '什麼本事都見過', desc: '趕走過全部 25 種貴客。', goal: 25, at: (b) => b.size('r_titles') },
  ] },
  { cat: '後場與牌靴', list: [
    { id: 'r_packs20', tier: 1, art: 'jumbo_std', name: '拆包裝的聲音', desc: '在後場拆 20 個補充包。', goal: 20, at: (b) => b.n('r_packs') },
    { id: 'r_tickets12', tier: 2, art: 'gift_threshold', name: '牆上貼滿了', desc: '兌換過 12 種優惠券。', goal: 12, at: (b) => b.size('r_tickets') },
    { id: 'r_edition', tier: 1, art: 'neon_sign', name: '會發光的那張', desc: '拿到一張閃卡、全息、多彩或負片的莊家牌。', on: 'r_card', test: (e) => e.game.kit.some((c) => c.ed) },
    { id: 'r_level6', tier: 2, art: 'jupiter', name: '莊家的拿手牌', desc: '把一種牌型升到 Lv.6。', on: 'r_state', test: (e) => Object.values(e.game.levels).some((n) => n >= 6) },
    { id: 'r_marks15', tier: 2, art: 'workshop', name: '沒有一張是乾淨的', desc: '牌靴裡有 15 張動過手腳的牌。', on: 'r_state', test: (e) => e.game.shoe.filter((c) => c.enh || c.seal).length >= 15 },
    { id: 'r_thin40', tier: 2, art: 'dk_thin', name: '輕裝上陣', desc: '牌靴只剩 40 張以下。', on: 'r_state', test: (e) => e.game.shoe.length <= 40 },
    { id: 'r_affairs', tier: 2, art: 'ev_night_kitchen', name: '夜裡什麼都有', desc: '遇過 18 種夜裡的事。', goal: 18, at: (b) => b.size('r_affairs') },
  ] },
  { cat: '牌桌', list: [
    { id: 'r_flush', tier: 1, art: 'ev_high_roller', name: '莊家也會打牌', desc: '親手打出同花以上的牌型。', on: 'r_play', test: (e) => e.play.x.ord >= 5 },
    { id: 'r_sf', tier: 3, art: 'ev_goldsmith', name: '全場安靜', desc: '親手打出同花順。', on: 'r_play', test: (e) => e.play.x.type === 'straight_flush' },
    { id: 'r_big', tier: 2, art: 'ev_quarry', name: '桌子在震', desc: '單手拿下 100,000 分。', goal: 100000, at: (b) => b.n('r_hand') },
    { id: 'r_four', tier: 2, art: 'ev_tarot_reader', name: '四手四樣', desc: '一場打出 4 種不同的牌型，並且趕走他。', on: 'r_fight', test: (e) => e.out.won && new Set(e.out.types).size >= 4 },
    { id: 'r_crush', tier: 2, art: 'ev_rockslide', name: '門都沒有', desc: '他打完所有手，連你的四分之一都不到。', on: 'r_fight', test: (e) => e.out.won && e.out.foe < e.out.me * 0.25 },
    { id: 'r_last5', tier: 2, art: 'ev_time_clock', name: '壓軸', desc: '你打最後一手之前還落後，最後還是趕走他。', on: 'r_fight', test: (e) => e.out.won && e.out.behind },
    { id: 'r_junk', tier: 2, art: 'ev_recycler', name: '一張都不換', desc: '整場沒有棄牌就趕走他。', on: 'r_fight', test: (e) => e.out.won && e.out.tossed === 0 },
    { id: 'r_rich', tier: 1, art: 'ev_lucky_cat', name: '籌碼山', desc: '手上有 25 枚黑籌碼。', on: 'r_state', test: (e) => e.game.chips >= 25 },
  ] },
  { cat: '奇遇與暗手', list: [
    { id: 'r_bait', tier: 1, art: 'ev_fountain', name: '願者上鉤', desc: '讓挑戰者上鉤 15 次。', goal: 15, at: (b) => b.n('r_bait') },
    { id: 'r_traps', tier: 2, art: 'ev_vending', name: '十四種餌', desc: '14 種奇遇都用過。', goal: 14, at: (b) => b.size('r_traps') },
    { id: 'r_venues', tier: 2, art: 'ev_blackout', name: '每一層都裝潢過', desc: '13 種場地都用過。', goal: 13, at: (b) => b.size('r_venues') },
    { id: 'r_tricks', tier: 1, art: 'ev_cardsharp', name: '手比眼快', desc: '使出 50 張暗手。', goal: 50, at: (b) => b.n('r_tricks') },
    { id: 'r_tricks14', tier: 2, art: 'ev_smuggler', name: '十根手指十四種把戲', desc: '14 種暗手都使過。', goal: 14, at: (b) => b.size('r_trickset') },
    { id: 'r_clean', tier: 3, art: 'ev_old_friend', name: '光明正大', desc: '同一晚一張暗手都不用，趕走 4 位挑戰者。', on: 'r_fight', test: (e) => e.out.won && e.game.sent >= 4 && e.game.stats.tricks === 0 },
  ] },
  { cat: '隱藏', list: [
    { id: 'rh_close', tier: 2, art: 'ev_mirror_hall', secret: true, name: '就差一點點', desc: '趕走他時，他離你只差不到 3%。', on: 'r_fight', test: (e) => e.out.won && e.out.foe >= e.out.me * 0.97 },
    { id: 'rh_face', tier: 2, art: 'char|red', secret: true, name: '這張臉現在是我的', desc: '用莊家趕走無名小丑。', on: 'r_fight', test: (e) => e.out.won && e.out.leader.id === 'house' && e.out.who === 'red' },
    { id: 'rh_saw', tier: 2, art: 'ev_saw_box', secret: true, name: '變不回來', desc: '大鋸箱讓他失去一張稀有或傳說小丑牌。', on: 'r_trap', test: (e) => e.game.trapResult?.id === 'saw_box' && ['rare', 'legendary'].includes(JOKER_MAP[e.lost]?.rarity) },
    { id: 'rh_lost', tier: 1, art: 'ev_lost_found', secret: true, name: '他坐上了你的椅子', desc: '三名首領都倒下。', on: 'r_end', test: () => true },
    { id: 'rh_broke', tier: 1, art: 'ev_debt_collector', secret: true, name: '口袋是空的', desc: '身上一枚黑籌碼都沒有，還是趕走了貴客。', on: 'r_fight', test: (e) => e.out.won && e.out.vip && e.game.chips === e.out.chips },
    { id: 'rh_switch', tier: 1, art: 'dk_drown', secret: true, name: '叛出師門', desc: '同一晚改投別的流派。', on: 'r_switch', test: () => true },
  ] },
];
export const SETS = { main: MAIN, rev: REVERSE };
export const listOf = (which) => SETS[which].flatMap((g) => g.list);
const RANKS = {
  main: [[0, '忘了名字的小丑'], [5, '熟面孔'], [12, '牌桌常客'], [22, '塔裡的老手'], [34, '千燈城的傳說'], [46, '把笑聲贏回來的人'], [62, '星星也叫得出名字的人']],
  rev: [[0, '代班荷官'], [4, '領班'], [9, '樓層經理'], [15, '塔主'], [22, '真正的莊家'], [29, '千燈城的夜'], [45, '不夜城的主人']],
};

// What is on file, under today's names
function onFile() {
  const s = JSON.parse(renamed(localStorage.getItem(ACH_KEY)) || 'null');
  if (s?.sets?.sets) {
    const { sets, ...rest } = s.sets;
    s.sets = { ...rest, trines: { ...rest.trines, ...Object.fromEntries(Object.keys(sets).map((k) => [trineNamed(k), 1])) } };
  }
  return s;
}

export class Book {
  constructor(which, { meta = () => ({}), onUnlock = () => {} } = {}) {
    this.which = which; this.meta = meta; this.onUnlock = onUnlock; this.off = false;
    this.read();
  }
  read() {
    let s = null;
    try { s = onFile(); } catch {}
    this.firstTime = !s?.since?.[this.which];
    this.store = { got: {}, n: {}, sets: {}, since: {}, ...(s && typeof s === 'object' ? s : {}) };
  }
  // The other game may be open in another tab with the same book: what it wrote is kept, never overwritten.
  save() {
    if (this.off) return;
    const s = this.store;
    s.since[this.which] = s.since[this.which] || Date.now();
    try {
      const o = onFile() || {};
      s.got = { ...o.got, ...s.got };
      s.since = { ...o.since, ...s.since };
      for (const [k, v] of Object.entries(o.n || {})) s.n[k] = Math.max(v, s.n[k] || 0);
      for (const [k, v] of Object.entries(o.sets || {})) s.sets[k] = { ...v, ...s.sets[k] };
      localStorage.setItem(ACH_KEY, JSON.stringify(s));
    } catch {}
  }
  // ----- Tallies -----
  n(k) { return this.store.n[k] || 0; }
  add(k, by = 1) { if (by) { this.store.n[k] = this.n(k) + by; this.dirty = true; } }
  best(k, v) { if (v > this.n(k)) { this.store.n[k] = v; this.dirty = true; } }
  size(k) { return Object.keys(this.store.sets[k] || {}).length; }
  count(k, ids) { return has(this.store.sets[k], ids); }
  put(k, id) { const s = (this.store.sets[k] = this.store.sets[k] || {}); if (!s[id]) { s[id] = 1; this.dirty = true; } }
  // ----- Asking -----
  has(id) { return !!this.store.got[id]; }
  progress(a) {
    if (!a.goal) return null;
    return [Math.min(a.goal, this.has(a.id) ? a.goal : a.at(this, this.meta()) || 0), a.goal];
  }
  total() { return listOf(this.which).length; }
  done() { return listOf(this.which).filter((a) => this.has(a.id)).length; }
  title() { const d = this.done(); return [...RANKS[this.which]].reverse().find(([n]) => d >= n)[1]; }
  nextTitle() { const d = this.done(); return RANKS[this.which].find(([n]) => n > d) || null; }
  // ----- Earning -----
  _grant(a, out) { this.store.got[a.id] = Date.now(); this.dirty = true; out.push(a); }
  // Something happened: { run, plan … } for the main game, { game, out … } for the other
  fire(type, e = {}) {
    if (this.off) return [];
    const out = [];
    for (const a of listOf(this.which)) {
      if (this.has(a.id) || a.on !== type) continue;
      let ok = false;
      try { ok = !!a.test(e); } catch {}
      if (ok) this._grant(a, out);
    }
    this.scan(out);
    return out;
  }
  // Goals that count up, and what the old profile already proves
  scan(out = []) {
    if (this.off) return [];
    const m = this.meta();
    for (const a of listOf(this.which)) {
      if (this.has(a.id)) continue;
      if (a.goal ? (a.at(this, m) || 0) >= a.goal : this.firstTime && a.old && a.old(m)) this._grant(a, out);
    }
    const quiet = this.firstTime;
    if (this.dirty || this.firstTime) { this.firstTime = false; this.dirty = false; this.save(); }
    if (out.length) this.onUnlock(out, quiet);
    return out;
  }
}
