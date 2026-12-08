import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  applyXrayWireframe,
  createXrayWireframeMaterial,
} from '@/lib/xray-wireframe';

export interface DelhiHubLandmark {
  id: 'india-gate' | 'qutub-minar' | 'lotus-temple' | 'market-hub';
  name: string;
  coords: string;
  module: string;
  /** World X position on the 3D New Delhi topography grid */
  x: number;
  /** World Z position on the 3D New Delhi topography grid */
  z: number;
  /** Ideal isometric orbit angle (radians) to showcase this monument */
  focusYaw: number;
}

export const DELHI_HUB_LANDMARKS: DelhiHubLandmark[] = [
  {
    id: 'india-gate',
    name: 'India Gate',
    coords: '28.6129° N, 77.2295° E',
    module: 'Module 01 · Diplomatic Rhetoric & Cultural Briefing',
    x: 0.42,
    z: -0.28,
    focusYaw: -0.45,
  },
  {
    id: 'qutub-minar',
    name: 'Qutub Minar',
    coords: '28.5245° N, 77.1855° E',
    module: 'Module 02 · Architectural Heritage & Case Synthesis',
    x: -1.42,
    z: 0.96,
    focusYaw: 0.55,
  },
  {
    id: 'lotus-temple',
    name: 'Lotus Temple',
    coords: '28.5535° N, 77.2588° E',
    module: 'Module 03 · Sanctuary Presence & Leadership Lab',
    x: 1.44,
    z: 0.92,
    focusYaw: -0.95,
  },
  {
    id: 'market-hub',
    name: 'Connaught Place',
    coords: '28.6315° N, 77.2167° E',
    module: 'Module 04 · Live Market Negotiation Challenge',
    x: -0.88,
    z: -1.16,
    focusYaw: 0.25,
  },
];

export interface LandmarkHoverPayload {
  id: DelhiHubLandmark['id'];
  /** Horizontal projection percentage [0..100] inside the canvas container */
  xPct: number;
  /** Vertical projection percentage [0..100] inside the canvas container */
  yPct: number;
}

export interface DelhiHubController {
  resize: (width: number, height: number) => void;
  setVisible: (visible: boolean) => void;
  focusLandmark: (id: DelhiHubLandmark['id']) => void;
  setPointer: (nx: number, ny: number) => void;
  setHoverPointer: (ndcX: number, ndcY: number) => void;
  clearHover: () => void;
  applyDrag: (dx: number, dy: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setXrayMode: (enabled: boolean) => void;
  dispose: () => void;
}

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugExt) return false;
    const rendererStr = String(
      gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? ''
    );
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );
  } catch {
    return false;
  }
}

/**
 * Procedural New Delhi Ridge / Yamuna basin terrain elevation.
 * Smoothly flattens pads beneath the four architectural landmarks so plinths sit flush.
 */
function sampleTerrainElevation(x: number, z: number): number {
  const ridgeA =
    Math.sin(x * 0.95 + 0.5) * Math.cos(z * 0.85 - 0.3) * 0.22 +
    Math.sin((x - z) * 0.72) * 0.14;
  const ridgeB = Math.cos(x * 1.85 + z * 1.45) * 0.055;
  const aravalliLift =
    Math.exp(-((x + 1.55) * (x + 1.55) + (z - 1.05) * (z - 1.05)) * 0.38) *
    0.26;
  const yamunaDip =
    -Math.exp(-((x - 1.9) * (x - 1.9) + (z + 1.1) * (z + 1.1)) * 0.45) * 0.14;

  let h = ridgeA + ridgeB + aravalliLift + yamunaDip + 0.12;

  // Flatten local foundation pad under each monument
  for (const lm of DELHI_HUB_LANDMARKS) {
    const dx = x - lm.x;
    const dz = z - lm.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < 0.42) {
      const t = Math.max(0, Math.min(1, d2 / 0.42));
      const smooth = t * t * (3 - 2 * t);
      const padH = lm.id === 'qutub-minar' ? 0.22 : 0.1;
      h = padH * (1 - smooth) + h * smooth;
    }
  }

  return h;
}

