// Unlight Tribute — Original Gothic-Doll Character Cards, 32 Skills, Bosses, Quests & Double-Sided Action Deck

// Authentic Original Unlight 5-Color Action Card Palette:
// Red = Sword (劍), Green = Gun (槍), Blue = Shield (盾), Purple = Move (移), Gold = Special (特)!
export const CARD_TYPES = {
  sword:   { id: 'sword',   name: '劍', icon: '⚔', color: '#c62432', bg: '#4a141c', desc: '近距離攻擊值（紅劍）' },
  gun:     { id: 'gun',     name: '槍', icon: '✦', color: '#1f8c54', bg: '#123d2a', desc: '中／遠距離攻擊值（綠槍）' },
  shield:  { id: 'shield',  name: '盾', icon: '⛨', color: '#1e62b8', bg: '#132d4a', desc: '防禦階段防禦值（藍盾）' },
  move:    { id: 'move',    name: '移', icon: '❖', color: '#7d38ad', bg: '#2f194a', desc: '移動值與搶先攻權（紫移）' },
  special: { id: 'special', name: '特', icon: '★', color: '#d49616', bg: '#4a3812', desc: '發動角色必殺技（金特）' },
};

export const RANGES = {
  close: { id: 'close', label: '近距離', short: '近', weapon: 'sword', desc: '僅「劍」卡計入攻擊力' },
  mid:   { id: 'mid',   label: '中距離', short: '中', weapon: 'gun',   desc: '僅「槍」卡計入攻擊力' },
  long:  { id: 'long',  label: '遠距離', short: '遠', weapon: 'gun',   desc: '僅「槍」卡計入攻擊力' },
};

export const STATUS_INFO = {
  atkUp:    { name: '攻擊強化', short: 'ATK+', color: '#ff7866', good: true },
  defUp:    { name: '防禦強化', short: 'DEF+', color: '#66e0a8', good: true },
  movUp:    { name: '疾風加速', short: 'MOV+', color: '#d09cff', good: true },
  undying:  { name: '不死人偶', short: '不死', color: '#ffd966', good: true },
  poison:   { name: '劇毒',     short: '中毒', color: '#b86bff', good: false },
  burn:     { name: '灼燒',     short: '灼傷', color: '#ff9044', good: false },
  paralyze: { name: '麻痺',     short: '麻痺', color: '#ffe066', good: false },
  seal:     { name: '技能封印', short: '封印', color: '#9aa8c7', good: false },
  defDown:  { name: '破甲',     short: 'DEF-', color: '#ff5c8a', good: false },
};

