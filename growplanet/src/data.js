// GROW PLANET (成長星球 · Ver.3) — Authentic EYEZMAZE-Style 12-Panel Chain-Reaction Evolution Engine
// Faithful to both iconic endings:
//   1. Normal Ending (ALL 12 Lv.MAX): ladder -> cube -> ball -> hill -> egg -> pipe -> propeller -> tornado -> gear -> plate -> screw -> screen
//   2. Secret Volcano / Magma Core Ending: propeller -> hill -> pipe -> tornado -> gear -> screw -> cube -> screen -> egg -> plate -> ball -> ladder

export const PANELS = [
  { id: 'ladder',    side: 'left',  zh: '梯子',   en: 'LADDER',    maxLv: 6, icon: './assets/icons/icon_ladder.png',    color: '#d9954c', desc: '通往天空的高塔，或環繞赤道的鐵道' },
  { id: 'cube',      side: 'left',  zh: '方塊',   en: 'CUBE',      maxLv: 6, icon: './assets/icons/icon_cube.png',      color: '#6b9ac4', desc: '變形合體機器人，或噴著白煙的蒸汽火車' },
  { id: 'ball',      side: 'left',  zh: '橘球',   en: 'SUN BALL',  maxLv: 5, icon: './assets/icons/icon_ball.png',      color: '#ff8a2b', desc: '升空溫暖萬物的小太陽，或火球彗星' },
  { id: 'hill',      side: 'left',  zh: '山丘',   en: 'MOUNTAIN',  maxLv: 5, icon: './assets/icons/icon_hill.png',      color: '#5fa8d3', desc: '綠意瀑布雪山，或蘊藏岩漿的休眠火山' },
  { id: 'egg',       side: 'left',  zh: '蛋',     en: 'EGG',       maxLv: 5, icon: './assets/icons/icon_egg.png',       color: '#f2d08b', desc: '在陽光或地熱中孵化出住民或火焰鳳凰' },
  { id: 'pipe',      side: 'left',  zh: '水管',   en: 'PIPE',      maxLv: 4, icon: './assets/icons/icon_pipe.png',      color: '#7c96ab', desc: '引出清澈噴泉河流，或導出炙熱岩漿管線' },
  { id: 'propeller', side: 'right', zh: '風車',   en: 'PROPELLER', maxLv: 5, icon: './assets/icons/icon_propeller.png', color: '#e64c4c', desc: '乘風發電的螺旋槳，或切開地殼的渦輪鑽頭' },
  { id: 'tornado',   side: 'right', zh: '龍捲風', en: 'TORNADO',   maxLv: 4, icon: './assets/icons/icon_tornado.png',   color: '#6ec9e8', desc: '為高階風車加速，或與火山合成火焰龍捲' },
  { id: 'gear',      side: 'right', zh: '齒輪',   en: 'GEAR',      maxLv: 4, icon: './assets/icons/icon_gear.png',      color: '#e6b138', desc: '驅動星體發條光環，或帶動地殼切割齒輪' },
  { id: 'plate',     side: 'right', zh: '圓盤',   en: 'DISH',      maxLv: 3, icon: './assets/icons/icon_plate.png',     color: '#b8d8eb', desc: '向宇宙發射訊號召喚飛碟，或反射地熱光束' },
  { id: 'screw',     side: 'right', zh: '螺絲',   en: 'CORE ENGINE',maxLv: 3, icon: './assets/icons/icon_screw.png',    color: '#6c7a89', desc: '連結齒輪啟動反重力引擎，或鑽探炙熱地心' },
  { id: 'screen',    side: 'right', zh: '螢幕',   en: 'TV SCREEN', maxLv: 4, icon: './assets/icons/icon_screen.png',    color: '#5cc8ff', desc: '接收風力與衛星訊號，投影全息星際慶典' },
];

export const PANEL_MAP = Object.fromEntries(PANELS.map((p) => [p.id, p]));

export const NORMAL_RECIPE = [
  'ladder', 'cube', 'ball', 'hill', 'egg', 'pipe',
  'propeller', 'tornado', 'gear', 'plate', 'screw', 'screen',
];

export const VOLCANO_RECIPE = [
  'propeller', 'hill', 'pipe', 'tornado', 'gear', 'screw',
  'cube', 'screen', 'egg', 'plate', 'ball', 'ladder',
];

export const TOTAL_MAX_LV = PANELS.reduce((s, p) => s + p.maxLv, 0);