// ---------- Custom GLSL: Obsidian Topographic Grid + Gold Elevation Contours ----------
const TERRAIN_VERTEX_SHADER = /* glsl */ `
  precision mediump float;
  varying vec3 vWorldLocal;
  varying float vElev;

  void main() {
    vWorldLocal = position;
    vElev = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform vec2 uFocusXZ;
  uniform float uFocusPulse;

  varying vec3 vWorldLocal;
  varying float vElev;

  void main() {
    float radial = length(vWorldLocal.xz);
    float edgeMask = 1.0 - smoothstep(2.65, 3.35, radial);
    if (edgeMask <= 0.005) discard;

    // Obsidian topographic base shaded subtly by elevation
    vec3 obsidianLow = vec3(0.025, 0.031, 0.070);
    vec3 obsidianHigh = vec3(0.068, 0.075, 0.145);
    float elevNorm = clamp((vElev + 0.18) / 0.62, 0.0, 1.0);
    vec3 col = mix(obsidianLow, obsidianHigh, elevNorm);

    // Subtle precision coordinate grid (major + minor)
    vec2 gridMajor = abs(fract(vWorldLocal.xz * 1.0 - 0.5) - 0.5);
    float majorLine = 1.0 - smoothstep(0.012, 0.032, min(gridMajor.x, gridMajor.y));

    vec2 gridMinor = abs(fract(vWorldLocal.xz * 4.0 - 0.5) - 0.5);
    float minorLine = 1.0 - smoothstep(0.018, 0.055, min(gridMinor.x, gridMinor.y));

    col += vec3(0.11, 0.16, 0.30) * minorLine * 0.26;
    col += vec3(0.28, 0.30, 0.48) * majorLine * 0.36;

    // Gold / Amber Topographic Elevation Contours
    float contourPhase = vElev * 15.0;
    float contourDist = abs(fract(contourPhase - 0.5) - 0.5);
    float minorContour = 1.0 - smoothstep(0.025, 0.085, contourDist);

    float majorContourPhase = vElev * 5.0;
    float majorContourDist = abs(fract(majorContourPhase - 0.5) - 0.5);
    float majorContour = 1.0 - smoothstep(0.018, 0.065, majorContourDist);

    vec3 amberSoft = vec3(0.85, 0.52, 0.08);
    vec3 goldBright = vec3(1.0, 0.80, 0.30);

    col += amberSoft * minorContour * 0.38;
    col += goldBright * majorContour * 0.72;

    // Gentle expanding sonar contour ring around active / hovered landmark
    float dFocus = length(vWorldLocal.xz - uFocusXZ);
    float focusGlow = exp(-dFocus * dFocus * 2.4) * (0.28 + 0.18 * uFocusPulse);
    float radarRing = 1.0 - smoothstep(0.02, 0.07, abs(dFocus - fract(uTime * 0.38) * 1.15));
    col += vec3(1.0, 0.74, 0.22) * (focusGlow + radarRing * 0.35 * (1.0 - smoothstep(0.0, 1.15, dFocus)));

    // Subtle outer circular compass rim accent
    float outerRing = 1.0 - smoothstep(0.015, 0.05, abs(radial - 2.98));
    col += vec3(0.95, 0.68, 0.18) * outerRing * 0.55;

    gl_FragColor = vec4(col, edgeMask * 0.96);
  }
`;

