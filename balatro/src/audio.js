// The music and the sound effects. By scene the game plays recordings by other musicians (music/, all CC0);
// the 21 pieces it used to play are still here as classics: a synthesizer written in Web Audio, with lookahead
// scheduling, a warm Rhodes electric piano, a walking bass, brushed percussion, celesta bells and a tape echo.
import { bytes, next, queueAhead, dropAhead } from './kept.js';
import { THEMES, BOSS_TRACKS, understudy } from './themes.js';

const AUDIO_PREF_KEY = 'jester_deck_audio_v1';

const FREQ = {};
const NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
for (let o = 1; o <= 7; o++) {
  NAMES.forEach((n, i) => { FREQ[n + o] = 440 * Math.pow(2, ((o + 1) * 12 + i - 69) / 12); });
}

// What the music box lists: the soundtrack, one piece for each scene, then the classics (by hand only). Between
// them it puts the themes of the Bosses (themes.js).
// The story themes of the classics also stand in for a recording that cannot be had.
export const MUSIC_TRACKS = [
  { id: 'title',    name: '序幕・千燈城', sub: '標題畫面' },
  { id: 'lounge',   name: '霓虹酒廊', sub: '第 1–2 關' },
  { id: 'velvet',   name: '絲絨賭桌', sub: '第 3–4 關' },
  { id: 'highroll', name: '豪賭之夜', sub: '第 5–8 關' },
  { id: 'vault',    name: '地底金庫', sub: '第二幕與無盡' },
  { id: 'skyline',  name: '雲上賭城', sub: '第三幕' },
  { id: 'starsea',  name: '星海盡頭', sub: '第四幕' },
  { id: 'duel',     name: '狹路相逢', sub: '雙 Boss' },
  { id: 'midnight', name: '午夜商店', sub: '商店與結算' },
  { id: 'bazaar',   name: '深夜特賣', sub: '後期商店' },
  { id: 'victory',  name: '凱旋', sub: '通關結局' },
  { id: 'gameover', name: '散場', sub: '對局結束' },
  // --- Classics (manual selection only) ---
  { id: 'syn-title',    name: '序幕・千燈城', sub: '緩慢鐘琴序曲', classic: true },
  { id: 'syn-lounge',   name: '霓虹酒廊', sub: '七拍電鋼琴主題', classic: true },
  { id: 'syn-velvet',   name: '絲絨賭桌', sub: '六拍搖擺小調', classic: true },
  { id: 'syn-highroll', name: '豪賭之夜', sub: '快板放克', classic: true },
  { id: 'syn-vault',    name: '地底金庫', sub: '七拍利底亞微光', classic: true },
  { id: 'syn-skyline',  name: '雲上賭城', sub: '晴空慢搖', classic: true },
  { id: 'syn-starsea',  name: '星海盡頭', sub: '七拍失重夜曲', classic: true },
  { id: 'syn-duel',     name: '狹路相逢', sub: '六拍對峙', classic: true },
  { id: 'syn-gaze',     name: '盲注官的凝視', sub: '七拍 C 小調', classic: true },
  { id: 'syn-undertow', name: '暗流', sub: 'F 小調低鳴', classic: true },
  { id: 'syn-finisher', name: '聖物・緋色終局', sub: '五拍急板', classic: true },
  { id: 'syn-midnight', name: '午夜商店', sub: '七拍輕爵士', classic: true },
  { id: 'syn-bazaar',   name: '深夜特賣', sub: '巴薩諾瓦', classic: true },
  { id: 'syn-victory',  name: '凱旋', sub: '明亮大調', classic: true },
  { id: 'syn-gameover', name: '散場', sub: '慢板小調', classic: true },
  { id: 'main',    name: '霓虹賭局', sub: '七拍夢幻電鋼琴主旋律', classic: true },
  { id: 'shop',    name: '霓虹商店', sub: '輕快爵士酒館休息室', classic: true },
  { id: 'pack',    name: '星光夢境', sub: '秘術與天體豎琴琶音', classic: true },
  { id: 'boss',    name: '高壓決戰', sub: '深沉脈衝合成', classic: true },
  { id: 'cashout', name: '黃金結算', sub: '凱旋微醺電鋼琴節奏', classic: true },
  { id: 'endless', name: '無盡深淵', sub: '霓虹超頻宇宙爵士融合', classic: true },
];

// The recordings the game plays by scene: music/<id>.m4a. All of them are CC0 (the musicians gave them to the
// public domain), cut to a loop. `loop` is where that begins and ends, in seconds; `vol` evens out the loudness;
// `fresh` ones, for entrances and endings, always start from their beginning.
export const TAPES = {
  title: { song: '3 am West End', by: 'statusq', loop: [21.1709, 126.6654], vol: 1.47 },
  lounge: { song: 'Martini Sunset', by: 'Kevin MacLeod', loop: [1.7873, 111.5016], vol: 2.14 },
  velvet: { song: 'A Good Bass for Gambling', by: 'Komiku', loop: [17.06, 81.0269], vol: 1.26 },
  highroll: { song: 'Funkeriffic', by: 'Kevin MacLeod', loop: [17.2149, 85.7863], vol: 1.38 },
  vault: { song: 'Patron Saint of Heists', by: 'Bryan Teoh', loop: [11.3621, 96.0681], vol: 1.37 },
  skyline: { song: 'Finally See The Light', by: 'Bryan Teoh', loop: [10.4026, 92.9832], vol: 1.39 },
  starsea: { song: 'Planeteer Reaction', by: 'Bryan Teoh', loop: [11.1045, 110.4149], vol: 1.41 },
  duel: { song: 'Drop Point', by: 'Bryan Teoh', loop: [2.1853, 77.9747], vol: 1.32, fresh: true },
  gaze: { song: "Gotta Keep On Movin'", by: 'Bryan Teoh', loop: [8.8053, 61.1689], vol: 1.48, fresh: true },
  undertow: { song: 'Final Level', by: 'HoliznaCC0', loop: [7.4546, 96.07], vol: 1.46, fresh: true },
  finisher: { song: 'Goodnightmare', by: 'Kevin MacLeod', loop: [1.9261, 61.0032], vol: 1.46, fresh: true },
  midnight: { song: 'Take the Sting Out (Jazz Fi)', by: 'Kevin MacLeod', loop: [3.4133, 83.4133], vol: 1.16 },
  bazaar: { song: 'Pickled Pink', by: 'Kevin MacLeod', loop: [0.12, 76.92], vol: 1.19 },
  victory: { song: 'Lucky Break', by: 'Bryan Teoh & Nicklas Waroff', loop: [6.8154, 65.8923], vol: 1.37, fresh: true },
  gameover: { song: '3 (jazz)', by: 'HoliznaCC0', loop: [6.075, 78.075], vol: 1.16, fresh: true },
};

for (const [id, theme] of Object.entries(THEMES)) TAPES[`boss/${id}`] = { ...theme, fresh: true };

