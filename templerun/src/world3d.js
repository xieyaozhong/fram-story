// TEMPLE RUN (神廟逃亡) — Authentic 2011 Original Remaster 3D Engine
// Features Poly Haven CC0 PBR Normal-Mapped Mossy Stone/Wood/Bark, Alpha-Cutout Tropical Palm Fronds & Hanging Vines,
// Additive Photorealistic Fire Plumes, Embossed 3D Mayan Coins, Sculpted Humanoid Guy Dangerous & Green-Eyed Skullmonkeys!

import * as THREE from '../lib/three.module.min.js';
import { ZONES, getRunnerById } from './data.js?v=tr6';
import { TRACK_W, SEG_LEN, TURN_SIZE, DIRS, segToWorld } from './track.js?v=tr6';
import { TempleCharacterSystem } from './characters3d.js?v=tr6';

export class TempleWorld3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(ZONES[0].fogColor);
    this.scene.fog = new THREE.FogExp2(ZONES[0].fogColor, ZONES[0].fogDensity);

    this.camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.25, 220);
    this.time = 0;

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.segGroup = new THREE.Group();
    this.worldGroup.add(this.segGroup);
    this.fxGroup = new THREE.Group();
    this.worldGroup.add(this.fxGroup);

    this.animatedFlames = [];
    this.particles = [];
    this.idolGroup = null;
    this.skyMat = null;

    this._initTexturesAndMaterials();
    this._initLightingAndBackdrop();
    this.activeRunnerId = 'guy';
    this.glbRunner = null;
    this.glbMonkeys = null;
    this.charSys = new TempleCharacterSystem(this.greenGlowTex);
    this._initRunner('guy');
    this._initDemonMonkeys();
    this._initParticles();
    this.charSys.preloadAll().then(() => {
      this._mountGlbRunner(this.activeRunnerId);
      this._mountGlbMonkeys();
    });
    this.resize();
  }

  _loadTex(path, rx = 1, ry = 1, isColor = true) {
    const tex = new THREE.TextureLoader().load(path);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy?.() || 4);
    return tex;
  }

  _loadCutoutTex(path) {
    const tex = new THREE.TextureLoader().load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy?.() || 4);
    return tex;
  }

  _makeSunGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
    gr.addColorStop(0, 'rgba(255, 250, 220, 0.96)');
    gr.addColorStop(0.24, 'rgba(255, 228, 148, 0.78)');
    gr.addColorStop(0.58, 'rgba(255, 182, 82, 0.22)');
    gr.addColorStop(1, 'rgba(255, 168, 64, 0.0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _makeGreenGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(180, 255, 180, 1.0)');
    gr.addColorStop(0.35, 'rgba(40, 255, 96, 0.75)');
    gr.addColorStop(1, 'rgba(0, 180, 40, 0.0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _makeArrowTexture(mode) {
    // Weathered carved Aztec stone directional relief sign for 90° turn courtyards
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#362e26';
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#6c5c48'; g.lineWidth = 8;
    g.strokeRect(6, 6, 244, 116);
    g.fillStyle = '#ffd850';
    g.shadowColor = '#ff8c18';
    g.shadowBlur = 18;
    const drawArrow = (cx, dir) => {
      g.beginPath();
      g.moveTo(cx + dir * 48, 64);
      g.lineTo(cx + dir * 6, 26);
      g.lineTo(cx + dir * 6, 46);
      g.lineTo(cx - dir * 46, 46);
      g.lineTo(cx - dir * 46, 82);
      g.lineTo(cx + dir * 6, 82);
      g.lineTo(cx + dir * 6, 102);
      g.closePath();
      g.fill();
    };
    if (mode === 'left') drawArrow(128, -1);
    else if (mode === 'right') drawArrow(128, 1);
    else { drawArrow(66, -1); drawArrow(190, 1); }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _initTexturesAndMaterials() {
    // Authentic Poly Haven CC0 PBR Scans (Diffuse + Normal Maps!)
    const stoneDiff = this._loadTex('./assets/pbr_stone_diff.jpg?v=tr3', 1.6, 3.4, true);
    const stoneNorm = this._loadTex('./assets/pbr_stone_norm.jpg?v=tr3', 1.6, 3.4, false);
    const stoneSqDiff = this._loadTex('./assets/pbr_stone_diff.jpg?v=tr3', 1.6, 1.6, true);
    const stoneSqNorm = this._loadTex('./assets/pbr_stone_norm.jpg?v=tr3', 1.6, 1.6, false);

    const wallDiff = this._loadTex('./assets/pbr_wall_diff.jpg?v=tr3', 2.4, 0.9, true);
    const wallNorm = this._loadTex('./assets/pbr_wall_norm.jpg?v=tr3', 2.4, 0.9, false);
    const wallPillarDiff = this._loadTex('./assets/pbr_wall_diff.jpg?v=tr3', 1.2, 1.8, true);
    const wallPillarNorm = this._loadTex('./assets/pbr_wall_norm.jpg?v=tr3', 1.2, 1.8, false);
    const wallAztec = this._loadTex('./assets/tex_wall.jpg?v=tr3', 1.6, 1.0, true);

    const woodDiff = this._loadTex('./assets/pbr_wood_diff.jpg?v=tr3', 1.2, 3.2, true);
    const woodNorm = this._loadTex('./assets/pbr_wood_norm.jpg?v=tr3', 1.2, 3.2, false);

    const barkDiff = this._loadTex('./assets/pbr_bark_diff.jpg?v=tr3', 2.0, 2.0, true);
    const barkNorm = this._loadTex('./assets/pbr_bark_norm.jpg?v=tr3', 2.0, 2.0, false);

    // Alpha-Cutout Tropical Foliage, Hanging Vines, Embossed Mayan Coin & Additive Flame Plume!
    const palmTex = this._loadCutoutTex('./assets/palm_frond.png?v=tr3');
    const vineTex = this._loadCutoutTex('./assets/jungle_vines.png?v=tr3');
    const coinTex = this._loadCutoutTex('./assets/coin_gold.png?v=tr3');
    const flameTex = this._loadCutoutTex('./assets/flame_plume.jpg?v=tr3');
    this.greenGlowTex = this._makeGreenGlowTexture();

    this.mat = {
      stoneRoad: new THREE.MeshStandardMaterial({
        map: stoneDiff, normalMap: stoneNorm, normalScale: new THREE.Vector2(1.15, 1.15),
        color: 0xe8e0cf, roughness: 0.88, metalness: 0.04,
      }),
      stoneSq: new THREE.MeshStandardMaterial({
        map: stoneSqDiff, normalMap: stoneSqNorm, normalScale: new THREE.Vector2(1.15, 1.15),
        color: 0xe8e0cf, roughness: 0.88, metalness: 0.04,
      }),
      wall: new THREE.MeshStandardMaterial({
        map: wallDiff, normalMap: wallNorm, normalScale: new THREE.Vector2(1.3, 1.3),
        color: 0xd8d0be, roughness: 0.92, metalness: 0.03,
      }),
      wallAztec: new THREE.MeshStandardMaterial({
        map: wallAztec, normalMap: wallNorm, normalScale: new THREE.Vector2(0.85, 0.85),
        color: 0xd6c7a8, roughness: 0.88, metalness: 0.04,
      }),
      wallPillar: new THREE.MeshStandardMaterial({
        map: wallPillarDiff, normalMap: wallPillarNorm, normalScale: new THREE.Vector2(1.25, 1.25),
        color: 0xd8d0be, roughness: 0.9, metalness: 0.04,
      }),
      woodRoad: new THREE.MeshStandardMaterial({
        map: woodDiff, normalMap: woodNorm, normalScale: new THREE.Vector2(1.2, 1.2),
        color: 0xd8ccb8, roughness: 0.92, metalness: 0.03,
      }),
      bark: new THREE.MeshStandardMaterial({
        map: barkDiff, normalMap: barkNorm, normalScale: new THREE.Vector2(1.35, 1.35),
        color: 0xc2b29c, roughness: 0.95, metalness: 0.02,
      }),
      woodPost: new THREE.MeshStandardMaterial({ map: woodDiff, color: 0x8c7054, roughness: 0.95 }),
      rope: new THREE.MeshStandardMaterial({ color: 0x9b7e54, roughness: 0.95 }),
      darkStone: new THREE.MeshStandardMaterial({ color: 0x38322c, roughness: 0.92 }),
      palmLeaf: new THREE.MeshStandardMaterial({
        map: palmTex, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.72, metalness: 0.04,
      }),
      vines: new THREE.MeshStandardMaterial({
        map: vineTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.82,
      }),
      // Luminous Embossed 3D Mayan Coins (Gold 1x, Ruby Red 2x, Sapphire Blue 3x!)
      goldRim: new THREE.MeshStandardMaterial({
        color: 0xffd238, emissive: 0x804e00, emissiveIntensity: 0.55, roughness: 0.22, metalness: 0.85,
      }),
      goldFace: new THREE.MeshStandardMaterial({
        map: coinTex, color: 0xfff0a8, emissive: 0x9c6408, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.72,
      }),
      redRim: new THREE.MeshStandardMaterial({
        color: 0xff3b30, emissive: 0x980c12, emissiveIntensity: 0.6, roughness: 0.22, metalness: 0.78,
      }),
      redFace: new THREE.MeshStandardMaterial({
        map: coinTex, color: 0xff6258, emissive: 0xa41418, emissiveIntensity: 0.62, roughness: 0.24, metalness: 0.7,
      }),
      blueRim: new THREE.MeshStandardMaterial({
        color: 0x2cc8ff, emissive: 0x0a5e96, emissiveIntensity: 0.62, roughness: 0.2, metalness: 0.8,
      }),
      blueFace: new THREE.MeshStandardMaterial({
        map: coinTex, color: 0x62dcff, emissive: 0x0e6cb0, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.72,
      }),
      // Additive Photorealistic Roaring Fire Plume Material (ZERO cone geometry!)
      flameSprite: new THREE.MeshBasicMaterial({
        map: flameTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      arrowLeft: new THREE.MeshBasicMaterial({ map: this._makeArrowTexture('left') }),
      arrowRight: new THREE.MeshBasicMaterial({ map: this._makeArrowTexture('right') }),
      arrowBoth: new THREE.MeshBasicMaterial({ map: this._makeArrowTexture('both') }),
      magnetRed: new THREE.MeshStandardMaterial({ color: 0xe62834, emissive: 0x800c14, emissiveIntensity: 0.55, metalness: 0.55, roughness: 0.25 }),
      magnetTip: new THREE.MeshStandardMaterial({ color: 0xe8edf4, emissive: 0x364454, emissiveIntensity: 0.35, metalness: 0.88, roughness: 0.18 }),
      shieldMat: new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x1088a8, emissiveIntensity: 0.8, transparent: true, opacity: 0.84 }),
      boostMat: new THREE.MeshStandardMaterial({ color: 0xffe448, emissive: 0xd47200, emissiveIntensity: 0.85, metalness: 0.55, roughness: 0.2 }),
    };

    // Multi-material Coin Arrays: [sideRim, topFace, bottomFace]
    this.coinMats = {
      1: [this.mat.goldRim, this.mat.goldFace, this.mat.goldFace],
      2: [this.mat.redRim, this.mat.redFace, this.mat.redFace],
      3: [this.mat.blueRim, this.mat.blueFace, this.mat.blueFace],
    };

    this.geo = {
      coin: new THREE.CylinderGeometry(0.31, 0.31, 0.085, 20),
      megaCoin: new THREE.CylinderGeometry(0.62, 0.62, 0.15, 22),
      flameCard: new THREE.PlaneGeometry(1.15, 1.85),
      flameHorizCard: new THREE.PlaneGeometry(1.3, 2.3),
      frondPlane: new THREE.PlaneGeometry(2.5, 4.6),
      vineCard: new THREE.PlaneGeometry(TRACK_W + 0.6, 2.4),
      powerRing: new THREE.TorusGeometry(0.75, 0.065, 8, 22),
      pillar: new THREE.BoxGeometry(1.18, 3.9, 1.18),
      brazierBowl: new THREE.CylinderGeometry(0.46, 0.26, 0.55, 8),
      coconut: new THREE.SphereGeometry(0.22, 8, 7),
      supportCol: new THREE.BoxGeometry(1.18, 24, 1.18),
    };
    this.geo.coin.rotateX(Math.PI / 2);
    this.geo.megaCoin.rotateX(Math.PI / 2);

    // Pre-build curved gnarled jungle tree root geometry (organic twisting log across the road!)
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-TRACK_W * 0.62, -0.35, 0.22),
      new THREE.Vector3(-TRACK_W * 0.28, 0.56, -0.18),
      new THREE.Vector3(0.0,             0.72, 0.12),
      new THREE.Vector3(TRACK_W * 0.26,  0.54, -0.14),
      new THREE.Vector3(TRACK_W * 0.62,  -0.30, 0.2),
    ]);
    this.geo.gnarledRoot = new THREE.TubeGeometry(rootCurve, 22, 0.44, 10, false);

    // Curved realistic tropical palm trunk!
    const palmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -6.5, 0),
      new THREE.Vector3(0.35, -1.8, 0.1),
      new THREE.Vector3(-0.35, 2.8, -0.15),
      new THREE.Vector3(-0.95, 6.6, 0),
    ]);
    this.geo.palmTrunk = new THREE.TubeGeometry(palmCurve, 12, 0.30, 7, false);
  }

  _initLightingAndBackdrop() {
    this.hemiLight = new THREE.HemisphereLight(0xfff0cc, 0x264830, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe9b8, 1.75);
    this.sunLight.position.set(24, 42, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 120;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.runnerLight = new THREE.PointLight(0xffbe68, 2.4, 24, 1.5);
    this.scene.add(this.runnerLight);

    this.backdropGroup = new THREE.Group();
    this.scene.add(this.backdropGroup);

    // Atmospheric Sunlit Jungle Sky Dome
    const skyGeo = new THREE.SphereGeometry(195, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(ZONES[0].skyTop) },
        horizonColor: { value: new THREE.Color(ZONES[0].skyHorizon) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp((normalize(vWorldPos).y + 0.08) * 1.65, 0.0, 1.0);
          vec3 col = mix(horizonColor, topColor, pow(h, 0.65));
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.backdropGroup.add(new THREE.Mesh(skyGeo, this.skyMat));

    // Soft Glowing Sun Halo in distant misty jungle sky
    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this._makeSunGlowTexture(), transparent: true, fog: false, depthWrite: false })
    );
    sunSprite.position.set(56, 52, -155);
    sunSprite.scale.set(52, 52, 1);
    this.backdropGroup.add(sunSprite);

    // Deep Misty Swamp/Jungle River Canyon Floor Far Below!
    const canyonFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(460, 460),
      new THREE.MeshLambertMaterial({ color: 0x163d28 })
    );
    canyonFloor.rotation.x = -Math.PI / 2;
    canyonFloor.position.y = -21;
    this.backdropGroup.add(canyonFloor);

    // Layered Rainforest Canopy Hills rising through the jungle mist below
    const canopyGeo = new THREE.DodecahedronGeometry(16, 1);
    const canopyMat1 = new THREE.MeshLambertMaterial({ color: 0x1e512c });
    const canopyMat2 = new THREE.MeshLambertMaterial({ color: 0x2b6635 });
    const hillCoords = [
      [-48, -58, 1.15], [52, -62, 1.25], [-88, -110, 1.55], [84, -104, 1.45],
      [-28, -115, 1.35], [32, -120, 1.35], [-112, -25, 1.35], [115, -30, 1.35],
      [-65, -20, 1.05], [68, -18, 1.08], [0, -82, 1.2],
    ];
    hillCoords.forEach(([hx, hz, hs], idx) => {
      const m = new THREE.Mesh(canopyGeo, idx % 2 === 0 ? canopyMat1 : canopyMat2);
      m.position.set(hx, -20 + hs * 4.5, hz);
      m.scale.set(hs * 1.5, hs * 0.72, hs * 1.4);
      this.backdropGroup.add(m);
    });

    // Monumental Weathered Mossy Mayan Step Pyramids around the horizon!
    const pyrMat = new THREE.MeshStandardMaterial({
      map: this.mat.wall.map,
      normalMap: this.mat.wall.normalMap,
      color: 0xb2a58c,
      roughness: 0.94,
    });
    const stairMat = new THREE.MeshLambertMaterial({ color: 0x5c5346 });
    const pyrCoords = [
      [-68, -116, 1.22], [74, -124, 1.38], [-122, -42, 1.12], [126, -46, 1.18], [0, -148, 1.52],
    ];
    for (const [px, pz, sc] of pyrCoords) {
      const pg = new THREE.Group();
      for (let tier = 0; tier < 5; tier++) {
        const w = (24 - tier * 4.1) * sc;
        const h = 4.6 * sc;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), pyrMat);
        box.position.y = -21 + tier * h + h * 0.5;
        pg.add(box);
      }
      const stairs = new THREE.Mesh(new THREE.BoxGeometry(5.2 * sc, 23 * sc, 4.2 * sc), stairMat);
      stairs.position.set(0, -21 + 11.5 * sc, 7.2 * sc);
      stairs.rotation.x = -0.36;
      pg.add(stairs);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(6.2 * sc, 4.4 * sc, 6.2 * sc), pyrMat);
      cap.position.y = -21 + 5 * 4.6 * sc + 2.2 * sc;
      pg.add(cap);
      pg.position.set(px, 0, pz);
      this.backdropGroup.add(pg);
    }
  }

  _initRunner(runnerId) {
    // AUTHENTIC ORIGINAL 2011 GUY DANGEROUS & RUNNERS — Smooth Sculpted Athletic Humanoid Proportions!
    // (Short ginger-red hair, tattered khaki safari short-sleeve shirt, muscular forearms, olive cargo pants, brown boots — NO hat, NO box backpack!)
    if (this.runnerRoot) this.worldGroup.remove(this.runnerRoot);
    const info = getRunnerById(runnerId);
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const shirtMat = new THREE.MeshStandardMaterial({ color: info.shirt, roughness: 0.78 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: info.pants, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: info.skin, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: info.hair, roughness: 0.75 });
    const beltMat = new THREE.MeshStandardMaterial({ color: info.accent, roughness: 0.65 });
    const bootMat = new THREE.MeshStandardMaterial({ color: info.boots || 0x3a2414, roughness: 0.88 });

    // Sculpted Athletic Torso (V-taper chest + waist + collar + utility belt!)
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.62, 12), shirtMat);
    chest.scale.set(1.18, 1.0, 0.74);
    chest.position.y = 1.24;
    chest.castShadow = true;
    rig.add(chest);

    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.22, 12), pantsMat);
    hips.scale.set(1.12, 1.0, 0.78);
    hips.position.y = 0.86;
    rig.add(hips);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.08, 12), beltMat);
    belt.scale.set(1.15, 1.0, 0.82);
    belt.position.y = 0.94;
    rig.add(belt);

    // Subtle safari shirt shoulder collar + explorer leather cross-strap
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 7, 14), shirtMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.54;
    rig.add(collar);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 10), skinMat);
    neck.position.y = 1.60;
    rig.add(neck);

    // Sculpted Head + Authentic Hair (NO fedora hat on Guy Dangerous!)
    const head = new THREE.Group();
    head.position.set(0, 1.77, 0);
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), skinMat);
    cranium.scale.set(0.95, 1.08, 1.0);
    cranium.castShadow = true;
    head.add(cranium);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.188, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hairCap.scale.set(0.98, 1.05, 1.06);
    hairCap.position.set(0, 0.03, 0.015);
    head.add(hairCap);

    if (info.hairStyle === 'short') {
      // Classic Guy Dangerous tousled ginger-red hair tufts!
      const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), hairMat);
      backHair.scale.set(1.02, 0.72, 0.68);
      backHair.position.set(0, -0.02, 0.08);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 7), hairMat);
      tuft.position.set(0, 0.19, -0.05);
      tuft.rotation.x = 0.45;
      head.add(backHair, tuft);
    } else if (info.hairStyle === 'ponytail') {
      const pony = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 9), hairMat);
      pony.position.set(0, -0.06, 0.22);
      pony.rotation.x = 2.55;
      head.add(pony);
    }
    rig.add(head);

    // Articulated Sculpted Arms (Short safari sleeve + muscular bare tan forearm + fist!)
    const makeArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.31, 1.48, 0);
      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), shirtMat);
      shoulder.add(deltoid);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.24, 10), shirtMat);
      sleeve.position.y = -0.14;
      sleeve.castShadow = true;
      shoulder.add(sleeve);

      const elbow = new THREE.Group();
      elbow.position.y = -0.26;
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.30, 10), skinMat);
      forearm.position.y = -0.15;
      forearm.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
      hand.position.y = -0.32;
      elbow.add(forearm, hand);
      elbow.rotation.x = -0.85; // authentic bent runner elbow!
      shoulder.add(elbow);
      return { shoulder, elbow };
    };
    const leftArmObj = makeArm(-1);
    const rightArmObj = makeArm(1);
    rig.add(leftArmObj.shoulder, rightArmObj.shoulder);

    // Articulated Sculpted Legs (Thigh + Knee + Calf + Rugged Brown Hiking Boot!)
    const makeLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.13, 0.80, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.40, 10), pantsMat);
      thigh.position.y = -0.20;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.40;
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.30, 10), pantsMat);
      calf.position.y = -0.15;
      calf.castShadow = true;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.25), bootMat);
      boot.position.set(0, -0.34, -0.04);
      boot.castShadow = true;
      knee.add(calf, boot);
      hip.add(knee);
      return { hip, knee };
    };
    const leftLegObj = makeLeg(-1);
    const rightLegObj = makeLeg(1);
    rig.add(leftLegObj.hip, rightLegObj.hip);

    // Crisp Ground Contact Shadow beneath feet
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.03;
    root.add(shadowDisc);

    // Power-Up Visual Auras on Runner
    const shieldSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0x4ef0ff, transparent: true, opacity: 0.26 })
    );
    shieldSphere.position.y = 1.02;
    shieldSphere.visible = false;
    root.add(shieldSphere);

    const magnetRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.055, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.78 })
    );
    magnetRing.rotation.x = Math.PI / 2;
    magnetRing.position.y = 1.02;
    magnetRing.visible = false;
    root.add(magnetRing);

    const boostCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 3.2, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffcc42, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    boostCone.rotation.x = -Math.PI / 2;
    boostCone.position.set(0, 1.02, 0.85);
    boostCone.visible = false;
    root.add(boostCone);

    this.runnerRoot = root;
    this.runnerParts = {
      rig, head, shadowDisc, shieldSphere, magnetRing, boostCone,
      leftArm: leftArmObj.shoulder, rightArm: rightArmObj.shoulder,
      leftElbow: leftArmObj.elbow, rightElbow: rightArmObj.elbow,
      leftLeg: leftLegObj.hip, rightLeg: rightLegObj.hip,
      leftKnee: leftLegObj.knee, rightKnee: rightLegObj.knee,
    };
    this.worldGroup.add(root);
  }

  _mountGlbRunner(runnerId) {
    if (!this.charSys?.ready || !this.runnerRoot) return;
    if (this.glbRunner) {
      this.runnerRoot.remove(this.glbRunner.container);
      this.glbRunner = null;
    }
    const built = this.charSys.buildRunnerModel(runnerId);
    if (built) {
      this.glbRunner = built;
      this.runnerRoot.add(built.container);
      // Hide procedural fallback rig once real SkinnedMesh GLB character is mounted!
      if (this.runnerParts?.rig) this.runnerParts.rig.visible = false;
    }
  }

  _mountGlbMonkeys() {
    if (!this.charSys?.ready || !this.monkeysGroup) return;
    if (this.glbMonkeys) {
      this.monkeysGroup.remove(this.glbMonkeys.group);
      this.glbMonkeys = null;
    }
    const built = this.charSys.buildDemonMonkeySquad();
    if (built) {
      this.glbMonkeys = built;
      this.monkeysGroup.add(built.group);
      // Hide procedural fallback monkeys once real SkinnedMesh Demon Skullmonkeys are mounted!
      for (const mk of this.monkeys) mk.group.visible = false;
    }
  }

  setRunnerSkin(runnerId) {
    this.activeRunnerId = runnerId;
    const pos = this.runnerRoot ? this.runnerRoot.position.clone() : new THREE.Vector3();
    const rotY = this.runnerRoot ? this.runnerRoot.rotation.y : 0;
    this._initRunner(runnerId);
    this.runnerRoot.position.copy(pos);
    this.runnerRoot.rotation.y = rotY;
    if (this.charSys?.ready) this._mountGlbRunner(runnerId);
  }

  _initDemonMonkeys() {
    // AUTHENTIC 2011 ORIGINAL EVIL DEMON SKULLMONKEYS!
    // Lean dark-furred muscular apes bounding on all fours, bleached skeletal skull heads,
    // vivid GLOWING EMERALD-GREEN EYES & curving dark tails!
    this.monkeysGroup = new THREE.Group();
    this.monkeys = [];
    const furMat = new THREE.MeshStandardMaterial({ color: 0x16141a, roughness: 0.9 });
    const furHighlight = new THREE.MeshStandardMaterial({ color: 0x2b2632, roughness: 0.85 });
    const skullMat = new THREE.MeshStandardMaterial({ color: 0xe8dec8, roughness: 0.58 });
    const socketMat = new THREE.MeshBasicMaterial({ color: 0x0b0a0c });
    const greenEyeMat = new THREE.MeshBasicMaterial({ color: 0x32ff68 });
    const eyeGlowMat = new THREE.SpriteMaterial({
      map: this.greenGlowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    });

    const offsets = [
      { lat: 0,     back: 0.45, scale: 0.98, phase: 0 },
      { lat: -1.48, back: 1.15, scale: 0.88, phase: 2.1 },
      { lat: 1.48,  back: 1.25, scale: 0.88, phase: 4.2 },
    ];
    for (const o of offsets) {
      const m = new THREE.Group();

      // Low quadrupedal hunched muscular ape spine & haunches!
      const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.55, 6, 10), furMat);
      spine.rotation.x = Math.PI * 0.44;
      spine.position.set(0, 0.72, 0.05);
      spine.castShadow = true;
      m.add(spine);

      const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), furHighlight);
      shoulders.scale.set(1.18, 0.78, 0.9);
      shoulders.position.set(0, 0.88, -0.26);
      m.add(shoulders);

      // Bleached White Skeletal Ape Skull Head!
      const skullGroup = new THREE.Group();
      skullGroup.position.set(0, 1.05, -0.52);
      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.25, 11, 9), skullMat);
      cranium.scale.set(0.95, 0.98, 1.12);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.22), skullMat);
      snout.position.set(0, -0.10, -0.18);
      // Dark fur nape mane so rear view has dramatic dark-fur + skeletal-bone contrast!
      const mane = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), furMat);
      mane.position.set(0, 0.02, 0.12);
      skullGroup.add(cranium, snout, mane);

      // Hollow Dark Sockets + Vivid GLOWING EMERALD-GREEN EYES (signature Temple Run 1 terror!)
      for (const side of [-1, 1]) {
        const sock = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 7), socketMat);
        sock.position.set(side * 0.11, 0.04, -0.22);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), greenEyeMat);
        eye.position.set(side * 0.12, 0.04, -0.26);
        const glow = new THREE.Sprite(eyeGlowMat);
        glow.position.set(side * 0.14, 0.05, -0.28);
        glow.scale.set(0.42, 0.42, 1);
        skullGroup.add(sock, eye, glow);
      }
      m.add(skullGroup);

      // Long loping ape forelimbs & hind legs galloping on all fours!
      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.68, 5, 8), furMat);
      armL.position.set(-0.40, 0.50, -0.28);
      const armR = armL.clone(); armR.position.x = 0.40;
      const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.52, 5, 8), furMat);
      legL.position.set(-0.28, 0.42, 0.34);
      const legR = legL.clone(); legR.position.x = 0.28;
      m.add(armL, armR, legL, legR);

      // Whipping curved dark demon monkey tail!
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.065, 1.05, 6), furHighlight);
      tail.position.set(0, 0.88, 0.68);
      tail.rotation.x = 0.92;
      m.add(tail);

      m.scale.setScalar(o.scale);
      this.monkeysGroup.add(m);
      this.monkeys.push({ group: m, armL, armR, legL, legR, tail, ...o });
    }
    this.worldGroup.add(this.monkeysGroup);
  }

  _initParticles() {
    this.particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  }

  spawnBurst(x, y, z, color, count = 10, spread = 4.5) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 90) {
        const old = this.particles.shift();
        this.fxGroup.remove(old.mesh);
      }
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.set(x, y, z);
      this.fxGroup.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * spread,
        vy: 1.5 + Math.random() * spread * 0.85,
        vz: (Math.random() - 0.5) * spread,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  clearTrackMeshes() {
    while (this.segGroup.children.length > 0) this.segGroup.remove(this.segGroup.children[0]);
    while (this.fxGroup.children.length > 0) this.fxGroup.remove(this.fxGroup.children[0]);
    this.animatedFlames = [];
    this.particles = [];
    this.idolGroup = null;
  }

  removeSegmentMesh(seg) {
    if (seg.mesh) {
      this.segGroup.remove(seg.mesh);
      seg.mesh = null;
    }
    this.animatedFlames = this.animatedFlames.filter((f) => !f.seg.removed);
  }

  syncTrackMeshes(track) {
    for (const seg of track.segments) {
      if (!seg.mesh) {
        seg.mesh = this._buildSegmentMesh(seg);
        this.segGroup.add(seg.mesh);
      }
      if (seg.kind === 'turn_t' && seg.resolved && seg.mesh.userData) {
        if (seg.chosenSide < 0 && seg.mesh.userData.leftStub) seg.mesh.userData.leftStub.visible = false;
        if (seg.chosenSide > 0 && seg.mesh.userData.rightStub) seg.mesh.userData.rightStub.visible = false;
      }
    }
  }

  shiftWorldMeshes(dx, dz) {
    for (const child of this.segGroup.children) {
      child.position.x -= dx;
      child.position.z -= dz;
    }
    for (const p of this.particles) {
      p.mesh.position.x -= dx;
      p.mesh.position.z -= dz;
    }
  }

  _addFirePlume(parent, seg, x, y, z, scale = 1.0, horizontal = false) {
    // Crossed additive photorealistic flame cards — zero cone polygons!
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const geo = horizontal ? this.geo.flameHorizCard : this.geo.flameCard;
    const p1 = new THREE.Mesh(geo, this.mat.flameSprite);
    const p2 = new THREE.Mesh(geo, this.mat.flameSprite);
    p2.rotation.y = Math.PI * 0.5;
    if (horizontal) {
      p1.rotation.z = Math.PI * 0.5;
      p2.rotation.z = Math.PI * 0.5;
      p2.rotation.x = Math.PI * 0.5;
    }
    grp.add(p1, p2);
    grp.scale.setScalar(scale);
    parent.add(grp);
    this.animatedFlames.push({ grp, baseScale: scale, phase: Math.random() * 6.28, seg });
  }

  _addBrazier(parent, seg, x, y, z) {
    const bowl = new THREE.Mesh(this.geo.brazierBowl, this.mat.darkStone);
    bowl.position.set(x, y + 0.28, z);
    parent.add(bowl);
    this._addFirePlume(parent, seg, x, y + 1.05, z, 0.85, false);
  }

  _addPalmTree(parent, seg, x, z, side) {
    // Realistic Tropical Palm Tree with curved PBR bark trunk & 8 alpha-cutout feathered palm fronds!
    const palm = new THREE.Group();
    palm.position.set(x, -2.5, z);
    if (side > 0) palm.scale.x = -1; // curve gently inward over the ancient path!

    const trunk = new THREE.Mesh(this.geo.palmTrunk, this.mat.bark);
    palm.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(-0.95, 6.5, 0);
    const frondCount = 8;
    for (let i = 0; i < frondCount; i++) {
      const ang = (i / frondCount) * Math.PI * 2 + seg.id * 0.5;
      const piv = new THREE.Group();
      piv.rotation.y = ang;
      const leaf = new THREE.Mesh(this.geo.frondPlane, this.mat.palmLeaf);
      leaf.position.set(0, 0.45, 2.0);
      leaf.rotation.x = 1.08 + (i % 2) * 0.18;
      piv.add(leaf);
      crown.add(piv);
    }
    for (let ci = 0; ci < 3; ci++) {
      const coco = new THREE.Mesh(this.geo.coconut, this.mat.bark);
      coco.position.set(Math.cos(ci * 2.1) * 0.3, -0.25, Math.sin(ci * 2.1) * 0.3);
      crown.add(coco);
    }
    palm.add(crown);
    parent.add(palm);
  }

  _addJungleSideDecor(g, seg) {
    // Tall weathered mossy stone aqueduct piers extending seamlessly down into the ravine
    const colL = new THREE.Mesh(this.geo.supportCol, this.mat.wallPillar);
    colL.position.set(-TRACK_W * 0.45, -12.2, -SEG_LEN * 0.5);
    const colR = colL.clone();
    colR.position.x = TRACK_W * 0.45;
    g.add(colL, colR);

    // Realistic feathered Jungle Palm Trees flanking the mossy viaduct!
    if (seg.id % 2 === 0 && seg.zone !== 'inferno') {
      const side = seg.id % 4 === 0 ? -1 : 1;
      this._addPalmTree(g, seg, side * (TRACK_W * 0.5 + 3.2), -SEG_LEN * 0.46, side);
    }

    // Flickering Fire Braziers along the ruins
    if (seg.zone === 'inferno' || seg.id % 2 === 1) {
      this._addBrazier(g, seg, -TRACK_W * 0.5 - 0.14, 0.52, -SEG_LEN * 0.5);
      this._addBrazier(g, seg, TRACK_W * 0.5 + 0.14, 0.52, -SEG_LEN * 0.5);
    }
  }

  _buildPowerUpMesh(p) {
    const pg = new THREE.Group();
    if (p.type === 'magnet') {
      // Authentic 3D Red & Silver Horseshoe Magnet!
      const u = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 10, 18, Math.PI), this.mat.magnetRed);
      const tipL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 10), this.mat.magnetTip);
      tipL.position.set(-0.42, -0.12, 0);
      const tipR = tipL.clone(); tipR.position.x = 0.42;
      pg.add(u, tipL, tipR);
    } else if (p.type === 'shield') {
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), this.mat.shieldMat);
      pg.add(core);
    } else if (p.type === 'boost') {
      const bolt = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), this.mat.boostMat);
      bolt.scale.set(0.75, 1.35, 0.75);
      pg.add(bolt);
    } else {
      const mc = new THREE.Mesh(this.geo.megaCoin, this.coinMats[1]);
      pg.add(mc);
    }
    const halo = new THREE.Mesh(this.geo.powerRing, this.mat.goldRim);
    pg.add(halo);
    pg.position.set(p.lat, p.y, -p.along);
    return pg;
  }

  _buildSegmentMesh(seg) {
    const g = new THREE.Group();
    g.position.set(seg.sx, 0, seg.sz);
    g.rotation.y = DIRS[seg.dir].yaw;

    if (seg.kind.startsWith('turn_')) {
      this._buildTurnCourtyard(g, seg);
      return g;
    }

    const isWood = seg.zone === 'bridge';
    const roadMat = isWood ? this.mat.woodRoad : this.mat.stoneRoad;
    const obs = seg.obstacle;

    // 1. PBR Normal-Mapped Road Deck
    if (obs && obs.mode === 'gap') {
      const preLen = obs.along - obs.halfLen;
      const postLen = SEG_LEN - (obs.along + obs.halfLen);
      const deck1 = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W, 0.9, preLen), roadMat);
      deck1.position.set(0, -0.45, -preLen * 0.5);
      deck1.receiveShadow = true;
      const deck2 = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W, 0.9, postLen), roadMat);
      deck2.position.set(0, -0.45, -(SEG_LEN - postLen * 0.5));
      deck2.receiveShadow = true;
      g.add(deck1, deck2);
    } else if (obs && obs.mode === 'narrow') {
      const apronLen = 1.9;
      const midLen = SEG_LEN - apronLen * 2;
      const a1 = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W, 0.9, apronLen), roadMat);
      a1.position.set(0, -0.45, -apronLen * 0.5);
      a1.receiveShadow = true;
      const a2 = a1.clone();
      a2.position.z = -(SEG_LEN - apronLen * 0.5);
      const survW = TRACK_W * 0.54;
      const mid = new THREE.Mesh(new THREE.BoxGeometry(survW, 0.9, midLen), roadMat);
      mid.position.set(obs.safeSide * (TRACK_W * 0.5 - survW * 0.5), -0.45, -SEG_LEN * 0.5);
      mid.receiveShadow = true;
      const warnEdge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, midLen), this.mat.goldRim);
      warnEdge.position.set(obs.safeSide * 0.08, 0.04, -SEG_LEN * 0.5);
      g.add(a1, a2, mid, warnEdge);
    } else {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W, 0.9, SEG_LEN), roadMat);
      deck.position.set(0, -0.45, -SEG_LEN * 0.5);
      deck.receiveShadow = true;
      g.add(deck);
    }

    // 2. Authentic Low Weathered Ruined Stone Curbs / Wooden Swamp Boardwalk Pilings!
    if (isWood) {
      for (const side of [-1, 1]) {
        if (obs && obs.mode === 'narrow' && obs.safeSide !== side) continue;
        const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 1.55, 7), this.mat.woodPost);
        post1.position.set(side * (TRACK_W * 0.5 + 0.06), 0.72, -1.6);
        const post2 = post1.clone(); post2.position.z = -SEG_LEN + 1.6;
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, SEG_LEN, 6), this.mat.rope);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(side * (TRACK_W * 0.5 + 0.06), 1.18, -SEG_LEN * 0.5);
        g.add(post1, post2, rope);
      }
    } else if (seg.zone !== 'cliff') {
      // Broken ancient mossy stone curb blocks (authentic Temple Run 1 low ruined bridge ledges!)
      for (const side of [-1, 1]) {
        if (obs && obs.mode === 'narrow' && obs.safeSide !== side) continue;
        for (let bi = 0; bi < 3; bi++) {
          if (obs && obs.mode === 'gap' && bi === 1) continue;
          const bh = 0.42 + ((seg.id + bi) % 3) * 0.14;
          const curb = new THREE.Mesh(new THREE.BoxGeometry(0.46, bh, SEG_LEN / 3 - 0.18), this.mat.wall);
          curb.position.set(side * (TRACK_W * 0.5 + 0.18), bh * 0.5, -(bi + 0.5) * (SEG_LEN / 3));
          curb.castShadow = true;
          curb.receiveShadow = true;
          g.add(curb);
        }
      }
    }

    // Forbidden Fire Temple Overhead Stone Arch Ribs!
    if (seg.zone === 'inferno') {
      for (const side of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.2, 0.95), this.mat.wallPillar);
        col.position.set(side * (TRACK_W * 0.5 + 0.45), 2.5, -2.0);
        g.add(col);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 2.0, 0.9, 1.05), this.mat.wallAztec);
      beam.position.set(0, 5.2, -2.0);
      g.add(beam);
    }

    // 3. Starting Temple Gate & Golden Idol Pedestal!
    if (seg.kind === 'start') {
      const gateL = new THREE.Mesh(new THREE.BoxGeometry(1.85, 7.2, 2.2), this.mat.wallPillar);
      gateL.position.set(-TRACK_W * 0.5 - 0.72, 3.2, 1.5);
      const gateR = gateL.clone(); gateR.position.x = TRACK_W * 0.5 + 0.72;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 3.5, 2.2, 2.6), this.mat.wallAztec);
      lintel.position.set(0, 7.2, 1.5);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 3.2, 7.8, 1.2), this.mat.darkStone);
      backWall.position.set(0, 3.5, 4.2);
      const gateVines = new THREE.Mesh(this.geo.vineCard, this.mat.vines);
      gateVines.position.set(0, 5.2, 0.16);
      g.add(gateL, gateR, lintel, backWall, gateVines);

      const idolGrp = new THREE.Group();
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 1.25, 8), this.mat.wallPillar);
      ped.position.set(0, 0.62, -3.8);
      const idolHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 1), this.mat.goldRim);
      idolHead.position.set(0, 1.85, -3.8);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x28ff78 });
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
      eL.position.set(-0.17, 1.9, -3.35);
      const eR = eL.clone(); eR.position.x = 0.17;
      idolGrp.add(ped, idolHead, eL, eR);
      g.add(idolGrp);
      this.idolGroup = idolGrp;
    }

    // 4. Authentic Temple Run 1 Obstacles!
    if (obs) {
      const oz = -obs.along;
      if (obs.type === 'root') {
        // Organic curved gnarled mossy tree root wrapped in real Poly Haven bark PBR!
        const rootMesh = new THREE.Mesh(this.geo.gnarledRoot, this.mat.bark);
        rootMesh.position.set(0, 0.05, oz);
        rootMesh.castShadow = true;
        const vineWrap = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_W, 1.1), this.mat.vines);
        vineWrap.position.set(0, 0.72, oz + 0.45);
        g.add(rootMesh, vineWrap);
      } else if (obs.type === 'fire_low') {
        // Carved stone demon fire-trough shooting photorealistic roaring flame plumes!
        const trough = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W - 0.2, 0.3, 0.9), this.mat.darkStone);
        trough.position.set(0, 0.15, oz);
        g.add(trough);
        for (let fi = -2; fi <= 2; fi++) {
          this._addFirePlume(g, seg, fi * 1.02, 0.85, oz, 0.95, false);
        }
      } else if (obs.type === 'arch') {
        // Massive weathered mossy stone temple archway draped with real alpha-cutout hanging vines!
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.8, 1.25), this.mat.wallPillar);
        pL.position.set(-TRACK_W * 0.5 - 0.15, 1.9, oz);
        const pR = pL.clone(); pR.position.x = TRACK_W * 0.5 + 0.15;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 1.0, 2.0, 1.3), this.mat.wallAztec);
        bar.position.set(0, 2.32, oz);
        bar.castShadow = true;
        const vinesFront = new THREE.Mesh(this.geo.vineCard, this.mat.vines);
        vinesFront.position.set(0, 1.85, oz + 0.68);
        g.add(pL, pR, bar, vinesFront);
      } else if (obs.type === 'fire_high') {
        // Iconic Temple Run 1 carved side-pillar horizontal blazing fire jet (SLIDE UNDER!)
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.65, 0.9), this.mat.wallPillar);
        pL.position.set(-TRACK_W * 0.5 - 0.12, 1.32, oz);
        const pR = pL.clone(); pR.position.x = TRACK_W * 0.5 + 0.12;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 0.6, 0.34, 0.55), this.mat.darkStone);
        beam.position.set(0, 2.42, oz);
        g.add(pL, pR, beam);
        for (let fi = -2; fi <= 2; fi++) {
          this._addFirePlume(g, seg, fi * 1.05, 1.85, oz, 0.9, true);
        }
      } else if (obs.mode === 'pillar') {
        const pil = new THREE.Mesh(this.geo.pillar, this.mat.wallPillar);
        pil.position.set(obs.lat, 1.95, oz);
        pil.castShadow = true;
        g.add(pil);
        this._addBrazier(g, seg, obs.lat, 3.9, oz);
      }
    }

    // 5. Spinning Embossed 3D Mayan Coins!
    for (const c of seg.coins) {
      const mesh = new THREE.Mesh(this.geo.coin, this.coinMats[c.tier] || this.coinMats[1]);
      mesh.position.set(c.lat, c.y, -c.along);
      g.add(mesh);
      c.mesh = mesh;
    }

    // 6. Floating 3D Power-Up Relic!
    if (seg.powerup) {
      const pg = this._buildPowerUpMesh(seg.powerup);
      g.add(pg);
      seg.powerup.mesh = pg;
    }

    this._addJungleSideDecor(g, seg);
    return g;
  }

  _buildTurnCourtyard(g, seg) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(TURN_SIZE, 0.9, TURN_SIZE), this.mat.stoneSq);
    deck.position.set(0, -0.45, -TURN_SIZE * 0.5);
    deck.receiveShadow = true;
    g.add(deck);

    // Tall Ancient Carved Retaining Wall + Glowing Golden Directional Arrow Sign + Hanging Vines
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(TURN_SIZE + 1.0, 3.3, 0.95), this.mat.wallAztec);
    backWall.position.set(0, 1.55, -TURN_SIZE - 0.35);
    backWall.castShadow = true;
    g.add(backWall);

    const arrowMat = seg.kind === 'turn_left' ? this.mat.arrowLeft
      : (seg.kind === 'turn_right' ? this.mat.arrowRight : this.mat.arrowBoth);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.65), arrowMat);
    sign.position.set(0, 1.78, -TURN_SIZE + 0.16);
    g.add(sign);

    if (seg.kind === 'turn_left') {
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, TURN_SIZE + 0.4), this.mat.wall);
      rightWall.position.set(TURN_SIZE * 0.5 + 0.35, 1.0, -TURN_SIZE * 0.5);
      g.add(rightWall);
    } else if (seg.kind === 'turn_right') {
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, TURN_SIZE + 0.4), this.mat.wall);
      leftWall.position.set(-TURN_SIZE * 0.5 - 0.35, 1.0, -TURN_SIZE * 0.5);
      g.add(leftWall);
    } else if (seg.kind === 'turn_t') {
      const makeStub = (side) => {
        const st = new THREE.Group();
        const stubLen = 34;
        const dMesh = new THREE.Mesh(new THREE.BoxGeometry(stubLen, 0.9, TRACK_W), this.mat.stoneRoad);
        dMesh.position.set(side * (TURN_SIZE * 0.5 + stubLen * 0.5), -0.45, -TURN_SIZE * 0.5);
        st.add(dMesh);
        for (const zOff of [-TRACK_W * 0.5 - 0.18, TRACK_W * 0.5 + 0.18]) {
          const wMesh = new THREE.Mesh(new THREE.BoxGeometry(stubLen, 0.54, 0.44), this.mat.wall);
          wMesh.position.set(side * (TURN_SIZE * 0.5 + stubLen * 0.5), 0.27, -TURN_SIZE * 0.5 + zOff);
          st.add(wMesh);
        }
        for (const distX of [9, 21, 33]) {
          const supL = new THREE.Mesh(this.geo.supportCol, this.mat.wallPillar);
          supL.position.set(side * (TURN_SIZE * 0.5 + distX), -12.2, -TURN_SIZE * 0.5 - TRACK_W * 0.42);
          const supR = supL.clone();
          supR.position.z = -TURN_SIZE * 0.5 + TRACK_W * 0.42;
          st.add(supL, supR);
        }
        return st;
      };
      const leftStub = makeStub(-1);
      const rightStub = makeStub(1);
      g.add(leftStub, rightStub);
      g.userData = { leftStub, rightStub };
    }

    this._addBrazier(g, seg, -2.2, 3.1, -TURN_SIZE - 0.15);
    this._addBrazier(g, seg, 2.2, 3.1, -TURN_SIZE - 0.15);
  }

  updateVisuals(dt, state, track) {
    this.time += dt;

    // 1. Atmospheric Zone Transition
    const zIdx = Math.floor(state.distance / 260) % ZONES.length;
    const targetZ = ZONES[zIdx];
    const targetFog = new THREE.Color(targetZ.fogColor);
    this.scene.fog.color.lerp(targetFog, Math.min(1, dt * 1.4));
    this.scene.background.copy(this.scene.fog.color);
    this.scene.fog.density += (targetZ.fogDensity - this.scene.fog.density) * Math.min(1, dt * 1.4);
    this.skyMat.uniforms.topColor.value.lerp(new THREE.Color(targetZ.skyTop), Math.min(1, dt * 1.2));
    this.skyMat.uniforms.horizonColor.value.lerp(new THREE.Color(targetZ.skyHorizon), Math.min(1, dt * 1.2));
    this.sunLight.color.lerp(new THREE.Color(targetZ.sunColor), Math.min(1, dt * 1.2));

    if (this.idolGroup) {
      this.idolGroup.visible = state.phase === 'title';
      if (this.idolGroup.visible) {
        this.idolGroup.children[1].rotation.y = this.time * 1.8;
        this.idolGroup.children[1].position.y = 1.85 + Math.sin(this.time * 3) * 0.14;
      }
    }

    // 2. Animate Additive Fire Plumes, Spinning Embossed Coins & Floating Power-Ups!
    for (const f of this.animatedFlames) {
      const fl = 0.88 + Math.sin(this.time * 19 + f.phase) * 0.18;
      f.grp.scale.set(f.baseScale * (0.94 + Math.cos(this.time * 14 + f.phase) * 0.08), f.baseScale * fl, f.baseScale);
    }

    const px = state.wx, py = state.y + 1.0, pz = state.wz;
    for (const seg of track.segments) {
      for (const c of seg.coins) {
        if (!c.mesh) continue;
        c.mesh.visible = !c.collected;
        if (!c.collected) {
          c.mesh.rotation.y = this.time * 3.8 + c.id * 0.5;
          if (state.magnetTimer > 0) {
            const cw = segToWorld(seg, c.along, c.lat);
            if (Math.hypot(cw.x - px, cw.z - pz) < 13.5) {
              c.along += (state.along - c.along) * Math.min(1, dt * 9);
              c.lat += (state.lat - c.lat) * Math.min(1, dt * 9);
              c.y += (py - c.y) * Math.min(1, dt * 9);
              c.mesh.position.set(c.lat, c.y, -c.along);
            }
          }
        }
      }
      if (seg.powerup && seg.powerup.mesh) {
        seg.powerup.mesh.visible = !seg.powerup.collected;
        if (!seg.powerup.collected) {
          seg.powerup.mesh.rotation.y = this.time * 2.6;
          seg.powerup.mesh.position.y = seg.powerup.y + Math.sin(this.time * 4.5) * 0.22;
        }
      }
    }

    // 3. Natural Articulated Humanoid Runner Animation!
    const {
      rig, leftArm, rightArm, leftElbow, rightElbow,
      leftLeg, rightLeg, leftKnee, rightKnee,
      shadowDisc, shieldSphere, magnetRing, boostCone,
    } = this.runnerParts;

    this.runnerRoot.position.set(state.wx, state.y, state.wz);
    this.runnerRoot.rotation.y = state.visualYaw;
    if (shadowDisc) {
      shadowDisc.position.y = 0.03 - state.y;
      shadowDisc.scale.setScalar(Math.max(0.35, 1 - state.y * 0.22));
      shadowDisc.visible = state.y >= -0.05;
    }

    if (this.glbRunner) {
      this.charSys.animateRunner(this.glbRunner, this.time, state);
    } else if (state.phase === 'title') {
      rig.position.set(0, 0, 0);
      rig.rotation.set(0, 0, 0);
      leftArm.rotation.x = Math.sin(this.time * 2) * 0.08;
      rightArm.rotation.x = -Math.sin(this.time * 2) * 0.08;
      leftLeg.rotation.x = 0; rightLeg.rotation.x = 0;
      leftKnee.rotation.x = 0; rightKnee.rotation.x = 0;
    } else if (state.phase === 'dead') {
      rig.rotation.x += (1.45 - rig.rotation.x) * Math.min(1, dt * 8);
      rig.position.y = 0.22;
    } else if (state.slideTimer > 0) {
      // Iconic low Temple Run dirt-skid baseball slide!
      rig.position.y = -0.32;
      rig.rotation.x = -1.16;
      rig.rotation.z = 0;
      leftLeg.rotation.x = -0.25; rightLeg.rotation.x = 0.55;
      leftKnee.rotation.x = 0.15; rightKnee.rotation.x = 1.15;
      leftArm.rotation.x = -0.9; rightArm.rotation.x = 0.65;
      leftElbow.rotation.x = -0.4; rightElbow.rotation.x = -0.5;
    } else if (!state.grounded) {
      // Athletic mid-air hurdle leap!
      rig.position.y = 0.08;
      rig.rotation.x = 0.20;
      rig.rotation.z = 0;
      leftLeg.rotation.x = -0.78; rightLeg.rotation.x = 0.45;
      leftKnee.rotation.x = 1.05; rightKnee.rotation.x = 0.55;
      leftArm.rotation.x = -1.15; rightArm.rotation.x = -0.75;
      leftElbow.rotation.x = -0.6; rightElbow.rotation.x = -0.7;
    } else {
      // Natural high-energy athletic human sprint cycle!
      const stride = this.time * (10.5 + state.speed * 0.38);
      const sw = Math.sin(stride);
      rig.position.y = Math.abs(Math.cos(stride)) * 0.12;
      rig.rotation.x = 0.18 + (state.boostTimer > 0 ? 0.2 : 0);
      rig.rotation.y = sw * 0.09; // subtle authentic athletic shoulder twist!
      rig.rotation.z = -state.lean * 0.22;
      leftLeg.rotation.x = sw * 0.95;
      rightLeg.rotation.x = -sw * 0.95;
      leftKnee.rotation.x = Math.max(0.1, -sw * 1.15 + 0.35);
      rightKnee.rotation.x = Math.max(0.1, sw * 1.15 + 0.35);
      leftArm.rotation.x = -sw * 0.92;
      rightArm.rotation.x = sw * 0.92;
      leftElbow.rotation.x = -0.95 - Math.max(0, sw) * 0.35;
      rightElbow.rotation.x = -0.95 - Math.max(0, -sw) * 0.35;
    }

    shieldSphere.visible = state.shieldTimer > 0 || state.boostTimer > 0;
    shieldSphere.rotation.y = this.time * 2.5;
    magnetRing.visible = state.magnetTimer > 0;
    magnetRing.rotation.z = this.time * 4;
    boostCone.visible = state.boostTimer > 0;
    boostCone.scale.setScalar(0.95 + Math.sin(this.time * 32) * 0.08);

    // 4. 3 Quadrupedal Green-Eyed Skullmonkeys bounding relentlessly on all fours!
    const backDist = state.phase === 'title' ? 4.4 : state.monkeyDist;
    const d = DIRS[state.dir];
    this.monkeysGroup.visible = backDist < 12.5;
    if (this.monkeysGroup.visible) {
      this.monkeysGroup.position.set(
        state.wx - d.fx * backDist,
        Math.max(0, state.y * 0.22),
        state.wz - d.fz * backDist
      );
      this.monkeysGroup.rotation.y = state.visualYaw;
      if (this.glbMonkeys) {
        this.charSys.animateMonkeys(this.glbMonkeys, this.time);
      } else {
        for (const mk of this.monkeys) {
          const lp = this.time * 15 + mk.phase;
          const hop = Math.abs(Math.sin(lp)) * 0.42;
          mk.group.position.set(mk.lat, hop, mk.back);
          mk.armL.rotation.x = Math.sin(lp) * 1.05;
          mk.armR.rotation.x = Math.sin(lp + 0.4) * 1.05;
          mk.legL.rotation.x = -Math.sin(lp) * 0.95;
          mk.legR.rotation.x = -Math.sin(lp + 0.4) * 0.95;
          mk.tail.rotation.z = Math.sin(lp * 0.8) * 0.48;
        }
      }
    }

    // 5. Update 3D Particle Bursts
    for (const p of this.particles) {
      p.life -= dt;
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / p.maxLife));
    }
    this.particles = this.particles.filter((p) => {
      if (p.life <= 0) { this.fxGroup.remove(p.mesh); return false; }
      return true;
    });

    // 6. Sync Backdrop & Sun
    this.backdropGroup.position.set(state.wx, 0, state.wz);
    this.sunLight.position.set(state.wx + 24, 42, state.wz + 18);
    this.sunLight.target.position.set(state.wx, 0, state.wz);
    this.runnerLight.position.set(state.wx, state.y + 3.2, state.wz);

    // 7. Cinematic Over-the-Shoulder Temple Run Camera
    const targetFov = state.boostTimer > 0 ? 74 : (60 + Math.min(8, (state.speed - 16) * 0.45));
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
    this.camera.updateProjectionMatrix();

    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;

    if (state.phase === 'title') {
      const orbit = Math.sin(this.time * 0.45) * 2.0;
      this.camera.position.set(state.wx + 2.4 + orbit * 0.35, 3.2, state.wz + 5.6);
      this.camera.lookAt(state.wx, 1.8, state.wz - 3.8);
    } else {
      const fx = -Math.sin(state.camYaw);
      const fz = -Math.cos(state.camYaw);
      const camBack = state.monkeyDist < 4.8 ? 8.8 : 6.6;
      const camHeight = state.slideTimer > 0 ? 3.55 : 4.45;
      const lookY = state.slideTimer > 0 ? 1.05 : 1.55;
      this.camera.position.set(
        state.wx - fx * camBack + shakeX,
        Math.max(1.2, state.y * 0.55 + camHeight) + shakeY,
        state.wz - fz * camBack
      );
      this.camera.lookAt(
        state.wx + fx * 11.5,
        Math.max(0.2, state.y * 0.35 + lookY),
        state.wz + fz * 11.5
      );
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect?.();
    const w = Math.max(320, Math.round(rect?.width || window.innerWidth));
    const h = Math.max(240, Math.round(rect?.height || window.innerHeight));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
