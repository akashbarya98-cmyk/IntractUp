import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { ThemeMode } from '@/components/ThemeProvider';
import type { NeuralIntentId } from '@/lib/neural-intent-data';
import {
  createGpuParticleFieldMaterial,
  createIridescentLiquidCoreMaterial,
  createLiquidPlasmaBackdropMaterial,
} from '@/lib/glsl-shaders';
import {
  applyXrayWireframe,
  createXrayWireframeMaterial,
  spatialTelemetryStore,
} from '@/lib/xray-wireframe';

export type StageViewMode = 'community' | 'immersion';
export type StageQualityMode = 'ultra' | 'lite';

export interface PersistentStageController {
  setTheme: (theme: ThemeMode) => void;
  setViewMode: (viewMode: StageViewMode) => void;
  setIntent: (intent: NeuralIntentId) => void;
  setXrayMode: (enabled: boolean) => void;
  triggerWarpPortal: () => void;
  setScrollProgress: (progress: number) => void;
  setPointer: (nx: number, ny: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQuality: (quality: StageQualityMode) => void;
  setDocumentVisible: (visible: boolean) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface StagePalette {
  bg: number;
  fog: number;
  baseFogDensity: number;
  studioFogBoost: number;
  envIntensity: number;
  exposure: number;
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  glassColor: number;
  glassAttenuation: number;
  glassEmissive: number;
  glassEmissiveIntensity: number;
  liquidCoreBase: number;
  liquidCoreMid: number;
  liquidRimA: number;
  liquidRimB: number;
  liquidRimBoost: number;
  titaniumColor: number;
  titaniumRoughness: number;
  ringAccentA: number;
  ringAccentB: number;
  ringAccentIntensity: number;
  keyLightColor: number;
  keyLightIntensity: number;
  rimLightColor: number;
  rimLightIntensity: number;
  fillLightColor: number;
  fillLightIntensity: number;
  coreLightColor: number;
  coreLightIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  particleOpacity: number;
  particleViolet: number;
  particleCyan: number;
  particleHotWhite: number;
  starOpacity: number;
  plasmaPrimary: number;
  plasmaSecondary: number;
  plasmaTertiary: number;
}

const DARK_COMMUNITY_PALETTE: StagePalette = {
  bg: 0x07070a,
  fog: 0x07070b,
  baseFogDensity: 0.034,
  studioFogBoost: 0.032,
  envIntensity: 1.18,
  exposure: 1.15,
  bloomStrength: 0.45,
  bloomRadius: 0.6,
  bloomThreshold: 0.85,
  glassColor: 0xe0d7ff,
  glassAttenuation: 0x7c3aed,
  glassEmissive: 0x2e1065,
  glassEmissiveIntensity: 0.16,
  liquidCoreBase: 0x060411,
  liquidCoreMid: 0x1e1646,
  liquidRimA: 0x8b5cf6,
  liquidRimB: 0x6366f1,
  liquidRimBoost: 1.38,
  titaniumColor: 0x94a3b8,
  titaniumRoughness: 0.24,
  ringAccentA: 0x8b5cf6,
  ringAccentB: 0x6366f1,
  ringAccentIntensity: 1.85,
  keyLightColor: 0xeef2ff,
  keyLightIntensity: 2.6,
  rimLightColor: 0x8b5cf6,
  rimLightIntensity: 5.5,
  fillLightColor: 0x6366f1,
  fillLightIntensity: 4.8,
  coreLightColor: 0x8b5cf6,
  coreLightIntensity: 4.0,
  hemiSky: 0xc4b5fd,
  hemiGround: 0x090910,
  hemiIntensity: 0.72,
  particleOpacity: 0.8,
  particleViolet: 0x8b5cf6,
  particleCyan: 0x6366f1,
  particleHotWhite: 0xf8fbff,
  starOpacity: 0.78,
  plasmaPrimary: 0x7c3aed,
  plasmaSecondary: 0x4f46e5,
  plasmaTertiary: 0xd946ef,
};

const LIGHT_COMMUNITY_PALETTE: StagePalette = {
  bg: 0xfafafc,
  fog: 0xf7f7fc,
  baseFogDensity: 0.026,
  studioFogBoost: 0.024,
  envIntensity: 1.38,
  exposure: 1.08,
  bloomStrength: 0.22,
  bloomRadius: 0.55,
  bloomThreshold: 0.9,
  glassColor: 0xffffff,
  glassAttenuation: 0xc4b5fd,
  glassEmissive: 0x6d28d9,
  glassEmissiveIntensity: 0.05,
  liquidCoreBase: 0x1e1b4b,
  liquidCoreMid: 0x4338ca,
  liquidRimA: 0x7c3aed,
  liquidRimB: 0x4f46e5,
  liquidRimBoost: 1.05,
  titaniumColor: 0xcbd5e1,
  titaniumRoughness: 0.2,
  ringAccentA: 0x6d28d9,
  ringAccentB: 0x4f46e5,
  ringAccentIntensity: 0.92,
  keyLightColor: 0xffffff,
  keyLightIntensity: 2.9,
  rimLightColor: 0x818cf8,
  rimLightIntensity: 3.4,
  fillLightColor: 0x6366f1,
  fillLightIntensity: 3.1,
  coreLightColor: 0x7c3aed,
  coreLightIntensity: 2.4,
  hemiSky: 0xffffff,
  hemiGround: 0xdbeafe,
  hemiIntensity: 1.25,
  particleOpacity: 0.46,
  particleViolet: 0x6d28d9,
  particleCyan: 0x4f46e5,
  particleHotWhite: 0x818cf8,
  starOpacity: 0.22,
  plasmaPrimary: 0x756be8,
  plasmaSecondary: 0x5c67e6,
  plasmaTertiary: 0xc294eb,
};

// ORATOR Persona — Electric Cyan Acoustic Spectrum
const DARK_ORATOR_PALETTE: StagePalette = {
  ...DARK_COMMUNITY_PALETTE,
  bg: 0x050910,
  fog: 0x060b12,
  glassColor: 0xd9f9ff,
  glassAttenuation: 0x06b6d4,
  glassEmissive: 0x083344,
  liquidCoreBase: 0x030c18,
  liquidCoreMid: 0x0a2b42,
  liquidRimA: 0x06b6d4,
  liquidRimB: 0x38bdf8,
  liquidRimBoost: 1.46,
  ringAccentA: 0x06b6d4,
  ringAccentB: 0x38bdf8,
  rimLightColor: 0x06b6d4,
  fillLightColor: 0x38bdf8,
  coreLightColor: 0x22d3ee,
  hemiSky: 0xa5f3fc,
  hemiGround: 0x061018,
  particleViolet: 0x0891b2,
  particleCyan: 0x22d3ee,
  particleHotWhite: 0xf0fdff,
  plasmaPrimary: 0x0891b2,
  plasmaSecondary: 0x06b6d4,
  plasmaTertiary: 0x38bdf8,
};

const LIGHT_ORATOR_PALETTE: StagePalette = {
  ...LIGHT_COMMUNITY_PALETTE,
  glassAttenuation: 0xa5f3fc,
  glassEmissive: 0x0891b2,
  liquidCoreBase: 0x0c2438,
  liquidCoreMid: 0x0e7490,
  liquidRimA: 0x0891b2,
  liquidRimB: 0x0284c7,
  ringAccentA: 0x0891b2,
  ringAccentB: 0x0284c7,
  rimLightColor: 0x06b6d4,
  fillLightColor: 0x38bdf8,
  coreLightColor: 0x0891b2,
  particleViolet: 0x0e7490,
  particleCyan: 0x0284c7,
  particleHotWhite: 0x38bdf8,
  plasmaPrimary: 0x1aa4c8,
  plasmaSecondary: 0x38bdf8,
  plasmaTertiary: 0x7dd3fc,
};

// WELLNESS Persona — Bioluminescent Emerald / Teal Spectrum
const DARK_WELLNESS_PALETTE: StagePalette = {
  ...DARK_COMMUNITY_PALETTE,
  bg: 0x050b0a,
  fog: 0x060d0b,
  glassColor: 0xd1fae5,
  glassAttenuation: 0x10b981,
  glassEmissive: 0x064e3b,
  liquidCoreBase: 0x03110d,
  liquidCoreMid: 0x0a352c,
  liquidRimA: 0x10b981,
  liquidRimB: 0x14b8a6,
  liquidRimBoost: 1.42,
  ringAccentA: 0x10b981,
  ringAccentB: 0x2dd4bf,
  rimLightColor: 0x10b981,
  fillLightColor: 0x14b8a6,
  coreLightColor: 0x34d399,
  hemiSky: 0xa7f3d0,
  hemiGround: 0x061310,
  particleViolet: 0x059669,
  particleCyan: 0x2dd4bf,
  particleHotWhite: 0xecfdf5,
  plasmaPrimary: 0x059669,
  plasmaSecondary: 0x14b8a6,
  plasmaTertiary: 0x34d399,
};

const LIGHT_WELLNESS_PALETTE: StagePalette = {
  ...LIGHT_COMMUNITY_PALETTE,
  glassAttenuation: 0xa7f3d0,
  glassEmissive: 0x059669,
  liquidCoreBase: 0x0a2e25,
  liquidCoreMid: 0x0f766e,
  liquidRimA: 0x059669,
  liquidRimB: 0x0d9488,
  ringAccentA: 0x059669,
  ringAccentB: 0x0d9488,
  rimLightColor: 0x10b981,
  fillLightColor: 0x14b8a6,
  coreLightColor: 0x059669,
  particleViolet: 0x047857,
  particleCyan: 0x0d9488,
  particleHotWhite: 0x34d399,
  plasmaPrimary: 0x10b981,
  plasmaSecondary: 0x14b8a6,
  plasmaTertiary: 0x6ee7b7,
};

// DEAN / B2B Persona — Institutional Gold / Amber University Immersion Portal
const DARK_IMMERSION_PALETTE: StagePalette = {
  ...DARK_COMMUNITY_PALETTE,
  bg: 0x070812,
  fog: 0x080915,
  glassColor: 0xfef3c7,
  glassAttenuation: 0xd97706,
  glassEmissive: 0x451a03,
  liquidCoreBase: 0x0c0714,
  liquidCoreMid: 0x311d0f,
  liquidRimA: 0xf59e0b,
  liquidRimB: 0xfbbf24,
  ringAccentA: 0xf59e0b,
  ringAccentB: 0x818cf8,
  rimLightColor: 0xf59e0b,
  fillLightColor: 0x6366f1,
  coreLightColor: 0xfbbf24,
  hemiSky: 0xfde68a,
  hemiGround: 0x0c0e1e,
  particleViolet: 0xd97706,
  particleCyan: 0xfbbf24,
  particleHotWhite: 0xfffbeb,
  plasmaPrimary: 0xd97706,
  plasmaSecondary: 0xf59e0b,
  plasmaTertiary: 0x6366f1,
};

const LIGHT_IMMERSION_PALETTE: StagePalette = {
  ...LIGHT_COMMUNITY_PALETTE,
  glassAttenuation: 0xfde68a,
  glassEmissive: 0xb45309,
  liquidCoreBase: 0x1e1b4b,
  liquidCoreMid: 0x78350f,
  liquidRimA: 0xd97706,
  liquidRimB: 0x4f46e5,
  ringAccentA: 0xd97706,
  ringAccentB: 0x4f46e5,
  rimLightColor: 0xf59e0b,
  fillLightColor: 0x6366f1,
  coreLightColor: 0xd97706,
  particleViolet: 0xb45309,
  particleCyan: 0xd97706,
  particleHotWhite: 0xf59e0b,
  plasmaPrimary: 0xd18f28,
  plasmaSecondary: 0x8a7be0,
  plasmaTertiary: 0xe6b65c,
};

function resolvePalette(
  theme: ThemeMode,
  viewMode: StageViewMode,
  intent: NeuralIntentId
): StagePalette {
  if (viewMode === 'immersion' || intent === 'dean') {
    return theme === 'dark' ? DARK_IMMERSION_PALETTE : LIGHT_IMMERSION_PALETTE;
  }
  if (intent === 'orator') {
    return theme === 'dark' ? DARK_ORATOR_PALETTE : LIGHT_ORATOR_PALETTE;
  }
  if (intent === 'wellness') {
    return theme === 'dark' ? DARK_WELLNESS_PALETTE : LIGHT_WELLNESS_PALETTE;
  }
  return theme === 'dark' ? DARK_COMMUNITY_PALETTE : LIGHT_COMMUNITY_PALETTE;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function createBrushedTitaniumTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    let seed = 4219;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < size; y++) {
      const lum = Math.floor(110 + nextRand() * 44);
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, size, 1);
    }