// Each track runs on a 14-step eighth-note cycle (7/4 time signature: 4+3 feel),
// spanning 4 bars (56 steps total) with bass, Rhodes chords, expressive lead, and drums.
const TRACK_DATA = {
  main: {
    stepSec: 0.215,
    leadWave: 'triangle',
    leadCutoff: 1900,
    chords: [
      ['D3','F3','A3','C4','E4'],
      ['D3','F3','A3','C4','E4'],
      ['A#2','D3','F3','A3','C4'],
      ['G2','A#2','D3','F3','A3'],
    ],
    bass: [
      'D2',null,null,'A2',null,'C3',null,'D2',null,'F2',null,'A2',null,'C3',
      'D2',null,null,'A2',null,'C3',null,'A2',null,'G2',null,'F2',null,'E2',
      'A#1',null,null,'F2',null,'A2',null,'A#1',null,'D2',null,'F2',null,'A2',
      'G1',null,null,'D2',null,'F2',null,'A1',null,'C#2',null,'E2',null,'G2',
    ],
    mel: [
      'A4',null,null,'C5','D5',null,'E5',null,'D5',null,'C5',null,'A4',null,
      'F4',null,null,'A4','C5',null,'D5',null,'C5',null,'A4','G4','E4',null,
      'D5',null,null,'F5','E5',null,'D5',null,'C5',null,'A4',null,'F4',null,
      'A4',null,'A#4',null,'D5',null,'C5',null,'A4',null,'G4',null,'E4',null,
    ],
    arp: [null,null,'A4',null,null,null,'E5',null,null,'C5',null,null,null,null],
    kick:  [1,0,0,0,0,0,0,0,1,0,0,0,0,0],
    brush: [0,0,0,0,1,0,0,0,0,0,1,0,0,0],
    hat:   [1,0,1,0,1,0,1,1,1,0,1,0,1,0],
  },
  shop: {
    stepSec: 0.195,
    leadWave: 'triangle',
    leadCutoff: 2400,
    chords: [
      ['F3','A3','C4','E4','G4'],
      ['D3','F3','A3','C4','E4'],
      ['A#2','D3','F3','A3','D4'],
      ['C3','E3','G3','A#3','D4'],
    ],
    bass: [
      'F2',null,'C3',null,'F2',null,'E2',null,'F2',null,'A2',null,'C3',null,
      'D2',null,'A2',null,'D2',null,'C2',null,'D2',null,'F2',null,'A2',null,
      'A#1',null,'F2',null,'A#1',null,'A1',null,'A#1',null,'D2',null,'F2',null,
      'C2',null,'G2',null,'C2',null,'A#1',null,'C2',null,'E2',null,'G2',null,
    ],
    mel: [
      'C5',null,'E5',null,'G5','F5',null,'E5',null,'D5',null,'C5','A4',null,
      'A4',null,'C5',null,'E5','D5',null,'C5',null,'A4',null,'G4','F4',null,
      'D5',null,'F5',null,'A5','G5',null,'F5',null,'D5',null,'C5','A#4',null,
      'G4',null,'A#4','C5','D5',null,'E5',null,'G5',null,'F5','E5','D5',null,
    ],
    arp: ['C5',null,'G5',null,'E5',null,null,'A5',null,'G5',null,'E5',null,null],
    kick:  [1,0,0,0,0,0,1,0,1,0,0,0,0,0],
    brush: [0,0,0,0,1,0,0,0,0,0,1,0,0,1],
    hat:   [1,0,1,1,1,0,1,0,1,0,1,1,1,0],
  },
  pack: {
    stepSec: 0.225,
    leadWave: 'sine',
    leadCutoff: 2800,
    chords: [
      ['D3','F#3','A3','C#4','E4'],
      ['B2','D3','F#3','A3','C#4'],
      ['G2','B2','D3','F#3','A3'],
      ['A2','C#3','E3','G3','B3'],
    ],
    bass: [
      'D2',null,null,null,null,null,null,'A2',null,null,null,null,null,null,
      'B1',null,null,null,null,null,null,'F#2',null,null,null,null,null,null,
      'G1',null,null,null,null,null,null,'D2',null,null,null,null,null,null,
      'A1',null,null,null,null,null,null,'E2',null,null,null,null,null,null,
    ],
    mel: [
      'F#5',null,null,'E5',null,'D5',null,'A4',null,null,'B4',null,'C#5',null,
      'D5',null,null,'F#5',null,'E5',null,'C#5',null,null,'A4',null,'B4',null,
      'B4',null,'D5',null,'F#5',null,'A5',null,'G5',null,'F#5',null,'D5',null,
      'E5',null,'G5',null,'F#5',null,'E5',null,'C#5',null,'B4',null,'A4',null,
    ],
    arp: ['D5','F#5','A5','C#6','A5','F#5','E5','D5','F#5','A5','E6','C#6','A5','F#5'],
    kick:  [1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    brush: [0,0,0,0,0,0,0,0,1,0,0,0,0,0],
    hat:   [0,0,1,0,0,0,1,0,0,0,1,0,0,0],
  },
  boss: {
    stepSec: 0.172,
    leadWave: 'sawtooth',
    leadCutoff: 1550,
    chords: [
      ['C3','D#3','G3','A#3','D4'],
      ['G#2','C3','D#3','G3','A#3'],
      ['F2','G#2','C3','D#3','G3'],
      ['G2','B2','D3','F3','G#3'],
    ],
    bass: [
      'C2','C2',null,'G2','C2',null,'D#2','C2','C2',null,'A#1','C2',null,'G1',
      'G#1','G#1',null,'D#2','G#1',null,'C2','G#1','G#1',null,'G1','G#1',null,'D#1',
      'F1','F1',null,'C2','F1',null,'G#1','F1','F1',null,'D#1','F1',null,'C2',
      'G1','G1',null,'D2','G1',null,'F2','G1','G1',null,'G#1','G1','F1','D1',
    ],
    mel: [
      'G4',null,'D#5',null,'D5','C5',null,'G4',null,'A#4','C5',null,'D5',null,
      'D#5',null,'G5',null,'F5','D#5',null,'C5',null,'A#4','G#4',null,'G4',null,
      'F4',null,'G#4','C5','D#5',null,'D5',null,'C5',null,'G#4','G4','F4',null,
      'G4',null,'B4','D5','F5',null,'G#5',null,'G5',null,'F5','D5','B4',null,
    ],
    arp: [null,'G5',null,null,'D#5',null,null,null,'C5',null,null,'D5',null,null],
    kick:  [1,0,0,1,0,0,1,0,1,0,0,1,0,0],
    brush: [0,0,0,0,1,0,0,0,0,0,1,0,1,0],
    hat:   [1,1,1,0,1,1,1,1,1,0,1,1,1,1],
  },
  cashout: {
    stepSec: 0.19,
    leadWave: 'triangle',
    leadCutoff: 2700,
    chords: [
      ['G3','B3','D4','F#4','A4'],
      ['E3','G3','B3','D4','F#4'],
      ['C3','E3','G3','B3','D4'],
      ['D3','F#3','A3','C4','E4'],
    ],
    bass: [
      'G2',null,'D3',null,'G2',null,'B2',null,'G2',null,'D3',null,'F#2',null,
      'E2',null,'B2',null,'E2',null,'G2',null,'E2',null,'B2',null,'D2',null,
      'C2',null,'G2',null,'C2',null,'E2',null,'C2',null,'G2',null,'B2',null,
      'D2',null,'A2',null,'D2',null,'F#2',null,'D2',null,'A2',null,'C3',null,
    ],
    mel: [
      'B4',null,'D5',null,'G5','F#5',null,'D5',null,'E5',null,'G5','A5',null,
      'G5',null,'F#5',null,'E5','D5',null,'B4',null,'D5',null,'E5','F#5',null,
      'E5',null,'G5',null,'B5','A5',null,'G5',null,'E5',null,'D5','C5',null,
      'D5',null,'F#5','A5','G5',null,'F#5',null,'D5',null,'E5','F#5','A5',null,
    ],
    arp: ['G5',null,'B5',null,'D6',null,null,'F#5',null,'A5',null,'D6',null,null],
    kick:  [1,0,0,0,0,0,1,0,1,0,0,0,0,0],
    brush: [0,0,0,0,1,0,0,0,0,0,1,0,0,0],
    hat:   [1,0,1,0,1,0,1,1,1,0,1,0,1,0],
  },
  endless: {
    stepSec: 0.168,
    leadWave: 'sawtooth',
    leadCutoff: 2150,
    chords: [
      ['E3','G3','B3','D4','F#4'],
      ['C3','E3','G3','B3','D4'],
      ['A2','C3','E3','G3','B3'],
      ['B2','D#3','F#3','A3','C4'],
    ],
    bass: [
      'E2',null,'B2','E2',null,'G2','B2','E2',null,'D2','E2',null,'B1','D2',
      'C2',null,'G2','C2',null,'E2','G2','C2',null,'B1','C2',null,'G1','B1',
      'A1',null,'E2','A1',null,'C2','E2','A1',null,'G1','A1',null,'E2','G2',
      'B1',null,'F#2','B1',null,'D#2','F#2','B1',null,'A1','B1','A1','F#1','D#1',
    ],
    mel: [
      'B4',null,'E5','F#5','G5',null,'B5',null,'A5',null,'G5','F#5','E5',null,
      'G5',null,'B5','A5','G5',null,'E5',null,'D5',null,'E5','G5','B5',null,
      'A5',null,'G5','E5','C5',null,'E5',null,'G5',null,'A5','B5','C6',null,
      'B5',null,'A5','F#5','D#5',null,'F#5',null,'A5',null,'B5','A5','F#5',null,
    ],
    arp: ['E5','G5','B5','F#5','E5','G5','B5','D6','B5','G5','F#5','E5','B4','D5'],
    kick:  [1,0,0,1,0,0,1,0,1,0,0,1,0,0],
    brush: [0,0,0,0,1,0,0,0,0,0,1,0,0,1],
    hat:   [1,1,1,0,1,1,1,0,1,1,1,0,1,1],
  },
};

// ===== Story themes =====
// Written compactly (one chord per bar, two-bar melody sections played in `form` order, a bass
// pattern relative to the chord: r = root, 5 = fifth, o = root an octave up) and expanded below
// into the same flat step arrays the six original tracks use, so they play through the same
// Rhodes / bass / lead / bell / drum voices. `bar` is the number of eighth-note steps per bar.
const _ = null;
const STORY_TRACKS = {
  lounge: {
    beat: 320, bar: 7, lead: 'triangle', cutoff: 1650,
    chords: [
      ['D3','F3','A3','C4','E4'],
      ['D3','F3','A3','C4','E4'],
      ['A#2','D3','F3','A3','C4'],
      ['G2','A#2','D3','F3','A3'],
    ],
    mel: [
      ['A4',_,'E5','D5',_,'C5','A4','F4',_,'A4','G4',_,'E4',_],
      ['D5',_,'F5','E5',_,'C5',_,'A4','C5',_,'D5',_,'A4',_],
      ['A#4',_,'D5','F5',_,'D5','C5','A#4',_,'G4','A4',_,_,_],
    ],
    form: [0,0,1,2], bass: ['r',_,_,'5',_,'r',_], arp: _,
    drums: { kick: [0], brush: [], hat: [3,5] },
  },
  gaze: {
    beat: 285, bar: 7, lead: 'triangle', cutoff: 1650,
    chords: [
      ['C3','D#3','G3','A#3','D4'],
      ['G#2','C3','D#3','G3','A#3'],
      ['F2','G#2','C3','D#3','G3'],
      ['G2','B2','D3','F3','G#3'],
    ],
    mel: [
      ['G4',_,'D#5','D5',_,'C5','G4','G#4',_,'F4','G4',_,'D4',_],
      ['C5',_,'D#5','G5',_,'F5','D#5','D5',_,'B4','D5',_,'G4',_],
    ],
    form: [0,0,0,1], bass: ['r','r',_,'r',_,'5','r'], arp: _,
    drums: { kick: [0,3,5], brush: [], hat: [1,2,4,6] },
  },
  midnight: {
    beat: 320, bar: 7, lead: 'triangle', cutoff: 1650,
    chords: [
      ['F3','A3','C4','E4','G4'],
      ['D3','F3','A3','C4','E4'],
      ['A#2','D3','F3','A3','D4'],
      ['C3','E3','G3','A#3','D4'],
    ],
    mel: [
      ['C5','E5',_,'G5','F5',_,'D5','A4','C5',_,'D5','E5',_,'G4'],
      ['A#4','D5',_,'F5','D5',_,'A#4','G4','A#4',_,'C5','E5',_,_],
    ],
    form: [0,1,0,1], bass: ['r',_,'5',_,'r',_,'o'], arp: _,
    drums: { kick: [], brush: [], hat: [2,4,6] },
  },
  title: {
    beat: 380, bar: 8, lead: 'sine', cutoff: 2600,
    chords: [
      ['F2','A3','C4','E4','G4'],
      ['E2','G3','B3','D4','G4'],
      ['D2','F3','A3','C4','E4'],
      ['G2','F3','A3','C4','E4'],
    ],
    mel: [
      ['C5',_,_,'E5',_,'G5',_,_,'B4',_,_,'D5',_,'G5',_,_],
      ['A4',_,_,'C5',_,'F5',_,'E5','D5',_,_,'C5',_,'A4',_,_],
      ['E5',_,'C5',_,'G4',_,_,_,'D5',_,'B4',_,'G4',_,_,_],
      ['F5',_,'E5',_,'C5',_,'A4',_,'G4',_,_,_,_,_,_,_],
    ],
    form: [0,1,2,3], bass: ['r',_,_,_,'5',_,_,_], arp: [1,2,3,4,3,2,1,2],
    drums: { kick: [], brush: [], hat: [] },
  },
  velvet: {
    beat: 300, bar: 6, lead: 'triangle', cutoff: 1900,
    chords: [
      ['A2','G3','B3','C4','E4'],
      ['F2','A3','C4','E4','G4'],
      ['D2','F3','A3','C4','E4'],
      ['E2','G#3','B3','D4','E4'],
      ['A2','G3','B3','C4','E4'],
      ['C3','E3','G3','B3','D4'],
      ['F2','A3','C4','E4','G4'],
      ['E2','G#3','B3','D4','E4'],
    ],
    mel: [
      ['E5',_,'C5','B4',_,'A4','G4',_,'A4','C5',_,_],
      ['F5',_,'E5','D5',_,'A4','G#4',_,'B4','D5',_,'E5'],
      ['A5',_,'G5','E5',_,'C5','B4',_,'D5','E5',_,'G5'],
      ['A5',_,'F5','E5',_,'C5','B4',_,'G#4','E4',_,_],
    ],
    form: [0,1,2,3], bass: ['r',_,_,'5',_,'o'], arp: _,
    drums: { kick: [0], brush: [3], hat: [2,5] },
  },
  highroll: {
    beat: 235, bar: 8, lead: 'square', cutoff: 1500,
    chords: [
      ['E2','G3','B3','D4','F#4'],
      ['A2','G3','B3','C#4','F#4'],
      ['C3','E3','G3','B3','D4'],
      ['B2','A3','D#4','F#4','A4'],
    ],
    mel: [
      ['B4',_,'D5','E5',_,'G5',_,'F#5',_,'E5',_,'C#5','B4',_,'A4',_],
      ['G4',_,'B4','D5',_,'E5',_,'D5',_,'D#5',_,'F#5','A5',_,'F#5',_],
      ['E5','G5',_,'B5',_,'A5','G5',_,'F#5',_,'E5',_,'C#5',_,'E5',_],
      ['D5',_,'C5','B4',_,'G4',_,'B4','A4',_,'F#4',_,'D#4',_,'B4',_],
    ],
    form: [0,1,2,3], bass: ['r',_,'r','5',_,'o',_,'5'], arp: _,
    drums: { kick: [0,3,4], brush: [2,6], hat: [0,1,2,3,4,5,6,7] },
  },
  vault: {
    beat: 270, bar: 7, lead: 'sine', cutoff: 2800,
    chords: [
      ['D3','A3','C#4','F#4','G#4'],
      ['D3','G#3','B3','E4','G#4'],
      ['B2','A3','C#4','D4','F#4'],
      ['G2','B3','D4','F#4','C#5'],
    ],
    mel: [
      ['F#5',_,'G#5','A5',_,'F#5','E5','B4',_,'E5','G#5',_,'B5',_],
      ['D5',_,'F#5','A5',_,'C#5',_,'B4',_,'D5','F#5',_,'C#5',_],
      ['A5',_,'F#5',_,'E5','C#5',_,'G#5',_,'E5',_,'B4','E5',_],
      ['F#5',_,'D5','C#5',_,'A4',_,'B4','D5',_,'F#5',_,'A5',_],
    ],
    form: [0,1,2,3], bass: ['r',_,_,'5',_,_,'o'], arp: [1,3,2,4,3,2,4],
    drums: { kick: [], brush: [], hat: [2,4,6] },
  },
  undertow: {
    beat: 300, bar: 7, lead: 'sawtooth', cutoff: 1100,
    chords: [
      ['F2','G#3','C4','D#4','G4'],
      ['C#3','F3','G#3','C4','D#4'],
      ['A#2','G#3','C#4','F4','G#4'],
      ['C3','E3','A#3','D4','G4'],
    ],
    mel: [
      ['C5',_,'G#4','G4',_,'F4',_,'F4',_,'G#4','C5',_,'D#5',_],
      ['C#5',_,'F5','D#5',_,'C#5','A#4','G4',_,'A#4','E5',_,'C5',_],
      ['G5',_,_,'F5','D#5',_,'C5','G#4',_,'C5',_,'F5',_,'D#5'],
    ],
    form: [0,1,2,1], bass: ['r',_,'r',_,'5','r',_], arp: _,
    drums: { kick: [0,2,5], brush: [], hat: [1,3,4,6] },
  },
  duel: {
    beat: 262, bar: 6, lead: 'sawtooth', cutoff: 1350,
    chords: [
      ['E2','G3','B3','D4','F#4'],
      ['C3','E3','G3','B3','D4'],
      ['A2','G3','C4','E4','B4'],
      ['B2','A3','D#4','F#4','A4'],
    ],
    mel: [
      ['E5',_,'D5','B4',_,'E4','G4',_,'A4','B4',_,_],
      ['C5',_,'B4','G4',_,'C4','E4',_,'F#4','G4',_,'B4'],
      ['A4',_,'C5','E5',_,'D5','C5',_,'B4','A4',_,'E4'],
      ['F#5',_,'D#5','B4',_,'A4','D#5',_,'F#5','A5',_,'B4'],
    ],
    form: [0,1,2,3], bass: ['r',_,'r','5',_,'o'], arp: _,
    drums: { kick: [0,3], brush: [], hat: [1,2,4,5] },
  },
  skyline: {
    beat: 330, bar: 8, lead: 'sine', cutoff: 2600,
    chords: [
      ['D2','F#3','A3','C#4','E4'],
      ['E2','G#3','B3','D4','F#4'],
      ['B2','F#3','A3','D4','E4'],
      ['G2','F#3','A3','B3','D4'],
    ],
    mel: [
      ['F#5',_,_,'E5','C#5',_,'A4',_,'B4',_,'C#5',_,'E5',_,_,_],
      ['G#5',_,_,'F#5','E5',_,'B4',_,'D5',_,'E5',_,'F#5',_,_,_],
      ['A5',_,'F#5',_,'E5',_,'D5',_,'B4',_,'D5',_,'F#5',_,'E5',_],
      ['B5',_,'A5',_,'F#5',_,'D5',_,'E5',_,_,_,'A4',_,_,_],
    ],
    form: [0,1,2,3], bass: ['r',_,_,'5',_,_,'o',_], arp: [1,2,3,4,3,2,4,3],
    drums: { kick: [0], brush: [4], hat: [2,6] },
  },
  starsea: {
    beat: 360, bar: 7, lead: 'triangle', cutoff: 1800,
    chords: [
      ['F#2','E3','A3','C#4','G#4'],
      ['D2','F#3','A3','C#4','E4'],
      ['B2','D3','F#3','A3','C#4'],
      ['C#2','G#3','B3','E4','F#4'],
    ],
    mel: [
      ['C#5',_,_,'G#4',_,'A4',_,'B4',_,'C#5',_,'E5',_,_],
      ['F#5',_,'E5',_,'C#5',_,'A4',_,_,'B4',_,'C#5',_,_],
      ['D5',_,_,'C#5',_,'B4',_,'F#4',_,'A4',_,'B4',_,_],
      ['G#4',_,'B4',_,'E5',_,'D#5',_,'B4',_,'G#4',_,_,_],
    ],
    form: [0,1,2,3], bass: ['r',_,_,_,'5',_,_], arp: [1,3,2,4,3,2,4],
    drums: { kick: [0], brush: [], hat: [3,5] },
  },
  finisher: {
    beat: 245, bar: 5, lead: 'square', cutoff: 1700,
    chords: [
      ['C#3','E3','G#3','B3','D#4'],
      ['C#3','E3','G#3','B3','D#4'],
      ['A2','E3','G#3','C#4','E4'],
      ['A2','E3','G#3','C#4','E4'],
      ['F#2','E3','A3','C#4','E4'],
      ['F#2','E3','A3','C#4','E4'],
      ['G#2','F#3','C4','D#4','G#4'],
      ['G#2','F#3','C4','D#4','G#4'],
    ],
    mel: [
      ['G#4',_,'C#5','E5',_,'D#5',_,'C#5','B4',_],
      ['C#5',_,'E5','G#5',_,'F#5','E5',_,'C#5',_],
      ['A4',_,'C#5','F#5',_,'E5',_,'C#5','A4',_],
      ['C5',_,'D#5','F#5',_,'G#5',_,'F#5','D#5','C5'],
    ],
    form: [0,1,2,3], bass: ['r','r',_,'5','r'], arp: [1,2,3,4,2],
    drums: { kick: [0,3], brush: [3], hat: [1,2,4] },
  },
  bazaar: {
    beat: 290, bar: 8, lead: 'triangle', cutoff: 2000,
    chords: [
      ['G2','F#3','A3','B3','D4'],
      ['E2','G3','B3','D4','F#4'],
      ['A2','G3','B3','C4','E4'],
      ['D3','F#3','C4','E4','B4'],
    ],
    mel: [
      ['D5',_,'B4','A4',_,'B4','D5',_,'E5',_,'D5','B4',_,'G4',_,_],
      ['C5',_,'E5','G5',_,'E5','C5',_,'B4',_,'A4','F#4',_,'A4',_,'B4'],
      ['B4','D5',_,'G5',_,'F#5','D5',_,'G5',_,'F#5',_,'D5','B4',_,_],
      ['E5',_,'C5',_,'A4','C5','E5',_,'F#5',_,'E5','C5',_,'A4','F#4',_],
    ],
    form: [0,1,2,3], bass: ['r',_,_,'5','5',_,'r',_], arp: _,
    drums: { kick: [], brush: [0,3,6], hat: [2,4,5,7] },
  },
  victory: {
    beat: 240, bar: 8, lead: 'square', cutoff: 2200,
    chords: [
      ['C3','E3','G3','C4','E4'],
      ['F2','A3','C4','F4','A4'],
      ['G2','B3','D4','G4','B4'],
      ['A2','G3','C4','E4','A4'],
      ['F2','A3','C4','F4','A4'],
      ['G2','B3','D4','G4','B4'],
      ['C3','E3','G3','C4','E4'],
      ['C3','E3','G3','C4','E4'],
    ],
    mel: [
      ['G4','C5','E5',_,'G5',_,'E5',_,'A5',_,'F5',_,'C5',_,'A4',_],
      ['B4','D5','G5',_,'B5',_,'G5',_,'A5',_,'E5',_,'C5',_,'E5',_],
      ['F5',_,'A5','F5',_,'C5',_,'A4','G4','B4','D5',_,'G5',_,'B5',_],
      ['C6',_,_,'G5',_,'E5',_,'C5','E5',_,'G5',_,'C6',_,_,_],
    ],
    form: [0,1,2,3], bass: ['r',_,'5',_,'r',_,'5','o'], arp: _,
    drums: { kick: [0,4], brush: [2,6], hat: [0,1,2,3,4,5,6,7] },
  },
  gameover: {
    beat: 430, bar: 6, lead: 'sine', cutoff: 2200,
    chords: [
      ['A2','E3','A3','C4','E4'],
      ['F2','C3','A3','C4','E4'],
      ['D2','A2','F3','A3','C4'],
      ['E2','B2','G#3','B3','D4'],
    ],
    mel: [
      ['E5',_,'C5',_,'A4',_,'C5',_,'A4',_,'F4',_],
      ['F4',_,'A4',_,'D5',_,'B4',_,'G#4',_,'E4',_],
    ],
    form: [0,1], bass: ['r',_,_,_,_,_], arp: _,
    drums: { kick: [], brush: [], hat: [] },
  },
};

function shiftOct(note, d) {
  const m = /^([A-G]#?)(\d)$/.exec(note);
  return m ? m[1] + Math.max(1, Math.min(7, +m[2] + d)) : note;
}
function lowNote(note) {
  let n = note;
  while (FREQ[n] > 150) n = shiftOct(n, -1);
  return n;
}
function expandStoryTrack(c) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const formBars = c.form.length * 2;
  const bars = (formBars * c.chords.length) / gcd(formBars, c.chords.length);
  const loopLen = bars * c.bar;
  const secLen = c.bar * 2;
  const mel = [], bass = [], arp = [];
  for (let s = 0; s < loopLen; s++) {
    const inBar = s % c.bar;
    const chord = c.chords[Math.floor(s / c.bar) % c.chords.length];
    mel.push(c.mel[c.form[Math.floor(s / secLen) % c.form.length]][s % secLen]);
    const b = c.bass[inBar];
    bass.push(!b ? null : b === '5' ? lowNote(chord[2]) : b === 'o' ? shiftOct(lowNote(chord[0]), 1) : lowNote(chord[0]));
    arp.push(c.arp && c.arp[inBar] != null ? shiftOct(chord[c.arp[inBar] % chord.length], 1) : null);
  }
  const pat = (list) => Array.from({ length: c.bar }, (x, i) => (list.includes(i) ? 1 : 0));
  return {
    stepSec: c.beat / 1000, leadWave: c.lead, leadCutoff: c.cutoff,
    barLen: c.bar, loopLen, singleComp: true,
    chords: c.chords, bass, mel, arp,
    kick: pat(c.drums.kick), brush: pat(c.drums.brush), hat: pat(c.drums.hat),
  };
}
// The story themes as the synthesizer plays them: kept as classics, and the stand-ins for a recording that
// cannot be had
const SYN = 'syn-';
for (const [id, c] of Object.entries(STORY_TRACKS)) TRACK_DATA[SYN + id] = expandStoryTrack(c);
const standIn = (id) => SYN + (id.startsWith('boss/') ? understudy(id) : id);
const known = (id) => id in TAPES || MUSIC_TRACKS.some((t) => t.id === id);

// Files with recordings that are on their way: id -> { path, wanted, begin, loading (its bytes, or null) }
const files = new Map();
const had = new Set(); // the ones that are on the device by now
function tapeFile(id) {
  let file = files.get(id);
  if (!file) {
    file = { path: `../music/${id}.m4a`, wanted: 0, begun: false };
    file.loading = new Promise((done) => {
      file.begin = () => {
        file.begun = true;
        bytes(file).then((data) => { had.add(id); done(data); }, () => done(null)).then(() => files.delete(id));
      };
    });
    files.set(id, file);
  }
  return file;
}
function decoded(ctx, data) {
  const any = ctx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 48000); // there is no context before the first tap
  return new Promise((done, fail) => { any.decodeAudioData(data.slice(0), done, fail); }); // a copy: decoding empties it, and the store may still be writing
}

