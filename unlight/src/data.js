// Unlight — Official CC BY-ND 4.0 Asset Mapping + MIT-Licensed Complete 77-Character Roster (#01-#77), 308 Official Skills, 6 Quests & Double-Sided Action Deck
import { EXTRA_CHARACTERS, EXTRA_CARD_LEVELS, EXTRA_CARD_STATS } from './fullRosterData.js';

// Official unmodified Unlight-Images asset paths (CC BY-ND 4.0, © CPA / Techway — served verbatim without modification!)
export const OFFICIAL_ASSETS = {
  actionCards: {
    sword:   './assets/official/game/acswd.swf',
    gun:     './assets/official/game/acbow.swf',
    shield:  './assets/official/game/acdef.swf',
    move:    './assets/official/game/acmove.swf',
    special: './assets/official/game/acstar.swf',
  },
  diceIcons: {
    atk: './assets/official/game/dice_atk.swf',
    def: './assets/official/game/dice_def.swf',
  },
  textures: {
    diceAtk:    './assets/official/tex/dice.png',      // Original Black Sword Attack Die UV texture
    diceDef:    './assets/official/tex/dice_red.png',  // Original White Shield Defense Die UV texture
    diceCrit:   './assets/official/tex/dice_c.png',
    diceFumble: './assets/official/tex/dice_f.png',
    deck:       './assets/official/tex/deck.png',      // Original Midnight Butterfly Card Back
  },
  freeBgSwf: './assets/official/bg/bg_btl09a.swf',
};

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
    officialNo: '01',
    name: '艾伯李斯特',
    enName: 'EVARIST',
    title: '古朗德利尼亞帝國騎士',
    level: 'L5',
    maxHp: 10,
    atk: 7,
    def: 6,
    accent: '#4d9eff',
    portrait: './assets/portraits/albert.jpg',
    officialCard: './assets/official/chara/cc01_05.swf',
    officialStand: './assets/official/stand/standchara01.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara01_skl00.swf',
      './assets/official/cutin/cutinchara01_skl01.swf',
      './assets/official/cutin/cutinchara01_skl02.swf',
      './assets/official/cutin/cutinchara01_skl03.swf',
    ],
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
    officialNo: '03',
    name: '古魯瓦爾多',
    enName: 'GRUNWALD',
    title: '暗月黑太子',
    level: 'L5',
    maxHp: 12,
    atk: 8,
    def: 7,
    accent: '#d9384a',
    portrait: './assets/portraits/valde.jpg',
    officialCard: './assets/official/chara/cc03_05.swf',
    officialStand: './assets/official/stand/standchara03.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara03_skl00.swf',
      './assets/official/cutin/cutinchara03_skl01.swf',
      './assets/official/cutin/cutinchara03_skl02.swf',
      './assets/official/cutin/cutinchara03_skl03.swf',
    ],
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
    officialNo: '14',
    name: '弗雷特里西',
    enName: 'FRIEDRICH',
    title: '紅蓮閃光雙刃劍士',
    level: 'L5',
    maxHp: 10,
    atk: 9,
    def: 5,
    accent: '#ff6038',
    portrait: './assets/portraits/cain.jpg',
    officialCard: './assets/official/chara/cc14_05.swf',
    officialStand: './assets/official/stand/standchara14.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara14_skl00.swf',
      './assets/official/cutin/cutinchara14_skl01.swf',
      './assets/official/cutin/cutinchara14_skl02.swf',
      './assets/official/cutin/cutinchara14_skl03.swf',
    ],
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
    officialNo: '11',
    name: '雪莉',
    enName: 'SHERI',
    title: '猩紅異質人偶',
    level: 'L5',
    maxHp: 9,
    atk: 8,
    def: 4,
    accent: '#e85cff',
    portrait: './assets/portraits/lilith.jpg',
    officialCard: './assets/official/chara/cc11_05.swf',
    officialStand: './assets/official/stand/standchara11.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara11_skl00.swf',
      './assets/official/cutin/cutinchara11_skl01.swf',
      './assets/official/cutin/cutinchara11_skl02.swf',
      './assets/official/cutin/cutinchara11_skl03.swf',
    ],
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
    officialNo: '10',
    name: '布列依斯',
    enName: 'BLAISE',
    title: '白銀聖殿騎士',
    level: 'L5',
    maxHp: 11,
    atk: 6,
    def: 8,
    accent: '#ffd86b',
    portrait: './assets/portraits/silas.jpg',
    officialCard: './assets/official/chara/cc10_05.swf',
    officialStand: './assets/official/stand/standchara10.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara10_skl00.swf',
      './assets/official/cutin/cutinchara10_skl01.swf',
      './assets/official/cutin/cutinchara10_skl02.swf',
      './assets/official/cutin/cutinchara10_skl03.swf',
    ],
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
    officialNo: '02',
    name: '艾依查庫',
    enName: 'IZAC',
    title: '帝國忠犬狂戰士',
    level: 'L5',
    maxHp: 11,
    atk: 7,
    def: 6,
    accent: '#3fd4c8',
    portrait: './assets/portraits/fenrir.jpg',
    officialCard: './assets/official/chara/cc02_05.swf',
    officialStand: './assets/official/stand/standchara02.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara02_skl00.swf',
      './assets/official/cutin/cutinchara02_skl01.swf',
      './assets/official/cutin/cutinchara02_skl02.swf',
      './assets/official/cutin/cutinchara02_skl03.swf',
    ],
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
    officialNo: '06',
    name: '庫勒尼西',
    enName: 'KRONIG',
    title: '深淵暗影少年',
    level: 'L5',
    maxHp: 9,
    atk: 7,
    def: 5,
    accent: '#48d67a',
    portrait: './assets/portraits/raine.jpg',
    officialCard: './assets/official/chara/cc06_05.swf',
    officialStand: './assets/official/stand/standchara06.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara06_skl00.swf',
      './assets/official/cutin/cutinchara06_skl01.swf',
      './assets/official/cutin/cutinchara06_skl02.swf',
      './assets/official/cutin/cutinchara06_skl03.swf',
    ],
    quote: '「別緊張，等黑霧散去時一切早就結束了。」',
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
    officialNo: '07',
    name: '傑多',
    enName: 'JEAD',
    title: '因果之輪魔導少年',
    level: 'L5',
    maxHp: 9,
    atk: 6,
    def: 7,
    accent: '#f0b84a',
    portrait: './assets/portraits/chrono.jpg',
    officialCard: './assets/official/chara/cc07_05.swf',
    officialStand: './assets/official/stand/standchara07.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara07_skl00.swf',
      './assets/official/cutin/cutinchara07_skl01.swf',
      './assets/official/cutin/cutinchara07_skl02.swf',
      './assets/official/cutin/cutinchara07_skl03.swf',
    ],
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
  // ==================== EXPANSION ROSTER (9..20 UP TO STACIA 史塔夏!) ====================
  {
    id: 'bella',
    officialNo: '18',
    name: '貝琳達',
    enName: 'BELINDA',
    title: '寒霧亡靈女王',
    level: 'L5',
    maxHp: 10,
    atk: 6,
    def: 7,
    accent: '#78d4ff',
    portrait: './assets/portraits/bella.jpg',
    officialCard: './assets/official/chara/cc18_05.swf',
    officialStand: './assets/official/stand/standchara18.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara18_skl00.swf',
      './assets/official/cutin/cutinchara18_skl01.swf',
      './assets/official/cutin/cutinchara18_skl02.swf',
      './assets/official/cutin/cutinchara18_skl03.swf',
    ],
    quote: '「在溶魂的冰雨之中，連亡靈都會為之戰慄。」',
    skills: [
      {
        id: 'bel_icicle', name: '極寒冰柱', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, special: 1 }, reqLabel: '中遠・槍2↑ 特1↑',
        desc: 'ATK+5，並賦予對手「麻痺」2回合',
        apply(ctx) { ctx.atkBonus += 5; ctx.addEnemyStatus('paralyze', 2); },
      },
      {
        id: 'bel_rain', name: '溶魂之雨', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 3 }, reqLabel: '移・特3↑',
        desc: '對敵方「全體 3 名角色」各造成 1 點直接貫穿傷害！',
        apply(ctx) { ctx.directDamageAll(1); },
      },
      {
        id: 'bel_veil', name: '亡者護盾', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, special: 1 }, reqLabel: '全防・盾2↑ 特1↑',
        desc: 'DEF+6，並賦予自身 DEF+2（2回合）',
        apply(ctx) { ctx.defBonus += 6; ctx.addSelfStatus('defUp', 2, 2); },
      },
      {
        id: 'bel_abyss', name: '深淵凝視', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 3, special: 2 }, reqLabel: '中遠・槍3↑ 特2↑',
        desc: 'ATK+8，對手本回合 DEF-3 並附加破甲',
        apply(ctx) { ctx.atkBonus += 8; ctx.enemyDefBonus -= 3; ctx.addEnemyStatus('defDown', 2, 2); },
      },
    ],
  },
  {
    id: 'margaret',
    officialNo: '15',
    name: '瑪格莉特',
    enName: 'MARGUERITE',
    title: '鐘樓審判修女',
    level: 'L5',
    maxHp: 9,
    atk: 7,
    def: 6,
    accent: '#e8a254',
    portrait: './assets/portraits/margaret.jpg',
    officialCard: './assets/official/chara/cc15_05.swf',
    officialStand: './assets/official/stand/standchara15.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara15_skl00.swf',
      './assets/official/cutin/cutinchara15_skl01.swf',
      './assets/official/cutin/cutinchara15_skl02.swf',
      './assets/official/cutin/cutinchara15_skl03.swf',
    ],
    quote: '「聽見地獄的鐘聲了嗎？那是你的審判時刻。」',
    skills: [
      {
        id: 'mar_moon', name: '月光審判', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, special: 2 }, reqLabel: '中遠・槍2↑ 特2↑',
        desc: 'ATK+6，並直接破壞對手 1 張手牌',
        apply(ctx) { ctx.atkBonus += 6; ctx.discardEnemy(1); },
      },
      {
        id: 'mar_bell', name: '地獄之鐘', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2, move: 1 }, reqLabel: '移・特2↑ 移1↑',
        desc: '造成對手 2 點直接傷害，並強制推進至「近距離」',
        apply(ctx) { ctx.directDamage(2); ctx.forceRange = 'close'; },
      },
      {
        id: 'mar_pray', name: '悔罪祈禱', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 3 }, reqLabel: '全防・盾3↑',
        desc: 'DEF+7，淨化負面狀態並回復自身 1 HP',
        apply(ctx) { ctx.defBonus += 7; ctx.cleanseSelf(); ctx.healSelf(1); },
      },
      {
        id: 'mar_doom', name: '末日幻影', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 4, special: 2 }, reqLabel: '中遠・槍4↑ 特2↑',
        desc: 'ATK+11，若對手手牌 ≤ 2 張再追加 2 點直傷！',
        apply(ctx) { ctx.atkBonus += 11; if (ctx.enemyHandCount() <= 2) ctx.directDamage(2); },
      },
    ],
  },
  {
    id: 'dorothy',
    officialNo: '16',
    name: '多妮妲',
    enName: 'DONITA',
    title: '猩紅電鋸超少女',
    level: 'L5',
    maxHp: 9,
    atk: 8,
    def: 5,
    accent: '#ff6ba8',
    portrait: './assets/portraits/dorothy.jpg',
    officialCard: './assets/official/chara/cc16_05.swf',
    officialStand: './assets/official/stand/standchara16.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara16_skl00.swf',
      './assets/official/cutin/cutinchara16_skl01.swf',
      './assets/official/cutin/cutinchara16_skl02.swf',
      './assets/official/cutin/cutinchara16_skl03.swf',
    ],
    quote: '「嘻嘻嘻！再多切開一點、再多壞掉一點吧♪」',
    skills: [
      {
        id: 'dor_saw', name: '電鋸狂舞', phase: 'atk', ranges: ['close'],
        req: { sword: 3 }, reqLabel: '近・劍3↑',
        desc: 'ATK+6，並賦予對手「灼燒」2回合',
        apply(ctx) { ctx.atkBonus += 6; ctx.addEnemyStatus('burn', 2); },
      },
      {
        id: 'dor_super', name: '超少女覺醒', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '自損 1 HP，獲得 ATK+4 與 MOV+2（持續 2 回合）！',
        apply(ctx) { ctx.selfDamage(1, true); ctx.addSelfStatus('atkUp', 2, 4); ctx.addSelfStatus('movUp', 2, 2); },
      },
      {
        id: 'dor_doll', name: '玩偶防護', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, special: 1 }, reqLabel: '全防・盾2↑ 特1↑',
        desc: 'DEF+6，並賦予自身「不死」1回合',
        apply(ctx) { ctx.defBonus += 6; ctx.addSelfStatus('undying', 1, 1); },
      },
      {
        id: 'dor_finale', name: '瘋狂終曲', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 3, special: 2 }, reqLabel: '近中・劍3↑ 特2↑',
        desc: 'ATK+9，自身每帶 1 種狀態再額外追加 ATK+3！',
        apply(ctx) { ctx.atkBonus += 9 + ctx.selfStatusCount() * 3; },
      },
    ],
  },
  {
    id: 'archie',
    officialNo: '08',
    name: '阿奇波爾多',
    enName: 'ARCHIBALD',
    title: '銀彈歷戰老槍手',
    level: 'L5',
    maxHp: 10,
    atk: 8,
    def: 6,
    accent: '#48c884',
    portrait: './assets/portraits/archie.jpg',
    officialCard: './assets/official/chara/cc08_05.swf',
    officialStand: './assets/official/stand/standchara08.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara08_skl00.swf',
      './assets/official/cutin/cutinchara08_skl01.swf',
      './assets/official/cutin/cutinchara08_skl02.swf',
      './assets/official/cutin/cutinchara08_skl03.swf',
    ],
    quote: '「別跑啊小子，我的銀彈可比風還要快。」',
    skills: [
      {
        id: 'arc_rapid', name: '雙槍速射', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2 }, reqLabel: '中遠・槍2↑',
        desc: 'ATK+5，場上每張槍卡再額外 ATK+1',
        apply(ctx) { ctx.atkBonus += 5 + ctx.counts.gun; },
      },
      {
        id: 'arc_quake', name: '大地崩壞', phase: 'atk', ranges: ['long'],
        req: { gun: 3, special: 1 }, reqLabel: '遠・槍3↑ 特1↑',
        desc: '先造成 2 點貫穿直傷＋ATK+6，並施加「破甲」2回合',
        apply(ctx) { ctx.directDamage(2); ctx.atkBonus += 6; ctx.addEnemyStatus('defDown', 2, 2); },
      },
      {
        id: 'arc_roll', name: '戰術翻滾', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { move: 1, shield: 2 }, reqLabel: '全防・移1↑ 盾2↑',
        desc: 'DEF+6，防禦後將戰鬥距離拉遠一格！',
        apply(ctx) { ctx.defBonus += 6; ctx.pushBackAfterDef = true; },
      },
      {
        id: 'arc_silver', name: '審判銀彈', phase: 'atk', ranges: ['long'],
        req: { gun: 5 }, reqLabel: '遠・槍5↑',
        desc: 'ATK+12，極致遠距一擊必殺狙擊！',
        apply(ctx) { ctx.atkBonus += 12; },
      },
    ],
  },
  {
    id: 'marcus',
    officialNo: '09',
    name: '馬庫斯',
    enName: 'MAX',
    title: '過載魔劍狂戰士',
    level: 'L5',
    maxHp: 11,
    atk: 8,
    def: 6,
    accent: '#ff5238',
    portrait: './assets/portraits/marcus.jpg',
    officialCard: './assets/official/chara/cc09_05.swf',
    officialStand: './assets/official/stand/standchara09.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara09_skl00.swf',
      './assets/official/cutin/cutinchara09_skl01.swf',
      './assets/official/cutin/cutinchara09_skl02.swf',
      './assets/official/cutin/cutinchara09_skl03.swf',
    ],
    quote: '「燃盡這副軀殼，連同你一起化作灰燼吧！」',
    skills: [
      {
        id: 'mrc_slash', name: '魔劍斬', phase: 'atk', ranges: ['close'],
        req: { sword: 2, special: 1 }, reqLabel: '近・劍2↑ 特1↑',
        desc: 'ATK+6，破除對手防禦強化並使對手本回 DEF-3',
        apply(ctx) { ctx.atkBonus += 6; ctx.stripEnemyDefBuff(); ctx.enemyDefBonus -= 3; },
      },
      {
        id: 'mrc_charge', name: '過載衝鋒', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { sword: 2, move: 1 }, reqLabel: '移・劍2↑ 移1↑',
        desc: '移動值+3，並強制拉近至「近距離」',
        apply(ctx) { ctx.movBonus += 3; ctx.forceRange = 'close'; },
      },
      {
        id: 'mrc_iron', name: '黑鐵壁壘', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 3 }, reqLabel: '全防・盾3↑',
        desc: 'DEF+7，自身獲得 ATK+2（2回合）',
        apply(ctx) { ctx.defBonus += 7; ctx.addSelfStatus('atkUp', 2, 2); },
      },
      {
        id: 'mrc_boom', name: '究極自爆', phase: 'atk', ranges: ['close'],
        req: { sword: 4, special: 2 }, reqLabel: '近・劍4↑ 特2↑',
        desc: '自損 3 HP（不致死），造成 4 點貫穿直傷＋ATK+11！',
        apply(ctx) { ctx.selfDamage(3, true); ctx.directDamage(4); ctx.atkBonus += 11; },
      },
    ],
  },
  {
    id: 'pamela',
    officialNo: '28',
    name: '帕茉',
    enName: 'PALMO',
    title: '白狼聖痕少女',
    level: 'L5',
    maxHp: 10,
    atk: 7,
    def: 6,
    accent: '#ffd878',
    portrait: './assets/portraits/pamela.jpg',
    officialCard: './assets/official/chara/cc28_05.swf',
    officialStand: './assets/official/stand/standchara28.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara28_skl00.swf',
      './assets/official/cutin/cutinchara28_skl01.swf',
      './assets/official/cutin/cutinchara28_skl02.swf',
      './assets/official/cutin/cutinchara28_skl03.swf',
    ],
    quote: '「森之靈狼啊，請借給我守護與制裁的力量！」',
    skills: [
      {
        id: 'pam_mark', name: '聖痕印記', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '獲得 ATK+3（3回合）並回復自身 1 HP',
        apply(ctx) { ctx.addSelfStatus('atkUp', 3, 3); ctx.healSelf(1); },
      },
      {
        id: 'pam_wolf', name: '白狼突襲', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 2, move: 1 }, reqLabel: '近中・劍2↑ 移1↑',
        desc: 'ATK+6，若自身帶有強化狀態再追加 ATK+4！',
        apply(ctx) { ctx.atkBonus += 6 + (ctx.selfHasBuff() ? 4 : 0); },
      },
      {
        id: 'pam_wind', name: '祈願之風', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, move: 1 }, reqLabel: '全防・盾2↑ 移1↑',
        desc: 'DEF+6，並立即抽取 1 張行動卡',
        apply(ctx) { ctx.defBonus += 6; ctx.drawCards(1); },
      },
      {
        id: 'pam_roar', name: '神罰咆哮', phase: 'atk', ranges: ['close'],
        req: { sword: 4, special: 1 }, reqLabel: '近・劍4↑ 特1↑',
        desc: 'ATK+10，並額外造成 2 點貫穿直傷！',
        apply(ctx) { ctx.atkBonus += 10; ctx.directDamage(2); },
      },
    ],
  },
  {
    id: 'ada',
    officialNo: '20',
    name: '艾妲',
    enName: 'ADA',
    title: '帝國機甲貴族少女',
    level: 'L5',
    maxHp: 12,
    atk: 7,
    def: 8,
    accent: '#e08e45',
    portrait: './assets/portraits/ada.jpg',
    officialCard: './assets/official/chara/cc20_05.swf',
    officialStand: './assets/official/stand/standchara20.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara20_skl00.swf',
      './assets/official/cutin/cutinchara20_skl01.swf',
      './assets/official/cutin/cutinchara20_skl02.swf',
      './assets/official/cutin/cutinchara20_skl03.swf',
    ],
    quote: '「重裝甲展開完畢——全砲門，準備齊射！」',
    skills: [
      {
        id: 'ada_armor', name: '裝甲展開', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, special: 1 }, reqLabel: '移・盾2↑ 特1↑',
        desc: '獲得 DEF+4（3回合）並回復自身 2 HP',
        apply(ctx) { ctx.addSelfStatus('defUp', 3, 4); ctx.healSelf(2); },
      },
      {
        id: 'ada_salvo', name: '飛彈齊射', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 3 }, reqLabel: '中遠・槍3↑',
        desc: 'ATK+7，並造成 1 點貫穿直傷',
        apply(ctx) { ctx.atkBonus += 7; ctx.directDamage(1); },
      },
      {
        id: 'ada_thermal', name: '熱熔重砲', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 2, gun: 2 }, reqLabel: '近中・劍2↑ 槍2↑',
        desc: 'ATK+10，並賦予對手「灼燒」2回合',
        apply(ctx) { ctx.atkBonus += 10; ctx.addEnemyStatus('burn', 2); },
      },
      {
        id: 'ada_aegis', name: '絕對裝甲', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 4 }, reqLabel: '全防・盾4↑',
        desc: 'DEF+10，完美格擋時反彈對手 2 點直傷！',
        apply(ctx) { ctx.defBonus += 10; ctx.thornCounter = 2; },
      },
    ],
  },
  {
    id: 'milan',
    officialNo: '25',
    name: '米利安',
    enName: 'MILIAN',
    title: '黑衣次元指揮官',
    level: 'L5',
    maxHp: 11,
    atk: 7,
    def: 7,
    accent: '#9872ff',
    portrait: './assets/portraits/milan.jpg',
    officialCard: './assets/official/chara/cc25_05.swf',
    officialStand: './assets/official/stand/standchara25.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara25_skl00.swf',
      './assets/official/cutin/cutinchara25_skl01.swf',
      './assets/official/cutin/cutinchara25_skl02.swf',
      './assets/official/cutin/cutinchara25_skl03.swf',
    ],
    quote: '「一切混亂都將被黑洞吞噬，化為秩序。」',
    skills: [
      {
        id: 'mil_hole', name: '黑洞引力', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2, move: 1 }, reqLabel: '移・特2↑ 移1↑',
        desc: '強制鎖定「中距離」並破壞對手 1 張手牌！',
        apply(ctx) { ctx.forceRange = 'mid'; ctx.discardEnemy(1); },
      },
      {
        id: 'mil_rift', name: '次元裂隙', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, special: 2 }, reqLabel: '中遠・槍2↑ 特2↑',
        desc: '先造成 2 點貫穿直傷，並且 ATK+6',
        apply(ctx) { ctx.directDamage(2); ctx.atkBonus += 6; },
      },
      {
        id: 'mil_gate', name: '異界護盾', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { special: 2, shield: 2 }, reqLabel: '全防・特2↑ 盾2↑',
        desc: 'DEF+7，並立即抽取 1 張行動卡',
        apply(ctx) { ctx.defBonus += 7; ctx.drawCards(1); },
      },
      {
        id: 'mil_void', name: '虛空審判', phase: 'atk', ranges: ['close', 'mid', 'long'],
        req: { special: 4 }, reqLabel: '全・特4↑',
        desc: '對敵造成 3 點直接貫穿傷害 ＋ ATK+8！',
        apply(ctx) { ctx.directDamage(3); ctx.atkBonus += 8; },
      },
    ],
  },
  {
    id: 'walken',
    officialNo: '26',
    name: '沃肯',
    enName: 'WALKEN',
    title: '星幽縫合狂醫博士',
    level: 'L5',
    maxHp: 10,
    atk: 5,
    def: 7,
    accent: '#5ce09e',
    portrait: './assets/portraits/walken.jpg',
    officialCard: './assets/official/chara/cc26_05.swf',
    officialStand: './assets/official/stand/standchara26.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara26_skl00.swf',
      './assets/official/cutin/cutinchara26_skl01.swf',
      './assets/official/cutin/cutinchara26_skl02.swf',
      './assets/official/cutin/cutinchara26_skl03.swf',
    ],
    quote: '「別亂動呀，這台手術只會痛那麼一瞬間。」',
    skills: [
      {
        id: 'wlk_suture', name: '緊急縫合', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '為我方「全體存活角色」各回復 2 點 HP！',
        apply(ctx) { ctx.healTeam(2); },
      },
      {
        id: 'wlk_needle', name: '神經麻痺針', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 2, special: 1 }, reqLabel: '近中・劍2↑ 特1↑',
        desc: 'ATK+4，同時賦予對手「麻痺」與「劇毒」2回合',
        apply(ctx) { ctx.atkBonus += 4; ctx.addEnemyStatus('paralyze', 2); ctx.addEnemyStatus('poison', 2); },
      },
      {
        id: 'wlk_curtain', name: '狂醫護幕', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, special: 1 }, reqLabel: '全防・盾2↑ 特1↑',
        desc: 'DEF+6，淨化負面狀態並抽 1 張牌',
        apply(ctx) { ctx.defBonus += 6; ctx.cleanseSelf(); ctx.drawCards(1); },
      },
      {
        id: 'wlk_dissect', name: '精密解剖', phase: 'atk', ranges: ['close'],
        req: { sword: 3, special: 2 }, reqLabel: '近・劍3↑ 特2↑',
        desc: '直傷 3 點，若對手處於異常狀態再額外直傷 2 點！',
        apply(ctx) { ctx.directDamage(3 + (ctx.enemyHasDebuff() ? 2 : 0)); ctx.atkBonus += 4; },
      },
    ],
  },
  {
    id: 'bruno',
    officialNo: '30',
    name: '布朗寧',
    enName: 'BROWNING',
    title: '停時懷錶紳士偵探',
    level: 'L5',
    maxHp: 10,
    atk: 6,
    def: 7,
    accent: '#c49cff',
    portrait: './assets/portraits/bruno.jpg',
    officialCard: './assets/official/chara/esgaeogiar.swf',
    officialStand: './assets/official/stand/kvgaleibb.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara30_skl00.swf',
      './assets/official/cutin/cutinchara30_skl01.swf',
      './assets/official/cutin/cutinchara30_skl02.swf',
      './assets/official/cutin/cutinchara30_skl03.swf',
    ],
    quote: '「下午茶的時間到了，請容我暫停這無趣的爭端。」',
    skills: [
      {
        id: 'bru_tea', name: '執事奉茶', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { special: 2 }, reqLabel: '移・特2↑',
        desc: '抽 2 張行動卡並回復自身 2 點 HP',
        apply(ctx) { ctx.drawCards(2); ctx.healSelf(2); },
      },
      {
        id: 'bru_freeze', name: '時間停滯', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, special: 2 }, reqLabel: '中遠・槍2↑ 特2↑',
        desc: 'ATK+5，封印對手技能 2 回合並賦予「麻痺」',
        apply(ctx) { ctx.atkBonus += 5; ctx.addEnemyStatus('seal', 2); ctx.addEnemyStatus('paralyze', 1); },
      },
      {
        id: 'bru_evade', name: '優雅迴避', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { move: 2, shield: 1 }, reqLabel: '全防・移2↑ 盾1↑',
        desc: 'DEF+7，防禦後強制拉開至「遠距離」！',
        apply(ctx) { ctx.defBonus += 7; ctx.forceRange = 'long'; },
      },
      {
        id: 'bru_watch', name: '終焉懷錶', phase: 'atk', ranges: ['close', 'mid', 'long'],
        req: { special: 3, move: 2 }, reqLabel: '全・特3↑ 移2↑',
        desc: 'ATK+8，破壞對手 1 張手牌並讓自己抽 1 張牌！',
        apply(ctx) { ctx.atkBonus += 8; ctx.discardEnemy(1); ctx.drawCards(1); },
      },
    ],
  },
  {
    id: 'rosso',
    officialNo: '19',
    name: '羅索',
    enName: 'ROSSO',
    title: '紅衣超量煉金魔導',
    level: 'L5',
    maxHp: 10,
    atk: 8,
    def: 6,
    accent: '#ff4438',
    portrait: './assets/portraits/rosso.jpg',
    officialCard: './assets/official/chara/cc19_05.swf',
    officialStand: './assets/official/stand/standchara19.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara19_skl00.swf',
      './assets/official/cutin/cutinchara19_skl01.swf',
      './assets/official/cutin/cutinchara19_skl02.swf',
      './assets/official/cutin/cutinchara19_skl03.swf',
    ],
    quote: '「這就是超越極限的煉金真理——超量負荷！」',
    skills: [
      {
        id: 'ros_split', name: '時空分斷', phase: 'atk', ranges: ['mid', 'long'],
        req: { gun: 2, special: 1 }, reqLabel: '中遠・槍2↑ 特1↑',
        desc: 'ATK+6，並賦予對手「灼燒」3回合',
        apply(ctx) { ctx.atkBonus += 6; ctx.addEnemyStatus('burn', 3); },
      },
      {
        id: 'ros_pillar', name: '地獄火柱', phase: 'atk', ranges: ['close', 'mid'],
        req: { sword: 3, special: 1 }, reqLabel: '近中・劍3↑ 特1↑',
        desc: '先造成 2 點貫穿直傷，並且 ATK+7！',
        apply(ctx) { ctx.directDamage(2); ctx.atkBonus += 7; },
      },
      {
        id: 'ros_wall', name: '煉金障壁', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 3, special: 1 }, reqLabel: '全防・盾3↑ 特1↑',
        desc: 'DEF+8，防禦後必定反彈 1 點直傷',
        apply(ctx) { ctx.defBonus += 8; ctx.alwaysCounter = 1; },
      },
      {
        id: 'ros_overload', name: '超量負荷', phase: 'atk', ranges: ['close', 'mid', 'long'],
        req: { special: 4 }, reqLabel: '全・特4↑',
        desc: '自損 2 HP（不致死），ATK 暴增 +13 並抽 1 張牌！',
        apply(ctx) { ctx.selfDamage(2, true); ctx.atkBonus += 13; ctx.drawCards(1); },
      },
    ],
  },
  {
    id: 'stacia',
    officialNo: '34',
    name: '史塔夏',
    enName: 'STACIA',
    title: '鐵門巨剪終焉少女',
    level: 'L5',
    maxHp: 11,
    atk: 9,
    def: 6,
    accent: '#ff2848',
    portrait: './assets/portraits/stacia.jpg',
    officialCard: './assets/official/chara/cc34_05.swf',
    officialStand: './assets/official/stand/standchara34.swf',
    officialCutins: [
      './assets/official/cutin/cutinchara34_skl00.swf',
      './assets/official/cutin/cutinchara34_skl01.swf',
      './assets/official/cutin/cutinchara34_skl02.swf',
      './assets/official/cutin/cutinchara34_skl03.swf',
    ],
    quote: '「鐵門已經開啟了呢……接下來，該剪斷哪一根命運之線好呢？」',
    skills: [
      {
        id: 'sta_smile', name: '微笑死神', phase: 'move', ranges: ['close', 'mid', 'long'],
        req: { move: 1, special: 1 }, reqLabel: '移・移1↑ 特1↑',
        desc: '移動值+4、必奪先攻並強制逼近至「近距離」！',
        apply(ctx) { ctx.movBonus += 4; ctx.forceInit = true; ctx.forceRange = 'close'; },
      },
      {
        id: 'sta_gate', name: '鐵門的命運', phase: 'atk', ranges: ['close'],
        req: { sword: 2, special: 1 }, reqLabel: '近・劍2↑ 特1↑',
        desc: '開啟狂態鐵門：ATK+7，並賦予自身 ATK+4（3回合）！',
        apply(ctx) { ctx.atkBonus += 7; ctx.addSelfStatus('atkUp', 3, 4); },
      },
      {
        id: 'sta_bud', name: '殺戮之蕾', phase: 'atk', ranges: ['close'],
        req: { sword: 3, special: 2 }, reqLabel: '近・劍3↑ 特2↑',
        desc: '巨剪絕殺：先造成 2 點直傷＋ATK+11（對手每損 2 HP 再+2）！',
        apply(ctx) {
          const lost = ctx.enemy ? Math.max(0, ctx.enemy.maxHp - ctx.enemy.hp) : 0;
          ctx.directDamage(2);
          ctx.atkBonus += 11 + Math.floor(lost / 2) * 2;
        },
      },
      {
        id: 'sta_end', name: '命運的終結', phase: 'def', ranges: ['close', 'mid', 'long'],
        req: { shield: 2, special: 2 }, reqLabel: '全防・盾2↑ 特2↑',
        desc: 'DEF+8，若完全防禦立即巨剪反殺 3 點直傷並回 1 HP！',
        apply(ctx) { ctx.defBonus += 8; ctx.thornCounter = 3; ctx.thornHeal = 1; },
      },
    ],
  },
];

