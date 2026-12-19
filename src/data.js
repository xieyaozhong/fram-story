export const TOOLS = {
  hoe: {
    id: 'hoe', name: '鋤頭', upgradeable: true, maxWater: 0,
    desc: '耕作農地或在礦場地面挖掘樓梯與黑色草。',
  },
  watering_can: {
    id: 'watering_can', name: '灑水壺', upgradeable: true,
    maxWater: [30, 50, 70, 100, 160],
    desc: '替耕地上的作物澆水。對著牧場水池使用可補滿。',
  },
  sickle: {
    id: 'sickle', name: '鐮刀', upgradeable: true,
    desc: '割除雜草與枯萎的作物。',
  },
  axe: {
    id: 'axe', name: '斧頭', upgradeable: true,
    desc: '劈開樹枝獲得資材（木材）。銅以上可劈開樹樁。',
  },
  hammer: {
    id: 'hammer', name: '錘子', upgradeable: true,
    desc: '敲碎農地石頭與礦場岩石。銀以上可敲碎大岩。',
  },
  fishing_rod: {
    id: 'fishing_rod', name: '釣竿', upgradeable: false,
    desc: '在水池或後山河畔釣魚，浮標下沉時按 Z 或 X 拉竿！',
  },
  bell: {
    id: 'bell', name: '鈴鐺', upgradeable: false,
    desc: '搖動鈴鐺呼喚動物靠近，讓牠們更親近你。',
  },
  brush: {
    id: 'brush', name: '刷子', upgradeable: false, buy: 250,
    desc: '替乳牛與綿羊刷毛，每天可大幅提升好感度。',
  },
  milker: {
    id: 'milker', name: '擠奶器', upgradeable: false, buy: 450,
    desc: '每天可向健康的乳牛擠一次新鮮牛奶。',
  },
  shears: {
    id: 'shears', name: '剪毛器', upgradeable: false, buy: 400,
    desc: '替長滿羊毛的綿羊剪毛（每 5 天長回一次）。',
  },
};

export const UPGRADE_REQS = [
  null,
  { level: 1, ore: 'copper', oreCount: 2, gold: 400, label: '銅 (1×2 / 1×3)' },
  { level: 2, ore: 'silver', oreCount: 3, gold: 900, label: '銀 (1×3 / 2×3)' },
  { level: 3, ore: 'gold_ore', oreCount: 3, gold: 1800, label: '金 (1×4 / 3×3)' },
  { level: 4, ore: 'mythril', oreCount: 4, gold: 3500, label: '秘銀 (大範圍蓄力)' },
];

export const CROPS = {
  turnip: {
    id: 'turnip', name: '蕪菁', season: 0, days: 4, regrow: 0, seedPrice: 120, sell: 60, tall: false,
    color: '#f5f5f5', leaf: '#42a832', desc: '春季 4 天成熟，新手最推薦的經典作物。',
  },
  potato: {
    id: 'potato', name: '馬鈴薯', season: 0, days: 7, regrow: 0, seedPrice: 150, sell: 80, tall: false,
    color: '#d4a359', leaf: '#4ca638', desc: '春季 7 天成熟，單價穩定的主食作物。',
  },
  cucumber: {
    id: 'cucumber', name: '小黃瓜', season: 0, days: 9, regrow: 5, seedPrice: 200, sell: 65, tall: true,
    color: '#349c34', leaf: '#2d7d28', desc: '春季 9 天成熟，之後每 5 天可連作。需架棚無法穿過。',
  },
  strawberry: {
    id: 'strawberry', name: '草莓', season: 0, days: 8, regrow: 2, seedPrice: 180, sell: 45, tall: false,
    color: '#e83848', leaf: '#3d9932', desc: '春季 8 天成熟，每 2 天可連作，小薇的最愛之一！',
  },
  tomato: {
    id: 'tomato', name: '番茄', season: 1, days: 9, regrow: 3, seedPrice: 200, sell: 70, tall: true,
    color: '#e63a2e', leaf: '#338a29', desc: '夏季 9 天成熟，每 3 天可連作。無法直接穿過。',
  },
  onion: {
    id: 'onion', name: '洋蔥', season: 1, days: 7, regrow: 0, seedPrice: 150, sell: 85, tall: false,
    color: '#e6b85c', leaf: '#50a83a', desc: '夏季 7 天成熟，料理必備的香甜洋蔥。',
  },
  corn: {
    id: 'corn', name: '玉米', season: 1, days: 12, regrow: 3, seedPrice: 300, sell: 110, tall: true,
    color: '#f5cc27', leaf: '#3c942c', desc: '夏季 12 天成熟，每 3 天連作，也能賣出好價錢。',
  },
  pineapple: {
    id: 'pineapple', name: '鳳梨', season: 1, days: 14, regrow: 4, seedPrice: 600, sell: 320, tall: false,
    color: '#f2a81d', leaf: '#2f8a36', desc: '夏季高價熱帶水果，14 天成熟後每 4 天連作！',
  },
  eggplant: {
    id: 'eggplant', name: '茄子', season: 2, days: 8, regrow: 3, seedPrice: 150, sell: 80, tall: true,
    color: '#7a2eb8', leaf: '#3b7d30', desc: '秋季 8 天成熟，每 3 天可連作。',
  },
  carrot: {
    id: 'carrot', name: '胡蘿蔔', season: 2, days: 7, regrow: 0, seedPrice: 260, sell: 125, tall: false,
    color: '#f06e1d', leaf: '#459c34', desc: '秋季 7 天成熟，色澤飽滿的甘甜胡蘿蔔。',
  },
  sweet_potato: {
    id: 'sweet_potato', name: '地瓜', season: 2, days: 5, regrow: 2, seedPrice: 300, sell: 120, tall: false,
    color: '#b8326a', leaf: '#4d8a2e', desc: '秋季傳說級致富作物！5 天成熟且每 2 天連作。',
  },
  green_pepper: {
    id: 'green_pepper', name: '青椒', season: 2, days: 7, regrow: 2, seedPrice: 180, sell: 55, tall: true,
    color: '#2da647', leaf: '#267d36', desc: '秋季 7 天成熟，每 2 天可連作。',
  },
};

