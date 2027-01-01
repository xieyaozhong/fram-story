// TEMPLE RUN (神廟逃亡) — building blocks for the 3D world: shader tweaks, textures and a small geometry kit.

import * as THREE from '../lib/three.module.min.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';

export const SUN_DIR = new THREE.Vector3(0.50, 0.72, -0.48).normalize(); // where the light comes from, fixed in the world
export const SKY_SUN = new THREE.Vector3(0.47, 0.30, -0.83).normalize(); // where the sun is drawn: lower, so it shows above the path

// ---------------------------------------------------------------- shader chunks
// Fog also thickens with depth below the track (the canyon mist) and glows towards the sun. Applies to every material.
const sun = `vec3(${SKY_SUN.toArray().map((v) => v.toFixed(4)).join(', ')})`;
Object.assign(THREE.ShaderChunk, {
  fog_pars_vertex: `
#ifdef USE_FOG
  varying vec3 vFog; // x: distance, y: world height, z: sun glow
#endif`,
  fog_vertex: `
#ifdef USE_FOG
  vFog.x = length( mvPosition.xyz );
  vFog.y = dot( viewMatrix[1].xyz, mvPosition.xyz - viewMatrix[3].xyz );
  vec3 sunView = ( viewMatrix * vec4( ${sun}, 0.0 ) ).xyz;
  vFog.z = pow( max( dot( mvPosition.xyz / max( vFog.x, 0.01 ), sunView ), 0.0 ), 6.0 );
#endif`,
  fog_pars_fragment: `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying vec3 vFog;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
#endif`,
  fog_fragment: `
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFog.x * vFog.x );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFog.x );
  #endif
  fogFactor = max( fogFactor, smoothstep( 98.0, 148.0, vFog.x ) );
  float mist = 1.0 - smoothstep( -19.0, -2.2, vFog.y );
  fogFactor = 1.0 - ( 1.0 - fogFactor ) * ( 1.0 - mist );
  #ifdef FOG_TO_BLACK
    gl_FragColor.rgb *= 1.0 - fogFactor;
  #else
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * ( 1.0 + 0.30 * vFog.z ), fogFactor );
  #endif
#endif`,
  // Four taps with bilinear weights instead of Three's seventeen: soft enough, and far cheaper on phones.
  shadowmap_pars_fragment: THREE.ShaderChunk.shadowmap_pars_fragment.replace(
    /#else\s*(?:\/\/[^\n]*\n\s*)?shadow = texture2DCompare\( shadowMap, shadowCoord\.xy, shadowCoord\.z \);/,
    `#else
      vec2 ts = 1.0 / shadowMapSize;
      vec2 f = fract( shadowCoord.xy * shadowMapSize + 0.5 );
      vec2 b = shadowCoord.xy - f * ts;
      shadow = mix(
        mix( texture2DCompare( shadowMap, b, shadowCoord.z ), texture2DCompare( shadowMap, b + vec2( ts.x, 0.0 ), shadowCoord.z ), f.x ),
        mix( texture2DCompare( shadowMap, b + vec2( 0.0, ts.y ), shadowCoord.z ), texture2DCompare( shadowMap, b + ts, shadowCoord.z ), f.x ),
        f.y );`,
  ),
});

// ---------------------------------------------------------------- textures

const ASSET_V = '?v=tr7';

