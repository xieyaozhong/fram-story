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
export const EXTRA_PET_SLOT_PRICE = 1500; // Shells to unlock 4th pet slot in Adventure/Time Trial

export const TANKS = [
  { id: 1, name: '陽光珊瑚礁', bg: './assets/tank1.jpg', tint: 'rgba(18, 130, 168, 0.08)', rayColor: 'rgba(255, 252, 210, 0.14)', bgm: 'tank1' },
  { id: 2, name: '亞特蘭提斯遺跡', bg: './assets/tank2.jpg', tint: 'rgba(10, 88, 120, 0.10)', rayColor: 'rgba(180, 245, 255, 0.13)', bgm: 'tank2' },
  { id: 3, name: '微光深海秘境', bg: './assets/tank3.jpg', tint: 'rgba(16, 20, 72, 0.14)', rayColor: 'rgba(130, 195, 255, 0.10)', bgm: 'tank3' },
  { id: 4, name: '古船沉沒禁區', bg: './assets/tank4.jpg', tint: 'rgba(8, 56, 82, 0.12)', rayColor: 'rgba(255, 232, 168, 0.12)', bgm: 'tank4' },
];

// Full 20 classic Adventure stages (4 Tanks × 5 Stages), unlocking all 20 Adventure Pets!
export const STAGES = [
  // ===== TANK 1: 陽光珊瑚礁 =====
  {
    id: '1-1', tank: 1, startMoney: 200, startGuppies: 2, eggPrice: 150,
    slots: ['guppy', 'food_lv', 'food_cap', null, null, null, 'egg'],
    alienInterval: 56, aliens: ['sylvester'],
    unlockPet: 'stinky',
    tip: '點擊水面投放魚飼料（$5）！等小孔雀魚長大就會掉出銀幣與金幣，買滿 3 次神秘蛋即可通關！',
  },
  {
    id: '1-2', tank: 1, startMoney: 200, startGuppies: 2, eggPrice: 400,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', null, 'laser', 'egg'],
    alienInterval: 52, aliens: ['sylvester'],
    unlockPet: 'niko',
    tip: '食肉魚（$1000）會吃掉「小孔雀魚」並產出 $200 鑽石！記得升級雷射槍擊退外星人！',
  },
  {
    id: '1-3', tank: 1, startMoney: 250, startGuppies: 2, eggPrice: 800,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', null, 'laser', 'egg'],
    alienInterval: 50, aliens: ['sylvester', 'balrog'],
    unlockPet: 'itchy',
    tip: '強壯的「巴爾羅格」登場！點擊外星人的左右／下方可以精準把牠推離你的魚群！',
  },
  {
    id: '1-4', tank: 1, startMoney: 250, startGuppies: 2, eggPrice: 1400,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', null, 'laser', 'egg'],
    alienInterval: 48, aliens: ['sylvester', 'balrog'],
    unlockPet: 'prego',
    tip: '讓大孔雀魚存活 62 秒就能進化成戴皇冠的「國王魚」，會直接產出 $200 鑽石！',
  },
  {
    id: '1-5', tank: 1, startMoney: 300, startGuppies: 2, eggPrice: 2000,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', null, 'laser', 'egg'],
    alienInterval: 46, aliens: ['balrog', 'sylvester'],
    unlockPet: 'zorf',
    tip: '珊瑚礁最終關！帶上普萊格自動生小魚，就能穩定養起食肉魚軍團！',
  },
  // ===== TANK 2: 亞特蘭提斯遺跡 =====
  {
    id: '2-1', tank: 2, startMoney: 300, startGuppies: 2, eggPrice: 1200,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 50, aliens: ['sylvester', 'balrog'],
    unlockPet: 'clyde',
    tip: '購買「星光藥水（$250）」給成年孔雀魚吃會變成星星魚！水底「捕星魚」接住星星就會吐出鑽石！',
  },
  {
    id: '2-2', tank: 2, startMoney: 300, startGuppies: 2, eggPrice: 1800,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 48, aliens: ['gus', 'balrog'],
    unlockPet: 'vert',
    tip: '注意大胃王「古斯」對雷射免疫！請瘋狂點擊（或右鍵）餵食牠直到撐爆！',
  },
  {
    id: '2-3', tank: 2, startMoney: 350, startGuppies: 2, eggPrice: 2400,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 46, aliens: ['gus', 'balrog'],
    unlockPet: 'rufus',
    tip: '帶上克萊德與史丁奇，可以雙管齊下自動收集半空與沙地上的鑽石和金幣！',
  },
  {
    id: '2-4', tank: 2, startMoney: 350, startGuppies: 2, eggPrice: 3000,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 45, aliens: ['balrog', 'gus'],
    unlockPet: 'meryl',
    tip: '試試招潮蟹魯夫斯！牠會揮舞巨螯守護水族箱底層、猛夾靠近的外星人！',
  },
  {
    id: '2-5', tank: 2, startMoney: 400, startGuppies: 2, eggPrice: 3800,
    slots: ['guppy', 'food_lv', 'food_cap', 'star_potion', 'starcatcher', 'laser', 'egg'],
    alienInterval: 44, aliens: ['gus', 'balrog', 'destructor'],
    unlockPet: 'wadsworth',
    tip: '美人魚梅莉爾唱歌時能讓全部孔雀魚齊噴金幣，快速湊齊亞特蘭提斯的神秘蛋！',
  },
  // ===== TANK 3: 微光深海秘境 =====
  {
    id: '3-1', tank: 3, startMoney: 400, startGuppies: 2, eggPrice: 2600,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 48, aliens: ['balrog', 'destructor'],
    unlockPet: 'seymour',
    tip: '深海「毀滅者」會發射追蹤飛彈，直接點擊飛彈即可擊落！搭配「吞魚獸＋食蟲魚」賺取大珍珠！',
  },
  {
    id: '3-2', tank: 3, startMoney: 450, startGuppies: 2, eggPrice: 3400,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 46, aliens: ['gus', 'destructor'],
    unlockPet: 'shrapnel',
    tip: '「吞魚獸」吃小孔雀魚會往上飄出甲蟲，「食蟲魚」吃掉甲蟲就能產出 $500 大珍珠！',
  },
  {
    id: '3-3', tank: 3, startMoney: 450, startGuppies: 2, eggPrice: 4200,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 45, aliens: ['destructor', 'balrog'],
    unlockPet: 'gumbo',
    tip: '帶上機械魚彈片時要眼明手快：點擊炸彈可賺 $150，但放著不管會炸傷魚兒！',
  },
  {
    id: '3-4', tank: 3, startMoney: 500, startGuppies: 2, eggPrice: 5000,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 44, aliens: ['destructor', 'gus'],
    unlockPet: 'blip',
    tip: '燈籠魚小乖與藍鯨華茲華斯都是保護孔雀魚的絕佳夥伴！',
  },
  {
    id: '3-5', tank: 3, startMoney: 550, startGuppies: 2, eggPrice: 6000,
    slots: ['guppy', 'food_lv', 'food_cap', 'cruncher', 'beetlemuncher', 'laser', 'egg'],
    alienInterval: 43, aliens: ['destructor', 'gus', 'balrog'],
    unlockPet: 'rhubarb',
    tip: '帶上海豚布利普就能預知外星人出現位置，並直接查看每隻魚的飢餓狀態條！',
  },
  // ===== TANK 4: 古船沉沒禁區 =====
  {
    id: '4-1', tank: 4, startMoney: 550, startGuppies: 2, eggPrice: 4800,
    slots: ['guppy', 'food_lv', 'food_cap', 'breeder', 'carnivore', 'laser', 'egg'],
    alienInterval: 46, aliens: ['balrog', 'destructor'],
    unlockPet: 'nimbus',
    tip: '「繁殖母魚（Breeder）」會不斷自動產出小孔雀魚，搭配食肉魚賺翻天！',
  },
  {
    id: '4-2', tank: 4, startMoney: 600, startGuppies: 2, eggPrice: 5800,
    slots: ['guppy', 'food_lv', 'food_cap', 'breeder', 'carnivore', 'laser', 'egg'],
    alienInterval: 44, aliens: ['destructor', 'gus'],
    unlockPet: 'amp',
    tip: '魔鬼魚尼布斯能把快落底的寶物與飼料不斷彈回空中，幾乎不會漏錢！',
  },
  {
    id: '4-3', tank: 4, startMoney: 650, startGuppies: 2, eggPrice: 7000,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', 'ultravore', 'laser', 'egg'],
    alienInterval: 43, aliens: ['destructor', 'gus', 'balrog'],
    unlockPet: 'gash',
    tip: '「超級巨魚（$4500）」吃掉食肉魚就能吐出 $2,000 寶箱！記得養足食肉魚供應牠！',
  },
  {
    id: '4-4', tank: 4, startMoney: 750, startGuppies: 3, eggPrice: 8200,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', 'ultravore', 'laser', 'egg'],
    alienInterval: 42, aliens: ['destructor', 'cyrax'],
    unlockPet: 'angie',
    tip: '大白鯊蓋許能重創外星人，但要注意牠平時偶爾會偷吃小孔雀魚！',
  },
  {
    id: '4-5', tank: 4, startMoney: 900, startGuppies: 3, eggPrice: 10000,
    slots: ['guppy', 'food_lv', 'food_cap', 'carnivore', 'ultravore', 'laser', 'egg'],
    alienInterval: 40, aliens: ['destructor', 'cyrax'],
    unlockPet: 'presto',
    tip: '最終決戰！帶上天使魚安琪復活意外陣亡的珍貴大魚，擊敗最終頭目「塞克瑞克斯」！',
  },
];