export const ITEMS = {
  // Animal products
  egg_s: { id: 'egg_s', name: '雞蛋 (S)', cat: 'animal', sell: 50, eat: { sta: 8, fat: -2 }, desc: '新鮮的雞蛋。放進溫泉可變成溫泉蛋！' },
  egg_m: { id: 'egg_m', name: '雞蛋 (M)', cat: 'animal', sell: 65, eat: { sta: 12, fat: -3 }, desc: '頭好壯壯的雞下的蛋。' },
  egg_l: { id: 'egg_l', name: '雞蛋 (L)', cat: 'animal', sell: 85, eat: { sta: 15, fat: -4 }, desc: '飽滿香濃的大雞蛋。' },
  egg_g: { id: 'egg_g', name: '黃金蛋', cat: 'animal', sell: 200, eat: { sta: 30, fat: -10 }, desc: '閃閃發光的珍貴雞蛋，鬥雞冠軍的象徵！' },
  spa_egg: { id: 'spa_egg', name: '溫泉蛋', cat: 'food', sell: 90, eat: { sta: 22, fat: -8 }, desc: '在後山溫泉煮出的滑嫩半熟蛋，大家都喜歡！' },
  milk_s: { id: 'milk_s', name: '牛奶 (S)', cat: 'animal', sell: 100, eat: { sta: 14, fat: -5 }, desc: '現擠的香醇牧場牛奶。' },
  milk_m: { id: 'milk_m', name: '牛奶 (M)', cat: 'animal', sell: 150, eat: { sta: 20, fat: -8 }, desc: '充滿愛心飼養的濃郁牛奶。' },
  milk_l: { id: 'milk_l', name: '牛奶 (L)', cat: 'animal', sell: 220, eat: { sta: 28, fat: -12 }, desc: '頂級牧場特濃牛奶！' },
  wool_s: { id: 'wool_s', name: '羊毛 (S)', cat: 'animal', sell: 120, desc: '蓬鬆溫暖的羊毛。' },
  wool_m: { id: 'wool_m', name: '羊毛 (M)', cat: 'animal', sell: 180, desc: '細緻柔軟的優質羊毛。' },
  wool_l: { id: 'wool_l', name: '羊毛 (L)', cat: 'animal', sell: 260, desc: '如雲朵般的高級羊毛。' },

  // Forage
  honey: { id: 'honey', name: '蜂蜜', cat: 'forage', sell: 60, eat: { sta: 10, fat: -4 }, desc: '從牧場蘋果樹採到的香甜野蜂蜜。' },
  bamboo: { id: 'bamboo', name: '竹筍', cat: 'forage', sell: 55, eat: { sta: 10, fat: -2 }, desc: '春天後山冒出的脆嫩竹筍。' },
  blue_grass: { id: 'blue_grass', name: '藍草', cat: 'forage', sell: 100, eat: { sta: 15, fat: -8 }, desc: '散發清香的藥草，能有效回復體力。' },
  red_grass: { id: 'red_grass', name: '紅草', cat: 'forage', sell: 110, eat: { sta: 20, fat: -10 }, desc: '夏季生長的活力藥草。' },
  black_grass: { id: 'black_grass', name: '黑色草', cat: 'forage', sell: 40, eat: { sta: 18, fat: -15 }, desc: '礦場土裡挖出的神奇草，能一口氣舒緩疲勞！' },
  white_grass: { id: 'white_grass', name: '白草', cat: 'forage', sell: 150, eat: { sta: 28, fat: -18 }, desc: '冬季稀有的雪白藥草。' },
  wild_grape: { id: 'wild_grape', name: '野葡萄', cat: 'forage', sell: 55, eat: { sta: 10, fat: -3 }, desc: '酸甜多汁的山野葡萄。' },
  moondrop: { id: 'moondrop', name: '月淚草', cat: 'flower', sell: 30, desc: '春天綻放的可愛黃花，送禮很受歡迎。' },
  pink_cat: { id: 'pink_cat', name: '粉紅貓草', cat: 'flower', sell: 35, desc: '夏天盛開的粉紅小花，充滿浪漫氣息。' },
  mushroom: { id: 'mushroom', name: '蘑菇', cat: 'forage', sell: 70, eat: { sta: 8, fat: -2 }, desc: '秋天後山的美味菇類。' },
  matsutake: { id: 'matsutake', name: '松茸', cat: 'forage', sell: 420, eat: { sta: 18, fat: -6 }, desc: '秋日山林的夢幻高級食材！' },
  poison_mushroom: { id: 'poison_mushroom', name: '毒菇', cat: 'forage', sell: 80, eat: { sta: -40, fat: 30 }, desc: '色彩詭異的蘑菇…千萬別吃，也別亂丟進收穫祭湯鍋！' },
  chestnut: { id: 'chestnut', name: '栗子', cat: 'forage', sell: 50, eat: { sta: 8, fat: -2 }, desc: '秋天撿到的飽滿栗子。' },

  // Ores & Gems
  junk_ore: { id: 'junk_ore', name: '廢礦石', cat: 'ore', sell: 5, desc: '沒有太多價值的碎石礦。' },
  copper: { id: 'copper', name: '銅礦石', cat: 'ore', sell: 30, desc: '可拿到鍛造屋將工具升級為「銅」。' },
  silver: { id: 'silver', name: '銀礦石', cat: 'ore', sell: 50, desc: '可拿到鍛造屋將工具升級為「銀」。' },
  gold_ore: { id: 'gold_ore', name: '金礦石', cat: 'ore', sell: 90, desc: '可拿到鍛造屋將工具升級為「金」。' },
  mythril: { id: 'mythril', name: '秘銀', cat: 'ore', sell: 180, desc: '閃耀青光的稀有礦石，可升級為「秘銀」工具！' },
  orichalcum: { id: 'orichalcum', name: '奧利哈剛', cat: 'ore', sell: 260, desc: '礦場深處才能挖到的神秘金屬。' },
  pink_diamond: { id: 'pink_diamond', name: '粉紅鑽石', cat: 'ore', sell: 800, desc: '極為珍貴的絕美寶石！' },

  // Fish
  fish_s: { id: 'fish_s', name: '小魚', cat: 'fish', sell: 50, eat: { sta: 6, fat: -1 }, desc: '河裡活蹦亂跳的小魚。' },
  fish_m: { id: 'fish_m', name: '中魚', cat: 'fish', sell: 110, eat: { sta: 12, fat: -3 }, desc: '肉質鮮美的中型魚。' },
  fish_l: { id: 'fish_l', name: '大魚', cat: 'fish', sell: 200, eat: { sta: 20, fat: -6 }, desc: '很有份量的河魚！' },
  sea_bream: { id: 'sea_bream', name: '真鯛', cat: 'fish', sell: 180, eat: { sta: 18, fat: -5 }, desc: '翠石海灘碼頭釣到的鮮美粉紅海鯛。' },
  tuna: { id: 'tuna', name: '黑鮪魚', cat: 'fish', sell: 380, eat: { sta: 30, fat: -10 }, desc: '大海中的稀有巨魚！賣價相當驚人。' },
  squid: { id: 'squid', name: '透抽', cat: 'fish', sell: 120, eat: { sta: 12, fat: -3 }, desc: '彈牙新鮮的海岸透抽，烤來吃很香。' },
  fish_fossil: { id: 'fish_fossil', name: '古代魚化石', cat: 'ore', sell: 900, desc: '深海沖上來的傳說級珍貴化石！' },
  boot: { id: 'boot', name: '舊長靴', cat: 'junk', sell: 1, desc: '不知是誰掉進河裡的破靴子。' },
  pirate_treasure: { id: 'pirate_treasure', name: '海盜寶藏', cat: 'ore', sell: 700, desc: '居然釣到了傳說中的閃亮寶箱！' },

  // Beach shells & forage
  shell_pink: { id: 'shell_pink', name: '粉紅貝殼', cat: 'forage', sell: 55, desc: '海邊撿到的夢幻粉紅貝殼，送禮很受歡迎！' },
  shell_blue: { id: 'shell_blue', name: '藍色貝殼', cat: 'forage', sell: 65, desc: '閃耀海洋光澤的美麗藍貝殼。' },
  starfish: { id: 'starfish', name: '白色海星', cat: 'forage', sell: 90, desc: '沙灘上少見的純白海星，帶點浪漫氣息。' },
  seaweed: { id: 'seaweed', name: '海帶', cat: 'forage', sell: 45, eat: { sta: 8, fat: -6 }, desc: '浪花打上岸的鮮嫩海帶。' },

  // Beach shack treats & romance gifts
  shaved_ice: { id: 'shaved_ice', name: '夏威夷刨冰', cat: 'food', buy: 120, sell: 60, eat: { sta: 20, fat: -22 }, desc: '海之家招牌七彩刨冰，消暑又消除疲勞！' },
  pineapple_juice: { id: 'pineapple_juice', name: '鳳梨汁', cat: 'food', buy: 180, sell: 95, eat: { sta: 32, fat: -22 }, desc: '酸甜冰涼的現榨鳳梨汁，阿海與女孩們都愛！' },
  grilled_corn: { id: 'grilled_corn', name: '醬燒烤玉米', cat: 'food', buy: 160, sell: 85, eat: { sta: 38, fat: -14 }, desc: '海風配炭火焦香烤玉米，絕配！' },
  yakisoba: { id: 'yakisoba', name: '海之家炒麵', cat: 'food', buy: 220, sell: 120, eat: { sta: 52, fat: -20 }, desc: '份量十足的鐵板炒麵，小杏與阿海的最愛！' },
  love_bento: { id: 'love_bento', name: '愛心便當', cat: 'food', sell: 150, eat: { sta: 65, fat: -35 }, desc: '親愛的伴侶早起為你做的特製便當，滿載幸福滋味♡' },

  // Shop food & drinks
  riceball: { id: 'riceball', name: '飯糰', cat: 'food', buy: 60, sell: 30, eat: { sta: 22, fat: -5 }, desc: '樸實美味的三角飯糰。' },
  bread: { id: 'bread', name: '麵包', cat: 'food', buy: 60, sell: 30, eat: { sta: 20, fat: -6 }, desc: '剛出爐的鬆軟麵包。' },
  chocolate: { id: 'chocolate', name: '巧克力', cat: 'food', buy: 80, sell: 40, eat: { sta: 15, fat: -10 }, desc: '香甜濃郁，女孩子們大多很喜歡！' },
  grape_juice: { id: 'grape_juice', name: '葡萄汁', cat: 'food', buy: 120, sell: 60, eat: { sta: 18, fat: -12 }, desc: '凱倫娜超愛的熟成葡萄釀飲。' },
  stew: { id: 'stew', name: '熱騰騰燉菜', cat: 'food', buy: 220, sell: 130, eat: { sta: 55, fat: -25 }, desc: '宿屋招牌料理，喝完渾身暖呼呼！' },
  apple_pie: { id: 'apple_pie', name: '蘋果派', cat: 'food', buy: 200, sell: 120, eat: { sta: 48, fat: -22 }, desc: '酥脆香甜的手工蘋果派。' },

  // Cooked dishes
  turnip_salad: { id: 'turnip_salad', name: '蕪菁沙拉', cat: 'food', sell: 110, eat: { sta: 32, fat: -12 }, desc: '清爽脆口的自製沙拉。' },
  fried_egg: { id: 'fried_egg', name: '荷包蛋', cat: 'food', sell: 95, eat: { sta: 30, fat: -10 }, desc: '金黃誘人的太陽蛋。' },
  hot_milk: { id: 'hot_milk', name: '熱牛奶', cat: 'food', sell: 165, eat: { sta: 36, fat: -20 }, desc: '溫潤香甜，能迅速消除疲勞。' },
  strawberry_milk: { id: 'strawberry_milk', name: '草莓牛奶', cat: 'food', sell: 240, eat: { sta: 48, fat: -25 }, desc: '夢幻粉紅飲品，艾莉絲與小薇都愛！' },
  baked_yam: { id: 'baked_yam', name: '烤地瓜', cat: 'food', sell: 185, eat: { sta: 45, fat: -18 }, desc: '秋日香氣撲鼻的綿密烤地瓜。' },
  veggie_soup: { id: 'veggie_soup', name: '田園濃湯', cat: 'food', sell: 280, eat: { sta: 68, fat: -35 }, desc: '集合多種農作物的營養大碗湯。' },

  // Medicine & Care & Special
  bodigizer: { id: 'bodigizer', name: '醒神體力劑', cat: 'food', buy: 180, sell: 60, eat: { sta: 65, fat: -5 }, desc: '診療所特製，一口回復大量體力。' },
  turbojolt: { id: 'turbojolt', name: '消除疲勞劑', cat: 'food', buy: 180, sell: 60, eat: { sta: 15, fat: -60 }, desc: '診療所特製，大幅降低疲勞度！' },
  chicken_feed: { id: 'chicken_feed', name: '雞飼料', cat: 'care', buy: 10, sell: 0, desc: '放在雞舍的飼料槽裡，每天一隻雞吃一份。' },
  fodder: { id: 'fodder', name: '牧草飼料', cat: 'care', buy: 20, sell: 0, desc: '放在動物小屋的飼料槽裡，供乳牛與綿羊食用。' },
  animal_medicine: { id: 'animal_medicine', name: '動物藥', cat: 'care', buy: 150, sell: 0, desc: '治療生病（頭上出現骷髏）的動物。' },
  preserved_flower: { id: 'preserved_flower', name: '永恆之花', cat: 'special', buy: 300, sell: 0, desc: '不會凋謝的告白花束！送給藍心以上（200+）的心儀對象即可告白成為「戀人」💕' },
  blue_feather: { id: 'blue_feather', name: '青色羽毛', cat: 'special', buy: 1000, sell: 0, desc: '翠石鎮的求婚信物！送給已成為戀人且達橙心／紅心的對象就能求婚💍' },
};

