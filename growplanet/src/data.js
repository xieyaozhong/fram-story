// GROW PLANET (成長星球 · Ver.3 DX) — 12-Panel Chain-Reaction Evolution Engine & 5 Official/Secret Endings!
// Endings:
//  1. 🌟 normal_max     (20,000 pts): ladder -> cube -> ball -> hill -> egg -> pipe -> propeller -> tornado -> gear -> plate -> screw -> screen
//  2. 🌋 volcano_secret (30,000 pts): propeller -> hill -> pipe -> tornado -> gear -> screw -> cube -> screen -> egg -> plate -> ball -> ladder
//  3. 🌊 ocean_secret   (25,000 pts): pipe -> tornado -> hill -> egg -> ball -> cube -> plate -> screw -> gear -> propeller -> ladder -> screen
//  4. ❄️ ice_secret     (25,000 pts): egg -> tornado -> propeller -> hill -> pipe -> plate -> screen -> gear -> screw -> ladder -> cube -> ball
//  5. 🤖 cyber_secret   (28,000 pts): gear -> screw -> screen -> plate -> cube -> ladder -> propeller -> tornado -> pipe -> hill -> ball -> egg

export const PANELS = [
  { id: 'ladder',    zh: '梯子',   en: 'Ladder',    maxLv: 6, side: 'left',  icon: './assets/icons/icon_ladder.png',    desc: '通往宇宙的天梯（也能鋪設環球鐵道與冰光軌道）' },
  { id: 'cube',      zh: '方塊',   en: 'Cube',      maxLv: 6, side: 'left',  icon: './assets/icons/icon_cube.png',      desc: '可進化為黃金機甲、蒸汽火車、黃銅潛艇、雪橇或星艦！' },
  { id: 'ball',      zh: '橘球',   en: 'Ball',      maxLv: 5, side: 'left',  icon: './assets/icons/icon_ball.png',      desc: '溫暖萬物的太陽、火山彗星或極光滿月' },
  { id: 'hill',      zh: '山丘',   en: 'Hill',      maxLv: 5, side: 'left',  icon: './assets/icons/icon_hill.png',      desc: '可化作雪山瀑布、噴發火山、水晶海宮或冰雪城堡' },
  { id: 'egg',       zh: '蛋',     en: 'Egg',       maxLv: 5, side: 'left',  icon: './assets/icons/icon_egg.png',       desc: '孕育白小人村莊、火鳳凰、碧海巨鯨或生態生命樹！' },
  { id: 'pipe',      zh: '水管',   en: 'Pipe',      maxLv: 4, side: 'left',  icon: './assets/icons/icon_pipe.png',      desc: '引導山泉飛瀑、喚醒岩漿，或與龍捲風引爆水晶大洪水' },
  { id: 'propeller', zh: '風車',   en: 'Propeller', maxLv: 5, side: 'right', icon: './assets/icons/icon_propeller.png', desc: '風力發電與渦輪動力核心' },
  { id: 'tornado',   zh: '龍捲風', en: 'Tornado',   maxLv: 4, side: 'right', icon: './assets/icons/icon_tornado.png',   desc: '與風車、水管或寒氣共振引發驚天劇變' },
  { id: 'gear',      zh: '齒輪',   en: 'Gear',      maxLv: 4, side: 'right', icon: './assets/icons/icon_gear.png',      desc: '精密機械傳動，開局啟動可打造賽博機械星城' },
  { id: 'plate',     zh: '圓盤',   en: 'Plate',     maxLv: 3, side: 'right', icon: './assets/icons/icon_plate.png',     desc: '星際雷達與能量訊號接收器' },
  { id: 'screw',     zh: '螺絲',   en: 'Screw',     maxLv: 3, side: 'right', icon: './assets/icons/icon_screw.png',     desc: '貫穿地心的引擎與推進核心' },
  { id: 'screen',    zh: '螢幕',   en: 'Screen',    maxLv: 4, side: 'right', icon: './assets/icons/icon_screen.png',    desc: '全息劇場與主控終端，串聯全星球的最終演出！' },
];

export const PANEL_MAP = Object.fromEntries(PANELS.map((p) => [p.id, p]));
export const TOTAL_MAX_LV = PANELS.reduce((s, p) => s + p.maxLv, 0); // 54

export const RECIPES = {
  normal_max:     ['ladder', 'cube', 'ball', 'hill', 'egg', 'pipe', 'propeller', 'tornado', 'gear', 'plate', 'screw', 'screen'],
  volcano_secret: ['propeller', 'hill', 'pipe', 'tornado', 'gear', 'screw', 'cube', 'screen', 'egg', 'plate', 'ball', 'ladder'],
  ocean_secret:   ['pipe', 'tornado', 'hill', 'egg', 'ball', 'cube', 'plate', 'screw', 'gear', 'propeller', 'ladder', 'screen'],
  ice_secret:     ['egg', 'tornado', 'propeller', 'hill', 'pipe', 'plate', 'screen', 'gear', 'screw', 'ladder', 'cube', 'ball'],
  cyber_secret:   ['gear', 'screw', 'screen', 'plate', 'cube', 'ladder', 'propeller', 'tornado', 'pipe', 'hill', 'ball', 'egg'],
};