// Merge all 57 additional official Unlight characters (#04 Abel .. #77 Judith) into CHARACTERS & sort by official #01-#77!
function makeFxApply(fx) {
  return function applyOfficialSkill(ctx) {
    if (!fx) return;
    if (fx.atk) ctx.atkBonus += fx.atk;
    if (fx.def) ctx.defBonus += fx.def;
    if (fx.mov) ctx.movBonus += fx.mov;
    if (fx.enemyDef) ctx.enemyDefBonus += fx.enemyDef;
    if (fx.enemyAtk) ctx.enemyAtkBonus += fx.enemyAtk;
    if (fx.forceInit) ctx.forceInit = true;
    if (fx.lifesteal) ctx.lifesteal = Math.max(ctx.lifesteal || 0, fx.lifesteal);
    if (fx.thorn) ctx.thornCounter = (ctx.thornCounter || 0) + fx.thorn;
    if (fx.direct) ctx.directDamage(fx.direct);
    if (fx.heal) ctx.healSelf(fx.heal);
    if (fx.draw) ctx.drawCards(fx.draw);
    if (fx.cleanse) ctx.cleanseSelf();
    if (fx.selfStatus) ctx.addSelfStatus(fx.selfStatus[0], fx.selfStatus[1], fx.selfStatus[2] || 1);
    if (fx.enemyStatus) ctx.addEnemyStatus(fx.enemyStatus[0], fx.enemyStatus[1], fx.enemyStatus[2] || 1);
  };
}