// Create a fresh planet simulation state
export function createInitialState() {
  const levels = {};
  const placedAt = {};
  const status = {};
  for (const p of PANELS) {
    levels[p.id] = 0;
    placedAt[p.id] = 0;
    status[p.id] = 'idle'; // idle | ok | max | damaged | chilly | nopower | dry | volcano
  }
  return {
    turn: 0,
    order: [],
    levels,
    placedAt,
    status,
    // Special world flags driving rich visual animations!
    flags: {
      volcanoMode: false,     // Pipe tapped magma inside Hill!
      fireTornado: false,     // Tornado + Magma Hill + Hyper Propeller!
      planetSliced: false,    // 1/4 of planet sliced open revealing molten mantle & core!
      trainMode: false,       // Cube became Steam Locomotive!
      railroadMode: false,    // Ladder stretched around equator as 360-degree railroad!
      phoenixMode: false,     // Egg hatched into Fire-Phoenix over lava!
      cometLaunched: false,   // Pipe launched magma fireball into Orange Ball!
      ufoDocked: false,       // Plate summoned friendly UFO onto Ladder Space Elevator!
      mechaCombined: false,   // Robot (Cube) + UFO Alien combined into Golden Star-Guardian!
      powerLinked: false,     // Propeller + Tornado energized TV Screen!
      waterFlowing: false,    // Pipe connected to Hill creating sparkling waterfall & river!
      villageBloomed: false,  // Egg hatched cozy Chibi Colonist village!
      ending: null,           // null | 'normal_max' | 'volcano_secret' | 'good' | 'partial'
    },
    events: [],               // Events triggered on the latest turn
    history: [],              // All turn summaries
  };
}

// Check if current prefix matches Volcano Secret Route trigger path
function isVolcanoPrefix(order) {
  // Core volcanic ignition sequence: propeller -> hill -> pipe -> tornado -> gear -> screw
  const core = ['propeller', 'hill', 'pipe', 'tornado', 'gear', 'screw'];
  if (order.length < 3) return order.every((id, i) => id === core[i]);
  return core.slice(0, Math.min(order.length, core.length)).every((id, i) => order[i] === id);
}