    for (let i = 0; i < 140; i++) {
      const y = Math.floor(nextRand() * size);
      const x = Math.floor(nextRand() * size);
      const w = Math.floor(40 + nextRand() * 200);
      const lum = Math.floor(148 + nextRand() * 52);
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.35)`;
      ctx.fillRect(x, y, w, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 2);
  texture.needsUpdate = true;
  return texture;
}

function createSoftGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.72)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.16)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _targetColor = new THREE.Color();
const _dummy = new THREE.Object3D();
const _ndcVec = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _mouseWorld3D = new THREE.Vector3();
const _prevMouseWorld3D = new THREE.Vector3();
const _rawMouseVel3D = new THREE.Vector3();
const _smoothMouseVel3D = new THREE.Vector3();
const _coreScreenPos = new THREE.Vector3();
const _cursorLocalDir = new THREE.Vector3();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Maps normalized page scroll [0..1] to multi-target GPU morph progress [0..3]:
 * 0.0 = Hero Acoustic Torus
 * 1.0 = Growth Promise & Competitions Neural Constellation
 * 2.0 = Skill Studio Wide Acoustic Horizon Wave
 * 3.0 = Core Committee & Footer Tilted Spiral Galaxy / Orbital Ring
 */
function mapScrollToMorphProgress(scroll01: number): number {
  const s = Math.max(0, Math.min(1, scroll01));
  if (s <= 0.28) {
    return smoothstep(0.03, 0.27, s);
  }
  if (s <= 0.6) {
    return 1.0 + smoothstep(0.32, 0.58, s);
  }
  return 2.0 + smoothstep(0.64, 0.92, s);
}

interface MorphFormationBuffers {
  hero: Float32Array;
  arena: Float32Array;
  studio: Float32Array;
  orbit: Float32Array;
  sizes: Float32Array;
  phases: Float32Array;
  colorBias: Float32Array;
  randoms: Float32Array;
}

/**
 * Pre-computes 4 distinct sculpted 3D point-cloud target formations for GPU vertex morphing.
 */
function buildParticleMorphFormations(
  count: number,
  nextRand: () => number
): MorphFormationBuffers {
  const hero = new Float32Array(count * 3);
  const arena = new Float32Array(count * 3);
  const studio = new Float32Array(count * 3);
  const orbit = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const colorBias = new Float32Array(count);
  const randoms = new Float32Array(count * 3);

  // Pre-compute 26 3D Neural Constellation hub nodes + nearest-neighbor synapse bridges
  const hubCount = 26;
  const hubs: Array<[number, number, number]> = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let h = 0; h < hubCount; h++) {
    const yNorm = 1 - (h / (hubCount - 1)) * 2;
    const radial = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * h;
    const shellScale = h % 3 === 0 ? 0.58 : h % 2 === 0 ? 0.88 : 1.08;
    const hx = Math.cos(theta) * radial * 5.8 * shellScale + (nextRand() - 0.5) * 0.65;
    const hy = yNorm * 2.65 * shellScale + (nextRand() - 0.5) * 0.45;
    const hz = Math.sin(theta) * radial * 3.8 * shellScale + (nextRand() - 0.5) * 0.55;
    hubs.push([hx, hy, hz]);
  }

  // Connect each hub to its 2-3 nearest neighbors (deduplicated undirected edges)
  const edgeSet = new Set<string>();
  const edges: Array<[number, number]> = [];
  for (let a = 0; a < hubCount; a++) {
    const dists: Array<{ idx: number; d2: number }> = [];
    for (let b = 0; b < hubCount; b++) {
      if (a === b) continue;
      const dx = hubs[a][0] - hubs[b][0];
      const dy = hubs[a][1] - hubs[b][1];
      const dz = hubs[a][2] - hubs[b][2];
      dists.push({ idx: b, d2: dx * dx + dy * dy + dz * dz });
    }
    dists.sort((p, q) => p.d2 - q.d2);
    const links = a % 3 === 0 ? 3 : 2;
    for (let k = 0; k < links; k++) {
      const b = dists[k].idx;
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([a, b]);
      }
    }
  }

  const cosHeroX = Math.cos(0.36);
  const sinHeroX = Math.sin(0.36);
  const cosHeroZ = Math.cos(-0.2);
  const sinHeroZ = Math.sin(-0.2);

  for (let i = 0; i < count; i++) {
    const idx3 = i * 3;
    const frac = i / count;

    // ------------------------------------------------------------------
    // Formation 1 (Hero): 3D Acoustic Torus / Soundwave Vortex
    // ------------------------------------------------------------------
    let hx: number;
    let hy: number;
    let hz: number;
    if (frac < 0.76) {
      const u = nextRand() * Math.PI * 2;
      const v = nextRand() * Math.PI * 2;
      const majorR = 2.75 + Math.sin(u * 4.0) * 0.14;
      const harmonicTube =
        0.58 +
        0.22 * Math.sin(u * 5.0 + v * 2.0) +
        0.1 * Math.cos(u * 3.0 - v * 3.0);
      const radialShell = harmonicTube * (0.65 + 0.35 * Math.sqrt(nextRand()));
      const ringR = majorR + radialShell * Math.cos(v);
      const tx = ringR * Math.cos(u);
      const ty = radialShell * Math.sin(v) * 1.15;
      const tz = ringR * Math.sin(u);

      // Tilt torus gracefully around the central chromatic glass core
      const y1 = ty * cosHeroX - tz * sinHeroX;
      const z1 = ty * sinHeroX + tz * cosHeroX;
      hx = tx * cosHeroZ - y1 * sinHeroZ;
      hy = tx * sinHeroZ + y1 * cosHeroZ + 0.15;
      hz = z1;
    } else {
      // Outer spiraling soundwave vortex halo
      const arm = i % 3;
      const t = nextRand();
      const angle = arm * ((Math.PI * 2) / 3) + t * Math.PI * 2.8;
      const r = 3.1 + t * 2.45 + (nextRand() - 0.5) * 0.32;
      hx = Math.cos(angle) * r;
      hy = Math.sin(angle * 2.0 + t * 5.0) * 0.85 + (nextRand() - 0.5) * 0.4;
      hz = Math.sin(angle) * r;
    }
    hero[idx3] = hx;
    hero[idx3 + 1] = hy;
    hero[idx3 + 2] = hz;

    // ------------------------------------------------------------------
    // Formation 2 (Growth Promise & Competitions): 3D Neural Constellation
    // ------------------------------------------------------------------
    let ax: number;
    let ay: number;
    let az: number;
    if (frac < 0.36) {
      // Luminous peer network hub clusters
      const hub = hubs[i % hubCount];
      const r = 0.06 + Math.pow(nextRand(), 1.5) * 0.36;
      const theta = nextRand() * Math.PI * 2;
      const u = nextRand() * 2 - 1;
      const sp = Math.sqrt(Math.max(0, 1 - u * u));
      ax = hub[0] + r * sp * Math.cos(theta);
      ay = hub[1] + r * u;
      az = hub[2] + r * sp * Math.sin(theta);
    } else if (frac < 0.9) {
      // Synaptic filament bridges interconnecting the 5,000+ peer network
      const edge = edges[i % edges.length];
      const nA = hubs[edge[0]];
      const nB = hubs[edge[1]];
      const t = nextRand();
      const jitter = 0.055;
      ax = nA[0] + (nB[0] - nA[0]) * t + (nextRand() - 0.5) * jitter;
      ay = nA[1] + (nB[1] - nA[1]) * t + (nextRand() - 0.5) * jitter;
      az = nA[2] + (nB[2] - nA[2]) * t + (nextRand() - 0.5) * jitter;
    } else {
      // Peripheral peer constellation stars
      const r = 5.4 + nextRand() * 3.6;
      const theta = nextRand() * Math.PI * 2;
      const u = nextRand() * 2 - 1;
      const sp = Math.sqrt(Math.max(0, 1 - u * u));
      ax = r * sp * Math.cos(theta) * 1.2;
      ay = r * u * 0.65;
      az = r * sp * Math.sin(theta) * 0.85;
    }
    arena[idx3] = ax;
    arena[idx3 + 1] = ay;
    arena[idx3 + 2] = az;

    // ------------------------------------------------------------------
    // Formation 3 (Skill Studio): Wide 3D Acoustic Horizon Wave
    // ------------------------------------------------------------------
    const ribbonCount = 26;
    const ribbonIdx = i % ribbonCount;
    const ribbonFrac = ribbonIdx / (ribbonCount - 1);
    const sx = (nextRand() * 2 - 1) * 10.6;
    const sz = (ribbonFrac * 2 - 1) * 5.8 - 0.9 + (nextRand() - 0.5) * 0.24;
    const envelope = Math.exp(-Math.pow(sx / 11.5, 2) * 0.45);
    const sy =
      -1.5 +
      (0.62 * Math.sin(sx * 0.52) * Math.cos(sz * 0.48) +
        0.26 * Math.sin(sx * 1.15 - sz * 0.72)) *
        envelope +
      (nextRand() - 0.5) * 0.14;
    studio[idx3] = sx;
    studio[idx3 + 1] = sy;
    studio[idx3 + 2] = sz;

    // ------------------------------------------------------------------
    // Formation 4 (Core Committee & Footer): Tilted 3D Spiral Galaxy / Orbital Ring
    // ------------------------------------------------------------------
    let ox: number;
    let oy: number;
    let oz: number;
    if (frac < 0.62) {
      // 4-arm sweeping logarithmic spiral galaxy
      const armIndex = i % 4;
      const radius = 1.15 + Math.pow(nextRand(), 0.78) * 7.4;
      const spiralTwist = radius * 0.72;
      const armSpread = (nextRand() - 0.5) * (0.38 + 0.08 * radius);
      const angle = armIndex * (Math.PI * 0.5) + spiralTwist + armSpread;
      const diskThickness = 0.68 / (1 + radius * 0.28);
      ox = Math.cos(angle) * radius;
      oy = (nextRand() - 0.5) * diskThickness;
      oz = Math.sin(angle) * radius;
    } else if (frac < 0.9) {
      // Crisp outer concentric leadership orbital ring
      const angle = nextRand() * Math.PI * 2;
      const ringR = 6.75 + (nextRand() - 0.5) * 0.65;
      ox = Math.cos(angle) * ringR;
      oy = (nextRand() - 0.5) * 0.18 + Math.sin(angle * 4.0) * 0.08;
      oz = Math.sin(angle) * ringR;
    } else {
      // Radiant inner galactic bulge
      const r = 0.6 + Math.pow(nextRand(), 1.2) * 1.85;
      const theta = nextRand() * Math.PI * 2;
      const u = nextRand() * 2 - 1;
      const sp = Math.sqrt(Math.max(0, 1 - u * u));
      ox = r * sp * Math.cos(theta);
      oy = r * u * 0.45;
      oz = r * sp * Math.sin(theta);
    }
    orbit[idx3] = ox;
    orbit[idx3 + 1] = oy;
    orbit[idx3 + 2] = oz;

    // Shared per-particle properties
    sizes[i] = 1.05 + Math.pow(nextRand(), 1.75) * 3.5;
    phases[i] = nextRand() * Math.PI * 2;
    colorBias[i] = nextRand();
    randoms[idx3] = nextRand();
    randoms[idx3 + 1] = nextRand();
    randoms[idx3 + 2] = nextRand();
  }

  return { hero, arena, studio, orbit, sizes, phases, colorBias, randoms };
}

export function mountPersistentStage3D(
  container: HTMLElement,
  initialTheme: ThemeMode,
  initialViewMode: StageViewMode,
  initialReducedMotion: boolean,
  initialQuality: StageQualityMode = 'ultra',
  initialIntent: NeuralIntentId = 'builder',
  onContextLost?: () => void
): PersistentStageController {
  const initialWidth = Math.max(
    container.clientWidth || window.innerWidth || 1280,
    320
  );
  const initialHeight = Math.max(
    container.clientHeight || window.innerHeight || 720,
    320
  );
  const isCompactViewport = window.innerWidth < 768;

  let isSoftwareGl = false;
  try {
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (probeGl) {
      isSoftwareGl = detectSoftwareGl(probeGl);
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    isSoftwareGl = false;
  }

  const initialPalette = resolvePalette(
    initialTheme,
    initialViewMode,
    initialIntent
  );

  // 1. High-Precision WebGL Renderer with ACESFilmicToneMapping
  const renderer = new THREE.WebGLRenderer({
    alpha: false,
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  const ultraDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  let currentQuality: StageQualityMode = initialQuality;
  const maxDpr = currentQuality === 'lite' ? 1 : ultraDpr;
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = initialPalette.exposure;

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    if (disposed) return;
    isDocVisible = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  // 2. Scene, FogExp2 & Procedural Studio HDRI Environment (RoomEnvironment + PMREM)
  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(initialPalette.bg);
  scene.background = bgColor;

  const fog = new THREE.FogExp2(
    initialPalette.fog,
    initialPalette.baseFogDensity
  );
  scene.fog = fog;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnvironment = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = initialPalette.envIntensity;
  roomEnvironment.dispose();
  pmremGenerator.dispose();

  // 2B. Full-Viewport Liquid Plasma Ripple Backdrop Plane (behind 3D floating core)
  const plasmaBackdropGeo = new THREE.PlaneGeometry(2, 2);
  const plasmaBackdropMat = createLiquidPlasmaBackdropMaterial();
  plasmaBackdropMat.uniforms.uResolution.value.set(initialWidth, initialHeight);
  plasmaBackdropMat.uniforms.uBgColor.value.setHex(initialPalette.bg);
  plasmaBackdropMat.uniforms.uDarkPrimary.value.setHex(
    initialPalette.plasmaPrimary
  );
  plasmaBackdropMat.uniforms.uDarkSecondary.value.setHex(
    initialPalette.plasmaSecondary
  );
  plasmaBackdropMat.uniforms.uDarkTertiary.value.setHex(
    initialPalette.plasmaTertiary
  );
  plasmaBackdropMat.uniforms.uLightPrimary.value.setHex(
    initialPalette.plasmaPrimary
  );
  plasmaBackdropMat.uniforms.uLightSecondary.value.setHex(
    initialPalette.plasmaSecondary
  );
  plasmaBackdropMat.uniforms.uLightTertiary.value.setHex(
    initialPalette.plasmaTertiary
  );
  plasmaBackdropMat.uniforms.uDarkMode.value = initialTheme === 'dark' ? 1.0 : 0.0;
  plasmaBackdropMat.uniforms.uImmersion.value =
    initialViewMode === 'immersion' ? 1.0 : 0.0;
  plasmaBackdropMat.uniforms.uQuality.value =
    initialQuality === 'lite' || isSoftwareGl ? 0.45 : 1.0;

  const plasmaBackdropMesh = new THREE.Mesh(
    plasmaBackdropGeo,
    plasmaBackdropMat
  );
  plasmaBackdropMesh.frustumCulled = false;
  plasmaBackdropMesh.renderOrder = -1000;
  plasmaBackdropMesh.userData.skipXray = true;
  scene.add(plasmaBackdropMesh);

  // 3. Camera & CatmullRomCurve3 4-Act Scroll Choreography Splines
  const camera = new THREE.PerspectiveCamera(
    42,
    initialWidth / initialHeight,
    0.1,
    95
  );

  const cameraPath = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-1.12, 0.28, 5.55), // 0%   Hero close-up on GLSL Liquid Core + Chromatic Glass
      new THREE.Vector3(-0.35, 0.55, 6.25), // 18%  Hero exit sweep
      new THREE.Vector3(3.15, 0.96, 8.05), // 35%  Growth Promise & Competitions right glide + pullback
      new THREE.Vector3(1.65, -1.72, 8.95), // 52%  Skill Studio low-angle dark studio vista
      new THREE.Vector3(-1.55, -1.3, 9.45), // 68%  Skill Studio / Quiz atmospheric vista
      new THREE.Vector3(-0.55, 3.85, 11.2), // 85%  Core Committee orbital ascent
      new THREE.Vector3(0.15, 5.15, 13.0), // 100% Footer wide orbital starlight panorama
    ],
    false,
    'catmullrom',
    0.5
  );

  const lookAtPath = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.45, 0.14, 0.0),
      new THREE.Vector3(0.2, 0.15, 0.0),
      new THREE.Vector3(-0.35, 0.05, 0.0),
      new THREE.Vector3(0.0, -0.35, -0.4),
      new THREE.Vector3(0.15, -0.2, -0.4),
      new THREE.Vector3(0.0, 0.3, 0.0),
      new THREE.Vector3(0.0, 0.15, 0.0),
    ],
    false,
    'catmullrom',
    0.5
  );

  // 4. Studio Lighting Rig
  const hemiLight = new THREE.HemisphereLight(
    initialPalette.hemiSky,
    initialPalette.hemiGround,
    initialPalette.hemiIntensity
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(
    initialPalette.keyLightColor,
    initialPalette.keyLightIntensity
  );
  keyLight.position.set(4.5, 6.2, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(
    initialPalette.rimLightColor,
    initialPalette.rimLightIntensity,
    24,
    1.6
  );
  rimLight.position.set(-4.6, 2.8, -3.2);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(
    initialPalette.fillLightColor,
    initialPalette.fillLightIntensity,
    24,
    1.6
  );
  fillLight.position.set(4.8, -2.2, 3.4);
  scene.add(fillLight);

  const coreLight = new THREE.PointLight(
    initialPalette.coreLightColor,
    initialPalette.coreLightIntensity,
    14,
    1.8
  );
  coreLight.position.set(0, 0.15, 0);
  scene.add(coreLight);

  // 5. EffectComposer + Selective UnrealBloomPass + OutputPass (Hardware GPU)
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;

  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(initialWidth, initialHeight),
      initialPalette.bloomStrength,
      initialPalette.bloomRadius,
      initialPalette.bloomThreshold
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  const disposables: Array<{ dispose: () => void }> = [
    plasmaBackdropGeo,
    plasmaBackdropMat,
  ];

  const brushedMetalTex = createBrushedTitaniumTexture();
  const glowSpriteTex = createSoftGlowSpriteTexture();
  disposables.push(brushedMetalTex, glowSpriteTex);

  const xrayWireMat = createXrayWireframeMaterial({
    opacity: 0.9,
    emissiveIntensity: 1.8,
  });
  disposables.push(xrayWireMat);

  // 6. Sculpted Centerpiece Assembly
  const centerpieceGroup = new THREE.Group();
  centerpieceGroup.position.set(0, 0.15, 0);
  scene.add(centerpieceGroup);

  // 6A. Custom GLSL Iridescent Liquid Inner Core: IcosahedronGeometry(1.1, 64) on desktop GPU
  const liquidDetail = isSoftwareGl ? 18 : isCompactViewport ? 28 : 64;
  const liquidCoreGeo = new THREE.IcosahedronGeometry(1.1, liquidDetail);
  const liquidCoreMat = createIridescentLiquidCoreMaterial();
  liquidCoreMat.uniforms.uCoreColor.value.setHex(initialPalette.liquidCoreBase);
  liquidCoreMat.uniforms.uMidColor.value.setHex(initialPalette.liquidCoreMid);
  liquidCoreMat.uniforms.uRimColorA.value.setHex(initialPalette.liquidRimA);
  liquidCoreMat.uniforms.uRimColorB.value.setHex(initialPalette.liquidRimB);
  liquidCoreMat.uniforms.uRimBoost.value = initialPalette.liquidRimBoost;

  const liquidCoreMesh = new THREE.Mesh(liquidCoreGeo, liquidCoreMat);
  centerpieceGroup.add(liquidCoreMesh);
  disposables.push(liquidCoreGeo, liquidCoreMat);

  // 6B. Outer Chromatic Glass Refraction Shell surrounding the 1.1 GLSL Liquid Core
  const glassGeo = new THREE.IcosahedronGeometry(
    1.44,
    isSoftwareGl || isCompactViewport ? 3 : 4
  );
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: initialPalette.glassColor,
    transmission: isSoftwareGl ? 0 : 0.92,
    thickness: 1.5,
    ior: 1.45,
    iridescence: 1.0,
    iridescenceIOR: 1.42,
    iridescenceThicknessRange: [140, 520],
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    roughness: 0.08,
    metalness: 0.05,
    attenuationColor: new THREE.Color(initialPalette.glassAttenuation),
    attenuationDistance: 2.3,
    emissive: new THREE.Color(initialPalette.glassEmissive),
    emissiveIntensity: initialPalette.glassEmissiveIntensity,
    transparent: isSoftwareGl,
    opacity: isSoftwareGl ? 0.24 : 1.0,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  centerpieceGroup.add(glassMesh);
  disposables.push(glassGeo, glassMat);

  // 7. Precision-Machined Brushed-Titanium Gyroscope Rings Assembly
  const gyroAssembly = new THREE.Group();
  centerpieceGroup.add(gyroAssembly);

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: initialPalette.titaniumColor,
    metalness: 0.92,
    roughness: initialPalette.titaniumRoughness,
    roughnessMap: brushedMetalTex,
    bumpMap: brushedMetalTex,
    bumpScale: 0.012,
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.45,
  });
  disposables.push(titaniumMat);

  const accentMatA = new THREE.MeshStandardMaterial({
    color: initialPalette.ringAccentA,
    emissive: initialPalette.ringAccentA,
    emissiveIntensity: initialPalette.ringAccentIntensity,
    roughness: 0.2,
    metalness: 0.5,
  });
  const accentMatB = new THREE.MeshStandardMaterial({
    color: initialPalette.ringAccentB,
    emissive: initialPalette.ringAccentB,
    emissiveIntensity: initialPalette.ringAccentIntensity,
    roughness: 0.2,
    metalness: 0.5,
  });
  disposables.push(accentMatA, accentMatB);

  // Ring 1 — Inner Brushed-Titanium Gimbal
  const ring1Group = new THREE.Group();
  const ring1Geo = new THREE.TorusGeometry(1.94, 0.044, 20, 128);
  ring1Group.add(new THREE.Mesh(ring1Geo, titaniumMat));

  const ring1GlowGeo = new THREE.TorusGeometry(1.88, 0.01, 10, 128);
  ring1Group.add(new THREE.Mesh(ring1GlowGeo, accentMatB));

  const claspGeo = new THREE.BoxGeometry(0.14, 0.075, 0.11);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const clasp = new THREE.Mesh(
      claspGeo,
      i % 2 === 0 ? accentMatB : titaniumMat
    );
    clasp.position.set(Math.cos(a) * 1.94, Math.sin(a) * 1.94, 0);
    clasp.rotation.z = a;
    ring1Group.add(clasp);
  }
  ring1Group.rotation.set(Math.PI * 0.34, Math.PI * 0.12, 0);
  gyroAssembly.add(ring1Group);
  disposables.push(ring1Geo, ring1GlowGeo, claspGeo);

  // Ring 2 — Middle Precision Gyroscope Ring
  const ring2Group = new THREE.Group();
  const ring2Geo = new THREE.TorusGeometry(2.48, 0.034, 18, 136);
  ring2Group.add(new THREE.Mesh(ring2Geo, titaniumMat));

  const ring2GlowGeo = new THREE.TorusGeometry(2.535, 0.009, 10, 136);
  ring2Group.add(new THREE.Mesh(ring2GlowGeo, accentMatA));

  ring2Group.rotation.set(-Math.PI * 0.28, Math.PI * 0.24, 0);
  gyroAssembly.add(ring2Group);
  disposables.push(ring2Geo, ring2GlowGeo);

  // Ring 3 — Outer Architectural Halo Ring with 24 Machined Index Ticks
  const ring3Group = new THREE.Group();
  const ring3Geo = new THREE.TorusGeometry(3.12, 0.024, 16, 144);
  ring3Group.add(new THREE.Mesh(ring3Geo, titaniumMat));

  const tickCount = 24;
  const tickGeo = new THREE.BoxGeometry(0.11, 0.022, 0.055);
  const tickInstanced = new THREE.InstancedMesh(tickGeo, titaniumMat, tickCount);
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    _dummy.position.set(Math.cos(a) * 3.12, Math.sin(a) * 3.12, 0);
    _dummy.rotation.set(0, 0, a);
    _dummy.scale.set(i % 6 === 0 ? 1.55 : 0.9, 1, 1);
    _dummy.updateMatrix();
    tickInstanced.setMatrixAt(i, _dummy.matrix);
  }
  tickInstanced.instanceMatrix.needsUpdate = true;
  ring3Group.add(tickInstanced);

  const markerGeo = new THREE.SphereGeometry(0.048, 12, 12);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const marker = new THREE.Mesh(
      markerGeo,
      i % 2 === 0 ? accentMatA : accentMatB
    );
    marker.position.set(Math.cos(a) * 3.12, Math.sin(a) * 3.12, 0);
    ring3Group.add(marker);
  }
  ring3Group.rotation.set(Math.PI * 0.44, -Math.PI * 0.1, 0);
  gyroAssembly.add(ring3Group);
  disposables.push(ring3Geo, tickGeo, markerGeo);

  // 8. Scroll-Driven Multi-Target GPU Particle Morphing System (2,600 desktop / 1,200 mobile)
  const particleCount = isCompactViewport ? 1200 : 2600;

  const colViolet = new THREE.Color(0x8b5cf6);
  const colCyan = new THREE.Color(0x06b6d4);
  const colSnow = new THREE.Color(0xf8fafc);

  let pSeed = 9187;
  const nextRand = () => {
    pSeed = (pSeed * 16807) % 2147483647;
    return (pSeed - 1) / 2147483646;
  };

  const formations = buildParticleMorphFormations(particleCount, nextRand);

  const gpuParticleGeo = new THREE.BufferGeometry();
  // Mirror Hero formation in `position` for Three.js shader pipeline baseline
  gpuParticleGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(formations.hero, 3)
  );
  gpuParticleGeo.setAttribute(
    'aPosHero',
    new THREE.BufferAttribute(formations.hero, 3)
  );
  gpuParticleGeo.setAttribute(
    'aPosArena',
    new THREE.BufferAttribute(formations.arena, 3)
  );
  gpuParticleGeo.setAttribute(
    'aPosStudio',
    new THREE.BufferAttribute(formations.studio, 3)
  );
  gpuParticleGeo.setAttribute(
    'aPosOrbit',
    new THREE.BufferAttribute(formations.orbit, 3)
  );
  gpuParticleGeo.setAttribute(
    'aSize',
    new THREE.BufferAttribute(formations.sizes, 1)
  );
  gpuParticleGeo.setAttribute(
    'aPhase',
    new THREE.BufferAttribute(formations.phases, 1)
  );
  gpuParticleGeo.setAttribute(
    'aColorBias',
    new THREE.BufferAttribute(formations.colorBias, 1)
  );
  gpuParticleGeo.setAttribute(
    'aRandom',
    new THREE.BufferAttribute(formations.randoms, 3)
  );

  const gpuParticleMat = createGpuParticleFieldMaterial();
  gpuParticleMat.uniforms.uPixelRatio.value = maxDpr;
  gpuParticleMat.uniforms.uOpacity.value = initialPalette.particleOpacity;
  gpuParticleMat.uniforms.uVioletColor.value.setHex(
    initialPalette.particleViolet
  );
  gpuParticleMat.uniforms.uCyanColor.value.setHex(initialPalette.particleCyan);
  gpuParticleMat.uniforms.uHotWhiteColor.value.setHex(
    initialPalette.particleHotWhite
  );
  gpuParticleMat.uniforms.uDarkMode.value = initialTheme === 'dark' ? 1.0 : 0.0;

  const gpuParticleField = new THREE.Points(gpuParticleGeo, gpuParticleMat);
  gpuParticleField.frustumCulled = false;
  scene.add(gpuParticleField);
  disposables.push(gpuParticleGeo, gpuParticleMat);

  // 9. Deep Orbital Starlight Panorama Shell (Core Committee & Footer 70–100% Vista)
  const starCount = isCompactViewport || isSoftwareGl ? 180 : 480;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const radius = 18 + nextRand() * 26;
    const u = nextRand() * 2 - 1;
    const phi = nextRand() * Math.PI * 2;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
    starPositions[i * 3] = radius * sinPhi * Math.cos(phi);
    starPositions[i * 3 + 1] = radius * u;
    starPositions[i * 3 + 2] = radius * sinPhi * Math.sin(phi);

    const col = i % 5 === 0 ? colCyan : i % 4 === 0 ? colViolet : colSnow;
    starColors[i * 3] = col.r;
    starColors[i * 3 + 1] = col.g;
    starColors[i * 3 + 2] = col.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.16,
    map: glowSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: initialPalette.starOpacity * 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);
  disposables.push(starGeo, starMat);

  // Apply initial Quality Guardrail (Ultra vs Lite: caps DPR, particle draw count & bloom bypass)
  const applyQualitySettings = (quality: StageQualityMode) => {
    currentQuality = quality;
    const targetDpr =
      quality === 'lite' || isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(targetDpr);
    gpuParticleMat.uniforms.uPixelRatio.value = targetDpr;
    plasmaBackdropMat.uniforms.uQuality.value =
      quality === 'lite' || isSoftwareGl ? 0.45 : 1.0;

    if (quality === 'lite') {
      gpuParticleGeo.setDrawRange(
        0,
        Math.max(360, Math.floor(particleCount * 0.42))
      );
      starGeo.setDrawRange(0, Math.max(90, Math.floor(starCount * 0.5)));
    } else {
      gpuParticleGeo.setDrawRange(0, particleCount);
      starGeo.setDrawRange(0, starCount);
    }
  };
  applyQualitySettings(initialQuality);

  // Reactive Controller State
  let targetTheme: ThemeMode = initialTheme;
  let targetViewMode: StageViewMode = initialViewMode;
  let targetIntent: NeuralIntentId = initialIntent;
  let targetPalette: StagePalette = initialPalette;
  let baseFov = initialWidth / initialHeight < 0.85 ? 50 : 42;
  let warpEnergy = 0;
  let warpSpinPhase = 0;
  let targetScroll = 0;
  let smoothScroll = 0;
  let smoothMorphProgress = 0;
  let smoothMorphVelocity = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let mouseUvX = 0.5;
  let mouseUvY = 0.5;
  let prevMouseUvX = 0.5;
  let prevMouseUvY = 0.5;
  let smoothPlasmaVelX = 0;
  let smoothPlasmaVelY = 0;
  let smoothPlasmaSpeed = 0;
  let lastTrailX = 0.5;
  let lastTrailY = 0.5;
  let lastTrailTime = -10;
  let trailCursor = 0;
  let hasReceivedPointer = false;
  let mouseActiveStrength = 0;
  let smoothCursorVelocity = 0;
  let hasPrevMouse3D = false;
  let lastPointerMoveAt = 0;
  let smoothCursorProximity = 0;
  let reducedMotion = initialReducedMotion;
  let isDocVisible = true;
  let disposed = false;
  let rafId: number | null = null;
  let timeoutId: number | null = null;
  let lastTime = performance.now();
  let elapsed = 0;

  cameraPath.getPointAt(0, _camPos);
  lookAtPath.getPointAt(0, _lookAt);
  camera.position.copy(_camPos);
  camera.lookAt(_lookAt);

  const glCtx = renderer.getContext();
  const isWebGL2 =
    typeof WebGL2RenderingContext !== 'undefined' &&
    glCtx instanceof WebGL2RenderingContext;
  spatialTelemetryStore.rendererLabel = isWebGL2 ? 'WebGL2' : 'WebGL1';
  let xrayActive = false;

  const scheduleNext = (fn: () => void) => {
    if (disposed || !isDocVisible) return;
    if (!isSoftwareGl) {
      rafId = window.requestAnimationFrame(fn);
      return;
    }
    const deadline = performance.now() + 80;
    let fence: WebGLSync | null = null;
    if (isWebGL2) {
      try {
        fence = (glCtx as WebGL2RenderingContext).fenceSync(
          (glCtx as WebGL2RenderingContext).SYNC_GPU_COMMANDS_COMPLETE,
          0
        );
        glCtx.flush();
      } catch {
        fence = null;
      }
    }
    const poll = () => {
      if (disposed || !isDocVisible) {
        if (fence && isWebGL2) {
          try {
            (glCtx as WebGL2RenderingContext).deleteSync(fence);
          } catch {
            // ignore
          }
        }
        return;
      }
      let ready = true;
      if (fence && isWebGL2) {
        const res = (glCtx as WebGL2RenderingContext).clientWaitSync(fence, 0, 0);
        ready =
          res === (glCtx as WebGL2RenderingContext).ALREADY_SIGNALED ||
          res === (glCtx as WebGL2RenderingContext).CONDITION_SATISFIED ||
          performance.now() >= deadline;
        if (ready) {
          (glCtx as WebGL2RenderingContext).deleteSync(fence);
          fence = null;
        }
      }
      if (ready) {
        rafId = window.requestAnimationFrame(fn);
      } else {
        timeoutId = window.setTimeout(poll, 16);
      }
    };
    timeoutId = window.setTimeout(poll, 24);
  };

  const animate = () => {
    if (disposed || !isDocVisible) return;

    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!reducedMotion) {
      elapsed += delta;
    }

    // Framerate-independent exponential damping
    const dampFactor = 1 - Math.pow(1 - 0.08, delta * 60);
    const themeLerp = 1 - Math.pow(1 - 0.09, delta * 60);
    const motionScale = reducedMotion ? 0.0 : 1.0;

    smoothScroll += (targetScroll - smoothScroll) * dampFactor;
    const clampedScroll = Math.max(0, Math.min(1, smoothScroll));

    pointerX += (targetPointerX - pointerX) * dampFactor;
    pointerY += (targetPointerY - pointerY) * dampFactor;

    // Smooth cursor activity envelope (fades smoothly if cursor hasn't moved recently)
    const pointerIdleSec = (now - lastPointerMoveAt) / 1000;
    const targetMouseStrength =
      lastPointerMoveAt > 0 && pointerIdleSec < 3.5 ? 1.0 : 0.25;
    mouseActiveStrength +=
      (targetMouseStrength - mouseActiveStrength) * dampFactor;

    // 1. Sync Theme / ViewMode Lighting, Fog & Material Tints
    _targetColor.setHex(targetPalette.bg);
    bgColor.lerp(_targetColor, themeLerp);

    _targetColor.setHex(targetPalette.fog);
    fog.color.lerp(_targetColor, themeLerp);

    const studioZone =
      smoothstep(0.38, 0.54, clampedScroll) *
      (1 - smoothstep(0.68, 0.82, clampedScroll));
    const desiredFogDensity =
      targetPalette.baseFogDensity + studioZone * targetPalette.studioFogBoost;
    fog.density += (desiredFogDensity - fog.density) * dampFactor;

    scene.environmentIntensity +=
      (targetPalette.envIntensity - scene.environmentIntensity) * themeLerp;
    renderer.toneMappingExposure +=
      (targetPalette.exposure - renderer.toneMappingExposure) * themeLerp;

    if (bloomPass) {
      bloomPass.strength +=
        (targetPalette.bloomStrength - bloomPass.strength) * themeLerp;
      bloomPass.radius +=
        (targetPalette.bloomRadius - bloomPass.radius) * themeLerp;
      bloomPass.threshold +=
        (targetPalette.bloomThreshold - bloomPass.threshold) * themeLerp;
    }

    // Glass shell & GLSL Iridescent Liquid Core colors
    _targetColor.setHex(targetPalette.glassColor);
    glassMat.color.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.glassAttenuation);
    glassMat.attenuationColor.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.glassEmissive);
    glassMat.emissive.lerp(_targetColor, themeLerp);
    glassMat.emissiveIntensity +=
      (targetPalette.glassEmissiveIntensity - glassMat.emissiveIntensity) *
      themeLerp;

    _targetColor.setHex(targetPalette.liquidCoreBase);
    liquidCoreMat.uniforms.uCoreColor.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.liquidCoreMid);
    liquidCoreMat.uniforms.uMidColor.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.liquidRimA);
    liquidCoreMat.uniforms.uRimColorA.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.liquidRimB);
    liquidCoreMat.uniforms.uRimColorB.value.lerp(_targetColor, themeLerp);
    liquidCoreMat.uniforms.uRimBoost.value +=
      (targetPalette.liquidRimBoost - liquidCoreMat.uniforms.uRimBoost.value) *
      themeLerp;

    _targetColor.setHex(targetPalette.titaniumColor);
    titaniumMat.color.lerp(_targetColor, themeLerp);
    titaniumMat.roughness +=
      (targetPalette.titaniumRoughness - titaniumMat.roughness) * themeLerp;

    _targetColor.setHex(targetPalette.ringAccentA);
    accentMatA.color.lerp(_targetColor, themeLerp);
    accentMatA.emissive.lerp(_targetColor, themeLerp);
    accentMatA.emissiveIntensity +=
      (targetPalette.ringAccentIntensity - accentMatA.emissiveIntensity) *
      themeLerp;

    _targetColor.setHex(targetPalette.ringAccentB);
    accentMatB.color.lerp(_targetColor, themeLerp);
    accentMatB.emissive.lerp(_targetColor, themeLerp);
    accentMatB.emissiveIntensity +=
      (targetPalette.ringAccentIntensity - accentMatB.emissiveIntensity) *
      themeLerp;

    _targetColor.setHex(targetPalette.keyLightColor);
    keyLight.color.lerp(_targetColor, themeLerp);
    keyLight.intensity +=
      (targetPalette.keyLightIntensity - keyLight.intensity) * themeLerp;

    _targetColor.setHex(targetPalette.rimLightColor);
    rimLight.color.lerp(_targetColor, themeLerp);
    rimLight.intensity +=
      (targetPalette.rimLightIntensity - rimLight.intensity) * themeLerp;

    _targetColor.setHex(targetPalette.fillLightColor);
    fillLight.color.lerp(_targetColor, themeLerp);
    fillLight.intensity +=
      (targetPalette.fillLightIntensity - fillLight.intensity) * themeLerp;

    _targetColor.setHex(targetPalette.coreLightColor);
    coreLight.color.lerp(_targetColor, themeLerp);
    coreLight.intensity +=
      (targetPalette.coreLightIntensity - coreLight.intensity) * themeLerp;

    _targetColor.setHex(targetPalette.hemiSky);
    hemiLight.color.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.hemiGround);
    hemiLight.groundColor.lerp(_targetColor, themeLerp);
    hemiLight.intensity +=
      (targetPalette.hemiIntensity - hemiLight.intensity) * themeLerp;

    const targetDarkFloat = targetTheme === 'dark' ? 1.0 : 0.0;
    const targetImmersionFloat = targetViewMode === 'immersion' ? 1.0 : 0.0;
    gpuParticleMat.uniforms.uDarkMode.value +=
      (targetDarkFloat - gpuParticleMat.uniforms.uDarkMode.value) * themeLerp;
    gpuParticleMat.blending =
      targetTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;
    starMat.blending =
      targetTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;

    // 1B. Update Full-Viewport Liquid Plasma Ripple Backdrop Shader Uniforms
    const targetUvX = targetPointerX * 0.5 + 0.5;
    const targetUvY = 0.5 - targetPointerY * 0.5;
    const uvFollow = 1 - Math.exp(-12 * delta);
    mouseUvX += (targetUvX - mouseUvX) * uvFollow;
    mouseUvY += (targetUvY - mouseUvY) * uvFollow;

    const invDt = 1 / Math.max(delta, 0.012);
    const instVelX = Math.max(-2.2, Math.min(2.2, (mouseUvX - prevMouseUvX) * invDt));
    const instVelY = Math.max(-2.2, Math.min(2.2, (mouseUvY - prevMouseUvY) * invDt));
    prevMouseUvX = mouseUvX;
    prevMouseUvY = mouseUvY;

    // ~1.2s smooth exponential dissipation of velocity energy
    const velDamp = 1 - Math.exp(-2.45 * delta);
    smoothPlasmaVelX += (instVelX - smoothPlasmaVelX) * Math.min(1, velDamp * 2.2);
    smoothPlasmaVelY += (instVelY - smoothPlasmaVelY) * Math.min(1, velDamp * 2.2);

    const instSpeed = Math.hypot(instVelX, instVelY);
    if (instSpeed > smoothPlasmaSpeed) {
      smoothPlasmaSpeed += (Math.min(1.5, instSpeed) - smoothPlasmaSpeed) * (1 - Math.exp(-16 * delta));
    } else {
      smoothPlasmaSpeed *= Math.exp(-2.35 * delta);
    }

    // Spawn expanding chromatic ripple impulses along cursor movement trajectory
    if (hasReceivedPointer && !reducedMotion) {
      const distSinceLast = Math.hypot(mouseUvX - lastTrailX, mouseUvY - lastTrailY);
      const timeSinceLast = elapsed - lastTrailTime;
      if (distSinceLast > 0.032 || (instSpeed > 0.14 && timeSinceLast > 0.11)) {
        const trailArr = plasmaBackdropMat.uniforms.uTrail.value as THREE.Vector4[];
        const impulseStrength = Math.min(1.15, 0.36 + instSpeed * 0.72);
        trailArr[trailCursor].set(mouseUvX, mouseUvY, elapsed, impulseStrength);
        trailCursor = (trailCursor + 1) % trailArr.length;
        lastTrailX = mouseUvX;
        lastTrailY = mouseUvY;
        lastTrailTime = elapsed;
      }
    }

    plasmaBackdropMat.uniforms.uTime.value = elapsed;
    plasmaBackdropMat.uniforms.uMouse.value.set(mouseUvX, mouseUvY);
    plasmaBackdropMat.uniforms.uVelocity.value.set(
      reducedMotion ? 0 : smoothPlasmaVelX,
      reducedMotion ? 0 : smoothPlasmaVelY
    );
    plasmaBackdropMat.uniforms.uSpeed.value = reducedMotion
      ? 0.0
      : smoothPlasmaSpeed + warpEnergy * 0.65;
    plasmaBackdropMat.uniforms.uBgColor.value.copy(bgColor);

    _targetColor.setHex(targetPalette.plasmaPrimary);
    plasmaBackdropMat.uniforms.uDarkPrimary.value.lerp(_targetColor, themeLerp);
    plasmaBackdropMat.uniforms.uLightPrimary.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.plasmaSecondary);
    plasmaBackdropMat.uniforms.uDarkSecondary.value.lerp(_targetColor, themeLerp);
    plasmaBackdropMat.uniforms.uLightSecondary.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.plasmaTertiary);
    plasmaBackdropMat.uniforms.uDarkTertiary.value.lerp(_targetColor, themeLerp);
    plasmaBackdropMat.uniforms.uLightTertiary.value.lerp(_targetColor, themeLerp);

    plasmaBackdropMat.uniforms.uDarkMode.value +=
      (targetDarkFloat - plasmaBackdropMat.uniforms.uDarkMode.value) * themeLerp;
    plasmaBackdropMat.uniforms.uImmersion.value +=
      (targetImmersionFloat - plasmaBackdropMat.uniforms.uImmersion.value) * themeLerp;
    plasmaBackdropMat.uniforms.uMotionScale.value = motionScale;

    _targetColor.setHex(targetPalette.particleViolet);
    gpuParticleMat.uniforms.uVioletColor.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.particleCyan);
    gpuParticleMat.uniforms.uCyanColor.value.lerp(_targetColor, themeLerp);
    _targetColor.setHex(targetPalette.particleHotWhite);
    gpuParticleMat.uniforms.uHotWhiteColor.value.lerp(_targetColor, themeLerp);

    // 1C. Decay 3D Warp Portal Energy smoothly (~0.95s cinematic FOV & gyro surge)
    if (warpEnergy > 0.001) {
      warpEnergy *= Math.exp(-2.85 * delta);
      if (warpEnergy < 0.001) warpEnergy = 0;
      warpSpinPhase += delta * warpEnergy * 4.4 * motionScale;
    }
    const desiredFov = baseFov + warpEnergy * 11.5 * motionScale;
    if (Math.abs(camera.fov - desiredFov) > 0.015) {
      camera.fov = desiredFov;
      camera.updateProjectionMatrix();
    }

    // 2. Drive Camera Along CatmullRomCurve3 Path + Gentle Pointer Parallax
    cameraPath.getPointAt(clampedScroll, _camPos);
    lookAtPath.getPointAt(clampedScroll, _lookAt);

    const parallaxStrength = isCompactViewport ? 0.14 : 0.48;
    camera.position.set(
      _camPos.x + pointerX * parallaxStrength * motionScale,
      _camPos.y - pointerY * (parallaxStrength * 0.65) * motionScale,
      _camPos.z - warpEnergy * 1.15 * motionScale
    );
    camera.lookAt(_lookAt);
    camera.updateMatrixWorld();

    spatialTelemetryStore.cameraFov = camera.fov;
    spatialTelemetryStore.cameraZ = camera.position.z;

    // 3. Unproject Normalized Cursor to 3D World Space + Track 3D Cursor Velocity
    _ndcVec.set(pointerX, -pointerY, 0.5).unproject(camera);
    _rayDir.copy(_ndcVec).sub(camera.position).normalize();
    const focalDistance =
      camera.position.distanceTo(centerpieceGroup.position) * 0.78;
    _mouseWorld3D
      .copy(camera.position)
      .addScaledVector(_rayDir, focalDistance);

    const safeDelta = Math.max(delta, 0.012);
    if (hasPrevMouse3D) {
      _rawMouseVel3D
        .copy(_mouseWorld3D)
        .sub(_prevMouseWorld3D)
        .divideScalar(safeDelta);
      const rawSpeed = _rawMouseVel3D.length();
      if (rawSpeed > 14) {
        _rawMouseVel3D.multiplyScalar(14 / rawSpeed);
      }
      _smoothMouseVel3D.lerp(_rawMouseVel3D, 1 - Math.exp(-10 * delta));
      const normSpeed = Math.min(1.6, _smoothMouseVel3D.length() / 7.5);
      smoothCursorVelocity +=
        (normSpeed * mouseActiveStrength - smoothCursorVelocity) *
        (1 - Math.exp(-8 * delta));
    } else {
      hasPrevMouse3D = true;
    }
    _prevMouseWorld3D.copy(_mouseWorld3D);

    // Compute normalized screen-space proximity of cursor to the Hero Inner Core
    _coreScreenPos.copy(centerpieceGroup.position).project(camera);
    const screenDistToCore = Math.hypot(
      pointerX - _coreScreenPos.x,
      -pointerY - _coreScreenPos.y
    );
    const rawProximity =
      Math.max(0, 1 - screenDistToCore / 0.85) * mouseActiveStrength;
    smoothCursorProximity += (rawProximity - smoothCursorProximity) * dampFactor;

    _cursorLocalDir
      .copy(_mouseWorld3D)
      .sub(centerpieceGroup.position)
      .normalize();

    // Update Custom GLSL Iridescent Liquid Core Uniforms
    liquidCoreMat.uniforms.uTime.value = elapsed;
    liquidCoreMat.uniforms.uCursorProximity.value = smoothCursorProximity;
    liquidCoreMat.uniforms.uCursorDir.value.copy(_cursorLocalDir);
    liquidCoreMat.uniforms.uMotionScale.value = motionScale;

    liquidCoreMesh.rotation.y = elapsed * 0.16 * motionScale;
    liquidCoreMesh.rotation.x = Math.sin(elapsed * 0.25) * 0.12 * motionScale;
    glassMesh.rotation.y = -elapsed * 0.1 * motionScale;
    glassMesh.rotation.z = Math.cos(elapsed * 0.2) * 0.08 * motionScale;

    // 4. Choreograph Brushed-Titanium Gyroscope Rings Across the 4 Scroll Acts
    const haloExpand = smoothstep(0.14, 0.38, clampedScroll);
    const panoramaLift = smoothstep(0.68, 0.96, clampedScroll);
    const horizonFlatten = smoothstep(0.36, 0.62, clampedScroll);

    ring1Group.scale.setScalar(1 + haloExpand * 0.36 + panoramaLift * 0.22);
    ring2Group.scale.setScalar(1 + haloExpand * 0.54 + panoramaLift * 0.34);
    ring3Group.scale.setScalar(1 + haloExpand * 0.68 + panoramaLift * 0.48);

    ring1Group.rotation.x =
      THREE.MathUtils.lerp(Math.PI * 0.34, Math.PI * 0.48, horizonFlatten) +
      Math.sin(elapsed * 0.4) * 0.06 * motionScale;
    ring1Group.rotation.y =
      THREE.MathUtils.lerp(Math.PI * 0.12, 0.05, horizonFlatten) +
      elapsed * 0.16 * motionScale;
    ring1Group.rotation.z = elapsed * 0.24 * motionScale + warpSpinPhase;

    ring2Group.rotation.x =
      THREE.MathUtils.lerp(-Math.PI * 0.28, Math.PI * 0.52, horizonFlatten) +
      Math.cos(elapsed * 0.35) * 0.05 * motionScale;
    ring2Group.rotation.y =
      THREE.MathUtils.lerp(Math.PI * 0.24, -0.06, horizonFlatten) -
      elapsed * 0.12 * motionScale;
    ring2Group.rotation.z = -elapsed * 0.18 * motionScale - warpSpinPhase * 0.85;

    ring3Group.rotation.x = THREE.MathUtils.lerp(
      Math.PI * 0.44,
      Math.PI * 0.5,
      horizonFlatten
    );
    ring3Group.rotation.y = THREE.MathUtils.lerp(
      -Math.PI * 0.1,
      0,
      horizonFlatten
    );
    ring3Group.rotation.z = elapsed * 0.09 * motionScale + warpSpinPhase * 0.5;

    const targetCoreY = 0.15 - studioZone * 0.65 + panoramaLift * 0.35;
    centerpieceGroup.position.y +=
      (targetCoreY - centerpieceGroup.position.y) * dampFactor;

    // 5. Update Scroll-Driven Multi-Target GPU Particle Morphing Uniforms
    const targetMorph = mapScrollToMorphProgress(clampedScroll);
    const prevMorph = smoothMorphProgress;
    smoothMorphProgress += (targetMorph - smoothMorphProgress) * dampFactor;
    const rawMorphSpeed = Math.min(
      1.8,
      Math.abs(smoothMorphProgress - prevMorph) / safeDelta
    );
    smoothMorphVelocity +=
      (rawMorphSpeed - smoothMorphVelocity) * (1 - Math.exp(-7 * delta));

    gpuParticleMat.uniforms.uTime.value = elapsed;
    gpuParticleMat.uniforms.uMorphProgress.value = smoothMorphProgress;
    gpuParticleMat.uniforms.uMorphVelocity.value =
      smoothMorphVelocity + warpEnergy * 1.15;
    gpuParticleMat.uniforms.uMouse3D.value.copy(_mouseWorld3D);
    gpuParticleMat.uniforms.uMouseVel3D.value.copy(_smoothMouseVel3D);
    gpuParticleMat.uniforms.uMouseStrength.value = mouseActiveStrength;
    gpuParticleMat.uniforms.uCursorVelocity.value = smoothCursorVelocity;
    gpuParticleMat.uniforms.uMotionScale.value = motionScale;

    const desiredParticleOpacity =
      targetPalette.particleOpacity * (0.86 + studioZone * 0.24 + panoramaLift * 0.14);
    gpuParticleMat.uniforms.uOpacity.value +=
      (desiredParticleOpacity - gpuParticleMat.uniforms.uOpacity.value) *
      dampFactor;

    starField.rotation.y = -elapsed * 0.015 * motionScale;
    const desiredStarOpacity =
      targetPalette.starOpacity * (0.48 + panoramaLift * 0.62);
    starMat.opacity += (desiredStarOpacity - starMat.opacity) * dampFactor;

    // 6. Render Frame (Ultra uses EffectComposer + UnrealBloomPass; Lite bypasses bloom for max FPS)
    if (composer && !isSoftwareGl && currentQuality === 'ultra') {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    scheduleNext(animate);
  };

  animate();

  return {
    setTheme(theme: ThemeMode) {
      targetTheme = theme;
      targetPalette = resolvePalette(targetTheme, targetViewMode, targetIntent);
    },
    setViewMode(viewMode: StageViewMode) {
      targetViewMode = viewMode;
      targetPalette = resolvePalette(targetTheme, targetViewMode, targetIntent);
    },
    setIntent(intent: NeuralIntentId) {
      targetIntent = intent;
      targetPalette = resolvePalette(targetTheme, targetViewMode, targetIntent);
    },
    setXrayMode(enabled: boolean) {
      if (disposed || xrayActive === enabled) return;
      xrayActive = enabled;
      applyXrayWireframe(centerpieceGroup, enabled, xrayWireMat, 0x22d3ee);
      plasmaBackdropMesh.visible = !enabled;
    },
    triggerWarpPortal() {
      warpEnergy = 1.0;
    },
    setScrollProgress(progress: number) {
      targetScroll = Math.max(0, Math.min(1, progress));
    },
    setPointer(nx: number, ny: number) {
      targetPointerX = Math.max(-1, Math.min(1, nx));
      targetPointerY = Math.max(-1, Math.min(1, ny));
      hasReceivedPointer = true;
      lastPointerMoveAt = performance.now();
    },
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
    },
    setQuality(quality: StageQualityMode) {
      if (disposed || currentQuality === quality) return;
      applyQualitySettings(quality);
    },
    setDocumentVisible(visible: boolean) {
      if (isDocVisible === visible) return;
      isDocVisible = visible;
      if (visible && !disposed) {
        lastTime = performance.now();
        animate();
      } else {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
          timeoutId = null;
        }
      }
    },
    resize(width: number, height: number) {
      if (disposed || width <= 0 || height <= 0) return;
      const safeW = Math.max(240, Math.floor(width));
      const safeH = Math.max(240, Math.floor(height));
      camera.aspect = safeW / safeH;
      baseFov = safeW / safeH < 0.85 ? 50 : 42;
      camera.fov = baseFov + warpEnergy * 11.5 * (reducedMotion ? 0.0 : 1.0);
      camera.updateProjectionMatrix();
      renderer.setSize(safeW, safeH, false);
      plasmaBackdropMat.uniforms.uResolution.value.set(safeW, safeH);
      if (composer) {
        composer.setSize(safeW, safeH);
      }
      if (bloomPass) {
        bloomPass.resolution.set(safeW, safeH);
      }
    },
    dispose() {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );

      disposables.forEach((item) => item.dispose());
      envRenderTarget.dispose();
      if (composer) {
        composer.dispose();
      }
      try {
        renderer.forceContextLoss();
      } catch {
        // Ignore if context is already lost
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