// Auto-generate crop & seed items
for (const c of Object.values(CROPS)) {
  ITEMS[c.id] = {
    id: c.id, name: c.name, cat: 'crop', sell: c.sell,
    eat: { sta: 10, fat: -2 },
    desc: `親手種植的${c.name}，可丟進出貨箱賣出 ${c.sell}G。`,
  };
  ITEMS[`seed_${c.id}`] = {
    id: `seed_${c.id}`, name: `${c.name}種子`, cat: 'seed', cropId: c.id,
    season: c.season, buy: c.seedPrice, sell: Math.floor(c.seedPrice / 3),
    desc: `${c.desc}（以自身為中心播種 3×3）`,
  };
}

export const RECIPES = [
  { id: 'turnip_salad', ingredients: [{ id: 'turnip', qty: 1 }], label: '蕪菁 ×1' },
  { id: 'fried_egg', ingredients: [{ any: ['egg_s', 'egg_m', 'egg_l', 'egg_g'], qty: 1 }], label: '任意雞蛋 ×1' },
  { id: 'hot_milk', ingredients: [{ any: ['milk_s', 'milk_m', 'milk_l'], qty: 1 }], label: '任意牛奶 ×1' },
  { id: 'strawberry_milk', ingredients: [{ id: 'strawberry', qty: 1 }, { any: ['milk_s', 'milk_m', 'milk_l'], qty: 1 }], label: '草莓 ×1 + 牛奶 ×1' },
  { id: 'baked_yam', ingredients: [{ id: 'sweet_potato', qty: 1 }], label: '地瓜 ×1' },
  { id: 'stew', ingredients: [{ any: ['potato', 'carrot', 'onion'], qty: 1 }, { any: ['milk_s', 'milk_m', 'milk_l'], qty: 1 }], label: '馬鈴薯/胡蘿蔔/洋蔥 ×1 + 牛奶 ×1' },
  { id: 'veggie_soup', ingredients: [{ any: ['tomato', 'corn', 'cucumber', 'eggplant', 'green_pepper', 'turnip'], qty: 2 }], label: '任意蔬菜 ×2' },
];

