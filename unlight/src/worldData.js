// Unlight World Expansion — 82 Official Weapons (77 Character Exclusive 專武 from MIT WeaponCards.csv + 5 Common),
// 6 Interactive HexRealm Isometric Quest Maps (CC BY-ND 4.0 Official SWF Tiles), & Darkroom Gacha System (暗房抽獎券)!
import { EXTRA_WEAPONS } from './fullRosterData.js';

export const OFFICIAL_WORLD_SWF = {
  worldMap: './assets/official/quest/map06_ch.swf',
  worldRegion01: './assets/official/quest/map01_ch.swf',
  gachaBg: './assets/official/lot/gacha_base_ch.swf',
  gachaCard: './assets/official/lot/gacha_card.swf',
  lands: {
    forest:   './assets/official/quest/land_sl_forest.swf',
    castle:   './assets/official/quest/land_ml_castle.swf',
    town:     './assets/official/quest/land_ml_town.swf',
    cemetery: './assets/official/quest/land_sl_cemetery.swf',
    gate:     './assets/official/quest/land_sl_gate.swf',
    ruin:     './assets/official/quest/land_sl_ruin.swf',
    stone:    './assets/official/quest/land_am_stone.swf',
    throne:   './assets/official/quest/land_end_throne.swf',
    event:    './assets/official/quest/land_event.swf',
    village:  './assets/official/quest/land_sl_village.swf',
    lake:     './assets/official/quest/land_sl_lake.swf',
  },
};

// Official character mini-pawn SWF path (unit_charaXX.swf)
export function getUnitPawnSwf(officialNo) {
  return officialNo ? `./assets/official/quest/unit_chara${officialNo}.swf` : null;
}