export function loadTexture(name, { repeat = true, srgb = true, anisotropy = 4, manager } = {}) {
  const tex = new THREE.TextureLoader(manager).load(`./assets/${name}${ASSET_V}`);
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function canvasTexture(w, h, draw, { srgb = true, repeat = false, mip = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (!mip) { tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; }
  return tex;
}

// Smooth tileable value noise, used by the sky, the flames and the foliage sway.
export function noiseTexture(size = 128) {
  const data = new Uint8Array(size * size * 4);
  const rnd = mulberry(91);
  const layer = (cells) => {
    const g = Array.from({ length: cells * cells }, rnd);
    return (x, y) => {
      const fx = (x / size) * cells, fy = (y / size) * cells;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const s = (t) => t * t * (3 - 2 * t);
      const ax = s(fx - x0), ay = s(fy - y0);
      const at = (i, j) => g[((j + cells) % cells) * cells + ((i + cells) % cells)];
      return (at(x0, y0) * (1 - ax) + at(x0 + 1, y0) * ax) * (1 - ay) + (at(x0, y0 + 1) * (1 - ax) + at(x0 + 1, y0 + 1) * ax) * ay;
    };
  };
  const ls = [[layer(4), 0.5], [layer(9), 0.27], [layer(21), 0.15], [layer(43), 0.08]];
  const ms = [[layer(6), 0.6], [layer(15), 0.4]];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      data[i] = 255 * ls.reduce((a, [f, w]) => a + f(x, y) * w, 0);
      data[i + 1] = 255 * ms.reduce((a, [f, w]) => a + f(x, y) * w, 0);
      data[i + 2] = 255 * rnd();
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// Lit-ball image for shiny metal: no lights or reflections needed, always reads as polished.
export function matcap(dark, mid, light) {
  return canvasTexture(128, 128, (g) => {
    g.fillStyle = dark;
    g.fillRect(0, 0, 128, 128);
    let r = g.createRadialGradient(54, 44, 4, 64, 62, 64);
    r.addColorStop(0, light);
    r.addColorStop(0.42, mid);
    r.addColorStop(0.86, dark);
    r.addColorStop(1, dark);
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    r = g.createRadialGradient(46, 34, 1, 46, 34, 24); // key highlight
    r.addColorStop(0, 'rgba(255,255,255,0.95)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    r = g.createRadialGradient(64, 64, 50, 64, 64, 63); // warm rim
    r.addColorStop(0, 'rgba(255,240,200,0)');
    r.addColorStop(0.75, 'rgba(255,240,200,0.34)');
    r.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
}

// ---------------------------------------------------------------- numbers

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Stable pseudo-random value for a point in space (equal points always get equal values).
export function hash3(x, y, z, s = 0) {
  const n = Math.sin(Math.round(x * 50) * 12.9898 + Math.round(y * 50) * 78.233 + Math.round(z * 50) * 37.719 + s * 9.17) * 43758.5453;
  return n - Math.floor(n);
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---------------------------------------------------------------- geometry

const MOSS = [0.80, 1.0, 0.62];

// Give a finished geometry world-scale UVs and baked shading, so textures never stretch.
function dress(g, { uv = 3, tone = 1, foot = 0.62, moss = 0.6, y0, y1, keepUv = false, shade } = {}) {
  g = g.index ? g.toNonIndexed() : g;
  const p = g.attributes.position;
  const n = g.attributes.normal;
  g.computeBoundingBox();
  const lo = y0 ?? g.boundingBox.min.y;
  const hi = y1 ?? g.boundingBox.max.y;
  const col = new Float32Array(p.count * 3);
  const uvs = keepUv ? null : new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = Math.abs(n.getX(i)), ny = n.getY(i), nz = Math.abs(n.getZ(i));
    const t = clamp01((y - lo) / Math.max(0.001, hi - lo));
    let k = tone * (foot + (1 - foot) * t);
    if (shade) k *= shade(x, y, z);
    const m = ny > 0.6 ? moss : 0;
    col[i * 3] = k * (1 + (MOSS[0] - 1) * m);
    col[i * 3 + 1] = k * (1 + (MOSS[1] - 1) * m);
    col[i * 3 + 2] = k * (1 + (MOSS[2] - 1) * m);
    if (uvs) {
      if (Math.abs(ny) > nx && Math.abs(ny) > nz) { uvs[i * 2] = x / uv; uvs[i * 2 + 1] = z / uv; }
      else if (nx > nz) { uvs[i * 2] = z / uv; uvs[i * 2 + 1] = y / uv; }
      else { uvs[i * 2] = x / uv; uvs[i * 2 + 1] = y / uv; }
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (uvs) g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  return g;
}

function place(g, { at = [0, 0, 0], rot = [0, 0, 0] } = {}) {
  g.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(1, 1, 1),
  ));
  return g;
}

// A block of stone; `wear` chips its corners.
export function block(w, h, d, o = {}) {
  const seg = o.wear ? [Math.max(1, Math.round(w / 0.9)), Math.max(1, Math.round(h / 0.9)), Math.max(1, Math.round(d / 0.9))] : [1, 1, 1];
  const g = new THREE.BoxGeometry(w, h, d, ...seg);
  if (o.wear) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const s = o.seed || 1;
      p.setXYZ(i,
        x + (hash3(x, y, z, s) - 0.5) * o.wear,
        y + (hash3(x, y, z, s + 1) - 0.5) * o.wear,
        z + (hash3(x, y, z, s + 2) - 0.5) * o.wear);
    }
    g.computeVertexNormals();
  }
  place(g, o);
  return dress(g, o);
}

// Column or cone section with flat faces.
export function prism(rTop, rBottom, h, sides, o = {}) {
  let g = new THREE.CylinderGeometry(rTop, rBottom, h, sides, o.rows || 1, !!o.open);
  if (sides <= 8) { g = g.toNonIndexed(); g.computeVertexNormals(); }
  if (o.spin) g.rotateY(o.spin);
  // wrap the texture around the column instead of projecting it
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, s = o.uv || 3;
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getY(i)) > 0.9) uv.setXY(i, p.getX(i) / s, p.getZ(i) / s);
    else uv.setXY(i, uv.getX(i) * Math.max(1, Math.round((6.283 * Math.max(rTop, rBottom)) / s)), p.getY(i) / s);
  }
  place(g, o);
  return dress(g, { ...o, keepUv: true });
}

// Tube through `pts` whose radius changes along the way: roots, trunks, ropes.
export function limb(pts, radius, { rows = 14, sides = 7, uv = 1.4, tone = 1, foot = 0.6, moss = 0.5, wobble = 0, seed = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(rows, false);
  const pos = [], nor = [], uvs = [], idx = [];
  const len = curve.getLength();
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const c = curve.getPointAt(t);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const dir = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
      const r = radius(t) * (1 + (hash3(i, j % sides, 0, seed) - 0.5) * wobble);
      pos.push(c.x + dir.x * r, c.y + dir.y * r, c.z + dir.z * r);
      nor.push(dir.x, dir.y, dir.z);
      uvs.push((j / sides) * Math.max(1, Math.round((6.283 * radius(0.5)) / uv)), (t * len) / uv);
    }
  }
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j, b = a + sides + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  // make sure the surface faces outwards whichever way the curve ran
  const a = new THREE.Vector3().fromArray(pos, idx[0] * 3), b = new THREE.Vector3().fromArray(pos, idx[1] * 3), c = new THREE.Vector3().fromArray(pos, idx[2] * 3);
  if (b.sub(a).cross(c.sub(a)).dot(new THREE.Vector3().fromArray(nor, idx[0] * 3)) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    g.setIndex(idx);
  }
  return dress(g, { tone, foot, moss, keepUv: true });
}