// Backwards-compatible aliases
export const NORMAL_RECIPE = RECIPES.normal_max;
export const VOLCANO_RECIPE = RECIPES.volcano_secret;

export const ENDING_CATALOG = [
  { id: 'normal_max',     icon: '🌟', name: '完美星際奇蹟結局', pts: '20,000 pts', recipe: RECIPES.normal_max },
  { id: 'volcano_secret', icon: '🌋', name: '地心火山鐵道結局', pts: '30,000 pts', recipe: RECIPES.volcano_secret },
  { id: 'ocean_secret',   icon: '🌊', name: '亞特蘭提斯深海結局', pts: '25,000 pts', recipe: RECIPES.ocean_secret },
  { id: 'ice_secret',     icon: '❄️', name: '極光冰雪國度結局', pts: '25,000 pts', recipe: RECIPES.ice_secret },
  { id: 'cyber_secret',   icon: '🤖', name: '賽博機械星城結局', pts: '28,000 pts', recipe: RECIPES.cyber_secret },
];

export function createInitialState() {
  const levels = {};
  const placedAt = {};
  const status = {};
  for (const p of PANELS) {
    levels[p.id] = 0;
    placedAt[p.id] = 0;
    status[p.id] = 'idle';
  }
  return {
    turn: 0,
    order: [],
    levels,
    placedAt,
    status,
    flags: {
      theme: 'green', // 'green' | 'volcano' | 'ocean' | 'ice' | 'cyber'
      // Route 1 (Normal)
      waterFlowing: false,
      powerLinked: false,
      villageBloomed: false,
      ufoDocked: false,
      mechaCombined: false,
      // Route 2 (Volcano)
      volcanoMode: false,
      fireTornado: false,
      planetSliced: false,
      trainMode: false,
      railroadMode: false,
      phoenixMode: false,
      cometLaunched: false,
      // Route 3 (Ocean Atlantis)
      oceanMode: false,
      atlantisMode: false,
      whaleMode: false,
      subMode: false,
      // Route 4 (Aurora Ice)
      iceMode: false,
      iceCastleMode: false,
      sleighMode: false,
      // Route 5 (Cyber Mech)
      cyberMode: false,
      starshipMode: false,
      biodomeMode: false,
      // Outcome
      ending: null,
    },
    events: [],
    history: [],
  };
}

function isPrefixOf(order, target, minMatch = 1) {
  if (order.length < minMatch) return false;
  for (let i = 0; i < order.length; i++) {
    if (order[i] !== target[i]) return false;
  }
  return true;
}

