// TEMPLE RUN (神廟逃亡) — everything the track is made of.
//
// Each kind of piece (road slab, curb, arch, palm crown, coin…) is built once and drawn as one instanced batch for the
// whole visible track. Adding or dropping a segment only rewrites a few matrices, so nothing is allocated while running.

import * as THREE from '../lib/three.module.min.js';
import { TRACK_W, SEG_LEN, TURN_SIZE, DIRS } from './track.js?v=tr8';
import {
  loadTexture, canvasTexture, matcap, mulberry,
  block, prism, limb, floor, slab, card, spun, join, tint,
} from './kit.js?v=tr8';

const HALF = TRACK_W / 2;
const DRAW_DIST = 164; // the haze closes at 148 m; a little more covers the ground run between two updates
const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b);

// ---------------------------------------------------------------- geometry

const line = (from, to, step) => {
  const n = Math.max(1, Math.round(Math.abs(to - from) / step));
  return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
};

function roadGeometry(kind) {
  const xs = [-2.8, -2.25, -1.4, -0.6, 0.5, 1.5, 2.25, 2.8];
  if (kind === 'gap') return floor(xs, [0, -1.4, -2.8, -4.05, -8.35, -9.6, -10.8, -12], { keep: (_, z) => z > -4.05 || z < -8.35, rough: 0.3 });
  if (kind === 'narrow') return floor(xs, [0, -1, -1.95, -3.2, -4.5, -5.8, -7.2, -8.6, -10.05, -11, -12], { keep: (x, z) => x > -0.6 || z > -1.95 || z < -10.05, rough: 0.26 });
  return floor([-2.8, -2.25, 0, 2.25, 2.8], line(0, -12, 3));
}

function plankGeometry(kind) {
  const rnd = mulberry(kind.length * 31);
  const parts = [];
  for (let k = 0; k < 24; k++) {
    const z = -(k + 0.5) * 0.5;
    if (kind === 'gap' && z < -4.0 && z > -8.4) continue;
    let w = TRACK_W + 0.1 + rnd() * 0.22;
    let x = (rnd() - 0.5) * 0.14;
    if (kind === 'narrow' && z < -1.9 && z > -10.1) { w = 3.35 + rnd() * 0.4; x = HALF - w / 2 + rnd() * 0.08; }
    parts.push(block(w, 0.11, 0.455, {
      at: [x, -0.055 + rnd() * 0.012, z], rot: [0, (rnd() - 0.5) * 0.035, (rnd() - 0.5) * 0.008],
      uv: 3.25, tone: 0.8 + rnd() * 0.35, foot: 0.7, moss: 0.25,
    }));
  }
  const beams = kind === 'narrow' ? [1.0, 2.35] : [-2.1, 2.1];
  for (const x of beams) {
    if (kind === 'gap') {
      parts.push(block(0.3, 0.34, 4.1, { at: [x, -0.28, -2.05], uv: 3.25, tone: 0.55 }), block(0.3, 0.34, 3.7, { at: [x, -0.28, -10.15], uv: 3.25, tone: 0.55 }));
    } else parts.push(block(0.3, 0.34, 12, { at: [x, -0.28, -6], uv: 3.25, tone: 0.55 }));
  }
  return join(parts);
}

const ARC = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [-6 + 5 * Math.cos(a), -9 + 5.4 * Math.sin(a)]; });
const PIER = { y0: -11, y1: -0.9, foot: 0.45, uv: 4.2, moss: 0.2 };

function viaductGeometry(kind) {
  const arch = [[0, -0.9], [0, -27], [-1, -27], [-1, -9], ...ARC, [-11, -9], [-11, -27], [-12, -27], [-12, -0.9]];
  if (kind === 'gap') {
    const stub = [[0, -0.9], [-3.7, -0.9], [-3.35, -1.9], [-2.6, -2.7], [-2.05, -4.3], [-1.25, -6.6], [-1, -9], [-1, -27], [0, -27]];
    return join(slab(stub, 5.1, PIER), slab(stub.map(([z, y]) => [-12 - z, y]), 5.1, PIER));
  }
  if (kind === 'narrow') {
    const g = slab(arch, 3.0, PIER);
    g.translate(1.05, 0, 0);
    return join(g, block(5.1, 26, 1, { at: [0, -13.9, -0.5], ...PIER }), block(5.1, 26, 1, { at: [0, -13.9, -11.5], ...PIER }));
  }
  return slab(arch, 5.1, PIER);
}

function trestleGeometry() {
  const parts = [];
  for (const z of [-2.2, -9.8]) {
    for (const x of [-2.2, 2.2]) parts.push(prism(0.17, 0.24, 26, 7, { at: [x * 1.06, -13.3, z], rot: [0, 0, x * 0.016], uv: 1.4, y0: -12, y1: -0.4, foot: 0.4 }));
    parts.push(block(5.5, 0.28, 0.28, { at: [0, -0.62, z], uv: 2, tone: 0.7 }), block(5.0, 0.2, 0.2, { at: [0, -4.6, z], uv: 2, tone: 0.6 }));
    for (const s of [-1, 1]) parts.push(block(5.9, 0.16, 0.14, { at: [0, -2.6, z + s * 0.16], rot: [0, 0, s * 0.72], uv: 2, tone: 0.6 }));
  }
  return join(parts);
}

function railGeometry() {
  const x = HALF + 0.12;
  const parts = [];
  for (const z of [-1.6, -6, -10.4]) parts.push(prism(0.085, 0.115, 1.45, 7, { at: [x, 0.5, z], uv: 1.2, tone: 0.95, foot: 0.7 }));
  return join(parts);
}

function ropeGeometry() {
  const x = HALF + 0.12;
  const sag = (z) => Math.abs(Math.sin(((z + 1.6) / 4.4) * Math.PI)) * 0.14;
  const parts = [1.14, 0.66].map((y) => limb(line(0, -12, 1.1).map((z) => [x, y - sag(z), z]), () => 0.032, { rows: 16, sides: 5, uv: 1, moss: 0 }));
  return tint(join(parts), 0.78, 0.60, 0.36);
}

function rootGeometry() {
  return join(
    limb([[-3.5, -0.5, 0.2], [-1.7, 0.56, -0.14], [0, 0.66, 0.1], [1.6, 0.56, -0.12], [3.5, -0.45, 0.2]], (t) => 0.46 - 0.16 * Math.abs(t - 0.45), { rows: 16, sides: 8, wobble: 0.34, seed: 3 }),
    limb([[-3.3, -0.3, -0.45], [-1.3, 0.5, 0.42], [0.5, 1.0, 0.2], [2.1, 0.45, -0.42], [3.3, -0.4, 0.3]], (t) => 0.2 - 0.08 * t, { rows: 14, sides: 6, wobble: 0.3, seed: 8, tone: 1.1 }),
    limb([[-3.1, -0.2, 0.5], [-0.6, 0.8, -0.36], [1.2, 0.86, 0.3], [3.0, -0.3, -0.35]], (t) => 0.11 + 0.05 * t, { rows: 12, sides: 5, wobble: 0.3, seed: 5, tone: 1.2 }),
  );
}