// Walkable floor from a grid of cells. Cells can be missing; the rim around a hole is broken and lighter.
export function floor(xs, zs, { keep = () => true, depth = 0.9, uv = 3, rough = 0.24, edge = 0.5, tone = 1 } = {}) {
  const nx = xs.length - 1, nz = zs.length - 1;
  const has = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && keep((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2);
  const inside = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz;
  const pos = [], nor = [], uvs = [], col = [];
  const x0 = xs[0], x1 = xs[nx];
  const vert = (i, j) => {
    let broken = false;
    for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]) if (inside(a, b) && !has(a, b)) broken = true;
    const x = xs[i] + (broken && i > 0 && i < nx ? (hash3(xs[i], 0, zs[j], 3) - 0.5) * 2 * rough : 0);
    const z = zs[j] + (broken && j > 0 && j < nz ? (hash3(xs[i], 1, zs[j], 5) - 0.5) * 2 * rough : 0);
    const side = clamp01(Math.min(x - x0, x1 - x) / edge);
    const k = tone * (0.60 + 0.40 * side) * (0.93 + hash3(xs[i], 2, zs[j], 7) * 0.14) * (broken ? 1.25 : 1);
    return { x, z, k, broken };
  };
  const tri = (a, b, c, n) => {
    for (const v of [a, b, c]) {
      pos.push(v[0], v[1], v[2]);
      nor.push(...n);
      if (n[1] > 0.5) uvs.push(v[0] / uv, v[2] / uv);
      else if (Math.abs(n[0]) > 0.5) uvs.push(v[2] / uv, v[1] / uv);
      else uvs.push(v[0] / uv, v[1] / uv);
      col.push(v[3], v[3], v[3]);
    }
  };
  const wall = (a, b, n) => {
    const da = depth * (a.broken ? 0.55 + hash3(a.x, 4, a.z) * 0.6 : 1), db = depth * (b.broken ? 0.55 + hash3(b.x, 4, b.z) * 0.6 : 1);
    const A = [a.x, 0, a.z, a.k * 0.9], B = [b.x, 0, b.z, b.k * 0.9], C = [b.x, -db, b.z, 0.34], D = [a.x, -da, a.z, 0.34];
    // wind so the face looks along n
    const ux = B[0] - A[0], uz = B[2] - A[2];
    const facing = (-uz) * n[0] + ux * n[2]; // (B-A) x down, horizontal part
    if (facing > 0) { tri(A, D, B, n); tri(B, D, C, n); } else { tri(A, B, D, n); tri(B, C, D, n); }
  };
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      if (!has(i, j)) continue;
      const a = vert(i, j), b = vert(i + 1, j), c = vert(i + 1, j + 1), d = vert(i, j + 1); // zs run towards -Z
      const V = (v) => [v.x, 0, v.z, v.k];
      tri(V(a), V(b), V(c), [0, 1, 0]);
      tri(V(a), V(c), V(d), [0, 1, 0]);
      if (!has(i - 1, j)) wall(a, d, [-1, 0, 0]);
      if (!has(i + 1, j)) wall(b, c, [1, 0, 0]);
      if (!has(i, j - 1)) wall(a, b, [0, 0, 1]);
      if (!has(i, j + 1)) wall(d, c, [0, 0, -1]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

// Flat shape in the (z, y) plane pushed `width` across the track: viaduct arches and broken piers.
export function slab(points, width, o = {}) {
  const shape = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(-Math.PI / 2);            // shape x -> world z, extrusion -> world -x
  g.translate(width / 2, 0, 0);
  const plain = g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g;
  plain.computeVertexNormals();
  return dress(plain, o);
}

// Picture card standing in the track's own (x, y) plane, so the runner always sees it face on.
export function card(w, h, { at = [0, 0, 0], rot = [0, 0, 0], uv = [0, 0, 1, 1], tone = 1, foot = 1 } = {}) {
  const g = new THREE.PlaneGeometry(w, h).toNonIndexed();
  const u = g.attributes.uv, p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = tone * (foot + (1 - foot) * (p.getY(i) / h + 0.5));
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
    u.setXY(i, uv[0] + (uv[2] - uv[0]) * u.getX(i), uv[1] + (uv[3] - uv[1]) * u.getY(i));
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return place(g, { at, rot });
}

export function spun(profile, sides, o = {}) { // lathe
  const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), sides);
  place(g, o);
  return dress(g, { uv: 1, ...o });
}

export function join(...parts) {
  const g = mergeGeometries(parts.flat());
  if (!g) throw new Error('geometry kit: parts do not match');
  for (const p of parts.flat()) p.dispose();
  return g;
}

// Solid colour for a whole piece (multiplies the baked shading).
export function tint(g, r, gr, b) {
  const c = g.attributes.color;
  for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * r, c.getY(i) * gr, c.getZ(i) * b);
  return g;
}