// ==================== 25 OFFICIAL WEAPON CARDS (5 COMMON + 20 EXCLUSIVE 專武) ====================
export const WEAPONS = [
  // --- 5 Starter / Common Gothic Weapons (any character can equip!) ---
  {
    id: 'w_demon_dagger', name: '妖魔短劍', rarity: 'N', icon: '🗡', swf: './assets/official/weapon/item_b_a000.swf', exclusiveFor: null,
    closeAtk: 1, longAtk: 0, closeDef: 0, longDef: 0, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '近攻+1｜妖魔之魂精製而成的輕巧短劍',
  },
  {
    id: 'w_demon_bullet', name: '妖魔彈藥', rarity: 'N', icon: '🔫', swf: './assets/official/weapon/item_b_b000.swf', exclusiveFor: null,
    closeAtk: 0, longAtk: 1, closeDef: 0, longDef: 0, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '遠攻+1｜妖魔之魂精製而成的魔導彈藥',
  },
  {
    id: 'w_silver_ring', name: '白銀戒環', rarity: 'R', icon: '💍', swf: './assets/official/weapon/item_b_c000.swf', exclusiveFor: null,
    closeAtk: 0, longAtk: 0, closeDef: 1, longDef: 1, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '近防+1 遠防+1｜附魔白銀鍛造的守護指環',
  },
  {
    id: 'w_hero_blade', name: '勇者短劍', rarity: 'R', icon: '⚔', swf: './assets/official/weapon/item_b_a001.swf', exclusiveFor: null,
    closeAtk: 2, longAtk: 0, closeDef: 0, longDef: 0, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '近攻+2｜寄宿著古英靈鬥氣的儀式短劍',
  },
  {
    id: 'w_astral_charm', name: '星幽護符', rarity: 'R', icon: '✦', swf: './assets/official/weapon/item_b_c001.swf', exclusiveFor: null,
    closeAtk: 1, longAtk: 1, closeDef: 0, longDef: 1, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '近攻+1 遠攻+1 遠防+1｜穩定星幽流動的結晶吊墜',
  },

  // --- 20 OFFICIAL CHARACTER EXCLUSIVE WEAPONS (專武 — Official MIT WeaponCards.csv Names & Official SWFs!) ---
  {
    id: 'wp_albert', name: '永恆之棘', rarity: 'SR', icon: '⚜', swf: './assets/official/weapon/item_f_a000.swf', exclusiveFor: 'albert',
    closeAtk: 1, longAtk: 3, closeDef: 1, longDef: 0, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '艾伯李斯特專武｜遠攻+3 近攻+1 近防+1・永不枯萎的帝國儀式棘槍',
  },
  {
    id: 'wp_fenrir', name: '怒', rarity: 'SR', icon: '🔥', swf: './assets/official/weapon/item_f_b001.swf', exclusiveFor: 'fenrir',
    closeAtk: 4, longAtk: 0, closeDef: 1, longDef: 0, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '艾依查庫專武｜近攻+4 近防+1・寄宿狂犬怒火的漆黑重劍',
  },
  {
    id: 'wp_valde', name: '黑王子', rarity: 'SSR', icon: '👑', swf: './assets/official/weapon/item_f_c001.swf', exclusiveFor: 'valde',
    closeAtk: 3, longAtk: 0, closeDef: 2, longDef: 1, hpBonus: 1, movBonus: 0, directBonus: 0,
    desc: '古魯瓦爾多專武｜近攻+3 近防+2 遠防+1 HP+1・暗月黑太子的王權巨劍',
  },
  {
    id: 'wp_raine', name: '終末之書', rarity: 'SR', icon: '📕', swf: './assets/official/weapon/item_f_f000.swf', exclusiveFor: 'raine',
    closeAtk: 1, longAtk: 3, closeDef: 0, longDef: 2, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '庫勒尼西專武｜遠攻+3 近攻+1 遠防+2・記載世界終焉的深淵魔典',
  },
  {
    id: 'wp_chrono', name: '死者之輪', rarity: 'SR', icon: '⏳', swf: './assets/official/weapon/item_f_g001.swf', exclusiveFor: 'chrono',
    closeAtk: 2, longAtk: 3, closeDef: 1, longDef: 1, hpBonus: 0, movBonus: 1, directBonus: 0,
    desc: '傑多專武｜遠攻+3 近攻+2 全防+1 MOV+1・倒轉生死因果的命運之輪',
  },
  {
    id: 'wp_archie', name: '三連星', rarity: 'SR', icon: '🎯', swf: './assets/official/weapon/item_f_h001.swf', exclusiveFor: 'archie',
    closeAtk: 0, longAtk: 4, closeDef: 0, longDef: 2, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '阿奇波爾多專武｜遠攻+4 遠防+2・傳說狙擊手的銀彈三連發火槍',
  },
  {
    id: 'wp_marcus', name: '般若之面', rarity: 'SR', icon: '👹', swf: './assets/official/weapon/item_f_i001.swf', exclusiveFor: 'marcus',
    closeAtk: 4, longAtk: 2, closeDef: 0, longDef: 0, hpBonus: 1, movBonus: 0, directBonus: 0,
    desc: '馬庫斯專武｜近攻+4 遠攻+2 HP+1・鬼神寄宿其上的狂戰假面',
  },
  {
    id: 'wp_silas', name: '審判之鎖', rarity: 'SR', icon: '⛓', swf: './assets/official/weapon/item_f_j001.swf', exclusiveFor: 'silas',
    closeAtk: 3, longAtk: 1, closeDef: 2, longDef: 2, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '布列依斯專武｜近攻+3 遠攻+1 全防+2・受太陽加護的高階審判鎖劍',
  },
  {
    id: 'wp_lilith', name: '哥德式洋裝', rarity: 'SSR', icon: '🎀', swf: './assets/official/weapon/item_f_k003.swf', exclusiveFor: 'lilith',
    closeAtk: 3, longAtk: 3, closeDef: 1, longDef: 1, hpBonus: 1, movBonus: 0, directBonus: 0,
    desc: '雪莉專武｜全攻+3 全防+1 HP+1・寄宿異質人偶執念的緋紅哥德洋裝',
  },
  {
    id: 'wp_cain', name: '虎徹', rarity: 'SR', icon: '⚡', swf: './assets/official/weapon/item_f_n000.swf', exclusiveFor: 'cain',
    closeAtk: 4, longAtk: 0, closeDef: 2, longDef: 0, hpBonus: 0, movBonus: 1, directBonus: 0,
    desc: '弗雷特里西專武｜近攻+4 近防+2 MOV+1・斬斷閃光的傳世名刀',
  },
  {
    id: 'wp_margaret', name: '深淵石', rarity: 'SR', icon: '🔮', swf: './assets/official/weapon/item_f_o001.swf', exclusiveFor: 'margaret',
    closeAtk: 1, longAtk: 3, closeDef: 1, longDef: 2, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '瑪格莉特專武｜遠攻+3 近攻+1 遠防+2 近防+1・映照終末幻影的深淵奇石',
  },
  {
    id: 'wp_dorothy', name: '血腥瑪麗', rarity: 'SR', icon: '🪓', swf: './assets/official/weapon/item_f_p001.swf', exclusiveFor: 'dorothy',
    closeAtk: 4, longAtk: 1, closeDef: 1, longDef: 0, hpBonus: 1, movBonus: 0, directBonus: 0,
    desc: '多妮妲專武｜近攻+4 遠攻+1 近防+1 HP+1・渴求鮮血的狂亂電鋸鐮刀',
  },
  {
    id: 'wp_bella', name: '亡者之旗', rarity: 'SSR', icon: '🏴', swf: './assets/official/weapon/item_f_r000.swf', exclusiveFor: 'bella',
    closeAtk: 3, longAtk: 3, closeDef: 1, longDef: 2, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '貝琳達專武｜近攻+3 遠攻+3 遠防+2 近防+1・號令北境亡靈的詛咒古旗',
  },
  {
    id: 'wp_rosso', name: '真理之鑰', rarity: 'SSR', icon: '🗝', swf: './assets/official/weapon/item_b_z019.swf', exclusiveFor: 'rosso',
    closeAtk: 3, longAtk: 3, closeDef: 1, longDef: 1, hpBonus: 0, movBonus: 0, directBonus: 1,
    desc: '羅索專武｜全攻+3 全防+1 攻擊附加+1直傷・開啟煉金真理之門的禁忌金鑰',
  },
  {
    id: 'wp_ada', name: '強襲槍械', rarity: 'SR', icon: '🛡', swf: './assets/official/weapon/item_f_t000.swf', exclusiveFor: 'ada',
    closeAtk: 3, longAtk: 2, closeDef: 2, longDef: 1, hpBonus: 1, movBonus: 0, directBonus: 0,
    desc: '艾妲專武｜近攻+3 遠攻+2 近防+2 遠防+1 HP+1・帝國裝甲女武神專屬重砲',
  },
  {
    id: 'wp_milan', name: '魔之結晶石', rarity: 'SR', icon: '🌌', swf: './assets/official/weapon/item_b_z025.swf', exclusiveFor: 'milan',
    closeAtk: 1, longAtk: 3, closeDef: 1, longDef: 2, hpBonus: 0, movBonus: 1, directBonus: 0,
    desc: '米利安專武｜遠攻+3 近攻+1 遠防+2 近防+1 MOV+1・引動混沌黑洞的紫色魔晶',
  },
  {
    id: 'wp_walken', name: '解體新書', rarity: 'SSR', icon: '💉', swf: './assets/official/weapon/item_f_z001.swf', exclusiveFor: 'walken',
    closeAtk: 2, longAtk: 3, closeDef: 2, longDef: 2, hpBonus: 1, movBonus: 0, directBonus: 0,
    desc: '沃肯專武｜遠攻+3 近攻+2 全防+2 HP+1・人偶狂醫私藏的精密縫合醫典',
  },
  {
    id: 'wp_pamela', name: '聖獸之爪', rarity: 'SR', icon: '🐺', swf: './assets/official/weapon/item_f_zb01.swf', exclusiveFor: 'pamela',
    closeAtk: 3, longAtk: 3, closeDef: 1, longDef: 1, hpBonus: 0, movBonus: 0, directBonus: 0,
    desc: '帕茉專武｜近攻+3 遠攻+3 全防+1・受森林靈狼祝聖的神聖護爪',
  },
  {
    id: 'wp_bruno', name: '偵探筆記', rarity: 'SR', icon: '🔎', swf: './assets/official/weapon/item_f_zd02.swf', exclusiveFor: 'bruno',
    closeAtk: 2, longAtk: 2, closeDef: 2, longDef: 2, hpBonus: 0, movBonus: 1, directBonus: 0,
    desc: '布朗寧專武｜全攻+2 全防+2 MOV+1・記載無數懸案破綻的懷錶偵探手記',
  },
  {
    id: 'wp_stacia', name: '冰的心臟', rarity: 'SSR', icon: '✂', swf: './assets/official/weapon/item_f_zh01.swf', exclusiveFor: 'stacia',
    closeAtk: 4, longAtk: 1, closeDef: 2, longDef: 1, hpBonus: 1, movBonus: 0, directBonus: 1,
    desc: '★史塔夏專武｜近攻+4 遠攻+1 近防+2 遠防+1 HP+1 攻擊追加+1直傷・異次元鐵門的冰冷機械心臟！',
  },
  ...EXTRA_WEAPONS,
];