// ---------- Custom GLSL: Animated Glowing Light-Arc Trajectory Shader ----------
const ARC_VERTEX_SHADER = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform float uHighlight;
  uniform float uPhaseOffset;

  varying vec2 vUv;

  void main() {
    // Taper softly at endpoints
    float endFade = smoothstep(0.0, 0.09, vUv.x) * (1.0 - smoothstep(0.91, 1.0, vUv.x));

    // Dual-speed flowing golden light packets along the TubeGeometry
    float speed = mix(0.32, 0.68, uHighlight);
    float flowA = fract(vUv.x * 2.2 - uTime * speed + uPhaseOffset);
    float pulseA = smoothstep(0.55, 0.96, flowA) * (1.0 - smoothstep(0.96, 1.0, flowA));

    float flowB = fract(vUv.x * 5.0 - uTime * (speed * 1.35) + uPhaseOffset * 2.1);
    float dashB = smoothstep(0.45, 0.85, flowB);

    // Core intensity across tube circumference
    float radialCore = 1.0 - abs(vUv.y - 0.5) * 1.65;
    radialCore = clamp(radialCore, 0.25, 1.0);

    vec3 baseGold = vec3(0.86, 0.52, 0.10);
    vec3 highlightGold = vec3(1.18, 0.88, 0.36);
    vec3 hotCore = vec3(1.35, 1.15, 0.72);

    vec3 col = mix(baseGold, highlightGold, uHighlight);
    col = mix(col, hotCore, pulseA * (0.65 + 0.35 * uHighlight));

    float baseAlpha = mix(0.24, 0.72, uHighlight);
    float pulseAlpha = pulseA * mix(0.55, 0.95, uHighlight) + dashB * 0.22;
    float alpha = clamp((baseAlpha + pulseAlpha) * endFade * radialCore, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

interface LandmarkRuntime {
  meta: DelhiHubLandmark;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  beaconGroup: THREE.Group;
  beaconRing: THREE.Mesh;
  beaconCore: THREE.Mesh;
  wireMaterial: THREE.LineBasicMaterial;
  glassMaterial: THREE.MeshPhysicalMaterial;
  topLocalY: number;
  highlightFactor: number;
}

interface ArcRuntime {
  fromId: DelhiHubLandmark['id'];
  toId: DelhiHubLandmark['id'];
  material: THREE.ShaderMaterial;
  highlight: number;
}

function addGlassWithWireframe(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  glassMat: THREE.Material,
  wireMat: THREE.LineBasicMaterial,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  disposables: THREE.BufferGeometry[],
  edgeThreshold = 18
) {
  const mesh = new THREE.Mesh(geometry, glassMat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(mesh);

  const edgesGeo = new THREE.EdgesGeometry(geometry, edgeThreshold);
  const lines = new THREE.LineSegments(edgesGeo, wireMat);
  lines.position.copy(mesh.position);
  lines.rotation.copy(mesh.rotation);
  parent.add(lines);

  disposables.push(geometry, edgesGeo);
}

/** 1. India Gate: Monumental triumphal arch + stepped attic cornice + eternal flame */
function buildIndiaGate(
  parent: THREE.Group,
  glassMat: THREE.Material,
  wireMat: THREE.LineBasicMaterial,
  flameMat: THREE.Material,
  disposables: THREE.BufferGeometry[]
): number {
  // Base stepped plinth
  addGlassWithWireframe(
    parent,
    new THREE.BoxGeometry(0.66, 0.08, 0.36),
    glassMat,
    wireMat,
    [0, 0.04, 0],
    [0, 0, 0],
    disposables
  );

  // Left & Right triumphal piers
  addGlassWithWireframe(
    parent,
    new THREE.BoxGeometry(0.17, 0.56, 0.24),
    glassMat,
    wireMat,
    [-0.19, 0.36, 0],
    [0, 0, 0],
    disposables
  );
  addGlassWithWireframe(
    parent,
    new THREE.BoxGeometry(0.17, 0.56, 0.24),
    glassMat,
    wireMat,
    [0.19, 0.36, 0],
    [0, 0, 0],
    disposables
  );

  // Upper arch lintel & entablature
  addGlassWithWireframe(
    parent,
    new THREE.BoxGeometry(0.58, 0.16, 0.26),
    glassMat,
    wireMat,
    [0, 0.72, 0],
    [0, 0, 0],
    disposables
  );

  // Stepped classical cornice & attic crown
  addGlassWithWireframe(
    parent,
    new THREE.BoxGeometry(0.64, 0.06, 0.3),
    glassMat,
    wireMat,
    [0, 0.83, 0],
    [0, 0, 0],
    disposables
  );
  addGlassWithWireframe(
    parent,
    new THREE.BoxGeometry(0.46, 0.09, 0.22),
    glassMat,
    wireMat,
    [0, 0.905, 0],
    [0, 0, 0],
    disposables
  );

  // Inner curved arch rib (half-torus spanning the portal)
  const archRibGeo = new THREE.TorusGeometry(0.105, 0.014, 6, 16, Math.PI);
  const archRib = new THREE.Mesh(archRibGeo, flameMat);
  archRib.position.set(0, 0.52, 0);
  parent.add(archRib);
  disposables.push(archRibGeo);

  // Glowing Amar Jawan Jyoti eternal flame inside the arch
  const flameGeo = new THREE.OctahedronGeometry(0.048, 0);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.scale.set(0.7, 1.5, 0.7);
  flame.position.set(0, 0.19, 0);
  parent.add(flame);
  disposables.push(flameGeo);

  return 1.05;
}

/** 2. Qutub Minar: 5-storey tapering fluted sandstone/glass spire with projecting balconies */
function buildQutubMinar(
  parent: THREE.Group,
  glassMat: THREE.Material,
  wireMat: THREE.LineBasicMaterial,
  flameMat: THREE.Material,
  disposables: THREE.BufferGeometry[]
): number {
  // Base octagonal plinth
  addGlassWithWireframe(
    parent,
    new THREE.CylinderGeometry(0.32, 0.36, 0.08, 8),
    glassMat,
    wireMat,
    [0, 0.04, 0],
    [0, 0, 0],
    disposables
  );

  const storeys: Array<{ rBot: number; rTop: number; h: number }> = [
    { rBot: 0.21, rTop: 0.178, h: 0.34 },
    { rBot: 0.172, rTop: 0.145, h: 0.26 },
    { rBot: 0.14, rTop: 0.116, h: 0.22 },
    { rBot: 0.112, rTop: 0.092, h: 0.18 },
    { rBot: 0.088, rTop: 0.068, h: 0.15 },
  ];

  let yCursor = 0.08;
  storeys.forEach((tier, idx) => {
    addGlassWithWireframe(
      parent,
      new THREE.CylinderGeometry(tier.rTop, tier.rBot, tier.h, 12),
      glassMat,
      wireMat,
      [0, yCursor + tier.h * 0.5, 0],
      [0, 0, 0],
      disposables,
      20
    );
    yCursor += tier.h;

    // Projecting carved balcony ring between storeys
    if (idx < storeys.length - 1) {
      const balconyGeo = new THREE.CylinderGeometry(
        tier.rTop + 0.042,
        tier.rTop + 0.018,
        0.035,
        12
      );
      addGlassWithWireframe(
        parent,
        balconyGeo,
        glassMat,
        wireMat,
        [0, yCursor, 0],
        [0, 0, 0],
        disposables,
        20
      );
    }
  });

  // Crown finial spire
  const finialGeo = new THREE.ConeGeometry(0.055, 0.14, 8);
  const finial = new THREE.Mesh(finialGeo, flameMat);
  finial.position.set(0, yCursor + 0.07, 0);
  parent.add(finial);
  disposables.push(finialGeo);

  return yCursor + 0.22;
}

/** 3. Lotus Temple: 3-tier blooming sculptural translucent glass & gold wireframe petals */
function buildLotusTemple(
  parent: THREE.Group,
  glassMat: THREE.Material,
  wireMat: THREE.LineBasicMaterial,
  flameMat: THREE.Material,
  disposables: THREE.BufferGeometry[]
): number {
  // Reflecting pool polygonal dais
  addGlassWithWireframe(
    parent,
    new THREE.CylinderGeometry(0.46, 0.5, 0.07, 9),
    glassMat,
    wireMat,
    [0, 0.035, 0],
    [0, 0, 0],
    disposables
  );

  // Reusable sculpted lotus petal shape (ExtrudeGeometry)
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.11, 0.14, 0.055, 0.34);
  petalShape.quadraticCurveTo(0, 0.44, 0, 0.46);
  petalShape.quadraticCurveTo(0, 0.44, -0.055, 0.34);
  petalShape.quadraticCurveTo(-0.11, 0.14, 0, 0);

  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.018,
    bevelEnabled: false,
    curveSegments: 8,
  });
  petalGeo.translate(0, 0, -0.009);
  const petalEdgesGeo = new THREE.EdgesGeometry(petalGeo, 22);
  disposables.push(petalGeo, petalEdgesGeo);

  const tiers: Array<{
    count: number;
    radius: number;
    tiltX: number;
    scale: number;
    phase: number;
  }> = [
    { count: 9, radius: 0.26, tiltX: -0.78, scale: 0.78, phase: 0 },
    { count: 9, radius: 0.18, tiltX: -0.44, scale: 1.05, phase: Math.PI / 9 },
    { count: 9, radius: 0.11, tiltX: -0.18, scale: 1.22, phase: 0 },
  ];

  for (const tier of tiers) {
    for (let i = 0; i < tier.count; i++) {
      const angle = (i / tier.count) * Math.PI * 2 + tier.phase;
      const pivot = new THREE.Group();
      pivot.position.set(
        Math.cos(angle) * tier.radius,
        0.07,
        Math.sin(angle) * tier.radius
      );
      pivot.rotation.y = -angle + Math.PI * 0.5;

      const bladeGroup = new THREE.Group();
      bladeGroup.rotation.x = tier.tiltX;
      bladeGroup.scale.setScalar(tier.scale);

      const mesh = new THREE.Mesh(petalGeo, glassMat);
      const lines = new THREE.LineSegments(petalEdgesGeo, wireMat);
      bladeGroup.add(mesh, lines);
      pivot.add(bladeGroup);
      parent.add(pivot);
    }
  }

  // Luminous central sanctuary core inside the petals
  const coreGeo = new THREE.OctahedronGeometry(0.11, 1);
  const core = new THREE.Mesh(coreGeo, flameMat);
  core.position.set(0, 0.3, 0);
  parent.add(core);
  disposables.push(coreGeo);

  return 0.78;
}

