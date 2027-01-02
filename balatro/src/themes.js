// Every Boss has a theme: music/boss/<id>.m4a, recordings like the ones in audio.js and CC0 as well. It starts from
// the top at each fight. Three are among the pieces for the scenes; the pairs that always come together share one, and
// any other pair plays 狹路相逢 until one of the two has left the table.
import { BOSS_BLINDS, BOSS_MAP, DUO_MAP, RELIC_DUO } from './data.js';

export const THEMES = {
  hook: { song: 'Credit Cards', by: 'HoliznaCC0', loop: [0.12, 64.1183], vol: 1.45 },
  needle: { song: 'Busybody', by: 'Bryan Teoh', loop: [0.12, 42.7867], vol: 1.77 },
  wall: { song: 'Run! That Boss Was a Bearing Wall!', by: 'Komiku', loop: [0.12, 64.1198], vol: 1.31 },
  club: { song: 'Hillbilly Swing', by: 'Kevin MacLeod', loop: [0.12, 53.0854], vol: 1.47 },
  goad: { song: 'Western ShowDown', by: 'HoliznaCC0', loop: [0.12, 64.12], vol: 1.46 },
  head: { song: 'Managing Mischief', by: 'Bryan Teoh', loop: [0.12, 72.1185], vol: 1.66 },
  window: { song: 'Windows Down', by: 'HoliznaCC0', loop: [0.12, 35.0291], vol: 1.53 },
  plant: { song: 'Release the Hybrids', by: 'FreePD', loop: [2.6648, 44.1784], vol: 1.67 },
  manacle: { song: 'Heavy as a Red Snow', by: 'Soft and Furious', loop: [0.12, 40.12], vol: 1.67 },
  psychic: { song: 'Brewing Potions', by: 'FreePD', loop: [10.494, 48.894], vol: 1.3 },
  pillar: { song: 'Ancient Heavy Tech Donjon', by: 'Komiku', loop: [0.12, 64.12], vol: 1.43 },
  curtain: { song: 'The Drama', by: 'Rafael Krux', loop: [0.12, 40.12], vol: 1.37 },
  serpent: { song: 'Desert Fox', by: 'FreePD', loop: [0.12, 48.12], vol: 1.58 },
  mouth: { song: 'In the Restaurant', by: 'Komiku', loop: [0.12, 42.7867], vol: 1.3 },
  flint: { song: 'Burning Trapezoid of Fire', by: 'FreePD', loop: [0.12, 36.6909], vol: 1.68 },
  arm: { song: 'Uberpunch', by: 'Alexander Nakarada', loop: [0.12, 64.12], vol: 1.5 },
  hourglass: { song: 'You Have 200 Seconds to Escape', by: 'Komiku', loop: [0.12, 48.12], vol: 1.28 },
  mask: { song: 'Circus of Freaks', by: 'Kevin MacLeod', loop: [0.06, 56.5304], vol: 1.34 },
  taxman: { song: "The Biggest Capitalist Machine You've Ever Seen", by: 'Komiku', loop: [0.06, 67.6156], vol: 1.2 },
  tooth: { song: 'Creepy Comedy', by: 'Rafael Krux', loop: [0.12, 69.9383], vol: 1.59 },
  ox: { song: 'Del Rio Bravo', by: 'Kevin MacLeod', loop: [0.12, 64.12], vol: 1.36 },
  magnet: { song: 'Circuit', by: 'FreePD', loop: [0.12, 44.6561], vol: 1.64 },
  frost: { song: 'ICE Temple', by: 'HoliznaCC0', loop: [0.12, 40.1201], vol: 1.72 },
  craps: { song: 'Gameshow Brazz', by: 'John Bartmann', loop: [0.12, 62.559], vol: 1.43 },
  tide: { song: 'Aquatic City Vanished', by: 'FreePD', loop: [0.12, 65.5745], vol: 1.34 },
  puppet: { song: 'A Ghost Waltz', by: 'Loyalty Freak Music', loop: [0.12, 48.1215], vol: 1.28 },
  domino: { song: 'Too Powerful for You, Run!', by: 'Komiku', loop: [0.12, 50.6474], vol: 1.25 },
  metronome: { song: 'Brandenburg Concerto III', by: 'dogsounds', loop: [24.6879, 61.6111], vol: 1.26 },
  spider: { song: 'CobWebs', by: 'HoliznaCC0', loop: [0.12, 64.1407], vol: 1.41 },
  scales: { song: 'Mixed Signals', by: 'HoliznaCC0', loop: [0.12, 45.12], vol: 1.6 },
  gears: { song: 'Robot Gypsy Jazz', by: 'John Bartmann', loop: [2.493, 44.1257], vol: 1.41 },
  parrot: { song: 'Pirates libertaires', by: 'Komiku', loop: [7.4533, 51.7609], vol: 1.72 },
  printer: { song: 'Day Jobs', by: 'HoliznaCC0', loop: [0.12, 45.8343], vol: 1.63 },
  clipper: { song: 'Du Nord Station Bustle', by: 'John Bartmann', loop: [0.12, 50.2069], vol: 1.34 },
  coinbox: { song: 'Coins', by: 'HoliznaCC0', loop: [0.12, 72.12], vol: 1.55 },
  turnstile: { song: "I'm in the Not-a-Club", by: 'Komiku', loop: [0.12, 40.12], vol: 1.19 },
  abyss: { song: 'Down in the Basement', by: 'HoliznaCC0', loop: [0.12, 48.12], vol: 1.5 },
  gatekeeper: { song: 'New Gods', by: 'HoliznaCC0', loop: [0.12, 48.12], vol: 1.25 },
  leaf: { song: 'Powerful Stasis', by: 'Soft and Furious', loop: [0.12, 64.12], vol: 1.33 },
  vessel: { song: 'Epic Boss Battle', by: 'Juhani Junkala', loop: [0.12, 64.12], vol: 1.52 },
  acorn: { song: 'Ancient Memories', by: 'HoliznaCC0', loop: [0.12, 54.9771], vol: 1.43 },
  bell: { song: 'Carol of the Internet', by: 'Loyalty Freak Music', loop: [0.12, 54.9771], vol: 1.16 },
  crown: { song: 'Rising Hero', by: 'HoliznaCC0', loop: [4.07, 76.07], vol: 1.2 },
  looking_glass: { song: 'This Is the Time to Glisten', by: 'Komiku', loop: [0.12, 64.1198], vol: 1.43 },
  house: { song: 'This Is Just My First Form', by: 'Komiku', loop: [18.074, 72.074], vol: 1.41 },
  'house-2': { song: 'The True Last Boss', by: 'Komiku', loop: [19.2478, 83.2476], vol: 1.33 },
  orrery: { song: 'Saturn', by: 'HoliznaCC0', loop: [0.12, 64.12], vol: 1.67 },
  sisters: { song: 'Decisive Battle With the Childhood Friend', by: 'Komiku', loop: [11.0021, 54.8879], vol: 1.2 },
  relics: { song: "Last Boss: Let's See What We Got", by: 'Komiku', loop: [0.12, 45.2965], vol: 1.37 },
};

