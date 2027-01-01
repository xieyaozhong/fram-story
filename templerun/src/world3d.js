// TEMPLE RUN (神廟逃亡) — Full-HD Three.js WebGL 3D World, Articulated Explorer,
// Chasing Evil Demon Monkeys, 4 Ancient Temple Zones, Traps, Coins & Particle FX

import * as THREE from '../lib/three.module.min.js';
import { ZONES, getRunnerById } from './data.js?v=tr2';
import { TRACK_W, SEG_LEN, TURN_SIZE, DIRS, segToWorld } from './track.js?v=tr2';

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
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(ZONES[0].fogColor);
    this.scene.fog = new THREE.FogExp2(ZONES[0].fogColor, ZONES[0].fogDensity);

    this.camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.25, 220);
    this.time = 0;
    this.currentZoneIdx = 0;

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
    this._initRunner('guy');
    this._initDemonMonkeys();
    this._initParticles();
    this.resize();
  }

  _loadTex(path, rx = 1, ry = 1) {
    const tex = new THREE.TextureLoader().load(path);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy?.() || 4);
    return tex;
  }

  _makeArrowTexture(mode) {
    // Glowing carved Aztec directional rune for 90° turn courtyards!
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#3c3024';
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#6c5840'; g.lineWidth = 8;
    g.strokeRect(6, 6, 244, 116);
    g.fillStyle = '#ffd84c';
    g.shadowColor = '#ff9218';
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

  _makeSunGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 124);
    gr.addColorStop(0, 'rgba(255, 252, 224, 1.0)');
    gr.addColorStop(0.22, 'rgba(255, 232, 152, 0.85)');
    gr.addColorStop(0.55, 'rgba(255, 186, 86, 0.28)');
    gr.addColorStop(1, 'rgba(255, 168, 64, 0.0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _initTexturesAndMaterials() {
    const texStone = this._loadTex('./assets/tex_stone.jpg?v=tr2', 2, 4);
    const texStoneSq = this._loadTex('./assets/tex_stone.jpg?v=tr2', 2, 2);
    const texWall = this._loadTex('./assets/tex_wall.jpg?v=tr2', 3, 1);
    const texWallSq = this._loadTex('./assets/tex_wall.jpg?v=tr2', 1.4, 1.2);
    const texWood = this._loadTex('./assets/tex_wood.jpg?v=tr2', 1.5, 4);

    this.mat = {
      stoneRoad: new THREE.MeshStandardMaterial({ map: texStone, roughness: 0.86, metalness: 0.06 }),
      stoneSq: new THREE.MeshStandardMaterial({ map: texStoneSq, roughness: 0.86, metalness: 0.06 }),
      wall: new THREE.MeshStandardMaterial({ map: texWall, roughness: 0.88, metalness: 0.05 }),
      wallPillar: new THREE.MeshStandardMaterial({ map: texWallSq, roughness: 0.85, metalness: 0.06 }),
      woodRoad: new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.9, metalness: 0.04 }),
      woodPost: new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.95 }),
      rope: new THREE.MeshStandardMaterial({ color: 0x9b7a4c, roughness: 0.95 }),
      bark: new THREE.MeshStandardMaterial({ color: 0x4d331e, roughness: 0.96 }),
      moss: new THREE.MeshStandardMaterial({ color: 0x3b7a36, roughness: 0.9 }),
      foliageDark: new THREE.MeshStandardMaterial({ color: 0x1d4e2a, roughness: 0.92 }),
      foliageLight: new THREE.MeshStandardMaterial({ color: 0x367a38, roughness: 0.88 }),
      darkStone: new THREE.MeshStandardMaterial({ color: 0x3d352e, roughness: 0.92 }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xffd23a, emissive: 0x6b3e00, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.85,
      }),
      redCoin: new THREE.MeshStandardMaterial({
        color: 0xff3b3b, emissive: 0x800810, emissiveIntensity: 0.55, roughness: 0.22, metalness: 0.78,
      }),
      blueCoin: new THREE.MeshStandardMaterial({
        color: 0x32c5ff, emissive: 0x064c80, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.8,
      }),
      flameCore: new THREE.MeshBasicMaterial({ color: 0xfff088 }),
      flameOuter: new THREE.MeshBasicMaterial({ color: 0xff5a12, transparent: true, opacity: 0.88 }),
      arrowLeft: new THREE.MeshBasicMaterial({ map: this._makeArrowTexture('left') }),
      arrowRight: new THREE.MeshBasicMaterial({ map: this._makeArrowTexture('right') }),
      arrowBoth: new THREE.MeshBasicMaterial({ map: this._makeArrowTexture('both') }),
      magnetMat: new THREE.MeshStandardMaterial({ color: 0xff3848, emissive: 0xaa1028, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.25 }),
      shieldMat: new THREE.MeshStandardMaterial({ color: 0x48e8ff, emissive: 0x107a9c, emissiveIntensity: 0.75, transparent: true, opacity: 0.85 }),
      boostMat: new THREE.MeshStandardMaterial({ color: 0xffe438, emissive: 0xcc6c00, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.2 }),
    };

    this.geo = {
      coin: new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16),
      megaCoin: new THREE.CylinderGeometry(0.74, 0.74, 0.2, 18),
      flameCone: new THREE.ConeGeometry(0.32, 1.15, 7),
      powerOct: new THREE.OctahedronGeometry(0.58, 0),
      powerRing: new THREE.TorusGeometry(0.72, 0.08, 8, 20),
      pillar: new THREE.BoxGeometry(1.15, 3.8, 1.15),
      parapet: new THREE.BoxGeometry(0.46, 0.75, SEG_LEN),
      brazierBowl: new THREE.CylinderGeometry(0.45, 0.26, 0.55, 8),
      palmTrunk: new THREE.CylinderGeometry(0.24, 0.44, 12.5, 7),
      palmFrond: new THREE.BoxGeometry(0.95, 0.1, 4.2),
      coconut: new THREE.SphereGeometry(0.24, 7, 7),
      supportCol: new THREE.BoxGeometry(1.15, 22, 1.15),
    };
    // Rotate coin so its circular face faces along Z and spins crisply around Y!
    this.geo.coin.rotateX(Math.PI / 2);
    this.geo.megaCoin.rotateX(Math.PI / 2);
  }

  _initLightingAndBackdrop() {
    this.hemiLight = new THREE.HemisphereLight(0xffeec8, 0x264830, 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe4b0, 1.65);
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

    // Warm moving torchlight right around our explorer
    this.runnerLight = new THREE.PointLight(0xffb454, 2.2, 22, 1.6);
    this.scene.add(this.runnerLight);

    // Backdrop Group follows the player horizontally so the jungle abyss & distant Mayan pyramids ALWAYS surround you!
    this.backdropGroup = new THREE.Group();
    this.scene.add(this.backdropGroup);

    // Gradient Sky Dome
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

    // Radiant Sun Halo Sprite in the distant tropical sky
    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this._makeSunGlowTexture(), transparent: true, fog: false, depthWrite: false })
    );
    sunSprite.position.set(58, 52, -155);
    sunSprite.scale.set(56, 56, 1);
    this.backdropGroup.add(sunSprite);

    // Lush misty jungle canyon floor + rolling rainforest canopy hills far below!
    const canyonFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(460, 460),
      new THREE.MeshLambertMaterial({ color: 0x174228 })
    );
    canyonFloor.rotation.x = -Math.PI / 2;
    canyonFloor.position.y = -20;
    this.backdropGroup.add(canyonFloor);

    const canopyGeo = new THREE.DodecahedronGeometry(16, 1);
    const canopyMat1 = new THREE.MeshLambertMaterial({ color: 0x1e562e });
    const canopyMat2 = new THREE.MeshLambertMaterial({ color: 0x2b6c36 });
    const hillCoords = [
      [-48, -58, 1.1], [52, -62, 1.2], [-88, -110, 1.5], [84, -104, 1.4],
      [-28, -115, 1.3], [32, -120, 1.35], [-110, -25, 1.3], [115, -30, 1.3],
      [-65, -20, 1.0], [68, -18, 1.05],
    ];
    hillCoords.forEach(([hx, hz, hs], idx) => {
      const m = new THREE.Mesh(canopyGeo, idx % 2 === 0 ? canopyMat1 : canopyMat2);
      m.position.set(hx, -19 + hs * 4, hz);
      m.scale.set(hs * 1.45, hs * 0.72, hs * 1.35);
      this.backdropGroup.add(m);
    });

    // Stepped Textured Mayan Pyramids with Central Stairways towering in the misty distance!
    const pyrMat = new THREE.MeshStandardMaterial({
      map: this.mat.wall.map,
      color: 0xa69478,
      roughness: 0.94,
    });
    const stairMat = new THREE.MeshLambertMaterial({ color: 0x625444 });
    const pyrCoords = [
      [-68, -116, 1.22], [74, -124, 1.38], [-122, -42, 1.12], [126, -46, 1.18], [0, -148, 1.52],
    ];
    for (const [px, pz, sc] of pyrCoords) {
      const pg = new THREE.Group();
      for (let tier = 0; tier < 5; tier++) {
        const w = (24 - tier * 4.1) * sc;
        const h = 4.6 * sc;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), pyrMat);
        box.position.y = -20 + tier * h + h * 0.5;
        pg.add(box);
      }
      // Steep central Mayan temple stairway
      const stairs = new THREE.Mesh(new THREE.BoxGeometry(5.2 * sc, 23 * sc, 4.2 * sc), stairMat);
      stairs.position.set(0, -20 + 11.5 * sc, 7.2 * sc);
      stairs.rotation.x = -0.36;
      pg.add(stairs);
      // Summit sanctuary shrine
      const cap = new THREE.Mesh(new THREE.BoxGeometry(6.2 * sc, 4.4 * sc, 6.2 * sc), pyrMat);
      cap.position.y = -20 + 5 * 4.6 * sc + 2.2 * sc;
      pg.add(cap);
      pg.position.set(px, 0, pz);
      this.backdropGroup.add(pg);
    }
  }

  _initRunner(runnerId) {
    if (this.runnerRoot) this.worldGroup.remove(this.runnerRoot);
    const info = getRunnerById(runnerId);
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const shirtMat = new THREE.MeshStandardMaterial({ color: info.shirt, roughness: 0.78 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: info.pants, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: info.skin, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: info.hair, roughness: 0.8 });
    const accMat = new THREE.MeshStandardMaterial({ color: info.accent, roughness: 0.55 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.9 });

    // Torso + Explorer Backpack
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.76, 0.34), shirtMat);
    torso.position.y = 1.18;
    torso.castShadow = true;
    rig.add(torso);

    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.24), accMat);
    pack.position.set(0, 1.22, 0.24);
    pack.castShadow = true;
    rig.add(pack);

    // Belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.36), bootMat);
    belt.position.y = 0.82;
    rig.add(belt);

    // Head + Hair / Adventurer Fedora Hat
    const head = new THREE.Group();
    head.position.set(0, 1.78, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMat);
    skull.castShadow = true;
    head.add(skull);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.255, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    hair.position.y = 0.03;
    head.add(hair);
    if (info.hat) {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.055, 16), bootMat);
      brim.position.y = 0.16;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.28, 0.24, 14), bootMat);
      crown.position.y = 0.28;
      const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.06, 14), accMat);
      hatBand.position.y = 0.20;
      head.add(brim, crown, hatBand);
    } else if (info.id === 'scarlett') {
      const pony = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), hairMat);
      pony.position.set(0, -0.05, 0.26);
      pony.rotation.x = 2.65;
      head.add(pony);
    }
    rig.add(head);

    // Crisp Ground Contact Shadow Blob directly beneath runner (aids jump-height depth perception!)
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.03;
    root.add(shadowDisc);

    // Articulated Arms & Legs
    const makeLimb = (w, h, mat, px, py) => {
      const pivot = new THREE.Group();
      pivot.position.set(px, py, 0);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
      mesh.position.y = -h * 0.5;
      mesh.castShadow = true;
      pivot.add(mesh);
      return pivot;
    };
    const leftArm = makeLimb(0.19, 0.66, shirtMat, -0.42, 1.50);
    const rightArm = makeLimb(0.19, 0.66, shirtMat, 0.42, 1.50);
    const leftLeg = makeLimb(0.23, 0.78, pantsMat, -0.17, 0.80);
    const rightLeg = makeLimb(0.23, 0.78, pantsMat, 0.17, 0.80);
    rig.add(leftArm, rightArm, leftLeg, rightLeg);

    // Power-Up Aura Meshes attached to Runner!
    const shieldSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0x52ecff, transparent: true, opacity: 0.28, wireframe: false })
    );
    shieldSphere.position.y = 1.05;
    shieldSphere.visible = false;
    root.add(shieldSphere);

    const magnetRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.06, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.75 })
    );
    magnetRing.rotation.x = Math.PI / 2;
    magnetRing.position.y = 1.05;
    magnetRing.visible = false;
    root.add(magnetRing);

    const boostCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 3.2, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffc838, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    boostCone.rotation.x = -Math.PI / 2;
    boostCone.position.set(0, 1.05, 0.8);
    boostCone.visible = false;
    root.add(boostCone);

    this.runnerRoot = root;
    this.runnerParts = { rig, leftArm, rightArm, leftLeg, rightLeg, head, shadowDisc, shieldSphere, magnetRing, boostCone };
    this.worldGroup.add(root);
  }

  setRunnerSkin(runnerId) {
    const pos = this.runnerRoot ? this.runnerRoot.position.clone() : new THREE.Vector3();
    const rotY = this.runnerRoot ? this.runnerRoot.rotation.y : 0;
    this._initRunner(runnerId);
    this.runnerRoot.position.copy(pos);
    this.runnerRoot.rotation.y = rotY;
  }

  _initDemonMonkeys() {
    // 3 Terrifying Iconic Temple Run Evil Demon Monkeys — sculpted silhouettes with curving ivory horns,
    // spiky dark fur mane, bone tribal face mask, glowing crimson eyes & curling demon tails!
    this.monkeysGroup = new THREE.Group();
    this.monkeys = [];
    const furMat = new THREE.MeshStandardMaterial({ color: 0x1e1824, roughness: 0.88 });
    const furHiMat = new THREE.MeshStandardMaterial({ color: 0x352b3e, roughness: 0.82 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xe6d6b5, roughness: 0.55 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2618 });

    const offsets = [
      { lat: 0,     back: 0.55, scale: 1.05, phase: 0 },
      { lat: -1.55, back: 1.25, scale: 0.94, phase: 2.1 },
      { lat: 1.55,  back: 1.35, scale: 0.94, phase: 4.2 },
    ];
    for (const o of offsets) {
      const m = new THREE.Group();
      // Hunched muscular primate torso + spiked dorsal ridge (clearly readable from rear camera!)
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), furMat);
      torso.scale.set(1.05, 0.95, 1.2);
      torso.position.set(0, 0.82, 0);
      torso.castShadow = true;
      m.add(torso);

      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 8), furHiMat);
      shoulder.scale.set(1.22, 0.72, 0.85);
      shoulder.position.set(0, 1.12, -0.18);
      m.add(shoulder);

      // Dark fur head + Pale Tribal Skull Mask facing forward + Curving Ivory Demon Horns!
      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), furMat);
      cranium.position.set(0, 1.34, -0.34);
      m.add(cranium);

      const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 8), hornMat);
      faceMask.scale.set(0.95, 1.05, 0.65);
      faceMask.position.set(0, 1.30, -0.52);
      m.add(faceMask);

      // Sweeping Devil Horns curving up and outward so Demon Monkeys look menacing even from behind!
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.56, 7), hornMat);
        horn.position.set(side * 0.25, 1.66, -0.26);
        horn.rotation.z = -side * 0.48;
        horn.rotation.x = -0.32;
        m.add(horn);

        // Glowing crimson eyes peeking fiercely along the sides of the brow
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
        eye.position.set(side * 0.17, 1.38, -0.60);
        m.add(eye);
      }

      // Whip-like curling monkey tail behind!
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.95, 6), furHiMat);
      tail.position.set(0, 0.98, 0.56);
      tail.rotation.x = 0.85;
      m.add(tail);

      // Long loping primate arms!
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.05, 7), furMat);
      armL.position.set(-0.52, 0.72, -0.18);
      const armR = armL.clone();
      armR.position.x = 0.52;
      m.add(armL, armR);

      m.scale.setScalar(o.scale);
      this.monkeysGroup.add(m);
      this.monkeys.push({ group: m, armL, armR, tail, ...o });
    }
    this.worldGroup.add(this.monkeysGroup);
  }

  _initParticles() {
    this.particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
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
    while (this.segGroup.children.length > 0) {
      this.segGroup.remove(this.segGroup.children[0]);
    }
    while (this.fxGroup.children.length > 0) {
      this.fxGroup.remove(this.fxGroup.children[0]);
    }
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
      // Hide chosen decorative T-junction stub once player commits that direction!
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

  _addFlameCluster(parent, seg, x, y, z, count = 1, spanX = 0) {
    for (let i = 0; i < count; i++) {
      const fx = count > 1 ? x - spanX * 0.5 + (i / (count - 1)) * spanX : x;
      const outer = new THREE.Mesh(this.geo.flameCone, this.mat.flameOuter);
      outer.position.set(fx, y + 0.52, z);
      const inner = new THREE.Mesh(this.geo.flameCone, this.mat.flameCore);
      inner.scale.set(0.55, 0.68, 0.55);
      inner.position.set(fx, y + 0.42, z);
      parent.add(outer, inner);
      this.animatedFlames.push({ outer, inner, phase: Math.random() * 6.28, seg });
    }
  }

  _addBrazier(parent, seg, x, y, z) {
    const bowl = new THREE.Mesh(this.geo.brazierBowl, this.mat.darkStone);
    bowl.position.set(x, y + 0.3, z);
    parent.add(bowl);
    this._addFlameCluster(parent, seg, x, y + 0.55, z, 1, 0);
  }

  _addJungleSideDecor(g, seg) {
    // Support stone pillars diving down into the jungle ravine
    const colL = new THREE.Mesh(this.geo.supportCol, this.mat.wallPillar);
    colL.position.set(-TRACK_W * 0.46, -10.5, -SEG_LEN * 0.5);
    const colR = colL.clone();
    colR.position.x = TRACK_W * 0.46;
    g.add(colL, colR);

    // Lush Multi-Frond Tropical Jungle Palm Trees framing the ancient stone path!
    if (seg.id % 2 === 0 && seg.zone !== 'inferno') {
      const side = seg.id % 4 === 0 ? -1 : 1;
      const palm = new THREE.Group();
      palm.position.set(side * (TRACK_W * 0.5 + 3.2), -2.8, -SEG_LEN * 0.45);
      const trunk = new THREE.Mesh(this.geo.palmTrunk, this.mat.bark);
      trunk.rotation.z = side * 0.14;
      palm.add(trunk);

      const crown = new THREE.Group();
      crown.position.set(-side * 0.85, 6.2, 0);
      for (let fi = 0; fi < 7; fi++) {
        const ang = (fi / 7) * Math.PI * 2 + seg.id * 0.4;
        const frondPivot = new THREE.Group();
        frondPivot.rotation.y = ang;
        const leaf1 = new THREE.Mesh(this.geo.palmFrond, fi % 2 === 0 ? this.mat.foliageLight : this.mat.foliageDark);
        leaf1.position.set(0, 0.25, 1.8);
        leaf1.rotation.x = 0.28;
        const leaf2 = new THREE.Mesh(this.geo.palmFrond, this.mat.foliageDark);
        leaf2.scale.set(0.75, 1, 0.72);
        leaf2.position.set(0, -0.55, 4.4);
        leaf2.rotation.x = 0.72;
        frondPivot.add(leaf1, leaf2);
        crown.add(frondPivot);
      }
      for (let ci = 0; ci < 3; ci++) {
        const coco = new THREE.Mesh(this.geo.coconut, this.mat.bark);
        coco.position.set(Math.cos(ci * 2.1) * 0.35, -0.2, Math.sin(ci * 2.1) * 0.35);
        crown.add(coco);
      }
      palm.add(crown);
      g.add(palm);
    }

    // Torch braziers lining the path
    if (seg.zone === 'inferno' || seg.id % 2 === 1) {
      this._addBrazier(g, seg, -TRACK_W * 0.5 - 0.1, 0.72, -SEG_LEN * 0.5);
      this._addBrazier(g, seg, TRACK_W * 0.5 + 0.1, 0.72, -SEG_LEN * 0.5);
    }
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

    // 1. Road Deck (split cleanly for Chasm Gap or Half-Collapsed Narrow Cliff!)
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
      // Intact entry/exit aprons + half-collapsed cliff/plank center!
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
      // Glowing amber warning curb along the crumbling abyss drop!
      const warnEdge = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, midLen),
        this.mat.gold
      );
      warnEdge.position.set(obs.safeSide * 0.08, 0.04, -SEG_LEN * 0.5);
      g.add(a1, a2, mid, warnEdge);
    } else {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W, 0.9, SEG_LEN), roadMat);
      deck.position.set(0, -0.45, -SEG_LEN * 0.5);
      deck.receiveShadow = true;
      g.add(deck);
    }

    // 2. Side Parapets / Bridge Ropes / Inferno Temple Colonnade
    if (isWood) {
      for (const side of [-1, 1]) {
        if (obs && obs.mode === 'narrow' && obs.safeSide !== side) continue;
        const post1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.5, 0.28), this.mat.woodPost);
        post1.position.set(side * (TRACK_W * 0.5 + 0.06), 0.72, -1.5);
        const post2 = post1.clone(); post2.position.z = -SEG_LEN + 1.5;
        const rope = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, SEG_LEN), this.mat.rope);
        rope.position.set(side * (TRACK_W * 0.5 + 0.06), 1.25, -SEG_LEN * 0.5);
        g.add(post1, post2, rope);
      }
    } else if (seg.zone !== 'cliff') {
      for (const side of [-1, 1]) {
        if (obs && obs.mode === 'narrow' && obs.safeSide !== side) continue;
        const wall = new THREE.Mesh(this.geo.parapet, this.mat.wall);
        wall.position.set(side * (TRACK_W * 0.5 + 0.2), 0.36, -SEG_LEN * 0.5);
        wall.castShadow = true;
        wall.receiveShadow = true;
        g.add(wall);
      }
    }

    // Inferno Forbidden Temple overhead carved stone ribs!
    if (seg.zone === 'inferno') {
      for (const side of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.2, 0.95), this.mat.wallPillar);
        col.position.set(side * (TRACK_W * 0.5 + 0.45), 2.5, -2.0);
        g.add(col);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 2.0, 0.9, 1.05), this.mat.wall);
      beam.position.set(0, 5.2, -2.0);
      g.add(beam);
    }

    // 3. Starting Temple Gate & Iconic Golden Cursed Idol Pedestal!
    if (seg.kind === 'start') {
      const gateL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.0, 2.2), this.mat.wallPillar);
      gateL.position.set(-TRACK_W * 0.5 - 0.7, 3.2, 1.5);
      const gateR = gateL.clone(); gateR.position.x = TRACK_W * 0.5 + 0.7;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 3.4, 2.1, 2.6), this.mat.wall);
      lintel.position.set(0, 7.2, 1.5);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 3.2, 7.8, 1.2), this.mat.darkStone);
      backWall.position.set(0, 3.5, 4.2);
      g.add(gateL, gateR, lintel, backWall);

      // Ornate Golden Idol Pedestal (visible on title screen right before you snatch it!)
      const idolGrp = new THREE.Group();
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 1.25, 8), this.mat.wallPillar);
      ped.position.set(0, 0.62, -3.8);
      const idolHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 1), this.mat.gold);
      idolHead.position.set(0, 1.85, -3.8);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 8, 16), this.mat.gold);
      crown.position.set(0, 2.22, -3.8);
      crown.rotation.x = Math.PI / 2;
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x20ff78 });
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat);
      eL.position.set(-0.18, 1.9, -3.35);
      const eR = eL.clone(); eR.position.x = 0.18;
      idolGrp.add(ped, idolHead, crown, eL, eR);
      g.add(idolGrp);
      this.idolGroup = idolGrp;
    }

    // 4. Obstacle Geometry!
    if (obs) {
      const oz = -obs.along;
      if (obs.type === 'root') {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, TRACK_W + 1.0, 10), this.mat.bark);
        log.rotation.z = Math.PI / 2;
        log.position.set(0, 0.52, oz);
        log.castShadow = true;
        const mossPatch = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W * 0.75, 0.2, 0.65), this.mat.moss);
        mossPatch.position.set(0, 0.96, oz);
        g.add(log, mossPatch);
      } else if (obs.type === 'fire_low') {
        const trough = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W - 0.3, 0.28, 0.95), this.mat.darkStone);
        trough.position.set(0, 0.14, oz);
        g.add(trough);
        this._addFlameCluster(g, seg, 0, 0.22, oz, 7, TRACK_W - 0.9);
      } else if (obs.type === 'arch') {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.6, 1.15), this.mat.wallPillar);
        pL.position.set(-TRACK_W * 0.5 - 0.15, 1.8, oz);
        const pR = pL.clone(); pR.position.x = TRACK_W * 0.5 + 0.15;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 0.9, 1.95, 1.25), this.mat.wall);
        bar.position.set(0, 2.28, oz); // clearance bottom at y = 1.30m -> SLIDE UNDER!
        bar.castShadow = true;
        const vines = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 0.3, 0.16, 1.32), this.mat.moss);
        vines.position.set(0, 1.32, oz);
        g.add(pL, pR, bar, vines);
      } else if (obs.type === 'fire_high') {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.6, 0.8), this.mat.darkStone);
        pL.position.set(-TRACK_W * 0.5 - 0.1, 1.3, oz);
        const pR = pL.clone(); pR.position.x = TRACK_W * 0.5 + 0.1;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W + 0.6, 0.38, 0.55), this.mat.darkStone);
        beam.position.set(0, 2.38, oz);
        g.add(pL, pR, beam);
        this._addFlameCluster(g, seg, 0, 1.36, oz, 7, TRACK_W - 0.7);
      } else if (obs.mode === 'pillar') {
        const pil = new THREE.Mesh(this.geo.pillar, this.mat.wallPillar);
        pil.position.set(obs.lat, 1.9, oz);
        pil.castShadow = true;
        g.add(pil);
        this._addBrazier(g, seg, obs.lat, 3.8, oz);
      }
    }

    // 5. Spinning 3D Coins!
    for (const c of seg.coins) {
      const mat = c.tier === 3 ? this.mat.blueCoin : (c.tier === 2 ? this.mat.redCoin : this.mat.gold);
      const mesh = new THREE.Mesh(this.geo.coin, mat);
      mesh.position.set(c.lat, c.y, -c.along);
      g.add(mesh);
      c.mesh = mesh;
    }

    // 6. Floating 3D Power-Up Relic!
    if (seg.powerup) {
      const p = seg.powerup;
      const pg = new THREE.Group();
      const mat = p.type === 'magnet' ? this.mat.magnetMat
        : (p.type === 'shield' ? this.mat.shieldMat
          : (p.type === 'boost' ? this.mat.boostMat : this.mat.gold));
      const core = new THREE.Mesh(p.type === 'megacoin' ? this.geo.megaCoin : this.geo.powerOct, mat);
      const halo = new THREE.Mesh(this.geo.powerRing, this.mat.gold);
      pg.add(core, halo);
      pg.position.set(p.lat, p.y, -p.along);
      g.add(pg);
      p.mesh = pg;
    }

    this._addJungleSideDecor(g, seg);
    return g;
  }

  _buildTurnCourtyard(g, seg) {
    // Square 5.6m x 5.6m carved temple turn plaza!
    const deck = new THREE.Mesh(new THREE.BoxGeometry(TURN_SIZE, 0.9, TURN_SIZE), this.mat.stoneSq);
    deck.position.set(0, -0.45, -TURN_SIZE * 0.5);
    deck.receiveShadow = true;
    g.add(deck);

    // Tall Carved Back Retaining Wall straight ahead (blocks going forward) + Glowing Golden Arrow Sign!
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(TURN_SIZE + 1.0, 3.2, 0.9), this.mat.wall);
    backWall.position.set(0, 1.5, -TURN_SIZE - 0.35);
    backWall.castShadow = true;
    g.add(backWall);

    const arrowMat = seg.kind === 'turn_left' ? this.mat.arrowLeft
      : (seg.kind === 'turn_right' ? this.mat.arrowRight : this.mat.arrowBoth);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.65), arrowMat);
    sign.position.set(0, 1.75, -TURN_SIZE + 0.14);
    g.add(sign);

    // Close off the blocked side wall on single turns
    if (seg.kind === 'turn_left') {
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, TURN_SIZE + 0.4), this.mat.wall);
      rightWall.position.set(TURN_SIZE * 0.5 + 0.35, 1.0, -TURN_SIZE * 0.5);
      g.add(rightWall);
    } else if (seg.kind === 'turn_right') {
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, TURN_SIZE + 0.4), this.mat.wall);
      leftWall.position.set(-TURN_SIZE * 0.5 - 0.35, 1.0, -TURN_SIZE * 0.5);
      g.add(leftWall);
    } else if (seg.kind === 'turn_t') {
      // Visual 32m preview branches on BOTH Left and Right sides of the T-junction!
      const makeStub = (side) => {
        const st = new THREE.Group();
        const stubLen = 34;
        const dMesh = new THREE.Mesh(new THREE.BoxGeometry(stubLen, 0.9, TRACK_W), this.mat.stoneRoad);
        dMesh.position.set(side * (TURN_SIZE * 0.5 + stubLen * 0.5), -0.45, -TURN_SIZE * 0.5);
        st.add(dMesh);
        for (const zOff of [-TRACK_W * 0.5 - 0.2, TRACK_W * 0.5 + 0.2]) {
          const wMesh = new THREE.Mesh(new THREE.BoxGeometry(stubLen, 0.75, 0.46), this.mat.wall);
          wMesh.position.set(side * (TURN_SIZE * 0.5 + stubLen * 0.5), 0.36, -TURN_SIZE * 0.5 + zOff);
          st.add(wMesh);
        }
        // Sturdy ancient stone support pillars beneath the branching T-junction arms!
        for (const distX of [9, 21, 33]) {
          const supL = new THREE.Mesh(this.geo.supportCol, this.mat.wallPillar);
          supL.position.set(side * (TURN_SIZE * 0.5 + distX), -11.0, -TURN_SIZE * 0.5 - TRACK_W * 0.4);
          const supR = supL.clone();
          supR.position.z = -TURN_SIZE * 0.5 + TRACK_W * 0.4;
          st.add(supL, supR);
        }
        return st;
      };
      const leftStub = makeStub(-1);
      const rightStub = makeStub(1);
      g.add(leftStub, rightStub);
      g.userData = { leftStub, rightStub };
    }

    // Twin flaming braziers flanking the turn sign so corners pop cleanly through mist!
    this._addBrazier(g, seg, -2.2, 3.05, -TURN_SIZE - 0.15);
    this._addBrazier(g, seg, 2.2, 3.05, -TURN_SIZE - 0.15);
  }

  updateVisuals(dt, state, track) {
    this.time += dt;

    // 1. Smoothly blend Sky & Fog palette across the 4 Ancient Temple Zones!
    const zIdx = Math.floor(state.distance / 260) % ZONES.length;
    const targetZ = ZONES[zIdx];
    const targetFog = new THREE.Color(targetZ.fogColor);
    this.scene.fog.color.lerp(targetFog, Math.min(1, dt * 1.4));
    this.scene.background.copy(this.scene.fog.color);
    this.scene.fog.density += (targetZ.fogDensity - this.scene.fog.density) * Math.min(1, dt * 1.4);
    this.skyMat.uniforms.topColor.value.lerp(new THREE.Color(targetZ.skyTop), Math.min(1, dt * 1.2));
    this.skyMat.uniforms.horizonColor.value.lerp(new THREE.Color(targetZ.skyHorizon), Math.min(1, dt * 1.2));
    this.sunLight.color.lerp(new THREE.Color(targetZ.sunColor), Math.min(1, dt * 1.2));

    // Rotate Golden Cursed Idol while on title screen!
    if (this.idolGroup) {
      this.idolGroup.visible = state.phase === 'title';
      if (this.idolGroup.visible) {
        this.idolGroup.children[1].rotation.y = this.time * 1.8;
        this.idolGroup.children[1].position.y = 1.85 + Math.sin(this.time * 3) * 0.14;
      }
    }

    // 2. Animate Flames, Coins (with Magnet Fly-In!), and Power-Up Relics!
    for (const f of this.animatedFlames) {
      const fl = 0.8 + Math.sin(this.time * 17 + f.phase) * 0.25;
      f.outer.scale.set(0.95, fl, 0.95);
      f.inner.scale.set(0.55, fl * 0.72, 0.55);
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
            const dist = Math.hypot(cw.x - px, cw.z - pz);
            if (dist < 13.5) {
              // Pull coin visually toward player!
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

    // 3. Articulated Explorer Runner Animation!
    const { rig, leftArm, rightArm, leftLeg, rightLeg, shadowDisc, shieldSphere, magnetRing, boostCone } = this.runnerParts;
    this.runnerRoot.position.set(state.wx, state.y, state.wz);
    this.runnerRoot.rotation.y = state.visualYaw;
    if (shadowDisc) {
      shadowDisc.position.y = Math.max(0.03 - state.y, -state.y + 0.03);
      const shScale = Math.max(0.35, 1 - state.y * 0.22);
      shadowDisc.scale.setScalar(shScale);
      shadowDisc.visible = state.y >= -0.05;
    }

    if (state.phase === 'title') {
      rig.position.set(0, 0, 0);
      rig.rotation.set(0, 0, 0);
      leftArm.rotation.x = Math.sin(this.time * 2) * 0.08;
      rightArm.rotation.x = -Math.sin(this.time * 2) * 0.08;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
    } else if (state.phase === 'dead') {
      rig.rotation.x += (1.45 - rig.rotation.x) * Math.min(1, dt * 8);
      rig.position.y = 0.25;
    } else if (state.slideTimer > 0) {
      // Iconic low dirt-skidding Temple Run slide!
      rig.position.y = -0.34;
      rig.rotation.x = -1.18;
      rig.rotation.z = 0;
      leftLeg.rotation.x = -0.35;
      rightLeg.rotation.x = 0.55;
      leftArm.rotation.x = -0.85;
      rightArm.rotation.x = 0.65;
    } else if (!state.grounded) {
      // Dynamic mid-air leap!
      rig.position.y = 0.1;
      rig.rotation.x = 0.22;
      rig.rotation.z = 0;
      leftLeg.rotation.x = 0.72;
      rightLeg.rotation.x = -0.45;
      leftArm.rotation.x = -1.1;
      rightArm.rotation.x = -0.85;
    } else {
      // High-energy sprint stride + banking lean!
      const stride = this.time * (10 + state.speed * 0.36);
      const sw = Math.sin(stride);
      rig.position.y = Math.abs(Math.cos(stride)) * 0.13;
      rig.rotation.x = 0.18 + (state.boostTimer > 0 ? 0.22 : 0);
      rig.rotation.z = -state.lean * 0.24;
      leftLeg.rotation.x = sw * 1.05;
      rightLeg.rotation.x = -sw * 1.05;
      leftArm.rotation.x = -sw * 0.95;
      rightArm.rotation.x = sw * 0.95;
    }

    shieldSphere.visible = state.shieldTimer > 0 || state.boostTimer > 0;
    shieldSphere.rotation.y = this.time * 2.5;
    magnetRing.visible = state.magnetTimer > 0;
    magnetRing.rotation.z = this.time * 4;
    boostCone.visible = state.boostTimer > 0;
    boostCone.scale.setScalar(0.95 + Math.sin(this.time * 32) * 0.08);

    // 4. 3 Chasing Evil Demon Monkeys bounding right behind you!
    const backDist = state.phase === 'title' ? 4.2 : state.monkeyDist;
    const d = DIRS[state.dir];
    this.monkeysGroup.visible = backDist < 12.5;
    if (this.monkeysGroup.visible) {
      this.monkeysGroup.position.set(
        state.wx - d.fx * backDist,
        Math.max(0, state.y * 0.25),
        state.wz - d.fz * backDist
      );
      this.monkeysGroup.rotation.y = state.visualYaw;
      for (const mk of this.monkeys) {
        const lp = this.time * 14 + mk.phase;
        const hop = Math.abs(Math.sin(lp)) * 0.55;
        mk.group.position.set(mk.lat, hop, mk.back);
        mk.armL.rotation.x = Math.sin(lp) * 1.1;
        mk.armR.rotation.x = -Math.sin(lp) * 1.1;
        if (mk.tail) mk.tail.rotation.z = Math.sin(lp * 0.8) * 0.45;
      }
    }

    // 5. Update 3D Particle Bursts
    for (const p of this.particles) {
      p.life -= dt;
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const sc = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.setScalar(sc);
    }
    this.particles = this.particles.filter((p) => {
      if (p.life <= 0) { this.fxGroup.remove(p.mesh); return false; }
      return true;
    });

    // 6. Keep Backdrop, Sunlight & Warm Runner Torch synced with Player!
    this.backdropGroup.position.set(state.wx, 0, state.wz);
    this.sunLight.position.set(state.wx + 24, 42, state.wz + 18);
    this.sunLight.target.position.set(state.wx, 0, state.wz);
    this.runnerLight.position.set(state.wx, state.y + 3.2, state.wz);

    // 7. Iconic Over-the-Shoulder Cinematic Temple Run Camera (with Dynamic FOV & 90° Bank!)
    const targetFov = state.boostTimer > 0 ? 74 : (60 + Math.min(8, (state.speed - 16) * 0.45));
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
    this.camera.updateProjectionMatrix();

    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;

    if (state.phase === 'title') {
      // Dramatic low-angle Mayan Temple Altar Hero Framing!
      const orbit = Math.sin(this.time * 0.45) * 2.2;
      this.camera.position.set(state.wx + 2.6 + orbit * 0.4, 3.3, state.wz + 5.8);
      this.camera.lookAt(state.wx, 1.85, state.wz - 3.8);
    } else {
      const fx = -Math.sin(state.camYaw);
      const fz = -Math.cos(state.camYaw);
      const camBack = state.monkeyDist < 4.5 ? 7.8 : 6.6;
      const camHeight = state.slideTimer > 0 ? 3.55 : 4.35;
      const lookY = state.slideTimer > 0 ? 1.15 : 1.75;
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