export const BGM_LEVELS = [
  { label: '高', val: 1.0 },
  { label: '中', val: 0.68 },
  { label: '低', val: 0.36 },
  { label: '關', val: 0 },
];

// Scheduling: notes are queued this far ahead on the audio clock, so a busy frame on a slow phone
// (painting cards, the scoring cascade) can't make the music stutter.
const LOOKAHEAD = 0.4;   // seconds queued ahead
const TICK_MS = 40;      // how often the queue is topped up
const LATE_DROP = 0.03;  // a note this late is skipped instead of being played out of time
const FADE_OUT = 0.6;    // scene change: the old piece fades out over this long…
const FADE_IN = 0.7;     // …and the new one swells in
const PATIENCE = 4000;   // ms a recording may take before the synthesizer plays the piece instead…
const GOING_ON = 15e3;   // …longer while the piece from before can simply go on
const RESUME = 600e3;    // ms within which a piece goes on where it was left

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.sfxEnabled = true;
    this.bgmLevelIdx = 1; // 0=high, 1=med (default), 2=low, 3=off
    this.sceneMode = 'title';
    this.trackOverride = 'auto'; // 'auto' or track id
    this.guest = null;           // a piece to listen to for as long as a window is open
    this.timer = null;
    this.step = 0;
    this.nextTime = 0;
    this.pitchStep = 0;
    this._noiseBuf = null;
    this.bus = null;          // gain node the current piece plays through (one per piece, for crossfades)
    this._playing = null;     // id of the piece that is on
    this.tapes = new Map();   // id -> a recording: decoded, on its way, or failed
    this.tape = null;         // the recording that is on: { id, src, when, from }
    this.spots = new Map();   // id -> where that recording was left
    this._autoPaused = false; // suspended by us because the page went to the background
    this._loadPrefs();
  }

  _loadPrefs() {
    try {
      const raw = localStorage.getItem(AUDIO_PREF_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d.muted === 'boolean') this.muted = d.muted;
        if (typeof d.sfxEnabled === 'boolean') this.sfxEnabled = d.sfxEnabled;
        if (typeof d.bgmLevelIdx === 'number' && BGM_LEVELS[d.bgmLevelIdx]) this.bgmLevelIdx = d.bgmLevelIdx;
        if (typeof d.trackOverride === 'string' && (d.trackOverride === 'auto' || known(d.trackOverride))) {
          this.trackOverride = d.trackOverride;
        }
      }
    } catch {}
  }

  _savePrefs() {
    try {
      localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify({
        muted: this.muted,
        sfxEnabled: this.sfxEnabled,
        bgmLevelIdx: this.bgmLevelIdx,
        trackOverride: this.trackOverride,
      }));
    } catch {}
  }

  getActiveTrackId() {
    if (this.guest) return this.guest;
    return this.trackOverride !== 'auto' && known(this.trackOverride) ? this.trackOverride : this.sceneMode;
  }

  getActiveTrackInfo() {
    const id = this.getActiveTrackId(), theme = BOSS_TRACKS.find((t) => t.id === id);
    return theme ? { ...theme, name: `${theme.name}主題曲` } : MUSIC_TRACKS.find((t) => t.id === id) || MUSIC_TRACKS[0];
  }

  getBgmLabel() {
    return BGM_LEVELS[this.bgmLevelIdx]?.label || '中';
  }

  // A piece somebody asked to listen to is heard even with the music turned off
  _bgmVal() {
    return (!this.muted && BGM_LEVELS[this.bgmLevelIdx]?.val) || (this.guest ? BGM_LEVELS[1].val : 0);
  }

  isBgmPlaying() {
    return this._bgmVal() > 0;
  }

  _syncGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const sfxVol = (this.muted || !this.sfxEnabled) ? 0 : 0.72;
    this.master.gain.setTargetAtTime(this.muted && !this.guest ? 0 : 0.56, now, 0.04);
    this.bgmG.gain.setTargetAtTime(this._bgmVal() * 0.44, now, 0.05);
    this.sfxG.gain.setTargetAtTime(sfxVol, now, 0.03);
  }

  unlock() {
    if (this.ctx) {
      // 'suspended' (autoplay rules, or we paused it) and 'interrupted' (iOS: a call, Siri, the
      // lock screen) both need a resume from inside a tap. Never resume while the page is hidden.
      if (this.ctx.state !== 'running' && this.ctx.state !== 'closed' && !document.hidden) {
        this._autoPaused = false;
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();

    // Soft limiter / compressor so lush chords + drums + SFX never clip
    this.comp = this.ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14;
    this.comp.knee.value = 18;
    this.comp.ratio.value = 4;
    this.comp.attack.value = 0.008;
    this.comp.release.value = 0.16;

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.56;
    this.comp.connect(this.master);
    this.master.connect(this.ctx.destination);

    this.bgmG = this.ctx.createGain();
    this.bgmG.gain.value = this._bgmVal() * 0.44;
    this.bgmG.connect(this.comp);

    // Warm lounge stereo-feel feedback tape echo bus
    this.echoIn = this.ctx.createGain();
    this.echoDelay = this.ctx.createDelay(1.0);
    this.echoDelay.delayTime.value = 0.34;
    this.echoFilter = this.ctx.createBiquadFilter();
    this.echoFilter.type = 'lowpass';
    this.echoFilter.frequency.value = 1650;
    this.echoFb = this.ctx.createGain();
    this.echoFb.gain.value = 0.32;
    this.echoWet = this.ctx.createGain();
    this.echoWet.gain.value = 0.28;

    this.echoIn.connect(this.echoDelay);
    this.echoDelay.connect(this.echoFilter);
    this.echoFilter.connect(this.echoFb);
    this.echoFb.connect(this.echoDelay);
    this.echoFilter.connect(this.echoWet);
    this.echoWet.connect(this.bgmG);

    this.sfxG = this.ctx.createGain();
    this.sfxG.gain.value = (this.muted || !this.sfxEnabled) ? 0 : 0.72;
    this.sfxG.connect(this.comp);

    this.bus = this._makeBus(1);

    // iOS Safari only really opens the audio path once something plays inside the tap itself.
    try {
      const warm = this.ctx.createBufferSource();
      warm.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      warm.connect(this.ctx.destination); warm.start(0);
    } catch {}
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    this._bindLifecycle();

    // Pre-generate shared noise buffer for brushed drums & card rustles
    const len = Math.floor(this.ctx.sampleRate * 0.5);
    this._noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this._noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    this._startBGM();
  }

  // One gain node per piece, so a scene change can fade one out while the next comes in.
  _makeBus(level) {
    const g = this.ctx.createGain();
    g.gain.value = level;
    g.connect(this.bgmG);
    return g;
  }

  // Pause the music when the game goes to the background (another tab, home screen, phone locked)
  // and pick it up again on return. Without this, throttled timers make background music stutter.
  _bindLifecycle() {
    if (this._lifecycleBound || typeof document === 'undefined') return;
    this._lifecycleBound = true;
    const sync = () => {
      if (!this.ctx || this.ctx.state === 'closed') return;
      if (document.hidden) {
        if (this.ctx.state === 'running') { this._autoPaused = true; this.ctx.suspend().catch(() => {}); }
      } else if (this._autoPaused || this.ctx.state === 'interrupted') {
        this._autoPaused = false;
        this.ctx.resume().catch(() => {}); // may need a tap on iOS; unlock() on the next tap covers it
      }
    };
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pagehide', sync);
    window.addEventListener('pageshow', sync);
    window.addEventListener('focus', sync);
  }

  toggleMute() {
    this.muted = !this.muted;
    this._syncGains();
    this._savePrefs();
    return this.muted;
  }

  cycleBgmLevel() {
    this.bgmLevelIdx = (this.bgmLevelIdx + 1) % BGM_LEVELS.length;
    if (this.muted && BGM_LEVELS[this.bgmLevelIdx].val > 0) this.muted = false;
    this._syncGains();
    this._savePrefs();
    return this.getBgmLabel();
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    this._syncGains();
    this._savePrefs();
    return this.sfxEnabled;
  }

  setTrackOverride(trackId) {
    if (trackId === 'auto' || known(trackId)) {
      this.trackOverride = trackId; // the scheduler crossfades to it
      this.spots.delete(trackId); // picked by hand: from the beginning
      this._savePrefs();
    }
  }

  // A new scene. Some pieces start from the top whenever theirs comes up, unless they may go on where they were left
  setMode(mode, goOn = false) {
    const scene = known(mode) ? mode : 'lounge';
    if (scene !== this.sceneMode && TAPES[scene]?.fresh && !goOn) this.spots.delete(scene);
    this.sceneMode = scene;
  }

  // Listen to a piece for as long as a window is open; null: back to the music of the scene
  listen(id) {
    this.guest = id && known(id) ? id : null;
    if (this.guest && this.guest !== this._playing) this.spots.delete(id);
    this._syncGains();
  }

  // Is this piece the one that can be heard now, or still on its way?
  isOn(id) {
    return this._playing === id || this._playing === standIn(id);
  }

  resetPitch() {
    this.pitchStep = 0;
  }

  _startBGM() {
    if (this.timer || !this.ctx) return;
    this.nextTime = this.ctx.currentTime + 0.06;
    const schedule = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.ctx.state !== 'running') { this.nextTime = now + 0.06; return; }
      if (this.nextTime < now - 0.25) this.nextTime = now + 0.05; // woke up from a long stall: rejoin the beat
      const want = this._piece(this.getActiveTrackId());
      if (want !== this._playing) this._switchTo(want, now);
      const tr = TRACK_DATA[this._playing];
      if (!tr) return; // a recording plays by itself
      while (this.nextTime < now + LOOKAHEAD) {
        if (this.step >= (tr.loopLen || 56)) this.step = 0;
        if (this.isBgmPlaying() && this.nextTime >= now - LATE_DROP) this._scheduleStep(tr, this.step, this.nextTime);
        // Subtle jazz swing on odd 8th notes
        const swing = (this.step % 2 === 0) ? 1.07 : 0.93;
        this.nextTime += tr.stepSec * swing;
        this.step = (this.step + 1) % (tr.loopLen || 56);
      }
    };
    this.timer = setInterval(schedule, TICK_MS);
  }

  // Who plays a piece: the recording once it is there. Until then the music that is on goes on, and when that
  // takes too long the synthesizer steps in.
  _piece(id) {
    if (!TAPES[id]) return id;
    if (!this.isBgmPlaying()) return this._playing;
    const tape = this._load(id, true);
    if (tape.buf) return id;
    return tape.failed || performance.now() - tape.since > (this._playing ? GOING_ON : PATIENCE) ? standIn(id) : this._playing;
  }

  // The recording of a piece: { buf, failed, since (when it was first to be played) }. Decoded it takes 35 MB or
  // so, so only the last two are held. now: it is to be played, and its file goes before all others but the
  // pictures the screen is waiting for.
  _load(id, now) {
    let tape = this.tapes.get(id);
    if (tape?.failed && performance.now() - tape.failed > 60e3) tape = null; // the signal may be back
    if (!tape) {
      tape = { buf: null, failed: 0, since: 0 };
      tapeFile(id).loading.then((data) => decoded(this.ctx, data)).then((buf) => { tape.buf = buf; }).catch(() => { tape.failed = performance.now(); });
    }
    if (now) {
      tape.since ||= performance.now();
      const file = files.get(id);
      if (file && !file.wanted) {
        file.wanted = 0.5;
        if (file.begun) next(); else { dropAhead(file); file.begin(); }
      }
    }
    this.tapes.delete(id);
    this.tapes.set(id, tape); // the latest at the end
    for (const old of this.tapes.keys()) if (this.tapes.size > 2 && old !== this.tape?.id) this.tapes.delete(old);
    return tape;
  }

  // Fetch the music of these scenes in the background. The first one is the piece for right now: it is decoded as
  // well, so that it can start with the first tap. With the music turned off nothing is fetched.
  ahead(ids) {
    const list = this.isBgmPlaying() ? [...new Set(ids)].filter((id) => TAPES[id]) : [], [first] = list;
    const need = (id) => !had.has(id) || (id === first && !this.tapes.has(id));
    queueAhead(list.filter(need).map(tapeFile).filter((file) => !file.begun));
    if (first) this._load(first);
  }

  // Scene change: the piece that is playing fades out, and the new one comes in on a fresh bus that swells in,
  // instead of cutting over mid-phrase. The synthesizer starts from the first bar; a recording goes on where it
  // was left a while ago.
  _switchTo(id, now) {
    const audible = this._playing != null && this.isBgmPlaying();
    const old = this.bus, start = audible ? Math.max(this.nextTime, now + FADE_OUT * 0.75) : now + 0.06;
    if (audible) {
      old.gain.cancelScheduledValues(now);
      old.gain.setValueAtTime(old.gain.value, now);
      old.gain.linearRampToValueAtTime(0.0001, now + FADE_OUT);
    }
    setTimeout(() => { try { old.disconnect(); } catch {} }, (FADE_OUT + 4) * 1000); // after the last tails
    if (this.tape) {
      const { id: last, src, when, from } = this.tape, [a, b] = TAPES[last].loop, at = from + Math.max(0, now - when);
      this.spots.set(last, { at: at < b ? at : a + (at - a) % (b - a), left: performance.now() });
      src.stop(now + FADE_OUT + 0.1);
      this.tape = null;
    }
    this._playing = id;
    this.step = 0;
    this.nextTime = start;
    this.bus = this._makeBus(0.0001);
    this.bus.gain.setValueAtTime(audible ? 0.25 : 0.0001, start);
    this.bus.gain.linearRampToValueAtTime(1, start + FADE_IN);
    if (TAPES[id]) this._roll(id, start);
  }

  // Put a recording on. Whatever comes before its loop is heard once.
  _roll(id, when) {
    const { loop, vol } = TAPES[id], spot = this.spots.get(id), src = this.ctx.createBufferSource(), level = this.ctx.createGain();
    const from = spot && performance.now() - spot.left < RESUME ? spot.at : 0;
    src.buffer = this.tapes.get(id).buf;
    src.loop = true;
    [src.loopStart, src.loopEnd] = loop;
    level.gain.value = vol;
    src.connect(level);
    level.connect(this.bus);
    src.start(when, from);
    this.tape = { id, src, when, from };
  }

  _scheduleStep(tr, step, time) {
    const barLen = tr.barLen || 14;
    const stepInBar = step % barLen;
    const bar = Math.floor(step / barLen) % tr.chords.length;
    const dur8 = tr.stepSec;

    // 1. Warm Rhodes Electric Piano Chords (on beat 1, plus gentle syncopated comp on step 8)
    if (stepInBar === 0 || (stepInBar === 8 && tr !== TRACK_DATA.pack && !tr.singleComp)) {
      const ch = tr.chords[bar];
      const len = stepInBar === 0 ? dur8 * Math.min(7.4, barLen * 0.95) : dur8 * 5.2;
      const vel = stepInBar === 0 ? 0.115 : 0.068;
      ch.forEach((n, idx) => {
        const f = FREQ[n];
        if (f) this._rhodes(f, time + idx * 0.018, len, vel * (idx === 0 ? 1.15 : 0.88));
      });
    }

    // 2. Walking / Pulsing Synth Bass
    const bn = tr.bass[step % tr.bass.length];
    if (bn && FREQ[bn]) {
      this._bass(FREQ[bn], time, dur8 * 1.75, tr === TRACK_DATA.boss ? 0.25 : 0.21);
    }

    // 3. Expressive Lounge Lead Melody
    const mn = tr.mel[step % tr.mel.length];
    if (mn && FREQ[mn]) {
      this._lead(FREQ[mn], time, dur8 * 2.2, tr === TRACK_DATA.boss ? 0.11 : 0.135, tr.leadWave, tr.leadCutoff);
    }

    // 4. Sparkling Celesta / Harp Arpeggio Counter-Voice
    const an = tr.arp[step % tr.arp.length];
    if (an && FREQ[an]) {
      this._bell(FREQ[an], time, dur8 * 1.8, tr === TRACK_DATA.pack ? 0.11 : 0.062);
    }

    // 5. Brushed Jazz Drum Groove
    if (tr.kick[stepInBar]) this._kick(time, tr === TRACK_DATA.boss ? 0.26 : 0.19);
    if (tr.brush[stepInBar]) this._brush(time, tr === TRACK_DATA.boss ? 0.13 : 0.085);
    if (tr.hat[stepInBar]) this._hat(time, stepInBar % 2 === 0 ? 0.045 : 0.028);
  }

  _rhodes(freq, start, dur, vol) {
    const ctx = this.ctx;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const oBell = ctx.createOscillator();
    o1.type = 'sine'; o1.frequency.setValueAtTime(freq, start);
    o2.type = 'triangle'; o2.frequency.setValueAtTime(freq, start); o2.detune.value = 5;
    oBell.type = 'sine'; oBell.frequency.setValueAtTime(freq * 2, start);

    const gMain = ctx.createGain();
    gMain.gain.setValueAtTime(0.0008, start);
    gMain.gain.linearRampToValueAtTime(vol, start + 0.018);
    gMain.gain.exponentialRampToValueAtTime(Math.max(0.0008, vol * 0.35), start + dur * 0.55);
    gMain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

    const gBell = ctx.createGain();
    gBell.gain.setValueAtTime(vol * 0.32, start);
    gBell.gain.exponentialRampToValueAtTime(0.0008, start + Math.min(0.24, dur * 0.4));

    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(1900, start);
    fl.frequency.exponentialRampToValueAtTime(750, start + dur);

    o1.connect(gMain); o2.connect(gMain); oBell.connect(gBell);
    gMain.connect(fl); gBell.connect(fl);
    fl.connect(this.bus);
    fl.connect(this.echoIn);

    o1.start(start); o2.start(start); oBell.start(start);
    o1.stop(start + dur + 0.03); o2.stop(start + dur + 0.03); oBell.stop(start + Math.min(0.28, dur + 0.02));
  }

  _bass(freq, start, dur, vol) {
    const ctx = this.ctx;
    const sub = ctx.createOscillator();
    const body = ctx.createOscillator();
    sub.type = 'sine'; sub.frequency.setValueAtTime(freq, start);
    body.type = 'sawtooth'; body.frequency.setValueAtTime(freq, start);

    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(520, start);
    fl.frequency.exponentialRampToValueAtTime(185, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);

    sub.connect(g); body.connect(fl); fl.connect(g);
    g.connect(this.bus);
    sub.start(start); body.start(start);
    sub.stop(start + dur + 0.03); body.stop(start + dur + 0.03);
  }

  _lead(freq, start, dur, vol, wave = 'triangle', cutoff = 2000) {
    const ctx = this.ctx;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = wave; o1.frequency.setValueAtTime(freq, start);
    o2.type = 'sine'; o2.frequency.setValueAtTime(freq, start); o2.detune.value = -6;

    // Gentle retro synth vibrato
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 5.4;
    lfoG.gain.value = 3.5;
    lfo.connect(lfoG); lfoG.connect(o1.detune);

    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(cutoff, start);
    fl.frequency.exponentialRampToValueAtTime(cutoff * 0.5, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);

    o1.connect(fl); o2.connect(fl); fl.connect(g);
    g.connect(this.bus); g.connect(this.echoIn);

    lfo.start(start); o1.start(start); o2.start(start);
    lfo.stop(start + dur + 0.03); o1.stop(start + dur + 0.03); o2.stop(start + dur + 0.03);
  }

  _bell(freq, start, dur, vol) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, start);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    o.connect(g); g.connect(this.bus); g.connect(this.echoIn);
    o.start(start); o.stop(start + dur + 0.02);
  }

  _kick(start, vol) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(118, start);
    o.frequency.exponentialRampToValueAtTime(42, start + 0.11);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
    o.connect(g); g.connect(this.bus);
    o.start(start); o.stop(start + 0.15);
  }

  _brush(start, vol) {
    if (!this._noiseBuf) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.10);
    src.connect(bp); bp.connect(g); g.connect(this.bus);
    src.start(start, Math.random() * 0.25, 0.11);
  }

  _hat(start, vol) {
    if (!this._noiseBuf) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 7600;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.042);
    src.connect(hp); hp.connect(g); g.connect(this.bus);
    src.start(start, Math.random() * 0.3, 0.05);
  }

  // ===== SFX HELPERS =====
  _tone(freq, type, start, dur, vol, dest, cutoff = 3200, freqEnd = null) {
    if (!this.ctx || !dest) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const fl = this.ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = cutoff;
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), start);
    if (freqEnd !== null) o.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + dur);
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    o.connect(fl); fl.connect(g); g.connect(dest);
    o.start(start); o.stop(start + dur + 0.02);
  }

  _noise(start, dur, vol, hp = 1200) {
    if (!this.ctx || !this.sfxG) return;
    // reuse the shared noise buffer (the gain envelope does the fade) instead of building one per sound
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const fl = this.ctx.createBiquadFilter();
    fl.type = 'highpass'; fl.frequency.value = hp;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(fl); fl.connect(g); g.connect(this.sfxG);
    const span = Math.min(dur + 0.02, this._noiseBuf.duration);
    src.start(start, Math.random() * (this._noiseBuf.duration - span), span);
  }

  play(name) {
    if (!this.ctx || this.muted || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const d = this.sfxG;
    switch (name) {
      case 'hover':
        this._tone(520 + Math.random() * 90, 'sine', now, 0.025, 0.06, d, 2200);
        break;
      case 'select':
        this._noise(now, 0.04, 0.14, 1800);
        this._tone(480, 'triangle', now, 0.055, 0.2, d, 2800, 680);
        break;
      case 'deselect':
        this._tone(440, 'triangle', now, 0.045, 0.15, d, 2200, 310);
        break;
      case 'card':
        this._noise(now, 0.055, 0.18, 1400);
        this._tone(260, 'sine', now, 0.045, 0.12, d, 1800, 420);
        break;
      case 'chip': {
        const mult = Math.pow(1.06, Math.min(20, this.pitchStep++));
        this._tone(640 * mult, 'triangle', now, 0.09, 0.30, d, 3800);
        this._tone(960 * mult, 'sine', now + 0.018, 0.10, 0.20, d, 4200);
        break;
      }
      case 'mult': {
        const mult = Math.pow(1.06, Math.min(20, this.pitchStep++));
        this._tone(320 * mult, 'sawtooth', now, 0.11, 0.18, d, 1800);
        this._tone(480 * mult, 'triangle', now, 0.12, 0.28, d, 3000);
        break;
      }
      case 'xmult': {
        const mult = Math.pow(1.06, Math.min(20, this.pitchStep++));
        this._tone(220 * mult, 'sawtooth', now, 0.22, 0.22, d, 2200, 330 * mult);
        this._tone(440 * mult, 'triangle', now, 0.22, 0.32, d, 3600, 660 * mult);
        this._tone(880 * mult, 'sine', now + 0.02, 0.18, 0.18, d, 4600);
        break;
      }
      case 'retrigger':
        this._tone(740, 'square', now, 0.05, 0.10, d, 2400);
        this._tone(980, 'square', now + 0.045, 0.06, 0.10, d, 2600);
        break;
      case 'coin':
        this._tone(988, 'sine', now, 0.08, 0.28, d);
        this._tone(1319, 'sine', now + 0.05, 0.14, 0.28, d);
        break;
      case 'buy':
        [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.04, 0.12, 0.26, d));
        break;
      case 'tarot':
        [392, 494, 587, 740, 988].forEach((f, i) => this._tone(f, 'sine', now + i * 0.05, 0.24, 0.24, d, 3600));
        break;
      case 'planet':
        [294, 440, 587, 880, 1175].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.06, 0.28, 0.26, d, 4200));
        break;
      case 'shatter':
        this._noise(now, 0.22, 0.32, 3200);
        this._tone(1800, 'triangle', now, 0.14, 0.2, d, 5000, 420);
        break;
      case 'debuff':
        this._tone(160, 'sawtooth', now, 0.1, 0.16, d, 650, 110);
        break;
      case 'score_total':
        this._tone(262, 'triangle', now, 0.2, 0.3, d);
        this._tone(392, 'triangle', now + 0.05, 0.24, 0.3, d);
        this._tone(523, 'sine', now + 0.1, 0.3, 0.32, d);
        break;
      case 'win':
        [523, 659, 784, 1046, 1319, 1568].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.075, 0.34, 0.3, d));
        break;
      case 'lose':
        [330, 311, 294, 247, 196].forEach((f, i) => this._tone(f, 'sawtooth', now + i * 0.12, 0.28, 0.16, d, 1200));
        break;
      case 'reroll':
        this._noise(now, 0.14, 0.2, 1000);
        this._tone(380, 'triangle', now, 0.1, 0.18, d, 2400, 760);
        break;
      case 'spectral':
        [784, 622, 523, 415, 311].forEach((f, i) => this._tone(f, 'sine', now + i * 0.07, 0.36, 0.2, d, 3000, f * 0.985));
        this._noise(now, 0.4, 0.05, 4000);
        break;
      case 'sign': // a star coming out, and two more answering it
        [[1047, 0, 0.22], [1568, 0.09, 0.17], [2093, 0.2, 0.13]].forEach(([f, t, v]) => {
          this._tone(f, 'sine', now + t, 0.55, v, d, 6000);
          this._tone(f * 2.76, 'sine', now + t, 0.16, v * 0.22, d, 9000);
        });
        this._noise(now, 0.25, 0.03, 7000);
        break;
      case 'legend':
        [392, 523, 659, 784, 1046, 1319, 1568].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.06, 0.5, 0.24, d, 4600));
        break;
      case 'story':
        this._tone(196, 'triangle', now, 0.5, 0.22, d, 900);
        this._tone(294, 'sine', now + 0.08, 0.5, 0.18, d, 1600);
        this._tone(440, 'sine', now + 0.16, 0.6, 0.14, d, 2400);
        break;
      case 'boss_in':
        this._tone(110, 'sawtooth', now, 0.55, 0.2, d, 700, 55);
        this._noise(now, 0.3, 0.12, 300);
        [233, 277, 330].forEach((f, i) => this._tone(f, 'triangle', now + 0.12 + i * 0.09, 0.4, 0.16, d, 1500));
        break;
      case 'btn':
        this._tone(420, 'triangle', now, 0.04, 0.18, d, 2200, 360);
        break;
    }
  }
}