// Advance simulation by placing 1 new panel -> returns { state, turnEvents }
export function applyPanelTurn(prevState, panelId) {
  if (prevState.levels[panelId] > 0 || prevState.turn >= PANELS.length) {
    return { state: prevState, turnEvents: [] };
  }

  // Deep clone cleanly
  const s = {
    turn: prevState.turn + 1,
    order: [...prevState.order, panelId],
    levels: { ...prevState.levels },
    placedAt: { ...prevState.placedAt },
    status: { ...prevState.status },
    flags: { ...prevState.flags },
    events: [],
    history: [...prevState.history],
  };

  const events = [];
  const pushEvt = (type, target, text, from = null) => {
    events.push({ type, target, from, text });
  };
  const setLv = (id, nextLv, reason = null) => {
    const cap = PANEL_MAP[id].maxLv;
    const clamped = Math.max(1, Math.min(cap, nextLv));
    if (clamped > s.levels[id]) {
      s.levels[id] = clamped;
      if (clamped >= cap) {
        s.status[id] = 'max';
        pushEvt('max', id, reason || `${PANEL_MAP[id].zh} 進化至 Lv.MAX！`);
      } else {
        if (s.status[id] === 'idle') s.status[id] = 'ok';
        pushEvt('levelup', id, reason || `${PANEL_MAP[id].zh} 成長至 Lv.${clamped}`);
      }
      return true;
    }
    return false;
  };

  const has = (id) => s.levels[id] > 0;
  const lv = (id) => s.levels[id] || 0;

  // 1. Place the newly selected panel at Lv.1
  s.levels[panelId] = 1;
  s.placedAt[panelId] = s.turn;
  s.status[panelId] = 'ok';
  pushEvt('place', panelId, `放置了「${PANEL_MAP[panelId].zh}」！`);

  const volcanoPath = isVolcanoPrefix(s.order) || s.flags.volcanoMode;

  // 2. Natural Turn-by-Turn Growth of ALREADY-placed panels (ordered by placement)
  for (const id of prevState.order) {
    if (s.status[id] === 'damaged') continue;
    const cap = PANEL_MAP[id].maxLv;
    if (lv(id) >= cap) continue;

    // Panel-specific organic growth prerequisites (true EYEZMAZE logic!)
    if (id === 'ladder') {
      if (s.flags.railroadMode) continue;
      // Ladder climbs steadily up to Lv.5; Lv.MAX requires Plate UFO docking!
      if (lv('ladder') < 5) setLv('ladder', lv('ladder') + 1);
    } else if (id === 'cube') {
      if (s.flags.trainMode) {
        if (lv('cube') < 5) setLv('cube', lv('cube') + 1);
      } else {
        // Cube evolves into Giant Robot up to Lv.5; Lv.MAX requires Mecha Combine with UFO!
        if (lv('cube') < 5) setLv('cube', lv('cube') + 1);
      }
    } else if (id === 'ball') {
      if (s.flags.volcanoMode && !s.flags.cometLaunched) {
        if (lv('ball') < 3) setLv('ball', lv('ball') + 1);
      } else {
        // Orange Ball rises into golden Sun naturally up to Lv.MAX!
        setLv('ball', lv('ball') + 1);
      }
    } else if (id === 'hill') {
      if (s.flags.volcanoMode) {
        if (lv('hill') < 4) setLv('hill', lv('hill') + 1);
      } else {
        // Hill grows to Lv.3 naturally, Lv.4 with Water Pipe, Lv.5 MAX with Sun + Water!
        const hillSoftCap = has('pipe') && !s.flags.volcanoMode ? (has('ball') ? 5 : 4) : 3;
        if (lv('hill') < hillSoftCap) setLv('hill', lv('hill') + 1);
      }
    } else if (id === 'egg') {
      if (s.flags.phoenixMode) {
        if (lv('egg') < 4) setLv('egg', lv('egg') + 1);
      } else {
        // Egg needs warmth (Sun Ball Lv.2+) and shelter (Hill) to thrive!
        if (lv('ball') >= 2 && has('hill')) {
          if (s.status.egg === 'chilly') s.status.egg = 'ok';
          const eggCap = has('pipe') ? 5 : 3;
          if (lv('egg') < eggCap) {
            setLv('egg', lv('egg') + 1, lv('egg') === 1 ? '🐣 陽光溫暖了蛋，可愛小住民破殼而出！' : null);
          }
          if (lv('egg') >= 4) s.flags.villageBloomed = true;
        } else {
          s.status.egg = 'chilly';
          if (s.turn === s.placedAt.egg + 1) {
            pushEvt('mishap', 'egg', '🥶 缺少太陽與山丘保暖，蛋在寒風中縮著發抖！');
          }
        }
      }
    } else if (id === 'pipe') {
      if (s.flags.volcanoMode) {
        if (lv('pipe') < 3) setLv('pipe', lv('pipe') + 1);
      } else if (has('hill')) {
        if (s.status.pipe === 'dry') s.status.pipe = 'ok';
        s.flags.waterFlowing = true;
        if (lv('pipe') < 4) setLv('pipe', lv('pipe') + 1);
      } else {
        s.status.pipe = 'dry';
      }
    } else if (id === 'propeller') {
      if (volcanoPath) {
        if (lv('propeller') < 4) setLv('propeller', lv('propeller') + 1);
      } else {
        // Normal Propeller climbs to Lv.3 naturally; Tornado boost pushes it to Lv.4-5!
        const pCap = s.flags.powerLinked ? 5 : 3;
        if (lv('propeller') < pCap) setLv('propeller', lv('propeller') + 1);
      }
    } else if (id === 'tornado') {
      if (s.flags.fireTornado) {
        if (lv('tornado') < 3) setLv('tornado', lv('tornado') + 1);
      } else {
        const tCap = s.flags.powerLinked ? 4 : 3;
        if (lv('tornado') < tCap) setLv('tornado', lv('tornado') + 1);
      }
    } else if (id === 'gear') {
      const gCap = has('screw') ? 4 : 2;
      if (lv('gear') < gCap) setLv('gear', lv('gear') + 1);
    } else if (id === 'plate') {
      const plCap = (has('ladder') && lv('ladder') >= 4) || s.flags.planetSliced ? 3 : 2;
      if (lv('plate') < plCap) setLv('plate', lv('plate') + 1);
    } else if (id === 'screw') {
      const scCap = has('gear') ? 3 : 2;
      if (lv('screw') < scCap) setLv('screw', lv('screw') + 1);
    } else if (id === 'screen') {
      if (s.flags.powerLinked || s.flags.planetSliced) {
        if (s.status.screen === 'nopower') s.status.screen = 'ok';
        if (lv('screen') < 4) setLv('screen', lv('screen') + 1);
      } else {
        s.status.screen = 'nopower';
      }
    }
  }

  // 3. Dramatic Cross-Panel Interactions & Chain Reactions!

  // 3A. VOLCANO SECRET ROUTE CHAIN REACTIONS (Exact EYEZMAZE Fire/Magma Route!)
  if (panelId === 'pipe' && isVolcanoPrefix(s.order)) {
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
    setLv('propeller', 5, '⚡ 渦輪鑽頭全力運轉 Lv.MAX！');
    setLv('hill', 5, '🌋 火山地殼敞開 Lv.MAX！');
    setLv('pipe', 4, '🔥 熔岩導管貫通地心 Lv.MAX！');
    setLv('tornado', 4, '🔥 烈焰龍捲切開星體 Lv.MAX！');
    setLv('gear', 4, '⚙️ 地殼切割齒輪全速聯動 Lv.MAX！');
    setLv('screw', 3, '🔩 地心渦輪引擎啟動 Lv.MAX！');
    pushEvt('slice', 'screw', '💥 轟隆！！四分之一星球被切開，露出滾燙發光的地心岩漿！', 'gear');
  }

  if (panelId === 'cube' && s.flags.planetSliced) {
    s.flags.trainMode = true;
    setLv('cube', 3, '🚂 地心蒸汽驅動方塊，變身成可愛的蒸汽火車頭！');
    pushEvt('combo', 'cube', '🚂 蒸汽火車誕生！正期待環球鐵軌鋪設完成！', 'screw');
  }

  if (panelId === 'screen' && s.flags.planetSliced) {
    setLv('screen', 4, '📡 地心引擎直連螢幕，啟動火山地核全息監測站 Lv.MAX！');
    pushEvt('combo', 'screen', '📡 地熱電力滿載！螢幕瞬間升至 Lv.MAX！', 'screw');
  }

  if (panelId === 'egg' && s.flags.planetSliced) {
    s.flags.phoenixMode = true;
    setLv('egg', 5, '🔥 炙熱熔岩湖孵出傳說中的「火焰鳳凰」Lv.MAX！');
    pushEvt('combo', 'egg', '🐦‍🔥 火焰鳳凰破殼展翅，盤旋在岩漿地心上空！', 'hill');
  }

  if (panelId === 'plate' && s.flags.planetSliced) {
    setLv('plate', 3, '🛰 圓盤化為地熱反射聚光鏡，綻放璀璨星輝 Lv.MAX！');
    pushEvt('combo', 'plate', '✨ 地熱反射圓盤啟動 Lv.MAX！', 'screen');
  }

  if (panelId === 'ball' && s.flags.planetSliced) {
    s.flags.cometLaunched = true;
    setLv('ball', 5, '☄️ 熔岩水管發射火球！把橘球推上軌道化作烈焰彗星太陽 Lv.MAX！');
    pushEvt('combo', 'ball', '☄️ 岩漿火球發射！橘球燃燒成火山彗星太陽！', 'pipe');
  }

  if (panelId === 'ladder' && s.flags.planetSliced && s.flags.trainMode) {
    s.flags.railroadMode = true;
    setLv('ladder', 6, '🛤 梯子橫向鋪滿整顆星球赤道，變成 360° 環球鐵道 Lv.MAX！');
    setLv('cube', 6, '🚂 蒸汽火車鳴笛啟航！沿著赤道環球奔馳 Lv.MAX！');
    pushEvt('combo', 'ladder', '🛤 梯子變身環球鐵路，蒸汽火車歡快環繞火山星球！', 'cube');
  }

  // 3B. NORMAL ROUTE CHAIN REACTIONS (Exact EYEZMAZE Classic Logic!)
  if (!s.flags.volcanoMode) {
    // Pipe + Hill -> Sparkling Fountain & Waterfall!
    if ((panelId === 'pipe' && has('hill')) || (panelId === 'hill' && has('pipe'))) {
      s.flags.waterFlowing = true;
      s.status.pipe = 'ok';
      setLv('hill', lv('hill') + 1, '💧 水管引出清泉，山丘綻放出飛瀑與綠林！');
      pushEvt('combo', 'hill', '💧 清泉奔湧！山丘與水管連動升級！', 'pipe');
    } else if (panelId === 'pipe' && !has('hill')) {
      s.status.pipe = 'dry';
      pushEvt('mishap', 'pipe', '🚰 還沒有山丘匯聚水源，水管乾巴巴地滴不出水！');
    }

    // Egg placed check
    if (panelId === 'egg') {
      if (lv('ball') >= 2 && has('hill')) {
        setLv('egg', 2, '🐣 溫暖陽光與山丘庇護下，小住民開心地孵化了！');
        pushEvt('combo', 'egg', '☀️ 橘球太陽照耀，蛋溫暖孵化！', 'ball');
      } else {
        s.status.egg = 'chilly';
        pushEvt('mishap', 'egg', '🥶 缺少高空太陽或山丘遮風，蛋凍得直打哆嗦！');
      }
    }

    // Tornado + Propeller Classic Interaction!!
    if (panelId === 'tornado') {
      if (has('propeller') && lv('propeller') >= 2 && s.status.propeller !== 'damaged') {
        s.flags.powerLinked = true;
        setLv('propeller', Math.max(lv('propeller') + 1, 4), '⚡ 龍捲風強力吹動高階風車，超載發電大成功！');
        pushEvt('combo', 'propeller', '⚡ 龍捲風助推風車！發電功率飆升！', 'tornado');
      } else if (has('propeller')) {
        s.status.propeller = 'damaged';
        pushEvt('mishap', 'propeller', '💥 哎呀！風車等級不夠穩固，被龍捲風吹得歪七扭八！', 'tornado');
      }
    } else if (panelId === 'propeller' && has('tornado')) {
      s.status.propeller = 'damaged';
      pushEvt('mishap', 'propeller', '🌪 龍捲風早就肆虐中，剛放下的風車立刻被吹壞了！', 'tornado');
    }

    // Gear + Propeller + Screw Clockwork Synergy!
    if (panelId === 'screw' && has('gear')) {
      setLv('gear', 4, '⚙️ 螺絲引擎與黃金齒輪完美咬合，星球光環啟動 Lv.MAX！');
      setLv('screw', 3, '🚀 反重力星核推進器全力運作 Lv.MAX！');
      if (s.flags.powerLinked) {
        setLv('propeller', 5, '⚡ 風力電網與核心同步 Lv.MAX！');
        setLv('tornado', 4, '☁️ 龍捲風化作柔和雲環守護天際 Lv.MAX！');
      }
      pushEvt('combo', 'gear', '⚙️ 螺絲與齒輪精密嚙合！星體核心啟動！', 'screw');
    }

    // Plate (Satellite Dish) + Tall Ladder + Giant Robot (Cube) -> Iconic UFO Alien + Robot Combine!!
    if (has('plate') && lv('ladder') >= 5 && lv('cube') >= 5 && !s.flags.mechaCombined) {
      if (lv('plate') >= 2 || s.turn >= 11) {
        s.flags.ufoDocked = true;
        s.flags.mechaCombined = true;
        setLv('plate', 3, '🛸 衛星圓盤成功聯繫宇宙，友善外星飛碟降臨 Lv.MAX！');
        setLv('ladder', 6, '🗼 太空天梯接駁飛碟，直通銀河星際 Lv.MAX！');
        setLv('cube', 6, '🤖 外星訪客與機器人熱血合體！誕生黃金守護機神 Lv.MAX！');
        pushEvt('combo', 'cube', '🛸 友善飛碟沿天梯降落，與方塊機器人合體成黃金星際機神！', 'plate');
      }
    }

    // Screen (TV) powered up at finale!
    if (panelId === 'screen') {
      if (s.flags.powerLinked && lv('plate') >= 2 && lv('gear') >= 3 && lv('screw') >= 2) {
        // Full power & signal -> instant chain evolution straight to Lv.MAX!!
        if (!s.flags.mechaCombined && has('plate') && lv('ladder') >= 5 && lv('cube') >= 5) {
          s.flags.ufoDocked = true;
          s.flags.mechaCombined = true;
          setLv('plate', 3);
          setLv('ladder', 6);
          setLv('cube', 6);
        }
        setLv('plate', 3);
        setLv('screw', 3);
        setLv('gear', 4);
        setLv('propeller', 5);
        setLv('tornado', 4);
        setLv('pipe', 4);
        setLv('hill', 5);
        setLv('ball', 5);
        if (s.status.egg !== 'chilly' && has('egg') && lv('egg') >= 4) setLv('egg', 5);
        setLv('screen', 4, '📺 風力電網＋衛星訊號接通！全息星際劇院盛大開幕 Lv.MAX！');
        pushEvt('combo', 'screen', '✨ 全星能量匯聚螢幕！全息煙火慶典啟動！', 'propeller');
      } else {
        s.status.screen = 'nopower';
        pushEvt('mishap', 'screen', '📺 風車電力或衛星訊號還沒準備好，螢幕只顯示雪花雜訊！');
      }
    }
  }

  // 4. Final Turn 12 Ending Evaluation!
  if (s.turn >= PANELS.length) {
    const allMax = PANELS.every((p) => s.levels[p.id] >= p.maxLv);
    if (s.flags.planetSliced && s.flags.railroadMode && s.flags.phoenixMode && s.flags.cometLaunched && allMax) {
      s.flags.ending = 'volcano_secret';
      pushEvt('ending', 'planet', '🌋 恭喜達成【隱藏結局：地心火山與蒸汽鐵道星球】ALL Lv.MAX!!');
    } else if (allMax) {
      s.flags.ending = 'normal_max';
      pushEvt('ending', 'planet', '🌟 恭喜達成【完美星際結局】全 12 項要素 Lv.MAX 制霸！！');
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

// Smart contextual hint generator based on what went wrong in a player's run!
export function buildOutcomeSummary(state) {
  const total = getTotalLevel(state);
  const maxCount = PANELS.filter((p) => state.levels[p.id] >= p.maxLv).length;
  if (state.flags.ending === 'volcano_secret') {
    return {
      badge: '🌋 SECRET ENDING · 隱藏結局達成！',
      title: '地心火山與蒸汽鐵道星球',
      rank: 'S+ 傳說 · 30,000 pts',
      desc: '巨型螺旋槳、烈焰龍捲與齒輪引擎聯手切開了星體地殼！火焰鳳凰翱翔於熔岩核心之上，蒸汽火車沿著梯子鋪成的環球鐵道鳴笛奔馳！',
      tip: '你已解鎖原版最高 30,000 分的火山隱藏路線！還沒看過和平的「完美星際結局 (20,000 pts)」的話，試著從「梯子 → 方塊 → 橘球」開始吧！',
    };
  }
  if (state.flags.ending === 'normal_max') {
    return {
      badge: '🌟 COMPLETE · ALL Lv.MAX 完美通關！',
      title: '黃金星際奇蹟星球',
      rank: 'S 完美 · 20,000 pts',
      desc: '12 項要素全數進化至最高等級！友善飛碟沿著太空天梯降臨與方塊機器人合體，清泉綠山、歡樂小鎮、星環齒輪與全息煙火劇院共同綻放！',
      tip: '💡 其實還有原版 30,000 分的「地心火山隱藏結局」喔！提示：開局就先放「風車 → 山丘 → 水管 → 龍捲風」試試看！',
    };
  }

  // Diagnostic hint tailored to what got stuck!
  const tips = [];
  if (state.status.propeller === 'damaged') tips.push('🌪 龍捲風太早登場會把還沒升級的風車吹壞，記得先讓風車成長再召喚龍捲風！');
  if (state.status.egg === 'chilly') tips.push('🥚 蛋需要「橘球太陽」升空保暖，加上「山丘」遮風才能安心孵化！');
  if (state.status.pipe === 'dry') tips.push('🚰 水管必須在「山丘」出現之後放置，才能引出山泉與飛瀑！');
  if (state.status.screen === 'nopower') tips.push('📺 螢幕非常耗電又需要訊號，適合留到風車發電、齒輪引擎與衛星圓盤都就緒後壓軸登場！');
  if (!state.flags.mechaCombined && !state.flags.planetSliced) tips.push('🚀 梯子與方塊需要很多回合才能長成太空天梯與巨型機器人，越早放越容易滿級喔！');

  const isClose = total >= TOTAL_MAX_LV - 8;
  return {
    badge: isClose ? '✨ ALMOST THERE · 就差一點滿級！' : '🌱 PLANET EVOLVED · 星球育成結算',
    title: state.flags.planetSliced ? '半熟熔岩實驗星' : (isClose ? '繁榮奇蹟準滿級星' : '萌芽中的小小星球'),
    rank: isClose ? 'A 優秀' : (total >= 36 ? 'B 良好' : 'C 萌芽'),
    desc: `本局共達成 ${maxCount} / 12 項 Lv.MAX，總成長等級 ${total} / ${TOTAL_MAX_LV}。改變擺放順序會觸發截然不同的連鎖反應！`,
    tip: tips[0] || '💡 試著讓成長週期最長的「梯子、方塊、橘球」提早進場，把輔助電力與「螢幕」留到最後吧！',
  };
}

// Helper to run an entire sequence cleanly (for automated verification & replay)
export function simulateSequence(order) {
  let st = createInitialState();
  for (const id of order) {
    st = applyPanelTurn(st, id).state;
  }
  return st;
}
