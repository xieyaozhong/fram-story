export const WORLD_W = 960;
export const WORLD_H = 540;
export const FLOOR_Y = WORLD_H - 36;
export const CEIL_Y = 26;
export const SAVE_KEY = 'insaniquarium_deluxe_save_v1';

export const FOOD_DROP_COST = 5;
export const FOOD_QUALITY_PRICES = [0, 200, 300]; // Lv1 -> Lv2 ($200), Lv2 -> Lv3 ($300)
export const FOOD_LIMIT_PRICES = [0, 300, 300, 400, 400, 500, 600, 800, 1000, 1200]; // cap 1..10
export const LASER_PRICES = [0, 500, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000]; // Lv1..Lv10

export const FOOD_LIMIT_BY_LV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const FOOD_NUTRITION = [0, 34, 56, 85];
export const LASER_DAMAGE = [0, 1, 2, 3, 5, 7, 10, 14, 19, 25, 34];

export const TANKS = [
  { id: 1, name: '陽光珊瑚礁', bg: './assets/tank1.jpg', tint: 'rgba(18, 130, 168, 0.08)', rayColor: 'rgba(255, 252, 210, 0.14)', bgm: 'tank1' },
  { id: 2, name: '亞特蘭提斯遺跡', bg: './assets/tank2.jpg', tint: 'rgba(10, 88, 120, 0.10)', rayColor: 'rgba(180, 245, 255, 0.13)', bgm: 'tank2' },
  { id: 3, name: '微光深海秘境', bg: './assets/tank3.jpg', tint: 'rgba(16, 20, 72, 0.14)', rayColor: 'rgba(130, 195, 255, 0.10)', bgm: 'tank3' },
  { id: 4, name: '古船沉沒禁區', bg: './assets/tank4.jpg', tint: 'rgba(8, 56, 82, 0.12)', rayColor: 'rgba(255, 232, 168, 0.12)', bgm: 'tank4' },
];

export const STAGES = [
  {
    id: '1-1', tank: 1, startMoney: 200, startGuppies: 2, eggPrice: 150,
    slots: ['guppy', 'food_lv', 'food_cap', null, null, null, 'egg'],
    alienInterval: 56, aliens: ['sylvester'],
    unlockPet: 'stinky',
    tip: '點擊水面投放魚飼料（$5）！等小孔雀魚長大就會掉出銀幣與金幣，買滿 3 次神秘蛋即可通關！',
  },
  {
    id: '1-2', tank: 1, startMoney: 200, startGuppies: 2, eggPrice: 500,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', null, 'laser', 'egg'],
    alienInterval: 50, aliens: ['sylvester'],
    unlockPet: 'niko',
    tip: '食肉魚（$1000）會吃掉「小孔雀魚」並產出 $200 鑽石！記得升級雷射槍擊退外星人！',
  },
  {
    id: '1-3', tank: 1, startMoney: 250, startGuppies: 2, eggPrice: 1200,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', null, 'laser', 'egg'],
    alienInterval: 48, aliens: ['sylvester', 'balrog'],
    unlockPet: 'itchy',
    tip: '強壯的「巴爾羅格」登場！點擊外星人的左右／下方可以精準把牠推離你的魚群！',
  },
  {
    id: '2-1', tank: 2, startMoney: 300, startGuppies: 2, eggPrice: 1500,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 50, aliens: ['sylvester', 'balrog'],
    unlockPet: 'prego',
    tip: '購買「星光藥水（$250）」給成年孔雀魚吃，牠會變成星星魚！水底的「捕星魚」接住星星就會吐出鑽石！',
  },
  {
    id: '2-2', tank: 2, startMoney: 300, startGuppies: 2, eggPrice: 2500,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 46, aliens: ['gus', 'balrog'],
    unlockPet: 'zorf',
    tip: '注意大胃王「古斯」對雷射免疫！請瘋狂點擊（或右鍵）餵食牠直到撐爆！',
  },
  {
    id: '3-1', tank: 3, startMoney: 400, startGuppies: 2, eggPrice: 3000,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 46, aliens: ['balrog', 'destructor'],
    unlockPet: 'clyde',
    tip: '深海「毀滅者」會發射追蹤飛彈，直接點擊飛彈即可擊落！搭配「吞魚獸＋食蟲魚」賺取大珍珠！',
  },
  {
    id: '3-2', tank: 3, startMoney: 450, startGuppies: 2, eggPrice: 4200,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 44, aliens: ['gus', 'destructor'],
    unlockPet: 'vert',
    tip: '「吞魚獸」吃小孔雀魚會往上飄出甲蟲，「食蟲魚」吃掉甲蟲就能產出 $500 大珍珠！',
  },
  {
    id: '4-1', tank: 4, startMoney: 500, startGuppies: 2, eggPrice: 5500,
    slots: ['guppy', 'food_lv', 'food_cap', 'breeder', 'carnivore', 'laser', 'egg'],
    alienInterval: 44, aliens: ['balrog', 'destructor', 'gus'],
    unlockPet: 'gumbo',
    tip: '「魚媽媽（Breeder）」會不斷自動產出小孔雀魚，搭配食肉魚賺翻天！',
  },
  {
    id: '4-2', tank: 4, startMoney: 800, startGuppies: 3, eggPrice: 8000,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', 'ultravore', 'laser', 'egg'],
    alienInterval: 42, aliens: ['destructor', 'cyrax'],
    unlockPet: null,
    tip: '最終決戰！「超級巨魚」吃食肉魚會吐出 $2000 寶箱！小心最終頭目「塞克瑞克斯」！',
  },
];