export const CHARACTERS = [
  {
    id: 'albert',
    name: '阿爾伯特',
    enName: 'ALBERT',
    title: '蒼藍帝國近衛軍官',
    level: 'L5',
    maxHp: 10,
    atk: 7,
    def: 6,
    accent: '#4d9eff',
    portrait: './assets/portraits/albert.jpg',
    quote: '「戰場的勝負，在開火前便已算盡。」',
    skills: [
      {
        id: 'alb_snipe', name: '精密射擊', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 3 }, reqLabel: '中遠・槍3↑',
        desc: 'ATK+4，對手本回合防禦-2',
        apply(ctx) { ctx.atkBonus += 4; ctx.enemyDefBonus -= 2; },
      },
      {
        id: 'alb_thunder', name: '雷擊', phase: 'atk', ranges: ['close'],
        req: { sword: 3, move: 1 }, reqLabel: '近・劍3↑ 移1↑',
        desc: 'ATK+5，賦予對手「麻痺」2回合',
        apply(ctx) { ctx.atkBonus += 5; ctx.addEnemyStatus('paralyze', 2); },
      },
      {
        id: 'alb_thorn', name: '茨林', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '全防・特2↑',
        desc: 'DEF+5，若成功完全防禦則反彈 2 點直傷',
        apply(ctx) { ctx.defBonus += 5; ctx.thornCounter = 2; },
      },
      {
        id: 'alb_tactic', name: '智略', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '立即抽 2 張行動卡，自身獲得 ATK+2（2回合）',
        apply(ctx) { ctx.drawCards(2); ctx.addSelfStatus('atkUp', 2, 2); },
      },
    ],
  },
  {
    id: 'valde',
    name: '瓦爾德',
    enName: 'VALDE',
    title: '暗月黑太子',
    level: 'L5',
    maxHp: 12,
    atk: 8,
    def: 7,
    accent: '#d9384a',
    portrait: './assets/portraits/valde.jpg',
    quote: '「黑劍所指之處，唯餘沉寂。」',
    skills: [
      {
        id: 'val_smash', name: '猛擊', phase: 'atk', ranges: ['close'],
        req: { sword: 3 }, reqLabel: '近・劍3↑',
        desc: 'ATK+6，壓倒性的重劍斬擊',
        apply(ctx) { ctx.atkBonus += 6; },
      },
      {
        id: 'val_stance', name: '必殺架勢', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { move: 2, special: 1 }, reqLabel: '移・移2↑ 特1↑',
        desc: '移動值+3、必奪先攻並抽 1 張牌',
        apply(ctx) { ctx.movBonus += 3; ctx.forceInit = true; ctx.drawCards(1); },
      },
      {
        id: 'val_blood', name: '血之恩賜', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 3 }, reqLabel: '全防・盾3↑',
        desc: 'DEF+6，回復自身 2 點 HP',
        apply(ctx) { ctx.defBonus += 6; ctx.healSelf(2); },
      },
      {
        id: 'val_drain', name: '精神力吸收', phase: 'atk', ranges: ['close'],
        req: { sword: 4, special: 2 }, reqLabel: '近・劍4↑ 特2↑',
        desc: 'ATK+9，造成傷害的一半轉化為自身 HP',
        apply(ctx) { ctx.atkBonus += 9; ctx.lifesteal = 0.5; },
      },
    ],
  },
  {
    id: 'cain',
    name: '凱因',
    enName: 'CAIN',
    title: '紅蓮烈刃劍聖',
    level: 'L5',
    maxHp: 10,
    atk: 9,
    def: 5,
    accent: '#ff6038',
    portrait: './assets/portraits/cain.jpg',
    quote: '「只要踏入我的劍圍，一瞬間就夠了！」',
    skills: [
      {
        id: 'cain_draw', name: '抽刀', phase: 'atk', ranges: ['close'],
        req: { sword: 2 }, reqLabel: '近・劍2↑',
        desc: 'ATK+4，場上每張劍卡再額外 ATK+2',
        apply(ctx) { ctx.atkBonus += 4 + ctx.counts.sword * 2; },
      },
      {
        id: 'cain_rush', name: '閃光突進', phase: 'move', ranges: ['mid', 'long'],
        req: { sword: 2, move: 1 }, reqLabel: '移・劍2↑ 移1↑',
        desc: '強制突進至「近距離」並獲得 ATK+3（1回合）',
        apply(ctx) { ctx.forceRange = 'close'; ctx.addSelfStatus('atkUp', 1, 3); },
      },
      {
        id: 'cain_overlord', name: '霸王劍氣', phase: 'atk', ranges: ['close'],
        req: { sword: 5 }, reqLabel: '近・劍5↑',
        desc: 'ATK+10，並直接貫穿造成 2 點真實傷害',
        apply(ctx) { ctx.atkBonus += 10; ctx.directDamage(2); },
      },
      {
        id: 'cain_counter', name: '極意反擊', phase: 'def', ranges: ['close'],
        req: { sword: 2, shield: 2 }, reqLabel: '近防・劍2↑ 盾2↑',
        desc: 'DEF+5，防禦後必定反擊對手 2 點直傷',
        apply(ctx) { ctx.defBonus += 5; ctx.alwaysCounter = 2; },
      },
    ],
  },
  {
    id: 'lilith',
    name: '莉莉絲',
    enName: 'LILITH',
    title: '猩紅異質人偶',
    level: 'L5',
    maxHp: 9,
    atk: 8,
    def: 4,
    accent: '#e85cff',
    portrait: './assets/portraits/lilith.jpg',
    quote: '「破碎吧、崩壞吧……這才是人偶最美的瞬間♪」',
    skills: [
      {
        id: 'lil_suicide', name: '自殺傾向', phase: 'atk', ranges: ['mid', 'long'],
        req: { special: 2 }, reqLabel: '中遠・特2↑',
        desc: '自損 2 點 HP（不致死），本回合 ATK 暴增 +10！',
        apply(ctx) { ctx.selfDamage(2, true); ctx.atkBonus += 10; },
      },
      {
        id: 'lil_knives', name: '飛刀亂舞', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, sword: 2 }, reqLabel: '中遠・槍2↑ 劍2↑',
        desc: '先造成對手 2 點直接傷害，並且 ATK+5',
        apply(ctx) { ctx.directDamage(2); ctx.atkBonus += 5; },
      },
      {
        id: 'lil_undying', name: '不死人偶', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { special: 3 }, reqLabel: '全防・特3↑',
        desc: 'DEF+4，本回合獲得「不死」（HP 最低保留 1）',
        apply(ctx) { ctx.defBonus += 4; ctx.addSelfStatus('undying', 1, 1); },
      },
      {
        id: 'lil_aberrant', name: '異質者', phase: 'atk', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '全・HP≤4 且特2↑',
        cond(self) { return self.hp <= 4; },
        desc: '殘血必殺：依已損失 HP×2 額外追加 ATK！',
        apply(ctx) { ctx.atkBonus += (ctx.self.maxHp - ctx.self.hp) * 2 + 4; },
      },
    ],
  },
  {
    id: 'silas',
    name: '賽拉斯',
    enName: 'SILAS',
    title: '白銀聖殿騎士',
    level: 'L5',
    maxHp: 11,
    atk: 6,
    def: 8,
    accent: '#ffd86b',
    portrait: './assets/portraits/silas.jpg',
    quote: '「以聖光之名，封印一切虛妄與罪孽。」',
    skills: [
      {
        id: 'sil_seal', name: '封印枷鎖', phase: 'atk', ranges: ['mid', 'long'],
        req: { special: 2, move: 1 }, reqLabel: '中遠・特2↑ 移1↑',
        desc: '封印對手技能 2 回合，並造成 1 點直傷＋ATK+3',
        apply(ctx) { ctx.addEnemyStatus('seal', 2); ctx.directDamage(1); ctx.atkBonus += 3; },
      },
      {
        id: 'sil_heal', name: '聖光治癒', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 3 }, reqLabel: '移・特3↑',
        desc: '回復我方當前角色 3 點 HP 並淨化所有負面狀態',
        apply(ctx) { ctx.healSelf(3); ctx.cleanseSelf(); },
      },
      {
        id: 'sil_lance', name: '審判之槍', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 2, special: 1 }, reqLabel: '近中・劍2↑ 特1↑',
        desc: 'ATK+6，若對手處於異常狀態再追加 ATK+5',
        apply(ctx) { ctx.atkBonus += 6 + (ctx.enemyHasDebuff() ? 5 : 0); },
      },
      {
        id: 'sil_aegis', name: '神聖壁壘', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 4 }, reqLabel: '全防・盾4↑',
        desc: 'DEF+9，並獲得 DEF+2 護盾（2回合）',
        apply(ctx) { ctx.defBonus += 9; ctx.addSelfStatus('defUp', 2, 2); },
      },
    ],
  },
  {
    id: 'fenrir',
    name: '芬里爾',
    enName: 'FENRIR',
    title: '蒼狼狂犬戰士',
    level: 'L5',
    maxHp: 11,
    atk: 7,
    def: 6,
    accent: '#3fd4c8',
    portrait: './assets/portraits/fenrir.jpg',
    quote: '「傷口越深，我的獠牙就越鋒利！」',
    skills: [
      {
        id: 'fen_howl', name: '狂狼怒號', phase: 'atk', ranges: ['close'],
        req: { sword: 2, shield: 1 }, reqLabel: '近・劍2↑ 盾1↑',
        desc: 'ATK+5，每損失 1 點 HP 再追加 ATK+1',
        apply(ctx) { ctx.atkBonus += 5 + (ctx.self.maxHp - ctx.self.hp); },
      },
      {
        id: 'fen_dash', name: '疾風追獵', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { move: 2 }, reqLabel: '移・移2↑',
        desc: '移動值+3，並獲得 ATK+3（1回合）',
        apply(ctx) { ctx.movBonus += 3; ctx.addSelfStatus('atkUp', 1, 3); },
      },
      {
        id: 'fen_fang', name: '不屈之牙', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, special: 1 }, reqLabel: '全防・盾2↑ 特1↑',
        desc: 'DEF+5，自身獲得 ATK+3（2回合）',
        apply(ctx) { ctx.defBonus += 5; ctx.addSelfStatus('atkUp', 2, 3); },
      },
      {
        id: 'fen_rend', name: '連環撕裂', phase: 'atk', ranges: ['close'],
        req: { sword: 4 }, reqLabel: '近・劍4↑',
        desc: 'ATK+8，並賦予對手「灼燒」2回合（每回合扣1 HP）',
        apply(ctx) { ctx.atkBonus += 8; ctx.addEnemyStatus('burn', 2); },
      },
    ],
  },
  {
    id: 'raine',
    name: '雷恩',
    enName: 'RAINE',
    title: '霧巷暗影盜賊',
    level: 'L5',
    maxHp: 9,
    atk: 7,
    def: 5,
    accent: '#48d67a',
    portrait: './assets/portraits/raine.jpg',
    quote: '「別緊張，等煙散去時一切早就結束了。」',
    skills: [
      {
        id: 'rai_smoke', name: '狼煙', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, special: 1 }, reqLabel: '中遠・槍2↑ 特1↑',
        desc: 'ATK+3，賦予對手「麻痺」2回合並抽 1 張牌',
        apply(ctx) { ctx.atkBonus += 3; ctx.addEnemyStatus('paralyze', 2); ctx.drawCards(1); },
      },
      {
        id: 'rai_backstab', name: '背刺', phase: 'atk', ranges: ['close'],
        req: { sword: 3, move: 1 }, reqLabel: '近・劍3↑ 移1↑',
        desc: 'ATK+5，若對手處於異常狀態再暴增 ATK+7！',
        apply(ctx) { ctx.atkBonus += 5 + (ctx.enemyHasDebuff() ? 7 : 0); },
      },
      {
        id: 'rai_venom', name: '毒牙', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 2, special: 1 }, reqLabel: '近中・劍2↑ 特1↑',
        desc: 'ATK+4，賦予對手「劇毒」3回合（每回合扣1 HP）',
        apply(ctx) { ctx.atkBonus += 4; ctx.addEnemyStatus('poison', 3); },
      },
      {
        id: 'rai_steal', name: '劫掠之手', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '破壞對手 1 張手牌，並為自己抽 1 張行動卡',
        apply(ctx) { ctx.discardEnemy(1); ctx.drawCards(1); },
      },
    ],
  },
  {
    id: 'chrono',
    name: '克羅諾',
    enName: 'CHRONO',
    title: '時鐘塔因果魔偶',
    level: 'L5',
    maxHp: 9,
    atk: 6,
    def: 7,
    accent: '#f0b84a',
    portrait: './assets/portraits/chrono.jpg',
    quote: '「時間的齒輪正為你倒轉喔，準備好接受因果了嗎？」',
    skills: [
      {
        id: 'chr_wheel', name: '因果之輪', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '移動值+4 並強制奪得本回合先攻權！',
        apply(ctx) { ctx.movBonus += 4; ctx.forceInit = true; },
      },
      {
        id: 'chr_shift', name: '時空轉移', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { special: 2, shield: 2 }, reqLabel: '全防・特2↑ 盾2↑',
        desc: 'DEF+7，並立即抽取 1 張行動卡',
        apply(ctx) { ctx.defBonus += 7; ctx.drawCards(1); },
      },
      {
        id: 'chr_karma', name: '因果律', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 3, special: 2 }, reqLabel: '中遠・槍3↑ 特2↑',
        desc: 'ATK+8，並施加「破甲（DEF-3）」2回合',
        apply(ctx) { ctx.atkBonus += 8; ctx.addEnemyStatus('defDown', 2, 3); },
      },
      {
        id: 'chr_steal', name: '命運竊取', phase: 'atk', ranges: ['close', 'mid', 'long'],
        req: { special: 3 }, reqLabel: '全・特3↑',
        desc: '造成 3 點直接貫穿傷害，並賦予自身 ATK+3 / DEF+3',
        apply(ctx) { ctx.directDamage(3); ctx.addSelfStatus('atkUp', 2, 3); ctx.addSelfStatus('defUp', 2, 3); },
      },
    ],
  },
];

