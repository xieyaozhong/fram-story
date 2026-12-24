// Authentic Unlight 3D Physical Textured Dice Engine (inspired by MIT-licensed DiceObject.as & DiceResult.as)
// Renders official unmodified CPA Unlight textures:
//   - Attack Die  = Jet-Black Cube with Red-Hilt Silver Sword & Gold-Red Laurel (assets/official/tex/dice.png)
//   - Defense Die = Pearl-White Cube with Royal-Blue Chevron Shield & Green Laurel (assets/official/tex/dice_red.png)
// Full 4-Stage Choreography:
//   Stage 1: High-arc staggered 3D tumbling drop & cobblestone multi-bounce with dust puffs & clatter SFX
//   Stage 2: Miss dice fade out; Attack Hits & Defense Blocks glide into iconic center UPPER / LOWER aligned rows
//   Stage 3: Sequential 1-by-1 pair-by-pair midline slam, metallic clang, shockwave ring & shatter cancellation
//   Stage 4: Surviving unblocked Black Attack Dice blaze crimson ("HIT!") & rocket into defender standee sequentially!

function rotPoint(x, y, z, rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x2 = x * cy + z1 * sy;
  const z2 = -x * sy + z1 * cy;
  const cz = Math.cos(rz), sz = Math.sin(rz);
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;
  return [x3, y3, z2];
}

const VERTS = [
  [-1, -1,  1], [ 1, -1,  1], [ 1,  1,  1], [-1,  1,  1], // 0..3 top (+Z)
  [-1, -1, -1], [ 1, -1, -1], [ 1,  1, -1], [-1,  1, -1], // 4..7 bottom (-Z)
];

const FACES = [
  { idx: [0, 1, 2, 3], n: [ 0,  0,  1], isTop: true  }, // +Z (top settled result face)
  { idx: [5, 4, 7, 6], n: [ 0,  0, -1], isTop: false }, // -Z
  { idx: [3, 2, 6, 7], n: [ 0,  1,  0], isTop: false }, // +Y (front)
  { idx: [4, 5, 1, 0], n: [ 0, -1,  0], isTop: false }, // -Y (back)
  { idx: [1, 5, 6, 2], n: [ 1,  0,  0], isTop: false }, // +X (right)
  { idx: [4, 0, 3, 7], n: [-1,  0,  0], isTop: false }, // -X (left)
];

// Official unmodified 256x256 UV sub-rects inside dice.png & dice_red.png
const UV_ATK_HIT   = [4, 4, 148, 160];
const UV_ATK_BLANK = [55, 160, 90, 90];
const UV_DEF_HIT   = [4, 8, 148, 158];
const UV_DEF_BLANK = [55, 160, 90, 90];

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
function easeInBack(t) {
  const u = clamp(t, 0, 1);
  return u * u * (2.4 * u - 1.4);
}