for (const ec of EXTRA_CHARACTERS) {
  CHARACTERS.push({
    ...ec,
    skills: ec.skills.map((sk) => ({ ...sk, apply: makeFxApply(sk.fx) })),
  });
}
CHARACTERS.sort((a, b) => Number(a.officialNo) - Number(b.officialNo));

export const CARD_LEVEL_ORDER = ['L1', 'L2', 'L3', 'L4', 'L5', 'R1', 'R2', 'R3', 'R4', 'R5', 'N1'];
export const CARD_LEVEL_LABELS = { L1: 'L1', L2: 'L2', L3: 'L3', L4: 'L4', L5: 'L5', R1: 'R1', R2: 'R2', R3: 'R3', R4: 'R4', R5: 'R5', N1: '復活' };

// Official unmodified L1-L5, R1-R5, and Rebirth N1 card SWF filenames across ALL 77 characters (674 verified artworks, 0 placeholders)
export const OFFICIAL_CARD_LEVELS = {
  ...EXTRA_CARD_LEVELS,
  albert: { L1: 'cc01_01.swf', L2: 'cc01_02.swf', L3: 'cc01_03.swf', L4: 'cc01_04.swf', L5: 'cc01_05.swf', R1: 'cc01_a.swf', R2: 'cc01_b.swf', R3: 'cc01_c.swf', R4: 'cc01_d.swf', R5: 'cc01_e.swf', N1: 'cc01n_01.swf' },
  valde: { L1: 'cc03_01.swf', L2: 'cc03_02.swf', L3: 'cc03_03.swf', L4: 'cc03_04.swf', L5: 'cc03_05.swf', R1: 'cc03_a.swf', R2: 'cc03_b.swf', R3: 'cc03_c.swf', R4: 'cc03_d.swf', R5: 'cc03_e.swf', N1: 'cc03n_01.swf' },
  cain: { L1: 'cc14_01.swf', L2: 'cc14_02.swf', L3: 'cc14_03.swf', L4: 'cc14_04.swf', L5: 'cc14_05.swf', R1: 'cc14_a.swf', R2: 'cc14_b.swf', R3: 'cc14_c.swf', R4: 'cc14_d.swf', R5: 'cc14_e.swf', N1: 'cc14n_01.swf' },
  lilith: { L1: 'cc11_01.swf', L2: 'cc11_02.swf', L3: 'cc11_03.swf', L4: 'cc11_04.swf', L5: 'cc11_05.swf', R1: 'cc11_a.swf', R2: 'cc11_b.swf', R3: 'cc11_c.swf', R4: 'cc11_d.swf', R5: 'cc11_e.swf', N1: 'cc11n_01.swf' },
  silas: { L1: 'cc10_01.swf', L2: 'cc10_02.swf', L3: 'cc10_03.swf', L4: 'cc10_04.swf', L5: 'cc10_05.swf', R1: 'cc10_a.swf', R2: 'cc10_b.swf', R3: 'cc10_c.swf', R4: 'cc10_d.swf', R5: 'cc10_e.swf', N1: 'cc10n_01.swf' },
  fenrir: { L1: 'cc02_01.swf', L2: 'cc02_02.swf', L3: 'cc02_03.swf', L4: 'cc02_04.swf', L5: 'cc02_05.swf', R1: 'cc02_a.swf', R2: 'cc02_b.swf', R3: 'cc02_c.swf', R4: 'cc02_d.swf', R5: 'cc02_e.swf', N1: 'cc02n_01.swf' },
  raine: { L1: 'cc06_01.swf', L2: 'cc06_02.swf', L3: 'cc06_03.swf', L4: 'cc06_04.swf', L5: 'cc06_05.swf', R1: 'cc06_a.swf', R2: 'cc06_b.swf', R3: 'cc06_c.swf', R4: 'cc06_d.swf', R5: 'cc06_e.swf', N1: 'cc06n_01.swf' },
  chrono: { L1: 'cc07_01.swf', L2: 'cc07_02.swf', L3: 'cc07_03.swf', L4: 'cc07_04.swf', L5: 'cc07_05.swf', R1: 'cc07_a.swf', R2: 'cc07_b.swf', R3: 'cc07_c.swf', R4: 'cc07_d.swf', R5: 'cc07_e.swf', N1: 'cc07n_01.swf' },
  bella: { L1: 'cc18_01.swf', L2: 'cc18_02.swf', L3: 'cc18_03.swf', L4: 'cc18_04.swf', L5: 'cc18_05.swf', R1: 'cc18_a.swf', R2: 'cc18_b.swf', R3: 'cc18_c.swf', R4: 'cc18_d.swf', R5: 'cc18_e.swf', N1: 'cc18n_01.swf' },
  margaret: { L1: 'cc15_01.swf', L2: 'cc15_02.swf', L3: 'cc15_03.swf', L4: 'cc15_04.swf', L5: 'cc15_05.swf', R1: 'cc15_a.swf', R2: 'cc15_b.swf', R3: 'cc15_c.swf', R4: 'cc15_d.swf', R5: 'cc15_e.swf', N1: 'cc15n_01.swf' },
  dorothy: { L1: 'cc16_01.swf', L2: 'cc16_02.swf', L3: 'cc16_03.swf', L4: 'cc16_04.swf', L5: 'cc16_05.swf', R1: 'cc16_a.swf', R2: 'cc16_b.swf', R3: 'cc16_c.swf', R4: 'cc16_d.swf', R5: 'cc16_e.swf', N1: 'cc16n_01.swf' },
  archie: { L1: 'cc08_01.swf', L2: 'cc08_02.swf', L3: 'cc08_03.swf', L4: 'cc08_04.swf', L5: 'cc08_05.swf', R1: 'cc08_a.swf', R2: 'cc08_b.swf', R3: 'cc08_c.swf', R4: 'cc08_d.swf', R5: 'cc08_e.swf', N1: 'cc08n_01.swf' },
  marcus: { L1: 'cc09_01.swf', L2: 'cc09_02.swf', L3: 'cc09_03.swf', L4: 'cc09_04.swf', L5: 'cc09_05.swf', R1: 'cc09_a.swf', R2: 'cc09_b.swf', R3: 'cc09_c.swf', R4: 'cc09_d.swf', R5: 'cc09_e.swf', N1: 'cc09n_01.swf' },
  pamela: { L1: 'cc28_01.swf', L2: 'cc28_02.swf', L3: 'cc28_03.swf', L4: 'cc28_04.swf', L5: 'cc28_05.swf', R1: 'cc28_a.swf', R2: 'cc28_b.swf', R3: 'cc28_c.swf', R4: 'cc28_d.swf', R5: 'cc28_e.swf', N1: 'cc28n_01.swf' },
  ada: { L1: 'cc20_01.swf', L2: 'cc20_02.swf', L3: 'cc20_03.swf', L4: 'cc20_04.swf', L5: 'cc20_05.swf', R1: 'cc20_a.swf', R2: 'cc20_b.swf', R3: 'cc20_c.swf', R4: 'cc20_d.swf', R5: 'cc20_e.swf', N1: 'cc20n_01.swf' },
  milan: { L1: 'cc25_01.swf', L2: 'cc25_02.swf', L3: 'cc25_03.swf', L4: 'cc25_04.swf', L5: 'cc25_05.swf', R1: 'cc25_a.swf', R2: 'cc25_b.swf', R3: 'cc25_c.swf', R4: 'cc25_d.swf', R5: 'cc25_e.swf' },
  walken: { L1: 'cc26_01.swf', L2: 'cc26_02.swf', L3: 'cc26_03.swf', L4: 'cc26_04.swf', L5: 'cc26_05.swf', R1: 'cc26_a.swf', R2: 'cc26_b.swf', R3: 'cc26_c.swf', R4: 'cc26_d.swf', R5: 'cc26_e.swf', N1: 'cc26n_01.swf' },
  bruno: { L1: 'asgaeogiar.swf', L2: 'bsgaeogiar.swf', L3: 'csgaeogiar.swf', L4: 'dsgaeogiar.swf', L5: 'esgaeogiar.swf', R1: 'cc30_a.swf', R2: 'cc30_b.swf', R3: 'cc30_c.swf', R4: 'cc30_d.swf' },
  rosso: { L1: 'cc19_01.swf', L2: 'cc19_02.swf', L3: 'cc19_03.swf', L4: 'cc19_04.swf', L5: 'cc19_05.swf', R1: 'cc19_a.swf', R2: 'cc19_b.swf', R3: 'cc19_c.swf', R4: 'cc19_d.swf', R5: 'cc19_e.swf', N1: 'cc19n_01.swf' },
  stacia: { L1: 'cc34_01.swf', L2: 'cc34_02.swf', L3: 'cc34_03.swf', L4: 'cc34_04.swf', L5: 'cc34_05.swf', R1: 'cc34_a.swf', R2: 'cc34_b.swf', R3: 'cc34_c.swf', R4: 'cc34_d.swf' },
};

