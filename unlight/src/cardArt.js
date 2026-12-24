// Authentic Unlight-style Engraved Victorian SVG Card Emblems, Card Back, Sculpted Dice & Character Lore (All 77 Characters)
import { EXTRA_LORE } from './fullRosterData.js';

export const SYMBOL_SVG = {
  // Ornate Victorian Rapier / Broadsword (Crimson)
  sword: `<svg viewBox="0 0 48 48" class="sym-svg sym-sword" aria-hidden="true">
    <defs>
      <linearGradient id="gSw" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ff9aa2"/><stop offset="45%" stop-color="#c41e2e"/><stop offset="100%" stop-color="#5c0812"/>
      </linearGradient>
    </defs>
    <path d="M39 5L34 17L19 32L16 29L31 14L39 5Z" fill="url(#gSw)" stroke="#2b060a" stroke-width="1.6"/>
    <path d="M39 5L29 19L19 30" stroke="#ffe2e5" stroke-width="1.1" fill="none" opacity="0.8"/>
    <path d="M10 25L23 38L20 40L15 35L9 41L7 39L13 33L8 28Z" fill="#c89e4c" stroke="#2e1d08" stroke-width="1.4"/>
    <circle cx="8" cy="40" r="2.6" fill="#ffd978" stroke="#2e1d08" stroke-width="1.2"/>
  </svg>`,

  // Ornate Victorian Flintlock Pistol (Authentic Unlight EMERALD GREEN!)
  gun: `<svg viewBox="0 0 48 48" class="sym-svg sym-gun" aria-hidden="true">
    <defs>
      <linearGradient id="gGn" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8affc4"/><stop offset="48%" stop-color="#1c8c52"/><stop offset="100%" stop-color="#083820"/>
      </linearGradient>
    </defs>
    <path d="M8 17H39L41 21H26L23 26H16L13 36C12 39 8 40 7 37L10 25L8 22Z" fill="url(#gGn)" stroke="#062414" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M13 19H38" stroke="#d4ffe8" stroke-width="1.2" opacity="0.82"/>
    <path d="M17 26C19 29 22 29 23 26" fill="none" stroke="#d8b05c" stroke-width="1.8"/>
    <circle cx="38" cy="14" r="2.2" fill="#ffe285"/>
    <path d="M38 9V11M43 14H41M41.5 10.5L40 12" stroke="#ffe285" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`,

  // Heraldic Gothic Kite Shield (Authentic Unlight ROYAL SAPPHIRE BLUE!)
  shield: `<svg viewBox="0 0 48 48" class="sym-svg sym-shield" aria-hidden="true">
    <defs>
      <linearGradient id="gSh" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#9fe0ff"/><stop offset="48%" stop-color="#1e66bd"/><stop offset="100%" stop-color="#092550"/>
      </linearGradient>
    </defs>
    <path d="M24 5L39 11V24C39 34 32 40 24 44C16 40 9 34 9 24V11L24 5Z" fill="url(#gSh)" stroke="#061936" stroke-width="1.8"/>
    <path d="M24 9L35 13.5V23.5C35 31 30 36 24 39.5C18 36 13 31 13 23.5V13.5L24 9Z" fill="none" stroke="#e2c275" stroke-width="1.4"/>
    <path d="M24 12V36M15 21H33" stroke="#d8f2ff" stroke-width="2" opacity="0.9"/>
  </svg>`,

  // Winged Compass / Boot Emblem for Move (Amethyst)
  move: `<svg viewBox="0 0 48 48" class="sym-svg sym-move" aria-hidden="true">
    <defs>
      <linearGradient id="gMv" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e5c2ff"/><stop offset="50%" stop-color="#7c38b8"/><stop offset="100%" stop-color="#30104f"/>
      </linearGradient>
    </defs>
    <path d="M24 5L29 19L43 24L29 29L24 43L19 29L5 24L19 19Z" fill="url(#gMv)" stroke="#1b072e" stroke-width="1.6"/>
    <path d="M12 12L21 21M36 12L27 21M12 36L21 27M36 36L27 27" stroke="#f0d4ff" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="24" cy="24" r="4.5" fill="#ffe69a" stroke="#2c1242" stroke-width="1.4"/>
  </svg>`,

  // Blazing Astral Star for Special (Antique Gold)
  special: `<svg viewBox="0 0 48 48" class="sym-svg sym-special" aria-hidden="true">
    <defs>
      <linearGradient id="gSp" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff6c4"/><stop offset="48%" stop-color="#d99a26"/><stop offset="100%" stop-color="#6b4106"/>
      </linearGradient>
    </defs>
    <path d="M24 4L28.5 16.5L41 13L32.5 23.5L43 32L29.5 31.5L24 44L18.5 31.5L5 32L15.5 23.5L7 13L19.5 16.5Z" fill="url(#gSp)" stroke="#382004" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="24" cy="24" r="5" fill="#fff8d6" stroke="#7d4f0a" stroke-width="1.3"/>
  </svg>`,
};

