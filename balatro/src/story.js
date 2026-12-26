// Story layer for 小丑牌：霓虹賭局 — chapter stages, Boss lore and endings.
// Pure data + tiny helpers; the engine never depends on this file.

export const PROLOGUE = {
  title: '序章　千燈城',
  lines: [
    '千燈城沒有白天。城中央那座霓虹塔，從一樓到塔頂，每一層都有人把最重要的東西輸在牌桌上。',
    '你是個忘了自己名字的小丑。名字、笑聲，連同那張會笑的臉，全在某一晚輸給了塔頂的「莊家」。',
    '今晚你帶著一副舊牌回來。規矩很簡單：一層一層贏上去，把屬於你的東西贏回來。',
  ],
};

// One stage per ante. `tint` recolours the swirling background while you are on that floor.
export const CHAPTERS = [
  { ante: 1, act: 1, name: '後巷牌桌', en: 'BACK ALLEY', tint: { c1: [0.16, 0.47, 0.34], c2: [0.09, 0.30, 0.25], c3: [0.04, 0.13, 0.11] },
    intro: '雨還在下。霓虹塔的後門只開給兩種人：送貨的，和不怕輸的。看門人掀開雨布，底下是一張缺角的牌桌。' },
  { ante: 2, act: 1, name: '霓虹酒廊', en: 'NEON LOUNGE', tint: { c1: [0.55, 0.22, 0.50], c2: [0.12, 0.30, 0.48], c3: [0.06, 0.08, 0.16] },
    intro: '電鋼琴在七拍子裡打轉。這一層的客人都笑得很大聲，仔細看，他們的笑都是租來的。' },
  { ante: 3, act: 1, name: '輪盤大廳', en: 'ROULETTE HALL', tint: { c1: [0.62, 0.20, 0.16], c2: [0.10, 0.36, 0.22], c3: [0.07, 0.09, 0.07] },
    intro: '十二座輪盤同時轉動，卻沒有一顆珠子落下。發牌員說：在這裡，運氣是按次計費的。' },
  { ante: 4, act: 1, name: '鏡廳', en: 'HALL OF MIRRORS', tint: { c1: [0.30, 0.52, 0.62], c2: [0.34, 0.30, 0.56], c3: [0.07, 0.10, 0.16] },
    intro: '每一面鏡子裡的你都在打不同的牌。有幾個你已經輸光了，正隔著玻璃看你。' },
  { ante: 5, act: 1, name: '貴賓包廂', en: 'VIP ROOM', tint: { c1: [0.52, 0.12, 0.22], c2: [0.42, 0.30, 0.08], c3: [0.10, 0.05, 0.07] },
    intro: '絲絨門簾後面沒有籌碼聲。這裡的人下注用的是年份、記憶，和別人的名字。' },
  { ante: 6, act: 1, name: '空中花園', en: 'SKY GARDEN', tint: { c1: [0.22, 0.56, 0.30], c2: [0.50, 0.28, 0.46], c3: [0.05, 0.12, 0.10] },
    intro: '塔的第六層種滿了不會謝的花。園丁提醒你別聞：香味是莊家的，聞了要付錢。' },
  { ante: 7, act: 1, name: '金庫迴廊', en: 'VAULT CORRIDOR', tint: { c1: [0.60, 0.46, 0.14], c2: [0.20, 0.24, 0.30], c3: [0.08, 0.08, 0.09] },
    intro: '長廊兩側是一格格保險箱，鎖著歷代挑戰者輸掉的東西。你認出其中一格，上面掛著你的舊鈴鐺。' },
  { ante: 8, act: 1, name: '塔頂王座', en: 'THE CROWN', tint: { c1: [0.70, 0.18, 0.34], c2: [0.30, 0.12, 0.50], c3: [0.07, 0.04, 0.12] },
    intro: '最後一層沒有屋頂。王座是空的，桌上只擺著一件聖物——莊家讓它替自己出牌。' },
  { ante: 9, act: 2, name: '地下當鋪', en: 'THE PAWNSHOP', tint: { c1: [0.46, 0.34, 0.16], c2: [0.16, 0.22, 0.20], c3: [0.06, 0.06, 0.05] },
    intro: '你贏回了笑聲，電梯卻沒有停在一樓。地下一層的當鋪掌櫃翻著帳本：「你的名字，還押在更下面。」' },
  { ante: 10, act: 2, name: '鍋爐房', en: 'BOILER ROOM', tint: { c1: [0.78, 0.34, 0.10], c2: [0.36, 0.10, 0.08], c3: [0.10, 0.05, 0.04] },
    intro: '整座塔的霓虹，燒的是輸家的運氣。管線在頭頂轟隆作響，每一根都刻著一個人的名字。' },
  { ante: 11, act: 2, name: '檔案庫', en: 'THE ARCHIVE', tint: { c1: [0.24, 0.34, 0.52], c2: [0.14, 0.16, 0.26], c3: [0.05, 0.06, 0.10] },
    intro: '這裡收著每一局牌的紀錄，包括還沒打的。你翻到自己的那一頁，最後一行是空白的。' },
  { ante: 12, act: 2, name: '莊家的牌桌', en: 'THE HOUSE', tint: { c1: [0.38, 0.38, 0.42], c2: [0.10, 0.10, 0.14], c3: [0.02, 0.02, 0.03] },
    intro: '最深處只有一盞燈、一張桌、一個人。他抬起頭，戴著你的臉：「坐。最後一局，我親自發牌。」' },
];
export const ENDLESS_CHAPTER = {
  act: 3, name: '無盡迴廊', en: 'THE ENDLESS', tint: { c1: [0.30, 0.20, 0.62], c2: [0.10, 0.42, 0.52], c3: [0.05, 0.05, 0.14] },
  intro: '牌桌之後還有牌桌。沒有人要你留下，也沒有人攔著你繼續贏。',
};
export const ACT_NAMES = { 1: '第一幕　霓虹塔', 2: '第二幕　地下金庫', 3: '終幕之後' };

