// All 12 interconnected maps modeled after Harvest Moon: Friends of Mineral Town

function makeGrid(w, h, fill) {
  return Array.from({ length: h }, () => Array(w).fill(fill));
}

function fillRect(g, x, y, w, h, val) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (g[yy] && xx >= 0 && xx < g[0].length) g[yy][xx] = val;
    }
  }
}

function makeShopInterior(id, shopId, shopName) {
  const w = 11, h = 9;
  const g = makeGrid(w, h, 'wood_floor');
  fillRect(g, 0, 0, w, 1, 'wall');
  fillRect(g, 0, 0, 1, h, 'wall');
  fillRect(g, w - 1, 0, 1, h, 'wall');
  fillRect(g, 0, h - 1, w, 1, 'wall');
  fillRect(g, 3, 4, 5, 2, 'rug');
  g[h - 1][5] = 'mat';

  const solid = [];
  const props = [];
  for (let x = 2; x <= 8; x++) {
    props.push({ type: 'counter', x, y: 3 });
    solid.push({ x, y: 3, w: 1, h: 1 });
  }
  const interactables = [
    { x: 4, y: 3, w: 3, h: 1, action: 'shop', shopId, label: `向${shopName}交易` },
  ];
  const returnMap = shopId === 'beach' ? 'beach' : 'town';
  const exits = {
    general: { tx: 6, ty: 8 },
    smith: { tx: 14, ty: 8 },
    ranch: { tx: 22, ty: 8 },
    clinic: { tx: 6, ty: 17 },
    inn: { tx: 22, ty: 17 },
    beach: { tx: 21, ty: 7 },
  }[shopId];

  return {
    id, w, h, ground: g, solid, props, buildings: [], interactables,
    warps: [{ x: 5, y: h - 1, to: returnMap, tx: exits.tx, ty: exits.ty, dir: 'down' }],
    indoor: true,
  };
}