export class UnlightDice3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.raf = null;
    this.active = false;
    this.dice = [];
    this.sparks = [];
    this.rings = [];
    this.trails = [];
    this.floatTags = [];
    this.elapsed = 0;
    this.w = 680;
    this.h = 360;

    // Sequence state
    this.stage = 'idle'; // roll | gather | clash | strike | done
    this.atkSide = 'player';
    this.atkHits = [];
    this.defBlocks = [];
    this.pairs = 0;
    this.unblocked = [];
    this.nextPairIdx = 0;
    this.nextStrikeIdx = 0;
    this.clashStartT = 1.40;
    this.strikeStartT = 1.60;
    this.doneT = 2.0;
    this.lastBounceSfxT = -1;
    this.gatherFired = false;
    this.finalImpactFired = false;
    this.settledFired = false;
    this.callbacks = {};

    // Preload official unmodified Unlight dice PNG textures (CC BY-ND 4.0)
    this.texAtk = null;
    this.texDef = null;
    this._loadTexture('./assets/official/tex/dice.png', 'texAtk');
    this._loadTexture('./assets/official/tex/dice_red.png', 'texDef');
  }

  _loadTexture(src, prop) {
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => { this[prop] = img; };
    img.src = src;
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    if (!rect || rect.width < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  stop() {
    this.active = false;
    this.stage = 'idle';
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
  }

  /** Fast-forward cleanly to resolved state if user clicks Skip */
  skipToEnd() {
    if (!this.active || this.settledFired) return;
    if (!this.gatherFired) {
      this.gatherFired = true;
      this.callbacks.onGatherReady?.({ atkHits: this.atkHits.length, defBlocks: this.defBlocks.length });
    }
    for (const d of this.dice) {
      d.z = 0;
      d.rx = -0.44;
      d.ry = 0;
      d.rz = d.targetRz;
      if (!d.success) { d.state = 'dim'; d.alpha = 0.12; }
    }
    for (let i = this.nextPairIdx; i < this.pairs; i++) {
      this.atkHits[i].state = 'shattered';
      this.atkHits[i].alpha = 0;
      this.defBlocks[i].state = 'shattered';
      this.defBlocks[i].alpha = 0;
    }
    this.nextPairIdx = this.pairs;

    for (let i = this.nextStrikeIdx; i < this.unblocked.length; i++) {
      this.unblocked[i].state = 'struck';
      this.unblocked[i].alpha = 0.25;
      this.unblocked[i].glow = 0.9;
    }
    this.nextStrikeIdx = this.unblocked.length;

    if (!this.finalImpactFired) {
      this.finalImpactFired = true;
      this.callbacks.onClashImpact?.();
    }
    this.settledFired = true;
    this.stage = 'done';
    this.callbacks.onSettled?.();
  }

  /**
   * Launch authentic 4-stage Unlight 3D Black-Sword Attack & White-Shield Defense Dice animation!
   */
  roll({ atkSide, atkDice, defDice, onBounce, onGatherReady, onPairClash, onSingleHit, onClashImpact, onSettled }) {
    this.stop();
    this.resize();
    this.active = true;
    this.stage = 'roll';
    this.elapsed = 0;
    this.atkSide = atkSide;
    this.lastBounceSfxT = -1;
    this.gatherFired = false;
    this.finalImpactFired = false;
    this.settledFired = false;
    this.callbacks = { onBounce, onGatherReady, onPairClash, onSingleHit, onClashImpact, onSettled };
    this.sparks = [];
    this.rings = [];
    this.trails = [];
    this.floatTags = [];
    this.dice = [];

    const W = this.w;
    const H = this.h;
    const atkOnLeft = atkSide === 'player';

    const buildGroup = (list, kind, onLeft) => {
      const n = list.length;
      if (n === 0) return [];
      const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(n * 1.4))));
      const rows = Math.ceil(n / cols);
      const size = n > 20 ? 12.5 : n > 12 ? 14.5 : 16.5;
      const gapX = size * 2.55;
      const gapY = size * 2.25;
      const gridH = (rows - 1) * gapY;

      const centerX = onLeft ? W * 0.27 : W * 0.73;
      const centerY = H * 0.56;
      const originX = onLeft ? W * 0.05 : W * 0.95;

      return list.map((d, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const rowCount = row === rows - 1 ? n - row * cols : cols;
        const rowW = (rowCount - 1) * gapX;
        const tx = clamp(centerX - rowW / 2 + col * gapX + (Math.random() - 0.5) * 5, 32, W - 32);
        const ty = clamp(centerY - gridH / 2 + row * gapY + (Math.random() - 0.5) * 4, H * 0.24, H - 72);
        const startX = originX + (Math.random() - 0.5) * 34;
        const startY = H * 0.28 + (Math.random() - 0.5) * 45;
        return {
          kind, // 'atk' (Black Sword Die) | 'def' (White Shield Die)
          success: !!d.success,
          x: startX, y: startY,
          sx: startX, sy: startY,
          tx, ty,
          gx: tx, gy: ty, // Gather center row target
          z: 115 + Math.random() * 60,
          vz: 30 + Math.random() * 50,
          size,
          rx: Math.random() * Math.PI * 5,
          ry: Math.random() * Math.PI * 5,
          rz: (Math.random() - 0.5) * 0.5,
          vrx: (11 + Math.random() * 9) * (Math.random() < 0.5 ? 1 : -1),
          vry: (11 + Math.random() * 9) * (Math.random() < 0.5 ? 1 : -1),
          vrz: (Math.random() - 0.5) * 6,
          targetRz: (Math.random() - 0.5) * 0.18,
          delay: Math.min(0.28, i * 0.024),
          state: 'roll', // roll | gather | clashing | shattered | striking | struck | dim | excessDef
          actionT: 0,
          bounces: 0,
          alpha: 1,
          scale: 1,
          glow: 0,
        };
      });
    };

    const atkObjs = buildGroup(atkDice, 'atk', atkOnLeft);
    const defObjs = buildGroup(defDice, 'def', !atkOnLeft);
    this.dice = [...atkObjs, ...defObjs];

    this.atkHits = atkObjs.filter((d) => d.success);
    this.defBlocks = defObjs.filter((d) => d.success);
    this.pairs = Math.min(this.atkHits.length, this.defBlocks.length);
    this.unblocked = this.atkHits.slice(this.pairs);
    this.nextPairIdx = 0;
    this.nextStrikeIdx = 0;

    // Precompute iconic DiceResult.as centered TWO-ROW alignment coordinates!
    // Upper Row = Attack Black Sword Hits; Lower Row = Defense White Shield Blocks (directly aligned column-by-column!)
    const maxCols = Math.max(this.atkHits.length, this.defBlocks.length, 1);
    const perRow = Math.min(8, Math.max(5, maxCols));
    const rowGapX = Math.min(54, (W - 110) / Math.max(perRow, 1));
    const alignRow = (arr, baseY, rowDir) => {
      const count = arr.length;
      arr.forEach((d, idx) => {
        const col = idx % perRow;
        const subRow = Math.floor(idx / perRow);
        const rowLen = subRow === Math.floor((count - 1) / perRow) ? count - subRow * perRow : perRow;
        const totalW = (rowLen - 1) * rowGapX;
        d.gx = W * 0.5 - totalW * 0.5 + col * rowGapX;
        d.gy = baseY + rowDir * subRow * 42;
      });
    };
    alignRow(this.atkHits, H * 0.31, -1);
    alignRow(this.defBlocks, H * 0.53, 1);

    // Stage timing schedule
    this.gatherStartT = 0.94;
    this.clashStartT = 1.42;
    const pairStep = 0.13;
    this.strikeStartT = this.clashStartT + this.pairs * pairStep + (this.pairs > 0 ? 0.18 : 0.06);
    const strikeStep = 0.135;
    this.doneT = this.strikeStartT + this.unblocked.length * strikeStep + 0.36;

    let last = performance.now();
    const loop = (now) => {
      if (!this.active) return;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      this._update(dt);
      this._render();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  _update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;
    const W = this.w;
    const H = this.h;
    const defTargetX = this.atkSide === 'player' ? W * 0.80 : W * 0.20;
    const defTargetY = H * 0.44;

    // ==================== STAGE 1: TUMBLING 3D DROP & BOUNCE ====================
    if (t < this.gatherStartT) {
      for (const d of this.dice) {
        const localT = t - d.delay;
        if (localT < 0) continue;
        if (localT < 0.68) {
          const u = clamp(localT / 0.68, 0, 1);
          const ease = 1 - Math.pow(1 - u, 2.3);
          d.x = lerp(d.sx, d.tx, ease);
          d.y = lerp(d.sy, d.ty, ease);

          d.vz -= 690 * dt;
          d.z += d.vz * dt;
          if (d.z < 0) {
            d.z = 0;
            const impact = Math.abs(d.vz);
            d.vz = impact * 0.48;
            if (d.bounces < 2 && impact > 95) {
              d.bounces++;
              this._spawnDust(d.x, d.y + d.size * 0.45);
              if (t - this.lastBounceSfxT > 0.065) {
                this.lastBounceSfxT = t;
                this.callbacks.onBounce?.();
              }
            }
            if (d.vz < 28) d.vz = 0;
            d.vrx *= 0.56;
            d.vry *= 0.56;
            d.vrz *= 0.56;
          }
          d.rx += d.vrx * dt;
          d.ry += d.vry * dt;
          d.rz += d.vrz * dt;
        } else {
          d.x = lerp(d.x, d.tx, Math.min(1, dt * 15));
          d.y = lerp(d.y, d.ty, Math.min(1, dt * 15));
          d.z = lerp(d.z, 0, Math.min(1, dt * 18));
          d.rx = lerp(d.rx % (Math.PI * 2), -0.44, Math.min(1, dt * 16));
          d.ry = lerp(d.ry % (Math.PI * 2), 0.0, Math.min(1, dt * 16));
          d.rz = lerp(d.rz, d.targetRz, Math.min(1, dt * 16));
          if (d.success) d.glow = lerp(d.glow, 0.72, Math.min(1, dt * 8));
        }
      }
    }

    // ==================== STAGE 2: HIT EXTRACTION & TWO-ROW ALIGNMENT ====================
    if (t >= this.gatherStartT) {
      if (!this.gatherFired) {
        this.gatherFired = true;
        this.stage = 'gather';
        for (const d of this.dice) {
          d.z = 0;
          d.rx = -0.44;
          d.ry = 0;
          d.rz = 0;
          d.sx = d.x;
          d.sy = d.y;
          if (!d.success) d.state = 'dim';
          else d.state = 'gather';
        }
        this.callbacks.onGatherReady?.({ atkHits: this.atkHits.length, defBlocks: this.defBlocks.length });
      }

      const gu = easeOutCubic((t - this.gatherStartT) / (this.clashStartT - this.gatherStartT));
      for (const d of this.dice) {
        if (d.state === 'dim') {
          d.alpha = lerp(d.alpha, 0.0, Math.min(1, dt * 9));
          d.scale = lerp(d.scale, 0.65, Math.min(1, dt * 8));
        } else if (d.state === 'gather') {
          d.x = lerp(d.sx, d.gx, gu);
          d.y = lerp(d.sy, d.gy, gu) - Math.sin(gu * Math.PI) * 18;
          d.size = lerp(d.size, 17.5, Math.min(1, dt * 10));
          d.glow = 0.65 + 0.3 * Math.sin(t * 14);
        }
      }
    }

    // ==================== STAGE 3: SEQUENTIAL 1-BY-1 PAIR CLASH & SHATTER ====================
    if (t >= this.clashStartT && this.nextPairIdx < this.pairs) {
      this.stage = 'clash';
      const pairStep = 0.13;
      while (this.nextPairIdx < this.pairs && t >= this.clashStartT + this.nextPairIdx * pairStep) {
        const idx = this.nextPairIdx++;
        const a = this.atkHits[idx];
        const b = this.defBlocks[idx];
        a.state = 'clashing';
        b.state = 'clashing';
        a.actionT = 0;
        b.actionT = 0;
        a.sx = a.x; a.sy = a.y;
        b.sx = b.x; b.sy = b.y;
        a.clashMidX = (a.x + b.x) * 0.5;
        a.clashMidY = (a.y + b.y) * 0.5;
        b.clashMidX = a.clashMidX;
        b.clashMidY = a.clashMidY;
        this._spawnRing(a.clashMidX, a.clashMidY, '#8ce4ff', 58);
        this._spawnSparks(a.clashMidX, a.clashMidY, '#a6ecff', 14);
        this._spawnSparks(a.clashMidX, a.clashMidY, '#ffe285', 8);
        this.callbacks.onPairClash?.(idx + 1, this.pairs);
      }
    }

    // Animate active clashing pairs slamming together & shattering
    for (const d of this.dice) {
      if (d.state === 'clashing') {
        d.actionT += dt;
        const u = clamp(d.actionT / 0.24, 0, 1);
        d.x = lerp(d.sx, d.clashMidX, easeInBack(Math.min(1, u * 1.45)));
        d.y = lerp(d.sy, d.clashMidY, easeInBack(Math.min(1, u * 1.45)));
        d.scale = 1 + u * 0.35;
        d.rz += dt * 10 * (d.kind === 'atk' ? 1 : -1);
        d.alpha = Math.max(0, 1 - Math.max(0, (u - 0.38) / 0.62));
        if (u >= 1) {
          d.state = 'shattered';
          d.alpha = 0;
        }
      }
    }

    // ==================== STAGE 4: UNBLOCKED BLACK SWORD STRIKE BARRAGE! ====================
    if (t >= this.strikeStartT && this.nextStrikeIdx < this.unblocked.length) {
      this.stage = 'strike';
      const strikeStep = 0.135;
      while (this.nextStrikeIdx < this.unblocked.length && t >= this.strikeStartT + this.nextStrikeIdx * strikeStep) {
        const idx = this.nextStrikeIdx++;
        const a = this.unblocked[idx];
        a.state = 'striking';
        a.actionT = 0;
        a.sx = a.x;
        a.sy = a.y;
        a.hitIdx = idx + 1;
        a.hitLanded = false;
        this.floatTags.push({ x: a.x, y: a.y - 24, text: 'HIT!', col: '#ff4a5e', life: 0.58, maxLife: 0.58 });
        this._spawnRing(a.x, a.y, '#ff485c', 44);
        this._spawnSparks(a.x, a.y, '#ff6874', 12);
      }
    }

    // Animate unblocked crimson dice rocketing into the defender's standee!
    for (const d of this.dice) {
      if (d.state === 'striking') {
        d.actionT += dt;
        const u = clamp(d.actionT / 0.26, 0, 1);
        const px = d.x, py = d.y;
        const eu = u * u * (3 - 2 * u);
        d.x = lerp(d.sx, defTargetX, eu);
        d.y = lerp(d.sy, defTargetY, eu) - Math.sin(u * Math.PI) * 34;
        d.scale = 1.25 - u * 0.35;
        d.rz += dt * 14;
        d.glow = 1.0;
        this.trails.push({ x1: px, y1: py, x2: d.x, y2: d.y, col: '#ff3b52', life: 0.24, maxLife: 0.24 });

        if (!d.hitLanded && u >= 0.88) {
          d.hitLanded = true;
          this._spawnRing(defTargetX, defTargetY, '#ff4458', 68);
          this._spawnSparks(defTargetX, defTargetY, '#ff5264', 16);
          this._spawnSparks(defTargetX, defTargetY, '#ffe28c', 8);
          this.callbacks.onSingleHit?.(d.hitIdx, this.unblocked.length);
        }
        if (u >= 1) {
          d.state = 'struck';
          d.alpha = 0;
        }
      }
    }

    // Fire final clash verdict & unlock Next button cleanly!
    if (!this.finalImpactFired && t >= this.doneT - 0.16) {
      this.finalImpactFired = true;
      this.callbacks.onClashImpact?.();
    }
    if (!this.settledFired && t >= this.doneT) {
      this.settledFired = true;
      this.stage = 'done';
      this.callbacks.onSettled?.();
    }

    // Update particles, rings, trails & floating tags
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += (s.grav ?? 210) * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].life -= dt;
      if (this.rings[i].life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.trails.length - 1; i >= 0; i--) {
      this.trails[i].life -= dt;
      if (this.trails[i].life <= 0) this.trails.splice(i, 1);
    }
    for (let i = this.floatTags.length - 1; i >= 0; i--) {
      const f = this.floatTags[i];
      f.y -= 28 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floatTags.splice(i, 1);
    }
  }

  _spawnDust(x, y) {
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (Math.random() - 0.5) * Math.PI;
      const sp = 18 + Math.random() * 44;
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.45 - 8, col: 'rgba(218,210,235,0.6)', life: 0.24 + Math.random() * 0.14, sz: 3 + Math.random() * 2.5, grav: 40 });
    }
  }

  _spawnSparks(x, y, col, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 190;
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 45, col, life: 0.30 + Math.random() * 0.26, sz: 2.2 + Math.random() * 2.8, grav: 210 });
    }
  }

  _spawnRing(x, y, col, maxR) {
    this.rings.push({ x, y, col, maxR, life: 0.34, maxLife: 0.34 });
  }

  _render() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.w, this.h);

    // Draw crimson strike meteor trails behind dice
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const tr of this.trails) {
      const a = clamp(tr.life / tr.maxLife, 0, 1);
      ctx.strokeStyle = `rgba(255, 74, 96, ${(a * 0.92).toFixed(3)})`;
      ctx.lineWidth = 4.5 * a;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tr.x1, tr.y1);
      ctx.lineTo(tr.x2, tr.y2);
      ctx.stroke();
    }
    ctx.restore();

    // Painter's sort back-to-front by Y so nearer dice cleanly overlap farther dice
    const sorted = [...this.dice].sort((a, b) => a.y - b.y);
    for (const d of sorted) {
      if (this.elapsed < d.delay || d.alpha <= 0.01) continue;
      this._drawDie3D(ctx, d);
    }

    // Draw shockwave rings, metallic sparks, and floating HIT! tags
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const rg of this.rings) {
      const u = 1 - clamp(rg.life / rg.maxLife, 0, 1);
      const r = 8 + rg.maxR * easeOutCubic(u);
      ctx.strokeStyle = rg.col;
      ctx.globalAlpha = (1 - u) * 0.9;
      ctx.lineWidth = 3.2 * (1 - u) + 1;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const s of this.sparks) {
      ctx.fillStyle = s.col;
      ctx.globalAlpha = clamp(s.life * 2.8, 0, 1);
      ctx.fillRect(s.x - s.sz / 2, s.y - s.sz / 2, s.sz, s.sz);
    }
    ctx.restore();

    ctx.save();
    ctx.font = '900 16px "Cinzel", serif';
    ctx.textAlign = 'center';
    for (const f of this.floatTags) {
      ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#08040c';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  _drawDie3D(ctx, d) {
    const sz = d.size * d.scale;
    const screenX = d.x;
    const screenY = d.y - d.z * 0.88;
    const isAtk = d.kind === 'atk'; // Original Unlight: Attack = Jet Black Sword, Defense = Pearl White Shield!

    ctx.save();
    ctx.globalAlpha = d.alpha;

    // 1. Cast shadow on stone floor (only while on/near ground)
    if (d.state === 'roll' || d.state === 'dim') {
      const shScale = clamp(1 - d.z / 240, 0.35, 1);
      ctx.fillStyle = `rgba(4, 2, 10, ${(0.56 * shScale).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(d.x + 4, d.y + sz * 0.56, sz * 1.18 * shScale, sz * 0.62 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Radiant hit/shield aura behind glowing dice
    if (d.glow > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(screenX, screenY, 2, screenX, screenY, sz * 2.4);
      if (isAtk) {
        gr.addColorStop(0, `rgba(255, 76, 92, ${(0.78 * d.glow).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(255, 30, 44, 0)');
      } else {
        gr.addColorStop(0, `rgba(92, 206, 255, ${(0.78 * d.glow).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(30, 125, 255, 0)');
      }
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(screenX, screenY, sz * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Transform 8 cube vertices into 3D camera space
    const rv = VERTS.map(([vx, vy, vz]) => rotPoint(vx * sz, vy * sz, vz * sz, d.rx, d.ry, d.rz));
    const lx = -0.35, ly = -0.45, lz = 0.82;

    const vis = [];
    for (const f of FACES) {
      const [nx, ny, nz] = rotPoint(f.n[0], f.n[1], f.n[2], d.rx, d.ry, d.rz);
      if (nz <= 0.02) continue;
      const avgZ = f.idx.reduce((acc, vi) => acc + rv[vi][2], 0) / 4;
      vis.push({ f, nx, ny, nz, avgZ });
    }
    vis.sort((a, b) => a.avgZ - b.avgZ);

    const tex = isAtk ? this.texAtk : this.texDef;

    for (const { f, nx, ny, nz } of vis) {
      const pts = f.idx.map((vi) => [screenX + rv[vi][0], screenY + rv[vi][1]]);
      const light = clamp(nx * lx + ny * ly + nz * lz, 0.22, 1.0);

      // Base cube material: Jet-Black Obsidian (Attack) vs Pearl-White Ivory (Defense)
      if (isAtk) {
        const v = Math.round(14 + 34 * light);
        ctx.fillStyle = `rgb(${v},${v},${Math.round(v * 1.12)})`;
        ctx.strokeStyle = 'rgba(218, 178, 102, 0.72)';
      } else {
        const r = Math.round(176 + 74 * light);
        const g = Math.round(176 + 74 * light);
        const b = Math.round(178 + 72 * light);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.strokeStyle = 'rgba(82, 108, 138, 0.75)';
      }

      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.closePath();
      ctx.fill();

      // Affine-map official unmodified Unlight dice texture directly onto the 3D quad face!
      const showSymbol = f.isTop ? d.success : (this.elapsed < 0.72 && (f.idx[0] === 3 || f.idx[0] === 1));
      const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) * 0.25;
      const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) * 0.25;
      const ux = (pts[1][0] - pts[0][0]) * 0.5;
      const uy = (pts[1][1] - pts[0][1]) * 0.5;
      const vx = (pts[3][0] - pts[0][0]) * 0.5;
      const vy = (pts[3][1] - pts[0][1]) * 0.5;

      ctx.save();
      ctx.clip();
      ctx.transform(ux, uy, vx, vy, cx, cy);

      if (tex) {
        const uv = isAtk
          ? (showSymbol ? UV_ATK_HIT : UV_ATK_BLANK)
          : (showSymbol ? UV_DEF_HIT : UV_DEF_BLANK);
        ctx.drawImage(tex, uv[0], uv[1], uv[2], uv[3], -0.94, -0.94, 1.88, 1.88);
        // Subtle 3D directional shadow tint so side faces naturally darken
        if (light < 0.85) {
          ctx.fillStyle = `rgba(6, 4, 14, ${((0.85 - light) * 0.65).toFixed(3)})`;
          ctx.fillRect(-1.02, -1.02, 2.04, 2.04);
        }
      } else if (showSymbol) {
        // Fallback crisp vector emblem while image preloads
        if (isAtk) {
          ctx.strokeStyle = '#ff384c';
          ctx.lineWidth = 0.26;
          ctx.beginPath();
          ctx.moveTo(-0.52, 0.52); ctx.lineTo(0.52, -0.52);
          ctx.moveTo(0.52, 0.52); ctx.lineTo(-0.52, -0.52);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#2482e8';
          ctx.beginPath();
          ctx.moveTo(0, -0.58); ctx.lineTo(0.52, -0.32); ctx.lineTo(0.45, 0.2); ctx.lineTo(0, 0.6); ctx.lineTo(-0.45, 0.2); ctx.lineTo(-0.52, -0.32);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();

      // Re-stroke beveled edge highlight cleanly on top
      ctx.stroke();
    }

    ctx.restore();
  }
}
