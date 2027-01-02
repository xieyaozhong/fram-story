// The zodiac cards were mahjong tiles for the first night of the second season. Runs, profiles and
// achievement books written that night are read through here, which knows what everything is called now.
const NAMES = new Map(Object.entries({
  mj_east: 'z_aries', mj_south: 'z_aquarius', mj_west: 'z_scorpio', mj_north: 'z_gemini',
  mj_zhong: 'z_virgo', mj_fa: 'z_libra', mj_bai: 'z_pisces',
  mj_spring: 'z_cancer', mj_summer: 'z_capricorn', mj_autumn: 'z_taurus', mj_winter: 'z_capricorn',
  mj_dot: 'z_leo', mj_wan: 'z_leo', mj_bam: 'z_sagittarius',
  mahjong_table: 'zodiac_wheel', tenpai: 'one_star', tile_reader: 'pocket_scope', pung: 'orion_belt', kong_bloom: 'southern_cross', kokushi: 'ophiuchus',
  mahjong: 'zodiac', jumbo_mj: 'jumbo_zod', three_missing: 'whats_your_sign', tile: 'sign',
  tilesUsed: 'signsUsed', tileSets: 'trines', lastTile: 'lastSign', newSet: 'newTrine',
  tiles: 'signs', tiles_all: 'signs_all', sets_all: 'trines_all', sets3: 'trines3',
}));
// Works on the raw JSON: ids and field names are the only quoted words in it that can match.
export const renamed = (raw) => (raw ? raw.replace(/"(\w+)"/g, (m, w) => (NAMES.has(w) ? `"${NAMES.get(w)}"` : m)) : raw);
// A set of tiles -> the grand trine that pays the same
const TRINE_OF = { winds: 'earth', dragons: 'water', seasons: 'fire', suits: 'air' };
export const trineNamed = (id) => TRINE_OF[id] || id;