export const PETS = {
  stinky: {
    id: 'stinky', name: '史丁奇', species: '蝸牛', role: '自動撿底錢',
    desc: '在沙地上爬行，自動幫你撿起掉落的銀幣、金幣與鑽石！外星人來時會躲進殼裡。',
  },
  niko: {
    id: 'niko', name: '妮可', species: '珍珠貝', role: '產出 $250 珍珠',
    desc: '每隔一段時間會張開貝殼吐出閃亮的 $250 珍珠，記得趁牠合起來前點擊領取！',
  },
  itchy: {
    id: 'itchy', name: '阿伊', species: '藍劍魚', role: '攻擊外星人',
    desc: '外星人入侵時會英勇衝刺，用尖銳的長吻不斷刺擊外星人幫忙分擔火力！',
  },
  prego: {
    id: 'prego', name: '普萊格', species: '魚媽媽', role: '定期生小魚',
    desc: '每隔約 15 秒會自動免費生出一隻可愛的小孔雀魚，快速壯大你的魚群！',
  },
  zorf: {
    id: 'zorf', name: '佐夫', species: '綠海馬', role: '自動餵魚',
    desc: '發現飢餓的魚兒時，會主動吐出免費的 Lv.2 營養綠色飼料！',
  },
  clyde: {
    id: 'clyde', name: '克萊德', species: '水母', role: '空中自動撿錢',
    desc: '在水中悠閒漂浮，直接幫你吸走半空中的金幣、鑽石與珍珠！',
  },
  vert: {
    id: 'vert', name: '維提', species: '骨頭魚', role: '免餵食掉金幣',
    desc: '神秘又可愛的骷髏魚，完全不需要吃飼料，就會定時掉出 $35 金幣！',
  },
  gumbo: {
    id: 'gumbo', name: '小乖', species: '燈籠魚', role: '保護引導魚群',
    desc: '外星人來襲時頭頂燈籠會發出青光，把危險的孔雀魚引導到遠離外星人的安全處！',
  },
};

export const PET_ORDER = ['stinky', 'niko', 'itchy', 'prego', 'zorf', 'clyde', 'vert', 'gumbo'];

export const SHOP_CATALOG = {
  guppy:         { name: '孔雀魚',   price: 100 },
  carnivore:     { name: '食肉魚',   price: 1000 },
  star_potion:   { name: '星光藥水', price: 250 },
  starcatcher:   { name: '捕星魚',   price: 750 },
  cruncher:      { name: '吞魚獸',   price: 750 },
  beetlemuncher: { name: '食蟲魚',   price: 2000 },
  breeder:       { name: '繁殖母魚', price: 300 },
  ultravore:     { name: '超級巨魚', price: 4500 },
};

export const ALIENS = {
  sylvester:  { id: 'sylvester',  name: '希維斯',     hp: 10,  speed: 62,  radius: 36, feedToKill: false, color: '#8f4cd9', drop: 'diamond' },
  balrog:     { id: 'balrog',     name: '巴爾羅格',   hp: 26,  speed: 78,  radius: 44, feedToKill: false, color: '#c45b28', drop: 'diamond' },
  gus:        { id: 'gus',        name: '大胃王古斯', hp: 14,  speed: 54,  radius: 46, feedToKill: true,  color: '#d98a2b', drop: 'diamond' },
  destructor: { id: 'destructor', name: '毀滅者',     hp: 46,  speed: 44,  radius: 48, feedToKill: false, color: '#5c6b7a', drop: 'pearl', shoots: true },
  cyrax:      { id: 'cyrax',      name: '塞克瑞克斯', hp: 110, speed: 46,  radius: 62, feedToKill: false, color: '#b82545', drop: 'chest', spawns: true },
};

export const COIN_VALUES = {
  silver: 15,
  gold: 35,
  star: 40,
  beetle: 150,
  diamond: 200,
  pearl: 250,
  big_pearl: 500,
  chest: 2000,
};