export function buildStaticMaps() {
  const maps = {};

  // ===== 1. FARM (30 x 22) =====
  {
    const w = 30, h = 22;
    const g = makeGrid(w, h, 'grass');
    // Paths connecting buildings, field, east exit (town), south exit (hill)
    fillRect(g, 5, 7, 25, 2, 'path'); // main east-west road to town!
    fillRect(g, 11, 9, 2, 13, 'path'); // road down toward hill exit
    fillRect(g, 11, 20, 4, 2, 'path');
    fillRect(g, 2, 14, 10, 2, 'path');
    // Classic spacious tillable farm dirt field (x: 13..27, y: 10..19) = 15 x 10!
    fillRect(g, 13, 10, 15, 10, 'dirt');
    // Watering Pond (x: 20..22, y: 4..5)
    fillRect(g, 20, 4, 3, 2, 'water');

    const buildings = [
      { id: 'coop',      sprite: 'coop',      x: 2, y: 3, w: 4, h: 4, door: { x: 4, y: 6 } },
      { id: 'farmhouse', sprite: 'farmhouse', x: 8, y: 2, w: 6, h: 5, door: { x: 11, y: 6 } },
      { id: 'barn',      sprite: 'barn',      x: 2, y: 9, w: 6, h: 5, door: { x: 4, y: 13 } },
    ];
    const solid = [
      { x: 2, y: 4, w: 4, h: 2 }, // coop
      { x: 8, y: 3, w: 6, h: 3 }, // house
      { x: 2, y: 10, w: 6, h: 3 }, // barn
      { x: 20, y: 4, w: 3, h: 2 }, // pond
      // Shipping bin (next to house path)
      { x: 15, y: 6, w: 2, h: 1 },
      // Mailbox & doghouse
      { x: 14, y: 6, w: 1, h: 1 },
      { x: 7, y: 6, w: 1, h: 1 },
      // Second shipping bin next to coop/barn
      { x: 8, y: 13, w: 2, h: 1 },
    ];
    const props = [
      { type: 'shipping_bin', x: 15, y: 6, ox: 0, oy: -6 },
      { type: 'shipping_bin', x: 8, y: 13, ox: 0, oy: -6 },
      { type: 'mailbox', x: 14, y: 6, ox: 0, oy: -8 },
      { type: 'doghouse', x: 6, y: 5, ox: 4, oy: 0 },
      { type: 'honey_tree', x: 24, y: 3, ox: -8, oy: -28 },
      { type: 'sign', x: 27, y: 6, ox: 0, oy: -4 },
      { type: 'sign', x: 10, y: 19, ox: 0, oy: -4 },
      { type: 'lantern', x: 17, y: 6, ox: 0, oy: -12 },
      { type: 'lantern', x: 13, y: 20, ox: 0, oy: -12 },
      { type: 'scarecrow', x: 17, y: 9, ox: 0, oy: -16 },
    ];
    // Border trees framing the cozy farm
    const treeCoords = [
      [0,1],[2,0],[5,0],[7,0],[15,1],[18,1],[21,1],[27,1],[28,3],
      [0,6],[0,9],[0,13],[0,17],[0,20],[3,19],[6,19],[8,20],
      [16,20],[19,20],[22,20],[25,20],[28,20],[28,16],[28,12],
    ];
    for (const [tx, ty] of treeCoords) {
      props.push({ type: 'tree', x: tx, y: ty, ox: -8, oy: -28 });
      solid.push({ x: tx, y: ty, w: 1, h: 1 });
    }
    solid.push({ x: 24, y: 3, w: 1, h: 1 });
    solid.push({ x: 27, y: 6, w: 1, h: 1 });
    solid.push({ x: 10, y: 19, w: 1, h: 1 });

    // Decorative fences around pasture corner
    for (let x = 2; x <= 7; x++) {
      props.push({ type: 'fence', x, y: 17 });
      solid.push({ x, y: 17, w: 1, h: 1 });
    }

    const warps = [
      { x: 11, y: 6, to: 'house', tx: 5, ty: 7, dir: 'up' },
      { x: 4, y: 6, to: 'coop', tx: 5, ty: 7, dir: 'up' },
      { x: 4, y: 13, to: 'barn', tx: 6, ty: 8, dir: 'up' },
      // East exit -> Town
      { x: 29, y: 7, to: 'town', tx: 1, ty: 11, dir: 'right' },
      { x: 29, y: 8, to: 'town', tx: 1, ty: 12, dir: 'right' },
      // South exit -> Mother's Hill
      { x: 11, y: 21, to: 'hill', tx: 12, ty: 1, dir: 'down' },
      { x: 12, y: 21, to: 'hill', tx: 13, ty: 1, dir: 'down' },
      { x: 13, y: 21, to: 'hill', tx: 13, ty: 1, dir: 'down' },
      { x: 14, y: 21, to: 'hill', tx: 14, ty: 1, dir: 'down' },
    ];

    const interactables = [
      { x: 15, y: 6, w: 2, h: 1, action: 'ship', label: '出貨箱（投入出貨）' },
      { x: 8, y: 13, w: 2, h: 1, action: 'ship', label: '出貨箱（投入出貨）' },
      { x: 14, y: 6, w: 1, h: 1, action: 'mailbox', label: '查看信箱' },
      { x: 20, y: 4, w: 3, h: 2, action: 'water', label: '水池（用灑水壺補水）' },
      { x: 24, y: 3, w: 1, h: 1, action: 'honey', label: '採收蜂蜜' },
      { x: 27, y: 6, w: 1, h: 1, action: 'sign', text: '→ 東方：翠石鎮（雜貨店、鍛造屋、牧場、診療所、宿屋）\n↓ 南方：後山・女神之泉・溫泉・礦場' },
      { x: 10, y: 19, w: 1, h: 1, action: 'sign', text: '↓ 前往後山：女神之泉、溫泉、泉之礦場與釣魚河畔。' },
      { x: 6, y: 6, w: 2, h: 1, action: 'sign', text: '小狗的小屋。記得每天摸摸或抱起牠！' },
    ];

    maps.farm = {
      id: 'farm', w, h, ground: g, buildings, solid, props, warps, interactables,
      farmBounds: { x1: 13, y1: 10, x2: 27, y2: 19 },
      indoor: false,
    };
  }

  // ===== 2. FARMHOUSE (11 x 9) =====
  {
    const w = 11, h = 9;
    const g = makeGrid(w, h, 'wood_floor');
    fillRect(g, 0, 0, w, 1, 'wall');
    fillRect(g, 0, 0, 1, h, 'wall');
    fillRect(g, w - 1, 0, 1, h, 'wall');
    fillRect(g, 0, h - 1, w, 1, 'wall');
    fillRect(g, 3, 4, 5, 2, 'rug');
    g[8][5] = 'mat';

    const props = [
      { type: 'bed', x: 8, y: 1, ox: -2, oy: 0 },
      { type: 'diary', x: 7, y: 1 },
      { type: 'tv', x: 5, y: 1, ox: -1, oy: -4 },
      { type: 'calendar', x: 4, y: 0 },
      { type: 'kitchen', x: 1, y: 1, ox: 0, oy: -4 },
    ];
    const solid = [
      { x: 8, y: 1, w: 1, h: 2 },
      { x: 7, y: 1, w: 1, h: 1 },
      { x: 5, y: 1, w: 1, h: 1 },
      { x: 1, y: 1, w: 2, h: 1 },
    ];
    const interactables = [
      { x: 8, y: 1, w: 1, h: 2, action: 'bed', label: '睡覺（結束今天並存檔）' },
      { x: 7, y: 1, w: 1, h: 1, action: 'diary', label: '寫日記（存檔／讀檔）' },
      { x: 5, y: 1, w: 1, h: 1, action: 'tv', label: '看電視（天氣／教學）' },
      { x: 4, y: 0, w: 1, h: 1, action: 'calendar', label: '查看月曆與祭典' },
      { x: 1, y: 1, w: 2, h: 1, action: 'kitchen', label: '使用廚房（製作料理）' },
    ];
    maps.house = {
      id: 'house', w, h, ground: g, buildings: [], props, solid, interactables,
      warps: [{ x: 5, y: 8, to: 'farm', tx: 11, ty: 7, dir: 'down' }],
      indoor: true,
    };
  }

  // ===== 3. CHICKEN COOP (11 x 9) =====
  {
    const w = 11, h = 9;
    const g = makeGrid(w, h, 'straw_floor');
    fillRect(g, 0, 0, w, 1, 'wall');
    fillRect(g, 0, 0, 1, h, 'wall');
    fillRect(g, w - 1, 0, 1, h, 'wall');
    fillRect(g, 0, h - 1, w, 1, 'wall');
    g[8][5] = 'mat';

    const props = [
      { type: 'dispenser', x: 1, y: 1, ox: 0, oy: -2 },
      { type: 'shipping_bin', x: 8, y: 1, ox: 0, oy: -6 },
      { type: 'incubator', x: 2, y: 6, ox: 0, oy: -2 },
    ];
    const solid = [
      { x: 1, y: 1, w: 1, h: 1 },
      { x: 8, y: 1, w: 2, h: 1 },
      { x: 2, y: 6, w: 1, h: 1 },
    ];
    const interactables = [
      { x: 1, y: 1, w: 1, h: 1, action: 'feed_bin', kind: 'chicken', label: '取出雞飼料' },
      { x: 8, y: 1, w: 2, h: 1, action: 'ship', label: '出貨箱（投入出貨）' },
      { x: 2, y: 6, w: 1, h: 1, action: 'incubator', label: '孵化箱（放入雞蛋）' },
    ];
    // 4 chicken feed troughs at (3..6, 2)
    for (let i = 0; i < 4; i++) {
      props.push({ type: 'trough', kind: 'coop', index: i, x: 3 + i, y: 1, ox: 0, oy: 2 });
      solid.push({ x: 3 + i, y: 1, w: 1, h: 1 });
      interactables.push({ x: 3 + i, y: 1, w: 1, h: 1, action: 'trough', kind: 'coop', index: i, label: '放入雞飼料' });
    }
    maps.coop = {
      id: 'coop', w, h, ground: g, buildings: [], props, solid, interactables,
      warps: [{ x: 5, y: 8, to: 'farm', tx: 4, ty: 7, dir: 'down' }],
      indoor: true,
    };
  }

  // ===== 4. ANIMAL BARN (13 x 10) =====
  {
    const w = 13, h = 10;
    const g = makeGrid(w, h, 'straw_floor');
    fillRect(g, 0, 0, w, 1, 'wall');
    fillRect(g, 0, 0, 1, h, 'wall');
    fillRect(g, w - 1, 0, 1, h, 'wall');
    fillRect(g, 0, h - 1, w, 1, 'wall');
    g[9][6] = 'mat';

    const props = [
      { type: 'dispenser', x: 1, y: 1, ox: 0, oy: -2 },
      { type: 'shipping_bin', x: 10, y: 1, ox: 0, oy: -6 },
    ];
    const solid = [
      { x: 1, y: 1, w: 1, h: 1 },
      { x: 10, y: 1, w: 2, h: 1 },
    ];
    const interactables = [
      { x: 1, y: 1, w: 1, h: 1, action: 'feed_bin', kind: 'barn', label: '取出牧草飼料' },
      { x: 10, y: 1, w: 2, h: 1, action: 'ship', label: '出貨箱（投入出貨）' },
    ];
    for (let i = 0; i < 4; i++) {
      props.push({ type: 'trough', kind: 'barn', index: i, x: 4 + i, y: 1, ox: 0, oy: 2 });
      solid.push({ x: 4 + i, y: 1, w: 1, h: 1 });
      interactables.push({ x: 4 + i, y: 1, w: 1, h: 1, action: 'trough', kind: 'barn', index: i, label: '放入牧草飼料' });
    }
    maps.barn = {
      id: 'barn', w, h, ground: g, buildings: [], props, solid, interactables,
      warps: [{ x: 6, y: 9, to: 'farm', tx: 4, ty: 14, dir: 'down' }],
      indoor: true,
    };
  }

  // ===== 5. MINERAL-STYLE TOWN (30 x 21) =====
  {
    const w = 30, h = 21;
    const g = makeGrid(w, h, 'grass');
    // Main cobblestone roads
    fillRect(g, 0, 11, 29, 2, 'cobble');
    fillRect(g, 5, 7, 19, 2, 'cobble');
    fillRect(g, 5, 7, 2, 11, 'cobble');
    fillRect(g, 21, 7, 2, 11, 'cobble');
    fillRect(g, 13, 7, 2, 14, 'cobble'); // extends south to Emerald Beach!
    // Central Rose Plaza!
    fillRect(g, 10, 9, 9, 7, 'plaza');

    const buildings = [
      { id: 'shop_general', sprite: 'shop_general', x: 4,  y: 3,  w: 5, h: 4, door: { x: 6, y: 6 } },
      { id: 'shop_smith',   sprite: 'shop_smith',   x: 12, y: 3,  w: 5, h: 4, door: { x: 14, y: 6 } },
      { id: 'shop_ranch',   sprite: 'shop_ranch',   x: 20, y: 3,  w: 5, h: 4, door: { x: 22, y: 6 } },
      { id: 'shop_clinic',  sprite: 'shop_clinic',  x: 4,  y: 13, w: 5, h: 4, door: { x: 6, y: 16 } },
      { id: 'shop_inn',     sprite: 'shop_inn',     x: 20, y: 13, w: 5, h: 4, door: { x: 22, y: 16 } },
    ];
    const solid = [
      { x: 4, y: 4, w: 5, h: 2 },
      { x: 12, y: 4, w: 5, h: 2 },
      { x: 20, y: 4, w: 5, h: 2 },
      { x: 4, y: 14, w: 5, h: 2 },
      { x: 20, y: 14, w: 5, h: 2 },
      { x: 14, y: 11, w: 1, h: 1 }, // fountain center
      { x: 9, y: 6, w: 1, h: 1 }, { x: 17, y: 6, w: 1, h: 1 }, { x: 25, y: 6, w: 1, h: 1 },
      { x: 9, y: 16, w: 1, h: 1 }, { x: 19, y: 16, w: 1, h: 1 }, { x: 2, y: 10, w: 1, h: 1 },
    ];
    const props = [
      { type: 'fountain', x: 14, y: 11, ox: -8, oy: -12 },
      { type: 'sign', x: 9, y: 6, ox: 0, oy: -4 },
      { type: 'sign', x: 17, y: 6, ox: 0, oy: -4 },
      { type: 'sign', x: 25, y: 6, ox: 0, oy: -4 },
      { type: 'sign', x: 9, y: 16, ox: 0, oy: -4 },
      { type: 'sign', x: 19, y: 16, ox: 0, oy: -4 },
      { type: 'sign', x: 2, y: 10, ox: 0, oy: -4 },
      { type: 'lantern', x: 10, y: 9, ox: 0, oy: -12 },
      { type: 'lantern', x: 18, y: 9, ox: 0, oy: -12 },
      { type: 'lantern', x: 10, y: 15, ox: 0, oy: -12 },
      { type: 'lantern', x: 18, y: 15, ox: 0, oy: -12 },
    ];
    // Trees framing town
    const trees = [
      [1,2],[1,5],[10,2],[18,2],[27,2],[27,6],[27,10],[27,14],[27,18],
      [1,15],[1,18],[4,19],[10,19],[18,19],[23,19],
    ];
    for (const [tx, ty] of trees) {
      props.push({ type: 'tree', x: tx, y: ty, ox: -8, oy: -28 });
      solid.push({ x: tx, y: ty, w: 1, h: 1 });
    }
    // Ranch pasture fence right side with cute grazing showcase cow!
    for (let y = 7; y <= 10; y++) {
      props.push({ type: 'fence', x: 26, y });
      solid.push({ x: 26, y, w: 1, h: 1 });
    }

    const warps = [
      { x: 0, y: 11, to: 'farm', tx: 28, ty: 7, dir: 'left' },
      { x: 0, y: 12, to: 'farm', tx: 28, ty: 8, dir: 'left' },
      { x: 6, y: 6, to: 'shop_general', tx: 5, ty: 7, dir: 'up', shopGate: 'general' },
      { x: 14, y: 6, to: 'shop_smith', tx: 5, ty: 7, dir: 'up', shopGate: 'smith' },
      { x: 22, y: 6, to: 'shop_ranch', tx: 5, ty: 7, dir: 'up', shopGate: 'ranch' },
      { x: 6, y: 16, to: 'shop_clinic', tx: 5, ty: 7, dir: 'up', shopGate: 'clinic' },
      { x: 22, y: 16, to: 'shop_inn', tx: 5, ty: 7, dir: 'up', shopGate: 'inn' },
      // South exit -> Emerald Beach
      { x: 13, y: 20, to: 'beach', tx: 13, ty: 1, dir: 'down' },
      { x: 14, y: 20, to: 'beach', tx: 14, ty: 1, dir: 'down' },
    ];
    const interactables = [
      { x: 2, y: 10, w: 1, h: 1, action: 'sign', text: '← 返回牧場 ｜ ↓ 南方：翠石海灘（海之家／碼頭釣魚／約會勝地）\n中央為玫瑰廣場，各季節祭典皆在此舉行。' },
      { x: 9, y: 6, w: 1, h: 1, action: 'sign', text: '【傑夫雜貨店】販售當季種子、食材、大背包與青色羽毛。\n營業：AM 9:00〜PM 6:00（週日公休）' },
      { x: 17, y: 6, w: 1, h: 1, action: 'sign', text: '【賽巴鍛造屋】工具升級（銅/銀/金/秘銀）、刷子、擠奶器、剪毛器。\n營業：AM 10:00〜PM 5:00（週四公休）' },
      { x: 25, y: 6, w: 1, h: 1, action: 'sign', text: '【巴爺動物牧場】購買雞、乳牛、綿羊、飼料與動物藥。\n營業：AM 9:00〜PM 5:00（週一公休）' },
      { x: 9, y: 16, w: 1, h: 1, action: 'sign', text: '【翠石診療所】販售醒神體力劑與消除疲勞劑。\n營業：AM 9:00〜PM 5:00（週三公休）' },
      { x: 19, y: 16, w: 1, h: 1, action: 'sign', text: '【達叔宿屋酒館】販售燉菜、蘋果派、葡萄汁，夜晚住民常在此聚會！\n營業：AM 10:00〜PM 10:00（全年無休）' },
    ];
    maps.town = {
      id: 'town', w, h, ground: g, buildings, props, solid, warps, interactables,
      decorAnimals: [{ type: 'cow', x: 24, y: 9 }, { type: 'sheep', x: 25, y: 10 }],
      indoor: false,
    };
  }

  // ===== 6. MOTHER'S HILL, GODDESS SPRING, HOT SPRING & MINE (26 x 20) =====
  {
    const w = 26, h = 20;
    const g = makeGrid(w, h, 'grass');
    // Northern cliff wall behind waterfall & mine
    fillRect(g, 0, 0, 11, 4, 'cliff');
    fillRect(g, 16, 0, 10, 4, 'cliff');
    // Paths
    fillRect(g, 12, 0, 3, 12, 'path');
    fillRect(g, 5, 10, 16, 2, 'path');
    // Goddess Pond (left)
    fillRect(g, 4, 4, 5, 4, 'goddess_water');
    // Hot Spring (right, walkable to soak!)
    fillRect(g, 18, 12, 4, 3, 'hotspring');
    // Fishing river along south
    fillRect(g, 0, 15, 26, 4, 'water');
    fillRect(g, 12, 15, 2, 4, 'bridge');

    const solid = [
      { x: 0, y: 0, w: 11, h: 4 },
      { x: 16, y: 0, w: 10, h: 4 },
      { x: 4, y: 4, w: 5, h: 4 }, // goddess pond
      { x: 0, y: 15, w: 12, h: 4 }, // river left
      { x: 14, y: 15, w: 12, h: 4 }, // river right
    ];
    const props = [
      { type: 'waterfall', x: 5, y: 2, ox: 8, oy: -20 },
      { type: 'mine_entrance', x: 19, y: 3, ox: -8, oy: -24 },
      { type: 'sign', x: 9, y: 7, ox: 0, oy: -4 },
      { type: 'sign', x: 17, y: 12, ox: 0, oy: -4 },
      { type: 'sign', x: 10, y: 14, ox: 0, oy: -4 },
      { type: 'lantern', x: 11, y: 2, ox: 0, oy: -12 },
      { type: 'lantern', x: 17, y: 5, ox: 0, oy: -12 },
    ];
    // Rim rocks around hot spring (top & sides)
    for (let x = 18; x <= 21; x++) {
      props.push({ type: 'rock_rim', x, y: 11 });
      solid.push({ x, y: 11, w: 1, h: 1 });
    }
    const trees = [
      [1,5],[1,9],[1,13],[3,13],[7,13],[16,8],[23,6],[24,9],[24,13],[22,5],
    ];
    for (const [tx, ty] of trees) {
      props.push({ type: 'tree', x: tx, y: ty, ox: -8, oy: -28 });
      solid.push({ x: tx, y: ty, w: 1, h: 1 });
    }

    const warps = [
      { x: 12, y: 0, to: 'farm', tx: 12, ty: 20, dir: 'up' },
      { x: 13, y: 0, to: 'farm', tx: 12, ty: 20, dir: 'up' },
      { x: 14, y: 0, to: 'farm', tx: 13, ty: 20, dir: 'up' },
      { x: 19, y: 4, to: 'mine', tx: 5, ty: 2, dir: 'down', enterMine: true },
      { x: 20, y: 4, to: 'mine', tx: 5, ty: 2, dir: 'down', enterMine: true },
    ];
    const interactables = [
      { x: 4, y: 4, w: 5, h: 4, action: 'goddess', label: '女神之泉（手持物品按 X 供奉）' },
      { x: 18, y: 12, w: 4, h: 3, action: 'hotspring', label: '溫泉（走進去泡澡／拿蛋按 X 煮溫泉蛋）' },
      { x: 9, y: 7, w: 1, h: 1, action: 'sign', text: '【女神之泉】手持農作物或花朵對著泉水按 X 投入，女神大人就會現身！\n累積供奉 5 次可獲得「力之果實」！' },
      { x: 17, y: 12, w: 1, h: 1, action: 'sign', text: '【翠石溫泉】直接走進溫泉池可回復體力與消除疲勞！\n手持雞蛋按 X 還能做成「溫泉蛋」！' },
      { x: 10, y: 14, w: 1, h: 1, action: 'sign', text: '【釣魚河畔】裝備釣竿面對水面按 Z 即可拋竿釣魚！' },
    ];
    maps.hill = {
      id: 'hill', w, h, ground: g, buildings: [], props, solid, warps, interactables,
      hotSpringRect: { x1: 18, y1: 12, x2: 21, y2: 14 },
      forageSpots: [
        [2,11],[4,11],[6,13],[9,12],[15,7],[16,13],[22,8],[22,10],[10,9],[3,8],
      ],
      indoor: false,
    };
  }

  // ===== 7. MINE FLOOR (12 x 12 template, dynamic rocks/stairs in game state) =====
  {
    const w = 12, h = 12;
    const g = makeGrid(w, h, 'mine_floor');
    fillRect(g, 0, 0, w, 1, 'mine_wall');
    fillRect(g, 0, h - 1, w, 1, 'mine_wall');
    fillRect(g, 0, 0, 1, h, 'mine_wall');
    fillRect(g, w - 1, 0, 1, h, 'mine_wall');
    g[1][5] = 'stairs_up';
    maps.mine = {
      id: 'mine', w, h, ground: g, buildings: [], props: [], solid: [], interactables: [],
      warps: [{ x: 5, y: 1, to: 'hill', tx: 19, ty: 5, dir: 'down' }],
      indoor: true,
    };
  }

  // ===== 6B. EMERALD BEACH (28 x 20) =====
  {
    const w = 28, h = 20;
    const g = makeGrid(w, h, 'grass');
    // Entry sandy road from town (north)
    fillRect(g, 12, 0, 4, 4, 'path');
    // Golden coastal beach sand
    fillRect(g, 0, 4, w, 7, 'beach_sand');
    // Sparkling ocean
    fillRect(g, 0, 11, w, 9, 'ocean');
    // Long wooden pier stretching into the ocean!
    fillRect(g, 12, 11, 3, 5, 'pier');

    const buildings = [
      { id: 'beach_shack', sprite: 'beach_shack', x: 19, y: 2, w: 5, h: 4, door: { x: 21, y: 5 } },
    ];
    const solid = [
      { x: 19, y: 3, w: 5, h: 2 }, // beach shack
      { x: 17, y: 5, w: 2, h: 1 }, // shipping bin
      { x: 4, y: 9, w: 2, h: 1 },  // west bench
      { x: 16, y: 9, w: 2, h: 1 }, // east bench
      { x: 6, y: 7, w: 1, h: 1 },  // red umbrella pole
      { x: 22, y: 8, w: 1, h: 1 }, // blue umbrella pole
      { x: 11, y: 3, w: 1, h: 1 }, // welcome sign
      { x: 15, y: 10, w: 1, h: 1 }, // pier lantern/sign
    ];
    const props = [
      { type: 'shipping_bin', x: 17, y: 5, ox: 0, oy: -6 },
      { type: 'umbrella_red', x: 6, y: 7, ox: -8, oy: -18 },
      { type: 'umbrella_blue', x: 22, y: 8, ox: -8, oy: -18 },
      { type: 'beach_blanket', x: 8, y: 8, ox: 0, oy: 0 },
      { type: 'bench', x: 4, y: 9, ox: 0, oy: -4 },
      { type: 'bench', x: 16, y: 9, ox: 0, oy: -4 },
      { type: 'boat', x: 4, y: 13, ox: 0, oy: -4 },
      { type: 'boat', x: 20, y: 14, ox: 0, oy: -4 },
      { type: 'lantern', x: 11, y: 10, ox: 0, oy: -12 },
      { type: 'lantern', x: 15, y: 10, ox: 0, oy: -12 },
      { type: 'sign', x: 11, y: 3, ox: 0, oy: -4 },
    ];
    // Tropical palm trees along the sunny coast
    const palms = [[2, 3], [6, 3], [9, 2], [17, 2], [25, 4], [26, 8], [1, 7], [2, 10]];
    for (const [tx, ty] of palms) {
      props.push({ type: 'palm_tree', x: tx, y: ty, ox: -16, oy: -48 });
      solid.push({ x: tx, y: ty, w: 1, h: 1 });
    }
    const warps = [
      { x: 12, y: 0, to: 'town', tx: 13, ty: 19, dir: 'up' },
      { x: 13, y: 0, to: 'town', tx: 13, ty: 19, dir: 'up' },
      { x: 14, y: 0, to: 'town', tx: 14, ty: 19, dir: 'up' },
      { x: 15, y: 0, to: 'town', tx: 14, ty: 19, dir: 'up' },
      { x: 21, y: 5, to: 'shop_beach', tx: 5, ty: 7, dir: 'up', shopGate: 'beach' },
    ];
    const interactables = [
      { x: 17, y: 5, w: 2, h: 1, action: 'ship', label: '出貨箱（投入出貨）' },
      { x: 11, y: 3, w: 1, h: 1, action: 'sign', text: '↑ 返回翠石鎮 ｜ 歡迎來到「翠石海灘」！\n沙灘上每天會沖上貝殼與海星；走上南邊木棧道碼頭可釣海魚、看夕陽，也是夏 24 日「煙火大會」的會場！' },
      { x: 4, y: 9, w: 2, h: 1, action: 'beach_view', label: '坐在長椅上看海' },
      { x: 16, y: 9, w: 2, h: 1, action: 'beach_view', label: '坐在長椅上看海' },
      { x: 8, y: 8, w: 2, h: 1, action: 'beach_view', label: '在野餐墊上吹海風' },
    ];
    maps.beach = {
      id: 'beach', w, h, ground: g, buildings, props, solid, warps, interactables,
      forageSpots: [
        [3, 6], [5, 6], [10, 6], [11, 8], [16, 7], [18, 9], [20, 7], [24, 7], [23, 10], [7, 10],
      ],
      indoor: false,
    };
  }

  // ===== 8–13. SHOP INTERIORS =====
  maps.shop_general = makeShopInterior('shop_general', 'general', '傑夫雜貨店');
  maps.shop_smith   = makeShopInterior('shop_smith', 'smith', '賽巴鍛造屋');
  maps.shop_ranch   = makeShopInterior('shop_ranch', 'ranch', '巴爺動物牧場');
  maps.shop_clinic  = makeShopInterior('shop_clinic', 'clinic', '翠石診療所');
  maps.shop_inn     = makeShopInterior('shop_inn', 'inn', '達叔宿屋酒館');
  maps.shop_beach   = makeShopInterior('shop_beach', 'beach', '阿海的海之家');

  return maps;
}

export function isWaterTile(tile) {
  return tile === 'water' || tile === 'goddess_water' || tile === 'ocean';
}
