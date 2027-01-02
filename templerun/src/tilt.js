// Tilt steering, as in the phone original: lean the phone to one side and the runner drifts to that side of the road.
//
// The sensors are only asked where "down" is. Leaning the phone to the right lets gravity pull towards the right edge of
// the screen, and that works however it is held: upright, flat, on its side, or over your head in bed.
// Only listen() and ask() touch the browser, so test bots can play through feed() and update().

const RAD = Math.PI / 180;
const LEVEL = 2.5;                           // degrees either way that still count as holding it level
const EDGE = { low: 18, mid: 12, high: 8 };  // degrees that take the runner all the way to the side of the road
const UPRIGHT = 0.7;                         // less sideways pull than this (45 degrees): held more or less upright

const wrap = (a) => ((a % 360) + 540) % 360 - 180;

// Where this exists, the player may have to say yes first, and can only be asked right after a tap. iPhones always ask;
// Chrome says yes by itself for now, but means to ask as well one day.
const gate = () => (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function' ? DeviceOrientationEvent : null);

export class Tilt {
  constructor() {
    this.live = false;             // the phone has told us its position at least once
    this.answer = '';              // the last reply: 'granted' | 'denied' | 'prompt' (not asked yet)
    this.x = 0;                    // the result: -1 far left … 1 far right
    this.g = { x: 0, y: -0.77, z: -0.64 };
    this.down = { y: -0.77, z: -0.64 }; // where "down" points, leaving the lean to either side out of it
    this.roll = 0;                 // degrees, right edge lower = positive
    this.straight = 0;             // the roll that means "straight ahead"
    this.grip = 0;                 // what that was when the run was started
    this.settle = 0;               // seconds left of finding it out
    this.away = 0;                 // seconds the hand of somebody who only swipes has been far from it
    this.edge = EDGE.mid;
  }

  set sensitivity(name) { this.edge = EDGE[name] || EDGE.mid; }

  // 'on' works | 'ask' the browser wants a tap first | 'blocked' the player said no | 'none' nothing heard (yet)
  get status() {
    if (this.live) return 'on';
    if (!gate()) return 'none';
    return this.answer === 'denied' ? 'blocked' : (this.answer === 'granted' ? 'none' : 'ask');
  }

  // ---------------------------------------------------------------- from sensor to steering

  // Gravity as the screen sees it: x to the right, y up the glass, z out of it. Any length.
  feed(x, y, z) {
    const n = Math.hypot(x, y, z);
    if (!(n > 0.01)) return;
    Object.assign(this.g, { x: x / n, y: y / n, z: z / n });
    this._measure();
    if (this.live) return;
    this.live = true;
    this.straight = this.roll;
    this.centre();
  }

  _measure() {
    const g = this.g, d = this.down;
    // Held upright, the phone may be leaned back or forward at any time and "down" follows. On its side it must not:
    // there every turn of the wrist would drag it along, and past 90 degrees left would become right.
    if (Math.abs(g.x) < UPRIGHT && g.y * d.y + g.z * d.z > 0) { const k = Math.hypot(g.y, g.z); d.y = g.y / k; d.z = g.z / k; }
    this.roll = Math.atan2(g.x, g.y * d.y + g.z * d.z) / RAD;
  }

  // While nobody is running: just keep an eye on how the phone is held.
  rest(dt) {
    if (this.live) this.straight += wrap(this.roll - this.straight) * (1 - Math.exp(-dt));
    this.x = 0;
  }

  // A run begins: the way the phone is held becomes "straight ahead". Reaching for a button bends the wrist a little, so
  // small differences are still taken in for a moment; anything bigger is somebody who starts leaning at once.
  centre(seconds = 0.7) {
    const g = this.g, k = Math.hypot(g.y, g.z);
    // for somebody lying on one side: the way a phone usually leans back, towards the glass if it is held overhead
    Object.assign(this.down, Math.abs(g.x) < UPRIGHT ? { y: g.y / k, z: g.z / k } : { y: -0.77, z: g.z > 0.25 ? 0.64 : -0.64 });
    this._measure();
    this.grip = this.straight;
    this.settle = seconds;
    this.away = 0;
    this.x = 0;
  }

  // Once per frame of a run. `leaning`: this player has already steered by leaning in this run.
  update(dt, leaning = false) {
    if (!this.live) return;
    const off = wrap(this.roll - this.straight);
    const towards = (gap, seconds) => { this.straight += gap * (1 - Math.exp(-dt / seconds)); };
    this.settle = Math.max(0, this.settle - dt);
    if (this.settle > 0) {
      const early = Math.abs(wrap(this.roll - this.grip)) > 6;
      towards(early ? wrap(this.grip - this.straight) : off, 0.15);
    } else if (!leaning) { // has only swiped so far: a slipping grip must not push the runner aside, so the middle follows the hand
      if (Math.abs(off) > 6) this.away += dt; else if (Math.abs(off) < 1) this.away = 0;
      towards(off, this.away > 8 ? 0.5 : (Math.abs(off) < 6 ? 4 : 20));
    } else if (Math.abs(this.straight) < 15) {
      towards(-this.straight, 10); // steers by leaning: the middle glides to truly level, as in the original
    } else {
      towards(off, 25);            // and for somebody lying down it stays with the way the phone is held on average
    }
    const lean = wrap(this.roll - this.straight);
    const reach = Math.min(1, Math.max(0, Math.abs(lean) - LEVEL) / (this.edge - LEVEL));
    this.x = this.settle > 0 ? 0 : Math.sign(lean) * reach;
  }

  // ---------------------------------------------------------------- browser side

  listen() {
    // from the phone's own axes to the screen's, which differ when it is held sideways
    const feed = (x, y, z) => {
      const a = (screen.orientation?.angle ?? window.orientation ?? 0) * RAD;
      const c = Math.cos(a), s = Math.sin(a);
      this.feed(x * c - y * s, x * s + y * c, z);
    };
    let fused = true;
    window.addEventListener('deviceorientation', (e) => {
      fused = e.beta !== null && e.gamma !== null;
      if (!fused) return;
      const b = e.beta * RAD, g = e.gamma * RAD;
      feed(Math.cos(b) * Math.sin(g), -Math.sin(b), -Math.cos(b) * Math.cos(g));
    });
    // The simplest phones have an accelerometer and nothing else: steady its readings and use those.
    const m = { x: 0, y: 0, z: 0 };
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (fused || !a || a.x === null) return;
      for (const k of ['x', 'y', 'z']) m[k] += (-a[k] - m[k]) * 0.2;
      feed(m.x, m.y, m.z);
    });
    this.ask(); // a yes given earlier in this visit still counts, and hearing so needs no tap
  }

  // Must be called straight from a tap to bring up the phone's own question.
  async ask() {
    const g = gate();
    if (!g) return;
    try { this.answer = await g.requestPermission(); } catch { /* not without a tap */ }
  }
}