// Official MIT CharaCards.csv level stats [HP, ATK, DEF] for authentic Card Showcase inspection across all 77 characters
export const OFFICIAL_CARD_STATS = {
  ...EXTRA_CARD_STATS,
  albert: { L1: [8,4,5], L2: [9,5,5], L3: [10,5,6], L4: [11,6,6], L5: [12,7,7], R1: [12,6,6], R2: [12,7,7], R3: [13,7,8], R4: [14,8,9], R5: [15,9,9] },
  valde: { L1: [7,5,5], L2: [8,6,5], L3: [8,7,6], L4: [9,8,6], L5: [10,9,7], R1: [10,8,6], R2: [10,9,7], R3: [11,9,8], R4: [12,10,9], R5: [13,11,9] },
  cain: { L1: [7,6,5], L2: [8,7,6], L3: [9,7,7], L4: [9,8,7], L5: [10,8,7], R1: [9,7,7], R2: [10,8,7], R3: [11,8,8], R4: [12,9,9], R5: [13,10,9] },
  lilith: { L1: [10,3,4], L2: [11,3,4], L3: [12,3,5], L4: [13,4,5], L5: [14,4,5], R1: [13,4,5], R2: [14,4,5], R3: [14,5,6], R4: [15,6,7], R5: [16,7,7] },
  silas: { L1: [7,6,6], L2: [8,7,6], L3: [8,7,6], L4: [8,7,7], L5: [9,7,7], R1: [8,7,7], R2: [9,7,7], R3: [10,8,7], R4: [11,9,8], R5: [12,9,9] },
  fenrir: { L1: [8,4,4], L2: [9,5,4], L3: [10,6,4], L4: [11,7,4], L5: [12,7,5], R1: [12,7,4], R2: [12,7,5], R3: [13,8,5], R4: [14,9,6], R5: [15,9,7] },
  raine: { L1: [7,4,7], L2: [7,4,7], L3: [7,4,8], L4: [8,5,8], L5: [9,5,9], R1: [9,5,8], R2: [9,5,9], R3: [10,6,10], R4: [11,6,11], R5: [12,7,11] },
  chrono: { L1: [6,4,5], L2: [6,5,5], L3: [6,5,6], L4: [7,6,6], L5: [8,7,7], R1: [7,6,6], R2: [8,7,7], R3: [9,7,8], R4: [10,8,9], R5: [11,9,9] },
  bella: { L1: [9,5,5], L2: [10,6,5], L3: [10,6,6], L4: [11,7,6], L5: [11,7,7], R1: [11,7,6], R2: [11,7,7], R3: [12,7,7], R4: [13,8,7], R5: [14,8,8] },
  margaret: { L1: [6,5,6], L2: [7,6,7], L3: [8,7,7], L4: [8,7,8], L5: [9,7,8], R1: [8,7,7], R2: [9,7,8], R3: [10,8,8], R4: [11,9,9], R5: [12,9,10] },
  dorothy: { L1: [9,5,3], L2: [10,5,3], L3: [11,6,3], L4: [12,6,4], L5: [13,6,4], R1: [12,6,4], R2: [13,6,4], R3: [13,7,5], R4: [14,8,6], R5: [15,8,7] },
  archie: { L1: [8,6,5], L2: [8,7,6], L3: [9,8,6], L4: [9,8,6], L5: [10,8,7], R1: [9,8,6], R2: [10,8,7], R3: [10,9,8], R4: [11,10,9], R5: [12,11,9] },
  marcus: { L1: [8,6,3], L2: [8,7,3], L3: [9,7,4], L4: [9,8,4], L5: [10,9,5], R1: [9,8,5], R2: [10,9,5], R3: [10,10,6], R4: [11,11,7], R5: [12,11,8] },
  pamela: { L1: [7,4,5], L2: [8,4,6], L3: [9,5,6], L4: [10,5,7], L5: [11,6,7], R1: [10,5,7], R2: [11,6,7], R3: [12,6,8], R4: [13,7,8], R5: [14,8,9] },
  ada: { L1: [6,6,7], L2: [7,6,7], L3: [7,7,7], L4: [8,8,8], L5: [8,8,9], R1: [7,8,8], R2: [8,8,9], R3: [8,9,10], R4: [9,10,11], R5: [10,11,11] },
  milan: { L1: [8,5,4], L2: [9,6,4], L3: [10,6,5], L4: [11,7,5], L5: [12,7,6], R1: [11,7,5], R2: [12,7,6], R3: [13,8,7], R4: [14,8,7], R5: [15,9,7] },
  walken: { L1: [8,2,7], L2: [8,3,7], L3: [9,3,8], L4: [9,4,9], L5: [10,5,9], R1: [9,4,9], R2: [10,5,9], R3: [11,6,10], R4: [12,6,10], R5: [12,7,11] },
  bruno: { L1: [6,4,6], L2: [7,4,7], L3: [8,5,7], L4: [9,5,8], L5: [10,6,8], R1: [9,5,8], R2: [10,6,8], R3: [11,7,8], R4: [12,8,9] },
  rosso: { L1: [7,5,6], L2: [7,6,7], L3: [8,7,7], L4: [8,8,8], L5: [9,8,8], R1: [8,8,8], R2: [9,8,8], R3: [10,8,9], R4: [11,9,10], R5: [11,10,10] },
  stacia: { L1: [9,2,4], L2: [10,3,4], L3: [11,3,5], L4: [12,4,5], L5: [13,4,6], R1: [12,4,5], R2: [13,4,6], R3: [13,5,6], R4: [14,5,7] },
};