/** 4. Connaught Place · Market Hub: Concentric Georgian colonnaded rotunda arcade */
function buildConnaughtPlace(
  parent: THREE.Group,
  glassMat: THREE.Material,
  wireMat: THREE.LineBasicMaterial,
  flameMat: THREE.Material,
  disposables: THREE.BufferGeometry[]
): number {
  // Circular terraced plaza plinth
  addGlassWithWireframe(
    parent,
    new THREE.CylinderGeometry(0.48, 0.52, 0.06, 24),
    glassMat,
    wireMat,
    [0, 0.03, 0],
    [0, 0, 0],
    disposables,
    24
  );

  // Outer colonnaded ring roof & base (concentric torus rings)
  const outerRingGeo = new THREE.TorusGeometry(0.39, 0.042, 6, 24);
  const outerRingMesh = new THREE.Mesh(outerRingGeo, glassMat);
  outerRingMesh.rotation.x = Math.PI / 2;
  outerRingMesh.position.y = 0.27;
  parent.add(outerRingMesh);

  const outerEdgesGeo = new THREE.EdgesGeometry(outerRingGeo, 20);
  const outerLines = new THREE.LineSegments(outerEdgesGeo, wireMat);
  outerLines.rotation.copy(outerRingMesh.rotation);
  outerLines.position.copy(outerRingMesh.position);
  parent.add(outerLines);
  disposables.push(outerRingGeo, outerEdgesGeo);

  // 12 radial Georgian colonnade pillars around the outer circle
  const pillarGeo = new THREE.BoxGeometry(0.042, 0.21, 0.072);
  const pillarEdges = new THREE.EdgesGeometry(pillarGeo, 18);
  disposables.push(pillarGeo, pillarEdges);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const mesh = new THREE.Mesh(pillarGeo, glassMat);
    mesh.position.set(Math.cos(a) * 0.39, 0.165, Math.sin(a) * 0.39);
    mesh.rotation.y = -a;
    parent.add(mesh);

    const lines = new THREE.LineSegments(pillarEdges, wireMat);
    lines.position.copy(mesh.position);
    lines.rotation.copy(mesh.rotation);
    parent.add(lines);
  }

  // Inner rotunda market pavilion
  addGlassWithWireframe(
    parent,
    new THREE.CylinderGeometry(0.18, 0.2, 0.22, 16),
    glassMat,
    wireMat,
    [0, 0.17, 0],
    [0, 0, 0],
    disposables,
    22
  );

  // Glowing central flagship amphitheatre dome & spire
  const domeGeo = new THREE.SphereGeometry(
    0.15,
    16,
    10,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.55
  );
  const dome = new THREE.Mesh(domeGeo, flameMat);
  dome.position.y = 0.27;
  parent.add(dome);
  disposables.push(domeGeo);

  return 0.62;
}