export const WEAPON_MAP = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));

// ==================== 6 INTERACTIVE HEXREALM ISOMETRIC QUEST MAPS ====================
// Positioned over official HexRealm parchment map (map06_ch.swf) using official isometric land tiles!
export const QUEST_MAPS = [
  {
    id: 'q1',
    num: 'I',
    name: '霧影古堡城門',
    regionName: '隱者之道 · 古堡前庭',
    subtitle: '探索古堡外圍、蒐集抽獎券與初代專武！',
    mapPin: { x: 24, y: 66 }, // Pin position (%) on HexRealm world map
    bossWeaponDrop: 'wp_albert',
    nodes: [
      { id: 'q1_n0', label: '營地起點', type: 'start',    land: 'village', x: 14, y: 58, next: ['q1_n1', 'q1_n2'] },
      { id: 'q1_n1', label: '巡邏前哨', type: 'battle',   land: 'gate',    x: 34, y: 34, next: ['q1_n3'], enemies: ['raine', 'fenrir'], hpBonus: -2, aiSmart: 0.35, reward: { tickets: 1, fragments: 3 } },
      { id: 'q1_n2', label: '秘藏寶箱', type: 'treasure', land: 'ruin',    x: 36, y: 74, next: ['q1_n3', 'q1_n4'], reward: { tickets: 1, fragments: 3 } },
      { id: 'q1_n3', label: '月光泉水', type: 'spring',   land: 'lake',    x: 58, y: 38, next: ['q1_boss'], reward: { tickets: 1, fragments: 2 } },
      { id: 'q1_n4', label: '霧夜奇遇', type: 'event',    land: 'event',   x: 60, y: 74, next: ['q1_boss'], reward: { tickets: 1, fragments: 4 } },
      { id: 'q1_boss', label: '👑 古堡守門人', type: 'boss', land: 'castle', x: 84, y: 54, next: [], reward: { tickets: 2, fragments: 6, weaponId: 'wp_albert' } },
    ],
  },
  {
    id: 'q2',
    num: 'II',
    name: '斬影月光森林',
    regionName: '斬影之森 · 血月迴廊',
    subtitle: '深入月光迷林，阻截紅蓮雙刃與黑太子！',
    mapPin: { x: 35, y: 46 },
    bossWeaponDrop: 'wp_valde',
    nodes: [
      { id: 'q2_n0', label: '森林入口', type: 'start',    land: 'forest',  x: 13, y: 54, next: ['q2_n1', 'q2_n2'] },
      { id: 'q2_n1', label: '林間埋伏', type: 'battle',   land: 'forest',  x: 34, y: 30, next: ['q2_n3'], enemies: ['cain', 'marcus'], hpBonus: -1, aiSmart: 0.50, reward: { tickets: 1, fragments: 3 } },
      { id: 'q2_n2', label: '古樹秘寶', type: 'treasure', land: 'event',   x: 36, y: 74, next: ['q2_n4'], reward: { tickets: 2, fragments: 3 } },
      { id: 'q2_n3', label: '星幽密潭', type: 'spring',   land: 'lake',    x: 58, y: 34, next: ['q2_boss'], reward: { tickets: 1, fragments: 3 } },
      { id: 'q2_n4', label: '雙刃截殺', type: 'battle',   land: 'ruin',    x: 59, y: 72, next: ['q2_boss'], enemies: ['fenrir', 'valde'], hpBonus: -1, aiSmart: 0.55, reward: { tickets: 1, fragments: 4 } },
      { id: 'q2_boss', label: '👑 暗月黑太子', type: 'boss', land: 'castle', x: 84, y: 52, next: [], reward: { tickets: 2, fragments: 6, weaponId: 'wp_valde' } },
    ],
  },
  {
    id: 'q3',
    num: 'III',
    name: '導都舊城夜巷',
    regionName: '魔都羅布爾 · 鐘樓夜巷',
    subtitle: '穿越霧都暗巷，破解亡靈冰雨與停時偵探！',
    mapPin: { x: 52, y: 60 },
    bossWeaponDrop: 'wp_bella',
    nodes: [
      { id: 'q3_n0', label: '舊城石橋', type: 'start',    land: 'village', x: 13, y: 56, next: ['q3_n1', 'q3_n2'] },
      { id: 'q3_n1', label: '暗巷狙擊', type: 'battle',   land: 'town',    x: 34, y: 32, next: ['q3_n3'], enemies: ['archie', 'bruno'], hpBonus: 0, aiSmart: 0.65, reward: { tickets: 1, fragments: 4 } },
      { id: 'q3_n2', label: '鐘樓暗格', type: 'treasure', land: 'event',   x: 35, y: 76, next: ['q3_n4'], reward: { tickets: 2, fragments: 4 } },
      { id: 'q3_n3', label: '亡靈奇遇', type: 'event',    land: 'cemetery', x: 58, y: 32, next: ['q3_boss'], reward: { tickets: 1, fragments: 5 } },
      { id: 'q3_n4', label: '停時茶會', type: 'battle',   land: 'town',    x: 59, y: 74, next: ['q3_boss'], enemies: ['bella', 'margaret'], hpBonus: 0, aiSmart: 0.70, reward: { tickets: 2, fragments: 4 } },
      { id: 'q3_boss', label: '👑 亡靈女王座', type: 'boss', land: 'town', x: 84, y: 52, next: [], reward: { tickets: 3, fragments: 7, weaponId: 'wp_bella' } },
    ],
  },
  {
    id: 'q4',
    num: 'IV',
    name: '黑月聖堂噴泉',
    regionName: '白魔導帝國 · 虛無聖堂',
    subtitle: '突破重裝機甲、黑洞指揮官與縫合狂醫防線！',
    mapPin: { x: 56, y: 34 },
    bossWeaponDrop: 'wp_walken',
    nodes: [
      { id: 'q4_n0', label: '聖堂迴廊', type: 'start',    land: 'gate',    x: 13, y: 54, next: ['q4_n1', 'q4_n2'] },
      { id: 'q4_n1', label: '機甲砲台', type: 'battle',   land: 'castle',  x: 35, y: 30, next: ['q4_n3'], enemies: ['ada', 'milan'], hpBonus: 1, aiSmart: 0.78, reward: { tickets: 2, fragments: 4 } },
      { id: 'q4_n2', label: '煉金密庫', type: 'treasure', land: 'ruin',    x: 35, y: 74, next: ['q4_n4'], reward: { tickets: 2, fragments: 5 } },
      { id: 'q4_n3', label: '聖堂噴泉', type: 'spring',   land: 'lake',    x: 59, y: 32, next: ['q4_boss'], reward: { tickets: 1, fragments: 5 } },
      { id: 'q4_n4', label: '地下解剖室', type: 'battle', land: 'cemetery', x: 59, y: 74, next: ['q4_boss'], enemies: ['walken', 'dorothy'], hpBonus: 1, aiSmart: 0.80, reward: { tickets: 2, fragments: 5 } },
      { id: 'q4_boss', label: '👑 聖堂審判長', type: 'boss', land: 'throne', x: 84, y: 52, next: [], reward: { tickets: 3, fragments: 8, weaponId: 'wp_walken' } },
    ],
  },
  {
    id: 'q5',
    num: 'V',
    name: '星幽巨石聖域',
    regionName: '星幽界深層 · 巨石陣丘',
    subtitle: '迎戰異質人偶雪莉與逆轉因果之輪的傑多！',
    mapPin: { x: 70, y: 42 },
    bossWeaponDrop: 'wp_lilith',
    nodes: [
      { id: 'q5_n0', label: '星幽祭壇', type: 'start',    land: 'stone',   x: 13, y: 54, next: ['q5_n1', 'q5_n2'] },
      { id: 'q5_n1', label: '因果幻象', type: 'battle',   land: 'stone',   x: 35, y: 30, next: ['q5_n3'], enemies: ['chrono', 'pamela'], hpBonus: 1, aiSmart: 0.86, reward: { tickets: 2, fragments: 5 } },
      { id: 'q5_n2', label: '星幽寶藏', type: 'treasure', land: 'event',   x: 36, y: 74, next: ['q5_n4'], reward: { tickets: 2, fragments: 6 } },
      { id: 'q5_n3', label: '古神遺跡', type: 'event',    land: 'ruin',    x: 59, y: 32, next: ['q5_boss'], reward: { tickets: 2, fragments: 5 } },
      { id: 'q5_n4', label: '異質覺醒', type: 'battle',   land: 'stone',   x: 59, y: 74, next: ['q5_boss'], enemies: ['lilith', 'valde'], hpBonus: 1, aiSmart: 0.88, reward: { tickets: 2, fragments: 6 } },
      { id: 'q5_boss', label: '👑 蒼白聖女座', type: 'boss', land: 'throne', x: 84, y: 52, next: [], reward: { tickets: 3, fragments: 10, weaponId: 'wp_lilith' } },
    ],
  },
  {
    id: 'q6',
    num: 'VI',
    name: '鐵門的終焉 · 史塔夏',
    regionName: '生鏽鐵門的彼端 · 終焉墓園',
    subtitle: '踏入生鏽鐵門最深處，直面 R5 史塔夏並奪取專武「冰的心臟」！',
    mapPin: { x: 78, y: 66 },
    bossWeaponDrop: 'wp_stacia',
    nodes: [
      { id: 'q6_n0', label: '生鏽鐵門前', type: 'start',    land: 'gate',     x: 13, y: 54, next: ['q6_n1', 'q6_n2'] },
      { id: 'q6_n1', label: '紅衣煉金衛', type: 'battle',   land: 'cemetery', x: 35, y: 30, next: ['q6_n3'], enemies: ['rosso', 'margaret'], hpBonus: 2, aiSmart: 0.92, reward: { tickets: 2, fragments: 6 } },
      { id: 'q6_n2', label: '鐵門秘匣',   type: 'treasure', land: 'event',    x: 36, y: 74, next: ['q6_n4'], reward: { tickets: 3, fragments: 6 } },
      { id: 'q6_n3', label: '血月誓約泉', type: 'spring',   land: 'lake',     x: 59, y: 32, next: ['q6_boss'], reward: { tickets: 2, fragments: 6 } },
      { id: 'q6_n4', label: '巨剪前哨戰', type: 'battle',   land: 'cemetery', x: 59, y: 74, next: ['q6_boss'], enemies: ['stacia', 'walken'], hpBonus: 1, aiSmart: 0.94, reward: { tickets: 2, fragments: 7 } },
      { id: 'q6_boss', label: '👑 史塔夏 · 鐵門終焉', type: 'boss', land: 'throne', x: 84, y: 52, next: [], reward: { tickets: 4, fragments: 12, weaponId: 'wp_stacia' } },
    ],
  },
];