// Ornate Gothic Rose-Window Card Back for Enemy Hidden Cards & Draw Deck
export const CARD_BACK_SVG = `<svg viewBox="0 0 60 84" class="card-back-svg" aria-hidden="true">
  <rect x="3" y="3" width="54" height="78" rx="4" fill="none" stroke="#c8a256" stroke-width="1.3"/>
  <rect x="7" y="7" width="46" height="70" rx="2" fill="none" stroke="rgba(214,178,103,0.45)" stroke-width="0.9"/>
  <circle cx="30" cy="42" r="16" fill="rgba(120,24,42,0.45)" stroke="#d6b267" stroke-width="1.2"/>
  <path d="M30 22L34 38L50 42L34 46L30 62L26 46L10 42L26 38Z" fill="rgba(214,178,103,0.75)" stroke="#240b16" stroke-width="0.9"/>
  <circle cx="30" cy="42" r="4" fill="#ffe6a0"/>
  <circle cx="13" cy="13" r="2" fill="#d6b267"/><circle cx="47" cy="13" r="2" fill="#d6b267"/>
  <circle cx="13" cy="71" r="2" fill="#d6b267"/><circle cx="47" cy="71" r="2" fill="#d6b267"/>
</svg>`;

// Sculpted Unlight Attack & Defense Die Faces (Gothic Crossed-Swords/Skull vs Heraldic Shield)
export const DIE_ATK_SVG = `<svg viewBox="0 0 32 32" class="die-svg" aria-hidden="true">
  <path d="M7 25L24 8M25 25L8 8" stroke="#5e050d" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M7 25L24 8M25 25L8 8" stroke="#fff4eb" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="16" cy="16" r="3.4" fill="#7a0a16" stroke="#ffe4c4" stroke-width="1.2"/>
</svg>`;

export const DIE_DEF_SVG = `<svg viewBox="0 0 32 32" class="die-svg" aria-hidden="true">
  <path d="M16 4L26 8.5V16.5C26 22.5 21.5 26.5 16 29C10.5 26.5 6 22.5 6 16.5V8.5L16 4Z" fill="#0d3d73" stroke="#e4f7ff" stroke-width="1.6"/>
  <path d="M16 8V25M10 15H22" stroke="#b8eeff" stroke-width="2"/>
</svg>`;