export function getCharCardLevels(charIdOrObj) {
  const id = typeof charIdOrObj === 'string' ? charIdOrObj : charIdOrObj?.id;
  const map = OFFICIAL_CARD_LEVELS[id];
  if (!map) return ['L5'];
  return CARD_LEVEL_ORDER.filter((lv) => Boolean(map[lv]));
}

export function resolveCharLevel(charIdOrObj, wantedLevel = 'L5') {
  const id = typeof charIdOrObj === 'string' ? charIdOrObj : charIdOrObj?.id;
  const map = OFFICIAL_CARD_LEVELS[id];
  if (!map) return 'L5';
  if (wantedLevel && map[wantedLevel]) return wantedLevel;
  // Graceful fallback: e.g. R5 requested on Stacia/Browning -> R4
  if (wantedLevel === 'R5' && map.R4) return 'R4';
  if (wantedLevel && wantedLevel.startsWith('R') && map.R1) return 'R1';
  return map.L5 ? 'L5' : Object.keys(map)[0];
}

export function getCharCardSwf(charIdOrObj, wantedLevel = 'L5') {
  const id = typeof charIdOrObj === 'string' ? charIdOrObj : charIdOrObj?.id;
  const map = OFFICIAL_CARD_LEVELS[id];
  if (!map) return typeof charIdOrObj === 'object' ? charIdOrObj.officialCard : null;
  const lv = resolveCharLevel(id, wantedLevel);
  return `./assets/official/chara/${map[lv]}`;
}