const ELSEWHERE = {
  eye: 'gaze', water: 'undertow', heart: 'finisher',
  sun_orb: 'boss/orrery', moon_orb: 'boss/orrery', fate: 'boss/sisters', chance: 'boss/sisters',
};
// The track of a Boss, and that of a pair
export const themeOf = (id) => ELSEWHERE[id] || `boss/${id}`;
export const pairTheme = (duo) => (THEMES[duo] ? `boss/${duo}` : 'duel');

// For the music box, in the order of the codex: each is listed once it has been met
const seen = (m, id) => !!(m.bossesSeen?.[id] || m.bossesDefeated?.[id]);
export const BOSS_TRACKS = [
  ...BOSS_BLINDS.filter((b) => !/orrery|sisters/.test(themeOf(b.id))).map((b) => ({ id: themeOf(b.id), name: b.name, boss: b.id, met: (m) => seen(m, b.id) })),
  { id: 'boss/house-2', name: `${BOSS_MAP.house.name}・第二階段`, met: (m) => !!m.bossesDefeated?.house },
  { id: 'boss/orrery', name: DUO_MAP.orrery.name, met: (m) => seen(m, 'sun_orb') },
  { id: 'boss/sisters', name: DUO_MAP.sisters.name, met: (m) => seen(m, 'fate') },
  { id: 'boss/relics', name: RELIC_DUO.name, met: (m) => !!m.duosBeaten?.relics || m.bestAnte >= 24 },
];

// Which synthesizer piece plays when the recording cannot be had
export function understudy(track) {
  const id = track.slice(5).replace('-2', ''), b = BOSS_MAP[id];
  return !b ? 'duel' : b.finisher || b.special ? 'finisher' : BOSS_BLINDS.indexOf(b) % 2 ? 'undertow' : 'gaze';
}
