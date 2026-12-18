export const TILE = 16; // logical simulation tile size (preserves collision & save coords)
export const SCALE = 2; // 32x32 native LPC pixel-art tile rendering scale
export const RT = TILE * SCALE; // 32px rendered tile
export const VIEW_W = 768; // 24 x 13.5 tiles (exact 16:9 widescreen)
export const VIEW_H = 432;

export const DAYS_PER_SEASON = 30;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_NAMES = ['春', '夏', '秋', '冬'];
export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export const WEATHER = {
  SUNNY: 'sunny',
  RAIN: 'rain',
  SNOW: 'snow',
  STORM: 'storm',
};

export const WEATHER_NAMES = {
  sunny: '晴天',
  rain: '雨天',
  snow: '下雪',
  storm: '暴風雨',
};

export const TOOL_TIERS = ['普通', '銅', '銀', '金', '秘銀'];
export const TOOL_TIER_COLORS = ['#9ea7b0', '#d87c45', '#cfdce6', '#f2c12e', '#63d8e8'];

// Classic FoMT 7 heart colors (0..65535 -> simplified 0..700)
export const HEART_LEVELS = [
  { min: 0,   name: '黑心', color: '#2b2b30' },
  { min: 100, name: '紫心', color: '#9c4ce0' },
  { min: 200, name: '藍心', color: '#3b8ef0' },
  { min: 300, name: '綠心', color: '#3ec254' },
  { min: 400, name: '黃心', color: '#f0c419' },
  { min: 500, name: '橙心', color: '#f27c22' },
  { min: 600, name: '紅心', color: '#eb3449' },
];

export function getHeartInfo(lp) {
  let info = HEART_LEVELS[0];
  for (const h of HEART_LEVELS) {
    if (lp >= h.min) info = h;
  }
  return info;
}

export const MAP_NAMES = {
  farm: '牧場',
  house: '自宅',
  coop: '雞舍',
  barn: '動物小屋',
  town: '翠石鎮',
  beach: '翠石海灘',
  hill: '後山・女神之泉',
  mine: '泉之礦場',
  shop_general: '傑夫雜貨店',
  shop_smith: '賽巴鍛造屋',
  shop_ranch: '巴爺動物牧場',
  shop_clinic: '翠石診療所',
  shop_inn: '達叔宿屋酒館',
  shop_beach: '海之家',
};

export const INDOOR_MAPS = new Set([
  'house', 'coop', 'barn', 'mine',
  'shop_general', 'shop_smith', 'shop_ranch', 'shop_clinic', 'shop_inn', 'shop_beach',
]);

export const RELATION_NAMES = {
  friend: '朋友',
  dating: '戀人 💕',
  married: '伴侶 💍',
};

export const SAVE_KEY = 'hm_emerald_town_save_v1';

// 10 in-game minutes every 4.5 real seconds (authentic FoMT brisk pace)
export const REAL_SEC_PER_10_MIN = 4.5;

export const DIR_VEC = {
  down: { x: 0, y: 1 },
  up: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function formatTime(minutes) {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60 / 10) * 10;
  const ampm = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${ampm} ${h12}:${m.toString().padStart(2, '0')}`;
}

export function getWeekday(season, day) {
  const total = season * DAYS_PER_SEASON + (day - 1);
  return total % 7;
}