// ==================== OFFICIAL DARKROOM GACHA SYSTEM (暗房抽獎券) ====================
export const GACHA_POOLS = [
  {
    id: 'bronze',
    name: '銅之暗房（單抽）',
    badge: 'BRONZE',
    cost: 1,
    cards: 1,
    color: '#c98a52',
    desc: '消耗 1 張抽獎券抽取 1 張暗房卡：可獲通用武器、記憶碎片、專武或角色 R 階覺醒！',
  },
  {
    id: 'silver',
    name: '銀之暗房（3 連保底）',
    badge: 'SILVER',
    cost: 3,
    cards: 3,
    color: '#9fd0ff',
    desc: '消耗 3 張抽獎券翻開 3 張銀色暗房卡：第 3 張必定保底獲得 SR/SSR 專武或角色 R 階覺醒！',
  },
  {
    id: 'gold',
    name: '金之暗房（史塔夏精選 UP）',
    badge: 'GOLD ★',
    cost: 5,
    cards: 3,
    color: '#ffd978',
    desc: '消耗 5 張抽獎券翻開 3 張頂級暗房卡：必得 1 把未持有專屬武器（史塔夏「冰的心臟」機率大幅 UP）＋高機率 R 階升星！',
  },
];

const EXCLUSIVE_WEAPONS = WEAPONS.filter((w) => w.exclusiveFor);
const COMMON_WEAPONS = WEAPONS.filter((w) => !w.exclusiveFor);
const FEATURED_SSR_IDS = ['wp_stacia', 'wp_rosso', 'wp_walken', 'wp_valde', 'wp_lilith', 'wp_bella'];