export function chapterFor(ante) {
  return CHAPTERS.find((c) => c.ante === ante) || { ...ENDLESS_CHAPTER, ante };
}
export function chapterLabel(ante) {
  return ante <= CHAPTERS.length ? `第 ${ante} 關` : `無盡 ${ante - CHAPTERS.length}`;
}

// title = the role they play in the tower; intro = what they say as the blind begins; defeat = their parting line.
export const BOSS_LORE = {
  hook:      { title: '收帳人',     intro: '欠莊家的，我一張一張勾回來。', defeat: '……這筆帳，先記著。' },
  water:     { title: '典獄長',     intro: '在我的牢裡，沒有人能換牌。', defeat: '水退了。走吧。' },
  needle:    { title: '裁縫',       intro: '一針見血。你只有一次機會。', defeat: '線斷了……你的手真穩。' },
  wall:      { title: '砌牆人',     intro: '我砌了四十年，還沒有人翻過去。', defeat: '原來牆也會倒。' },
  club:      { title: '草地管理員', intro: '我的地盤，不准長梅花。', defeat: '草又長出來了。' },
  goad:      { title: '馴馬師',     intro: '黑桃太野，我替你拔掉。', defeat: '韁繩鬆了。' },
  head:      { title: '鎖匠',       intro: '心這種東西，鎖起來最安全。', defeat: '鑰匙給你。' },
  window:    { title: '玻璃匠',     intro: '方塊？我全嵌進窗框裡了。', defeat: '窗破了，風真大。' },
  eye:       { title: '監視者',     intro: '同樣的把戲，我不看第二次。', defeat: '我眨眼了。' },
  plant:     { title: '園丁的寵物', intro: '（它對著你的 J、Q、K 流口水。）', defeat: '（它打了個嗝，吐出一頂王冠。）' },
  manacle:   { title: '獄卒',       intro: '手伸出來。牌，少拿一張。', defeat: '鎖生鏽了。' },
  psychic:   { title: '占卜師',     intro: '我已經看見你要出五張。少一張都不算。', defeat: '這一手，我沒算到。' },
  pillar:    { title: '老柱子',     intro: '打過的牌會留下回音，回音不能再用。', defeat: '……安靜了。' },
  curtain:   { title: '舞台監督',   intro: '燈光，暗。開場的牌先別看。', defeat: '謝幕。' },
  serpent:   { title: '耳語者',     intro: '慢慢來，一次只給你三張。', defeat: '嘶——算你快。' },
  mouth:     { title: '美食家',     intro: '我只吃一種口味，第一口由你決定。', defeat: '飽了。' },
  flint:     { title: '打火匠',     intro: '你的牌型，我先敲掉一半。', defeat: '火熄了。' },
  arm:       { title: '拳師',       intro: '出什麼牌型，我就把它打回原形。', defeat: '好拳。' },
  hourglass: { title: '計時員',     intro: '拖得越久，我要的越多。', defeat: '時間到。你贏。' },
  mask:      { title: '化妝師',     intro: '人頭牌都戴上面具了，猜猜誰是誰？', defeat: '妝花了。' },
  taxman:    { title: '稅務官',     intro: '贏可以，利息歸公。', defeat: '收據開給你。' },
  tooth:     { title: '牙醫',       intro: '每出一張，拔你一塊錢。', defeat: '下次記得預約。' },
  ox:        { title: '鬥牛',       intro: '老是同一招？我就頂走你的錢包。', defeat: '哞……' },
  magnet:    { title: '電工',       intro: '花俏的強化牌，通通給我消磁。', defeat: '跳電了。' },
  frost:     { title: '冰雕師',     intro: '你的小丑，我一個一個冰起來。', defeat: '春天來了。' },
  craps:     { title: '擲骰手',     intro: '別看牌了，看骰子。今晚運氣說了算。', defeat: '……你連骰子都敢沒收？' },
  tide:      { title: '燈塔看守',   intro: '潮來的時候出手，潮退的時候閉嘴。', defeat: '退潮了。燈還亮著，你走吧。' },
  puppet:    { title: '提線師',     intro: '你以為是你在出牌？線在我手上。', defeat: '線斷了……原來你一直有自己的手。' },
  domino:    { title: '骨牌師',     intro: '一張接一張，斷了就從頭來。', defeat: '嘩啦啦——全倒了，倒得真漂亮。' },
  metronome: { title: '指揮家',     intro: '漸強，漸強，再漸強！不准給我放慢。', defeat: '……安可。' },
  spider:    { title: '織網人',     intro: '別急著走。坐下，留幾張牌陪我。', defeat: '網破了。下次換我等你。' },
  crown:     { title: '聖物・莊家的野心', intro: '（王冠只戴在更高的頭上。每一手，都得比上一手更大。）', defeat: '（王冠滾到你腳邊。太重了，你沒撿。）' },
  looking_glass: { title: '聖物・莊家的虛榮', intro: '（鏡子只照出你的一部分。剩下的，它收下了。）', defeat: '（鏡子碎了。每一片裡都是你。）' },
  heart:     { title: '聖物・莊家的心',   intro: '（它每跳一下，你就有一個同伴說不出話。）', defeat: '（心跳停了。裡面是空的。）' },
  leaf:      { title: '聖物・莊家的耐心', intro: '（葉子蓋住了整副牌。它在等你放棄一個同伴。）', defeat: '（葉子枯了，落在你的帽尖上。）' },
  vessel:    { title: '聖物・莊家的胃口', intro: '（杯子深不見底。要填滿它，得拿出三倍的本事。）', defeat: '（杯子滿了，溢出來的全是別人的籌碼。）' },
  acorn:     { title: '聖物・莊家的記性', intro: '（它搖了搖，你的小丑們忘了自己站在哪。）', defeat: '（殼裂開了，裡面是一張舊合照。）' },
  bell:      { title: '聖物・莊家的規矩', intro: '（鐘響一聲，你的手就自己伸向某一張牌。）', defeat: '（鐘啞了。）' },
  house:     { title: '戴著你的臉的人',   intro: '花色？今晚由我決定哪一門不算數。', defeat: '……輪到你離席了。' },
};

