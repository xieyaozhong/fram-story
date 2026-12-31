// 夜裡的事: once in every act somebody turns up who is not here to play. Pure data; House._deal carries out the ops.
//   [chips, n]  [tricks, n]  [cards, n] venues and encounters  [level, n] random hand types  [fav, n] the one you play most
//   [enh, n, which?]  [stamp, n]  [remove, n, 'low'?]  [add, n, {…}] cards of the shoe
//   [kit, rarity?]  [star]  [edition]  [lose]  [auction, times]  [trade] 莊家牌
//   [rest] nobody is tired  [promote]  [size, n]  [tosses, n] for the rest of the night
//   [next, key, n] for the next guest: weak (his score), jokers (that many of them stay out), broke, late (a hand less), pay, mine (your multiplier)
//   [flip, p, ops if it works, ops if not]
// cost: black chips. need: 'kit' at least one 莊家牌, 'room' a free place, 'plain' one without an edition, 'star' one that can still grow.
export const AFFAIRS = [
  { id: 'cleaner', art: 'lost_found', name: '打掃阿姨', text: '「昨天在桌子底下掃到的，是你們的嗎？」她提著一整箱東西。',
    choices: [{ label: '收下籌碼', desc: '拿 5 枚黑籌碼。', ops: [['chips', 5]] }, { label: '順便掃一掃牌靴', desc: '牌靴裡最小的 3 張牌離開。', ops: [['remove', 3, 'low']] }, { label: '收下那把鑰匙', desc: '拿 2 張暗手。', ops: [['tricks', 2]] }] },
  { id: 'old_hand', art: 'old_friend', name: '退休的老荷官', text: '他在你的位子旁邊坐下來：「手還記得嗎？我看看你發牌。」',
    choices: [{ label: '請他指點', cost: 4, desc: '你最常打的牌型升 2 級。', ops: [['fav', 2]] }, { label: '請他摸一摸牌', desc: '隨機 2 張牌加上增強。', ops: [['enh', 2]] }, { label: '陪他聊到換班', desc: '三位首領都休息夠了，再拿 1 張暗手。', ops: [['rest'], ['tricks', 1]] }] },
  { id: 'blackout', art: 'blackout', name: '整棟跳電', text: '啪的一聲，什麼都看不見。黑暗裡，你的手比眼睛誠實。',
    choices: [{ label: '摸黑動手腳', desc: '隨機 2 張牌蓋上蠟封。', ops: [['stamp', 2]] }, { label: '先收錢再說', desc: '拿 6 枚黑籌碼；下一位挑戰者得分 +10%。', ops: [['chips', 6], ['next', 'weak', 1.1]] }, { label: '去修總開關', desc: '下一位挑戰者摸黑上樓：他有 1 張小丑牌整場不能發動。', ops: [['next', 'jokers', 1]] }] },
  { id: 'stray', art: 'stray_cat', name: '牌桌上的貓', text: '牠踩過你的籌碼，在牌靴上面轉了三圈，趴下。',
    choices: [{ label: '餵牠一口', cost: 2, desc: '一半機率：1 張莊家牌多了版本；一半機率：牠吃完就走。', need: 'plain', ops: [['flip', 0.5, [['edition']], []]] }, { label: '讓牠睡', desc: '牌靴裡 2 張牌變成萬能牌。', ops: [['enh', 2, 'wild']] }, { label: '抱去後巷', desc: '後巷的牆角有 4 枚黑籌碼。', ops: [['chips', 4]] }] },
  { id: 'broker', art: 'informant', name: '賣消息的人', text: '鑰匙孔另一邊的眼睛眨了眨：「樓下排隊的那幾位，我都認識。」',
    choices: [{ label: '買他的消息', cost: 5, desc: '下一位挑戰者有 2 張小丑牌整場不能發動。', ops: [['next', 'jokers', 2]] }, { label: '賣你的消息', desc: '拿 8 枚黑籌碼；下一位挑戰者得分 +15%。', ops: [['chips', 8], ['next', 'weak', 1.15]] }, { label: '把鑰匙孔塞住', desc: '什麼都沒發生。', ops: [] }] },
  { id: 'drunk', art: 'drunk_bet', name: '醉客不肯走', text: '「再、再來一把！猜對算我的，猜錯也算我的！」',
    choices: [{ label: '跟他賭 5 枚', cost: 5, desc: '一半機率拿回 13 枚。', ops: [['flip', 0.5, [['chips', 13]], []]] }, { label: '叫車送他', desc: '他把口袋裡的東西都塞給你：1 張暗手、2 枚黑籌碼。', ops: [['tricks', 1], ['chips', 2]] }] },
  { id: 'tailor', art: 'tailor', name: '袖子要改嗎', text: '裁縫量了量你的手腕：「這裡，可以再藏兩張。」',
    choices: [{ label: '改一個暗袋', cost: 4, desc: '拿 3 張暗手。', ops: [['tricks', 3]] }, { label: '改幾張牌', cost: 3, desc: '隨機 4 張牌加上增強。', ops: [['enh', 4]] }, { label: '補個釦子就好', desc: '拿 1 張暗手。', ops: [['tricks', 1]] }] },
  { id: 'smuggler', art: 'smuggler', name: '大衣底下', text: '他掀開大衣，裡頭掛滿了不該出現在這棟樓的東西。',
    choices: [{ label: '挑那張最貴的', cost: 8, need: 'room', desc: '拿 1 張稀有的莊家牌。', ops: [['kit', 3]] }, { label: '挑一把便宜的', cost: 2, desc: '3 張有增強的牌放進牌靴。', ops: [['add', 3, { enh: true }]] }, { label: '要他繳過路費', desc: '拿 4 枚黑籌碼。', ops: [['chips', 4]] }] },
  { id: 'auction', art: 'auction', name: '內部拍賣', text: '槌子已經舉起來了：「莊家也可以賣東西。三倍，一次、兩次……」',
    choices: [{ label: '賣掉最值錢的那張', need: 'kit', desc: '賣價最高的莊家牌，用 3 倍賣掉。', ops: [['auction', 3]] }, { label: '標下那盒星圖', cost: 5, desc: '隨機 3 種牌型各升 1 級。', ops: [['level', 3]] }, { label: '只看不買', desc: '收 3 枚場地費。', ops: [['chips', 3]] }] },
  { id: 'shrine', art: 'shrine', name: '樓梯間的小廟', text: '香灰還是熱的。看來今晚不只你一個人來拜過。',
    choices: [{ label: '添香油', cost: 6, need: 'star', desc: '隨機 1 張莊家牌升 1 顆星。', ops: [['star']] }, { label: '求一支籤', desc: '三分之二機率 2 種牌型各升 1 級；三分之一機率掉 3 枚黑籌碼。', ops: [['flip', 0.67, [['level', 2]], [['chips', -3]]]] }, { label: '拜一拜就好', desc: '三位首領都休息夠了。', ops: [['rest']] }] },
  { id: 'union', art: 'joker_union', name: '首領們要開會', text: '他們排成一排站在你桌前，誰都不說話，但牌子上寫得很清楚。',
    choices: [{ label: '全部加薪', cost: 8, desc: '還站著的首領都提拔 1 次。', ops: [['promote', 'all']] }, { label: '只加一個人', cost: 3, desc: '坐鎮的首領提拔 1 次。', ops: [['promote']] }, { label: '請大家喝茶', desc: '大家都休息夠了；下一場你的倍率 +15%。', ops: [['rest'], ['next', 'mine', 0.15]] }] },
  { id: 'mirror', art: 'mirror_hall', name: '鏡子裡的莊家', text: '他坐的位子跟你一樣，桌上的牌卻比你好。',
    choices: [{ label: '跟他換一張', need: 'kit', desc: '隨機 1 張莊家牌，換成高一級稀有度的另一張（1 顆星）。', ops: [['trade']] }, { label: '照著他抄', desc: '你最好的 1 張牌，在牌靴裡多 1 張複製品。', ops: [['add', 1, 'best']] }, { label: '打破鏡子', desc: '3 張牌變成玻璃牌。', ops: [['enh', 3, 'glass']] }] },
  { id: 'pawn', art: 'pawn_window', name: '什麼都收的當鋪', text: '「手牌、手氣、手指頭——你有哪一樣是多的？」',
    choices: [{ label: '當掉一點手氣', desc: '拿 13 枚黑籌碼；整晚的手牌上限 −1。', ops: [['chips', 13], ['size', -1]] }, { label: '當掉一點耐心', need: 'room', desc: '拿 1 張稀有的莊家牌；整晚每一場少 1 次棄牌。', ops: [['kit', 3], ['tosses', -1]] }, { label: '都不當', desc: '學徒塞給你 1 張試用品：拿 2 張場地或奇遇。', ops: [['cards', 2]] }] },
  { id: 'copier', art: 'photocopier', name: '影印機在印東西', text: '沒有人按，它自己吐紙。每一張，都是你牌靴裡的牌。',
    choices: [{ label: '讓它印完', desc: '2 張隨機的 A 放進牌靴。', ops: [['add', 2, { rank: 14 }]] }, { label: '放你最好的那張上去', cost: 3, desc: '你最好的 1 張牌，在牌靴裡多 2 張複製品。', ops: [['add', 2, 'best']] }, { label: '拔插頭', desc: '紙匣裡夾著 4 枚黑籌碼。', ops: [['chips', 4]] }] },
  { id: 'snack', art: 'night_kitchen', name: '宵夜推車', text: '湯的味道比電梯還快，一層一層往上飄。',
    choices: [{ label: '請整層樓吃', cost: 5, desc: '大家都休息夠了；下一場你的倍率 +45%。', ops: [['rest'], ['next', 'mine', 0.45]] }, { label: '自己吃一碗', cost: 1, desc: '下一場你的倍率 +15%。', ops: [['next', 'mine', 0.15]] }, { label: '請樓下排隊的人吃', desc: '下一位挑戰者吃撐了：他少 1 次出牌，但你少收 3 枚。', ops: [['next', 'late', 1], ['next', 'pay', -3]] }] },
  { id: 'cheat', art: 'cardsharp', name: '當場抓到', text: '他的袖口露出一張 A。整桌的人都在看你怎麼處理。',
    choices: [{ label: '叫他教你', desc: '拿 2 張暗手。', ops: [['tricks', 2]] }, { label: '沒收那副牌', desc: '4 張撲克牌放進牌靴，其中 2 張有蠟封。', ops: [['add', 2, { seal: true }], ['add', 2, {}]] }, { label: '照規矩罰錢', desc: '拿 6 枚黑籌碼。', ops: [['chips', 6]] }] },
  { id: 'collector', art: 'fossil_hunter', name: '收舊牌的人', text: '「越舊越好，缺角的也收。」他把每一張牌都舉到燈下看。',
    choices: [{ label: '賣他 4 張舊牌', desc: '牌靴裡最小的 4 張牌離開，拿 4 枚黑籌碼。', ops: [['remove', 4, 'low'], ['chips', 4]] }, { label: '跟他換一張', cost: 2, desc: '1 張有增強和蠟封的牌放進牌靴。', ops: [['add', 1, { enh: true, seal: true }]] }, { label: '一張都不賣', desc: '他留下名片：隨機 1 種牌型升 1 級。', ops: [['level', 1]] }] },
  { id: 'renovate', art: 'quarry', name: '今晚要裝修', text: '工頭把圖紙攤在牌桌上：「敲這面，還是敲那面？」',
    choices: [{ label: '多隔一張桌子', cost: 9, desc: '整晚的手牌上限 +1。', ops: [['size', 1]] }, { label: '多鋪幾個場地', desc: '抽 3 張場地或奇遇。', ops: [['cards', 3]] }, { label: '把舊櫃子拆了賣', need: 'kit', desc: '隨機 1 張莊家牌不見了，拿 10 枚黑籌碼。', ops: [['lose'], ['chips', 10]] }] },
];
export const AFFAIR_MAP = Object.fromEntries(AFFAIRS.map((a) => [a.id, a]));
