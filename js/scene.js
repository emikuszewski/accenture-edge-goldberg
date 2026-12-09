/**
 * The Greater Than Machine — Three.js Luxury PBR + Studio-Lit Obsidian Cinema Scene
 * Deep Glossy Obsidian, Brushed Titanium, Crisp Specular Shine & Precision Neon Accents
 * Authentic Accenture RAD / Accenture Edge Dark Mode Aesthetic
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import {
  DOMINO_COUNT,
  PINBALL_BUMPERS,
  INDUSTRY_ARCHES,
  sampleChutePoint,
  sampleHelixPoint,
  sampleBridgePoint,
  getDominoBasePos,
} from './physics.js';

// Helper: Extruded 3D Accenture Greater-Than Chevron (>)
function createChevronGeometry(scale = 1.0, depth = 0.25) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5 * scale, 0.55 * scale);
  shape.lineTo(0.55 * scale, 0.0);
  shape.lineTo(-0.5 * scale, -0.55 * scale);
  shape.lineTo(-0.5 * scale, -0.28 * scale);
  shape.lineTo(0.08 * scale, 0.0);
  shape.lineTo(-0.5 * scale, 0.28 * scale);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035 * scale,
    bevelSize: 0.028 * scale,
    bevelSegments: 4,
  });
  geom.center();
  return geom;
}

// Helper: Precision-Machined Toothed 3D Mechanical Gear
function createGearGeometry(outerR = 1.5, innerR = 0.5, teeth = 16, depth = 0.24) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const rootR = outerR * 0.84;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.42;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.86;
    if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  geom.center();
  return geom;
}

// Bespoke Dark-Studio HDRI Environment (sharp white overhead softboxes + saturated purple/cobalt rim strips)
// Gives metallic & clearcoat obsidian surfaces dramatic crisp specular shine without grey washout!
function createObsidianStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x020105);

  // Sharp overhead linear softbox light panels (for crisp chrome/clearcoat reflection bands)
  const whiteMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 4.4, 5.0) });
  const softbox1 = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.4), whiteMat);
  softbox1.position.set(0, 14, -4);
  softbox1.rotation.x = Math.PI / 2;
  envScene.add(softbox1);

  const softbox2 = new THREE.Mesh(new THREE.PlaneGeometry(20, 1.1), whiteMat);
  softbox2.position.set(0, 14, 8);
  softbox2.rotation.x = Math.PI / 2;
  envScene.add(softbox2);

  // Vivid saturated ultraviolet side reflection strip (left)
  const purpleMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.25, 5.2) });
  const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.5), purpleMat);
  leftPanel.position.set(-16, 6, 0);
  leftPanel.rotation.y = Math.PI / 2;
  envScene.add(leftPanel);

  // Vivid deep cobalt-blue side reflection strip (right)
  const blueMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.45, 4.8) });
  const rightPanel = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.5), blueMat);
  rightPanel.position.set(16, 6, 0);
  rightPanel.rotation.y = -Math.PI / 2;
  envScene.add(rightPanel);

  // Subtle warm gold rim kicker at rear-top for luxury iridescent contrast
  const goldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.2, 0.4) });
  const rimStrip = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), goldMat);
  rimStrip.position.set(-6, 11, -15);
  envScene.add(rimStrip);

  // Crisp front-camera silver reflection strip so vertical metallic surfaces (gears, dominoes, arches) gleam cleanly!
  const frontSilverMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.85) });
  const frontPanel1 = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.2), frontSilverMat);
  frontPanel1.position.set(0, 7.5, 16);
  frontPanel1.rotation.y = Math.PI;
  envScene.add(frontPanel1);

  const frontPanel2 = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.55, 3.6) }));
  frontPanel2.position.set(8, 3.5, 15);
  frontPanel2.rotation.y = Math.PI;
  envScene.add(frontPanel2);

  const envTex = pmrem.fromScene(envScene, 0.025).texture;
  pmrem.dispose();
  return envTex;
}

// Paired Obsidian Floor Textures (Albedo + Roughness Map for real glossy-tile vs matte-grout sheen!)
function createObsidianFloorMaps() {
  const size = 2048;

  // 1. Color / Albedo map
  const cCol = document.createElement('canvas');
  cCol.width = size;
  cCol.height = size;
  const ctx = cCol.getContext('2d');

  // Deep velvety obsidian base with subtle radial architectural depth
  const bg = ctx.createRadialGradient(1024, 920, 120, 1024, 1024, 1250);
  bg.addColorStop(0, '#0d0b16');
  bg.addColorStop(0.55, '#07060d');
  bg.addColorStop(1, '#030206');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle tonal tile variation (luxury architectural stone slabs)
  const tile = 128;
  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      const n = Math.sin(x * 0.017 + y * 0.029) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(161, 130, 220, ${0.008 + n * 0.014})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  // Crisp etched metallic grout lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Fine Accenture RAD geometric line-art circles & vectors
  ctx.strokeStyle = 'rgba(161, 0, 255, 0.24)';
  ctx.lineWidth = 2.5;
  const circles = [
    [1024, 1024, 340],
    [1024, 1024, 540],
    [1024, 1024, 780],
    [520, 1260, 260],
    [1500, 820, 310],
  ];
  for (const [cx, cy, r] of circles) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Brushed violet-metallic inlaid floor conduits leading toward the Grand Reveal wall
  ctx.strokeStyle = 'rgba(161, 0, 255, 0.32)';
  ctx.lineWidth = 3.5;
  for (let offset = -5; offset <= 5; offset++) {
    ctx.beginPath();
    ctx.moveTo(1024 + offset * 95, size);
    ctx.lineTo(1024 + offset * 48, 340);
    ctx.stroke();
  }

  // 2. Roughness map (polished mirror tiles = dark gray 0.14, matte seams = lighter gray 0.58)
  const cRough = document.createElement('canvas');
  cRough.width = size;
  cRough.height = size;
  const rctx = cRough.getContext('2d');
  rctx.fillStyle = '#262626'; // ~0.15 glossy polished slate
  rctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      const v = Math.floor(28 + (Math.sin(x * 0.03 + y * 0.019) * 0.5 + 0.5) * 24);
      rctx.fillStyle = `rgb(${v},${v},${v})`;
      rctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
    }
  }
  // Matte seams & ultra-glossy inlaid metallic rings
  rctx.strokeStyle = '#999999';
  rctx.lineWidth = 4;
  for (let i = 0; i <= size; i += tile) {
    rctx.beginPath();
    rctx.moveTo(i, 0);
    rctx.lineTo(i, size);
    rctx.stroke();
    rctx.beginPath();
    rctx.moveTo(0, i);
    rctx.lineTo(size, i);
    rctx.stroke();
  }
  rctx.strokeStyle = '#121212';
  rctx.lineWidth = 5;
  for (const [cx, cy, r] of circles) {
    rctx.beginPath();
    rctx.arc(cx, cy, r, 0, Math.PI * 2);
    rctx.stroke();
  }

  const map = new THREE.CanvasTexture(cCol);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.anisotropy = 8;

  return { map, roughnessMap };
}

// High-res etched obsidian Pinball Playfield Circuit Map (connects the 5 bumpers & 3 Gemini Diamonds!)
function createPinballCircuitTexture() {
  const w = 1024;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Subtle geometric RAD concentric rings etched into the obsidian glass
  ctx.strokeStyle = 'rgba(161, 0, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 190, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 290, 0, Math.PI * 2);
  ctx.stroke();

  // Map world bumper coordinates X in [-4.4, +8.4], Z in [-9.4, -1.6] to canvas UV
  const toUV = (wx, wz) => [
    ((wx - (2.0 - 6.4)) / 12.8) * w,
    ((wz - (-5.5 - 3.9)) / 7.8) * h,
  ];

  // Etched circuit traces connecting bumpers in a constellation
  const pairs = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 2], [1, 3], [2, 4],
  ];
  ctx.strokeStyle = 'rgba(161, 0, 255, 0.42)';
  ctx.lineWidth = 3;
  for (const [a, b] of pairs) {
    const [x1, y1] = toUV(PINBALL_BUMPERS[a].x, PINBALL_BUMPERS[a].z);
    const [x2, y2] = toUV(PINBALL_BUMPERS[b].x, PINBALL_BUMPERS[b].z);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo((x1 + x2) * 0.5, y1);
    ctx.lineTo((x1 + x2) * 0.5, y2);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Exit lane chevron arrows pointing west toward the SOC Fortress
  ctx.strokeStyle = 'rgba(66, 133, 244, 0.55)';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 3; i++) {
    const cx = 135 - i * 36;
    const cy = toUV(-3.5, -7.2)[1];
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy - 16);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 16, cy + 16);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// High-res glowing panel texture for Industry Monolith Arches
function createArchLabelTexture(title, stat, accentHex) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 210;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#06050c';
  ctx.fillRect(0, 0, 640, 210);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 640, 12);
  ctx.fillRect(0, 200, 640, 10);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 62px Inter, Helvetica Neue, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 320, 102);

  ctx.fillStyle = '#DCD6EE';
  ctx.font = '600 26px JetBrains Mono, monospace';
  ctx.fillText(stat, 320, 162);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;
  return tex;
}

// High-res diegetic in-world architectural Act sign texture (crisp dark glass + saturated glow, never washed out)
function createDiegeticActTexture({ kicker, headline, subline, accentHex = '#A100FF', transparentBg = false }) {
  const w = 2048;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  if (!transparentBg) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0b0916');
    grad.addColorStop(1, '#040309');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, w, 16);
  } else {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = accentHex;
    ctx.fillRect(160, 28, w - 320, 8);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 50px JetBrains Mono, monospace';
  ctx.fillStyle = accentHex === '#A100FF' ? '#D480FF' : accentHex;
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 12;
  ctx.fillText(`>  ${kicker}`, w * 0.5, 128);

  // Direct bold headline (ultra-sharp 2K anti-glare micro-LED typography)
  ctx.font = '700 128px Inter, Helvetica Neue, Arial, sans-serif';
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(headline, w * 0.5, 320, w - 150);
  ctx.shadowBlur = 0;
  ctx.fillText(headline, w * 0.5, 320, w - 150);

  ctx.font = '500 50px Inter, Helvetica Neue, Arial, sans-serif';
  ctx.shadowBlur = 2;
  ctx.fillStyle = '#DEDAEF';
  ctx.fillText(subline, w * 0.5, 504, w - 150);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;
  return tex;
}

// High-res dynamic neon typography textures for the Grand Reveal Wall
function createNeonTextTexture(lines, width = 2048, height = 512) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  for (const line of lines) {
    ctx.save();
    ctx.font = line.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Tight vivid halo (saturated, crisp letterforms, zero milky washout)
    ctx.shadowColor = line.glow || '#A100FF';
    ctx.shadowBlur = line.blur || 16;
    ctx.fillStyle = line.color || '#FFFFFF';
    ctx.fillText(line.text, width * 0.5, line.y);

    // Razor-sharp bright core
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(line.text, width * 0.5, line.y);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;
  return tex;
}

export class CinemaScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x020106);
    this.scene.fog = new THREE.FogExp2(0x030208, 0.0115);

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 180);
    this.camera.position.set(-22, 14, 21);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    // 4× MSAA HalfFloat RenderTarget for razor-sharp anti-aliased chrome rails, gears, and neon typography!
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Bespoke Dark-Studio Reflection Environment for crisp liquid-chrome & clearcoat shine!
    this.scene.environment = createObsidianStudioEnv(this.renderer);
    this.scene.environmentIntensity = 1.15;

    // Hardware 4× MSAA HalfFloat post-processing target (eliminates post-pass jagged edges!)
    const msaaTarget = new THREE.WebGLRenderTarget(
      Math.floor(window.innerWidth * pixelRatio),
      Math.floor(window.innerHeight * pixelRatio),
      {
        type: THREE.HalfFloatType,
        samples: 4,
      }
    );
    this.composer = new EffectComposer(this.renderer, msaaTarget);
    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(window.innerWidth, window.innerHeight);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.38, // razor-tight luxury bloom
      0.32, // crisp halo falloff
      0.78  // high threshold so chrome & typography stay tack-sharp
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Pre-allocated colors to guarantee zero per-frame GC allocations during 60fps playback
    this._colLegacy = new THREE.Color(0xd47a00);
    this._colBlue = new THREE.Color(0x0041f0);
    this._colPurple = new THREE.Color(0xa100ff);

    // =========================================================================
    // Luxury Machined PBR Material Palette (Deep Blacks + High Clearcoat Shine)
    // =========================================================================
    this.matObsidian = new THREE.MeshPhysicalMaterial({
      color: 0x090810,
      roughness: 0.16,
      metalness: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
    });
    this.matDarkSteel = new THREE.MeshPhysicalMaterial({
      color: 0x2c2b3d,
      roughness: 0.2,
      metalness: 0.92,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });
    this.matBrushedChrome = new THREE.MeshPhysicalMaterial({
      color: 0xcbd0de,
      roughness: 0.14,
      metalness: 0.96,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    this.matGlass = new THREE.MeshPhysicalMaterial({
      color: 0x6c38cc,
      roughness: 0.06,
      metalness: 0.08,
      transmission: 0.62,
      ior: 1.52,
      thickness: 0.4,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.34,
    });
    // Crisp saturated filament materials (rich deep purple & cobalt instead of washed-out pastel!)
    this.matNeonPurple = new THREE.MeshPhysicalMaterial({
      color: 0x56008f,
      emissive: 0xa100ff,
      emissiveIntensity: 1.75,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 1.0,
    });
    this.matNeonBlue = new THREE.MeshPhysicalMaterial({
      color: 0x00248f,
      emissive: 0x0041f0,
      emissiveIntensity: 1.85,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 1.0,
    });

    this._buildLighting();
    this._buildHall();
    this._buildHeroOrb();
    this._buildOrbTrail();
    this.actSigns = [];
    this._buildAct1();
    this._buildAct2();
    this._buildAct3();
    this._buildAct4();
    this._buildAct5();
    this._buildAct6();
    this._buildAct7();
    this._buildSparks();
    this._buildAmbientMotes();
    this._buildPlayfieldRipples();

    // Pre-compile all WebGL shaders, shadow maps & MSAA targets at boot to eliminate first-frame launch stutter!
    this.renderer.compile(this.scene, this.camera);
  }

  prewarm() {
    this.composer.render();
  }

  _buildLighting() {
    // Low, deep indigo ambient so shadows stay velvety dark and speculars pop!
    this.scene.add(new THREE.AmbientLight(0x1b1230, 0.48));
    this.scene.add(new THREE.HemisphereLight(0x4b2a88, 0x07050c, 0.35));

    // Crisp overhead architectural key light casting sharp soft-edged shadows
    const dirLight = new THREE.DirectionalLight(0xf3ebff, 1.55);
    dirLight.position.set(14, 34, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 5;
    dirLight.shadow.camera.far = 92;
    const d = 34;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0004;
    this.scene.add(dirLight);

    // Secondary crisp rim directional from back-left to catch bevels on gears, dominoes & arches!
    const rimDir = new THREE.DirectionalLight(0x7c3aff, 0.85);
    rimDir.position.set(-24, 18, -14);
    this.scene.add(rimDir);

    // Sculpted station pool lights (positioned to sculpt hardware & floors cleanly WITHOUT glaring on signage!)
    const stationLights = [
      { col: 0xa100ff, int: 22, dist: 32, pos: [-22, 8.2, 13.5] },  // Act 1 Edge Launch & Wave Chute
      { col: 0x2667ff, int: 22, dist: 28, pos: [-4, 7.8, 9.2] },    // Act 2 Dominoes
      { col: 0xdce8ff, int: 24, dist: 24, pos: [9.5, 8.4, 7.6] },   // Act 3 Front Key on Gears & Cyclone
      { col: 0x2986ff, int: 28, dist: 22, pos: [9.5, 6.8, 0.4] },   // Act 3 Cool-Cobalt Backlight Rim behind Gears
      { col: 0xa100ff, int: 20, dist: 24, pos: [2, 6.2, -4.6] },    // Act 4 Pinball Arena (centered over playfield, clear of marquee)
      { col: 0x2979ff, int: 20, dist: 24, pos: [-10.5, 5.2, -4.8] },// Act 5 SOC Fortress & Cradle
      { col: 0xe2d6ff, int: 16, dist: 22, pos: [-4.6, 5.2, -10.5] },// Act 6 Industry Arch Pillars
    ];
    for (const sl of stationLights) {
      const l = new THREE.PointLight(sl.col, sl.int, sl.dist, 1.7);
      l.position.set(...sl.pos);
      this.scene.add(l);
    }

    // Dynamic specular light traveling directly with the Hero Orb
    this.orbLight = new THREE.PointLight(0xb833ff, 16, 15, 1.5);
    this.scene.add(this.orbLight);

    // Grand Reveal hero wash light (elevated smoothly so zero hotspot forms behind the neon typography!)
    this.revealLight = new THREE.PointLight(0xa100ff, 0, 62, 1.35);
    this.revealLight.position.set(0, 17.5, -10.5);
    this.scene.add(this.revealLight);
  }

  _buildHall() {
    // 1. Real-Time Dark-Tinted Planar Mirror Reflector underneath the etched RAD obsidian floor!
    const mirror = new Reflector(new THREE.PlaneGeometry(110, 110), {
      clipBias: 0.004,
      textureWidth: 1024,
      textureHeight: 1024,
      color: 0x3b3152,
      multisample: 4,
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.y = -0.015;
    this.scene.add(mirror);

    // 2. Semi-translucent etched obsidian tile & RAD geometric overlay letting live neon reflections shimmer through!
    const { map, roughnessMap } = createObsidianFloorMaps();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(116, 116),
      new THREE.MeshPhysicalMaterial({
        map,
        roughnessMap,
        roughness: 0.92,
        metalness: 0.52,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.74,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.0;
    this.scene.add(floor);

    // 3. Dedicated crisp shadow catcher plane so shadows layer cleanly over live reflections
    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.ShadowMaterial({ opacity: 0.44 })
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = 0.004;
    shadowCatcher.receiveShadow = true;
    this.scene.add(shadowCatcher);

    // Perimeter stepped obsidian pilasters with sleek recessed light blades + base uplight plinths
    const colGeo = new THREE.BoxGeometry(1.5, 24, 1.5);
    const finGeo = new THREE.BoxGeometry(0.45, 24, 2.2);
    const stripGeo = new THREE.BoxGeometry(0.06, 22.5, 0.06);
    const plinthGeo = new THREE.BoxGeometry(2.3, 0.45, 2.3);
    const stripMatP = new THREE.MeshStandardMaterial({
      color: 0x3b0066,
      emissive: 0xa100ff,
      emissiveIntensity: 1.35,
    });
    const stripMatB = new THREE.MeshStandardMaterial({
      color: 0x001a66,
      emissive: 0x0041f0,
      emissiveIntensity: 1.25,
    });

    const positions = [
      [-31, 12, -19], [-31, 12, -5], [-31, 12, 9], [-31, 12, 23],
      [27, 12, -19], [27, 12, -5], [27, 12, 9], [27, 12, 23],
    ];
    positions.forEach(([x, y, z], idx) => {
      const col = new THREE.Mesh(colGeo, this.matObsidian);
      col.position.set(x, y, z);
      this.scene.add(col);

      const fin = new THREE.Mesh(finGeo, this.matDarkSteel);
      fin.position.set(x + (x < 0 ? 0.65 : -0.65), y, z);
      this.scene.add(fin);

      const plinth = new THREE.Mesh(plinthGeo, this.matDarkSteel);
      plinth.position.set(x, 0.225, z);
      this.scene.add(plinth);

      const strip = new THREE.Mesh(stripGeo, idx % 2 === 0 ? stripMatP : stripMatB);
      strip.position.set(x + (x < 0 ? 0.9 : -0.9), y, z);
      this.scene.add(strip);
    });

    // Overhead dark architectural ceiling ribs for dramatic cavernous depth
    const beamGeo = new THREE.BoxGeometry(62, 0.55, 0.7);
    const beamLineGeo = new THREE.BoxGeometry(58, 0.05, 0.06);
    for (let bz = -18; bz <= 18; bz += 9) {
      const beam = new THREE.Mesh(beamGeo, this.matObsidian);
      beam.position.set(-2, 23.6, bz);
      this.scene.add(beam);

      const line = new THREE.Mesh(beamLineGeo, stripMatP);
      line.position.set(-2, 23.28, bz);
      this.scene.add(line);
    }
  }

  _buildHeroOrb() {
    this.heroOrbGroup = new THREE.Group();

    // Liquid-obsidian chrome core with razor-sharp specular sheen (not a washed-out white ball!)
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 36, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0x1a082b,
        emissive: 0x8f00f0,
        emissiveIntensity: 1.05,
        roughness: 0.06,
        metalness: 0.88,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      })
    );
    core.castShadow = true;
    this.heroOrbCore = core;
    this.heroOrbGroup.add(core);

    // Vivid thin ultraviolet plasma equator ring
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.032, 14, 42),
      new THREE.MeshStandardMaterial({
        color: 0xd066ff,
        emissive: 0xa100ff,
        emissiveIntensity: 2.3,
        roughness: 0.1,
      })
    );
    this.heroOrbHalo = halo;
    this.heroOrbGroup.add(halo);

    // Secondary thin chrome gyro ring catching studio specular glints
    const gyro = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.016, 10, 42),
      this.matBrushedChrome
    );
    gyro.rotation.x = Math.PI / 2;
    this.heroOrbGyro = gyro;
    this.heroOrbGroup.add(gyro);

    this.scene.add(this.heroOrbGroup);
  }

  // Tapered ultraviolet-to-cobalt kinetic light-ribbon trail following the Hero Orb
  _buildOrbTrail() {
    this._trailMax = 44;
    this._trailPts = [];
    this._trailPositions = new Float32Array(this._trailMax * 2 * 3);
    this._trailColors = new Float32Array(this._trailMax * 2 * 3);

    const indices = [];
    for (let i = 0; i < this._trailMax - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(this._trailPositions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(this._trailColors, 3));
    geom.setIndex(indices);

    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.orbTrailMesh = new THREE.Mesh(geom, mat);
    this.orbTrailMesh.frustumCulled = false;
    this.scene.add(this.orbTrailMesh);
    this._trailColHead = new THREE.Color(0xc855ff);
    this._trailColMid = new THREE.Color(0x2979ff);
  }

  clearOrbTrail() {
    this._trailPts.length = 0;
    this._trailPositions.fill(0);
    this.orbTrailMesh.geometry.attributes.position.needsUpdate = true;
    this.orbTrailMesh.geometry.setDrawRange(0, 0);
  }

  // Helper: constructs a framed 3D illuminated architectural display board in the world
  _createDiegeticBoard({
    actIndex,
    kicker,
    headline,
    subline,
    accentHex = '#A100FF',
    width = 6.8,
    height = 2.1,
    position = [0, 5, 0],
    rotation = [0, 0, 0],
    flatFloor = false,
  }) {
    const tex = createDiegeticActTexture({
      kicker,
      headline,
      subline,
      accentHex,
      transparentBg: flatFloor,
    });
    // Anti-glare satin micro-LED display surface (zero specular light hotspots washing over typography!)
    const mat = new THREE.MeshStandardMaterial({
      color: 0x100e18,
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.22,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.04,
      transparent: flatFloor,
      depthWrite: !flatFloor,
    });

    const group = new THREE.Group();
    group.position.set(...position);
    group.rotation.set(...rotation);

    if (!flatFloor) {
      // Machined dark-titanium outer chassis with glossy bevel trim
      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.22, height + 0.22, 0.2),
        this.matDarkSteel
      );
      bezel.position.z = -0.12;
      group.add(bezel);

      const trimLine = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.24, 0.05, 0.24),
        new THREE.MeshStandardMaterial({
          color: accentHex,
          emissive: accentHex,
          emissiveIntensity: 1.4,
        })
      );
      trimLine.position.set(0, height * 0.5 + 0.1, -0.02);
      group.add(trimLine);
    }

    const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    group.add(face);

    this.scene.add(group);
    this.actSigns.push({ actIndex, mat, group, flatFloor });
    return group;
  }

  // =========================================================================
  // ACT 1: Edge Monolith Tower + Floating Chevron Launcher + Iridescent Wave Chute
  // =========================================================================
  _buildAct1() {
    // Stepped glossy obsidian launch monolith with brushed chrome collar
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 9.5, 3.2), this.matObsidian);
    tower.position.set(-24.0, 4.75, 12.2);
    tower.castShadow = true;
    tower.receiveShadow = true;
    this.scene.add(tower);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.18, 3.42), this.matBrushedChrome);
    collar.position.set(-24.0, 9.52, 12.2);
    this.scene.add(collar);

    // Floating 3D machined glossy violet Accenture Chevron Launcher
    const chev = new THREE.Mesh(
      createChevronGeometry(2.4, 0.35),
      new THREE.MeshPhysicalMaterial({
        color: 0x3f006e,
        emissive: 0xa100ff,
        emissiveIntensity: 1.45,
        metalness: 0.72,
        roughness: 0.14,
        clearcoat: 1.0,
      })
    );
    chev.position.set(-24.0, 12.6, 12.2);
    chev.rotation.y = Math.PI * 0.12;
    this.act1Chevron = chev;
    this.scene.add(chev);

    // Sculpted Iridescent Gold-to-Magenta-to-Ultraviolet Wave Chute (high-gloss clearcoat lacquer!)
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const p = sampleChutePoint(i / 60);
      pts.push(new THREE.Vector3(p.x, p.y, p.z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);

    const railTube = new THREE.TubeGeometry(curve, 84, 0.16, 16, false);
    const pos = railTube.attributes.position;
    const colors = [];
    const cGold = new THREE.Color(0xf5a600);
    const cMagenta = new THREE.Color(0xc400e8);
    const cPurple = new THREE.Color(0x6c00c9);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const t = THREE.MathUtils.clamp((x + 24.0) / 8.6, 0, 1);
      const col = t < 0.45
        ? cGold.clone().lerp(cMagenta, t / 0.45)
        : cMagenta.clone().lerp(cPurple, (t - 0.45) / 0.55);
      colors.push(col.r, col.g, col.b);
    }
    railTube.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const chuteCenter = new THREE.Mesh(
      railTube,
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        emissive: 0x260047,
        emissiveIntensity: 0.35,
        roughness: 0.12,
        metalness: 0.82,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      })
    );
    chuteCenter.position.y = -0.18;
    chuteCenter.castShadow = true;
    this.scene.add(chuteCenter);

    // Brushed chrome guard rails with thin recessed violet light filaments
    [-0.5, 0.5].forEach((offsetZ) => {
      const railPts = pts.map((v) => new THREE.Vector3(v.x, v.y + 0.14, v.z + offsetZ));
      const rc = new THREE.CatmullRomCurve3(railPts);
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(rc, 72, 0.048, 10, false), this.matBrushedChrome));

      const glowPts = pts.map((v) => new THREE.Vector3(v.x, v.y + 0.04, v.z + offsetZ * 0.88));
      const gc = new THREE.CatmullRomCurve3(glowPts);
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(gc, 72, 0.018, 8, false), this.matNeonPurple));
    });

    // Machined obsidian support struts with chrome feet
    [0.35, 0.72, 0.98].forEach((u) => {
      const p = sampleChutePoint(u);
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.42, p.y - 0.1, 1.3), this.matObsidian);
      strut.position.set(p.x, (p.y - 0.1) * 0.5, p.z);
      strut.castShadow = true;
      this.scene.add(strut);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 1.6), this.matDarkSteel);
      foot.position.set(p.x, 0.07, p.z);
      this.scene.add(foot);
    });

    // Precision hexagonal boost gate (machined steel outer ring + thin inner ultraviolet filament)
    const gatePt = sampleChutePoint(1.0);
    const gateOuter = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.07, 12, 6), this.matDarkSteel);
    gateOuter.position.set(gatePt.x, gatePt.y + 0.45, gatePt.z);
    gateOuter.rotation.y = Math.PI * 0.5;
    this.scene.add(gateOuter);

    this.boostGateMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.032, 12, 6),
      new THREE.MeshStandardMaterial({
        color: 0xb94dff,
        emissive: 0xa100ff,
        emissiveIntensity: 1.9,
      })
    );
    this.boostGateMesh.position.set(gatePt.x, gatePt.y + 0.45, gatePt.z);
    this.boostGateMesh.rotation.y = Math.PI * 0.5;
    this.scene.add(this.boostGateMesh);

    // Diegetic Act 01 Architectural Display
    this._createDiegeticBoard({
      actIndex: 0,
      kicker: '01 · ACCENTURE EDGE',
      headline: 'BUILT FOR YOUR SCALE',
      subline: '4× GOOGLE CLOUD PARTNER OF THE YEAR',
      accentHex: '#A100FF',
      width: 6.4,
      height: 2.0,
      position: [-19.4, 9.6, 8.2],
      rotation: [0, 0.14, 0],
    });
  }

  // =========================================================================
  // ACT 2: Modernization Deck + 16 Glossy Mainframe Dominoes + Counterweight Elevator
  // =========================================================================
  _buildAct2() {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(15.2, 3.2, 3.4), this.matObsidian);
    deck.position.set(-4.5, 1.6, 9.0);
    deck.rotation.y = 0.138;
    deck.receiveShadow = true;
    deck.castShadow = true;
    this.scene.add(deck);

    // Brushed metallic upper edge lip + thin illuminated accent line
    const chromeLip = new THREE.Mesh(new THREE.BoxGeometry(15.28, 0.1, 3.48), this.matDarkSteel);
    chromeLip.position.set(-4.5, 3.18, 9.0);
    chromeLip.rotation.y = 0.138;
    this.scene.add(chromeLip);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(15.25, 0.04, 0.04), this.matNeonPurple);
    trim.position.set(-4.5, 3.24, 10.72);
    trim.rotation.y = 0.138;
    this.scene.add(trim);

    // Diegetic Act 02 Architectural Fascia
    this._createDiegeticBoard({
      actIndex: 1,
      kicker: '02 · CLOUD MODERNIZATION',
      headline: 'LEGACY TO CLOUD-NATIVE',
      subline: '1,700+ APPS MIGRATED · 85% FASTER VELOCITY',
      accentHex: '#4285F4',
      width: 8.6,
      height: 2.45,
      position: [-4.5, 1.68, 10.76],
      rotation: [0, 0.138, 0],
    });

    // 16 Glossy Anodized Mainframe Dominoes with crisp recessed indicator light blades
    this.dominoPivots = [];
    this.dominoEmissiveMats = [];
    const domGeo = new THREE.BoxGeometry(0.24, 2.55, 1.15);
    const chromeCapGeo = new THREE.BoxGeometry(0.25, 0.06, 1.16);
    const stripGeo = new THREE.BoxGeometry(0.265, 2.15, 0.09);

    for (let i = 0; i < DOMINO_COUNT; i++) {
      const base = getDominoBasePos(i);
      const pivot = new THREE.Group();
      pivot.position.set(base.x, base.y, base.z);
      pivot.rotation.y = 0.138;

      const body = new THREE.Mesh(domGeo, this.matObsidian);
      body.position.y = 1.275;
      body.castShadow = true;
      body.receiveShadow = true;
      pivot.add(body);

      const topCap = new THREE.Mesh(chromeCapGeo, this.matBrushedChrome);
      topCap.position.y = 2.55;
      pivot.add(topCap);

      const stripMat = new THREE.MeshStandardMaterial({
        color: 0x4a2900,
        emissive: 0xd47a00,
        emissiveIntensity: 0.75,
        roughness: 0.15,
      });
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.y = 1.275;
      pivot.add(strip);

      this.scene.add(pivot);
      this.dominoPivots.push(pivot);
      this.dominoEmissiveMats.push(stripMat);
    }

    // Twin-Rail Glass & Chrome Counterweight Elevator Tower at (3.8, 0..11.2, 8.2)
    const elevGroup = new THREE.Group();
    elevGroup.position.set(3.8, 0, 8.2);

    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 3.0), this.matObsidian);
    basePlinth.position.y = 1.6;
    elevGroup.add(basePlinth);

    [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]].forEach(([rx, rz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 11.4, 14), this.matBrushedChrome);
      post.position.set(rx, 5.7, rz);
      elevGroup.add(post);
    });

    const glassShaft = new THREE.Mesh(new THREE.BoxGeometry(1.9, 8.0, 1.9), this.matGlass);
    glassShaft.position.y = 7.2;
    elevGroup.add(glassShaft);

    // Precision brushed-titanium top pulley wheel with glowing center hub
    const pulleyGroup = new THREE.Group();
    pulleyGroup.position.set(0, 11.35, 0);
    pulleyGroup.add(new THREE.Mesh(createGearGeometry(0.76, 0.24, 12, 0.22), this.matDarkSteel));
    const pulleyHub = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 24), this.matNeonPurple);
    pulleyGroup.add(pulleyHub);
    this.elevatorPulley = pulleyGroup;
    elevGroup.add(pulleyGroup);

    // Elevator carriage: machined obsidian plate + glowing underside trim + liquid chrome-violet orb
    this.elevatorCarriage = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 1.52), this.matDarkSteel);
    this.elevatorCarriage.add(plate);
    const plateGlow = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.04, 1.56), this.matNeonPurple);
    plateGlow.position.y = -0.07;
    this.elevatorCarriage.add(plateGlow);

    this.elevatorOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 28, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0x260a42,
        emissive: 0x9900ff,
        emissiveIntensity: 1.15,
        metalness: 0.9,
        roughness: 0.08,
        clearcoat: 1.0,
      })
    );
    this.elevatorOrb.position.y = 0.5;
    this.elevatorCarriage.add(this.elevatorOrb);
    this.elevatorCarriage.position.y = 3.25;
    elevGroup.add(this.elevatorCarriage);

    this.counterweight = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.35, 0.7), this.matBrushedChrome);
    this.counterweight.position.set(-1.55, 9.6, 0);
    elevGroup.add(this.counterweight);

    // Mechanical Authenticity: Taut chrome tension cables connecting carriage -> top pulley -> counterweight!
    const cableGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.0, 8);
    this.cableCarriage = new THREE.Mesh(cableGeo, this.matBrushedChrome);
    this.cableCarriage.position.set(0, 7.5, 0);
    elevGroup.add(this.cableCarriage);

    this.cableCounter = new THREE.Mesh(cableGeo, this.matBrushedChrome);
    this.cableCounter.position.set(-1.55, 10.5, 0);
    elevGroup.add(this.cableCounter);

    // Top horizontal bridge cable spanning pulley to counterweight sheave
    const topGuide = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.58, 8), this.matBrushedChrome);
    topGuide.rotation.z = Math.PI / 2;
    topGuide.position.set(-0.78, 11.75, 0);
    elevGroup.add(topGuide);

    // Secondary guide sheave wheel above counterweight
    const sheave = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 10, 20), this.matBrushedChrome);
    sheave.position.set(-1.55, 11.55, 0);
    elevGroup.add(sheave);

    // Physical Rocker Lever Paddle struck by Domino #16 to release the elevator counterweight!
    this.rockerPivot = new THREE.Group();
    this.rockerPivot.position.set(-1.45, 3.28, 0);
    const leverArm = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.7), this.matBrushedChrome);
    this.rockerPivot.add(leverArm);
    const leverPad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.76), this.matNeonPurple);
    leverPad.position.x = -0.58;
    this.rockerPivot.add(leverPad);
    elevGroup.add(this.rockerPivot);

    const hp0 = sampleHelixPoint(0);
    const skyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.8, 10.15, 8.2),
      new THREE.Vector3(5.6, 10.12, 7.2),
      new THREE.Vector3(hp0.x, hp0.y, hp0.z),
    ]);
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(skyCurve, 28, 0.075, 10, false), this.matBrushedChrome));

    this.scene.add(elevGroup);
  }

  // =========================================================================
  // ACT 3: Helical Data Cyclone + 3 Brushed-Titanium Interlocking Gears + 4 Jewel Marbles + Turbine
  // =========================================================================
  _buildAct3() {
    // Sleek refractive glass cylinder + metallic base ring
    const coreCol = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 10.8, 36, 1, true),
      this.matGlass
    );
    coreCol.position.set(9.5, 5.4, 6.0);
    this.scene.add(coreCol);

    const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.55, 36), this.matObsidian);
    basePedestal.position.set(9.5, 0.275, 6.0);
    this.scene.add(basePedestal);

    // Machined core spine with crisp cobalt inner light rod
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 10.6, 18), this.matNeonBlue);
    spine.position.set(9.5, 5.3, 6.0);
    this.scene.add(spine);

    // Chrome helix rail + thin glowing inner filament
    const helixPts = [];
    for (let i = 0; i <= 140; i++) {
      const p = sampleHelixPoint(i / 140);
      helixPts.push(new THREE.Vector3(p.x, p.y, p.z));
    }
    const hCurve = new THREE.CatmullRomCurve3(helixPts);
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 140, 0.085, 12, false), this.matBrushedChrome));

    const innerHelixPts = helixPts.map((v) => new THREE.Vector3(v.x, v.y - 0.1, v.z));
    const ihCurve = new THREE.CatmullRomCurve3(innerHelixPts);
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(ihCurve, 140, 0.025, 8, false), this.matNeonPurple));

    // Machined dark-steel containment rings with thin luminous cobalt trims
    [4.8, 7.2, 9.6].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.055, 12, 56), this.matDarkSteel);
      ring.position.set(9.5, ry, 6.0);
      ring.rotation.x = Math.PI / 2;
      this.scene.add(ring);

      const trimRing = new THREE.Mesh(new THREE.TorusGeometry(3.19, 0.018, 8, 56), this.matNeonBlue);
      trimRing.position.set(9.5, ry, 6.0);
      trimRing.rotation.x = Math.PI / 2;
      this.scene.add(trimRing);
    });

    // 3 Precision-Machined Brushed Gunmetal Titanium Interlocking Data Gears with Chrome Pitch Rings, Spokes & Jewel Hubs!
    this.gearMeshes = [];
    const gearSpecs = [
      { pos: [9.5, 6.8, 2.6], r: 1.45, teeth: 16, col: 0xa100ff, bodyCol: 0x625a7a },
      { pos: [12.15, 7.3, 2.6], r: 1.25, teeth: 14, col: 0x2979ff, bodyCol: 0x52688a },
      { pos: [6.85, 6.3, 2.6], r: 1.35, teeth: 15, col: 0x00c853, bodyCol: 0x4b7063 },
    ];
    for (const gs of gearSpecs) {
      const gGroup = new THREE.Group();
      gGroup.position.set(...gs.pos);

      const gearBody = new THREE.Mesh(
        createGearGeometry(gs.r, gs.r * 0.32, gs.teeth, 0.3),
        new THREE.MeshPhysicalMaterial({
          color: gs.bodyCol,
          emissive: gs.col,
          emissiveIntensity: 0.08,
          metalness: 0.92,
          roughness: 0.18,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        })
      );
      gearBody.castShadow = true;
      gearBody.receiveShadow = true;
      gGroup.add(gearBody);

      // Brushed-chrome machined pitch ring & spokes so gear rotation & tooth geometry read with crisp shine!
      const pitchRing = new THREE.Mesh(
        new THREE.TorusGeometry(gs.r * 0.72, 0.032, 10, 40),
        this.matBrushedChrome
      );
      pitchRing.position.z = 0.16;
      gGroup.add(pitchRing);

      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(gs.r * 0.78, 0.075, 0.05),
          this.matBrushedChrome
        );
        spoke.rotation.z = (sp * Math.PI) / 4;
        spoke.position.z = 0.155;
        gGroup.add(spoke);
      }

      // Vivid colored accent ring inset around the gear hub
      const hubRing = new THREE.Mesh(
        new THREE.TorusGeometry(gs.r * 0.38, 0.048, 10, 32),
        new THREE.MeshStandardMaterial({
          color: gs.col,
          emissive: gs.col,
          emissiveIntensity: 1.85,
          roughness: 0.15,
        })
      );
      hubRing.position.z = 0.17;
      gGroup.add(hubRing);

      this.scene.add(gGroup);
      this.gearMeshes.push(gGroup);
    }

    // 4 Parallel Chrome Rails with Jewel-Tone Google-Spectrum Data Marbles
    const gColors = [0x2979ff, 0xe2062e, 0xf5a600, 0x00c853];
    this.dataMarbleMeshes = [];
    gColors.forEach((col, i) => {
      const startX = 10.2 + i * 0.8;
      const railPts = [];
      for (let s = 0; s <= 24; s++) {
        const k = s / 24;
        const spread = 1 - Math.pow(k, 2.2);
        railPts.push(new THREE.Vector3(11.4 + (startX - 11.4) * spread, 4.72 - 1.45 * k, 3.1 - 7.3 * k));
      }
      const curve = new THREE.CatmullRomCurve3(railPts);
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.042, 10, false), this.matDarkSteel));
      this.scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 32, 0.016, 8, false),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.65 })
        )
      );

      // Glossy jewel-lacquer metallic marble (vivid deep color + specular shine!)
      const mMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 24, 24),
        new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.85,
          metalness: 0.55,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
        })
      );
      this.scene.add(mMesh);
      this.dataMarbleMeshes.push(mMesh);
    });

    // Machined Kinetic Turbine Wheel at (11.4, 3.2, -4.2)
    const turbGroup = new THREE.Group();
    turbGroup.position.set(11.4, 3.2, -4.2);
    turbGroup.rotation.y = Math.PI / 2;
    turbGroup.add(new THREE.Mesh(createGearGeometry(1.15, 0.35, 10, 0.44), this.matBrushedChrome));
    const turbCore = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 10, 24), this.matNeonPurple);
    turbCore.position.z = 0.24;
    turbGroup.add(turbCore);
    this.turbineMesh = turbGroup;
    this.scene.add(turbGroup);

    // Diegetic Act 03 Illuminated Header
    this._createDiegeticBoard({
      actIndex: 2,
      kicker: '03 · DATA & DISTRIBUTED CLOUD',
      headline: 'UNIFIED DATA CORE',
      subline: '3.3× AI SCALE · REAL-TIME CLOUD TO EDGE',
      accentHex: '#4285F4',
      width: 7.2,
      height: 2.2,
      position: [9.5, 12.15, 4.6],
      rotation: [0, 0.22, 0],
    });
  }

  // =========================================================================
  // ACT 4: Obsidian & Chrome Pinball Arena (Gemini) — Luxury Shine, Crisp Jewel Bumpers
  // =========================================================================
  _buildAct4() {
    const arenaGroup = new THREE.Group();
    arenaGroup.position.set(2.0, 2.4, -5.5);

    const tableBase = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.4, 8.2), this.matObsidian);
    tableBase.position.y = -1.2;
    tableBase.receiveShadow = true;
    arenaGroup.add(tableBase);

    // Mirror-gloss smoked obsidian glass playfield reflecting bumpers & orbs!
    const playfield = new THREE.Mesh(
      new THREE.BoxGeometry(12.8, 0.2, 7.8),
      new THREE.MeshPhysicalMaterial({
        color: 0x080512,
        roughness: 0.07,
        metalness: 0.68,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      })
    );
    playfield.position.y = 0.1;
    playfield.rotation.z = 0.035;
    playfield.receiveShadow = true;
    arenaGroup.add(playfield);

    // Etched RAD geometric circuit traces inlaid into the smoked obsidian glass playfield!
    const circuitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 7.6),
      new THREE.MeshBasicMaterial({
        map: createPinballCircuitTexture(),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    circuitPlane.rotation.x = -Math.PI / 2;
    circuitPlane.rotation.y = 0;
    circuitPlane.position.y = 0.215;
    // Match exact 0.035 tilt around Z
    const circuitHolder = new THREE.Group();
    circuitHolder.rotation.z = 0.035;
    circuitHolder.add(circuitPlane);
    arenaGroup.add(circuitHolder);

    // Machined dark-titanium perimeter rails with thin inlaid `#A100FF` light-pipes (never washed-out pink blocks!)
    const buildRail = (w, h, d, x, y, z, rz = 0.035) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.matDarkSteel);
      body.position.set(x, y, z);
      body.rotation.z = rz;
      arenaGroup.add(body);

      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(w > d ? w : 0.04, 0.045, d > w ? d : 0.04),
        this.matNeonPurple
      );
      strip.position.set(x, y + h * 0.52, z);
      strip.rotation.z = rz;
      arenaGroup.add(strip);
    };
    buildRail(13.0, 0.34, 0.26, 0, 0.42, -3.9);
    buildRail(13.0, 0.34, 0.26, 0, 0.42, 3.9);
    buildRail(0.26, 0.34, 7.8, 6.45, 0.64, 0, 0);

    // Chrome spring plunger rod
    this.plungerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.45, 18), this.matBrushedChrome);
    this.plungerMesh.rotation.z = Math.PI / 2;
    this.plungerMesh.position.set(6.75, 0.58, 0);
    arenaGroup.add(this.plungerMesh);

    this.scene.add(arenaGroup);

    // 5 Luxury Machined Agentic AI Pinball Bumpers (Deep jewel lacquer caps + brushed chrome collars + crisp shock rings!)
    this.bumperRings = [];
    this.bumperCaps = [];
    for (const b of PINBALL_BUMPERS) {
      const yBase = 2.6 + (b.x - 2.0) * 0.035;
      const group = new THREE.Group();
      group.position.set(b.x, yBase, b.z);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.72, b.r * 0.86, 0.52, 28), this.matDarkSteel);
      post.position.y = 0.26;
      group.add(post);

      // Brushed chrome skirt ring
      const skirt = new THREE.Mesh(new THREE.TorusGeometry(b.r * 0.92, 0.045, 10, 32), this.matBrushedChrome);
      skirt.rotation.x = Math.PI / 2;
      skirt.position.y = 0.56;
      group.add(skirt);

      // Rich glossy jewel-lacquer bumper dome (low base emissive -> deep vivid color + sharp specular shine!)
      const capMat = new THREE.MeshPhysicalMaterial({
        color: b.color,
        emissive: b.color,
        emissiveIntensity: 0.45,
        metalness: 0.45,
        roughness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.95, b.r * 0.88, 0.22, 28), capMat);
      cap.position.y = 0.64;
      group.add(cap);

      const shockRing = new THREE.Mesh(
        new THREE.TorusGeometry(b.r * 1.12, 0.035, 10, 36),
        new THREE.MeshStandardMaterial({
          color: b.color,
          emissive: b.color,
          emissiveIntensity: 1.65,
          transparent: true,
          opacity: 0.75,
        })
      );
      shockRing.rotation.x = Math.PI / 2;
      shockRing.position.y = 0.34;
      group.add(shockRing);

      this.scene.add(group);
      this.bumperRings.push(shockRing);
      this.bumperCaps.push(capMat);
    }

    // 2 Articulated Brushed-Chrome Mechanical Flippers with slim violet edge inlays
    const buildFlipper = (offsetZ) => {
      const g = new THREE.Group();
      const bodyGeo = new THREE.BoxGeometry(0.28, 0.32, 1.9);
      bodyGeo.translate(0, 0, offsetZ);
      g.add(new THREE.Mesh(bodyGeo, this.matBrushedChrome));

      const edgeGeo = new THREE.BoxGeometry(0.3, 0.06, 1.88);
      edgeGeo.translate(0, 0.15, offsetZ);
      g.add(new THREE.Mesh(edgeGeo, this.matNeonPurple));
      return g;
    };

    this.flipperRightPivot = buildFlipper(0.75);
    this.flipperRightPivot.position.set(-3.1, 2.75, -2.55);
    this.scene.add(this.flipperRightPivot);

    this.flipperLeftPivot = buildFlipper(-0.75);
    this.flipperLeftPivot.position.set(-3.4, 2.75, -6.15);
    this.scene.add(this.flipperLeftPivot);

    // 3 Faceted Jewel-Crystal Gemini Multiplier Gates (transmissive sapphire/emerald/amethyst — zero blown-out white!)
    this.geminiGates = [];
    const gatePositions = [[2.2, 4.1, -6.6], [-0.1, 4.1, -4.9], [-2.1, 4.1, -6.5]];
    const gateColors = [0x2979ff, 0x00c853, 0xa100ff];
    gatePositions.forEach((gp, idx) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: gateColors[idx],
        emissive: gateColors[idx],
        emissiveIntensity: 0.45,
        metalness: 0.25,
        roughness: 0.05,
        clearcoat: 1.0,
        transmission: 0.4,
        ior: 1.8,
      });
      const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), mat);
      diamond.position.set(...gp);
      this.scene.add(diamond);
      this.geminiGates.push({ mesh: diamond, mat });
    });

    // 2 Companion Agent Orbs (glossy metallic sapphire & emerald)
    this.agentOrbMeshes = [0x2979ff, 0x00c853].map((col) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.9,
          metalness: 0.72,
          roughness: 0.08,
          clearcoat: 1.0,
        })
      );
      m.visible = false;
      this.scene.add(m);
      return m;
    });

    // Diegetic Act 04 Illuminated Pinball Backglass Marquee
    this._createDiegeticBoard({
      actIndex: 3,
      kicker: '04 · GEMINI',
      headline: 'AUTONOMOUS AGENTIC AI',
      subline: '1,000 FORWARD-DEPLOYED ENGINEERS · SCALE TO PRODUCTION',
      accentHex: '#A100FF',
      width: 9.8,
      height: 2.7,
      position: [2.0, 5.25, -9.65],
      rotation: [0.18, 0, 0],
    });
  }

  // =========================================================================
  // ACT 5: Zero-Trust Agentic SOC Shield + Mirror-Chrome 5-Sphere Newton's Cradle
  // =========================================================================
  _buildAct5() {
    const socGroup = new THREE.Group();
    socGroup.position.set(-10.5, 0, -7.2);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 3.2), this.matObsidian);
    plinth.position.y = 0.6;
    socGroup.add(plinth);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.26, 0.36), this.matDarkSteel);
    topBar.position.y = 5.45;
    socGroup.add(topBar);
    [-3.1, 3.1].forEach((px) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 5.45, 0.36), this.matDarkSteel);
      leg.position.set(px, 2.72, 0);
      socGroup.add(leg);
    });

    // Dual Concentric Hexagonal Agentic SOC Shield Rings (crisp cobalt & ultraviolet energy blades)
    this.socRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.05, 10, 6),
      new THREE.MeshStandardMaterial({
        color: 0x0041f0,
        emissive: 0x0055ff,
        emissiveIntensity: 1.55,
      })
    );
    this.socRingOuter.position.set(0, 2.8, 0);
    socGroup.add(this.socRingOuter);

    this.socRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.036, 10, 6),
      new THREE.MeshStandardMaterial({
        color: 0x7b00d9,
        emissive: 0xa100ff,
        emissiveIntensity: 1.65,
      })
    );
    this.socRingInner.position.set(0, 2.8, 0);
    this.socRingInner.rotation.y = Math.PI / 2;
    socGroup.add(this.socRingInner);

    this.scene.add(socGroup);

    // 5 Mirror-Polished Titanium Newton's Cradle Spheres (reflect the cobalt/purple shield brilliantly!)
    this.cradleSpheres = [];
    this.cradleWires = [];
    for (let i = 0; i < 5; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xd5dced,
        emissive: 0x1e64ff,
        emissiveIntensity: 0.12,
        metalness: 0.98,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.51, 32, 32), mat);
      sphere.castShadow = true;
      this.scene.add(sphere);
      this.cradleSpheres.push({ mesh: sphere, mat });

      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 3.0, 6),
        this.matBrushedChrome
      );
      this.scene.add(wire);
      this.cradleWires.push(wire);
    }

    // 8 Sharp Glossy Crimson Threat Shards (#E2062E)
    this.threatMeshes = [];
    const shardGeo = new THREE.ConeGeometry(0.28, 0.95, 4);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x990018,
        emissive: 0xe2062e,
        emissiveIntensity: 1.65,
        metalness: 0.4,
        roughness: 0.14,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0,
      });
      const shard = new THREE.Mesh(shardGeo, mat);
      shard.visible = false;
      this.scene.add(shard);
      this.threatMeshes.push({ mesh: shard, mat });
    }

    // Diegetic Act 05 Illuminated Lintel Header
    this._createDiegeticBoard({
      actIndex: 4,
      kicker: '05 · GOOGLE SECOPS & AGENTIC SOC',
      headline: 'AUTONOMOUS ZERO-TRUST',
      subline: '24×7 MxDR · PROTECTING IT · OT · MULTI-CLOUD',
      accentHex: '#0041F0',
      width: 7.2,
      height: 2.1,
      position: [-10.5, 6.75, -7.2],
      rotation: [0, 0, 0],
    });
  }

  // =========================================================================
  // ACT 6: Chrome Magnetic Bridge + 4 Obsidian-Inlaid Industry Arches + Pendulum Hammer
  // =========================================================================
  _buildAct6() {
    const bridgePts = [];
    for (let i = 0; i <= 70; i++) {
      const p = sampleBridgePoint(i / 70);
      bridgePts.push(new THREE.Vector3(p.x, p.y, p.z));
    }
    const bCurve = new THREE.CatmullRomCurve3(bridgePts);
    // Machined brushed-steel track bed + thin vivid ultraviolet induction strip on top!
    const bridgeBed = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 80, 0.14, 12, false), this.matDarkSteel);
    bridgeBed.position.y = -0.18;
    this.scene.add(bridgeBed);

    const bridgeGlow = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 80, 0.036, 8, false), this.matNeonPurple);
    bridgeGlow.position.y = -0.05;
    this.scene.add(bridgeGlow);

    // 4 Towering Obsidian-Steel Industry Monolith Arches with Vivid Inlaid Jewel-Light Strips!
    this.archGroups = [];
    for (const arch of INDUSTRY_ARCHES) {
      const group = new THREE.Group();
      group.position.set(arch.x, 0, arch.z);

      const hexStr = '#' + arch.color.toString(16).padStart(6, '0');

      // Deep glossy anodized pillar bodies (rich metal sheen instead of washed-out pastel blocks!)
      const pillarMat = new THREE.MeshPhysicalMaterial({
        color: 0x0e0d16,
        emissive: arch.color,
        emissiveIntensity: 0.08,
        roughness: 0.16,
        metalness: 0.88,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });

      // Vivid recessed vertical light-blade inlaid along the front face of each pillar!
      const stripMat = new THREE.MeshStandardMaterial({
        color: arch.color,
        emissive: arch.color,
        emissiveIntensity: 0.65,
        roughness: 0.15,
      });

      [-1.65, 1.65].forEach((pz) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 5.4, 0.44), pillarMat);
        pillar.position.set(0, 2.7, pz);
        pillar.castShadow = true;
        group.add(pillar);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.15, 0.07), stripMat);
        strip.position.set(0, 2.7, pz + (pz > 0 ? 0.21 : -0.21));
        group.add(strip);
      });

      const header = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 3.74), pillarMat);
      header.position.set(0, 5.45, 0);
      group.add(header);

      const headerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 3.65), stripMat);
      headerStrip.position.set(0, 5.62, 0);
      group.add(headerStrip);

      // Crisp anti-glare industry nameplate mounted atop the arch (zero specular washout over text!)
      const signTex = createArchLabelTexture(arch.name, arch.stat, hexStr);
      const signMat = new THREE.MeshStandardMaterial({
        color: 0x100e18,
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.35,
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.04,
      });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.72), signMat);
      sign.position.set(0, 6.02, 0.0);
      group.add(sign);

      this.scene.add(group);
      this.archGroups.push({ frameMat: pillarMat, stripMat, signMat });
    }

    // Diegetic Act 06 Overhead Gantry Header crowning cleanly above all 4 Industry Arches!
    this._createDiegeticBoard({
      actIndex: 5,
      kicker: '06 · INDUSTRY REINVENTION',
      headline: 'VELOCITY ACROSS INDUSTRIES',
      subline: '350+ RETAILERS  ·  19/20 FORTUNE 500 TELCOS  ·  50+ BANKING CENTERS',
      accentHex: '#A100FF',
      width: 8.2,
      height: 1.82,
      position: [-4.6, 7.65, -13.5],
      rotation: [0, 0, 0],
    });

    // Monumental Kinetic Pendulum Hammer Tower (machined obsidian & chrome)
    this.pendulumAssembly = new THREE.Group();
    const pendTower = new THREE.Group();
    pendTower.position.set(0, 0, -13.5);
    [-1.4, 1.4].forEach((pz) => {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.36, 9.2, 0.36), this.matObsidian);
      mast.position.set(0, 4.6, pz);
      pendTower.add(mast);
    });
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 16), this.matBrushedChrome);
    axle.rotation.x = Math.PI / 2;
    axle.position.y = 8.8;
    pendTower.add(axle);
    this.pendulumAssembly.add(pendTower);

    this.pendulumPivot = new THREE.Group();
    this.pendulumPivot.position.set(0, 8.8, -13.5);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 6.8, 14), this.matBrushedChrome);
    arm.position.y = -3.4;
    this.pendulumPivot.add(arm);

    // Glossy obsidian-steel hammer head with inlaid neon purple strike band
    const hammerGroup = new THREE.Group();
    hammerGroup.position.y = -6.8;
    hammerGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 1.1), this.matObsidian));
    const strikeBand = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 1.14), this.matNeonPurple);
    strikeBand.position.y = -0.52;
    hammerGroup.add(strikeBand);
    this.pendulumPivot.add(hammerGroup);

    this.pendulumAssembly.add(this.pendulumPivot);
    this.scene.add(this.pendulumAssembly);

    // Glowing Master Ignition Switch (machined chrome bezel + deep glowing amethyst cap)
    const swBase = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.85, 32), this.matObsidian);
    swBase.position.set(0, 0.425, -13.5);
    this.scene.add(swBase);

    const swRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.07, 12, 36), this.matBrushedChrome);
    swRing.rotation.x = Math.PI / 2;
    swRing.position.set(0, 0.88, -13.5);
    this.scene.add(swRing);

    this.switchButtonMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c0099,
      emissive: 0xa100ff,
      emissiveIntensity: 1.45,
      metalness: 0.4,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    this.switchButton = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.55, 32), this.switchButtonMat);
    this.switchButton.position.set(0, 1.05, -13.5);
    this.scene.add(this.switchButton);
  }

  // =========================================================================
  // ACT 7: GRAND REVEAL — Circuit Wave + Colossal 3D Polished-Amethyst Neon Sign
  // =========================================================================
  _buildAct7() {
    this.circuitWaveMat = new THREE.MeshBasicMaterial({
      color: 0xa100ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.circuitWaveRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 72), this.circuitWaveMat);
    this.circuitWaveRing.rotation.x = -Math.PI / 2;
    this.circuitWaveRing.position.set(0, 0.05, -13.5);
    this.scene.add(this.circuitWaveRing);

    this.conduitMat = new THREE.MeshStandardMaterial({
      color: 0x260840,
      emissive: 0xa100ff,
      emissiveIntensity: 0.1,
    });
    const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 8.2), this.conduitMat);
    conduit.position.set(0, 0.05, -17.6);
    this.scene.add(conduit);

    // Monumental Satin-Matte Obsidian Backdrop Wall at Z = -22.2 (smooth velvety wash, zero specular glare behind text!)
    const wallGroup = new THREE.Group();
    wallGroup.position.set(0, 0, -22.2);

    const matWallBackdrop = new THREE.MeshStandardMaterial({
      color: 0x06050b,
      roughness: 0.68,
      metalness: 0.18,
      envMapIntensity: 0.22,
    });
    const monolithWall = new THREE.Mesh(new THREE.BoxGeometry(30, 22.8, 0.9), matWallBackdrop);
    monolithWall.position.y = 11.4;
    wallGroup.add(monolithWall);

    const frameBarTop = new THREE.Mesh(new THREE.BoxGeometry(29.4, 0.07, 0.1), this.matNeonPurple);
    frameBarTop.position.set(0, 21.8, 0.52);
    wallGroup.add(frameBarTop);

    // COLOSSAL 3D EXTRUDED ACCENTURE GREATER-THAN CHEVRON (>) — Glossy clearcoat ultraviolet with rich depth!
    this.revealChevronMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a0047,
      emissive: 0xa100ff,
      emissiveIntensity: 0.05,
      roughness: 0.1,
      metalness: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    this.revealChevron = new THREE.Mesh(createChevronGeometry(4.4, 0.55), this.revealChevronMat);
    this.revealChevron.position.set(0, 17.5, 0.72);
    wallGroup.add(this.revealChevron);

    this.revealChevronHaloMat = new THREE.MeshBasicMaterial({
      color: 0xb833ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const haloChev = new THREE.Mesh(createChevronGeometry(4.78, 0.08), this.revealChevronHaloMat);
    haloChev.position.set(0, 17.5, 0.52);
    wallGroup.add(haloChev);

    // Neon Sign Layer 1: ACCENTURE EDGE · BUILT FOR YOUR SCALE
    const edgeTex = createNeonTextTexture([
      { text: 'ACCENTURE EDGE  ·  BUILT FOR YOUR SCALE', font: '600 54px Inter, Helvetica Neue, Arial, sans-serif', y: 128, color: '#EBD1FF', glow: '#A100FF', blur: 12 },
    ], 2048, 256);
    this.edgeSignMat = new THREE.MeshBasicMaterial({
      map: edgeTex,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const edgeSign = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 2.3), this.edgeSignMat);
    edgeSign.position.set(0, 13.85, 0.58);
    wallGroup.add(edgeSign);

    // Neon Sign Layer 2: ACCENTURE GOOGLE BUSINESS GROUP (razor-sharp luminous neon)
    const mainTex = createNeonTextTexture([
      { text: 'ACCENTURE GOOGLE', font: '600 132px Inter, Helvetica Neue, Arial, sans-serif', y: 175, color: '#FFFFFF', glow: '#A100FF', blur: 16 },
      { text: 'BUSINESS GROUP', font: '600 132px Inter, Helvetica Neue, Arial, sans-serif', y: 345, color: '#FFFFFF', glow: '#A100FF', blur: 16 },
    ], 2048, 512);
    this.mainSignMat = new THREE.MeshBasicMaterial({
      map: mainTex,
      transparent: true,
      opacity: 0.05,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mainSign = new THREE.Mesh(new THREE.PlaneGeometry(22.8, 5.7), this.mainSignMat);
    mainSign.position.set(0, 10.85, 0.6);
    wallGroup.add(mainSign);

    // Neon Sign Layer 3: REINVENTED WITH > ACCENTURE | GOOGLE CLOUD
    const footerTex = createNeonTextTexture([
      { text: 'REINVENTED WITH  >  ACCENTURE   |   GOOGLE CLOUD', font: '500 52px Inter, Helvetica Neue, Arial, sans-serif', y: 128, color: '#FFFFFF', glow: '#4285F4', blur: 16 },
    ], 2048, 256);
    this.footerSignMat = new THREE.MeshBasicMaterial({
      map: footerTex,
      transparent: true,
      opacity: 0.04,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const footerSign = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 2.3), this.footerSignMat);
    footerSign.position.set(0, 7.8, 0.58);
    wallGroup.add(footerSign);

    // Prismatic 4-color Google Cloud jewel neon accent bar
    this.googleBarMats = [];
    [0x2979ff, 0xe2062e, 0xf5a600, 0x00c853].forEach((col, i) => {
      const m = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.05,
      });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.11, 0.12), m);
      bar.position.set(-6.9 + i * 4.6, 6.85, 0.58);
      wallGroup.add(bar);
      this.googleBarMats.push(m);
    });

    // Diegetic Proof-Point Stat Ribbon
    const proofTex = createNeonTextTexture([
      { text: '#1 ACTIVE GCP CERTIFICATIONS   ·   26× PARTNER AWARDS   ·   50,000 PRACTITIONERS', font: '500 36px JetBrains Mono, monospace', y: 96, color: '#D8CCFF', glow: '#A100FF', blur: 10 },
    ], 2048, 192);
    this.proofSignMat = new THREE.MeshBasicMaterial({
      map: proofTex,
      transparent: true,
      opacity: 0.02,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const proofSign = new THREE.Mesh(new THREE.PlaneGeometry(20.0, 1.85), this.proofSignMat);
    proofSign.position.set(0, 5.85, 0.58);
    wallGroup.add(proofSign);

    this.scene.add(wallGroup);

    // Soft-feathered Volumetric Light Shafts
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 256;
    beamCanvas.height = 512;
    const bctx = beamCanvas.getContext('2d');
    const grad = bctx.createRadialGradient(128, 30, 8, 128, 260, 240);
    grad.addColorStop(0, 'rgba(255,255,255,0.82)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.24)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.04)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 256, 512);
    const beamTex = new THREE.CanvasTexture(beamCanvas);

    this.volumetricCones = [];
    const beamGeo = new THREE.PlaneGeometry(10.5, 24);
    beamGeo.translate(0, -12, 0);
    [-9.5, -3.2, 3.2, 9.5].forEach((cx, i) => {
      const mat = new THREE.MeshBasicMaterial({
        map: beamTex,
        color: i % 2 === 0 ? 0xa100ff : 0x2979ff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const beam = new THREE.Mesh(beamGeo, mat);
      beam.position.set(cx, 22.5, -21.0);
      this.scene.add(beam);
      this.volumetricCones.push({ mesh: beam, mat, baseX: cx, idx: i });
    });
  }

  _buildSparks() {
    this.maxSparks = 360;
    const geom = new THREE.SphereGeometry(0.072, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.sparkInstanced = new THREE.InstancedMesh(geom, mat, this.maxSparks);
    this.sparkInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.sparkDummy = new THREE.Object3D();
    this.sparkColor = new THREE.Color();
    this.scene.add(this.sparkInstanced);
  }

  // Subtle ambient architectural dust motes catching ultraviolet & gold rim light across the obsidian hall
  _buildAmbientMotes() {
    const count = 240;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xa100ff),
      new THREE.Color(0x4285f4),
      new THREE.Color(0xfbbc04),
      new THREE.Color(0xd8c8ff),
    ];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 56;
      positions[i * 3 + 1] = 1.2 + Math.random() * 17;
      positions[i * 3 + 2] = -20 + Math.random() * 38;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.motes = new THREE.Points(geo, mat);
    this.scene.add(this.motes);
  }

  // Pool of expanding glass impact ripple rings across the smoked obsidian Pinball playfield
  _buildPlayfieldRipples() {
    this.ripples = [];
    const ringGeo = new THREE.RingGeometry(0.84, 1.0, 40);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xa100ff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.y = -0.035;
      mesh.visible = false;
      this.scene.add(mesh);
      this.ripples.push({ mesh, mat, age: 99, maxAge: 0.72, startScale: 0.5, endScale: 3.1 });
    }
    this._rippleCursor = 0;
  }

  spawnPlayfieldRipple(x, z, colorHex = 0xa100ff, endScale = 3.1) {
    const r = this.ripples[this._rippleCursor % this.ripples.length];
    this._rippleCursor += 1;
    const y = 2.64 + (x - 2.0) * 0.035;
    r.mesh.position.set(x, y, z);
    r.mat.color.setHex(colorHex);
    r.age = 0;
    r.endScale = endScale;
    r.mesh.visible = true;
  }

  handlePhysicsEvent(type, data) {
    if (type === 'bumper') {
      const b = PINBALL_BUMPERS[data.id];
      if (b) this.spawnPlayfieldRipple(b.x, b.z, b.color, 3.2);
    } else if (type === 'flipper') {
      const fx = data.side === 'left' ? -3.4 : -3.1;
      const fz = data.side === 'left' ? -5.0 : -3.2;
      this.spawnPlayfieldRipple(fx, fz, 0xa100ff, 2.6);
    } else if (type === 'geminiGate') {
      const g = this.geminiGates[data.gate];
      if (g) this.spawnPlayfieldRipple(g.mesh.position.x, g.mesh.position.z, 0x4285f4, 3.8);
    }
  }

  // Synchronize 3D scene meshes & lighting from 1,000 Hz physics state
  sync(phys) {
    // 0. Gentle ambient mote drift
    this.motes.rotation.y = phys.time * 0.008;
    this.motes.position.y = Math.sin(phys.time * 0.25) * 0.35;

    // 1. Hero Orb + dynamic specular light
    this.heroOrbGroup.visible = phys.orb.visible;
    this.heroOrbGroup.position.set(phys.orb.x, phys.orb.y, phys.orb.z);
    this.heroOrbHalo.rotation.x = phys.time * 2.8;
    this.heroOrbHalo.rotation.y = phys.time * 2.1;
    this.heroOrbGyro.rotation.z = -phys.time * 1.9;
    this.heroOrbCore.material.emissiveIntensity = 0.55 + phys.orb.glow * 0.9;

    if (phys.orb.visible) {
      this.orbLight.position.set(phys.orb.x, phys.orb.y + 0.65, phys.orb.z);
      this.orbLight.intensity = 14 + phys.orb.glow * 8;
    } else {
      this.orbLight.position.set(-10.5, 3.2, -7.2);
      this.orbLight.intensity = 15;
    }

    // 1b. Update Tapered Kinetic Light-Ribbon Trail behind the Hero Orb
    this._updateOrbTrail(phys);

    // 2. Act 1 Chevron & Boost Gate
    this.act1Chevron.position.y = 12.6 + Math.sin(phys.time * 2.2) * 0.15;
    const gateScale = 1.0 + phys.jumpGate.pulse * 0.28;
    this.boostGateMesh.scale.setScalar(gateScale);
    this.boostGateMesh.material.emissiveIntensity = 1.65 + phys.jumpGate.pulse * 2.8;

    // 3. Act 2 Dominoes (Legacy amber -> vivid cobalt blue / ultraviolet, zero per-frame allocations!)
    for (let i = 0; i < DOMINO_COUNT; i++) {
      const d = phys.dominoes[i];
      this.dominoPivots[i].rotation.z = -d.angle;
      const targetCol = i % 2 === 0 ? this._colBlue : this._colPurple;
      const mat = this.dominoEmissiveMats[i];
      mat.emissive.copy(this._colLegacy).lerp(targetCol, d.illuminated);
      mat.emissiveIntensity = 0.7 + d.illuminated * 1.45;
    }

    this.elevatorCarriage.position.y = phys.elevator.orbY - 0.45;
    this.elevatorOrb.visible = phys.elevator.orbVisible;
    const cwY = 9.6 - phys.elevator.progress * 5.8;
    this.counterweight.position.y = cwY;
    this.elevatorPulley.rotation.z = -phys.elevator.progress * Math.PI * 5;

    // Dynamically tension chrome cables from top pulley (Y=11.35) to carriage & counterweight + tilt rocker paddle!
    const carTop = this.elevatorCarriage.position.y + 0.08;
    const carCableLen = Math.max(0.2, 11.35 - carTop);
    this.cableCarriage.scale.y = carCableLen;
    this.cableCarriage.position.y = carTop + carCableLen * 0.5;

    const cwTop = cwY + 0.675;
    const cwCableLen = Math.max(0.2, 11.55 - cwTop);
    this.cableCounter.scale.y = cwCableLen;
    this.cableCounter.position.y = cwTop + cwCableLen * 0.5;

    this.rockerPivot.rotation.z = phys.elevator.paddleAngle;

    // 4. Act 3 Gears, Data Marbles & Turbine
    for (let i = 0; i < 3; i++) {
      this.gearMeshes[i].rotation.z = phys.gears[i].angle;
    }
    for (let i = 0; i < phys.dataMarbles.length; i++) {
      const m = phys.dataMarbles[i];
      const mesh = this.dataMarbleMeshes[i];
      mesh.visible = m.active;
      mesh.position.set(m.x, m.y, m.z);
    }
    this.turbineMesh.rotation.x = phys.turbine.angle;

    // 5. Act 4 Pinball Arena (rich glossy jewel sheen + tight impact flash)
    const fgDim = phys.reveal.active ? Math.max(0.28, 1.0 - phys.reveal.elapsed * 0.25) : 1.0;
    this.plungerMesh.position.x = 6.75 + phys.pinball.plunger * 0.55;
    for (let i = 0; i < PINBALL_BUMPERS.length; i++) {
      const flash = phys.pinball.bumperFlash[i];
      this.bumperCaps[i].emissiveIntensity = (0.42 + flash * 1.55) * fgDim;
      this.bumperRings[i].scale.setScalar(1.0 + flash * 0.48);
      this.bumperRings[i].material.opacity = (0.45 + flash * 0.55) * fgDim;
    }
    this.flipperRightPivot.rotation.y = phys.pinball.flipperRight * 0.92;
    this.flipperLeftPivot.rotation.y = -phys.pinball.flipperLeft * 0.92;

    for (let i = 0; i < this.geminiGates.length; i++) {
      const lit = phys.pinball.gatesLit[i];
      const g = this.geminiGates[i];
      g.mesh.rotation.y = phys.time * (1.2 + lit * 2.2);
      g.mesh.scale.setScalar(1.0 + lit * 0.22);
      g.mat.emissiveIntensity = 0.4 + lit * 1.45;
    }
    for (let i = 0; i < 2; i++) {
      const ao = phys.pinball.agentOrbs[i];
      const m = this.agentOrbMeshes[i];
      m.visible = ao.active && !phys.pinball.exited;
      m.position.set(ao.x, ao.y, ao.z);
    }

    // 6. Act 5 Zero-Trust SOC Shield + Mirror-Chrome Newton's Cradle
    this.socRingOuter.rotation.z = phys.time * 0.75;
    this.socRingInner.rotation.x = phys.time * 1.1;
    const shieldBoost = phys.cradle.shieldEnergy + phys.cradle.shieldPulse * 1.8;
    this.socRingOuter.material.emissiveIntensity = 1.1 + shieldBoost * 1.4;
    this.socRingInner.material.emissiveIntensity = 1.2 + shieldBoost * 1.6;

    for (let i = 0; i < 5; i++) {
      const s = phys.cradle.spheres[i];
      const cs = this.cradleSpheres[i];
      cs.mesh.position.set(s.x, s.y, s.z);
      cs.mat.emissiveIntensity = 0.08 + s.glow * 1.1;

      const wire = this.cradleWires[i];
      wire.position.set((s.anchorX + s.x) * 0.5, (s.anchorY + s.y) * 0.5, s.z);
      wire.rotation.z = s.angle;
    }

    for (let i = 0; i < phys.cradle.threats.length; i++) {
      const th = phys.cradle.threats[i];
      const tm = this.threatMeshes[i];
      tm.mesh.visible = th.opacity > 0.02;
      tm.mesh.position.set(th.x, th.y, th.z);
      tm.mesh.rotation.set(th.rot, th.rot * 0.7, 0);
      tm.mat.opacity = th.opacity;
    }

    // 7. Act 6 Industry Arches (obsidian steel + vivid jewel light inlays!) + Pendulum Hammer
    for (let i = 0; i < phys.arches.length; i++) {
      const lit = phys.arches[i].lit;
      this.archGroups[i].frameMat.emissiveIntensity = (0.06 + lit * 0.35) * fgDim;
      this.archGroups[i].stripMat.emissiveIntensity = (0.55 + lit * 1.75) * fgDim;
      this.archGroups[i].signMat.emissiveIntensity = (0.3 + lit * 0.85) * fgDim;
    }
    this.pendulumPivot.rotation.z = phys.pendulum.angle;
    const retract = phys.reveal.active ? Math.min(1, Math.max(0, (phys.reveal.elapsed - 0.8) / 2.2)) : 0;
    this.pendulumAssembly.position.y = -retract * 10.5;
    this.switchButton.position.y = 1.05 - phys.masterSwitch.pressed * 0.36;
    this.switchButtonMat.emissiveIntensity = (1.1 + phys.masterSwitch.pressed * 2.2) * fgDim;

    // 8. Act 7 Grand Reveal — Circuit Wave + Crisp Vivid Neon Wall + Volumetric Shafts
    const rev = phys.reveal;
    if (rev.active) {
      const r = Math.max(0.5, rev.circuitRadius);
      this.circuitWaveRing.scale.set(r, r, 1);
      this.circuitWaveMat.opacity = Math.max(0, 1.0 - rev.circuitRadius / 34.0) * 0.78;
      this.conduitMat.emissiveIntensity = 0.2 + Math.min(1, rev.elapsed * 2.2) * 2.8;

      this.revealChevronMat.emissiveIntensity = 0.08 + rev.chevronPower * 2.15;
      this.revealChevronHaloMat.opacity = rev.chevronPower * 0.26;
      this.edgeSignMat.opacity = 0.05 + rev.edgeBarPower * 0.95;
      this.mainSignMat.opacity = 0.04 + rev.mainSignPower * 0.96;
      this.footerSignMat.opacity = 0.04 + rev.footerPower * 0.96;
      this.proofSignMat.opacity = 0.02 + rev.footerPower * 0.92;

      for (const bm of this.googleBarMats) {
        bm.emissiveIntensity = 0.05 + rev.footerPower * 2.0;
      }

      this.revealLight.intensity = rev.chevronPower * 24 + rev.mainSignPower * 12;

      for (const vc of this.volumetricCones) {
        vc.mat.opacity = rev.mainSignPower * 0.16;
        vc.mesh.rotation.z = Math.sin(rev.spotlightSweep * 0.45 + vc.idx * 1.35) * 0.22;
      }
    } else {
      this.circuitWaveMat.opacity = 0;
      this.conduitMat.emissiveIntensity = 0.1;
      this.revealChevronMat.emissiveIntensity = 0.06;
      this.revealChevronHaloMat.opacity = 0;
      this.edgeSignMat.opacity = 0.05;
      this.mainSignMat.opacity = 0.04;
      this.footerSignMat.opacity = 0.04;
      this.proofSignMat.opacity = 0.02;
      for (const bm of this.googleBarMats) bm.emissiveIntensity = 0.05;
      this.revealLight.intensity = 0;
      for (const vc of this.volumetricCones) vc.mat.opacity = 0;
    }

    // 8b. Diegetic In-World Act Boards — crisp anti-glare legibility, smooth clearance
    for (const sign of this.actSigns) {
      const isActive = phys.stage === sign.actIndex;
      const isPassed = phys.stage > sign.actIndex;
      let targetIntensity = isActive ? 0.84 : isPassed ? 0.34 : 0.12;

      if (sign.actIndex === 3) {
        const targetY = phys.stage >= 5 ? 0.6 : 5.25;
        sign.group.position.y += (targetY - sign.group.position.y) * 0.12;
        if (phys.stage >= 5) targetIntensity = 0.04;
      }

      if (sign.actIndex === 5) {
        const hideForReveal = phys.reveal.active;
        sign.group.visible = !hideForReveal || phys.reveal.elapsed < 1.8;
        const targetY = hideForReveal ? 1.2 : 7.65;
        sign.group.position.y += (targetY - sign.group.position.y) * 0.12;
        if (hideForReveal) targetIntensity = 0.02;
      }

      if (phys.reveal.active && sign.actIndex !== 3 && sign.actIndex !== 5) {
        targetIntensity = 0.12;
      }
      if (sign.actIndex === 4 && phys.cradle.shieldPulse > 0.05) {
        targetIntensity += phys.cradle.shieldPulse * 0.4;
      }
      sign.mat.emissiveIntensity += (targetIntensity - sign.mat.emissiveIntensity) * 0.12;
    }

    // 9. Instanced Spark Particles
    const count = Math.min(phys.sparks.length, this.maxSparks);
    this.sparkInstanced.count = count;
    for (let i = 0; i < count; i++) {
      const sp = phys.sparks[i];
      const scale = Math.max(0.01, (sp.life / sp.maxLife) * 1.25);
      this.sparkDummy.position.set(sp.x, sp.y, sp.z);
      this.sparkDummy.scale.setScalar(scale);
      this.sparkDummy.updateMatrix();
      this.sparkInstanced.setMatrixAt(i, this.sparkDummy.matrix);
      this.sparkColor.setHex(sp.color);
      this.sparkInstanced.setColorAt(i, this.sparkColor);
    }
    this.sparkInstanced.instanceMatrix.needsUpdate = true;
    if (this.sparkInstanced.instanceColor) this.sparkInstanced.instanceColor.needsUpdate = true;

    // 10. Expanding Obsidian Playfield Glass Ripples
    for (const r of this.ripples) {
      if (r.age >= r.maxAge) {
        r.mesh.visible = false;
        continue;
      }
      r.age += 1 / 60;
      const k = Math.min(1, r.age / r.maxAge);
      const easeOut = 1 - Math.pow(1 - k, 2.5);
      const sc = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.mesh.scale.set(sc, sc, 1);
      r.mat.opacity = (1 - k) * (1 - k) * 0.72;
    }
  }

  _updateOrbTrail(phys) {
    const activePhase =
      phys.orb.visible &&
      phys.orb.phase !== 'done' &&
      phys.orb.phase !== 'doneDeck' &&
      !phys.reveal.active;

    if (!activePhase) {
      if (this._trailPts.length > 0) this._trailPts.pop();
    } else {
      const head = this._trailPts[0];
      if (head) {
        const jumpDist = Math.hypot(phys.orb.x - head.x, phys.orb.y - head.y, phys.orb.z - head.z);
        if (jumpDist > 2.2) {
          this._trailPts.length = 0;
        }
      }
      if (!this._trailPts[0] || Math.hypot(phys.orb.x - this._trailPts[0].x, phys.orb.y - this._trailPts[0].y, phys.orb.z - this._trailPts[0].z) > 0.04) {
        this._trailPts.unshift({ x: phys.orb.x, y: phys.orb.y, z: phys.orb.z });
        if (this._trailPts.length > this._trailMax) this._trailPts.pop();
      }
    }

    const n = this._trailPts.length;
    if (n < 2) {
      this.orbTrailMesh.geometry.setDrawRange(0, 0);
      return;
    }

    const posArr = this._trailPositions;
    const colArr = this._trailColors;
    const camPos = this.camera.position;

    for (let i = 0; i < n; i++) {
      const p = this._trailPts[i];
      const next = this._trailPts[Math.min(n - 1, i + 1)];
      const prev = this._trailPts[Math.max(0, i - 1)];
      // Tangent vector
      const tx = prev.x - next.x;
      const ty = prev.y - next.y;
      const tz = prev.z - next.z;
      // View vector from point to camera
      const vx = camPos.x - p.x;
      const vy = camPos.y - p.y;
      const vz = camPos.z - p.z;
      // Cross product tangent × view for crisp billboard ribbon side vector
      let sx = ty * vz - tz * vy;
      let sy = tz * vx - tx * vz;
      let sz = tx * vy - ty * vx;
      const slen = Math.hypot(sx, sy, sz) || 1;
      sx /= slen;
      sy /= slen;
      sz /= slen;

      const t = i / (n - 1); // 0 = head, 1 = tail
      const halfW = (1 - t) * (1 - t) * 0.24;

      const idx0 = i * 6;
      posArr[idx0] = p.x + sx * halfW;
      posArr[idx0 + 1] = p.y + sy * halfW;
      posArr[idx0 + 2] = p.z + sz * halfW;
      posArr[idx0 + 3] = p.x - sx * halfW;
      posArr[idx0 + 4] = p.y - sy * halfW;
      posArr[idx0 + 5] = p.z - sz * halfW;

      const fade = Math.pow(1 - t, 1.8);
      const r = (this._trailColHead.r * (1 - t) + this._trailColMid.r * t) * fade;
      const g = (this._trailColHead.g * (1 - t) + this._trailColMid.g * t) * fade;
      const b = (this._trailColHead.b * (1 - t) + this._trailColMid.b * t) * fade;

      colArr[idx0] = r;
      colArr[idx0 + 1] = g;
      colArr[idx0 + 2] = b;
      colArr[idx0 + 3] = r;
      colArr[idx0 + 4] = g;
      colArr[idx0 + 5] = b;
    }

    this.orbTrailMesh.geometry.attributes.position.needsUpdate = true;
    this.orbTrailMesh.geometry.attributes.color.needsUpdate = true;
    this.orbTrailMesh.geometry.setDrawRange(0, (n - 1) * 6);
  }

  resize(width, height) {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
  }

  render() {
    this.composer.render();
  }
}