export function applyPanelTurn(prev, panelId) {
  if (!PANEL_MAP[panelId] || prev.levels[panelId] > 0 || prev.turn >= PANELS.length) {
    return { state: prev, turnEvents: [] };
  }

  const s = {
    turn: prev.turn + 1,
    order: [...prev.order, panelId],
    levels: { ...prev.levels },
    placedAt: { ...prev.placedAt },
    status: { ...prev.status },
    flags: { ...prev.flags },
    events: [],
    history: [...prev.history],
  };

  const events = [];
  const pushEvt = (type, target, text, from = null, extra = null) => {
    events.push({ type, target, from, text, ...(extra || {}) });
  };
  const setLv = (id, nextLv, msg = null) => {
    const cap = PANEL_MAP[id].maxLv;
    const clamped = Math.max(s.levels[id], Math.min(cap, nextLv));
    if (clamped > s.levels[id]) {
      const wasMax = s.levels[id] >= cap;
      s.levels[id] = clamped;
      if (!wasMax && clamped >= cap) {
        s.status[id] = 'max';
        pushEvt('max', id, msg || `★ ${PANEL_MAP[id].zh} 進化至 Lv.MAX！`);
      } else if (msg) {
        pushEvt('levelup', id, msg);
      } else {
        pushEvt('levelup', id, `${PANEL_MAP[id].zh} 成長至 Lv.${clamped}`);
      }
      return true;
    }
    return false;
  };
  const has = (id) => s.levels[id] > 0;
  const lv = (id) => s.levels[id] || 0;

  // 1. Place the newly chosen panel at Lv.1
  s.levels[panelId] = 1;
  s.placedAt[panelId] = s.turn;
  s.status[panelId] = 'ok';
  pushEvt('place', panelId, `放置了【${PANEL_MAP[panelId].zh}】！`);

  const onVolcano = isPrefixOf(s.order, RECIPES.volcano_secret, 1);
  const onOcean   = isPrefixOf(s.order, RECIPES.ocean_secret, 1);
  const onIce     = isPrefixOf(s.order, RECIPES.ice_secret, 1);
  const onCyber   = isPrefixOf(s.order, RECIPES.cyber_secret, 1);

  // 2. Natural Turn-by-Turn Evolution of Previously Placed Panels!
  for (const id of prev.order) {
    if (s.status[id] === 'damaged') continue;

    if (id === 'ladder') {
      if (lv('ladder') < 5) setLv('ladder', lv('ladder') + 1);
    } else if (id === 'cube') {
      if (lv('cube') < 5) setLv('cube', lv('cube') + 1);
    } else if (id === 'ball') {
      if (s.flags.volcanoMode && !s.flags.cometLaunched) {
        if (lv('ball') < 3) setLv('ball', lv('ball') + 1);
      } else {
        setLv('ball', lv('ball') + 1);
      }
    } else if (id === 'hill') {
      if (s.flags.volcanoMode || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode) {
        if (lv('hill') < 4) setLv('hill', lv('hill') + 1);
      } else {
        const hillSoftCap = has('pipe') ? (has('ball') ? 5 : 4) : 3;
        if (lv('hill') < hillSoftCap) setLv('hill', lv('hill') + 1);
      }
    } else if (id === 'egg') {
      if (s.flags.phoenixMode || s.flags.whaleMode || s.flags.iceMode || s.flags.biodomeMode || onIce) {
        if (lv('egg') < 4) setLv('egg', lv('egg') + 1);
      } else if (lv('ball') >= 2 && has('hill')) {
        if (s.status.egg === 'chilly') s.status.egg = 'ok';
        const eggCap = has('pipe') ? 5 : 3;
        if (lv('egg') < eggCap) {
          setLv('egg', lv('egg') + 1, lv('egg') === 1 ? '🐣 陽光溫暖了蛋，可愛的白小人破殼而出！' : null);
        }
        if (lv('egg') >= 4) s.flags.villageBloomed = true;
      } else {
        s.status.egg = 'chilly';
        if (s.turn === s.placedAt.egg + 1) {
          pushEvt('mishap', 'egg', '🥶 缺少太陽保暖，蛋在寒風中縮著發抖！（提示：或許暴風雪能喚醒冰晶魔力？）');
        }
      }
    } else if (id === 'pipe') {
      if (s.flags.volcanoMode || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode || onOcean) {
        if (lv('pipe') < 3) setLv('pipe', lv('pipe') + 1);
      } else if (has('hill')) {
        if (s.status.pipe === 'dry') s.status.pipe = 'ok';
        s.flags.waterFlowing = true;
        if (lv('pipe') < 4) setLv('pipe', lv('pipe') + 1);
      } else {
        s.status.pipe = 'dry';
      }
    } else if (id === 'propeller') {
      if (onVolcano || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode) {
        if (lv('propeller') < 4) setLv('propeller', lv('propeller') + 1);
      } else {
        const pCap = s.flags.powerLinked ? 5 : 3;
        if (lv('propeller') < pCap) setLv('propeller', lv('propeller') + 1);
      }
    } else if (id === 'tornado') {
      if (s.flags.fireTornado || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode) {
        if (lv('tornado') < 3) setLv('tornado', lv('tornado') + 1);
      } else {
        const tCap = s.flags.powerLinked ? 4 : 3;
        if (lv('tornado') < tCap) setLv('tornado', lv('tornado') + 1);
      }
    } else if (id === 'gear') {
      const gCap = (has('screw') || onCyber) ? 4 : 2;
      if (lv('gear') < gCap) setLv('gear', lv('gear') + 1);
    } else if (id === 'plate') {
      const plCap = (has('ladder') && lv('ladder') >= 4) || s.flags.planetSliced || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode ? 3 : 2;
      if (lv('plate') < plCap) setLv('plate', lv('plate') + 1);
    } else if (id === 'screw') {
      const scCap = has('gear') ? 3 : 2;
      if (lv('screw') < scCap) setLv('screw', lv('screw') + 1);
    } else if (id === 'screen') {
      if (s.flags.powerLinked || s.flags.planetSliced || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode || onCyber) {
        if (s.status.screen === 'nopower') s.status.screen = 'ok';
        if (lv('screen') < 4) setLv('screen', lv('screen') + 1);
      } else {
        s.status.screen = 'nopower';
      }
    }
  }

  // ==================== 3. DRAMATIC ROUTE CHAIN REACTIONS & CINEMATIC EVENTS! ====================

  // 3A. 🌋 VOLCANO SECRET ROUTE (30,000 pts)
  if (panelId === 'pipe' && onVolcano) {
    s.flags.volcanoMode = true;
    s.status.hill = 'volcano';
    s.status.pipe = 'volcano';
    setLv('hill', Math.max(lv('hill'), 2), '🌋 水管鑽進山丘深處，喚醒地底炙熱岩漿！');
    pushEvt('combo', 'hill', '🌋 地熱覺醒！山丘開始冒出赤紅火山煙！', 'pipe');
  }
  if (panelId === 'tornado' && s.flags.volcanoMode && lv('propeller') >= 3) {
    s.flags.fireTornado = true;
    setLv('propeller', 4, '🌀 火焰龍捲風與巨型螺旋槳共振加速！');
    setLv('tornado', 2, '🔥 龍捲風捲起岩漿，化為烈焰龍捲！');
    pushEvt('combo', 'tornado', '🔥 烈焰龍捲誕生！與巨型風車高速旋轉！', 'propeller');
  }
  if (panelId === 'screw' && s.flags.fireTornado && has('gear')) {
    s.flags.planetSliced = true;
    s.flags.theme = 'volcano';
    setLv('propeller', 5); setLv('hill', 5); setLv('pipe', 4);
    setLv('tornado', 4); setLv('gear', 4); setLv('screw', 3);
    pushEvt('slice', 'screw', '💥 轟隆！！四分之一星球被切開，露出滾燙發光的地心岩漿！', 'gear', { theme: 'volcano' });
  }
  if (panelId === 'cube' && s.flags.planetSliced) {
    s.flags.trainMode = true;
    setLv('cube', 3, '🚂 地心蒸汽驅動方塊，變身成復古紅金蒸汽火車頭！');
    pushEvt('combo', 'cube', '🚂 蒸汽火車誕生！正期待環球鐵軌鋪設完成！', 'screw');
  }
  if (panelId === 'screen' && s.flags.planetSliced) {
    setLv('screen', 4, '📺 熔岩地熱為螢幕注入滿載能量 Lv.MAX！');
    setLv('cube', Math.max(lv('cube'), 4));
    pushEvt('combo', 'screen', '⚡ 地心能源滿格！全息火山監控終端上線！', 'screw');
  }
  if (panelId === 'egg' && s.flags.planetSliced) {
    s.flags.phoenixMode = true;
    setLv('egg', 4, '🔥 蛋浴火重生，化為翱翔天際的【烈焰火鳳凰】！');
    pushEvt('combo', 'egg', '🦅 傳說火鳳凰展翼高飛，守護地心聖火！', 'hill');
  }
  if (panelId === 'plate' && s.flags.planetSliced) {
    setLv('plate', 3, '📡 雷達圓盤鎖定彗星軌道 Lv.MAX！');
    setLv('egg', 5, '🦅 火鳳凰羽翼閃耀 Lv.MAX！');
    pushEvt('combo', 'plate', '✨ 雷達共振！地心能量瞄準天際！', 'screen');
  }
  if (panelId === 'ball' && s.flags.planetSliced && s.flags.phoenixMode) {
    s.flags.cometLaunched = true;
    setLv('ball', 5, '☄️ 熔岩水管將橘球砲射升空！化作【火山彗星太陽】Lv.MAX！');
    setLv('cube', 5);
    pushEvt('launch', 'ball', '☄️ 轟！！岩漿加農砲將橘球射向深空，點燃火山彗星太陽！', 'pipe');
  }
  if (panelId === 'ladder' && s.flags.planetSliced && s.flags.trainMode && s.flags.cometLaunched) {
    s.flags.railroadMode = true;
    setLv('ladder', 6, '🛤 梯子延伸成 360° 環球鋼鐵軌道 Lv.MAX！');
    setLv('cube', 6, '🚂 蒸汽火車鳴笛發車，環繞整顆火山星球奔馳 Lv.MAX！');
    pushEvt('combo', 'cube', '🚂 汽笛長鳴！環球蒸汽列車與火鳳凰共譜奇蹟！', 'ladder');
  }

  // 3B. 🌊 OCEAN ATLANTIS SECRET ROUTE (25,000 pts — NEW!)
  if (panelId === 'tornado' && onOcean) {
    setLv('pipe', 2, '🌊 龍捲風捲起水管噴泉，形成巨型沖天水龍捲！');
    setLv('tornado', 2);
    pushEvt('combo', 'tornado', '🌀 巨型水龍捲誕生！澎湃水氣籠罩星球！', 'pipe');
  }
  if (panelId === 'hill' && onOcean) {
    s.flags.oceanMode = true;
    s.flags.atlantisMode = true;
    s.flags.waterFlowing = true;
    s.flags.theme = 'ocean';
    setLv('pipe', 4); setLv('tornado', 3); setLv('hill', 3);
    pushEvt('transform', 'hill', '🌊 潮汐奇蹟！！整顆星球化為【亞特蘭提斯水晶深海星球】！', 'pipe', { theme: 'ocean' });
  }
  if (panelId === 'egg' && s.flags.oceanMode) {
    s.flags.whaleMode = true;
    setLv('egg', 3, '🐋 蛋在深海珊瑚中孵化出可愛的【守護碧海巨鯨】！');
    pushEvt('combo', 'egg', '🐋 守護巨鯨躍出水晶海面，噴出彩虹水柱！', 'hill');
  }
  if (panelId === 'ball' && s.flags.oceanMode) {
    setLv('ball', 4, '☀️ 暖陽穿透海面，喚醒亞特蘭提斯水晶宮殿！');
    setLv('hill', 5);
    pushEvt('combo', 'hill', '🏰 陽光灑落海底，珊瑚水晶宮殿光芒萬丈 Lv.MAX！', 'ball');
  }
  if (panelId === 'cube' && s.flags.oceanMode) {
    s.flags.subMode = true;
    setLv('cube', 4, '🚤 方塊改裝為復古黃銅【深海探險潛水艇】！');
    setLv('egg', 5);
    pushEvt('combo', 'cube', '🚤 黃銅潛水艇下水啟航，與碧海巨鯨並肩巡遊！', 'egg');
  }
  if (panelId === 'plate' && s.flags.oceanMode) {
    setLv('plate', 3);
    setLv('ball', 5);
    pushEvt('combo', 'plate', '📡 聲納圓盤啟動！全海洋波段共振連通！', 'cube');
  }
  if (panelId === 'screw' && s.flags.oceanMode) {
    setLv('screw', 3);
    setLv('tornado', 4);
    pushEvt('combo', 'screw', '🔩 深海渦輪推進器啟動！海流化為無盡潮汐能！', 'plate');
  }
  if (panelId === 'gear' && s.flags.oceanMode) {
    setLv('gear', 4);
    setLv('cube', 6);
    pushEvt('combo', 'gear', '⚙️ 潮汐齒輪驅動黃銅潛水艇全面升級 Lv.MAX！', 'screw');
  }
  if (panelId === 'propeller' && s.flags.oceanMode) {
    setLv('propeller', 5);
    pushEvt('combo', 'propeller', '🌀 海風發電渦輪滿載運轉 Lv.MAX！', 'gear');
  }
  if (panelId === 'ladder' && s.flags.oceanMode) {
    setLv('ladder', 6);
    pushEvt('combo', 'ladder', '🪜 海底光橋直通水面天際 Lv.MAX！', 'propeller');
  }
  if (panelId === 'screen' && s.flags.oceanMode && onOcean) {
    setLv('screen', 4);
    for (const p of PANELS) setLv(p.id, p.maxLv);
    pushEvt('beam', 'screen', '🌊 亞特蘭提斯全息深海慶典開幕！！全 12 項要素 Lv.MAX！', 'plate');
  }

  // 3C. ❄️ AURORA ICE KINGDOM SECRET ROUTE (25,000 pts — NEW!)
  if (panelId === 'tornado' && onIce) {
    setLv('egg', 2, '❄️ 寒風吹拂蛋殼，竟綻放出神秘的冰藍星芒！');
    setLv('tornado', 2);
    pushEvt('combo', 'egg', '❄️ 蛋沒有被凍僵，反而吸收了極地冰晶之力！', 'tornado');
  }
  if (panelId === 'propeller' && onIce) {
    s.flags.iceMode = true;
    s.flags.theme = 'ice';
    setLv('propeller', 3); setLv('tornado', 4); setLv('egg', 3);
    pushEvt('transform', 'egg', '❄️ 極光降臨！！風車與冰風暴將星球凝結為【極光冰雪星辰國度】！', 'propeller', { theme: 'ice' });
  }
  if (panelId === 'hill' && s.flags.iceMode) {
    s.flags.iceCastleMode = true;
    setLv('hill', 4, '🏰 冰山結晶拔地而起，化作夢幻【冰晶雪國城堡】！');
    pushEvt('combo', 'hill', '🏰 冰雪城堡於極光下閃耀動人光輝！', 'egg');
  }
  if (panelId === 'pipe' && s.flags.iceMode) {
    setLv('pipe', 4);
    setLv('hill', 5);
    pushEvt('combo', 'pipe', '🧊 水管凝結出冰晶溜滑梯與冰雕噴泉 Lv.MAX！', 'hill');
  }
  if (panelId === 'plate' && s.flags.iceMode) {
    setLv('plate', 3);
    setLv('propeller', 5);
    pushEvt('combo', 'plate', '📡 冰晶雷達捕捉宇宙極光波段 Lv.MAX！', 'propeller');
  }
  if (panelId === 'screen' && s.flags.iceMode) {
    setLv('screen', 4);
    setLv('egg', 5);
    pushEvt('combo', 'screen', '📺 極光星空劇院在冰雪大地浪漫點亮 Lv.MAX！', 'plate');
  }
  if (panelId === 'gear' && s.flags.iceMode) {
    setLv('gear', 4);
    pushEvt('combo', 'gear', '⚙️ 冰晶音樂盒齒輪奏響清脆雪夜樂章 Lv.MAX！', 'screen');
  }
  if (panelId === 'screw' && s.flags.iceMode) {
    setLv('screw', 3);
    pushEvt('combo', 'screw', '🔩 冰心穩定陀螺啟動！星球進入夢幻靜謐軌道 Lv.MAX！', 'gear');
  }
  if (panelId === 'ladder' && s.flags.iceMode) {
    setLv('ladder', 6);
    pushEvt('combo', 'ladder', '🪜 冰光天橋環繞極光雪國 Lv.MAX！', 'screw');
  }
  if (panelId === 'cube' && s.flags.iceMode) {
    s.flags.sleighMode = true;
    setLv('cube', 6, '🛷 方塊化作【星光雪橇列車】，載滿流星在極光下飛翔 Lv.MAX！');
    pushEvt('combo', 'cube', '🛷 星光雪橇列車起飛，劃出璀璨冰晶星塵！', 'ladder');
  }
  if (panelId === 'ball' && s.flags.iceMode && onIce) {
    setLv('ball', 5);
    for (const p of PANELS) setLv(p.id, p.maxLv);
    pushEvt('beam', 'ball', '🌙 冰月升空與七彩極光交織！！全 12 項要素 Lv.MAX！', 'plate');
  }

  // 3D. 🤖 CYBER STEAMPUNK MECH CITY SECRET ROUTE (28,000 pts — NEW!)
  if (panelId === 'screw' && onCyber) {
    setLv('gear', 2); setLv('screw', 2);
    pushEvt('combo', 'gear', '⚙️ 齒輪與螺絲完美咬合，精密發條核心啟動！', 'screw');
  }
  if (panelId === 'screen' && onCyber) {
    setLv('screen', 3); setLv('gear', 3);
    pushEvt('combo', 'screen', '💻 主控螢幕接入機械核心，全星系系統開機！', 'gear');
  }
  if (panelId === 'plate' && onCyber) {
    s.flags.cyberMode = true;
    s.flags.theme = 'cyber';
    setLv('gear', 4); setLv('screw', 3); setLv('screen', 4); setLv('plate', 3);
    pushEvt('transform', 'plate', '🤖 全面機械化！！整顆星球武裝為【賽博機械星城】！', 'screen', { theme: 'cyber' });
  }
  if (panelId === 'cube' && s.flags.cyberMode) {
    s.flags.starshipMode = true;
    setLv('cube', 5, '🚀 機械星城鍛造出【霓虹星際巡洋母艦】升空巡航！');
    pushEvt('combo', 'cube', '🚀 星際巡洋艦進入環星護衛軌道！', 'plate');
  }
  if (panelId === 'ladder' && s.flags.cyberMode) {
    setLv('ladder', 6); setLv('cube', 6);
    pushEvt('combo', 'ladder', '🪜 軌道電梯與星艦船塢完成對接 Lv.MAX！', 'cube');
  }
  if (panelId === 'propeller' && s.flags.cyberMode) {
    setLv('propeller', 5);
    pushEvt('combo', 'propeller', '⚡ 離子渦輪風車輸出無限清潔電力 Lv.MAX！', 'ladder');
  }
  if (panelId === 'tornado' && s.flags.cyberMode) {
    setLv('tornado', 4);
    pushEvt('combo', 'tornado', '🌀 電漿磁場旋風穩定全星防護罩 Lv.MAX！', 'propeller');
  }
  if (panelId === 'pipe' && s.flags.cyberMode) {
    setLv('pipe', 4);
    pushEvt('combo', 'pipe', '🧪 量子冷卻導管貫通全城能源網 Lv.MAX！', 'tornado');
  }
  if (panelId === 'hill' && s.flags.cyberMode) {
    setLv('hill', 5);
    pushEvt('combo', 'hill', '🏔️ 霓虹能量塔矗立於機械高地 Lv.MAX！', 'pipe');
  }
  if (panelId === 'ball' && s.flags.cyberMode) {
    setLv('ball', 5);
    pushEvt('combo', 'ball', '☀️ 戴森光能太陽照耀整座未來星城 Lv.MAX！', 'hill');
  }
  if (panelId === 'egg' && s.flags.cyberMode && onCyber) {
    s.flags.biodomeMode = true;
    setLv('egg', 5);
    for (const p of PANELS) setLv(p.id, p.maxLv);
    pushEvt('beam', 'egg', '🌳 科技與生命共生！【玻璃溫室奇蹟生命之樹】綻放，全 12 項 Lv.MAX！', 'ball');
  }

  // 3E. 🌟 NORMAL PERFECT ROUTE INTERACTIONS (20,000 pts)
  const inAltRoute = s.flags.volcanoMode || s.flags.oceanMode || s.flags.iceMode || s.flags.cyberMode;
  if (!inAltRoute) {
    if (panelId === 'pipe' && has('hill')) {
      s.flags.waterFlowing = true;
      setLv('hill', Math.max(lv('hill'), 4), '🏞 水管引出清澈山泉，山丘化作瀑布雪山！');
      pushEvt('combo', 'hill', '💧 山泉飛瀑流遍星球，大地生意盎然！', 'pipe');
    }
    if (panelId === 'tornado') {
      if (has('propeller') && lv('propeller') >= 2) {
        s.flags.powerLinked = true;
        setLv('propeller', Math.max(lv('propeller'), 3), '⚡ 風車借力龍捲風高速運轉，電力滿載！');
        setLv('tornado', 2);
        pushEvt('combo', 'propeller', '⚡ 完美借風發電！星球能源網路啟動！', 'tornado');
      } else if (has('propeller') && lv('propeller') === 1) {
        s.status.propeller = 'damaged';
        pushEvt('mishap', 'propeller', '💨 哎呀！龍捲風太早登場，把還沒穩固的風車吹壞了！', 'tornado');
      }
    }
    if (panelId === 'propeller' && has('tornado') && !onIce) {
      s.status.propeller = 'damaged';
      pushEvt('mishap', 'propeller', '💨 風車剛放下去就被場上的龍捲風吹得歪七扭八！', 'tornado');
    }
    if (panelId === 'screw' && has('gear')) {
      setLv('gear', Math.max(lv('gear'), 3), '⚙️ 螺絲與齒輪完美咬合，星球核心機構啟動！');
      if (has('ladder') && lv('ladder') >= 5 && has('plate') && lv('plate') >= 2) {
        s.flags.ufoDocked = true;
        setLv('ladder', 6, '🛸 太空天梯迎來友善飛碟降臨 Lv.MAX！');
        setLv('plate', 3, '📡 衛星圓盤成功連線外星訊號 Lv.MAX！');
        if (has('cube') && lv('cube') >= 5) {
          s.flags.mechaCombined = true;
          setLv('cube', 6, '🤖 飛碟與方塊機器人合體為【黃金守護機甲】Lv.MAX！');
          pushEvt('beam', 'cube', '🛸 友善飛碟降臨發射合體光束！黃金星際守護機甲誕生！', 'ladder');
        }
      }
    }
    if (panelId === 'screen') {
      if (s.flags.powerLinked && has('gear') && has('plate') && has('screw')) {
        setLv('screen', 4, '🎆 星球電力與衛星齊全，螢幕瞬間展開【星際全息煙火劇院】Lv.MAX！');
        setLv('gear', 4);
        setLv('screw', 3);
        setLv('propeller', 5);
        setLv('tornado', 4);
        setLv('pipe', 4);
        if (has('ball') && has('hill') && has('egg')) {
          setLv('ball', 5);
          setLv('hill', 5);
          setLv('egg', 5);
          s.flags.villageBloomed = true;
        }
        pushEvt('beam', 'screen', '✨ 全星球電力同步共振！宇宙星光劇院璀璨點亮！', 'plate');
      } else {
        s.status.screen = 'nopower';
        pushEvt('mishap', 'screen', '📺 電力或衛星訊號不足，螢幕只顯示出沙沙雪花雜訊…');
      }
    }
  }

  // ==================== 4. FINAL TURN 12 ENDING EVALUATION (5 OFFICIAL/SECRET ENDINGS!) ====================
  if (s.turn >= PANELS.length) {
    const allMax = PANELS.every((p) => s.levels[p.id] >= p.maxLv);
    if (s.flags.planetSliced && s.flags.railroadMode && s.flags.phoenixMode && s.flags.cometLaunched && allMax) {
      s.flags.ending = 'volcano_secret';
      pushEvt('ending', 'planet', '🌋 恭喜達成【隱藏結局 2：地心火山與蒸汽鐵道星球】30,000 pts!!');
    } else if (s.flags.oceanMode && s.flags.whaleMode && s.flags.subMode && allMax) {
      s.flags.ending = 'ocean_secret';
      pushEvt('ending', 'planet', '🌊 恭喜達成【隱藏結局 3：亞特蘭提斯深海龍宮星球】25,000 pts!!');
    } else if (s.flags.iceMode && s.flags.iceCastleMode && s.flags.sleighMode && allMax) {
      s.flags.ending = 'ice_secret';
      pushEvt('ending', 'planet', '❄️ 恭喜達成【隱藏結局 4：極光冰雪星辰國度】25,000 pts!!');
    } else if (s.flags.cyberMode && s.flags.starshipMode && s.flags.biodomeMode && allMax) {
      s.flags.ending = 'cyber_secret';
      pushEvt('ending', 'planet', '🤖 恭喜達成【隱藏結局 5：賽博機械星城與生命之樹】28,000 pts!!');
    } else if (allMax) {
      s.flags.ending = 'normal_max';
      pushEvt('ending', 'planet', '🌟 恭喜達成【結局 1：完美星際奇蹟星球】20,000 pts!!');
    } else {
      const total = getTotalLevel(s);
      s.flags.ending = total >= TOTAL_MAX_LV - 8 ? 'good' : 'partial';
    }
  }

  s.events = events;
  s.history.push({ turn: s.turn, panelId, events });
  return { state: s, turnEvents: events };
}

