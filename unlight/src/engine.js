// Unlight Tribute Core Engine — Pure Turn-Based 3-Range Double-Sided Action Card, Exclusive Weapon & Dice Clash Logic
import { CHAR_MAP, CHARACTERS, QUESTS, RANGES, STATUS_INFO, createActionDeck, resolveCharLevel, getCharCardSwf } from './data.js';
import { WEAPON_MAP } from './worldData.js';

const RANGE_ORDER = ['close', 'mid', 'long'];

function shuffle(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function activeFace(card) {
  return card.flipped ? card.bottom : card.top;
}

export function summarizeCards(cards) {
  const sums = { sword: 0, gun: 0, shield: 0, move: 0, special: 0 };
  const counts = { sword: 0, gun: 0, shield: 0, move: 0, special: 0 };
  for (const c of cards) {
    const f = activeFace(c);
    sums[f.type] += f.val;
    counts[f.type] += 1;
  }
  return { sums, counts };
}

export function canTriggerSkill(skill, charState, phase, range, sums) {
  if (skill.phase !== phase) return false;
  if (!skill.ranges.includes(range)) return false;
  if (charState.statuses.seal && charState.statuses.seal.turns > 0) return false;
  if (skill.cond && !skill.cond(charState)) return false;
  for (const [type, minVal] of Object.entries(skill.req)) {
    if ((sums[type] || 0) < minVal) return false;
  }
  return true;
}

function getWeaponStat(ch, phase, range) {
  const w = ch?.weapon;
  if (!w) return 0;
  if (phase === 'move') return w.movBonus || 0;
  if (phase === 'atk') return range === 'close' ? (w.closeAtk || 0) : (w.longAtk || 0);
  if (phase === 'def') return range === 'close' ? (w.closeDef || 0) : (w.longDef || 0);
  return 0;
}

function makeFighter(charId, hpBonus = 0, boost = false, opts = {}) {
  const tpl = CHAR_MAP[charId] || CHARACTERS[0];
  const rareTier = Math.max(0, Math.min(5, opts.rareTier || 0));
  const rawWp = opts.weaponId ? WEAPON_MAP[opts.weaponId] : null;
  const weapon = rawWp && (!rawWp.exclusiveFor || rawWp.exclusiveFor === tpl.id) ? rawWp : null;

  const tierHp = Math.ceil(rareTier / 2);
  const tierAtk = Math.floor((rareTier + 1) / 2);
  const tierDef = Math.floor(rareTier / 2);
  const wpHp = weapon?.hpBonus || 0;

  const maxHp = Math.max(5, tpl.maxHp + hpBonus + tierHp + wpHp);
  const rawLevel = opts.cardLevel || (boost ? 'R5' : (rareTier > 0 ? `R${rareTier}` : tpl.level));
  const cardLevel = resolveCharLevel(tpl, rawLevel);
  const level = cardLevel === 'N1' ? '復活' : cardLevel;
  return {
    id: tpl.id,
    name: tpl.name,
    enName: tpl.enName,
    title: tpl.title,
    level,
    cardLevel,
    rareTier,
    weapon,
    maxHp,
    hp: maxHp,
    atk: tpl.atk + (boost ? 1 : 0) + tierAtk,
    def: tpl.def + (boost ? 1 : 0) + tierDef,
    accent: tpl.accent,
    officialNo: tpl.officialNo,
    portrait: tpl.portrait,
    officialCard: getCharCardSwf(tpl, cardLevel) || tpl.officialCard,
    officialStand: tpl.officialStand,
    officialCutins: tpl.officialCutins,
    quote: tpl.quote,
    skills: tpl.skills,
    statuses: {}, // { [key]: { turns, val } }
    alive: true,
  };
}

export class UnlightEngine {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.turn = 0;
    this.maxTurns = 18;
    this.range = 'mid'; // close | mid | long
    this.phase = 'idle'; // idle | move | atk | def | clash | need_switch | ended
    this.firstSide = 'player';
    this.half = 1; // 1 = first mover attacks, 2 = second mover attacks
    this.winner = null;
    this.quest = null;
    this.aiSmart = 0.65;

    this.deck = [];
    this.discard = [];
    this.log = [];

    this.sides = {
      player: { team: [], activeIdx: 0, hand: [], table: [], intent: 'stay', switchTarget: null },
      enemy:  { team: [], activeIdx: 0, hand: [], table: [], intent: 'stay', switchTarget: null },
    };
    this.pendingAttack = null; // saved when enemy attacks before player defends
    this.lastMoveResult = null;
    this.lastClash = null;
  }

  startMatch(playerIds, questOrEnemyIds = 'q1', playerLoadout = {}) {
    this.reset();
    let enemyIds;
    let hpBonus = 0;
    let boost = false;
    if (typeof questOrEnemyIds === 'string') {
      const q = QUESTS.find((x) => x.id === questOrEnemyIds) || QUESTS[0];
      this.quest = q;
      enemyIds = q.enemies;
      hpBonus = q.hpBonus || 0;
      boost = !!q.bossBoost;
      this.aiSmart = q.aiSmart || 0.65;
    } else if (questOrEnemyIds && typeof questOrEnemyIds === 'object' && !Array.isArray(questOrEnemyIds) && Array.isArray(questOrEnemyIds.enemies)) {
      this.quest = questOrEnemyIds;
      enemyIds = questOrEnemyIds.enemies;
      hpBonus = questOrEnemyIds.hpBonus || 0;
      boost = !!questOrEnemyIds.bossBoost;
      this.aiSmart = questOrEnemyIds.aiSmart || 0.65;
    } else if (Array.isArray(questOrEnemyIds) && questOrEnemyIds.length) {
      this.quest = { id: 'free', num: 'EX', name: '自由 3v3 決鬥', sub: '雙人偶師對決', difficulty: '★★★☆☆', aiSmart: 0.72 };
      enemyIds = questOrEnemyIds;
      this.aiSmart = 0.72;
    } else {
      const pool = shuffle(CHARACTERS.map((c) => c.id), this.rng);
      enemyIds = pool.slice(0, 3);
      this.quest = { id: 'free', num: 'EX', name: '自由 3v3 決鬥', sub: '隨機人偶師對決', difficulty: '★★★☆☆', aiSmart: 0.72 };
      this.aiSmart = 0.72;
    }

    const eqMap = playerLoadout?.equippedWeapons || {};
    const rareMap = playerLoadout?.rareTiers || {};
    const lvMap = playerLoadout?.selectedLevels || {};
    const enemyLv = this.quest?.enemyLevel || (boost ? 'R5' : 'L5');
    const pIds = (playerIds && playerIds.length ? playerIds : ['albert', 'valde', 'silas']).slice(0, 3);
    this.sides.player.team = pIds.map((id) => makeFighter(id, 0, false, {
      weaponId: eqMap[id],
      rareTier: rareMap[id] || 0,
      cardLevel: lvMap[id] || (rareMap[id] > 0 ? `R${rareMap[id]}` : 'L5'),
    }));
    this.sides.enemy.team = enemyIds.slice(0, 3).map((id) => makeFighter(id, hpBonus, boost, {
      weaponId: boost ? `wp_${id}` : null,
      cardLevel: enemyLv,
    }));

    this.deck = shuffle(createActionDeck(), this.rng);
    this.discard = [];
    this.range = 'mid';
    this.turn = 0;

    // Classic opening hand of 5 double-sided cards each!
    this._draw('player', 5);
    this._draw('enemy', 5);
    this._log(`決鬥開始！「${this.quest.name}」— 初始距離：中距離`);
    this._beginTurn();
    return this.getSnapshot();
  }

  activeChar(side) {
    const s = this.sides[side];
    return s.team[s.activeIdx] || null;
  }

  otherSide(side) {
    return side === 'player' ? 'enemy' : 'player';
  }

  _log(msg, tone = 'info') {
    this.log.unshift({ turn: this.turn, msg, tone });
    if (this.log.length > 40) this.log.pop();
  }

  _draw(side, count) {
    const s = this.sides[side];
    let drawn = 0;
    for (let i = 0; i < count; i++) {
      if (s.hand.length >= 8) break;
      if (this.deck.length === 0) {
        if (this.discard.length === 0) break;
        this.deck = shuffle(this.discard.map((c) => ({ ...c, flipped: false })), this.rng);
        this.discard = [];
        this._log('行動牌組重洗完成！');
      }
      const card = this.deck.pop();
      if (card) { s.hand.push(card); drawn++; }
    }
    return drawn;
  }

  _discardTable(side) {
    const s = this.sides[side];
    while (s.table.length) this.discard.push(s.table.pop());
  }

  _beginTurn() {
    if (this.turn >= this.maxTurns) {
      this._finishByHp();
      return;
    }
    this.turn++;
    // Draw 3 cards from turn 2 onward so both sides always have tactical flip & skill combos
    if (this.turn > 1) {
      this._draw('player', 3);
      this._draw('enemy', 3);
    }
    this.sides.player.intent = 'stay';
    this.sides.player.switchTarget = null;
    this.sides.enemy.intent = 'stay';
    this.sides.enemy.switchTarget = null;
    this.pendingAttack = null;
    this.lastClash = null;
    this.phase = 'move';
    this._log(`━━ 第 ${this.turn} 回合：移動階段（目前：${RANGES[this.range].label}）━━`, 'phase');
  }

  // ===== PLAYER HAND / TABLE INTERACTION =====
  toggleCard(uid) {
    if (!['move', 'atk', 'def'].includes(this.phase)) return false;
    const s = this.sides.player;
    const hi = s.hand.findIndex((c) => c.uid === uid);
    if (hi >= 0) {
      const [card] = s.hand.splice(hi, 1);
      s.table.push(card);
      return true;
    }
    const ti = s.table.findIndex((c) => c.uid === uid);
    if (ti >= 0) {
      const [card] = s.table.splice(ti, 1);
      s.hand.push(card);
      return true;
    }
    return false;
  }

  flipCard(uid) {
    if (!['move', 'atk', 'def'].includes(this.phase)) return false;
    const s = this.sides.player;
    const card = s.hand.find((c) => c.uid === uid) || s.table.find((c) => c.uid === uid);
    if (!card) return false;
    card.flipped = !card.flipped;
    return true;
  }

  clearTable() {
    if (!['move', 'atk', 'def'].includes(this.phase)) return;
    const s = this.sides.player;
    while (s.table.length) s.hand.push(s.table.pop());
  }

  setMoveIntent(intent, switchTarget = null) {
    if (this.phase !== 'move') return;
    this.sides.player.intent = intent;
    this.sides.player.switchTarget = intent === 'switch' ? switchTarget : null;
  }

  // Live preview of player's (or enemy's) current table stats & highlighted triggerable skills!
  previewSide(side, phaseOverride = null) {
    const phase = phaseOverride || this.phase;
    const ch = this.activeChar(side);
    const s = this.sides[side];
    const { sums, counts } = summarizeCards(s.table);
    const triggered = ch ? ch.skills.filter((sk) => canTriggerSkill(sk, ch, phase, this.range, sums)) : [];

    // Dry-run skill preview bonuses (without mutating game state)
    const dry = this._makeSkillCtx(side, counts, true);
    for (const sk of triggered) sk.apply(dry);

    let base = 0;
    let cardSum = 0;
    let statLabel = 'MOV';
    let statusMod = 0;
    const wpMod = getWeaponStat(ch, phase, this.range);
    if (phase === 'move') {
      statLabel = 'MOV';
      cardSum = sums.move;
      statusMod = (ch?.statuses.movUp?.val || 0) - (ch?.statuses.paralyze ? 2 : 0);
      base = 0;
      return { statLabel, total: Math.max(0, base + cardSum + statusMod + dry.movBonus + wpMod), base, cardSum, skillBonus: dry.movBonus, wpMod, statusMod, sums, triggered };
    }
    if (phase === 'atk') {
      statLabel = 'ATK';
      const wType = RANGES[this.range].weapon;
      cardSum = sums[wType];
      base = ch ? ch.atk : 0;
      statusMod = ch?.statuses.atkUp?.val || 0;
      const active = cardSum > 0 || triggered.length > 0;
      const total = active ? Math.max(1, base + cardSum + statusMod + dry.atkBonus + wpMod) : 0;
      return { statLabel, total, active, base, cardSum, skillBonus: dry.atkBonus, wpMod, statusMod, sums, triggered, wType };
    }
    if (phase === 'def') {
      statLabel = 'DEF';
      cardSum = sums.shield;
      base = ch ? ch.def : 0;
      statusMod = (ch?.statuses.defUp?.val || 0) - (ch?.statuses.defDown?.val || 0);
      const total = Math.max(0, base + cardSum + statusMod + dry.defBonus + wpMod);
      return { statLabel, total, base, cardSum, skillBonus: dry.defBonus, wpMod, statusMod, sums, triggered };
    }
    return { statLabel: '', total: 0, base: 0, cardSum: 0, skillBonus: 0, wpMod: 0, statusMod: 0, sums, triggered: [] };
  }

  _makeSkillCtx(side, counts, dryRun = false) {
    const opp = this.otherSide(side);
    const self = this.activeChar(side);
    const enemy = this.activeChar(opp);
    const events = [];
    const ctx = {
      self, enemy, counts,
      atkBonus: 0, defBonus: 0, movBonus: 0, enemyDefBonus: 0,
      forceInit: false, forceRange: null, pushBackAfterDef: false,
      lifesteal: 0, thornCounter: 0, thornHeal: 0, alwaysCounter: 0,
      directDmgOut: 0, directAllOut: 0,
      events,
      drawCards: (n) => {
        if (dryRun) return;
        const got = this._draw(side, n);
        if (got > 0) events.push(`${self.name} 抽了 ${got} 張牌`);
      },
      discardEnemy: (n) => {
        if (dryRun) return;
        const eh = this.sides[opp].hand;
        let rem = 0;
        for (let i = 0; i < n && eh.length > 0; i++) {
          const idx = Math.floor(this.rng() * eh.length);
          this.discard.push(eh.splice(idx, 1)[0]);
          rem++;
        }
        if (rem > 0) events.push(`破壞了對手 ${rem} 張手牌`);
      },
      healSelf: (n) => {
        if (dryRun || !self.alive) return;
        const before = self.hp;
        self.hp = Math.min(self.maxHp, self.hp + n);
        const diff = self.hp - before;
        if (diff > 0) events.push(`${self.name} 回復了 ${diff} HP`);
      },
      healTeam: (n) => {
        if (dryRun) return;
        let total = 0;
        for (const m of this.sides[side].team) {
          if (!m.alive) continue;
          const b = m.hp;
          m.hp = Math.min(m.maxHp, m.hp + n);
          total += m.hp - b;
        }
        if (total > 0) events.push(`全隊縫合回復共 ${total} HP！`);
      },
      cleanseSelf: () => {
        if (dryRun) return;
        for (const k of Object.keys(self.statuses)) {
          if (!STATUS_INFO[k]?.good) delete self.statuses[k];
        }
        events.push(`${self.name} 淨化了所有負面狀態`);
      },
      stripEnemyDefBuff: () => {
        if (dryRun || !enemy) return false;
        if (enemy.statuses.defUp) {
          delete enemy.statuses.defUp;
          events.push(`破除了 ${enemy.name} 的防禦強化！`);
          return true;
        }
        return false;
      },
      selfDamage: (n, nonLethal = true) => {
        if (dryRun || !self.alive) return;
        const minHp = nonLethal ? 1 : 0;
        const next = Math.max(minHp, self.hp - n);
        const lost = self.hp - next;
        self.hp = next;
        if (lost > 0) events.push(`${self.name} 自損 ${lost} HP`);
      },
      directDamage: (n) => {
        ctx.directDmgOut += n;
        if (dryRun) return;
        events.push(`直傷貫穿 ${n} 點！`);
      },
      directDamageAll: (n) => {
        ctx.directAllOut += n;
        if (dryRun) return;
        events.push(`全體貫穿直傷 ${n} 點！`);
      },
      addSelfStatus: (k, turns, val = 1) => {
        if (dryRun) return;
        self.statuses[k] = { turns, val };
        events.push(`${self.name} 獲得「${STATUS_INFO[k]?.name || k}」`);
      },
      addEnemyStatus: (k, turns, val = 1) => {
        if (dryRun || !enemy) return;
        enemy.statuses[k] = { turns, val };
        events.push(`${enemy.name} 陷入「${STATUS_INFO[k]?.name || k}」！`);
      },
      enemyHasDebuff: () => {
        if (!enemy) return false;
        return Object.keys(enemy.statuses).some((k) => !STATUS_INFO[k]?.good && enemy.statuses[k].turns > 0);
      },
      selfHasBuff: () => {
        if (!self) return false;
        return Object.keys(self.statuses).some((k) => STATUS_INFO[k]?.good && self.statuses[k].turns > 0);
      },
      selfStatusCount: () => Object.values(self?.statuses || {}).filter((v) => v && v.turns > 0).length,
      enemyHandCount: () => this.sides[opp].hand.length,
    };
    return ctx;
  }

  // ===== PHASE 1: MOVE RESOLUTION =====
  commitMove(intent = null, switchTarget = null) {
    if (this.phase !== 'move') return null;
    const ps = this.sides.player;
    if (intent) { ps.intent = intent; ps.switchTarget = switchTarget; }

    // AI decides move cards & direction
    this._aiChooseMove();

    const es = this.sides.enemy;
    const pChar = this.activeChar('player');
    const eChar = this.activeChar('enemy');

    // Execute switches immediately if chosen
    let pSwitched = false, eSwitched = false;
    if (ps.intent === 'switch' && ps.switchTarget !== null && ps.team[ps.switchTarget]?.alive && ps.switchTarget !== ps.activeIdx) {
      ps.activeIdx = ps.switchTarget;
      pSwitched = true;
      this._log(`我方切換角色：「${this.activeChar('player').name}」上場！`, 'move');
    }
    if (es.intent === 'switch' && es.switchTarget !== null && es.team[es.switchTarget]?.alive && es.switchTarget !== es.activeIdx) {
      es.activeIdx = es.switchTarget;
      eSwitched = true;
      this._log(`敵方切換角色：「${this.activeChar('enemy').name}」上場！`, 'move');
    }

    const pAct = this.activeChar('player');
    const eAct = this.activeChar('enemy');

    const pSum = summarizeCards(ps.table);
    const eSum = summarizeCards(es.table);

    const pSkills = pSwitched ? [] : pAct.skills.filter((sk) => canTriggerSkill(sk, pAct, 'move', this.range, pSum.sums));
    const eSkills = eSwitched ? [] : eAct.skills.filter((sk) => canTriggerSkill(sk, eAct, 'move', this.range, eSum.sums));

    const pCtx = this._makeSkillCtx('player', pSum.counts, false);
    const eCtx = this._makeSkillCtx('enemy', eSum.counts, false);
    for (const sk of pSkills) sk.apply(pCtx);
    for (const sk of eSkills) sk.apply(eCtx);

    // Apply any Move-Phase direct or AoE damage (e.g. Bella's Soul-Melt Rain, Margaret's Hell Bell)
    const applyMoveDmg = (ctx, targetSide) => {
      if (ctx.directDmgOut > 0) this._applyDamage(targetSide, ctx.directDmgOut, '移動技直傷');
      if (ctx.directAllOut > 0) this._applyTeamDirectDamage(targetSide, ctx.directAllOut, '全體直傷');
    };
    applyMoveDmg(pCtx, 'enemy');
    applyMoveDmg(eCtx, 'player');

    const pMov = pSwitched ? 0 : Math.max(0, pSum.sums.move + (pAct.statuses.movUp?.val || 0) - (pAct.statuses.paralyze ? 2 : 0) + pCtx.movBonus + getWeaponStat(pAct, 'move', this.range));
    const eMov = eSwitched ? 0 : Math.max(0, eSum.sums.move + (eAct.statuses.movUp?.val || 0) - (eAct.statuses.paralyze ? 2 : 0) + eCtx.movBonus + getWeaponStat(eAct, 'move', this.range));

    // Determine Initiative Winner
    if (pCtx.forceInit && !eCtx.forceInit) this.firstSide = 'player';
    else if (eCtx.forceInit && !pCtx.forceInit) this.firstSide = 'enemy';
    else if (pMov > eMov) this.firstSide = 'player';
    else if (eMov > pMov) this.firstSide = 'enemy';
    else this.firstSide = this.rng() < 0.52 ? 'player' : 'enemy';

    const prevRange = this.range;
    // Apply distance shift from initiative winner (or forceRange skill)
    const winnerIntent = this.sides[this.firstSide].intent;
    const idx = RANGE_ORDER.indexOf(this.range);
    if (pCtx.forceRange && this.firstSide === 'player') {
      this.range = pCtx.forceRange;
    } else if (eCtx.forceRange && this.firstSide === 'enemy') {
      this.range = eCtx.forceRange;
    } else if (pCtx.forceRange && !eCtx.forceRange) {
      this.range = pCtx.forceRange;
    } else if (eCtx.forceRange && !pCtx.forceRange) {
      this.range = eCtx.forceRange;
    } else if (winnerIntent === 'forward') {
      this.range = RANGE_ORDER[Math.max(0, idx - 1)];
    } else if (winnerIntent === 'back') {
      this.range = RANGE_ORDER[Math.min(2, idx + 1)];
    }

    const pUsed = ps.table.map((c) => ({ ...activeFace(c) }));
    const eUsed = es.table.map((c) => ({ ...activeFace(c) }));
    this._discardTable('player');
    this._discardTable('enemy');

    const moveRes = {
      pMov, eMov, pIntent: ps.intent, eIntent: es.intent,
      pUsed, eUsed,
      firstSide: this.firstSide,
      prevRange, nextRange: this.range,
      pSkills: pSkills.map((sk) => ({ side: 'player', char: pAct, skill: sk })),
      eSkills: eSkills.map((sk) => ({ side: 'enemy', char: eAct, skill: sk })),
      notes: [...pCtx.events, ...eCtx.events],
    };
    this.lastMoveResult = moveRes;

    const firstTxt = this.firstSide === 'player' ? '我方奪得先攻！' : '敵方奪得先攻！';
    this._log(`移動結果：我方 MOV ${pMov} vs 敵方 MOV ${eMov} → ${firstTxt}（${RANGES[this.range].label}）`, 'move');
    for (const sk of pSkills) this._log(`★ 我方發動移動技【${sk.name}】！`, 'skill');
    for (const sk of eSkills) this._log(`★ 敵方發動移動技【${sk.name}】！`, 'skill');

    // Handle any KO caused by Move-Phase AoE/direct damage before entering Combat!
    if (this._checkTeamWipe()) {
      void pChar; void eChar;
      return moveRes;
    }
    if (!this.activeChar('enemy')?.alive) {
      const nIdx = this.sides.enemy.team.findIndex((c) => c.alive);
      if (nIdx >= 0) this.sides.enemy.activeIdx = nIdx;
    }
    if (!this.activeChar('player')?.alive) {
      const alive = this.sides.player.team.map((c, i) => (c.alive ? i : -1)).filter((i) => i >= 0);
      if (alive.length === 1) this.sides.player.activeIdx = alive[0];
      else if (alive.length > 1) { this.phase = 'need_switch'; void pChar; void eChar; return moveRes; }
    }

    // Enter Half 1 of Combat!
    this.half = 1;
    this._enterCombatHalf();
    void pChar; void eChar;
    return moveRes;
  }

  _enterCombatHalf() {
    const attacker = this.half === 1 ? this.firstSide : this.otherSide(this.firstSide);
    if (attacker === 'player') {
      this.pendingAttack = null;
      this.phase = 'atk';
      this._log(`⚔ 我方攻擊階段（${RANGES[this.range].label}・需出「${RANGES[this.range].weapon === 'sword' ? '劍' : '槍'}」卡）`, 'phase');
    } else {
      // Enemy prepares attack cards immediately, then waits for player's Defense Phase!
      this._aiChooseAttack();
      this.pendingAttack = { side: 'enemy', count: this.sides.enemy.table.length };
      this.phase = 'def';
      this._log(`⛨ 敵方發起攻擊（出牌 ${this.sides.enemy.table.length} 張）！請我方配置防禦「盾」卡與防禦技！`, 'phase');
    }
  }

  // ===== PHASE 2 & 3: COMMIT ATTACK / DEFENSE -> DICE CLASH =====
  commitCombat() {
    if (this.phase === 'atk') {
      // Player is attacking -> AI immediately chooses Defense cards -> Dice Clash!
      this._aiChooseDefense();
      return this._resolveClash('player', 'enemy');
    }
    if (this.phase === 'def') {
      // Enemy already placed Attack cards -> Player just committed Defense cards -> Dice Clash!
      return this._resolveClash('enemy', 'player');
    }
    return null;
  }

  _rollDice(count, hitFaces = 2) {
    // Classic Unlight 6-sided clash dice: Attack dice hit on 3/6 (1..3), Defense dice block on 2/6 (1..2)!
    const dice = [];
    let hits = 0;
    for (let i = 0; i < count; i++) {
      const face = Math.floor(this.rng() * 6) + 1;
      const success = face <= hitFaces;
      if (success) hits++;
      dice.push({ face, success });
    }
    return { dice, hits };
  }

  _applyTeamDirectDamage(side, amount, cause = '全體直傷') {
    if (amount <= 0) return;
    const s = this.sides[side];
    for (const ch of s.team) {
      if (!ch.alive) continue;
      let next = ch.hp - amount;
      if (next <= 0 && ch.statuses.undying && ch.statuses.undying.turns > 0) next = 1;
      ch.hp = Math.max(0, next);
      if (ch.hp <= 0) {
        ch.alive = false;
        this._log(`☠ ${ch.name} 受到 ${cause} 陣亡！`, 'ko');
      }
    }
  }

  _applyDamage(side, amount, cause = '攻擊') {
    const ch = this.activeChar(side);
    if (!ch || !ch.alive || amount <= 0) return { dealt: 0, ko: false };
    let nextHp = ch.hp - amount;
    let savedByUndying = false;
    if (nextHp <= 0 && ch.statuses.undying && ch.statuses.undying.turns > 0) {
      nextHp = 1;
      savedByUndying = true;
    }
    const dealt = Math.max(0, ch.hp - Math.max(0, nextHp));
    ch.hp = Math.max(0, nextHp);
    const ko = ch.hp <= 0;
    if (ko) {
      ch.alive = false;
      this._log(`☠ ${ch.name} 受到 ${cause} ${dealt} 點傷害，陣亡！`, 'ko');
    } else if (savedByUndying) {
      this._log(`★ ${ch.name} 的「不死人偶」發動，以 1 HP 撐住致命一擊！`, 'skill');
    }
    return { dealt, ko, savedByUndying };
  }

  _resolveClash(atkSide, defSide) {
    const atkChar = this.activeChar(atkSide);
    const defChar = this.activeChar(defSide);
    const atkS = this.sides[atkSide];
    const defS = this.sides[defSide];

    const aSum = summarizeCards(atkS.table);
    const dSum = summarizeCards(defS.table);

    const aSkills = atkChar.skills.filter((sk) => canTriggerSkill(sk, atkChar, 'atk', this.range, aSum.sums));
    const dSkills = defChar.skills.filter((sk) => canTriggerSkill(sk, defChar, 'def', this.range, dSum.sums));

    const aCtx = this._makeSkillCtx(atkSide, aSum.counts, false);
    const dCtx = this._makeSkillCtx(defSide, dSum.counts, false);

    for (const sk of aSkills) sk.apply(aCtx);
    for (const sk of dSkills) sk.apply(dCtx);

    const wType = RANGES[this.range].weapon;
    const validAtkCardSum = aSum.sums[wType];
    const attackActive = validAtkCardSum > 0 || aSkills.length > 0;

    const atkWpBonus = getWeaponStat(atkChar, 'atk', this.range);
    const defWpBonus = getWeaponStat(defChar, 'def', this.range);
    const atkTotal = attackActive
      ? Math.max(1, atkChar.atk + validAtkCardSum + (atkChar.statuses.atkUp?.val || 0) + aCtx.atkBonus + atkWpBonus)
      : 0;
    const defTotal = Math.max(
      0,
      defChar.def + dSum.sums.shield + (defChar.statuses.defUp?.val || 0) - (defChar.statuses.defDown?.val || 0) + dCtx.defBonus + aCtx.enemyDefBonus + defWpBonus,
    );
    if (attackActive && atkChar.weapon?.directBonus) {
      aCtx.directDmgOut += atkChar.weapon.directBonus;
      aCtx.events.push(`專武「${atkChar.weapon.name}」直傷 +${atkChar.weapon.directBonus}`);
    }

    const atkUsed = atkS.table.map((c) => ({ ...activeFace(c) }));
    const defUsed = defS.table.map((c) => ({ ...activeFace(c) }));
    this._discardTable(atkSide);
    this._discardTable(defSide);

    // Direct skill damage first (e.g. Lilith's Flying Knives / Cain's Overlord / Chrono's Fate Steal)
    let directDealt = 0;
    let defKo = false;
    if (aCtx.directDmgOut > 0 && defChar.alive) {
      const r = this._applyDamage(defSide, aCtx.directDmgOut, '技能直傷');
      directDealt = r.dealt;
      defKo = r.ko;
    }

    // Roll Attack Dice vs Defense Dice!
    let atkRoll = { dice: [], hits: 0 };
    let defRoll = { dice: [], hits: 0 };
    let diceDmg = 0;
    let lifestealHeal = 0;
    let counterDmg = 0;
    let atkKo = false;

    if (attackActive && defChar.alive) {
      atkRoll = this._rollDice(atkTotal, 3);
      defRoll = this._rollDice(defTotal, 2);
      const rawNet = Math.max(0, atkRoll.hits - defRoll.hits);
      if (rawNet > 0) {
        const r = this._applyDamage(defSide, rawNet, '擲骰斬擊');
        diceDmg = r.dealt;
        defKo = r.ko;
        if (aCtx.lifesteal > 0 && diceDmg > 0 && atkChar.alive) {
          const h = Math.max(1, Math.floor(diceDmg * aCtx.lifesteal));
          const b4 = atkChar.hp;
          atkChar.hp = Math.min(atkChar.maxHp, atkChar.hp + h);
          lifestealHeal = atkChar.hp - b4;
        }
      }
      // Counter-damage skills (Albert's Thorn Forest / Cain's Counter / Stacia's End of Fate!)
      const fullBlock = rawNet === 0;
      const counterAmt = (fullBlock ? dCtx.thornCounter : 0) + dCtx.alwaysCounter;
      if (counterAmt > 0 && atkChar.alive) {
        const rc = this._applyDamage(atkSide, counterAmt, '防禦反擊');
        counterDmg = rc.dealt;
        atkKo = rc.ko;
      }
      if (fullBlock && dCtx.thornHeal > 0 && defChar.alive) {
        defChar.hp = Math.min(defChar.maxHp, defChar.hp + dCtx.thornHeal);
      }
      if (dCtx.pushBackAfterDef && defChar.alive) {
        const ri = RANGE_ORDER.indexOf(this.range);
        if (ri < 2) {
          this.range = RANGE_ORDER[ri + 1];
          dCtx.events.push(`防禦翻滾拉開至 ${RANGES[this.range].label}！`);
        }
      }
      if (dCtx.forceRange && defChar.alive) {
        this.range = dCtx.forceRange;
        dCtx.events.push(`強制切換距離至 ${RANGES[this.range].label}！`);
      }
    }

    const totalDmgToDef = directDealt + diceDmg;
    if (!attackActive) {
      this._log(`${atkChar.name} 放棄攻擊（未打出有效${wType === 'sword' ? '劍' : '槍'}卡）。`, 'info');
    } else {
      this._log(
        `⚔ ${atkChar.name} (ATK ${atkTotal}→${atkRoll.hits}命中) vs ⛨ ${defChar.name} (DEF ${defTotal}→${defRoll.hits}防禦) ⇒ 造成 ${totalDmgToDef} 點傷害！`,
        totalDmgToDef > 0 ? 'hit' : 'block',
      );
    }
    for (const sk of aSkills) this._log(`★ ${atkChar.name} 發動【${sk.name}】！`, 'skill');
    for (const sk of dSkills) this._log(`★ ${defChar.name} 發動【${sk.name}】！`, 'skill');
    if (counterDmg > 0) this._log(`⚡ ${defChar.name} 反擊造成 ${counterDmg} 點直傷！`, 'hit');
    if (lifestealHeal > 0) this._log(`♥ ${atkChar.name} 吸收了 ${lifestealHeal} 點生命！`, 'skill');

    this.lastClash = {
      atkSide, defSide, atkChar, defChar,
      attackActive, atkTotal, defTotal,
      atkDice: atkRoll.dice, defDice: defRoll.dice,
      atkHits: atkRoll.hits, defBlocks: defRoll.hits,
      directDealt, diceDmg, totalDmgToDef, lifestealHeal, counterDmg,
      atkKo, defKo,
      atkUsed, defUsed,
      triggeredSkills: [
        ...aSkills.map((sk) => ({ side: atkSide, char: atkChar, skill: sk })),
        ...dSkills.map((sk) => ({ side: defSide, char: defChar, skill: sk })),
      ],
      notes: [...aCtx.events, ...dCtx.events],
    };

    this.phase = 'clash';
    return this.lastClash;
  }

  // Called by UI right after the dice clash animation finishes
  advanceAfterClash() {
    if (this.phase !== 'clash') return this.getSnapshot();
    const lc = this.lastClash;

    // Check immediate team wipe
    if (this._checkTeamWipe()) return this.getSnapshot();

    // Auto-replace KO'd enemy immediately
    const enemyNeeds = !this.activeChar('enemy')?.alive;
    const playerNeeds = !this.activeChar('player')?.alive;
    if (enemyNeeds) {
      const nextIdx = this.sides.enemy.team.findIndex((c) => c.alive);
      if (nextIdx >= 0) {
        this.sides.enemy.activeIdx = nextIdx;
        this._log(`敵方替補「${this.activeChar('enemy').name}」投入戰場！`, 'move');
      }
    }
    if (playerNeeds) {
      const alive = this.sides.player.team.map((c, i) => (c.alive ? i : -1)).filter((i) => i >= 0);
      if (alive.length === 1) {
        this.sides.player.activeIdx = alive[0];
        this._log(`我方最後戰力「${this.activeChar('player').name}」挺身而出！`, 'move');
      } else if (alive.length > 1) {
        this.phase = 'need_switch';
        return this.getSnapshot();
      }
    }

    // If someone was KO'd in Half 1, skip Half 2 and start a fresh turn (classic Unlight rule!)
    const anyKo = lc && (lc.atkKo || lc.defKo);
    if (this.half === 1 && !anyKo) {
      this.half = 2;
      this._enterCombatHalf();
    } else {
      this._endOfTurnTick();
    }
    return this.getSnapshot();
  }

  chooseReplacement(teamIdx) {
    if (this.phase !== 'need_switch') return false;
    const s = this.sides.player;
    if (!s.team[teamIdx] || !s.team[teamIdx].alive) return false;
    s.activeIdx = teamIdx;
    this._log(`我方替補「${s.team[teamIdx].name}」登場！`, 'move');
    this._endOfTurnTick();
    return true;
  }

  _endOfTurnTick() {
    // Tick Poison / Burn damage & decrement all status durations
    for (const side of ['player', 'enemy']) {
      const ch = this.activeChar(side);
      if (!ch || !ch.alive) continue;
      if (ch.statuses.poison && ch.statuses.poison.turns > 0) {
        this._applyDamage(side, 1, '劇毒');
        this._log(`☠ ${ch.name} 受到劇毒傷害 -1 HP`, 'debuff');
      }
      if (ch.alive && ch.statuses.burn && ch.statuses.burn.turns > 0) {
        this._applyDamage(side, 1, '灼燒');
        this._log(`🔥 ${ch.name} 受到灼燒傷害 -1 HP`, 'debuff');
      }
      for (const k of Object.keys(ch.statuses)) {
        ch.statuses[k].turns--;
        if (ch.statuses[k].turns <= 0) delete ch.statuses[k];
      }
    }

    if (this._checkTeamWipe()) return;

    // Handle any KO from DoT ticks
    if (!this.activeChar('enemy')?.alive) {
      const idx = this.sides.enemy.team.findIndex((c) => c.alive);
      if (idx >= 0) this.sides.enemy.activeIdx = idx;
    }
    if (!this.activeChar('player')?.alive) {
      const alive = this.sides.player.team.map((c, i) => (c.alive ? i : -1)).filter((i) => i >= 0);
      if (alive.length === 1) this.sides.player.activeIdx = alive[0];
      else if (alive.length > 1) { this.phase = 'need_switch'; return; }
    }

    this._beginTurn();
  }

  _checkTeamWipe() {
    const pAlive = this.sides.player.team.some((c) => c.alive);
    const eAlive = this.sides.enemy.team.some((c) => c.alive);
    if (!eAlive) {
      this.winner = 'player';
      this.phase = 'ended';
      this._log('✦ 勝利！敵方所有人偶皆已擊潰！', 'victory');
      return true;
    }
    if (!pAlive) {
      this.winner = 'enemy';
      this.phase = 'ended';
      this._log('✖ 敗北……我方全軍覆沒。', 'ko');
      return true;
    }
    return false;
  }

  _finishByHp() {
    const pHp = this.sides.player.team.reduce((a, c) => a + c.hp, 0);
    const eHp = this.sides.enemy.team.reduce((a, c) => a + c.hp, 0);
    this.winner = pHp >= eHp ? 'player' : 'enemy';
    this.phase = 'ended';
    this._log(`第 ${this.maxTurns} 回合結束，依剩餘總 HP 判定（我方 ${pHp} vs 敵方 ${eHp}）！`, this.winner === 'player' ? 'victory' : 'ko');
  }

  // ===== SMART TACTICAL AI (Evaluates Both Card Faces, Ideal Range & Skills!) =====
  _idealRangeFor(ch) {
    let closeScore = 0, farScore = 0;
    for (const sk of ch.skills) {
      if (sk.phase !== 'atk') continue;
      if (sk.ranges.includes('close')) closeScore++;
      if (sk.ranges.includes('mid') || sk.ranges.includes('long')) farScore++;
    }
    return closeScore >= farScore ? 'close' : 'long';
  }

  _aiOrientCardsFor(hand, desiredTypes) {
    // Flip each card so its active face prefers one of desiredTypes (higher value wins)
    for (const c of hand) {
      const topScore = (desiredTypes[c.top.type] || 0) * c.top.val;
      const botScore = (desiredTypes[c.bottom.type] || 0) * c.bottom.val;
      c.flipped = botScore > topScore;
    }
  }

  _aiChooseMove() {
    const es = this.sides.enemy;
    const ch = this.activeChar('enemy');
    this._discardTable('enemy');

    const ideal = this._idealRangeFor(ch);
    const curIdx = RANGE_ORDER.indexOf(this.range);
    const idealIdx = RANGE_ORDER.indexOf(ideal);

    if (idealIdx < curIdx) es.intent = 'forward';
    else if (idealIdx > curIdx) es.intent = 'back';
    else es.intent = 'stay';

    // Consider smart switching if active char is low HP and healthy reserve exists
    const healthyReserve = es.team.findIndex((c, i) => i !== es.activeIdx && c.alive && c.hp >= 6);
    if (ch.hp <= 2 && healthyReserve >= 0 && this.rng() < this.aiSmart * 0.65) {
      es.intent = 'switch';
      es.switchTarget = healthyReserve;
      return;
    }

    // Orient cards toward Move + Special (if move skill exists)
    const hasMoveSpecial = ch.skills.some((sk) => sk.phase === 'move' && sk.req.special);
    this._aiOrientCardsFor(es.hand, { move: 3, special: hasMoveSpecial ? 2.5 : 0.4, sword: 0.1, gun: 0.1, shield: 0.1 });

    // Pick up to 2 move/special cards (keeping weapon/shield cards for combat!)
    const chosen = [];
    for (let i = es.hand.length - 1; i >= 0 && chosen.length < 2; i--) {
      const f = activeFace(es.hand[i]);
      if (f.type === 'move' || (hasMoveSpecial && f.type === 'special')) {
        if (this.rng() < 0.35 + this.aiSmart * 0.6) {
          chosen.push(es.hand.splice(i, 1)[0]);
        }
      }
    }
    es.table.push(...chosen);
  }

  _aiChooseAttack() {
    const es = this.sides.enemy;
    const ch = this.activeChar('enemy');
    this._discardTable('enemy');
    const wType = RANGES[this.range].weapon;
    const weights = { [wType]: 4, special: 2.8, move: 1.0, sword: wType === 'sword' ? 4 : 0.8, gun: wType === 'gun' ? 4 : 0.4, shield: 0.1 };
    this._aiOrientCardsFor(es.hand, weights);

    // Check which cards contribute to weapon attack or active-range ATK skills
    const atkSkillTypes = new Set([wType]);
    for (const sk of ch.skills) {
      if (sk.phase === 'atk' && sk.ranges.includes(this.range)) {
        for (const k of Object.keys(sk.req)) atkSkillTypes.add(k);
      }
    }

    // Sort candidates by usefulness and drop up to 4 cards
    const picked = [];
    for (let i = es.hand.length - 1; i >= 0 && picked.length < 4; i--) {
      const f = activeFace(es.hand[i]);
      if (atkSkillTypes.has(f.type)) {
        if (f.type === wType || this.rng() < 0.45 + this.aiSmart * 0.55) {
          picked.push(es.hand.splice(i, 1)[0]);
        }
      }
    }
    es.table.push(...picked);
  }

  _aiChooseDefense() {
    const es = this.sides.enemy;
    const ch = this.activeChar('enemy');
    this._discardTable('enemy');
    const defSkillTypes = new Set(['shield']);
    for (const sk of ch.skills) {
      if (sk.phase === 'def' && sk.ranges.includes(this.range)) {
        for (const k of Object.keys(sk.req)) defSkillTypes.add(k);
      }
    }
    this._aiOrientCardsFor(es.hand, { shield: 4, special: defSkillTypes.has('special') ? 2.6 : 0.2, sword: defSkillTypes.has('sword') ? 1.5 : 0.1 });

    const picked = [];
    for (let i = es.hand.length - 1; i >= 0 && picked.length < 3; i--) {
      const f = activeFace(es.hand[i]);
      if (defSkillTypes.has(f.type)) {
        if (f.type === 'shield' || this.rng() < 0.4 + this.aiSmart * 0.55) {
          picked.push(es.hand.splice(i, 1)[0]);
        }
      }
    }
    es.table.push(...picked);
  }

  getSnapshot() {
    return {
      turn: this.turn,
      maxTurns: this.maxTurns,
      range: this.range,
      phase: this.phase,
      firstSide: this.firstSide,
      half: this.half,
      winner: this.winner,
      quest: this.quest,
      deckCount: this.deck.length,
      player: this.sides.player,
      enemy: this.sides.enemy,
      lastMoveResult: this.lastMoveResult,
      lastClash: this.lastClash,
      log: this.log,
    };
  }
}