function pickOne(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Roll 1 or 3 Darkroom Gacha cards, mutating save cleanly and returning rich reveal descriptors!
 */
export function performDarkroomRoll(poolId, save, charList, rng = Math.random) {
  const pool = GACHA_POOLS.find((p) => p.id === poolId) || GACHA_POOLS[0];
  if ((save.tickets || 0) < pool.cost) return null;

  save.tickets -= pool.cost;
  save.ownedWeapons = Array.isArray(save.ownedWeapons) ? save.ownedWeapons : [];
  save.rareTiers = save.rareTiers && typeof save.rareTiers === 'object' ? save.rareTiers : {};
  save.fragments = save.fragments || 0;

  const grantExclusive = (preferFeatured = false, preferUnowned = false) => {
    let candidates = EXCLUSIVE_WEAPONS;
    if (preferUnowned) {
      const unowned = EXCLUSIVE_WEAPONS.filter((w) => !save.ownedWeapons.includes(w.id));
      if (unowned.length) candidates = unowned;
    }
    if (preferFeatured) {
      const feat = candidates.filter((w) => FEATURED_SSR_IDS.includes(w.id));
      if (feat.length && rng() < 0.62) candidates = feat;
    }
    const wp = pickOne(candidates, rng);
    const isNew = !save.ownedWeapons.includes(wp.id);
    if (isNew) {
      save.ownedWeapons.push(wp.id);
    } else {
      save.fragments += 5;
    }
    return {
      kind: 'weapon',
      rarity: wp.rarity,
      weapon: wp,
      isNew,
      title: wp.name,
      sub: isNew ? `NEW 專屬武器入手！` : `重複轉化 → 💎 +5 記憶碎片`,
      detail: wp.desc,
      icon: wp.icon,
      charId: wp.exclusiveFor,
    };
  };

  const grantRareAwaken = (preferFeatured = false) => {
    let poolChars = charList.filter((c) => (save.rareTiers[c.id] || 0) < 5);
    if (!poolChars.length) poolChars = charList;
    if (preferFeatured && rng() < 0.45) {
      const fav = poolChars.filter((c) => ['stacia', 'rosso', 'walken', 'valde', 'lilith', 'albert'].includes(c.id));
      if (fav.length) poolChars = fav;
    }
    const ch = pickOne(poolChars, rng);
    const cur = save.rareTiers[ch.id] || 0;
    const next = Math.min(5, cur + 1);
    save.rareTiers[ch.id] = next;
    if (cur >= 5) save.fragments += 6;
    return {
      kind: 'awaken',
      rarity: next >= 3 ? 'SSR' : 'SR',
      charId: ch.id,
      tier: next,
      title: `${ch.name} R${next} 覺醒`,
      sub: cur < 5 ? `永久晉升 R${next}（HP/ATK/DEF 強化）！` : `已達 R5 上限 → 💎 +6 記憶碎片`,
      detail: `目前累計加成：HP +${Math.ceil(next / 2)}、ATK +${Math.floor((next + 1) / 2)}、DEF +${Math.floor(next / 2)}`,
      icon: '⚜',
    };
  };

  const grantCommonOrResource = () => {
    const roll = rng();
    if (roll < 0.42) {
      const wp = pickOne(COMMON_WEAPONS, rng);
      const isNew = !save.ownedWeapons.includes(wp.id);
      if (isNew) save.ownedWeapons.push(wp.id);
      else save.fragments += 2;
      return {
        kind: 'weapon',
        rarity: wp.rarity,
        weapon: wp,
        isNew,
        title: wp.name,
        sub: isNew ? '通用武器入手' : '重複轉化 → 💎 +2 記憶碎片',
        detail: wp.desc,
        icon: wp.icon,
        charId: null,
      };
    }
    if (roll < 0.78) {
      const amt = 3 + Math.floor(rng() * 4);
      save.fragments += amt;
      return {
        kind: 'fragments',
        rarity: 'N',
        title: `記憶碎片 × ${amt}`,
        sub: '可於暗房兌換抽獎券（8 碎片 = 1 張）',
        detail: '從星幽界深處結晶而出的記憶微光',
        icon: '💎',
      };
    }
    save.tickets += 1;
    return {
      kind: 'ticket',
      rarity: 'R',
      title: '暗房抽獎券 × 1',
      sub: '幸運返券！可免費再抽一次',
      detail: '閃耀銀光的星幽暗房入場券',
      icon: '🎫',
    };
  };

  const results = [];
  for (let i = 0; i < pool.cards; i++) {
    const isLast = i === pool.cards - 1;
    if (pool.id === 'gold' && isLast) {
      results.push(grantExclusive(true, true));
    } else if (pool.id === 'silver' && isLast) {
      results.push(rng() < 0.68 ? grantExclusive(false, true) : grantRareAwaken(false));
    } else {
      const r = rng();
      if (pool.id === 'gold') {
        if (r < 0.45) results.push(grantExclusive(true, false));
        else if (r < 0.85) results.push(grantRareAwaken(true));
        else results.push(grantCommonOrResource());
      } else if (pool.id === 'silver') {
        if (r < 0.30) results.push(grantExclusive(false, false));
        else if (r < 0.58) results.push(grantRareAwaken(false));
        else results.push(grantCommonOrResource());
      } else {
        if (r < 0.22) results.push(grantExclusive(false, false));
        else if (r < 0.36) results.push(grantRareAwaken(false));
        else results.push(grantCommonOrResource());
      }
    }
  }
  return results;
}