export const FESTIVALS = [
  { season: 0, day: 14, id: 'spring_fest', name: '春之花見祭', desc: 'AM 10:00〜PM 6:00 在翠石鎮廣場賞櫻聊天，大家都會非常開心！' },
  { season: 1, day: 7,  id: 'chicken_fest', name: '鬥雞祭', desc: 'AM 10:00〜PM 6:00 在翠石鎮廣場舉辦！讓你的愛雞出戰贏取黃金蛋！' },
  { season: 1, day: 24, id: 'fireworks', name: '海邊煙火大會', desc: 'PM 6:00〜PM 10:00 在「翠石海灘」碼頭舉辦！邀請心儀對象一起在夜空下看煙火♡' },
  { season: 2, day: 9,  id: 'harvest_fest', name: '收穫祭', desc: 'AM 10:00〜PM 6:00 帶著一項食材前往廣場，投入大家的大湯鍋吧！' },
  { season: 3, day: 24, id: 'starry_night', name: '星夜祭', desc: 'PM 6:00〜PM 10:00 在廣場或自宅與最親密的夥伴共度浪漫冬夜！' },
];

export const NPCS = {
  vivi: {
    id: 'vivi', name: '小薇', role: '活潑女孩', marriageable: true,
    bday: { season: 1, day: 3 },
    palette: { hair: '#ff7fb0', hairD: '#c9497a', skin: '#ffe0c4', outfit: '#ff96b8', outfit2: '#ffffff', eye: '#c43b6e' },
    love: ['spa_egg', 'strawberry', 'strawberry_milk', 'apple_pie', 'honey', 'pink_cat', 'egg_l', 'egg_g', 'pink_diamond', 'shell_pink', 'shaved_ice'],
    like: ['egg_s', 'egg_m', 'chocolate', 'moondrop', 'corn', 'fried_egg', 'pineapple_juice', 'starfish'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'green_pepper', 'blue_grass'],
    schedule: [
      { until: 600,  map: 'town', x: 6, y: 12, rain: { map: 'shop_ranch', x: 7, y: 5 } },
      { until: 840,  map: 'hill', x: 10, y: 11, rain: { map: 'shop_ranch', x: 7, y: 5 } },
      { until: 1050, map: 'beach', x: 10, y: 9, rain: { map: 'shop_ranch', x: 7, y: 5 } },
      { until: 1170, map: 'town', x: 13, y: 11, rain: { map: 'shop_ranch', x: 7, y: 5 } },
      { until: 1440, map: 'shop_inn', x: 4, y: 6 },
    ],
    lines: {
      hi: [
        '早安〜！今天的風好舒服，真適合和小雞們一起散步呢♪',
        '牧場的工作好玩嗎？等小雞長大了記得讓我看看喔！',
        '我最喜歡草莓和溫泉蛋了！尤其是剛從溫泉撈起來那種〜',
        '聽說後山的女神大人真的存在喔，丟禮物進水池試試看吧！',
      ],
      rain: '下雨天只好待在室內啦…不過這樣就不用澆水了吧？',
      high: [
        '哇，你來找我啦！只要看到你，我的心情就會變得像春天一樣閃亮呢♡',
        '如果有一天能住在像你這樣溫暖的牧場…啊、沒什麼啦！',
      ],
      married: '早安，親愛的♡ 今天牧場也加油喔！我已經幫你整理好房間啦♪',
      love: '哇啊！！這是我最喜歡的東西！謝謝你，你好懂我喔♡',
      like: '咦，這是要給我的嗎？好開心，謝謝你♪',
      neutral: '謝謝你送我這個！',
      dislike: '呃…這個我有點不太敢收耶…',
    },
  },
  elise: {
    id: 'elise', name: '艾莉絲', role: '診療所護士', marriageable: true,
    bday: { season: 0, day: 16 },
    palette: { hair: '#8c5230', hairD: '#593018', skin: '#ffe2c8', outfit: '#f7f7fb', outfit2: '#75b8f0', eye: '#4a7a42' },
    love: ['moondrop', 'strawberry_milk', 'hot_milk', 'milk_l', 'milk_m', 'spa_egg', 'turnip_salad', 'pink_diamond', 'apple_pie', 'shell_pink', 'pineapple_juice'],
    like: ['milk_s', 'strawberry', 'chocolate', 'pink_cat', 'honey', 'red_grass', 'blue_grass', 'shaved_ice', 'starfish'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'grape_juice'],
    schedule: [
      { until: 540,  map: 'town', x: 17, y: 12, rain: { map: 'shop_clinic', x: 7, y: 5 } },
      { until: 960,  map: 'shop_clinic', x: 7, y: 5 },
      { until: 1140, map: 'beach', x: 6, y: 9, rain: { map: 'shop_clinic', x: 7, y: 5 } },
      { until: 1440, map: 'shop_clinic', x: 6, y: 6 },
    ],
    lines: {
      hi: [
        '你好呀！農務很辛苦，記得注意體力跟疲勞度，不要硬撐喔。',
        '如果體力歸零還繼續工作，疲勞度上升就會被抬來診療所喔！',
        '後山的溫泉對消除疲勞非常有效，有空一定要去泡泡看。',
        '我喜歡溫柔的花朵和暖呼呼的牛奶，聞起來就覺得好安心。',
      ],
      rain: '下雨天容易著涼，忙完記得早點回屋子裡休息喔。',
      high: [
        '每當你來看我，我都覺得比平常更有精神了呢…謝謝你總是這麼溫柔♡',
        '你沒有偷偷熬夜工作吧？如果累了，隨時可以來找我聊聊喔。',
      ],
      married: '親愛的，今天出門前別忘了補充體力喔♡ 我會在家等你回來。',
      love: '天啊，這是我最喜歡的東西！你真的好細心，謝謝你♡',
      like: '謝謝你！好棒的禮物，我會好好珍惜的。',
      neutral: '哎呀，給我嗎？謝謝你。',
      dislike: '對不起…這個對身體或我都稍微有點勉強呢…',
    },
  },
  anzu: {
    id: 'anzu', name: '小杏', role: '宿屋招牌娘', marriageable: true,
    bday: { season: 1, day: 17 },
    palette: { hair: '#e85d24', hairD: '#a1340c', skin: '#ffe0c2', outfit: '#4aa642', outfit2: '#ffe270', eye: '#3b8252' },
    love: ['stew', 'spa_egg', 'fried_egg', 'baked_yam', 'matsutake', 'egg_g', 'veggie_soup', 'pink_diamond', 'apple_pie', 'yakisoba', 'grilled_corn'],
    like: ['egg_s', 'egg_m', 'egg_l', 'chocolate', 'riceball', 'bread', 'honey', 'milk_m', 'sweet_potato', 'shaved_ice', 'sea_bream'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'white_grass'],
    schedule: [
      { until: 600,  map: 'hill', x: 16, y: 10, rain: { map: 'shop_inn', x: 7, y: 5 } },
      { until: 900,  map: 'shop_inn', x: 7, y: 5 },
      { until: 1080, map: 'town', x: 12, y: 14, rain: { map: 'shop_inn', x: 7, y: 5 } },
      { until: 1440, map: 'shop_inn', x: 7, y: 5 },
    ],
    lines: {
      hi: [
        '嗨！歡迎隨時來宿屋吃飯，爸爸煮的燉菜可是全鎮第一喔！',
        '我最喜歡熱騰騰的料理了！肚子餓了就沒力氣種田嘛！',
        '聽說你在自家廚房也能自己做料理，荷包蛋跟烤地瓜超香的！',
        '每天早上我都會去後山呼吸新鮮空氣，順便撿撿山菜呢。',
      ],
      rain: '今天下雨客人少一點，要不要來宿屋喝碗熱湯暖暖身？',
      high: [
        '嘿嘿，我還以為你今天不會來呢！看到你我肚子…不對，心情都滿起來了♡',
        '等你牧場收成大豐收，我們一起辦場豪華料理派對吧！',
      ],
      married: '早安〜！我最喜歡看你元氣滿滿去種田的樣子了，晚上有好料喔♡',
      love: '太讚了吧！！這正是我最愛吃的！你太夠意思了♡',
      like: '哇，看起來好好吃！謝啦♪',
      neutral: '喔，送我的？謝謝你！',
      dislike: '嗚哇…這個實在吞不下去啦…',
    },
  },
  karena: {
    id: 'karena', name: '凱倫娜', role: '雜貨店千金', marriageable: true,
    bday: { season: 2, day: 15 },
    palette: { hair: '#f5d256', hairD: '#b88c1e', skin: '#ffe4cc', outfit: '#6348b5', outfit2: '#f2e8ff', eye: '#3b9c8c' },
    love: ['grape_juice', 'matsutake', 'baked_yam', 'bamboo', 'corn', 'spa_egg', 'pink_diamond', 'pirate_treasure', 'shell_blue', 'grilled_corn', 'tuna'],
    like: ['fish_l', 'fish_m', 'potato', 'sweet_potato', 'egg_m', 'egg_l', 'stew', 'moondrop', 'pink_cat', 'sea_bream', 'squid', 'pineapple_juice'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'chocolate', 'apple_pie'],
    schedule: [
      { until: 600,  map: 'town', x: 7, y: 8, rain: { map: 'shop_general', x: 7, y: 5 } },
      { until: 960,  map: 'town', x: 16, y: 10, rain: { map: 'shop_general', x: 7, y: 5 } },
      { until: 1170, map: 'beach', x: 13, y: 14, rain: { map: 'shop_inn', x: 8, y: 7 } },
      { until: 1440, map: 'shop_inn', x: 8, y: 7 },
    ],
    lines: {
      hi: [
        '喲，新來的牧場主。雜貨店的種子都買齊了嗎？',
        '記得喔，一包種子會撒成 3×3 九宮格，連作作物留一條走道才澆得到中間。',
        '其實我不太愛吃太甜的點心，比較喜歡葡萄汁和烤地瓜、竹筍這類的。',
        '等這座牧場越來越熱鬧，爸爸一定也會很開心的。',
      ],
      rain: '下雨天正好適合去後山的礦場挖礦吧？記得帶點吃的。',
      high: [
        '沒想到你這麼有毅力，把牧場打理得真不錯嘛…我有點佩服你了喔♡',
        '今晚如果沒事，要不要在宿屋陪我喝一杯葡萄汁？',
      ],
      married: '早安。雖然我不太會做甜點，但只要有你在，每天都挺不錯的♡',
      love: '哦？竟然送我這個，你眼光真不賴嘛！謝了♡',
      like: '哼哼，這個我挺喜歡的，收下囉。',
      neutral: '喔，謝謝啦。',
      dislike: '抱歉，我不太喜歡這類東西呢。',
    },
  },
  mary: {
    id: 'mary', name: '瑪莉', role: '圖書館少女', marriageable: true,
    bday: { season: 3, day: 20 },
    palette: { hair: '#3e4c8a', hairD: '#242c56', skin: '#ffe2c8', outfit: '#3a8e84', outfit2: '#e04456', eye: '#384c98' },
    love: ['black_grass', 'white_grass', 'blue_grass', 'red_grass', 'mushroom', 'matsutake', 'bamboo', 'veggie_soup', 'grape_juice', 'pink_diamond', 'starfish'],
    like: ['wild_grape', 'chestnut', 'moondrop', 'pink_cat', 'hot_milk', 'apple_pie', 'turnip_salad', 'chocolate', 'shell_blue'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'squid'],
    schedule: [
      { until: 660,  map: 'town', x: 11, y: 10, rain: { map: 'shop_general', x: 3, y: 5 } },
      { until: 960,  map: 'hill', x: 11, y: 12, rain: { map: 'shop_general', x: 3, y: 5 } },
      { until: 1170, map: 'beach', x: 9, y: 6, rain: { map: 'shop_inn', x: 3, y: 5 } },
      { until: 1440, map: 'shop_inn', x: 3, y: 5 },
    ],
    lines: {
      hi: [
        '啊、你好…我正在整理翠石鎮的植物圖鑑，後山的野草和蘑菇都好有意思呢。',
        '平常我很喜歡在安靜的廣場或後山看書，有時也會自己寫一點小故事喔。',
        '聽說礦場深處有珍貴的黑色草，書裡寫它能大幅消除疲勞呢！',
        '牧場的生活就像一本每天翻開都有新驚喜的書一樣，真讓人憧憬。',
      ],
      rain: '雨滴敲在窗戶上的聲音，其實很適合安靜閱讀呢…你也要小心別淋濕了喔。',
      high: [
        '這、這本小說的主角不知不覺變得越來越像你了…啊、別偷看筆記本啦♡',
        '每次你過來跟我說話，我都會忍不住把書籤夾好，專心聽你說牧場的事呢♡',
      ],
      married: '早安，親愛的♡ 昨晚我把我們在牧場的點滴寫進故事裡了，今天也要平平安安喔。',
      love: '哇…這是我一直在找的珍貴收藏！謝謝你這麼用心♡',
      like: '咦，這是給我的嗎？好開心，謝謝你♪',
      neutral: '謝謝你，我會好好收下的。',
      dislike: '對、對不起…這個我有點不太習慣呢…',
    },
  },
  luna: {
    id: 'luna', name: '露娜', role: '花藝師少女', marriageable: true,
    bday: { season: 0, day: 24 },
    palette: { hair: '#ba92e8', hairD: '#7e56b4', skin: '#ffe4cc', outfit: '#ceaaee', outfit2: '#ffa4ca', eye: '#488e66' },
    love: ['moondrop', 'pink_cat', 'honey', 'strawberry', 'strawberry_milk', 'shell_pink', 'starfish', 'pink_diamond', 'apple_pie', 'shaved_ice'],
    like: ['chocolate', 'hot_milk', 'pineapple_juice', 'shell_blue', 'wild_grape', 'turnip_salad', 'milk_m', 'egg_l'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'green_pepper'],
    schedule: [
      { until: 600,  map: 'town', x: 17, y: 14, rain: { map: 'shop_ranch', x: 3, y: 6 } },
      { until: 900,  map: 'hill', x: 8, y: 9, rain: { map: 'shop_ranch', x: 3, y: 6 } },
      { until: 1140, map: 'beach', x: 14, y: 8, rain: { map: 'shop_clinic', x: 3, y: 6 } },
      { until: 1440, map: 'shop_inn', x: 8, y: 5 },
    ],
    lines: {
      hi: [
        '早安♪ 今天的花朵都對著陽光微笑呢！你聞到花香了嗎？',
        '我最喜歡採集月淚草和粉紅貓咪草，幫鎮上的大家編織幸運花環喔！',
        '牧場裡的大樹聽說夏天會結出香甜的蜂蜜，配花茶一定超級幸福〜',
        '海邊沖上來的粉紅貝殼像海洋開出的花朵一樣美呢♪',
      ],
      rain: '花兒們今天喝飽了雨水，明天一定會開得更漂亮喔♪',
      high: [
        '我偷偷為你編了一頂小花冠，只是每次看到你就害羞得拿不出來呢♡',
        '只要你在身邊，不管什麼季節都像百花齊放的春天一樣溫暖♡',
      ],
      married: '早安，親愛的♡ 我在餐桌上插了新摘的花，今天牧場也一定會大豐收喔♪',
      love: '哇啊〜好夢幻！這正是我最最喜歡的禮物，謝謝你♡',
      like: '好漂亮的禮物！心情一下子綻放開來了♪',
      neutral: '謝謝你送我這個！',
      dislike: '嗚…這個好像不太適合拿來插花呢…',
    },
  },
  mina: {
    id: 'mina', name: '美娜', role: '鍛造學徒', marriageable: true,
    bday: { season: 2, day: 8 },
    palette: { hair: '#de404a', hairD: '#921c2a', skin: '#ffdab8', outfit: '#e8f6f6', outfit2: '#a66a3a', eye: '#a85c18' },
    love: ['mythril', 'orichalcum', 'gold_ore', 'pink_diamond', 'silver', 'copper', 'baked_yam', 'grilled_corn', 'yakisoba', 'stew', 'pirate_treasure'],
    like: ['bamboo', 'corn', 'sweet_potato', 'fried_egg', 'riceball', 'pineapple_juice', 'apple_pie', 'sea_bream'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'turnip'],
    schedule: [
      { until: 600,  map: 'hill', x: 16, y: 6, rain: { map: 'shop_smith', x: 7, y: 5 } },
      { until: 990,  map: 'shop_smith', x: 7, y: 5 },
      { until: 1170, map: 'town', x: 15, y: 8, rain: { map: 'shop_inn', x: 5, y: 7 } },
      { until: 1440, map: 'shop_inn', x: 5, y: 7 },
    ],
    lines: {
      hi: [
        '喲！我正跟著賽巴師傅學打鐵呢！你的農具磨利了沒？',
        '挖到銅、銀、金或秘銀礦石記得拿來鍛造屋，升級工具後蓄力揮起來超爽的！',
        '早晨在後山礦場入口伸展筋骨最舒服了，你也多去地下探險吧！',
        '忙完打鐵最想大口吃烤地瓜跟鐵板炒麵，超有幹勁！',
      ],
      rain: '下雨天剛好躲在鍛造屋裡顧爐火，暖烘烘的反而很舒服喔！',
      high: [
        '喂、別盯著我看啦！我臉紅才不是害羞，是剛才爐火太熱了啦…♡',
        '如果是你的工具，我一定會比平常多打磨三倍，讓它閃閃發亮♡',
      ],
      married: '早安，搭檔♡ 今天也要火力全開喔！你的工具我一早就幫你保養好啦！',
      love: '哦哦哦！！這成色太棒了吧！你真的超懂我的喜好，謝啦♡',
      like: '讚喔！正好合我胃口，謝啦♪',
      neutral: '謝囉，我收下了！',
      dislike: '呃…這玩意連當鍛造材料都不行吧…',
    },
  },
  sera: {
    id: 'sera', name: '賽拉', role: '星海占卜師', marriageable: true,
    bday: { season: 3, day: 10 },
    palette: { hair: '#dae4f6', hairD: '#92a6ca', skin: '#ffe8d4', outfit: '#3a9ed0', outfit2: '#fad45c', eye: '#246cbc' },
    love: ['starfish', 'shell_blue', 'shell_pink', 'fish_fossil', 'pirate_treasure', 'pink_diamond', 'sea_bream', 'tuna', 'pineapple_juice', 'shaved_ice', 'moondrop'],
    like: ['squid', 'fish_l', 'grape_juice', 'strawberry_milk', 'white_grass', 'blue_grass', 'chocolate', 'honey'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'onion'],
    schedule: [
      { until: 660,  map: 'beach', x: 19, y: 8, rain: { map: 'shop_beach', x: 7, y: 5 } },
      { until: 960,  map: 'town', x: 12, y: 15, rain: { map: 'shop_beach', x: 7, y: 5 } },
      { until: 1200, map: 'beach', x: 12, y: 13, rain: { map: 'shop_beach', x: 7, y: 5 } },
      { until: 1440, map: 'beach', x: 14, y: 13, rain: { map: 'shop_inn', x: 2, y: 6 } },
    ],
    lines: {
      hi: [
        '潮汐與星光都在低語呢…你好，翠石鎮的新牧場主。',
        '我喜歡在翠石海灘的木棧道上聽浪花，傍晚的星海總是特別溫柔。',
        '今天的星象顯示——你在田地與海邊都會迎來閃亮的好運喔♪',
        '沙灘上的白色海星與藍貝殼，就像是夜空掉進大海裡的碎片呢。',
      ],
      rain: '雨雲遮住了星星，但海浪依然在歌唱…待在海之家聽雨也很愜意喔。',
      high: [
        '我占卜了無數次星辰的軌跡，最後每一道星光都指向了你的方向呢…♡',
        '今晚的潮聲很溫柔，要不要陪我在碼頭一起數星星？♡',
      ],
      married: '早安，我的北極星♡ 不管白晝或黑夜，能與你共享同片天空真是太好了。',
      love: '這份光芒…簡直像把整片星空送給了我一樣，謝謝你♡',
      like: '真美的禮物，潮汐告訴我你今天也很溫柔呢♪',
      neutral: '謝謝你的心意。',
      dislike: '嗯…這股氣息和星海稍微不太合拍呢…',
    },
  },
  kai: {
    id: 'kai', name: '阿海', role: '海之家店長', marriageable: true,
    shop: 'beach',
    bday: { season: 1, day: 22 },
    palette: { hair: '#4a2e1a', hairD: '#29170b', skin: '#e6ae7a', outfit: '#ffffff', outfit2: '#9b4ce0', eye: '#3b2414' },
    love: ['pineapple', 'pineapple_juice', 'corn', 'grilled_corn', 'yakisoba', 'tuna', 'sea_bream', 'shell_blue', 'pirate_treasure', 'pink_diamond'],
    like: ['egg_s', 'egg_m', 'egg_l', 'bread', 'fish_m', 'fish_l', 'squid', 'tomato', 'onion', 'starfish', 'shaved_ice'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'turnip', 'potato'],
    schedule: [
      { until: 600,  map: 'beach', x: 14, y: 12, rain: { map: 'shop_beach', x: 5, y: 2 } },
      { until: 1080, map: 'shop_beach', x: 5, y: 2 },
      { until: 1260, map: 'beach', x: 18, y: 8, rain: { map: 'shop_inn', x: 6, y: 7 } },
      { until: 1440, map: 'shop_inn', x: 6, y: 7 },
    ],
    lines: {
      hi: [
        '喲！今天的海風超舒服的吧！歡迎隨時來我的海之家喝杯鳳梨汁！',
        '站在木棧道盡頭聽海浪聲，什麼煩惱都會被吹走喔。',
        '聽說夏 24 日的煙火大會超美，你有想約的人了嗎？',
        '如果挖到或種出鳳梨，一定要第一個讓我看看，那可是大海的味道！',
      ],
      rain: '下雨天的海邊別有一番風味，進海之家躲躲雨吃盤炒麵吧！',
      high: [
        '哈哈，看到你走上沙灘，我整天都在等這一刻呢♡',
        '以前我總想四處流浪，現在卻覺得留在翠石海灘陪你也不錯喔！',
      ],
      married: '早安，我的陽光♡ 今天也一起元氣滿滿出發吧，晚上去海邊吹風！',
      love: '哇哈哈！這正是我最想要的！你太懂我的心了吧♡',
      like: '哦，謝謝你！這很棒耶，我超開心♪',
      neutral: '謝啦，收下囉！',
      dislike: '呃…這個我有點招架不住哈哈。',
    },
  },
  thomas: {
    id: 'thomas', name: '托馬斯鎮長', role: '翠石鎮鎮長', marriageable: false,
    bday: { season: 1, day: 25 },
    palette: { hair: '#b8b8c0', hairD: '#6e6e78', skin: '#f5cfa8', outfit: '#3b4f8c', outfit2: '#e8c44a', eye: '#2b2b30' },
    love: ['grape_juice', 'matsutake', 'apple_pie', 'stew', 'bamboo'],
    like: ['turnip', 'potato', 'honey', 'egg_m', 'milk_m'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom'],
    schedule: [
      { until: 660,  map: 'town', x: 14, y: 13 },
      { until: 1020, map: 'town', x: 20, y: 11, rain: { map: 'shop_inn', x: 3, y: 7 } },
      { until: 1440, map: 'town', x: 14, y: 13, rain: { map: 'shop_inn', x: 3, y: 7 } },
    ],
    lines: {
      hi: [
        '喔呵呵！歡迎來到翠石鎮！這座牧場就託付給你囉！',
        '每個季節都有精彩祭典，記得看看你家牆上的月曆！',
        '出貨箱的東西會在每天 PM 5:00 由薩克來收走結算喔！',
      ],
      rain: '喔呵，這場及時雨對農作物來說真是太棒了！',
      love: '喔呵呵呵！真是太上道了，謝謝你啊！',
      like: '哦，好東西！謝謝你的心意。',
      neutral: '謝謝你喔，年輕人。',
      dislike: '這、這個就免了吧…',
    },
  },
  jeff: {
    id: 'jeff', name: '傑夫', role: '雜貨店老闆', marriageable: false,
    shop: 'general',
    bday: { season: 3, day: 29 },
    palette: { hair: '#5c4636', hairD: '#38281c', skin: '#f7d8ba', outfit: '#3a7d5c', outfit2: '#f2e8cf', eye: '#2e2218' },
    love: ['bodigizer', 'turbojolt', 'hot_milk', 'grape_juice', 'honey'],
    like: ['blue_grass', 'red_grass', 'turnip', 'riceball'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom'],
    schedule: [{ until: 1440, map: 'shop_general', x: 5, y: 2 }],
    lines: {
      hi: ['歡迎光臨傑夫雜貨店！隨季節更換的新鮮種子都在這裡喔。'],
      love: '哎呀！對我的胃太好了，非常感謝！',
      like: '謝謝你！以後也請多關照小店。',
      neutral: '謝謝你的禮物。',
      dislike: '嗚…我胃又有點痛了…',
    },
  },
  saiba: {
    id: 'saiba', name: '賽巴', role: '鍛造大師', marriageable: false,
    shop: 'smith',
    bday: { season: 0, day: 11 },
    palette: { hair: '#dcdce0', hairD: '#8a8a94', skin: '#e8bc92', outfit: '#6e452b', outfit2: '#c94c2e', eye: '#261a12' },
    love: ['mythril', 'orichalcum', 'bamboo', 'turnip', 'matsutake'],
    like: ['copper', 'silver', 'gold_ore', 'mushroom'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'chocolate'],
    schedule: [{ until: 1440, map: 'shop_smith', x: 5, y: 2 }],
    lines: {
      hi: ['哼！帶礦石來，老夫就把你的工具鍛造得更鋒利！升級後長按 Z 就能蓄力！'],
      love: '好貨色！你這小子頗有眼光啊！',
      like: '嗯，不錯，老夫收下了。',
      neutral: '謝了。',
      dislike: '少拿廢物來敷衍老夫！',
    },
  },
  barley: {
    id: 'barley', name: '巴爺', role: '牧場主人', marriageable: false,
    shop: 'ranch',
    bday: { season: 0, day: 17 },
    palette: { hair: '#e8e4d8', hairD: '#9c9684', skin: '#e5b88c', outfit: '#8c5a32', outfit2: '#d9b566', eye: '#2b1d12' },
    love: ['riceball', 'spa_egg', 'hot_milk', 'milk_l', 'stew'],
    like: ['milk_s', 'milk_m', 'egg_s', 'bread'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom'],
    schedule: [{ until: 1440, map: 'shop_ranch', x: 5, y: 2 }],
    lines: {
      hi: ['哈哈哈！想養雞、乳牛還是綿羊？記得每天放飼料跟陪牠們玩喔！'],
      love: '哈哈！老頭子最愛這個了，謝啦！',
      like: '喔喔，真謝謝你！',
      neutral: '謝啦，年輕人。',
      dislike: '嗯…這東西不太合老夫胃口。',
    },
  },
  leon: {
    id: 'leon', name: '里昂醫師', role: '診療所醫師', marriageable: false,
    shop: 'clinic',
    bday: { season: 2, day: 19 },
    palette: { hair: '#2e3545', hairD: '#171b24', skin: '#f7d9be', outfit: '#ffffff', outfit2: '#2d75b8', eye: '#2d5a8c' },
    love: ['milk_s', 'milk_m', 'milk_l', 'hot_milk', 'blue_grass', 'red_grass', 'black_grass', 'white_grass', 'honey'],
    like: ['bamboo', 'turnip', 'carrot', 'fish_m', 'fish_l'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom', 'chocolate'],
    schedule: [{ until: 1440, map: 'shop_clinic', x: 5, y: 2 }],
    lines: {
      hi: ['你好。健康是牧場經營的根本，需要回復藥劑隨時告訴我。'],
      love: '這對醫學研究與健康都非常有幫助，感謝你！',
      like: '很健康的選擇，謝謝。',
      neutral: '謝謝你。',
      dislike: '這個我無法推薦給病人…',
    },
  },
  dudley: {
    id: 'dudley', name: '達叔', role: '宿屋老闆', marriageable: false,
    shop: 'inn',
    bday: { season: 3, day: 11 },
    palette: { hair: '#c45b28', hairD: '#7d3310', skin: '#ecc098', outfit: '#9e382e', outfit2: '#f5e8cc', eye: '#2b1a10' },
    love: ['grape_juice', 'stew', 'matsutake', 'egg_g', 'honey'],
    like: ['egg_s', 'egg_m', 'bread', 'riceball', 'mushroom'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom'],
    schedule: [{ until: 1440, map: 'shop_inn', x: 5, y: 2 }],
    lines: {
      hi: ['歡迎！忙了一整天就來點熱呼呼的燉菜或蘋果派吧！'],
      love: '哇哈哈！太棒了，改天請你吃好料！',
      like: '謝啦，好兄弟！',
      neutral: '謝謝你喔！',
      dislike: '呃，這可不能端給客人吃啊…',
    },
  },
  goddess: {
    id: 'goddess', name: '女神大人', role: '泉之守護神', marriageable: false,
    palette: { hair: '#45d483', hairD: '#1e8c50', skin: '#fff0dc', outfit: '#e8fff4', outfit2: '#66e0c2', eye: '#1e9e75' },
    love: ['strawberry', 'pineapple', 'moondrop', 'pink_cat', 'matsutake', 'honey', 'egg_g', 'milk_l', 'pink_diamond'],
    like: ['turnip', 'potato', 'tomato', 'egg_s', 'egg_m', 'egg_l', 'milk_s', 'milk_m'],
    dislike: ['boot', 'junk_ore', 'poison_mushroom'],
    schedule: [],
    lines: { hi: ['登登登〜♪'] },
  },
};

export const TV_TIPS = [
  '【牧場小教室】\n一包種子會以你站的位置為中心播種 3×3 九宮格！\n建議種植小黃瓜、番茄、玉米等「連作棚架作物」時，先挖成「ㄇ字型（8格）」，中間留空才進得去澆水與採收喔！',
  '【牧場小教室】\n把雞蛋拿在手上，對著後山的「溫泉」按互動鍵（X），就會變成大家都愛吃的「溫泉蛋」喔！\n此外，走進溫泉裡泡澡能迅速回復體力與消除疲勞。',
  '【牧場小教室】\n在礦場裡，用「錘子」敲碎岩石可獲得銅、銀、金、秘銀等礦石；\n用「鋤頭」翻土則能找到通往下一層的樓梯、金幣與能大幅消疲勞的「黑色草」！',
  '【牧場小教室】\n收集礦石後去鍛造屋升級工具！升級後的工具只要「長按 Z（工具鍵）」就能蓄力，\n一次耕作、澆水或揮砍多格，效率大幅提升！',
  '【牧場小教室】\n每天把農作物或花朵丟進後山的「女神之泉」供奉女神大人，\n累積 5 次就能獲得提升最大體力的「力之果實」喔！',
  '【牧場小教室】\n換季的瞬間，田裡上一季的作物會全部枯萎（可用鐮刀清除）。\n記得在每季 25 日以後算好成長天數再播種喔！冬天可以專心挖礦、釣魚與戀愛。',
  '【牧場小教室】\n想和心儀的女孩結婚？每天跟她說話、送她喜歡的禮物（生日當天 3 倍好感！），\n當心心變成「橙心」或「紅心」時，就能去雜貨店買「青色羽毛」求婚！',
];

export const SHOP_HOURS = {
  general: { open: 540, close: 1080, closedDay: 2, label: 'AM 9:00〜PM 6:00（週二公休）' },
  smith:   { open: 600, close: 1020, closedDay: 4, label: 'AM 10:00〜PM 5:00（週四公休）' },
  ranch:   { open: 540, close: 1020, closedDay: 1, label: 'AM 9:00〜PM 5:00（週一公休）' },
  clinic:  { open: 540, close: 1020, closedDay: 3, label: 'AM 9:00〜PM 5:00（週三公休）' },
  inn:     { open: 600, close: 1320, closedDay: -1, label: 'AM 10:00〜PM 10:00（全年無休）' },
  beach:   { open: 540, close: 1140, closedDay: -1, label: 'AM 9:00〜PM 7:00（全年無休）' },
};

export const ANIMAL_PRICES = {
  chicken: { name: '小雞（成年母雞）', price: 800, desc: '養在雞舍，每天餵雞飼料就會下蛋！' },
  cow:     { name: '乳牛', price: 1800, desc: '養在動物小屋，搭配擠奶器每天可產牛奶！' },
  sheep:   { name: '綿羊', price: 1400, desc: '養在動物小屋，搭配剪毛器每 5 天可剪羊毛！' },
};