export const CHAR_MAP = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

export const SQUAD_PRESETS = [
  { id: 'imperial', name: '帝國近衛隊', ids: ['albert', 'valde', 'silas'], desc: '均衡攻防＋回復封印，最適合新手與長線決戰' },
  { id: 'crimson',  name: '紅蓮斬殺隊', ids: ['cain', 'fenrir', 'valde'],  desc: '極致近戰壓制＋高倍率劍卡連斬' },
  { id: 'doll',     name: '異質控場隊', ids: ['lilith', 'raine', 'chrono'], desc: '異常狀態＋殘血反殺＋強搶先攻的華麗連招' },
];

export const QUESTS = [
  {
    id: 'q1', num: 'I', name: '霧影古堡前庭', sub: '見習人偶師的試煉',
    difficulty: '★☆☆☆☆', aiSmart: 0.45, hpBonus: -1,
    enemies: ['raine', 'fenrir', 'albert'],
    rewardTitle: '銀月紋章',
  },
  {
    id: 'q2', num: 'II', name: '血月迴廊', sub: '雙劍與狂犬的截殺',
    difficulty: '★★☆☆☆', aiSmart: 0.62, hpBonus: 0,
    enemies: ['cain', 'fenrir', 'valde'],
    rewardTitle: '猩紅誓約',
  },
  {
    id: 'q3', num: 'III', name: '鐘樓審判席', sub: '聖光封印與因果逆轉',
    difficulty: '★★★☆☆', aiSmart: 0.78, hpBonus: 1,
    enemies: ['silas', 'chrono', 'albert'],
    rewardTitle: '時之齒輪',
  },
  {
    id: 'q4', num: 'IV', name: '虛無大聖堂', sub: '異質人偶的瘋狂圓舞曲',
    difficulty: '★★★★☆', aiSmart: 0.90, hpBonus: 2,
    enemies: ['lilith', 'raine', 'valde'],
    rewardTitle: '星幽碎片',
  },
  {
    id: 'q5', num: 'V', name: '蒼白聖女之座', sub: '終極 3v3 魔王試煉（全能力強化）',
    difficulty: '★★★★★', aiSmart: 1.0, hpBonus: 3, bossBoost: true,
    enemies: ['valde', 'lilith', 'chrono'],
    rewardTitle: '導都的繼承者',
  },
];