// Automatically bind each of the 80 skills & all L1-L5 / R1-R5 / N1 card SWFs!
for (const c of CHARACTERS) {
  c.cardLevels = OFFICIAL_CARD_LEVELS[c.id] || {};
  c.skills.forEach((sk, idx) => {
    sk.cutinIdx = idx;
    sk.cutinSwf = c.officialCutins ? c.officialCutins[idx] : null;
  });
}

export const CHAR_MAP = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

export const SQUAD_PRESETS = [
  { id: 'stacia',   name: '✂ 命運巨剪隊', ids: ['stacia', 'rosso', 'walken'],   desc: '史塔夏開門巨剪＋羅索超量爆發＋沃肯全隊縫合！' },
  { id: 'imperial', name: '⚔ 初代連隊組', ids: ['albert', 'valde', 'abel'],     desc: '艾伯李斯特＋古魯瓦爾多＋阿貝爾，經典帝國王牌！' },
  { id: 'servants', name: '🃏 導都侍者團', ids: ['melen', 'blau', 'orang'],      desc: '梅倫賭徒牌技＋布勞時光操控＋奧蘭馬戲團大亂鬥！' },
  { id: 'emperor',  name: '🌹 暗黑皇帝隊', ids: ['marseus', 'ayn', 'bernhard'],  desc: '瑪爾瑟斯白鴉黑日＋艾茵雙身九魂＋伯恩哈德解放劍！' },
  { id: 'engineer', name: '🔧 連隊工兵團', ids: ['cc', 'redgrave', 'florence'],  desc: 'C.C.原子之心＋蕾格烈芙重火壓制＋佛羅倫斯巨斧！' },
];