// One drooping palm frond. The source picture grows from lower left to upper right, so its UVs run along that diagonal.
function frond(len, width, yaw, lift, droop, tone) {
  const pos = [], nor = [], uvs = [], col = [], idx = [];
  const n = 5;
  const a = [150, 500], b = [452, 18];
  const ax = b[0] - a[0], ay = b[1] - a[1];
  const px = -ay / Math.hypot(ax, ay), py = ax / Math.hypot(ax, ay);
  let y = 0, r = 0;
  const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const side = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ang = lift - droop * t * t * 0.9 - droop * 0.1 * t;
    for (let j = -1; j <= 1; j++) {
      const w = (j * width) / 2;
      const sagY = y - Math.abs(j) * width * 0.16;
      pos.push(dir.x * r + side.x * w, sagY, dir.z * r + side.z * w);
      nor.push(0, 1, 0);
      uvs.push((a[0] + ax * t + px * j * 148) / 512, 1 - (a[1] + ay * t + py * j * 148) / 512);
      const k = tone * (0.62 + 0.5 * t) * (j === 0 ? 1.06 : 0.94);
      col.push(k, k, k * 0.96);
    }
    r += (Math.cos(ang) * len) / n;
    y += (Math.sin(ang) * len) / n;
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const q = i * 3 + j; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g.toNonIndexed();
}

const PALM_TOP = [-0.95, 6.55, 0];

function palmCrownGeometry() {
  const rnd = mulberry(12);
  const parts = [];
  for (let i = 0; i < 11; i++) {
    const low = i % 3 === 0;
    parts.push(frond(4.1 + rnd() * 0.9, 1.7, (i / 11) * Math.PI * 2 + rnd() * 0.3, low ? 0.15 : 0.62 + rnd() * 0.35, low ? 1.5 : 1.75 + rnd() * 0.3, low ? 0.72 : 0.95 + rnd() * 0.2));
  }
  const g = join(parts);
  g.translate(...PALM_TOP);
  return g;
}

function coinGeometry() {
  // Embossed disc with a raised rim; the rim borrows plain gold from the edge of the coin picture.
  const g = new THREE.LatheGeometry([[0, 0.030], [0.235, 0.030], [0.25, 0.05], [0.30, 0.05], [0.32, 0.03], [0.32, -0.03], [0.30, -0.05], [0.25, -0.05], [0.235, -0.030], [0, -0.030]]
    .map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 22);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * 1.5, 0.5 + p.getZ(i) * 1.5);
  g.rotateX(Math.PI / 2);
  return g;
}

function pickupGeometry(type) {
  const paint = (g, r, gr, b) => {
    const q = g.index ? g.toNonIndexed() : g;
    q.computeVertexNormals();
    q.deleteAttribute('uv');
    const c = new Float32Array(q.attributes.position.count * 3);
    for (let i = 0; i < c.length; i += 3) { c[i] = r; c[i + 1] = gr; c[i + 2] = b; }
    q.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return q;
  };
  const solid = (pts, depth, r, gr, b) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, -depth / 2);
    return paint(g, r, gr, b);
  };
  if (type === 'magnet') {
    const u = paint(new THREE.TorusGeometry(0.36, 0.145, 8, 16, Math.PI), 0.95, 0.10, 0.12);
    const legs = [-0.36, 0.36].flatMap((x) => {
      const a = new THREE.CylinderGeometry(0.145, 0.145, 0.3, 8); a.translate(x, -0.15, 0);
      const b = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 8); b.translate(x, -0.4, 0);
      return [paint(a, 0.95, 0.10, 0.12), paint(b, 0.86, 0.90, 0.95)];
    });
    return join(u, legs);
  }
  if (type === 'shield') {
    const s = (k) => [[0, 0.56], [0.22, 0.47], [0.47, 0.42], [0.46, 0.02], [0.30, -0.30], [0, -0.56], [-0.30, -0.30], [-0.46, 0.02], [-0.47, 0.42], [-0.22, 0.47]].map(([x, y]) => [x * k, y * k]);
    return join(solid(s(1), 0.1, 0.94, 0.80, 0.38), solid(s(0.72), 0.2, 0.16, 0.70, 0.95));
  }
  if (type === 'boost') {
    return solid([[0.12, 0.68], [-0.36, -0.06], [-0.06, -0.06], [-0.16, -0.68], [0.36, 0.12], [0.06, 0.12]], 0.16, 1.0, 0.68, 0.05);
  }
  const g = coinGeometry();
  g.scale(2.1, 2.1, 2.1);
  return g;
}

// ---------------------------------------------------------------- pictures

function signTexture() {
  const W = 256, H = 128;
  return canvasTexture(W, H * 4, (g) => {
    ['left', 'right', 'both', 'down'].forEach((mode, row) => {
      g.save();
      g.translate(0, row * H);
      g.fillStyle = '#2b211a';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#8a6f48';
      g.lineWidth = 9;
      g.strokeRect(7, 7, W - 14, H - 14);
      const chevron = (cx, dir, alpha) => {
        g.globalAlpha = alpha;
        g.beginPath();
        g.moveTo(cx + dir * 24, 64);
        g.lineTo(cx - dir * 8, 28);
        g.lineTo(cx - dir * 30, 28);
        g.lineTo(cx + dir * 2, 64);
        g.lineTo(cx - dir * 30, 100);
        g.lineTo(cx - dir * 8, 100);
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
      };
      g.fillStyle = '#ffd34a';
      g.shadowColor = '#ff8a10';
      g.shadowBlur = 16;
      if (mode === 'down') {
        for (const cx of [54, 128, 202]) {
          g.beginPath();
          g.moveTo(cx, 102); g.lineTo(cx - 27, 66); g.lineTo(cx - 27, 32); g.lineTo(cx, 68); g.lineTo(cx + 27, 32); g.lineTo(cx + 27, 66);
          g.closePath();
          g.fill();
        }
      } else if (mode === 'both') { chevron(48, -1, 1); chevron(94, -1, 0.6); chevron(208, 1, 1); chevron(162, 1, 0.6); } else {
        const d = mode === 'left' ? -1 : 1;
        [1, 0.72, 0.46].forEach((al, i) => chevron(128 + d * (56 - i * 54), d, al));
      }
      g.restore();
    });
  });
}