// Authentic Unlight-style 52-card Double-Sided Action Deck!
// Every card has TOP and BOTTOM sides — players can FLIP any card 180 degrees to use its other half!
export function createActionDeck() {
  const templates = [
    // Heavy Sword + utility bottoms (12)
    [{ type: 'sword', val: 1 }, { type: 'shield', val: 1 }, 2],
    [{ type: 'sword', val: 2 }, { type: 'move',   val: 1 }, 2],
    [{ type: 'sword', val: 3 }, { type: 'shield', val: 1 }, 2],
    [{ type: 'sword', val: 3 }, { type: 'gun',    val: 2 }, 2],
    [{ type: 'sword', val: 4 }, { type: 'move',   val: 1 }, 2],
    [{ type: 'sword', val: 5 }, { type: 'shield', val: 2 }, 2],
    // Gun + utility bottoms (12)
    [{ type: 'gun',   val: 1 }, { type: 'move',   val: 1 }, 2],
    [{ type: 'gun',   val: 2 }, { type: 'shield', val: 2 }, 2],
    [{ type: 'gun',   val: 3 }, { type: 'sword',  val: 1 }, 2],
    [{ type: 'gun',   val: 3 }, { type: 'move',   val: 2 }, 2],
    [{ type: 'gun',   val: 4 }, { type: 'shield', val: 1 }, 2],
    [{ type: 'gun',   val: 5 }, { type: 'sword',  val: 2 }, 2],
    // Shield + counter bottoms (10)
    [{ type: 'shield', val: 2 }, { type: 'sword',  val: 2 }, 2],
    [{ type: 'shield', val: 3 }, { type: 'gun',    val: 2 }, 2],
    [{ type: 'shield', val: 3 }, { type: 'move',   val: 1 }, 2],
    [{ type: 'shield', val: 4 }, { type: 'sword',  val: 1 }, 2],
    [{ type: 'shield', val: 5 }, { type: 'special', val: 1 }, 2],
    // Move + tactical bottoms (8)
    [{ type: 'move',  val: 1 }, { type: 'sword',  val: 3 }, 2],
    [{ type: 'move',  val: 2 }, { type: 'shield', val: 2 }, 2],
    [{ type: 'move',  val: 2 }, { type: 'gun',    val: 3 }, 2],
    [{ type: 'move',  val: 3 }, { type: 'special', val: 1 }, 2],
    // Special ★ Skill trigger cards (10)
    [{ type: 'special', val: 1 }, { type: 'sword',  val: 2 }, 2],
    [{ type: 'special', val: 1 }, { type: 'gun',    val: 2 }, 2],
    [{ type: 'special', val: 2 }, { type: 'shield', val: 2 }, 2],
    [{ type: 'special', val: 2 }, { type: 'move',   val: 2 }, 2],
    [{ type: 'special', val: 3 }, { type: 'sword',  val: 3 }, 2],
  ];

  const deck = [];
  let uid = 1;
  for (const [top, bottom, count] of templates) {
    for (let i = 0; i < count; i++) {
      deck.push({
        uid: uid++,
        top: { ...top },
        bottom: { ...bottom },
        flipped: false,
      });
    }
  }
  return deck;
}