export const QUESTS = [
  {
    id: 'q1', num: 'I', name: '霧影古堡城門', sub: '見習人偶師的試煉',
    difficulty: '★☆☆☆☆', aiSmart: 0.45, hpBonus: -1, enemyLevel: 'L2',
    bgSwf: './assets/official/bg/bg_btl00a.swf',
    bgmTrack: 'castle',
    enemies: ['raine', 'fenrir', 'albert'],
    rewardTitle: '銀月紋章',
  },
  {
    id: 'q2', num: 'II', name: '斬影月光森林', sub: '雙刃與黑太子的截殺',
    difficulty: '★★☆☆☆', aiSmart: 0.62, hpBonus: 0, enemyLevel: 'L3',
    bgSwf: './assets/official/bg/bg_btl01a.swf',
    bgmTrack: 'forest',
    enemies: ['cain', 'marcus', 'valde'],
    rewardTitle: '猩紅誓約',
  },
  {
    id: 'q3', num: 'III', name: '導都舊城夜巷', sub: '溶魂冰雨與銀彈偵探',
    difficulty: '★★★☆☆', aiSmart: 0.76, hpBonus: 1, enemyLevel: 'L4',
    bgSwf: './assets/official/bg/bg_btl05a.swf',
    bgmTrack: 'town',
    enemies: ['bella', 'bruno', 'archie'],
    rewardTitle: '時之齒輪',
  },
  {
    id: 'q4', num: 'IV', name: '黑月聖堂噴泉', sub: '黑洞、機甲與縫合狂醫',
    difficulty: '★★★★☆', aiSmart: 0.86, hpBonus: 2, enemyLevel: 'L5',
    bgSwf: './assets/official/bg/bg_btl08a.swf',
    bgmTrack: 'cathedral',
    enemies: ['ada', 'milan', 'walken'],
    rewardTitle: '星幽碎片',
  },
  {
    id: 'q5', num: 'V', name: '星幽巨石聖域', sub: '暗月異質與因果終局',
    difficulty: '★★★★★', aiSmart: 0.94, hpBonus: 2, bossBoost: true, enemyLevel: 'R3',
    bgSwf: './assets/official/bg/bg_btl12a.swf',
    bgmTrack: 'graveyard',
    enemies: ['valde', 'lilith', 'chrono'],
    rewardTitle: '導都的繼承者',
  },
  {
    id: 'q6', num: 'VI', name: '鐵門的終焉 · 史塔夏', sub: '終極魔王試煉（R4/R5 史塔夏＋羅索＋瑪格莉特）',
    difficulty: '★★★★★★', aiSmart: 1.0, hpBonus: 3, bossBoost: true, enemyLevel: 'R5',
    bgSwf: './assets/official/bg/bg_btl04a.swf',
    bgmTrack: 'boss',
    enemies: ['stacia', 'rosso', 'margaret'],
    rewardTitle: '剪斷命運之人',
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
