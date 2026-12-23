// Authentic Unlight 3D Physical Tumbling Dice Canvas Engine
// Renders true 3D shaded Ivory-White Attack Cubes (Crimson Sword Hit) vs Obsidian-Black Defense Cubes (Azure Shield Block)
// bouncing directly on the moonlit cathedral cobblestones, then pairing & clashing 1-to-1 with sparks & slash rays!

function rotPoint(x, y, z, rx, ry, rz) {
  // Rotate X
  const cx = Math.cos(rx), sx = Math.sin(rx);
  let y1 = y * cx - z * sx;
  let z1 = y * sx + z * cx;
  // Rotate Y
  const cy = Math.cos(ry), sy = Math.sin(ry);
  let x2 = x * cy + z1 * sy;
  let z2 = -x * sy + z1 * cy;
  // Rotate Z
  const cz = Math.cos(rz), sz = Math.sin(rz);
  let x3 = x2 * cz - y1 * sz;
  let y3 = x2 * sz + y1 * cz;
  return [x3, y3, z2];
}

// Unit cube vertices & 6 faces (face 0 = +Z top face which settles facing up!)
const VERTS = [
  [-1, -1,  1], [ 1, -1,  1], [ 1,  1,  1], [-1,  1,  1], // 0..3 top (+Z)
  [-1, -1, -1], [ 1, -1, -1], [ 1,  1, -1], [-1,  1, -1], // 4..7 bottom (-Z)
];
const FACES = [
  { idx: [0, 1, 2, 3], n: [ 0,  0,  1], isTop: true  }, // +Z (top)
  { idx: [5, 4, 7, 6], n: [ 0,  0, -1], isTop: false }, // -Z
  { idx: [3, 2, 6, 7], n: [ 0,  1,  0], isTop: false }, // +Y (front)
  { idx: [4, 5, 1, 0], n: [ 0, -1,  0], isTop: false }, // -Y (back)
  { idx: [1, 5, 6, 2], n: [ 1,  0,  0], isTop: false }, // +X (right)
  { idx: [4, 0, 3, 7], n: [-1,  0,  0], isTop: false }, // -X (left)
];

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