export function getTotalLevel(state) {
  return PANELS.reduce((sum, p) => sum + (state.levels[p.id] || 0), 0);
}

export function buildOutcomeSummary(state) {
  const total = getTotalLevel(state);
  const maxCount = PANELS.filter((p) => state.levels[p.id] >= p.maxLv).length;
  const end = state.flags.ending;

  if (end === 'volcano_secret') {
    return {
      badge: '🌋 SECRET ENDING #2 · 火山傳說結局！',
      title: '地心火山與蒸汽鐵道星球',
      rank: 'S+ 傳說 · 30,000 pts',
      desc: '巨型風車、烈焰龍捲與齒輪切開 1/4 地殼！火鳳凰翱翔於熔岩核心之上，橘球化作火山彗星太陽，蒸汽火車沿著 360° 環球鋼軌鳴笛奔馳！',
      tip: '💡 站內共有 5 種完全不同的星球結局（星際／火山／深海／冰雪／賽博），打開「💡 提示」查看圖鑑挑戰全收集！',
    };
  }
  if (end === 'ocean_secret') {
    return {
      badge: '🌊 SECRET ENDING #3 · 深海奇蹟結局！',
      title: '亞特蘭提斯水晶深海星球',
      rank: 'S+ 深海 · 25,000 pts',
      desc: '水管與龍捲風喚醒浩瀚水晶海洋！亞特蘭提斯珊瑚宮殿在陽光下閃耀，守護碧海巨鯨噴出彩虹水柱，復古黃銅潛水艇緩緩巡航整座海星！',
      tip: '💡 試試用「蛋 → 龍捲風 → 風車」開啟極光冰雪結局，或用「齒輪 → 螺絲 → 螢幕 → 圓盤」打造賽博機械星城！',
    };
  }
  if (end === 'ice_secret') {
    return {
      badge: '❄️ SECRET ENDING #4 · 極光冰雪結局！',
      title: '極光冰雪星辰國度',
      rank: 'S+ 極光 · 25,000 pts',
      desc: '寒風喚醒了蛋中的冰晶魔力！七彩極光流淌在星夜天幕，冰晶雪國城堡矗立於雪星之巔，星光雪橇列車載滿流星在冰環上浪漫飛馳！',
      tip: '💡 還有其他神秘星球型態等你解鎖，點擊「💡 提示」即可查閱 5 大結局線索與完整圖鑑！',
    };
  }
  if (end === 'cyber_secret') {
    return {
      badge: '🤖 SECRET ENDING #5 · 賽博未來結局！',
      title: '賽博機械星城與生命之樹',
      rank: 'S+ 未來 · 28,000 pts',
      desc: '齒輪、螺絲與衛星矩陣將星球武裝成精密賽博未來星！星際巡洋母艦在霓虹光束中護航，最後放入的蛋於玻璃溫室綻放出珍貴的奇蹟生命之樹！',
      tip: '💡 你已觸發最酷炫的未來機械路線！打開「💡 提示」檢查 5 大結局收集進度吧！',
    };
  }
  if (end === 'normal_max') {
    return {
      badge: '🌟 COMPLETE #1 · ALL Lv.MAX 完美通關！',
      title: '黃金星際奇蹟星球',
      rank: 'S 完美 · 20,000 pts',
      desc: '12 項要素全數進化至最高等級！友善飛碟降臨太空天梯發射合體光束誕生黃金守護機甲，彩虹雪山、童話村莊、歡呼白小人與煙火共同綻放！',
      tip: '💡 還有 4 種隱藏變身結局（🌋火山／🌊深海／❄️極光冰雪／🤖賽博機械）等你發掘！試著用不同要素當第 1 步吧！',
    };
  }

  const tips = [];
  if (state.status.propeller === 'damaged') tips.push('🌪 龍捲風太早登場會把還沒升級的風車吹壞，記得先讓風車成長再召喚龍捲風！');
  if (state.status.egg === 'chilly') tips.push('🥚 正常路線蛋需要「橘球太陽」保暖＋「山丘」遮風；但若開局直接「蛋 → 龍捲風 → 風車」則會覺醒隱藏冰晶結局！');
  if (state.status.pipe === 'dry') tips.push('🚰 正常路線水管要放在「山丘」之後；但開局直接「水管 → 龍捲風 → 山丘」會觸發隱藏亞特蘭提斯深海結局！');
  if (state.status.screen === 'nopower') tips.push('📺 螢幕非常耗電，正常路線留到壓軸；或開局「齒輪 → 螺絲 → 螢幕 → 圓盤」可解鎖賽博機械星城！');

  const isClose = total >= TOTAL_MAX_LV - 8;
  return {
    badge: isClose ? '✨ ALMOST THERE · 就差一點滿級！' : '🌱 PLANET EVOLVED · 星球育成結算',
    title: state.flags.theme !== 'green' ? '演化中的奇異變異星' : (isClose ? '繁榮奇蹟準滿級星' : '萌芽中的小小星球'),
    rank: isClose ? 'A 優秀' : (total >= 36 ? 'B 良好' : 'C 萌芽'),
    desc: `本局共達成 ${maxCount} / 12 項 Lv.MAX，總成長等級 ${total} / ${TOTAL_MAX_LV}。本作共有 5 大結局，從不同要素起手會開啟完全不同的星球世界！`,
    tip: tips[0] || '💡 點擊右上角「💡 提示」可查看 5 大結局的無雷起手線索與完整攻略喔！',
  };
}

export function simulateSequence(order) {
  let st = createInitialState();
  for (const id of order) {
    st = applyPanelTurn(st, id).state;
  }
  return st;
}
