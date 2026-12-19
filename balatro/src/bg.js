// Hypnotic swirling retro shader background (WebGL1 with 2D canvas fallback).
// Original procedural domain-warped vortex that smoothly morphs palettes per game phase.

const PALETTES = {
  menu: { c1: [0.87, 0.27, 0.23], c2: [0.00, 0.42, 0.71], c3: [0.08, 0.14, 0.17], speed: 0.48 },
  play: { c1: [0.16, 0.47, 0.34], c2: [0.09, 0.30, 0.25], c3: [0.04, 0.13, 0.11], speed: 0.30 },
  blind:{ c1: [0.18, 0.44, 0.42], c2: [0.10, 0.24, 0.35], c3: [0.05, 0.11, 0.16], speed: 0.36 },
  boss: { c1: [0.68, 0.16, 0.30], c2: [0.28, 0.10, 0.44], c3: [0.07, 0.04, 0.12], speed: 0.56 },
  shop: { c1: [0.74, 0.28, 0.22], c2: [0.12, 0.46, 0.42], c3: [0.07, 0.13, 0.15], speed: 0.38 },
};

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;

void main() {
  float pixel = max(1.0, min(u_res.x, u_res.y) / 260.0);
  vec2 uv = (floor(gl_FragCoord.xy / pixel) * pixel - 0.5 * u_res) / min(u_res.x, u_res.y);
  float len = length(uv);
  float ang = atan(uv.y, uv.x) + u_time * 0.22 - 5.2 * (1.0 / (len + 0.38));
  vec2 p = vec2(len * cos(ang), len * sin(ang)) * 3.1;
  vec2 v = p;
  for (int i = 0; i < 4; i++) {
    v += cos(p.yx + u_time * 0.65) * 0.58;
    p += sin(vec2(v.y - u_time * 0.5, v.x + u_time * 0.42)) * 0.65;
    p *= 1.08;
  }
  float m = clamp(length(p) * 0.24, 0.0, 1.8);
  float p1 = max(0.0, 1.15 - m * 1.05);
  float p2 = max(0.0, m * 1.05 - 0.45);
  float p3 = 1.0 - min(1.0, p1 + p2);
  vec3 col = (0.28 / 1.0) * u_c1 + 0.72 * (u_c1 * p1 + u_c2 * p2 + u_c3 * p3);
  // Subtle concentric dark vignette
  col *= clamp(1.18 - len * 0.68, 0.32, 1.15);
  // Quantize slightly for crisp retro arcade richness
  col = floor(col * 36.0) / 36.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export class SwirlBG {
  constructor(canvas) {
    this.canvas = canvas;
    this.target = PALETTES.menu;
    this.cur = { c1: [...PALETTES.menu.c1], c2: [...PALETTES.menu.c2], c3: [...PALETTES.menu.c3], speed: PALETTES.menu.speed };
    this.t = 12;
    this.gl = null;
    this.ctx2d = null;
    this._init();
    this.resize();
  }

  _init() {
    if (!this.canvas || typeof window === 'undefined') return;
    try {
      const gl = this.canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, preserveDrawingBuffer: false });
      if (gl) {
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, VERT); gl.compileShader(vs);
        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, FRAG); gl.compileShader(fs);
        if (gl.getShaderParameter(vs, gl.COMPILE_STATUS) && gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
          const prog = gl.createProgram();
          gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            gl.useProgram(prog);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
            const loc = gl.getAttribLocation(prog, 'a_pos');
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            this.uRes = gl.getUniformLocation(prog, 'u_res');
            this.uTime = gl.getUniformLocation(prog, 'u_time');
            this.uC1 = gl.getUniformLocation(prog, 'u_c1');
            this.uC2 = gl.getUniformLocation(prog, 'u_c2');
            this.uC3 = gl.getUniformLocation(prog, 'u_c3');
            this.gl = gl;
            return;
          }
        }
      }
    } catch {}
    this.ctx2d = this.canvas.getContext('2d');
  }

  setMode(mode) {
    this.target = PALETTES[mode] || PALETTES.play;
  }

  // Custom palette (story chapters recolour the table); falls back to the play palette's speed.
  setPalette(pal, speed = PALETTES.play.speed) {
    if (!pal || !pal.c1) { this.target = PALETTES.play; return; }
    this.target = { c1: pal.c1, c2: pal.c2, c3: pal.c3, speed: pal.speed || speed };
  }

  resize() {
    if (!this.canvas || typeof window === 'undefined') return;
    const scale = this.gl ? 0.5 : 0.35;
    this.canvas.width = Math.max(320, Math.floor(window.innerWidth * scale));
    this.canvas.height = Math.max(180, Math.floor(window.innerHeight * scale));
    if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  step(dt) {
    const s = Math.max(0, Math.min(0.05, dt || 0));
    const k = Math.min(1, s * 2.4);
    for (let i = 0; i < 3; i++) {
      this.cur.c1[i] += (this.target.c1[i] - this.cur.c1[i]) * k;
      this.cur.c2[i] += (this.target.c2[i] - this.cur.c2[i]) * k;
      this.cur.c3[i] += (this.target.c3[i] - this.cur.c3[i]) * k;
    }
    this.cur.speed += (this.target.speed - this.cur.speed) * k;
    this.t += s * this.cur.speed;

    if (this.gl) {
      const gl = this.gl;
      gl.uniform2f(this.uRes, this.canvas.width, this.canvas.height);
      gl.uniform1f(this.uTime, this.t);
      gl.uniform3fv(this.uC1, this.cur.c1);
      gl.uniform3fv(this.uC2, this.cur.c2);
      gl.uniform3fv(this.uC3, this.cur.c3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (this.ctx2d) {
      const ctx = this.ctx2d;
      const w = this.canvas.width, h = this.canvas.height;
      const toHex = (c) => `rgb(${Math.round(c[0]*255)},${Math.round(c[1]*255)},${Math.round(c[2]*255)})`;
      const g = ctx.createRadialGradient(
        w * (0.5 + Math.sin(this.t) * 0.14), h * (0.5 + Math.cos(this.t * 0.8) * 0.12), w * 0.05,
        w * 0.5, h * 0.5, Math.max(w, h) * 0.72
      );
      g.addColorStop(0, toHex(this.cur.c1));
      g.addColorStop(0.55, toHex(this.cur.c2));
      g.addColorStop(1, toHex(this.cur.c3));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