// ---------------------------------------------------------------- flames and glows

const KIND = { flame: 0, glow: 1, pool: 2 };

class Fires {
  constructor(scene, flameTex, noiseTex, cap) {
    this.cap = cap;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const attr = (name, size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * size), size);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(name, a);
      return a;
    };
    this.iPos = attr('iPos', 3);
    this.iUp = attr('iUp', 3);
    this.iSize = attr('iSize', 4); // width, height, phase, kind
    this.iCol = attr('iCol', 3);
    g.instanceCount = 0;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        uFlame: { value: flameTex }, uNoise: { value: noiseTex }, uTime: { value: 0 },
      },
      defines: { FOG_TO_BLACK: '' },
      fog: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        attribute vec3 iPos, iUp, iCol;
        attribute vec4 iSize;
        uniform float uTime;
        varying vec2 vUv;
        varying vec4 vInfo;
        varying vec3 vCol;
        #include <fog_pars_vertex>
        void main() {
          vUv = vec2( position.x + 0.5, position.y );
          vCol = iCol;
          vInfo = vec4( iSize.z, iSize.w, 0.0, 0.0 );
          float flick = 0.90 + 0.10 * sin( uTime * 13.0 + iSize.z * 7.0 ) + 0.06 * sin( uTime * 29.0 + iSize.z * 3.0 );
          vec3 wp = iPos;
          if ( iSize.w > 1.5 ) {
            wp += vec3( position.x * iSize.x, 0.0, ( position.y - 0.5 ) * iSize.y ) * ( 0.96 + flick * 0.06 );
          } else {
            vec3 toCam = cameraPosition - iPos;
            vec3 right = normalize( cross( iUp, toCam ) );
            vec3 up = iUp;
            float ph = position.y;
            if ( iSize.w > 0.5 ) { up = normalize( cross( toCam, right ) ); ph -= 0.5; }
            wp += right * position.x * iSize.x + up * ph * iSize.y * ( iSize.w > 0.5 ? 1.0 : flick );
          }
          float near = smoothstep( 2.0, 9.0, length( cameraPosition - iPos ) );
          vInfo.z = flick * ( iSize.w > 1.5 ? 1.0 : mix( iSize.w > 0.5 ? 0.0 : 0.55, 1.0, near ) );
          vec4 mvPosition = viewMatrix * vec4( wp, 1.0 );
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform sampler2D uFlame, uNoise;
        uniform float uTime;
        varying vec2 vUv;
        varying vec4 vInfo;
        varying vec3 vCol;
        #include <fog_pars_fragment>
        void main() {
          vec3 c;
          if ( vInfo.y < 0.5 ) {
            vec2 n = texture2D( uNoise, vec2( vUv.x * 0.7 + vInfo.x, vUv.y * 0.55 - uTime * 0.85 ) ).rg - 0.5;
            vec2 q = vUv;
            q.x += n.x * 0.34 * vUv.y;
            q.y += n.y * 0.16 * vUv.y;
            c = texture2D( uFlame, vec2( mix( 0.26, 0.74, clamp( q.x, 0.0, 1.0 ) ), mix( 0.13, 0.90, clamp( q.y, 0.0, 1.0 ) ) ) ).rgb;
            c *= 1.75 * vCol * vInfo.z;
          } else {
            float d = length( vUv - 0.5 ) * 2.0;
            float a = max( 0.0, 1.0 - d );
            c = vCol * a * a * vInfo.z;
          }
          gl_FragColor = vec4( c, 1.0 );
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    scene.add(this.mesh);
    this.n = 0;
  }

  begin() { this.n = 0; }

  add(x, y, z, ux, uy, uz, w, h, phase, kind, r = 1, g = 1, b = 1) {
    const i = this.n;
    if (i >= this.cap) return;
    this.n++;
    this.iPos.setXYZ(i, x, y, z);
    this.iUp.setXYZ(i, ux, uy, uz);
    this.iSize.setXYZW(i, w, h, phase, kind);
    this.iCol.setXYZ(i, r, g, b);
  }

  end() {
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    for (const a of [this.iPos, this.iUp, this.iSize, this.iCol]) a.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- forest on both sides of the track

class Forest {
  constructor(scene, atlas, noise, cap = 340) {
    this.cap = cap;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.iPos = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);  // x, y, z, width
    this.iVar = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);  // variant, shade, flip
    g.setAttribute('iPos', this.iPos);
    g.setAttribute('iVar', this.iVar);
    g.instanceCount = 0;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uMap: { value: atlas }, uTint: { value: new THREE.Color(1, 1, 1) }, uTime: { value: 0 } },
      fog: true,
      side: THREE.DoubleSide,
      vertexShader: `
        attribute vec4 iPos;
        attribute vec3 iVar;
        uniform float uTime;
        varying vec2 vUv;
        varying float vShade;
        #include <fog_pars_vertex>
        void main() {
          float h = iPos.w * 0.49;
          vec2 f = normalize( cameraPosition.xz - iPos.xz );
          vec3 right = vec3( f.y, 0.0, - f.x );
          vec3 wp = iPos.xyz + right * position.x * iPos.w + vec3( 0.0, position.y * h, 0.0 );
          wp.xz += f * position.y * h * -0.35;
          wp.x += sin( uTime * 0.9 + iPos.x ) * 0.10 * position.y;
          float u = iVar.z > 0.5 ? 0.5 - position.x : 0.5 + position.x;
          vUv = vec2( ( 6.0 + u * 500.0 ) / 1024.0, 1.0 - ( ( iVar.x > 0.5 ? 262.0 : 6.0 ) + ( 1.0 - position.y ) * 244.0 ) / 512.0 );
          vShade = iVar.y * ( 0.66 + 0.5 * position.y );
          vec4 mvPosition = viewMatrix * vec4( wp, 1.0 );
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uTint;
        varying vec2 vUv;
        varying float vShade;
        #include <fog_pars_fragment>
        void main() {
          vec4 t = texture2D( uMap, vUv );
          if ( t.a < 0.42 ) discard;
          gl_FragColor = vec4( t.rgb * uTint * vShade * 1.7, 1.0 );
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    const m = new THREE.Mesh(g, this.mat);
    m.frustumCulled = false;
    m.renderOrder = 3;
    scene.add(m);

    // dim undergrowth far below, seen through the mist between the crowns
    const ground = new THREE.PlaneGeometry(300, 300);
    ground.rotateX(-Math.PI / 2);
    this.ground = new THREE.Mesh(ground, new THREE.ShaderMaterial({
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uNoise: { value: noise }, uTint: this.mat.uniforms.uTint, uOff: { value: new THREE.Vector2() }, uTime: this.mat.uniforms.uTime },
      fog: true,
      vertexShader: `
        varying vec2 vP;
        #include <fog_pars_vertex>
        void main() {
          vec4 wp = modelMatrix * vec4( position, 1.0 );
          vP = wp.xz;
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform sampler2D uNoise;
        uniform vec3 uTint;
        uniform vec2 uOff;
        uniform float uTime;
        varying vec2 vP;
        #include <fog_pars_fragment>
        void main() {
          vec2 p = vP + uOff;
          float n = texture2D( uNoise, p * 0.021 ).r * 0.6 + texture2D( uNoise, p * 0.083 ).g * 0.4;
          float swirl = texture2D( uNoise, p * 0.011 + vec2( uTime * 0.006, uTime * 0.004 ) ).r;
          gl_FragColor = vec4( vec3( 0.030, 0.075, 0.032 ) * uTint * ( 0.35 + n * 1.5 ), 1.0 );
          #include <colorspace_fragment>
          float keep = smoothstep( 0.30, 0.62, swirl * 0.55 + n * 0.5 ) * 0.66 * ( 1.0 - smoothstep( 35.0, 125.0, distance( vP, cameraPosition.xz ) ) );
          gl_FragColor.rgb = mix( fogColor, gl_FragColor.rgb, keep );
        }`,
    }));
    this.ground.position.y = -15;
    this.ground.frustumCulled = false;
    this.ground.renderOrder = 4;
    scene.add(this.ground);
  }

  follow(x, z, ox, oz) {
    this.ground.position.x = x;
    this.ground.position.z = z;
    this.ground.material.uniforms.uOff.value.set(ox % 1024, oz % 1024);
  }

  // Trees keep clear of every live piece of track and rise the further they stand from it: the path runs in a valley.
  plant(segs, wx, wz, ox, oz) {
    const CELL = 13.5, R = 122;
    const ci = Math.round(wx / CELL), cj = Math.round(wz / CELL), n = Math.ceil(R / CELL);
    let k = 0;
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const gx = ci + i, gz = cj + j;
        const r1 = frac(Math.sin(gx * 127.1 + gz * 311.7) * 43758.5453), r2 = frac(Math.sin(gx * 269.5 + gz * 183.3) * 24634.6345), r3 = frac(r1 * 97.3 + r2 * 31.7);
        const x = (gx + r1 - 0.5) * CELL, z = (gz + r2 - 0.5) * CELL;
        if ((x - wx) ** 2 + (z - wz) ** 2 > R * R || k >= this.cap) continue;
        let d = 1e9;
        for (const s of segs) {
          const dx = Math.max(Math.min(s.sx, s.ex) - x, 0, x - Math.max(s.sx, s.ex));
          const dz = Math.max(Math.min(s.sz, s.ez) - z, 0, z - Math.max(s.sz, s.ez));
          d = Math.min(d, dx * dx + dz * dz);
        }
        d = Math.sqrt(d);
        if (d < 6) continue;
        const w = 13 + r3 * 9;
        const top = -6.2 + Math.min(1, (d - 6) / 48) * 11 + (r1 - 0.5) * 3.4;
        this.iPos.setXYZW(k, x - ox, top - w * 0.49, z - oz, w);
        this.iVar.setXYZ(k, r2, 0.78 + r3 * 0.42, r1);
        k++;
      }
    }
    this.geo.instanceCount = k;
    this.iPos.needsUpdate = this.iVar.needsUpdate = true;
  }
}

const frac = (v) => v - Math.floor(v);

// ---------------------------------------------------------------- the track itself

export class Scenery {
  constructor(scene, { manager, noise, anisotropy }) {
    this.scene = scene;
    this.noise = noise;
    this.ox = 0; // floating origin: everything is drawn relative to this point
    this.oz = 0;
    this.version = -1;
    this.atX = this.atZ = 0;
    this.time = 0;
    this._materials((n, o = {}) => loadTexture(n, { manager, anisotropy, ...o }));
    this._parts();
    this.fires = new Fires(scene, this.tex.flame, noise, 420);
    this.sparks = new Fires(scene, this.tex.flame, noise, 40); // glows that move every frame
    this.forest = new Forest(scene, this.tex.foliage, noise);
    this._pickups();
  }

  _materials(load) {
    const t = this.tex = {
      road: load('pbr_stone_diff.webp'), roadN: load('pbr_stone_norm.webp', { srgb: false }),
      flag: load('tex_stone.webp'), carve: load('tex_wall.webp'),
      wall: load('pbr_wall_diff.webp'), wallN: load('pbr_wall_norm.webp', { srgb: false }),
      wood: load('pbr_wood_diff.webp'), woodN: load('pbr_wood_norm.webp', { srgb: false }),
      bark: load('pbr_bark_diff.webp'), barkN: load('pbr_bark_norm.webp', { srgb: false }),
      palm: load('palm_frond.webp', { repeat: false }), vines: load('jungle_vines.webp', { repeat: false }),
      foliage: load('foliage.webp', { repeat: false }), coin: load('coin_relief.webp', { repeat: false }),
      flame: load('flame_plume.jpg', { repeat: false }),
      sign: signTexture(),
    };
    const lit = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
    const leafy = (map, cut) => new THREE.MeshBasicMaterial({ map, vertexColors: true, alphaTest: cut, side: THREE.DoubleSide });
    const n2 = (v) => new THREE.Vector2(v, v);
    this.mat = {
      road: lit({ map: t.road, normalMap: t.roadN, normalScale: n2(1.1), color: rgb(1.12, 1.06, 0.94) }),
      flag: lit({ map: t.flag, color: rgb(0.98, 0.94, 0.84) }),
      carve: lit({ map: t.carve, color: rgb(0.98, 0.92, 0.82) }),
      wall: lit({ map: t.wall, normalMap: t.wallN, normalScale: n2(1.1), color: rgb(1.9, 1.75, 1.45) }),
      wood: lit({ map: t.wood, normalMap: t.woodN, normalScale: n2(0.9), color: rgb(1.75, 1.55, 1.25) }),
      bark: lit({ map: t.bark, normalMap: t.barkN, normalScale: n2(1.2), color: rgb(1.35, 1.22, 1.05) }),
      plain: lit({}),
      medal: lit({ map: t.coin, color: rgb(0.66, 0.55, 0.36), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
      palm: leafy(t.palm, 0.36),
      vines: leafy(t.vines, 0.34),
      bush: leafy(t.foliage, 0.40),
      sign: new THREE.MeshBasicMaterial({ map: t.sign, vertexColors: true }),
    };
    this.leafMats = [this.mat.palm, this.mat.vines, this.mat.bush];
  }

  _parts() {
    this.part = {};
    const add = (name, geo, mat, { cap = 64, cast = false, receive = false } = {}) => {
      const m = new THREE.InstancedMesh(geo, this.mat[mat], cap);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
      m.castShadow = cast;
      m.receiveShadow = receive;
      m.frustumCulled = false;
      m.count = 0;
      m.visible = false;
      m.userData.cap = cap;
      m.renderOrder = name.startsWith('road') || name.startsWith('planks') ? 0 : 1;
      this.scene.add(m);
      this.part[name] = m;
    };
    const C = { uv: 3.1, foot: 0.72 };       // carved blocks
    const F = { uv: 4.2, foot: 0.62 };       // big flagstones
    const W = { uv: 2.2, foot: 0.55, wear: 0.07 };

    // floors and what carries them
    for (const k of ['full', 'gap', 'narrow']) {
      add(`road_${k}`, roadGeometry(k), 'road', { receive: true });
      add(`viaduct_${k}`, viaductGeometry(k), 'flag');
      add(`planks_${k}`, plankGeometry(k), 'wood', { receive: true });
    }
    add('trestle', trestleGeometry(), 'bark');
    add('rail', railGeometry(), 'bark', { cap: 96 });
    add('rope', ropeGeometry(), 'plain', { cap: 96 });
    add('curb', block(0.5, 0.5, 3.82, { ...W, uv: 2.9, at: [0, 0.25, 0] }), 'flag', { cap: 320, cast: true, receive: true });
    add('post', join(block(0.66, 1.0, 0.66, { ...W, at: [0, 0.5, 0], wear: 0.05 }), block(0.84, 0.18, 0.84, { ...W, at: [0, 1.06, 0], wear: 0.04 })), 'flag', { cap: 96, cast: true });

    // corners
    const mid = -TURN_SIZE / 2;
    add('court', floor([-2.8, -1.4, 0, 1.4, 2.8], line(0, -TURN_SIZE, 1.4), { uv: 4.2, edge: 0.4 }), 'flag', { cap: 16, receive: true });
    add('tower', block(5.3, 26, 5.3, { at: [0, -13.9, mid], ...PIER }), 'flag', { cap: 16 });
    const medal = new THREE.CircleGeometry(1.75, 30).toNonIndexed();
    medal.rotateX(-Math.PI / 2);
    medal.translate(0, 0.012, mid);
    medal.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(medal.attributes.position.count * 3).fill(1), 3));
    add('medal', medal, 'medal', { cap: 16, receive: true });
    add('backwall', join(
      block(TURN_SIZE + 1.1, 3.1, 0.95, { ...C, at: [0, 1.45, -TURN_SIZE - 0.4] }),
      block(TURN_SIZE + 1.5, 0.3, 1.2, { ...C, at: [0, 3.1, -TURN_SIZE - 0.4], tone: 1.1 }),
      block(2.6, 0.5, 0.9, { ...C, at: [0, 3.5, -TURN_SIZE - 0.4] }),
    ), 'carve', { cap: 16, cast: true });
    add('sidewall', join(
      block(0.8, 2.0, TURN_SIZE + 0.9, { ...F, at: [HALF + 0.35, 0.95, mid] }),
      block(1.0, 0.26, TURN_SIZE + 1.1, { ...F, at: [HALF + 0.35, 2.05, mid], tone: 1.1 }),
    ), 'flag', { cap: 16, cast: true });
    ['left', 'right', 'both'].forEach((m, i) => add(`sign_${m}`, card(3.3, 1.62, { at: [0, 1.66, -TURN_SIZE + 0.1], uv: [0, 1 - (i + 1) / 4, 1, 1 - i / 4] }), 'sign', { cap: 8 }));

    // things to jump, duck and dodge
    add('root', rootGeometry(), 'bark', { cap: 32, cast: true });
    add('rootvine', card(TRACK_W, 1.15, { at: [0, 0.78, 0.5], uv: [0, 0.35, 1, 1], tone: 1.5 }), 'vines', { cap: 32 });
    add('trough', join(block(5.5, 0.34, 1.0, { ...W, at: [0, 0.17, 0] }), block(5.9, 0.16, 1.24, { ...W, at: [0, 0.06, 0], tone: 0.8 })), 'wall', { cap: 32, cast: true });
    add('archlegs', join([-1, 1].flatMap((s) => [
      block(0.92, 3.3, 1.2, { ...F, at: [s * 3.05, 1.6, 0] }),
      block(1.16, 0.4, 1.5, { ...F, at: [s * 3.05, 0.2, 0], tone: 0.9 }),
      block(1.2, 0.3, 1.5, { ...F, at: [s * 3.05, 3.35, 0], tone: 1.15 }),
      block(0.74, 0.5, 0.95, { ...F, at: [s * 3.05, 3.75, 0] }),
    ])), 'flag', { cap: 32, cast: true });
    add('archtop', join(
      block(5.4, 0.92, 0.84, { ...C, at: [0, 1.86, 0], foot: 0.7, tone: 1.1 }),
      block(5.4, 0.16, 1.02, { ...C, at: [0, 2.38, 0], tone: 1.25 }),
      block(5.4, 0.12, 0.98, { ...C, at: [0, 1.40, 0], tone: 0.55 }),
    ), 'carve', { cap: 32, cast: true });
    add('ducksign', card(2.5, 0.66, { at: [0, 1.88, 0.5], uv: [0, 0.0, 1, 0.25] }), 'sign', { cap: 32 });
    add('archvine', card(1.9, 1.5, { at: [-2.0, 1.72, 0.56], uv: [0.02, 0.2, 0.42, 1], tone: 1.4 }), 'vines', { cap: 32 });
    add('jets', join([-1, 1].flatMap((s) => [
      block(0.85, 2.5, 1.0, { ...F, at: [s * 3.0, 1.2, 0] }),
      block(1.05, 0.3, 1.2, { ...F, at: [s * 3.0, 2.55, 0], tone: 1.1 }),
      block(0.5, 0.56, 0.62, { ...F, at: [s * 2.46, 1.74, 0], tone: 1.25 }),
      block(0.2, 0.3, 0.36, { ...F, at: [s * 2.2, 1.74, 0], tone: 0.18 }),
    ]), block(7.0, 0.3, 0.5, { ...F, at: [0, 2.72, 0], tone: 0.9 })), 'flag', { cap: 32, cast: true });
    add('pillar', join(
      block(1.5, 0.46, 1.5, { ...F, at: [0, 0.23, 0], tone: 0.95 }),
      prism(0.52, 0.6, 2.9, 8, { ...F, at: [0, 1.9, 0], spin: Math.PI / 8, uv: 2.1 }),
      block(1.44, 0.34, 1.44, { ...F, at: [0, 3.5, 0], tone: 1.15 }),
    ), 'flag', { cap: 32, cast: true });
    add('brazier', tint(spun([[0, 0], [0.2, 0], [0.15, 0.1], [0.40, 0.36], [0.5, 0.48], [0.43, 0.48], [0.3, 0.38], [0, 0.36]], 10, { foot: 0.55, moss: 0 }), 0.42, 0.28, 0.16), 'plain', { cap: 120, cast: true });

    // gold studs mark the lip of every hole
    const stud = (x, z, w, d) => tint(block(w, 0.07, d, { at: [x, 0.03, z], foot: 1, moss: 0 }), 1.15, 0.68, 0.13);
    add('lipacross', join([-2.3, -1.38, -0.46, 0.46, 1.38, 2.3].map((x) => stud(x, 0, 0.5, 0.13))), 'plain', { cap: 32 });
    add('lipalong', join(line(-2.3, -9.7, 0.93).map((z) => stud(-0.28, z, 0.13, 0.5))), 'plain', { cap: 32 });

    // greenery
    add('trunk', limb([[0.1, -19, 0], [0.3, -9, 0], [0.38, -1.8, 0.1], [-0.3, 2.8, -0.15], PALM_TOP], (t) => 0.40 - 0.21 * t, { rows: 15, sides: 7, uv: 1.2, foot: 0.5, moss: 0 }), 'bark', { cap: 40, cast: true });
    add('crown', palmCrownGeometry(), 'palm', { cap: 40, cast: true });
    add('stalk', limb([[0, -17, 0], [0.12, -8, 0.05], [-0.05, 0.05, 0]], (t) => 0.17 - 0.06 * t, { rows: 6, sides: 5, uv: 1.2, moss: 0, tone: 0.8 }), 'bark', { cap: 160 });
    add('bush', card(3.0, 1.8, { at: [0, 0.9, 0], uv: [518 / 1024, 1 - 506 / 512, 1018 / 1024, 1 - 206 / 512], tone: 1.25, foot: 0.55 }), 'bush', { cap: 160 });
    add('hang', card(4.4, 3.4, { at: [0, -1.7, 0], rot: [0, Math.PI / 2, 0], tone: 1.25 }), 'vines', { cap: 96 });

    // landmarks
    add('gateA', join([-1, 1].flatMap((s) => [
      block(1.5, 7.2, 1.7, { ...F, at: [s * 4.0, 3.1, 0] }),
      block(1.9, 0.8, 2.1, { ...F, at: [s * 4.0, 0.1, 0], tone: 0.9 }),
    ])), 'flag', { cap: 8, cast: true });
    add('gateB', join(
      block(10.4, 1.3, 1.9, { ...C, at: [0, 7.2, 0], foot: 0.6 }),
      block(11.0, 0.35, 2.2, { ...C, at: [0, 8.0, 0], tone: 1.1 }),
      block(6.2, 0.8, 1.5, { ...C, at: [0, 8.55, 0] }),
      block(3.0, 0.7, 1.2, { ...C, at: [0, 9.3, 0] }),
    ), 'carve', { cap: 8, cast: true });
    add('ribA', join([-1, 1].map((s) => block(0.95, 8.2, 0.95, { ...F, at: [s * 3.45, 3.9, 0], tone: 0.8 }))), 'flag', { cap: 32, cast: true });
    add('ribB', block(8.1, 0.8, 1.05, { ...C, at: [0, 8.2, 0], tone: 0.85 }), 'carve', { cap: 32, cast: true });
    add('hallA', join([-1, 1].flatMap((s) => [
      block(4.4, 9.5, 3.2, { ...F, at: [s * 4.5, 4.0, 2.6] }),
      block(3.2, 4.4, 2.8, { ...F, at: [s * 8.0, 1.6, 3.0], tone: 0.9 }),
    ]), block(16, 27, 9, { ...PIER, at: [0, -14.4, 5.2] })), 'flag', { cap: 1, cast: true });
    add('hallB', join(
      block(14.2, 1.8, 3.6, { ...C, at: [0, 7.1, 2.6], foot: 0.55 }),
      block(15.0, 0.4, 4.0, { ...C, at: [0, 8.2, 2.6], tone: 1.1 }),
      block(9.4, 1.5, 3.2, { ...C, at: [0, 9.1, 2.8] }),
      block(5.2, 1.4, 2.8, { ...C, at: [0, 10.5, 3.0] }),
    ), 'carve', { cap: 1, cast: true });
    add('hallDark', tint(join(block(5.2, 7.2, 0.3, { at: [0, 3.0, 3.6] }), block(5.2, 0.1, 3.6, { at: [0, 0.0, 2.0] })), 0.05, 0.045, 0.04), 'plain', { cap: 1 });
  }

  _pickups() {
    const caps = { 1: matcap('#9a5c08', '#ffc227', '#fff6b8'), 2: matcap('#5c0710', '#e0303a', '#ffc2b4'), 3: matcap('#07305c', '#2b9be6', '#c8f4ff') };
    const geo = coinGeometry();
    const inst = (g, m, cap) => {
      const q = new THREE.InstancedMesh(g, m, cap);
      q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      q.frustumCulled = false;
      q.count = 0;
      this.scene.add(q);
      return q;
    };
    this.coins = {};
    for (const k of [1, 2, 3]) {
      this.coins[k] = inst(geo, new THREE.MeshMatcapMaterial({ matcap: caps[k], map: this.tex.coin, color: rgb(1.35, 1.35, 1.35) }), 170);
    }
    const shiny = new THREE.MeshMatcapMaterial({ matcap: matcap('#4a4a50', '#cfcfd4', '#ffffff'), vertexColors: true, color: rgb(1.25, 1.25, 1.25) });
    this.pickups = {};
    for (const k of ['magnet', 'shield', 'boost', 'megacoin']) this.pickups[k] = inst(pickupGeometry(k), k === 'megacoin' ? this.coins[1].material : shiny, 10);
  }

  // ------------------------------------------------------------ layout

  // Work out the pieces of one segment. Runs once per segment; the result is only copied after that.
  _layout(seg) {
    const out = [];
    const fires = [];
    const yaw = DIRS[seg.dir].yaw;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const bx = seg.sx - this.ox, bz = seg.sz - this.oz;
    const rnd = mulberry(seg.id * 7919 + 13);
    const put = (name, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, tone = 1, warm = 0) => {
      const a = yaw + ry, ca = Math.cos(a), sa = Math.sin(a);
      out.push({ name, m: [ca * sx, 0, -sa * sx, 0, 0, sy, 0, 0, sa * sz, 0, ca * sz, 0, x * c + z * s + bx, y, -x * s + z * c + bz, 1], t: [tone * (1 + warm), tone, tone * (1 - warm)] });
    };
    const fire = (x, y, z, w, h, kind, up = null, r = 1, g = 1, b = 1) => {
      const u = up ? [up[0] * c, up[1], -up[0] * s] : [0, 1, 0];
      fires.push([x * c + z * s + bx, y, -x * s + z * c + bz, ...u, w, h, rnd() * 10, kind, r, g, b]);
    };
    const torch = (x, y, z, size = 1) => {
      put('brazier', x, y, z, rnd() * 3, size, size, size);
      fire(x, y + 0.34 * size, z, 0.95 * size, 1.55 * size, KIND.flame);
      fire(x, y + 0.85 * size, z, 2.7 * size, 2.7 * size, KIND.glow, null, 0.30, 0.13, 0.035);
    };
    const pool = (x, z, w, d = w) => fire(x, 0.03, z, w, d, KIND.pool, null, 0.34, 0.155, 0.04);

    if (seg.kind.startsWith('turn_')) this._layoutTurn(seg, put, torch, pool);
    else this._layoutStraight(seg, rnd, put, fire, torch, pool);
    seg.parts = out;
    seg.fires = fires;
  }

  _layoutTurn(seg, put, torch, pool) {
    const turnBack = [0, 0, -TURN_SIZE, Math.PI]; // half turn around the middle of the courtyard
    put('court');
    put('tower');
    put('medal');
    put('backwall');
    if (seg.kind === 'turn_left') { put('sidewall'); put('sign_left'); }
    else if (seg.kind === 'turn_right') { put('sidewall', ...turnBack); put('sign_right'); }
    else put('sign_both');
    torch(-2.7, 3.25, -TURN_SIZE - 0.4, 0.95);
    torch(2.7, 3.25, -TURN_SIZE - 0.4, 0.95);
    pool(0, -TURN_SIZE + 0.9, 6.4, 3.2);
  }

  _layoutStraight(seg, rnd, put, fire, torch, pool) {
    const o = seg.obstacle;
    const zone = seg.zone;
    const shape = o && o.mode === 'gap' ? 'gap' : (o && o.mode === 'narrow' ? 'narrow' : 'full');
    // pieces modelled for "left side missing" are turned round for the mirrored case
    const turned = shape === 'narrow' && o.safeSide < 0 ? [0, 0, -SEG_LEN, Math.PI] : [];
    const tone = 0.95 + rnd() * 0.1;
    const missing = shape === 'narrow' ? -o.safeSide : 0;

    if (zone === 'bridge') {
      put(`planks_${shape}`, ...(turned.length ? [...turned, 1, 1, 1, tone] : [0, 0, 0, 0, 1, 1, 1, tone]));
      put('trestle');
      for (const side of [-1, 1]) {
        if (side === missing) continue;
        const r = side > 0 ? [] : [0, 0, -SEG_LEN, Math.PI];
        put('rail', ...r);
        put('rope', ...r);
      }
    } else {
      put(`road_${shape}`, ...(turned.length ? [...turned, 1, 1, 1, tone] : [0, 0, 0, 0, 1, 1, 1, tone]));
      put(`viaduct_${shape}`, ...turned);
      for (const side of [-1, 1]) {
        for (let b = 0; b < 3; b++) {
          if (side === missing || (shape === 'gap' && b === 1)) continue;
          if (zone === 'cliff' && rnd() < 0.72) continue; // the cliff road has lost most of its walls
          put('curb', side * (HALF + 0.17), -0.02, -(b + 0.5) * 4, (rnd() - 0.5) * 0.03, 1, 0.8 + rnd() * 0.5, 0.97, 0.88 + rnd() * 0.24);
        }
        if (side !== missing && seg.kind !== 'start' && !seg.first && rnd() < (zone === 'cliff' ? 0.35 : 0.8)) {
          put('post', side * (HALF + 0.17), zone === 'cliff' ? -0.35 : 0, 0, 0, 1, 1, 1, 0.9 + rnd() * 0.2);
          if (seg.id % 2 === 1 || zone === 'inferno') torch(side * (HALF + 0.17), zone === 'cliff' ? 0.79 : 1.14, 0, 0.9);
        }
        if (zone !== 'inferno' && rnd() < 0.6) put('hang', side * 2.72, -0.12, -3 - rnd() * 6, side > 0 ? 0 : Math.PI, 1, 0.8 + rnd() * 0.5, 1);
      }
    }

    // greenery
    if (zone !== 'inferno' && seg.kind !== 'start') {
      const lush = zone === 'bridge' ? 0.85 : (zone === 'cliff' ? 0.3 : 0.62);
      for (const side of [-1, 1]) {
        for (const z of [-3, -9]) {
          if (rnd() > lush) continue;
          const k = 0.75 + rnd() * 0.5;
          const bxx = side * (HALF + (zone === 'bridge' ? 1.5 : 1.05) + rnd() * 0.9), by = -0.95 - rnd() * 0.5, bz2 = z + (rnd() - 0.5) * 4;
          put('bush', bxx, by, bz2, (rnd() - 0.5) * 0.5, rnd() < 0.5 ? k : -k, k, k, 0.82 + rnd() * 0.3);
          if (zone === 'bridge') put('stalk', bxx, by, bz2);
        }
      }
      if (seg.id % 2 === 0 || zone === 'bridge') {
        const side = seg.id % 4 < 2 ? -1 : 1;
        const k = 0.9 + rnd() * 0.3, z = -4 - rnd() * 4, turn = (rnd() - 0.5) * 0.9 + (side > 0 ? Math.PI : 0);
        const x = side * (HALF + 4.5 + rnd() * 2);
        put('trunk', x, -2.5, z, turn, k, k, k);
        put('crown', x, -2.5, z, turn, k, k, k, 0.9 + rnd() * 0.2);
      }
    }

    if (seg.gate && !(o && o.along < 4)) {
      put('gateA', 0, 0, -0.6);
      put('gateB', 0, 0, -0.6);
      torch(-4, 0.5, 0.9, 1.1);
      torch(4, 0.5, 0.9, 1.1);
    } else if (zone === 'inferno' && seg.id % 2 === 0 && !seg.first) { // high and well apart: a colonnade, not a lid
      put('ribA', 0, 0, -2);
      put('ribB', 0, 0, -2);
    }

    if (seg.kind === 'start') {
      put('hallA'); put('hallB'); put('hallDark');
      for (const x of [-2.95, 2.95]) torch(x, 0, 0.3, 1.35);
      pool(0, -1, 7, 5);
    }

    if (!o) return;
    const z = -o.along;
    if (shape === 'gap') put('lipacross', 0, 0, z + o.halfLen + 0.42);
    if (shape === 'narrow') put('lipalong', ...turned);
    if (o.type === 'root') {
      put('root', 0, 0, z, rnd() < 0.5 ? 0 : Math.PI);
      put('rootvine', 0, 0, z);
    } else if (o.type === 'fire_low') {
      put('trough', 0, 0, z);
      for (let i = -2; i <= 2; i++) fire(i * 1.06, 0.2, z, 1.25, 1.75, KIND.flame);
      fire(0, 0.8, z, 7.5, 3.2, KIND.glow, null, 0.26, 0.10, 0.025);
      pool(0, z, 8.5, 5);
    } else if (o.type === 'arch') {
      put('archlegs', 0, 0, z);
      put('archtop', 0, 0, z);
      put('ducksign', 0, 0, z);
      put('archvine', 0, 0, z, 0, rnd() < 0.5 ? 1 : -1);
    } else if (o.type === 'fire_high') {
      put('jets', 0, 0, z);
      put('ducksign', 0, 1.3, z - 0.18, 0, 0.74, 0.74, 1);
      for (const side of [-1, 1]) {
        fire(side * 2.2, 1.74, z, 1.35, 2.9, KIND.flame, [-side, 0, 0]);
        fire(side * 1.1, 1.74, z + 0.1, 1.1, 1.7, KIND.flame, [-side, 0, 0]);
      }
      fire(0, 1.74, z, 7, 2.6, KIND.glow, null, 0.28, 0.11, 0.025);
      pool(0, z, 7, 3.6);
    } else if (o.mode === 'pillar') {
      put('pillar', o.lat, 0, z);
      torch(o.lat, 3.66, z, 1.15);
      pool(o.lat, z, 4);
    }
  }

  // ------------------------------------------------------------ per frame

  setOrigin(x, z) {
    this.ox = x;
    this.oz = z;
    this.version = -1;
    this.relayout = true;
  }

  sync(track, wx, wz) {
    const far = (wx - this.atX) ** 2 + (wz - this.atZ) ** 2 > 144; // a segment further on
    if (this.version === track.version && !this.relayout && !far) return;
    this.atX = wx;
    this.atZ = wz;
    const live = [];
    track.forEachLive((s) => { // anything further off is lost in the haze anyway
      const dx = (s.sx + s.ex) / 2 - wx, dz = (s.sz + s.ez) / 2 - wz;
      if (dx * dx + dz * dz < DRAW_DIST * DRAW_DIST) live.push(s);
    });
    for (const s of live) if (!s.parts || this.relayout) this._layout(s);
    this.relayout = false;
    this.version = track.version;
    this.live = live;

    for (const k in this.part) this.part[k].count = 0;
    this.fires.begin();
    for (const s of live) {
      for (const p of s.parts) {
        const m = this.part[p.name];
        const i = m.count;
        if (i >= m.userData.cap) continue;
        m.instanceMatrix.array.set(p.m, i * 16);
        m.instanceColor.array.set(p.t, i * 3);
        m.count = i + 1;
      }
      for (const f of s.fires) this.fires.add(...f);
    }
    this.fires.end();
    for (const k in this.part) {
      const m = this.part[k];
      m.visible = m.count > 0;
      if (m.visible) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    }
    this.forest.plant(live, wx, wz, this.ox, this.oz);
  }

  // The temple at the start would swallow a camera that begins behind the runner.
  showHall(on) {
    for (const k of ['hallA', 'hallB', 'hallDark']) this.part[k].visible = on && this.part[k].count > 0;
  }

  setLeafTint(color) {
    for (const m of this.leafMats) m.color.copy(color);
    this.forest.mat.uniforms.uTint.value.copy(color);
  }

  // Coins and power-ups: spin, bob, glow. Positions come straight from the game.
  animate(dt, state) {
    this.time += dt;
    const t = this.time;
    this.fires.mat.uniforms.uTime.value = t;
    this.sparks.mat.uniforms.uTime.value = t;
    this.forest.mat.uniforms.uTime.value = t;
    this.forest.follow(state.wx - this.ox, state.wz - this.oz, this.ox, this.oz);
    const pulse = 0.86 + Math.sin(t * 7) * 0.24;
    this.mat.sign.color.setRGB(pulse * 1.3, pulse * 1.3, pulse * 1.3);

    for (const k of [1, 2, 3]) this.coins[k].count = 0;
    for (const k in this.pickups) this.pickups[k].count = 0;
    this.sparks.begin();
    const reach = 120 * 120;
    for (const seg of this.live || []) {
      for (const c of seg.coins) {
        if (c.collected) continue;
        const dx = c.wx - state.wx, dz = c.wz - state.wz;
        if (dx * dx + dz * dz > reach) continue;
        const m = this.coins[c.tier];
        if (m.count >= 170) continue;
        const a = t * 3.6 + c.id * 0.45;
        writeSpin(m.instanceMatrix.array, m.count++, c.wx - this.ox, c.y, c.wz - this.oz, a, 1);
      }
      const p = seg.powerup;
      if (p && !p.collected) {
        const m = this.pickups[p.type];
        if (m.count < 10) {
          const y = p.y + Math.sin(t * 3.4 + p.id) * 0.14;
          const x = p.wx - this.ox, z = p.wz - this.oz;
          writeSpin(m.instanceMatrix.array, m.count++, x, y, z, t * 2.2, 1.05);
          const g = GLOW[p.type];
          this.sparks.add(x, y, z, 0, 1, 0, 3.2, 3.2, 0, KIND.glow, g[0], g[1], g[2]);
          this.sparks.add(x, 0.03, z, 0, 1, 0, 2.6, 2.6, 0, KIND.pool, g[0], g[1], g[2]);
        }
      }
    }
    for (const m of [...Object.values(this.coins), ...Object.values(this.pickups)]) {
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = true;
    }
  }

  glow(x, y, z, size, r, g, b) { this.sparks.add(x, y, z, 0, 1, 0, size, size, 0, KIND.glow, r, g, b); }
  finish() { this.sparks.end(); }
}

const GLOW = { magnet: [0.8, 0.16, 0.16], shield: [0.14, 0.55, 0.85], boost: [0.85, 0.6, 0.1], megacoin: [0.8, 0.55, 0.14] };

function writeSpin(a, i, x, y, z, angle, s) {
  const c = Math.cos(angle) * s, n = Math.sin(angle) * s, o = i * 16;
  a[o] = c; a[o + 1] = 0; a[o + 2] = -n; a[o + 3] = 0;
  a[o + 4] = 0; a[o + 5] = s; a[o + 6] = 0; a[o + 7] = 0;
  a[o + 8] = n; a[o + 9] = 0; a[o + 10] = c; a[o + 11] = 0;
  a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
}