export const ENDINGS = {
  act1: {
    title: '第一幕　終',
    big: '擊敗塔頂聖物！',
    lines: [
      '聖物在你面前裂成兩半，裡面滾出一枚溫熱的鈴鐺。你把它繫回帽尖，搖了搖——笑聲回來了。',
      '電梯門打開。面板上所有樓層的按鈕都熄了，只剩一個向下的箭頭。',
    ],
    next: '進入第二幕：地下金庫',
  },
  act2: {
    title: '終幕　離席',
    big: '擊敗莊家！',
    lines: [
      '莊家攤開最後一手牌，是五張空白。「我早就沒有自己的牌了。」他摘下你的臉，底下什麼也沒有。',
      '「每個贏到這裡的人，都得決定要不要坐我的位子。」',
      '你把臉戴回去，報上自己的名字，然後站起來。身後的霓虹一層一層熄滅——真正的贏家，是懂得離席的人。',
    ],
    next: '留在牌桌：無盡迴廊',
  },
};

// ===== Partner characters — one per deck =====
// You are always the nameless jester; each other deck is lent by someone you freed from a Boss.
export const CHARACTERS = {
  red: {
    name: '無名小丑', title: '丟了笑聲的人',
    bio: '就是你。名字、笑聲和那張會笑的臉都押在塔頂，身上只剩一副舊牌，和多換一次牌的壞習慣。',
    quote: '（搖了搖帽尖。少了一枚鈴鐺，沒有聲音。）',
  },
  green: {
    name: '錢伯', title: '退休的老帳房',
    bio: '在金庫迴廊管了四十年的帳，比誰都清楚利息是莊家放的餌。他一毛利息都不領：沒打完的手數找他折現，你在商店每花五塊，他再摸出一塊零錢找給你。',
    quote: '「利息是借來的，零錢才是你的。」',
  },
  magic: {
    name: '小幻', title: '逃班的魔術學徒',
    bio: '表演廳的學徒，把師父的魔術帽押在地下當鋪換賭本。你一路打進當鋪，他順手把帽子和自己都贖了出來。袖子裡永遠多兩張牌，口袋也比別人多一格。',
    quote: '「看好了——其實我也不知道會變出什麼。」',
  },
  painted: {
    name: '朵朵', title: '替整座塔畫牌的人',
    bio: '在空中花園寫生的畫家，霓虹塔每一張牌都出自她的畫筆。她嫌檯面上擠五個小丑太吵；你每回合打出的第一手，她都忍不住挑一張素面的牌補上顏色。',
    quote: '「手上的顏色越多越好，檯面上的戲越少越好。」',
  },
  black: {
    name: '夜鴉', title: '只上夜班的荷官',
    bio: '鍋爐房那張牌桌的荷官，只在凌晨開桌。她的桌子比別人多一張椅子，願意讓你多帶一個幫手——但夜很短，牌要省著打。',
    quote: '「多一個幫手，少一次機會。很公平。」',
  },
  blue: {
    name: '阿青', title: '被扣薪的發牌員',
    bio: '後巷牌桌的發牌員，薪水被收帳人一張一張勾走。你替她趕走了收帳人，她就偷偷多發你一手，每打完一手還從袖口多滑一張牌過來——只是薪水還沒追回來，沒打完的手數換不了錢。',
    quote: '「規矩是四手。我的規矩是五手。」',
  },
  yellow: {
    name: '金滿', title: '逃稅的當鋪少東',
    bio: '把家當全藏在帽子裡，被稅務官追了三層樓。他不會打牌，但他有本金：那十塊他死也不拿出來，卻永遠算在你的利息裡。在他家的當鋪，當多少就贖多少。',
    quote: '「本金我出，利息你賺，五五分。」',
  },
  checkered: {
    name: '棋盤', title: '只剩兩種顏色的丑角',
    bio: '玻璃匠把他的方塊嵌進了窗框，梅花也跟著賠掉。他乾脆把整副牌染成黑與紅，從此只打同花。',
    quote: '「兩種顏色就夠了。多了反而湊不齊。」',
  },
  abandoned: {
    name: '無面', title: '被卸了妝的女伶',
    bio: '化妝師拿走了她的臉，連她牌裡的 J、Q、K 也一起變成空白。少了那十二張，她的牌反而比誰都整齊。',
    quote: '「沒有臉，就沒有人認得出我在偷笑。」',
  },
  nebula: {
    name: '星見', title: '算不準自己的占星師',
    bio: '占卜師的師妹。她看星星從來沒準過自己的命，卻總能替別人多留一個位置，放下一張還沒用上的牌。',
    quote: '「星星說你今晚會贏。星星昨天也這麼說。」',
  },
  ghost: {
    name: '前任', title: '上一個走到塔頂的人',
    bio: '他在最後一局輸給了莊家的心，從此留在塔頂，成了牌桌邊的一道冷風。他已經摸不到牌了，但還記得那些不該存在的牌怎麼用。',
    quote: '「我輸掉的那一手，你替我打完。」',
  },
};
