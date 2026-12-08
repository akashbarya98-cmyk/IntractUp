import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { ThemeMode } from '@/components/ThemeProvider';
import {
  applyXrayWireframe,
  createXrayWireframeMaterial,
} from '@/lib/xray-wireframe';

export type MedallionTierKind = 'newcomer' | 'bronze' | 'silver' | 'gold';

export interface RankMedallionController {
  setTier: (tier: MedallionTierKind, levelIndex: number) => void;
  setTheme: (theme: ThemeMode) => void;
  setXrayMode: (enabled: boolean) => void;
  setPausedOnLoss: (paused: boolean) => void;
  triggerPromotionBurst: (isGold: boolean) => void;
  triggerShieldRipple: () => void;
  applyDrag: (dx: number, dy: number) => void;
  setVisible: (visible: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface TierMaterialSpec {
  bodyColor: number;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  iridescence: number;
  crestColor: number;
  crestEmissive: number;
  crestEmissiveIntensity: number;
  rimColor: number;
  rimEmissive: number;
  rimEmissiveIntensity: number;
  rimIridescence: number;
  rimOpacity: number;
  accentLightColor: number;
  accentLightIntensity: number;
}

const TIER_SPECS: Record<MedallionTierKind, TierMaterialSpec> = {
  newcomer: {
    bodyColor: 0x64748b,
    metalness: 0.84,
    roughness: 0.34,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
    iridescence: 0.08,
    crestColor: 0xa78bfa,
    crestEmissive: 0x6d28d9,
    crestEmissiveIntensity: 0.55,
    rimColor: 0x7c3aed,
    rimEmissive: 0x7c3aed,
    rimEmissiveIntensity: 0.35,
    rimIridescence: 0.2,
    rimOpacity: 0.45,
    accentLightColor: 0x8b5cf6,
    accentLightIntensity: 3.2,
  },
  // Bronze Tiers: Brushed antique copper/bronze (metalness: 0.9, roughness: 0.28)
  bronze: {
    bodyColor: 0xc87a42,
    metalness: 0.9,
    roughness: 0.28,
    clearcoat: 0.32,
    clearcoatRoughness: 0.24,
    iridescence: 0.14,
    crestColor: 0xf4b678,
    crestEmissive: 0xb45309,
    crestEmissiveIntensity: 0.42,
    rimColor: 0xd97706,
    rimEmissive: 0xd97706,
    rimEmissiveIntensity: 0.45,
    rimIridescence: 0.18,
    rimOpacity: 0.55,
    accentLightColor: 0xf59e0b,
    accentLightIntensity: 3.8,
  },
  // Silver Tiers: Mirror-polished titanium/chrome (metalness: 0.98, roughness: 0.12)
  silver: {
    bodyColor: 0xe6edf5,
    metalness: 0.98,
    roughness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    iridescence: 0.32,
    crestColor: 0xffffff,
    crestEmissive: 0x06b6d4,
    crestEmissiveIntensity: 0.58,
    rimColor: 0x67e8f9,
    rimEmissive: 0x22d3ee,
    rimEmissiveIntensity: 0.85,
    rimIridescence: 0.55,
    rimOpacity: 0.78,
    accentLightColor: 0x22d3ee,
    accentLightIntensity: 4.4,
  },
  // Gold Tiers: Radiant 24k brushed gold with glowing holographic clearcoat rim
  gold: {
    bodyColor: 0xf7c948,
    metalness: 0.96,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    iridescence: 0.82,
    crestColor: 0xfef3c7,
    crestEmissive: 0xf59e0b,
    crestEmissiveIntensity: 1.05,
    rimColor: 0xfde68a,
    rimEmissive: 0xfbbf24,
    rimEmissiveIntensity: 1.85,
    rimIridescence: 1.0,
    rimOpacity: 1.0,
    accentLightColor: 0xfbbf24,
    accentLightIntensity: 5.5,
  },
};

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

/**
 * Generates radial brushed-metal lathe texture for machined medallion surface grain.
 */
function createRadialBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    let seed = 7731;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Concentric lathe-turned machined grooves
    for (let r = 8; r < size * 0.52; r += 1.5) {
      const lum = Math.floor(108 + rand() * 54);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${lum},${lum},${lum},0.48)`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Subtle radial anisotropic hairlines
    for (let i = 0; i < 220; i++) {
      const ang = rand() * Math.PI * 2;
      const r0 = 24 + rand() * 90;
      const r1 = r0 + 50 + rand() * 140;
      const lum = Math.floor(138 + rand() * 68);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.strokeStyle = `rgba(${lum},${lum},${lum},0.16)`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom GLSL Amber Shield-Ripple Shader triggered on "Lose Match" (Pause-on-Loss).
 */
function createAmberShieldRippleMaterial(): THREE.ShaderMaterial {
  const vertexShader = /* glsl */ `
    precision mediump float;

    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    varying vec3 vLocalPos;

    void main() {
      vLocalPos = normalize(position);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform float uRippleProgress;
    uniform float uShieldActive;
    uniform vec3 uAmberColor;
    uniform vec3 uGoldCore;

    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    varying vec3 vLocalPos;

    void main() {
      vec3 normal = normalize(vWorldNormal);
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float ndotv = clamp(abs(dot(viewDir, normal)), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.4);

      // Spherical traveling shockwave ring sweeping bottom-to-top on Lose Match
      float waveAxis = vLocalPos.y * 0.5 + 0.5;
      float waveFront = uRippleProgress * 1.4 - 0.2;
      float band = exp(-pow((waveAxis - waveFront) * 8.5, 2.0));
      float secondaryBand = exp(-pow((waveAxis - (waveFront - 0.22)) * 11.0, 2.0)) * 0.5;
      float rippleEnvelope = smoothstep(0.0, 0.12, uRippleProgress) * (1.0 - smoothstep(0.72, 1.0, uRippleProgress));

      // Subtle architectural honeycomb/lattice scanlines along the protective shield
      float hexScan = 0.55 + 0.45 * sin(vLocalPos.y * 28.0 - uTime * 3.5) * cos(atan(vLocalPos.z, vLocalPos.x) * 12.0);
      float idleAura = uShieldActive * fresnel * (0.28 + 0.16 * sin(uTime * 2.6)) * (0.65 + 0.35 * hexScan);
      float rippleGlow = (band + secondaryBand) * rippleEnvelope * (0.55 + fresnel * 1.15);

      float alpha = clamp(idleAura + rippleGlow, 0.0, 0.92);
      if (alpha < 0.01) discard;

      vec3 col = mix(uAmberColor, uGoldCore, clamp(band * 0.8 + fresnel * 0.4, 0.0, 1.0));
      col *= (1.1 + rippleGlow * 1.35);

      gl_FragColor = vec4(col, alpha);
    }
  `;

  return new THREE.ShaderMaterial({
    precision: 'mediump',
    uniforms: {
      uTime: { value: 0 },
      uRippleProgress: { value: 1.0 },
      uShieldActive: { value: 0.0 },
      uAmberColor: { value: new THREE.Color(0xf59e0b) },
      uGoldCore: { value: new THREE.Color(0xfef08a) },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Builds a chamfered hexagonal-circular luxury minted medallion contour.
 */
function createMintedMedallionShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 6;
  const cornerRound = 0.22;

  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2 - Math.PI / 2;

    const p0x = Math.cos(a0) * radius;
    const p0y = Math.sin(a0) * radius;
    const p1x = Math.cos(a1) * radius;
    const p1y = Math.sin(a1) * radius;

    const startX = p0x + (p1x - p0x) * cornerRound;
    const startY = p0y + (p1y - p0y) * cornerRound;
    const endX = p0x + (p1x - p0x) * (1 - cornerRound);
    const endY = p0y + (p1y - p0y) * (1 - cornerRound);

    if (i === 0) {
      shape.moveTo(startX, startY);
    } else {
      shape.quadraticCurveTo(p0x, p0y, startX, startY);
    }
    shape.lineTo(endX, endY);
  }

  // Close final rounded hexagonal corner
  const firstA = -Math.PI / 2;
  const secondA = (1 / sides) * Math.PI * 2 - Math.PI / 2;
  const f0x = Math.cos(firstA) * radius;
  const f0y = Math.sin(firstA) * radius;
  const f1x = Math.cos(secondA) * radius;
  const f1y = Math.sin(secondA) * radius;
  shape.quadraticCurveTo(
    f0x,
    f0y,
    f0x + (f1x - f0x) * cornerRound,
    f0y + (f1y - f0y) * cornerRound
  );
  shape.closePath();
  return shape;
}

/**
 * Builds an embossed geometric 6-point InteractUp crest emblem for the medallion faces.
 */
function createEmbossedCrestShape(outerR: number, innerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 6;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

const _dummy = new THREE.Object3D();
const _targetCol = new THREE.Color();

interface SparkParticle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  life: number;
  scale: number;
  spin: number;
}

export function mountRankMedallion3D(
  container: HTMLElement,
  initialTier: MedallionTierKind,
  initialTheme: ThemeMode,
  initialPaused: boolean,
  initialReducedMotion: boolean,
  onContextLost?: () => void
): RankMedallionController {
  const initialWidth = Math.max(container.clientWidth || 300, 140);
  const initialHeight = Math.max(container.clientHeight || 260, 140);
  const isCompactViewport =
    typeof window !== 'undefined' && window.innerWidth < 768;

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

  const renderer = new THREE.WebGLRenderer({
    alpha: false,
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  const maxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = initialTheme === 'dark' ? 1.15 : 1.08;

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    if (disposed) return;
    isVisible = false;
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

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(
    initialTheme === 'dark' ? 0x0b0b13 : 0xf4f6fb
  );
  scene.background = bgColor;

  const camera = new THREE.PerspectiveCamera(
    36,
    initialWidth / initialHeight,
    0.1,
    40
  );
  camera.position.set(0, 0.08, 4.45);
  camera.lookAt(0, 0, 0);

  // Studio HDRI reflections via RoomEnvironment + PMREMGenerator
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 1.35;
  roomEnv.dispose();
  pmrem.dispose();

  // Studio lighting rig
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e1b4b, 0.9);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(3.5, 4.2, 4.5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xfbbf24, 4.0, 14);
  rimLight.position.set(-3.2, 2.2, -2.4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x22d3ee, 2.6, 14);
  fillLight.position.set(3.2, -2.0, 2.5);
  scene.add(fillLight);

  // Subtle selective UnrealBloomPass on hardware GPU
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(initialWidth, initialHeight),
      initialTheme === 'dark' ? 0.36 : 0.16,
      0.55,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  const disposables: Array<{ dispose: () => void }> = [];
  const brushedMetalTex = createRadialBrushedMetalTexture();
  disposables.push(brushedMetalTex);

  const initialSpec = TIER_SPECS[initialTier];

  // Primary PBR Physical Material for the Machined Medallion Body
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: initialSpec.bodyColor,
    metalness: initialSpec.metalness,
    roughness: initialSpec.roughness,
    roughnessMap: brushedMetalTex,
    bumpMap: brushedMetalTex,
    bumpScale: 0.012,
    clearcoat: initialSpec.clearcoat,
    clearcoatRoughness: initialSpec.clearcoatRoughness,
    iridescence: initialSpec.iridescence,
    iridescenceIOR: 1.45,
    iridescenceThicknessRange: [140, 480],
    envMapIntensity: 1.55,
  });

  // Embossed Geometric Crest Material
  const crestMat = new THREE.MeshPhysicalMaterial({
    color: initialSpec.crestColor,
    emissive: initialSpec.crestEmissive,
    emissiveIntensity: initialSpec.crestEmissiveIntensity,
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 0.65,
    envMapIntensity: 1.75,
  });

  // Glowing Holographic Clearcoat Rim Material (radiant on Gold tiers)
  const holoRimMat = new THREE.MeshPhysicalMaterial({
    color: initialSpec.rimColor,
    emissive: initialSpec.rimEmissive,
    emissiveIntensity: initialSpec.rimEmissiveIntensity,
    metalness: 0.72,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: initialSpec.rimIridescence,
    iridescenceIOR: 1.5,
    iridescenceThicknessRange: [180, 620],
    transparent: true,
    opacity: initialSpec.rimOpacity,
  });

  const xrayWireMat = createXrayWireframeMaterial({
    opacity: 0.92,
    emissiveIntensity: 1.75,
  });
  disposables.push(bodyMat, crestMat, holoRimMat, xrayWireMat);

  // Medallion Assembly
  const medallionGroup = new THREE.Group();
  scene.add(medallionGroup);

  // 1. Machined Extruded Hexagonal-Circular Coin Body with Beveled Edges
  const bodyShape = createMintedMedallionShape(1.16);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.065,
    bevelSegments: 5,
    curveSegments: 24,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  medallionGroup.add(bodyMesh);
  disposables.push(bodyGeo);

  // 2. Engraved Inner Concentric Rings (Front & Back Faces)
  const innerRingGeo = new THREE.TorusGeometry(0.84, 0.038, 18, 72);
  const innerRingFront = new THREE.Mesh(innerRingGeo, bodyMat);
  innerRingFront.position.z = 0.165;
  medallionGroup.add(innerRingFront);

  const innerRingBack = new THREE.Mesh(innerRingGeo, bodyMat);
  innerRingBack.position.z = -0.165;
  medallionGroup.add(innerRingBack);
  disposables.push(innerRingGeo);

  // 3. Glowing Holographic Clearcoat Rim Halo Framing the Medallion Perimeter
  const holoRingGeo = new THREE.TorusGeometry(1.24, 0.022, 14, 96);
  const holoRingMesh = new THREE.Mesh(holoRingGeo, holoRimMat);
  medallionGroup.add(holoRingMesh);

  const innerAccentRingGeo = new THREE.TorusGeometry(0.91, 0.012, 10, 72);
  const accentFront = new THREE.Mesh(innerAccentRingGeo, holoRimMat);
  accentFront.position.z = 0.178;
  medallionGroup.add(accentFront);

  const accentBack = new THREE.Mesh(innerAccentRingGeo, holoRimMat);
  accentBack.position.z = -0.178;
  medallionGroup.add(accentBack);
  disposables.push(holoRingGeo, innerAccentRingGeo);

  // 4. Embossed Geometric Crest + Central Faceted Gem (Front & Back)
  const crestShape = createEmbossedCrestShape(0.56, 0.28);
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  crestGeo.center();

  const crestFront = new THREE.Mesh(crestGeo, crestMat);
  crestFront.position.z = 0.185;
  medallionGroup.add(crestFront);

  const crestBack = new THREE.Mesh(crestGeo, crestMat);
  crestBack.position.z = -0.185;
  crestBack.rotation.y = Math.PI;
  medallionGroup.add(crestBack);

  const gemGeo = new THREE.OctahedronGeometry(0.19, 0);
  const gemFront = new THREE.Mesh(gemGeo, holoRimMat);
  gemFront.position.z = 0.245;
  gemFront.scale.set(1, 1, 0.55);
  medallionGroup.add(gemFront);

  const gemBack = new THREE.Mesh(gemGeo, holoRimMat);
  gemBack.position.z = -0.245;
  gemBack.scale.set(1, 1, 0.55);
  medallionGroup.add(gemBack);
  disposables.push(crestGeo, gemGeo);

  // 5. Machined Radial Engraving Ticks on Both Faces + Coin Edge Knurling (InstancedMesh)
  const tickGeo = new THREE.BoxGeometry(0.11, 0.024, 0.025);
  const tickCount = 24; // 12 front + 12 back
  const faceTicks = new THREE.InstancedMesh(tickGeo, crestMat, tickCount);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 0.72;
    // Front
    _dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.175);
    _dummy.rotation.set(0, 0, a);
    _dummy.scale.set(i % 2 === 0 ? 1.2 : 0.75, 1, 1);
    _dummy.updateMatrix();
    faceTicks.setMatrixAt(i, _dummy.matrix);
    // Back
    _dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.175);
    _dummy.updateMatrix();
    faceTicks.setMatrixAt(12 + i, _dummy.matrix);
  }
  faceTicks.instanceMatrix.needsUpdate = true;
  medallionGroup.add(faceTicks);
  disposables.push(tickGeo);

  // 6. Custom GLSL Amber Shield-Ripple Barrier (Pause-on-Loss Visual)
  const shieldGeo = new THREE.SphereGeometry(1.56, 32, 24);
  const shieldMat = createAmberShieldRippleMaterial();
  shieldMat.uniforms.uShieldActive.value = initialPaused ? 1.0 : 0.0;
  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  scene.add(shieldMesh);
  disposables.push(shieldGeo, shieldMat);

  // 7. 3D Golden Spark Particle Burst Pool (Promotion Celebration)
  const sparkCount = isCompactViewport || isSoftwareGl ? 48 : 96;
  const sparkGeo = new THREE.OctahedronGeometry(0.042, 0);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.95,
  });
  const sparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
  sparksMesh.frustumCulled = false;
  scene.add(sparksMesh);
  disposables.push(sparkGeo, sparkMat);

  const sparks: SparkParticle[] = Array.from({ length: sparkCount }, () => ({
    active: false,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    age: 0,
    life: 1.2,
    scale: 0,
    spin: 1,
  }));

  // Hide all sparks initially
  _dummy.scale.setScalar(0);
  _dummy.updateMatrix();
  for (let i = 0; i < sparkCount; i++) {
    sparksMesh.setMatrixAt(i, _dummy.matrix);
  }
  sparksMesh.instanceMatrix.needsUpdate = true;

  // Interactive Rotation, Inertia, Morphing & Effects State
  let targetSpec: TierMaterialSpec = initialSpec;
  let targetTheme: ThemeMode = initialTheme;
  let pausedOnLoss = initialPaused;
  let reducedMotion = initialReducedMotion;
  let isVisible = true;
  let disposed = false;
  let xrayActive = false;

  let rotY = 0.25;
  let rotX = 0.12;
  let velY = 0;
  let velX = 0;
  let promotionSpinBoost = 0;
  let shieldRippleProgress = 1.0;

  let rafId: number | null = null;
  let timeoutId: number | null = null;
  let lastTime = performance.now();
  let elapsed = 0;

  const glCtx = renderer.getContext();
  const isWebGL2 =
    typeof WebGL2RenderingContext !== 'undefined' &&
    glCtx instanceof WebGL2RenderingContext;

  const scheduleNext = (fn: () => void) => {
    if (disposed || !isVisible) return;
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
      if (disposed || !isVisible) {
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
    if (disposed || !isVisible) return;

    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    const morphLerp = 1 - Math.pow(1 - 0.1, dt * 60);
    const motionScale = reducedMotion ? 0.0 : 1.0;

    // 1. Smoothly Morph PBR Material Finish Across Bronze / Silver / Gold Tiers
    _targetCol.setHex(targetTheme === 'dark' ? 0x0b0b13 : 0xf4f6fb);
    bgColor.lerp(_targetCol, morphLerp);
    renderer.toneMappingExposure +=
      ((targetTheme === 'dark' ? 1.15 : 1.08) - renderer.toneMappingExposure) *
      morphLerp;

    _targetCol.setHex(targetSpec.bodyColor);
    bodyMat.color.lerp(_targetCol, morphLerp);
    bodyMat.metalness += (targetSpec.metalness - bodyMat.metalness) * morphLerp;
    bodyMat.roughness += (targetSpec.roughness - bodyMat.roughness) * morphLerp;
    bodyMat.clearcoat += (targetSpec.clearcoat - bodyMat.clearcoat) * morphLerp;
    bodyMat.clearcoatRoughness +=
      (targetSpec.clearcoatRoughness - bodyMat.clearcoatRoughness) * morphLerp;
    bodyMat.iridescence +=
      (targetSpec.iridescence - bodyMat.iridescence) * morphLerp;

    _targetCol.setHex(targetSpec.crestColor);
    crestMat.color.lerp(_targetCol, morphLerp);
    _targetCol.setHex(targetSpec.crestEmissive);
    crestMat.emissive.lerp(_targetCol, morphLerp);
    crestMat.emissiveIntensity +=
      (targetSpec.crestEmissiveIntensity - crestMat.emissiveIntensity) *
      morphLerp;

    _targetCol.setHex(targetSpec.rimColor);
    holoRimMat.color.lerp(_targetCol, morphLerp);
    _targetCol.setHex(targetSpec.rimEmissive);
    holoRimMat.emissive.lerp(_targetCol, morphLerp);
    holoRimMat.emissiveIntensity +=
      (targetSpec.rimEmissiveIntensity - holoRimMat.emissiveIntensity) *
      morphLerp;
    holoRimMat.iridescence +=
      (targetSpec.rimIridescence - holoRimMat.iridescence) * morphLerp;
    holoRimMat.opacity += (targetSpec.rimOpacity - holoRimMat.opacity) * morphLerp;

    _targetCol.setHex(targetSpec.accentLightColor);
    rimLight.color.lerp(_targetCol, morphLerp);
    rimLight.intensity +=
      (targetSpec.accentLightIntensity - rimLight.intensity) * morphLerp;

    if (bloomPass) {
      const targetBloom =
        targetTheme === 'dark'
          ? targetSpec === TIER_SPECS.gold
            ? 0.48
            : 0.32
          : targetSpec === TIER_SPECS.gold
          ? 0.24
          : 0.14;
      bloomPass.strength += (targetBloom - bloomPass.strength) * morphLerp;
    }

    // 2. Smooth 360° Drag Inertia + Idle Turntable Float + Promotion Spin Boost
    rotY += (velY + promotionSpinBoost) * dt;
    rotX += velX * dt;
    rotX = Math.max(-1.15, Math.min(1.15, rotX));

    const inertiaDecay = Math.exp(-4.4 * dt);
    velY *= inertiaDecay;
    velX *= inertiaDecay;
    promotionSpinBoost *= Math.exp(-3.2 * dt);

    if (Math.abs(velY) < 0.01 && Math.abs(promotionSpinBoost) < 0.01 && !reducedMotion) {
      rotY += dt * 0.42;
      // Gently return pitch toward scenic hero angle when idle
      rotX += (0.14 - rotX) * (1 - Math.exp(-1.4 * dt));
    }

    medallionGroup.rotation.y = rotY;
    medallionGroup.rotation.x = rotX;
    medallionGroup.position.y = Math.sin(elapsed * 1.9) * 0.055 * motionScale;

    // 3. Update Custom GLSL Amber Shield-Ripple Uniforms (Pause-on-Loss)
    if (shieldRippleProgress < 1.0) {
      shieldRippleProgress = Math.min(1.0, shieldRippleProgress + dt * 0.85);
    }
    shieldMat.uniforms.uTime.value = elapsed;
    shieldMat.uniforms.uRippleProgress.value = shieldRippleProgress;
    const desiredShield = pausedOnLoss ? 1.0 : 0.0;
    shieldMat.uniforms.uShieldActive.value +=
      (desiredShield - shieldMat.uniforms.uShieldActive.value) * morphLerp;
    shieldMesh.rotation.y = -elapsed * 0.25 * motionScale;

    // 4. Update 3D Golden Spark Burst Particles
    let anySparkUpdated = false;
    for (let i = 0; i < sparkCount; i++) {
      const sp = sparks[i];
      if (!sp.active) continue;
      anySparkUpdated = true;
      sp.age += dt;
      if (sp.age >= sp.life) {
        sp.active = false;
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        sparksMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      const lifeT = sp.age / sp.life;
      sp.pos.addScaledVector(sp.vel, dt);
      sp.vel.multiplyScalar(Math.exp(-2.1 * dt));
      sp.pos.y += dt * 0.18;

      const s = sp.scale * Math.sin(Math.min(1, lifeT) * Math.PI);
      _dummy.position.copy(sp.pos);
      _dummy.rotation.set(sp.age * sp.spin, sp.age * sp.spin * 1.3, 0);
      _dummy.scale.setScalar(Math.max(0.001, s));
      _dummy.updateMatrix();
      sparksMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (anySparkUpdated) {
      sparksMesh.instanceMatrix.needsUpdate = true;
    }

    if (composer && !isSoftwareGl) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    scheduleNext(animate);
  };

  animate();

  return {
    setTier(tier: MedallionTierKind) {
      targetSpec = TIER_SPECS[tier];
    },
    setTheme(theme: ThemeMode) {
      targetTheme = theme;
    },
    setXrayMode(enabled: boolean) {
      if (disposed || xrayActive === enabled) return;
      xrayActive = enabled;
      applyXrayWireframe(medallionGroup, enabled, xrayWireMat, 0x22d3ee);
    },
    setPausedOnLoss(paused: boolean) {
      pausedOnLoss = paused;
    },
    triggerPromotionBurst(isGold: boolean) {
      promotionSpinBoost = isGold ? 6.8 : 4.2;
      sparkMat.color.setHex(isGold ? 0xfde047 : 0x67e8f9);
      const countToSpawn = isGold ? sparkCount : Math.floor(sparkCount * 0.55);

      for (let i = 0; i < countToSpawn; i++) {
        const sp = sparks[i];
        const angle = (i / countToSpawn) * Math.PI * 2 + (i % 5) * 0.13;
        const elev = ((i % 9) - 4) * 0.22;
        const speed = (isGold ? 2.2 : 1.55) + (i % 7) * 0.34;
        sp.active = true;
        sp.age = 0;
        sp.life = (isGold ? 1.45 : 0.95) + (i % 4) * 0.18;
        sp.scale = (isGold ? 1.25 : 0.85) + (i % 3) * 0.3;
        sp.spin = 4 + (i % 5) * 1.4;
        sp.pos.set(Math.cos(angle) * 0.95, Math.sin(angle) * 0.95, (i % 3 - 1) * 0.12);
        sp.vel.set(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          Math.sin(elev) * speed * 0.95
        );
      }
    },
    triggerShieldRipple() {
      shieldRippleProgress = 0.0;
    },
    applyDrag(dx: number, dy: number) {
      const dYaw = dx * 0.011;
      const dPitch = dy * 0.009;
      rotY += dYaw;
      rotX = Math.max(-1.15, Math.min(1.15, rotX + dPitch));
      velY = Math.max(-9, Math.min(9, velY * 0.35 + dYaw * 24));
      velX = Math.max(-6, Math.min(6, velX * 0.35 + dPitch * 22));
    },
    setVisible(visible: boolean) {
      if (isVisible === visible) return;
      isVisible = visible;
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
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
    },
    resize(width: number, height: number) {
      if (disposed || width <= 0 || height <= 0) return;
      const safeW = Math.max(140, Math.floor(width));
      const safeH = Math.max(140, Math.floor(height));
      camera.aspect = safeW / safeH;
      camera.position.z = safeW / safeH < 1.0 ? 5.15 : 4.4;
      camera.updateProjectionMatrix();
      renderer.setSize(safeW, safeH, false);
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

      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      if (composer) composer.dispose();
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