// Dark-Victorian Unlight R-Card Style Character Story Fragments (shown on the back of the full-art Character Card!)
export const CHARACTER_LORE = {
  ...EXTRA_LORE,
  albert: {
    era: '帝國曆 3389 年・北境要塞',
    archetype: '全距離戰術統帥',
    lore: '出身古老軍官世家的帝國近衛上校，總是擦拭著單片眼鏡冷靜計算每發子彈的軌跡。傳聞他在星幽界甦醒前，為了守住淪陷的帝都獨自指揮最後一列防線直到拂曉。',
  },
  valde: {
    era: '帝國曆 3374 年・黑月王城',
    archetype: '近戰重斬壓制者',
    lore: '曾被稱作「暗月黑太子」的亡國繼承人。漆黑重劍吸收了無數戰場上的怨念與鮮血，當他低垂眼眸擺出必殺架勢時，沒有人能從劍影下全身而退。',
  },
  cain: {
    era: '帝國曆 3392 年・紅蓮競技場',
    archetype: '突進連斬狂劍士',
    lore: '流連於地下決鬥場的紅髮流浪劍客，左頰的傷疤是他唯一一次敗北的紀念。信奉「先踏入對方懷中者勝」，熾烈刀光總能在電光石火間斬斷對手防線。',
  },
  lilith: {
    era: '星幽界・破碎人偶工坊',
    archetype: '殘血爆發異質人偶',
    lore: '由禁忌人偶師以雙子靈魂鑄造的瓷器少女。越是瀕臨崩毀，體內的異質星幽力便越發狂湧——對她而言，傷痕不是終點，而是最華麗的序幕。',
  },
  silas: {
    era: '帝國曆 3381 年・白銀大聖堂',
    archetype: '封印治癒聖殿騎士',
    lore: '守護導都聖光結界的白銀審判長。手持刻滿封印銘文的黃金長戟，既能以聖光治癒垂危同伴，也能在瞬息之間鎖死敵人所有秘術。',
  },
  fenrir: {
    era: '帝國曆 3386 年・雷鳴邊境軍團',
    archetype: '背水反殺蒼狼戰士',
    lore: '在邊境地獄戰場倖存下來的孤狼突擊兵。雙手覆滿帶爪鐵甲，身受重傷時反而會激發野獸般的狂嚎與驚人破壞力，是令敵軍聞風喪膽的近戰惡夢。',
  },
  raine: {
    era: '帝國曆 3390 年・霧都暗巷',
    archetype: '麻痺劇毒暗影刺客',
    lore: '穿梭於迷霧街巷的情報販與暗殺者，總掛著捉摸不定的輕笑。先以狼煙與毒牙讓獵物動彈不得，再於近身死角給出致命一記背刺。',
  },
  chrono: {
    era: '星幽界・逆轉時鐘塔',
    archetype: '因果逆轉魔導人偶',
    lore: '居住在停止轉動的巨型鐘塔中的異色瞳少年。指尖懸浮的黃金沙漏能悄悄撥動命運的齒輪，將必敗的因果反轉為勝利的預言。',
  },
  bella: {
    era: '帝國曆 3362 年・冰封靈廟',
    archetype: '全體貫穿亡靈女王',
    lore: '統御北境亡靈貴族的蒼白女王。只要她輕抬指尖，冰冷的溶魂之雨便會穿透任何堡壘，連在後方待命的人偶也難逃蝕骨寒氣。',
  },
  margaret: {
    era: '帝國曆 3378 年・異端審問鐘樓',
    archetype: '破牌處決審判修女',
    lore: '手持黃銅喪鐘的神秘黑衣修女，能以月光審判窺見對手的籌碼並將其焚毀。當鐘聲在深夜響起時，唯有空無一物的靈魂能聆聽她的末日幻影。',
  },
  dorothy: {
    era: '星幽界・畸變薔薇庭園',
    archetype: '自殘覺醒電鋸狂少女',
    lore: '誕生於禁忌人偶實驗的失控雙子之一。她沉醉於撕裂與重組的快感，越是讓自己陷入瘋狂與傷痕，手中旋轉鋸刃的破壞力便越是令人膽寒。',
  },
  archie: {
    era: '帝國曆 3355 年・邊境銀彈酒館',
    archetype: '遠距連射銀彈神槍手',
    lore: '歷經百戰的獨眼老練賞金獵人。總能以俐落翻滾拉開射距，在敵人劍尖觸及衣角之前便以連發銀彈與大地崩壞終結整場決鬥。',
  },
  marcus: {
    era: '帝國曆 3371 年・焦土戰線',
    archetype: '捨身過載魔劍士',
    lore: '將禁忌魔劍力量直接灌入己身血脈的狂暴騎士。面對堅不可摧的防線，他毫不猶豫以究極自爆燃燒生命，將敵軍陣線連根炸裂。',
  },
  pamela: {
    era: '帝國曆 3388 年・白霧森林聖域',
    archetype: '聖痕疊層白狼戰士',
    lore: '與古狼英靈締結契約的森林聖女。戰鬥越是延長，她身上閃耀的聖痕便越發璀璨，在白狼咆哮中將一切敵意碾碎。',
  },
  ada: {
    era: '帝國曆 3394 年・帝都機甲工坊',
    archetype: '重裝鐵壁機甲少女',
    lore: '身著貴族禮服與齒輪重裝外骨骼的帝國千金。既能展開幾乎無敵的絕對裝甲反彈攻擊，也能以全彈飛彈與熱熔重砲壓制戰場。',
  },
  milan: {
    era: '帝國曆 3385 年・次元觀測總部',
    archetype: '黑洞控距次元指揮官',
    lore: '總是以冷靜目光俯瞰戰局的黑衣統帥。掌中渦旋的黑洞能隨意扯動空間距離、剝奪對手手牌，並從次元裂隙傾瀉無解直傷。',
  },
  walken: {
    era: '星幽界・地下煉金解剖室',
    archetype: '全隊縫合回復狂醫',
    lore: '對人偶構造懷抱狂熱執念的怪異醫師。雖常令同伴毛骨悚然，但他的緊急縫合術卻能在絕境中讓全隊死裡逃生，再以精準解剖終結敵人。',
  },
  bruno: {
    era: '星幽界・永恆午茶宅邸',
    archetype: '停時封印白銀執事',
    lore: '侍奉導都主人的完美紳士執事。懷錶輕輕一按即可令敵人的秘術與行動凍結於時間縫隙之中，同時優雅地為我方斟滿手牌與體力。',
  },
  rosso: {
    era: '帝國曆 3391 年・紅蓮煉金塔',
    archetype: '超量負荷火焰魔導',
    lore: '為追求真理而不惜燃燒靈魂的天才紅衣煉金術師。一旦啟動「超量負荷」，灼熱煉金焰柱將以毀天滅地之勢瞬間蒸發敵方防線。',
  },
  stacia: {
    era: '星幽界・生鏽鐵門的彼端',
    archetype: '紅瞳巨剪終焉處刑人',
    lore: '佇立於巨大生鏽鐵門前的黑髮紅瞳女僕，總是帶著溫柔卻令人不寒而慄的微笑。當她輕聲宣告「鐵門開啟」並揮下比身軀更龐大的銀紅巨剪，一切命運都將在殺戮之蕾中迎來終結。',
  },
};

export function renderReqPips(skill) {
  const phaseMap = {
    move: { txt: '移', cls: 'ph-move' },
    atk:  { txt: '攻', cls: 'ph-atk' },
    def:  { txt: '防', cls: 'ph-def' },
  };
  const ph = phaseMap[skill.phase] || phaseMap.atk;
  const rngTxt = skill.ranges.length === 3 ? '全' : skill.ranges.map((r) => (r === 'close' ? '近' : r === 'mid' ? '中' : '遠')).join('');
  const reqBadges = Object.entries(skill.req)
    .map(([type, val]) => `<span class="req-pip req-${type}">${SYMBOL_SVG[type]}<b>${val}↑</b></span>`)
    .join('');
  return `<span class="ph-badge ${ph.cls}">${ph.txt}</span><span class="rng-pip">${rngTxt}</span>${reqBadges}`;
}