export class UnlightDice3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.raf = null;
    this.active = false;
    this.dice = [];
    this.sparks = [];
    this.arcs = [];
    this.elapsed = 0;
    this.onSettled = null;
    this.settledFired = false;
    this.clashFired = false;
    this.onClashImpact = null;
    this.w = 640;
    this.h = 340;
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
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
  }

  /**
   * Launch authentic Unlight White Attack Cubes & Black Defense Cubes onto the arena floor!
   */
  roll({ atkSide, atkDice, defDice, onClashImpact, onSettled }) {
    this.stop();
    this.resize();
    this.active = true;
    this.elapsed = 0;
    this.settledFired = false;
    this.clashFired = false;
    this.onClashImpact = onClashImpact;
    this.onSettled = onSettled;
    this.sparks = [];
    this.arcs = [];
    this.dice = [];

    const W = this.w;
    const H = this.h;
    // Place Attacker's white dice on attacker's half & Defender's black dice on defender's half!
    const atkOnLeft = atkSide === 'player';

    const buildGroup = (list, kind, onLeft) => {
      const n = list.length;
      if (n === 0) return [];
      const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(n * 1.45))));
      const rows = Math.ceil(n / cols);
      const size = n > 18 ? 11.5 : n > 12 ? 13 : 15;
      const gapX = size * 2.55;
      const gapY = size * 2.25;
      const gridW = (Math.min(cols, n) - 1) * gapX;
      const gridH = (rows - 1) * gapY;

      const centerX = onLeft ? W * 0.28 : W * 0.72;
      const centerY = H * 0.62;
      const originX = onLeft ? W * 0.08 : W * 0.92;

      return list.map((d, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const rowCount = row === rows - 1 ? n - row * cols : cols;
        const rowW = (rowCount - 1) * gapX;
        const tx = clamp(centerX - rowW / 2 + col * gapX + (Math.random() - 0.5) * 4, 28, W - 28);
        const ty = clamp(centerY - gridH / 2 + row * gapY + (Math.random() - 0.5) * 3, H * 0.30, H - 56);
        const startX = originX + (Math.random() - 0.5) * 30;
        const startY = H * 0.42 + (Math.random() - 0.5) * 40;
        return {
          kind, // 'atk' (White Ivory + Red Sword) | 'def' (Black Obsidian + Blue Shield)
          success: !!d.success,
          x: startX, y: startY,
          sx: startX, sy: startY,
          tx, ty,
          z: 65 + Math.random() * 55,
          vz: 45 + Math.random() * 55,
          size,
          rx: Math.random() * Math.PI * 4,
          ry: Math.random() * Math.PI * 4,
          rz: (Math.random() - 0.5) * 0.35,
          vrx: (8 + Math.random() * 8) * (Math.random() < 0.5 ? 1 : -1),
          vry: (8 + Math.random() * 8) * (Math.random() < 0.5 ? 1 : -1),
          vrz: (Math.random() - 0.5) * 5,
          targetRz: (Math.random() - 0.5) * 0.22,
          delay: Math.min(0.24, i * 0.015),
          state: 'roll', // roll | settle | matched | unblocked | dim
          alpha: 1,
          scale: 1,
          glow: 0,
        };
      });
    };

    const atkObjs = buildGroup(atkDice, 'atk', atkOnLeft);
    const defObjs = buildGroup(defDice, 'def', !atkOnLeft);
    this.dice = [...atkObjs, ...defObjs];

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

    // 1. Update 3D bouncing physics -> smooth alignment onto stone floor
    for (const d of this.dice) {
      const localT = t - d.delay;
      if (localT < 0) continue;

      if (localT < 0.78) {
        const u = clamp(localT / 0.78, 0, 1);
        const ease = 1 - Math.pow(1 - u, 2.4);
        d.x = lerp(d.sx, d.tx, ease);
        d.y = lerp(d.sy, d.ty, ease);

        // Realistic gravity + floor bounce
        d.vz -= 540 * dt;
        d.z += d.vz * dt;
        if (d.z < 0) {
          d.z = 0;
          d.vz = Math.abs(d.vz) * 0.44;
          if (d.vz < 22) d.vz = 0;
          d.vrx *= 0.62;
          d.vry *= 0.62;
          d.vrz *= 0.62;
        }
        d.rx += d.vrx * dt;
        d.ry += d.vry * dt;
        d.rz += d.vrz * dt;
      } else {
        // Settle cleanly with true top face (+Z) tilted slightly isometric toward camera!
        d.x = lerp(d.x, d.tx, Math.min(1, dt * 14));
        d.y = lerp(d.y, d.ty, Math.min(1, dt * 14));
        d.z = lerp(d.z, 0, Math.min(1, dt * 16));
        // Slight classic isometric viewing tilt (-0.42 rad on X) so top + front faces both show in 3D!
        d.rx = lerp(d.rx % (Math.PI * 2), -0.44, Math.min(1, dt * 14));
        d.ry = lerp(d.ry % (Math.PI * 2), 0.0, Math.min(1, dt * 14));
        d.rz = lerp(d.rz, d.targetRz, Math.min(1, dt * 14));
      }

      if (d.state === 'dim') {
        d.alpha = lerp(d.alpha, 0.28, Math.min(1, dt * 6));
      } else if (d.state === 'matched') {
        d.alpha = lerp(d.alpha, 0.22, Math.min(1, dt * 5));
        d.scale = lerp(d.scale, 0.85, Math.min(1, dt * 5));
      } else if (d.state === 'unblocked') {
        d.glow = 0.7 + 0.3 * Math.sin(t * 14);
        d.scale = lerp(d.scale, 1.15, Math.min(1, dt * 8));
      }
    }

    // 2. At t = 0.98s: trigger iconic Unlight 1-to-1 Hit vs Shield Clash Cancellation!
    if (!this.clashFired && t >= 0.98) {
      this.clashFired = true;
      const atkHits = this.dice.filter((d) => d.kind === 'atk' && d.success);
      const defBlocks = this.dice.filter((d) => d.kind === 'def' && d.success);
      for (const d of this.dice) {
        if (!d.success) d.state = 'dim';
      }
      const pairs = Math.min(atkHits.length, defBlocks.length);
      for (let i = 0; i < pairs; i++) {
        const a = atkHits[i], b = defBlocks[i];
        a.state = 'matched';
        b.state = 'matched';
        this.arcs.push({ x1: a.tx, y1: a.ty, x2: b.tx, y2: b.ty, life: 0.55, maxLife: 0.55 });
        const mx = (a.tx + b.tx) * 0.5, my = (a.ty + b.ty) * 0.5;
        this._spawnSparks(mx, my, '#9be8ff', 10);
      }
      for (let i = pairs; i < atkHits.length; i++) {
        atkHits[i].state = 'unblocked';
        this._spawnSparks(atkHits[i].tx, atkHits[i].ty, '#ff5c6a', 9);
      }
      for (let i = pairs; i < defBlocks.length; i++) {
        defBlocks[i].glow = 0.7;
      }
      if (this.onClashImpact) this.onClashImpact();
    }

    if (!this.settledFired && t >= 1.25) {
      this.settledFired = true;
      if (this.onSettled) this.onSettled();
    }

    // 3. Update clash sparks & lightning arcs
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 180 * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
  }

  _spawnSparks(x, y, col, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 140;
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, col, life: 0.35 + Math.random() * 0.25, sz: 2 + Math.random() * 2 });
    }
  }

  _render() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.w, this.h);

    // Painter's sort back-to-front by Y so nearer dice naturally overlap farther dice!
    const sorted = [...this.dice].sort((a, b) => a.y - b.y);

    for (const d of sorted) {
      if (this.elapsed < d.delay) continue;
      this._drawDie3D(ctx, d);
    }

    // Draw cancellation clash arcs between matched White Attack & Black Defense dice!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const arc of this.arcs) {
      const a = clamp(arc.life / arc.maxLife, 0, 1);
      ctx.strokeStyle = `rgba(180, 238, 255, ${(a * 0.9).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const segs = 6;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const px = lerp(arc.x1, arc.x2, u) + (s > 0 && s < segs ? (Math.random() - 0.5) * 14 : 0);
        const py = lerp(arc.y1, arc.y2, u) - Math.sin(u * Math.PI) * 18 + (s > 0 && s < segs ? (Math.random() - 0.5) * 10 : 0);
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (const s of this.sparks) {
      ctx.fillStyle = s.col;
      ctx.globalAlpha = clamp(s.life * 2.5, 0, 1);
      ctx.fillRect(s.x - s.sz / 2, s.y - s.sz / 2, s.sz, s.sz);
    }
    ctx.restore();
  }

  _drawDie3D(ctx, d) {
    const sz = d.size * d.scale;
    const screenX = d.x;
    const screenY = d.y - d.z * 0.85;

    ctx.save();
    ctx.globalAlpha = d.alpha;

    // 1. Real cast shadow on cobblestones (shrinks & softens as die bounces higher!)
    const shScale = clamp(1 - d.z / 210, 0.4, 1);
    ctx.fillStyle = `rgba(4, 2, 10, ${(0.58 * shScale).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(d.x + 4, d.y + sz * 0.55, sz * 1.15 * shScale, sz * 0.62 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Unblocked hit / active shield aura under die
    if (d.glow > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(screenX, screenY, 2, screenX, screenY, sz * 2.3);
      if (d.kind === 'atk') {
        gr.addColorStop(0, `rgba(255, 74, 90, ${(0.75 * d.glow).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(255, 30, 40, 0)');
      } else {
        gr.addColorStop(0, `rgba(92, 204, 255, ${(0.75 * d.glow).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(30, 120, 255, 0)');
      }
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(screenX, screenY, sz * 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Transform 8 cube vertices into camera space
    const rv = VERTS.map(([vx, vy, vz]) => rotPoint(vx * sz, vy * sz, vz * sz, d.rx, d.ry, d.rz));

    // Light direction (cool moonlight from top-left-front)
    const lx = -0.35, ly = -0.45, lz = 0.82;
    const isWhite = d.kind === 'atk';

    // Sort visible faces back-to-front by average Z
    const vis = [];
    for (const f of FACES) {
      const [nx, ny, nz] = rotPoint(f.n[0], f.n[1], f.n[2], d.rx, d.ry, d.rz);
      if (nz <= 0.02) continue; // back-face cull
      const avgZ = f.idx.reduce((acc, vi) => acc + rv[vi][2], 0) / 4;
      vis.push({ f, nx, ny, nz, avgZ });
    }
    vis.sort((a, b) => a.avgZ - b.avgZ);

    for (const { f, nx, ny, nz } of vis) {
      const pts = f.idx.map((vi) => [screenX + rv[vi][0], screenY + rv[vi][1]]);
      const light = clamp(nx * lx + ny * ly + nz * lz, 0.18, 1.0);

      // Authentic Unlight Die Material:
      // Attack = Warm Carved Ivory-White Bone Cube; Defense = Polished Dark Obsidian-Slate Cube!
      if (isWhite) {
        const r = Math.round(168 + 86 * light);
        const g = Math.round(156 + 88 * light);
        const b = Math.round(138 + 88 * light);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.strokeStyle = 'rgba(72, 54, 34, 0.72)';
      } else {
        const r = Math.round(18 + 38 * light);
        const g = Math.round(22 + 46 * light);
        const b = Math.round(36 + 68 * light);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.strokeStyle = 'rgba(130, 178, 224, 0.55)';
      }

      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw crisp engraved emblem on the cube's top face (and secondary side emblems while rolling!)
      const showSymbol = f.isTop ? d.success : (this.elapsed < 0.8 && (f.idx[0] === 3 || f.idx[0] === 1));
      const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) * 0.25;
      const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) * 0.25;
      const ux = (pts[1][0] - pts[0][0]) * 0.5;
      const uy = (pts[1][1] - pts[0][1]) * 0.5;
      const vx = (pts[3][0] - pts[0][0]) * 0.5;
      const vy = (pts[3][1] - pts[0][1]) * 0.5;

      // Affine-map local [-1..1] face space directly onto the projected 3D quad!
      ctx.save();
      ctx.transform(ux, uy, vx, vy, cx, cy);
      if (showSymbol) {
        if (isWhite) {
          // Iconic Crimson-Red Crossed-Swords Hit Face on Ivory White Attack Die!
          ctx.strokeStyle = '#b81022';
          ctx.lineWidth = 0.28;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-0.56, 0.56); ctx.lineTo(0.56, -0.56);
          ctx.moveTo(0.56, 0.56); ctx.lineTo(-0.56, -0.56);
          ctx.stroke();
          // Gold hilt guards & glowing crimson center gem
          ctx.fillStyle = '#ff384c';
          ctx.beginPath(); ctx.arc(0, 0, 0.26, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffd878';
          ctx.lineWidth = 0.12;
          ctx.stroke();
        } else {
          // Iconic Glowing Ice-Blue Heraldic Shield Face on Black Obsidian Defense Die!
          ctx.fillStyle = '#38b2ff';
          ctx.strokeStyle = '#dff6ff';
          ctx.lineWidth = 0.12;
          ctx.beginPath();
          ctx.moveTo(0, -0.62);
          ctx.lineTo(0.54, -0.36);
          ctx.lineTo(0.48, 0.18);
          ctx.lineTo(0, 0.64);
          ctx.lineTo(-0.48, 0.18);
          ctx.lineTo(-0.54, -0.36);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.10;
          ctx.beginPath();
          ctx.moveTo(0, -0.40); ctx.lineTo(0, 0.42);
          ctx.moveTo(-0.30, -0.06); ctx.lineTo(0.30, -0.06);
          ctx.stroke();
        }
      } else {
        // Subtle blank dot pip (authentic Unlight miss face)
        ctx.fillStyle = isWhite ? 'rgba(110, 94, 72, 0.34)' : 'rgba(120, 142, 178, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