// ALL 24 original Insaniquarium Deluxe pets (20 Adventure + 4 Bonus Shell Shop)!
export const PETS = {
  // Tank 1 (5)
  stinky: {
    id: 'stinky', name: '史丁奇', species: '蝸牛', role: '沙地撿錢',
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
    desc: '每隔約 14 秒會自動免費生出一隻可愛的小孔雀魚，快速壯大你的魚群！',
  },
  zorf: {
    id: 'zorf', name: '佐夫', species: '綠海馬', role: '自動餵魚',
    desc: '發現飢餓的魚兒時，會主動吐出免費的 Lv.2 營養綠色飼料！',
  },
  // Tank 2 (5)
  clyde: {
    id: 'clyde', name: '克萊德', species: '水母', role: '空中吸錢',
    desc: '在水中悠閒漂浮，直接幫你吸走半空中的金幣、鑽石與珍珠！',
  },
  vert: {
    id: 'vert', name: '維提', species: '骨頭魚', role: '免餵掉金幣',
    desc: '神秘又可愛的骷髏魚，完全不需要吃飼料，就會定時掉出 $35 金幣！',
  },
  rufus: {
    id: 'rufus', name: '魯夫斯', species: '招潮蟹', role: '底層猛夾怪',
    desc: '在沙地上橫行霸道，外星人靠近底層時會揮舞巨螯猛夾造成 3.2 點重擊傷害！',
  },
  meryl: {
    id: 'meryl', name: '梅莉爾', species: '美人魚', role: '歌聲爆金幣',
    desc: '定時歡樂歌唱，美妙歌聲會讓場上所有成年的孔雀魚瞬間同時掉出一次寶物！',
  },
  wadsworth: {
    id: 'wadsworth', name: '華茲華斯', species: '藍鯨魚', role: '含口護小魚',
    desc: '外星人來襲時張開大口把小／中孔雀魚含進嘴裡保護，危機解除後再平安吐出！',
  },
  // Tank 3 (5)
  seymour: {
    id: 'seymour', name: '西摩', species: '海龜', role: '減緩金幣下墜',
    desc: '悠哉的長壽海龜，在場時所有金幣、鑽石、星星與珍珠的下落速度直接減半！',
  },
  shrapnel: {
    id: 'shrapnel', name: '彈片', species: '機械魚', role: '點擊炸彈 $150',
    desc: '定時產下發光炸彈：點擊炸彈立賺 $150，但若沒點掉讓它碰到魚或撞底會炸傷魚群！',
  },
  gumbo: {
    id: 'gumbo', name: '小乖', species: '燈籠魚', role: '燈光護魚群',
    desc: '外星人來襲時頭頂燈籠發出青光，把危險的孔雀魚引導到遠離外星人的安全角落！',
  },
  blip: {
    id: 'blip', name: '布利普', species: '海豚', role: '雷達＋看飽食',
    desc: '預早 7 秒標記外星人出現點、顯示所有魚兒飽食度條，並提前解鎖早期關卡商店格！',
  },
  rhubarb: {
    id: 'rhubarb', name: '魯巴布', species: '寄居蟹', role: '趕魚離底部',
    desc: '在沙地上積極巡邏，揮舞雙螯把游得太低的魚群往上驅趕，遠離底部危險區！',
  },
  // Tank 4 (5)
  nimbus: {
    id: 'nimbus', name: '尼布斯', species: '魔鬼魚', role: '拍彈寶物上浮',
    desc: '滑翔捕捉快沉到底部的金幣、鑽石、星星與飼料，用力往上拍彈拋回半空中！',
  },
  amp: {
    id: 'amp', name: '安普', species: '電鰻', role: '點擊電魚變鑽',
    desc: '每 26 秒全身蓄滿高壓電光！此時點擊安普，能把場上全部孔雀魚瞬間電成 $200 鑽石！',
  },
  gash: {
    id: 'gash', name: '蓋許', species: '大白鯊', role: '超強咬怪殺手',
    desc: '極為兇悍的外星人殺手（每口 4.6 高傷），但和平時期偶爾會偷吃一隻孔雀魚！',
  },
  angie: {
    id: 'angie', name: '安琪', species: '天使魚', role: '復活陣亡魚兒',
    desc: '聖潔的守護天使，會飛往剛剛死亡的魚兒身邊，用金光讓牠在消散前滿血復活！',
  },
  presto: {
    id: 'presto', name: '普雷斯托', species: '變形蝌蚪', role: '隨時變身任一寵',
    desc: '魔術變形大師！遊戲中點擊牠（或點擊左下角普雷斯托徽章）即可隨時變身成其他寵物！',
  },
  // Bonus Shell Shop Pets (4)
  brinkley: {
    id: 'brinkley', name: '布林克利', species: '潛水象', role: '吃飼料噴奇寶', bonus: true, shellPrice: 600,
    desc: '【獎勵商店】愛吃魚飼料的潛水小象，每吃 3 顆飼料就從長鼻子噴出星星、鑽石、珍珠甚至寶箱！',
  },
  nostradamus: {
    id: 'nostradamus', name: '諾查丹瑪斯', species: '大鼻子魚', role: '噴嚏延緩外星人', bonus: true, shellPrice: 800,
    desc: '【獎勵商店】外星人快到時會打大噴嚏延遲入侵 12 秒，平時還會噴出能餵飽小魚的神奇泡泡！',
  },
  stanley: {
    id: 'stanley', name: '史丹利', species: '小海龍', role: '能量球打怪防彈', bonus: true, shellPrice: 1000,
    desc: '【獎勵商店】強力遠程守護者，發射追蹤能量球痛擊所有外星人（連古斯也吃傷）並自動擊落飛彈！',
  },
  walter: {
    id: 'walter', name: '華特', species: '拳擊企鵝', role: '點擊出拳逼掉錢', bonus: true, shellPrice: 1200,
    desc: '【獎勵商店】每 10 秒蓄力完成後點擊華特，牠會往魚群出拳，逼迫所有魚兒立刻吐出一次寶物！',
  },
};

export const PET_ORDER = [
  'stinky', 'niko', 'itchy', 'prego', 'zorf',
  'clyde', 'vert', 'rufus', 'meryl', 'wadsworth',
  'seymour', 'shrapnel', 'gumbo', 'blip', 'rhubarb',
  'nimbus', 'amp', 'gash', 'angie', 'presto',
  'brinkley', 'nostradamus', 'stanley', 'walter',
];

export const BONUS_PET_IDS = ['brinkley', 'nostradamus', 'stanley', 'walter'];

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
  bomb: 150,
  diamond: 200,
  pearl: 250,
  big_pearl: 500,
  chest: 2000,
};