const CIRCUIT_ARCS: Array<[DelhiHubLandmark['id'], DelhiHubLandmark['id']]> = [
  ['india-gate', 'qutub-minar'],
  ['india-gate', 'lotus-temple'],
  ['india-gate', 'market-hub'],
  ['qutub-minar', 'lotus-temple'],
  ['market-hub', 'qutub-minar'],
];

export function mountDelhiHubWireframe(
  container: HTMLElement,
  initialLandmarkId: DelhiHubLandmark['id'],
  initialReducedMotion: boolean,
  onHoverChange?: (hover: LandmarkHoverPayload | null) => void,
  onContextLost?: () => void
): DelhiHubController {
  const disposablesGeo: THREE.BufferGeometry[] = [];
  const disposablesMat: THREE.Material[] = [];

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070814);

  const initialWidth = Math.max(container.clientWidth, 300);
  const initialHeight = Math.max(container.clientHeight, 260);

  // Isometric-inspired low-FOV architectural stage camera
  const camera = new THREE.PerspectiveCamera(
    34,
    initialWidth / initialHeight,
    0.1,
    60
  );
  camera.position.set(0.0, 4.15, 5.55);
  camera.lookAt(0, 0.28, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const isSoftwareGl = detectSoftwareWebGL(renderer);
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    if (disposed) return;
    isVisible = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  // Procedural studio environment for crisp architectural glass reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envTarget.texture;
  scene.environmentIntensity = isSoftwareGl ? 0.55 : 0.95;

  // Post-processing selective bloom on hardware GPU
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    composer.setSize(initialWidth, initialHeight);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(initialWidth, initialHeight),
      0.42,
      0.52,
      0.78
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  // Architectural Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xc7d2fe, 0.5);
  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
  keyLight.position.set(4.5, 6.5, 4.2);
  const rimLight = new THREE.PointLight(0x6366f1, 2.2, 16);
  rimLight.position.set(-4.5, 3.0, -4.0);
  const goldAccentLight = new THREE.PointLight(0xf59e0b, 2.0, 14);
  goldAccentLight.position.set(2.4, 2.2, 2.8);
  scene.add(ambientLight, keyLight, rimLight, goldAccentLight);

  const xrayWireMat = createXrayWireframeMaterial({
    opacity: 0.9,
    emissiveIntensity: 1.65,
  });
  disposablesMat.push(xrayWireMat);

  // Root architectural diorama group (rotates smoothly on drag / landmark focus)
  const stageRoot = new THREE.Group();
  stageRoot.position.y = -0.15;
  scene.add(stageRoot);

  // 1. Dark Obsidian Topographic Grid Terrain with Gold Elevation Contours
  const terrainGeo = new THREE.PlaneGeometry(6.8, 6.8, 56, 56);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, sampleTerrainElevation(x, z));
  }
  terrainGeo.computeVertexNormals();
  disposablesGeo.push(terrainGeo);

  const terrainMat = new THREE.ShaderMaterial({
    precision: 'mediump',
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uFocusXZ: { value: new THREE.Vector2(0.42, -0.28) },
      uFocusPulse: { value: 0 },
    },
    vertexShader: TERRAIN_VERTEX_SHADER,
    fragmentShader: TERRAIN_FRAGMENT_SHADER,
  });
  disposablesMat.push(terrainMat);

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  stageRoot.add(terrainMesh);

  // Architectural Compass Perimeter Ring around the Topography Plate
  const compassRingGeo = new THREE.RingGeometry(3.04, 3.09, 96);
  compassRingGeo.rotateX(-Math.PI / 2);
  const compassRingMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const compassRing = new THREE.Mesh(compassRingGeo, compassRingMat);
  compassRing.position.y = 0.04;
  stageRoot.add(compassRing);
  disposablesGeo.push(compassRingGeo);
  disposablesMat.push(compassRingMat);

  // Shared emissive beacon / flame material
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.55,
    roughness: 0.2,
    metalness: 0.4,
  });
  disposablesMat.push(warmGlowMat);

  // Shared beacon & hit geometries
  const beaconCoreGeo = new THREE.OctahedronGeometry(0.055, 0);
  const beaconRingGeo = new THREE.RingGeometry(0.08, 0.115, 24);
  beaconRingGeo.rotateX(-Math.PI / 2);
  const hitCylinderGeo = new THREE.CylinderGeometry(0.56, 0.56, 1.48, 12);
  disposablesGeo.push(beaconCoreGeo, beaconRingGeo, hitCylinderGeo);

  // 2. Build all 4 Stylized Precision Wireframe + Translucent Glass Landmarks
  const landmarks: LandmarkRuntime[] = [];
  const hitMeshes: THREE.Object3D[] = [];
  const landmarkMap = new Map<DelhiHubLandmark['id'], LandmarkRuntime>();

  for (const meta of DELHI_HUB_LANDMARKS) {
    const baseY = sampleTerrainElevation(meta.x, meta.z);
    const group = new THREE.Group();
    group.position.set(meta.x, baseY, meta.z);

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e2547,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.14,
      metalness: isSoftwareGl ? 0.32 : 0.14,
      roughness: 0.16,
      transmission: isSoftwareGl ? 0 : 0.42,
      ior: 1.45,
      thickness: 0.35,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: isSoftwareGl ? 0.62 : 0.86,
    });
    const wireMaterial = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.72,
    });
    disposablesMat.push(glassMaterial, wireMaterial);

    let topLocalY = 0.85;
    if (meta.id === 'india-gate') {
      topLocalY = buildIndiaGate(
        group,
        glassMaterial,
        wireMaterial,
        warmGlowMat,
        disposablesGeo
      );
    } else if (meta.id === 'qutub-minar') {
      topLocalY = buildQutubMinar(
        group,
        glassMaterial,
        wireMaterial,
        warmGlowMat,
        disposablesGeo
      );
    } else if (meta.id === 'lotus-temple') {
      topLocalY = buildLotusTemple(
        group,
        glassMaterial,
        wireMaterial,
        warmGlowMat,
        disposablesGeo
      );
    } else {
      topLocalY = buildConnaughtPlace(
        group,
        glassMaterial,
        wireMaterial,
        warmGlowMat,
        disposablesGeo
      );
    }

    // Floating Coordinate Pin Beacon directly above the landmark silhouette
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0, topLocalY + 0.18, 0);

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.35,
      roughness: 0.18,
      metalness: 0.5,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    disposablesMat.push(beaconMat, ringMat);

    const beaconCore = new THREE.Mesh(beaconCoreGeo, beaconMat);
    const beaconRing = new THREE.Mesh(beaconRingGeo, ringMat);
    beaconGroup.add(beaconCore, beaconRing);
    group.add(beaconGroup);

    // Invisible generous hit-volume for smooth desktop Raycaster hovering
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    disposablesMat.push(hitMat);
    const hitMesh = new THREE.Mesh(hitCylinderGeo, hitMat);
    hitMesh.position.set(0, 0.72, 0);
    hitMesh.userData = { landmarkId: meta.id };
    group.add(hitMesh);
    hitMeshes.push(hitMesh);

    stageRoot.add(group);

    const runtime: LandmarkRuntime = {
      meta,
      group,
      hitMesh,
      beaconGroup,
      beaconRing,
      beaconCore,
      wireMaterial,
      glassMaterial,
      topLocalY: topLocalY + 0.22,
      highlightFactor: meta.id === initialLandmarkId ? 1 : 0,
    };
    landmarks.push(runtime);
    landmarkMap.set(meta.id, runtime);
  }

  // 3. Animated Glowing Light-Arc Trajectories (TubeGeometry + GLSL Dash Shader)
  const arcs: ArcRuntime[] = [];
  CIRCUIT_ARCS.forEach(([fromId, toId], idx) => {
    const a = landmarkMap.get(fromId);
    const b = landmarkMap.get(toId);
    if (!a || !b) return;

    const start = new THREE.Vector3(
      a.meta.x,
      a.group.position.y + a.topLocalY - 0.1,
      a.meta.z
    );
    const end = new THREE.Vector3(
      b.meta.x,
      b.group.position.y + b.topLocalY - 0.1,
      b.meta.z
    );
    const dist = start.distanceTo(end);
    const mid = start
      .clone()
      .add(end)
      .multiplyScalar(0.5);
    mid.y += Math.max(0.65, dist * 0.34);

    const curve = new THREE.CatmullRomCurve3([start, mid, end]);
    const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.016, 6, false);
    disposablesGeo.push(tubeGeo);

    const arcMat = new THREE.ShaderMaterial({
      precision: 'mediump',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uHighlight: { value: 0 },
        uPhaseOffset: { value: idx * 0.27 },
      },
      vertexShader: ARC_VERTEX_SHADER,
      fragmentShader: ARC_FRAGMENT_SHADER,
    });
    disposablesMat.push(arcMat);

    const arcMesh = new THREE.Mesh(tubeGeo, arcMat);
    stageRoot.add(arcMesh);

    arcs.push({
      fromId,
      toId,
      material: arcMat,
      highlight: 0,
    });
  });

  // 4. Interaction, Raycasting & Animation State
  const raycaster = new THREE.Raycaster();
  const hoverNdc = new THREE.Vector2(99, 99);
  const projVec = new THREE.Vector3();

  let activeLandmarkId: DelhiHubLandmark['id'] = initialLandmarkId;
  let hoveredLandmarkId: DelhiHubLandmark['id'] | null = null;
  let lastEmittedKey = '';

  const initialMeta =
    DELHI_HUB_LANDMARKS.find((l) => l.id === initialLandmarkId) ??
    DELHI_HUB_LANDMARKS[0];

  let targetYaw = initialMeta.focusYaw;
  let currentYaw = initialMeta.focusYaw;
  let yawVelocity = 0;

  let targetPitch = 0;
  let currentPitch = 0;

  let pointerX = 0;
  let pointerY = 0;
  let reducedMotion = initialReducedMotion;
  let isVisible = true;
  let disposed = false;
  let xrayActive = false;
  let rafId = 0;
  let lastTimestamp = performance.now();
  let elapsed = 0;

  let hasActiveHoverPointer = false;

  const focusXZTarget = new THREE.Vector2(initialMeta.x, initialMeta.z);
  const focusXZCurrent = new THREE.Vector2(initialMeta.x, initialMeta.z);

  // Software GL pacing
  const glCtx = isSoftwareGl ? renderer.getContext() : null;
  const gl2Ctx =
    glCtx && typeof WebGL2RenderingContext !== 'undefined' && glCtx instanceof WebGL2RenderingContext
      ? glCtx
      : null;
  let pendingSync: WebGLSync | null = null;
  let lastSwDrawMs = 0;

  const emitHoverProjection = (id: DelhiHubLandmark['id'] | null) => {
    if (!onHoverChange) return;
    if (!id) {
      if (lastEmittedKey !== '') {
        lastEmittedKey = '';
        onHoverChange(null);
      }
      return;
    }
    const lm = landmarkMap.get(id);
    if (!lm) return;

    projVec.set(0, lm.topLocalY + 0.14, 0);
    lm.group.localToWorld(projVec);
    projVec.project(camera);

    const xPct = Math.max(12, Math.min(88, (projVec.x * 0.5 + 0.5) * 100));
    const yPct = Math.max(14, Math.min(80, (-projVec.y * 0.5 + 0.5) * 100));

    const roundedKey = `${id}:${Math.round(xPct * 2)}:${Math.round(yPct * 2)}`;
    if (roundedKey !== lastEmittedKey) {
      lastEmittedKey = roundedKey;
      onHoverChange({ id, xPct, yPct });
    }
  };

  const evaluateRaycast = () => {
    if (!hasActiveHoverPointer) {
      if (hoveredLandmarkId !== null) {
        hoveredLandmarkId = null;
        emitHoverProjection(null);
      }
      return;
    }

    raycaster.setFromCamera(hoverNdc, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    if (hits.length > 0) {
      const hitId = hits[0].object.userData?.landmarkId as
        | DelhiHubLandmark['id']
        | undefined;
      if (hitId) {
        hoveredLandmarkId = hitId;
        emitHoverProjection(hitId);
        return;
      }
    }

    if (hoveredLandmarkId !== null) {
      hoveredLandmarkId = null;
      emitHoverProjection(null);
    }
  };

  const renderFrame = (now: number) => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(renderFrame);

    if (!isVisible) {
      lastTimestamp = now;
      return;
    }

    if (isSoftwareGl) {
      if (now - lastSwDrawMs < 78) return;
      if (gl2Ctx && pendingSync) {
        const status = gl2Ctx.clientWaitSync(pendingSync, 0, 0);
        if (status === gl2Ctx.TIMEOUT_EXPIRED) return;
        gl2Ctx.deleteSync(pendingSync);
        pendingSync = null;
      }
      lastSwDrawMs = now;
    }

    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;
    elapsed += reducedMotion ? 0 : dt;

    // Smooth inertia + gentle showcase turntable orbit
    if (!reducedMotion && !hasActiveHoverPointer) {
      targetYaw += dt * 0.075;
    }
    targetYaw += yawVelocity;
    yawVelocity *= Math.pow(0.06, dt);

    const smooth = 1 - Math.exp(-7.5 * dt);
    currentYaw += (targetYaw - currentYaw) * smooth;
    currentPitch += (targetPitch - currentPitch) * smooth;

    const parallaxFactor = reducedMotion ? 0 : 1;
    stageRoot.rotation.y = currentYaw + pointerX * 0.14 * parallaxFactor;
    stageRoot.rotation.x = THREE.MathUtils.clamp(
      currentPitch + pointerY * 0.08 * parallaxFactor,
      -0.22,
      0.22
    );
    stageRoot.updateMatrixWorld(true);

    // Run desktop hover raycast after transforms update
    evaluateRaycast();

    // Determine primary highlighted landmark (hovered takes priority over selected)
    const primaryId = hoveredLandmarkId ?? activeLandmarkId;
    const primaryLm = landmarkMap.get(primaryId);
    if (primaryLm) {
      focusXZTarget.set(primaryLm.meta.x, primaryLm.meta.z);
    }
    focusXZCurrent.lerp(focusXZTarget, 1 - Math.exp(-8 * dt));

    terrainMat.uniforms.uTime.value = elapsed;
    terrainMat.uniforms.uFocusXZ.value.copy(focusXZCurrent);
    terrainMat.uniforms.uFocusPulse.value = hoveredLandmarkId ? 1.0 : 0.35;

    // Update landmark glows, beacons, and wireframe highlights
    const highlightLerp = 1 - Math.exp(-10 * dt);
    for (const lm of landmarks) {
      const isPrimary = lm.meta.id === primaryId;
      const isHovered = lm.meta.id === hoveredLandmarkId;
      const targetHL = isHovered ? 1.0 : isPrimary ? 0.72 : 0.0;
      lm.highlightFactor += (targetHL - lm.highlightFactor) * highlightLerp;

      lm.wireMaterial.opacity = xrayActive
        ? 0.72 + lm.highlightFactor * 0.28
        : 0.48 + lm.highlightFactor * 0.52;
      lm.wireMaterial.color.setHex(
        xrayActive
          ? lm.highlightFactor > 0.55
            ? 0x67e8f9
            : 0x22d3ee
          : lm.highlightFactor > 0.55
            ? 0xfde68a
            : 0xf59e0b
      );
      lm.glassMaterial.emissiveIntensity = 0.1 + lm.highlightFactor * 0.52;

      const bob = reducedMotion
        ? 0
        : Math.sin(elapsed * 2.8 + lm.meta.x * 2.0) * 0.04;
      lm.beaconGroup.position.y = lm.topLocalY + 0.12 + bob;
      lm.beaconCore.rotation.y = elapsed * (1.2 + lm.highlightFactor * 1.4);

      const pulseScale =
        1.0 +
        lm.highlightFactor * 0.45 +
        (reducedMotion ? 0 : Math.sin(elapsed * 3.6 + lm.meta.z) * 0.12);
      lm.beaconRing.scale.setScalar(pulseScale);
      const ringMat = lm.beaconRing.material as THREE.MeshBasicMaterial;
      ringMat.opacity = 0.32 + lm.highlightFactor * 0.65;
    }

    // Update animated glowing TubeGeometry arcs — highlight every arc touching primaryId
    for (const arc of arcs) {
      const touchesPrimary =
        arc.fromId === primaryId || arc.toId === primaryId;
      const targetArcHL = touchesPrimary
        ? hoveredLandmarkId
          ? 1.0
          : 0.72
        : 0.0;
      arc.highlight += (targetArcHL - arc.highlight) * highlightLerp;
      arc.material.uniforms.uTime.value = elapsed;
      arc.material.uniforms.uHighlight.value = arc.highlight;
    }

    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    if (gl2Ctx) {
      pendingSync = gl2Ctx.fenceSync(gl2Ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2Ctx.flush();
    }
  };

  rafId = window.requestAnimationFrame(renderFrame);

  return {
    resize(width: number, height: number) {
      if (disposed || width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.setSize(width, height, false);
      if (composer) {
        composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        composer.setSize(width, height);
      }
      if (bloomPass) {
        bloomPass.setSize(width, height);
      }
    },
    setVisible(visible: boolean) {
      isVisible = visible;
    },
    focusLandmark(id: DelhiHubLandmark['id']) {
      activeLandmarkId = id;
      const lm = DELHI_HUB_LANDMARKS.find((l) => l.id === id);
      if (lm) {
        targetYaw = lm.focusYaw;
        yawVelocity = 0;
      }
    },
    setPointer(nx: number, ny: number) {
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    setHoverPointer(ndcX: number, ndcY: number) {
      hasActiveHoverPointer = true;
      hoverNdc.set(
        THREE.MathUtils.clamp(ndcX, -1, 1),
        THREE.MathUtils.clamp(ndcY, -1, 1)
      );
    },
    clearHover() {
      hasActiveHoverPointer = false;
      hoverNdc.set(99, 99);
      if (hoveredLandmarkId !== null) {
        hoveredLandmarkId = null;
        emitHoverProjection(null);
      }
    },
    applyDrag(dx: number, dy: number) {
      yawVelocity = dx * 0.0085;
      targetYaw += dx * 0.0085;
      targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.004, -0.22, 0.22);
    },
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
    },
    setXrayMode(enabled: boolean) {
      if (disposed || xrayActive === enabled) return;
      xrayActive = enabled;
      applyXrayWireframe(stageRoot, enabled, xrayWireMat, 0x22d3ee);
    },
    dispose() {
      disposed = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      if (gl2Ctx && pendingSync) {
        gl2Ctx.deleteSync(pendingSync);
        pendingSync = null;
      }
      disposablesGeo.forEach((g) => g.dispose());
      disposablesMat.forEach((m) => m.dispose());
      envTarget.dispose();
      pmremGenerator.dispose();
      composer?.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // Ignore if context is already lost
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
