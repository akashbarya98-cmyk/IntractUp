import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ThemeMode } from '@/components/ThemeProvider';
import {
  applyXrayWireframe,
  createXrayWireframeMaterial,
} from '@/lib/xray-wireframe';

export type PeerArchetypeId =
  | 'students'
  | 'mbas'
  | 'cas'
  | 'builders'
  | 'creatives';

export interface ArchetypeMeta {
  id: PeerArchetypeId;
  label: string;
  shortLabel: string;
  colorHex: string;
  memberShare: string;
}

export const PEER_ARCHETYPES: Record<PeerArchetypeId, ArchetypeMeta> = {
  students: {
    id: 'students',
    label: 'Students',
    shortLabel: 'Students',
    colorHex: '#06B6D4',
    memberShare: '2,100+ Undergrads',
  },
  mbas: {
    id: 'mbas',
    label: 'MBAs',
    shortLabel: 'MBAs',
    colorHex: '#8B5CF6',
    memberShare: '950+ B-School Peers',
  },
  cas: {
    id: 'cas',
    label: 'CAs',
    shortLabel: 'CAs',
    colorHex: '#F59E0B',
    memberShare: '680+ Finance & Audit',
  },
  builders: {
    id: 'builders',
    label: 'Tech Builders',
    shortLabel: 'Tech Builders',
    colorHex: '#10B981',
    memberShare: '820+ Engineers & Founders',
  },
  creatives: {
    id: 'creatives',
    label: 'Creatives',
    shortLabel: 'Creatives',
    colorHex: '#EC4899',
    memberShare: '540+ Designers & Storytellers',
  },
};

export interface ConstellationNodeData {
  id: string;
  archetype: PeerArchetypeId;
  chapter: string;
  city: string;
  focusTrack: string;
  activeMembers: string;
}

export const CONSTELLATION_NODES: ConstellationNodeData[] = [
  {
    id: 'du-fluency',
    archetype: 'students',
    chapter: 'Delhi Univ Fluency Chapter',
    city: 'New Delhi',
    focusTrack: 'Impromptu Speaking & Stage Presence',
    activeMembers: '420+ active',
  },
  {
    id: 'iim-indore',
    archetype: 'mbas',
    chapter: 'IIM & B-School Casing Pod',
    city: 'Indore · Pan-India',
    focusTrack: 'Consulting Case Decks & GTM',
    activeMembers: '310+ active',
  },
  {
    id: 'icai-mumbai',
    archetype: 'cas',
    chapter: 'ICAI Mumbai Finance Circle',
    city: 'Mumbai',
    focusTrack: 'Boardroom Communication & Valuations',
    activeMembers: '260+ active',
  },
  {
    id: 'blr-launchpad',
    archetype: 'builders',
    chapter: 'Bengaluru Startup Launchpad',
    city: 'Bengaluru',
    focusTrack: 'Zero-Equity Founder Pitch & Demos',
    activeMembers: '390+ active',
  },
  {
    id: 'nift-story',
    archetype: 'creatives',
    chapter: 'NIFT Visual Storytelling Guild',
    city: 'Delhi NCR',
    focusTrack: 'Personal Branding & Deck Design',
    activeMembers: '195+ active',
  },
  {
    id: 'xaviers-debate',
    archetype: 'students',
    chapter: "St. Xavier's Debate Society",
    city: 'Mumbai · Kolkata',
    focusTrack: 'Parliamentary & 30s Extempore',
    activeMembers: '280+ active',
  },
  {
    id: 'fms-strategy',
    archetype: 'mbas',
    chapter: 'FMS Strategy & Leadership Orbit',
    city: 'New Delhi',
    focusTrack: 'Executive Presence & Product Cases',
    activeMembers: '230+ active',
  },
  {
    id: 'icai-delhi',
    archetype: 'cas',
    chapter: 'North India CA Articled Hub',
    city: 'New Delhi · Gurugram',
    focusTrack: 'Client Pitching & Soft Skills',
    activeMembers: '240+ active',
  },
  {
    id: 'hyd-ai-builders',
    archetype: 'builders',
    chapter: 'Hyderabad Tech & Product Circle',
    city: 'Hyderabad',
    focusTrack: 'AI Demos & Technical Storytelling',
    activeMembers: '275+ active',
  },
  {
    id: 'jaipur-media',
    archetype: 'creatives',
    chapter: 'Jaipur Creators & Reels Studio',
    city: 'Jaipur',
    focusTrack: 'LinkedIn Narrative & Video Craft',
    activeMembers: '165+ active',
  },
  {
    id: 'christ-wellness',
    archetype: 'students',
    chapter: 'Connect Circle Wellness Hub',
    city: 'Bengaluru',
    focusTrack: 'Sunday Mixers & Mental Resilience',
    activeMembers: '340+ active',
  },
  {
    id: 'xlri-hr-circle',
    archetype: 'mbas',
    chapter: 'XLRI & TISS People-Skills Pod',
    city: 'Jamshedpur · Mumbai',
    focusTrack: 'Empathetic Leadership & Moderation',
    activeMembers: '210+ active',
  },
  {
    id: 'kolkata-audit',
    archetype: 'cas',
    chapter: 'Kolkata CA & Commerce Collective',
    city: 'Kolkata',
    focusTrack: 'Group Discussions & Interview Drills',
    activeMembers: '180+ active',
  },
  {
    id: 'pune-fullstack',
    archetype: 'builders',
    chapter: 'Pune Engineering & Founder Circle',
    city: 'Pune',
    focusTrack: 'Hackathon Pitches & Peer Reviews',
    activeMembers: '250+ active',
  },
  {
    id: 'chennai-stage',
    archetype: 'creatives',
    chapter: 'Chennai Stage & Podcast Guild',
    city: 'Chennai',
    focusTrack: 'Voice Modulation & Hosting',
    activeMembers: '170+ active',
  },
  {
    id: 'iitr-builders',
    archetype: 'students',
    chapter: 'IIT & NIT Campus Ambassadors',
    city: 'Roorkee · Pan-India',
    focusTrack: 'Cross-Campus Showcases & Debates',
    activeMembers: '360+ active',
  },
  {
    id: 'nmims-corporate',
    archetype: 'mbas',
    chapter: 'NMIMS Corporate Readiness Hub',
    city: 'Mumbai',
    focusTrack: 'Mock Interviews & Case Wars',
    activeMembers: '205+ active',
  },
  {
    id: 'chandigarh-ring',
    archetype: 'students',
    chapter: 'Chandigarh Impromptu Ring',
    city: 'Chandigarh',
    focusTrack: 'Weekly Fluency & Peer Feedback',
    activeMembers: '220+ active',
  },
];

export interface ProjectedNodeHud {
  node: ConstellationNodeData;
  x: number;
  y: number;
  connectedCount: number;
  interaction: 'hover' | 'selected';
}

export interface SynapticConstellationController {
  resize: (width: number, height: number) => void;
  setTheme: (theme: ThemeMode) => void;
  setXrayMode: (enabled: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setVisible: (visible: boolean) => void;
  setFilterArchetype: (archetype: PeerArchetypeId | 'all') => void;
  focusNode: (nodeId: string) => void;
  fireBurstFromActive: () => void;
  dispose: () => void;
}

interface InternalNode {
  index: number;
  data: ConstellationNodeData;
  localPos: THREE.Vector3;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  hitProxy: THREE.Mesh;
  baseColor: THREE.Color;
  flare: number;
  neighborIndices: number[];
  connectedEdgeIndices: number[];
}

interface InternalEdge {
  from: number;
  to: number;
  curve: THREE.CatmullRomCurve3;
  line: THREE.Line;
  mat: THREE.LineBasicMaterial;
  baseOpacity: number;
  energy: number;
}

interface SynapticPulse {
  active: boolean;
  edgeIndex: number;
  reverse: boolean;
  t: number;
  speed: number;
  targetNode: number;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  trailMesh: THREE.Mesh;
  trailMat: THREE.MeshBasicMaterial;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _worldPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function mountSynapticConstellation(
  container: HTMLElement,
  options: {
    initialTheme: ThemeMode;
    initialReducedMotion: boolean;
    onHudUpdate: (hud: ProjectedNodeHud | null) => void;
    onNodeActivate?: (node: ConstellationNodeData, connectedCount: number) => void;
    onContextLost?: () => void;
  }
): SynapticConstellationController {
  const isSoftwareGl = detectSoftwareWebGL();
  let currentTheme: ThemeMode = options.initialTheme;
  let reducedMotion = options.initialReducedMotion;
  let isVisible = true;
  let disposed = false;
  let xrayActive = false;
  let filterArchetype: PeerArchetypeId | 'all' = 'all';

  const initW = Math.max(280, container.clientWidth || 640);
  const initH = Math.max(280, container.clientHeight || 440);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
  camera.position.set(0, 0.35, 6.45);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.setSize(initW, initH);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'pan-y';
  container.appendChild(renderer.domElement);

  // Procedural Studio Environment Map (RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  // Balanced 3-point warm/cool lighting rig
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e1b4b, 1.05);
  const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.4);
  keyLight.position.set(5, 6, 6);
  const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.1);
  rimLight.position.set(-5, -3, -4);
  scene.add(hemiLight, keyLight, rimLight);

  // Main rotating globe assembly
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const xrayWireMat = createXrayWireframeMaterial({
    opacity: 0.86,
    emissiveIntensity: 1.65,
  });

  const GLOBE_RADIUS = 2.08;

  // Inner translucent atmospheric core + geodesic wireframe cage
  const coreSphereGeo = new THREE.IcosahedronGeometry(GLOBE_RADIUS * 0.94, 3);
  const coreSphereMat = new THREE.MeshPhysicalMaterial({
    color: currentTheme === 'dark' ? 0x0b0e20 : 0xeef2ff,
    roughness: 0.42,
    metalness: 0.18,
    transparent: true,
    opacity: currentTheme === 'dark' ? 0.56 : 0.48,
    depthWrite: false,
  });
  const coreSphereMesh = new THREE.Mesh(coreSphereGeo, coreSphereMat);
  globeGroup.add(coreSphereMesh);

  const wireframeGeo = new THREE.IcosahedronGeometry(GLOBE_RADIUS * 0.96, 2);
  const wireframeMat = new THREE.MeshBasicMaterial({
    color: currentTheme === 'dark' ? 0x38bdf8 : 0x6d28d9,
    wireframe: true,
    transparent: true,
    opacity: currentTheme === 'dark' ? 0.1 : 0.11,
    depthWrite: false,
  });
  const wireframeMesh = new THREE.Mesh(wireframeGeo, wireframeMat);
  globeGroup.add(wireframeMesh);

  // 3 Machined Orbital Meridian Rings framing the globe
  const ringGeos: THREE.TorusGeometry[] = [];
  const ringMats: THREE.MeshStandardMaterial[] = [];
  const orbitalRingConfigs = [
    { radius: GLOBE_RADIUS * 1.14, tube: 0.008, rx: Math.PI * 0.42, ry: 0.18 },
    { radius: GLOBE_RADIUS * 1.22, tube: 0.006, rx: -Math.PI * 0.34, ry: 0.95 },
    { radius: GLOBE_RADIUS * 1.06, tube: 0.005, rx: Math.PI * 0.5, ry: 0 },
  ];
  const orbitalRings: THREE.Mesh[] = orbitalRingConfigs.map((cfg, i) => {
    const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
    const mat = new THREE.MeshStandardMaterial({
      color:
        i === 0
          ? 0x22d3ee
          : i === 1
            ? 0x8b5cf6
            : currentTheme === 'dark'
              ? 0x94a3b8
              : 0x64748b,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: currentTheme === 'dark' ? 0.34 : 0.3,
    });
    ringGeos.push(geo);
    ringMats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(cfg.rx, cfg.ry, 0);
    globeGroup.add(mesh);
    return mesh;
  });

  // Ambient synapse starfield around the globe
  const dustCount = 200;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2 * Math.PI;
    const phi = Math.acos(2 * v - 1);
    const r = GLOBE_RADIUS * (1.28 + Math.random() * 0.58);
    dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    dustPositions[i * 3 + 1] = r * Math.cos(phi);
    dustPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: currentTheme === 'dark' ? 0x93c5fd : 0x6366f1,
    size: 0.032,
    transparent: true,
    opacity: currentTheme === 'dark' ? 0.45 : 0.35,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  globeGroup.add(dustPoints);

  // Shared geometries for the 18 multi-part peer nodes
  const nodeCoreGeo = new THREE.SphereGeometry(0.088, 20, 20);
  const nodeRingGeo = new THREE.TorusGeometry(0.145, 0.012, 10, 32);
  const hitProxyGeo = new THREE.SphereGeometry(0.25, 10, 10);
  const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

  const nodes: InternalNode[] = [];
  const hitProxies: THREE.Mesh[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  CONSTELLATION_NODES.forEach((data, idx) => {
    const y = 1 - ((idx + 0.5) / CONSTELLATION_NODES.length) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * idx;
    const localPos = new THREE.Vector3(
      Math.cos(theta) * radiusAtY * GLOBE_RADIUS,
      y * GLOBE_RADIUS,
      Math.sin(theta) * radiusAtY * GLOBE_RADIUS
    );

    const baseColor = new THREE.Color(PEER_ARCHETYPES[data.archetype].colorHex);
    const group = new THREE.Group();
    group.position.copy(localPos);
    group.lookAt(localPos.clone().multiplyScalar(2));

    const coreMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: baseColor,
      emissiveIntensity: currentTheme === 'dark' ? 0.95 : 0.55,
      metalness: 0.25,
      roughness: 0.2,
    });
    const coreMesh = new THREE.Mesh(nodeCoreGeo, coreMat);
    group.add(coreMesh);

    const ringMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(nodeRingGeo, ringMat);
    group.add(ringMesh);

    const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
    hitProxy.layers.set(1);
    hitProxy.userData.nodeIndex = idx;
    group.add(hitProxy);
    hitProxies.push(hitProxy);

    globeGroup.add(group);
    nodes.push({
      index: idx,
      data,
      localPos,
      group,
      coreMesh,
      coreMat,
      ringMesh,
      ringMat,
      hitProxy,
      baseColor,
      flare: 0,
      neighborIndices: [],
      connectedEdgeIndices: [],
    });
  });

  // Build Curved Translucent Energy Filaments (CatmullRomCurve3)
  const edges: InternalEdge[] = [];
  const edgePairSet = new Set<string>();

  const addEdge = (aIdx: number, bIdx: number) => {
    if (aIdx === bIdx) return;
    const key = aIdx < bIdx ? `${aIdx}-${bIdx}` : `${bIdx}-${aIdx}`;
    if (edgePairSet.has(key)) return;
    edgePairSet.add(key);

    const pA = nodes[aIdx].localPos;
    const pB = nodes[bIdx].localPos;
    const dist = pA.distanceTo(pB);

    // Control points lift cleanly off the globe surface into a graceful 3D arc
    const lift = GLOBE_RADIUS * (1.12 + Math.min(0.28, dist * 0.085));
    const q1 = new THREE.Vector3().lerpVectors(pA, pB, 0.32).normalize().multiplyScalar(lift * 0.97);
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5).normalize().multiplyScalar(lift);
    const q2 = new THREE.Vector3().lerpVectors(pA, pB, 0.68).normalize().multiplyScalar(lift * 0.97);

    const curve = new THREE.CatmullRomCurve3([
      pA.clone(),
      q1,
      mid,
      q2,
      pB.clone(),
    ]);
    const sampled = curve.getPoints(32);
    const geo = new THREE.BufferGeometry().setFromPoints(sampled);

    const colors = new Float32Array(sampled.length * 3);
    const cA = nodes[aIdx].baseColor;
    const cB = nodes[bIdx].baseColor;
    const tempC = new THREE.Color();
    for (let i = 0; i < sampled.length; i++) {
      tempC.copy(cA).lerp(cB, i / (sampled.length - 1));
      colors[i * 3] = tempC.r;
      colors[i * 3 + 1] = tempC.g;
      colors[i * 3 + 2] = tempC.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const baseOpacity = currentTheme === 'dark' ? 0.34 : 0.32;
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false,
      blending:
        currentTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const line = new THREE.Line(geo, mat);
    globeGroup.add(line);

    const edgeIdx = edges.length;
    edges.push({
      from: aIdx,
      to: bIdx,
      curve,
      line,
      mat,
      baseOpacity,
      energy: 0,
    });
    nodes[aIdx].neighborIndices.push(bIdx);
    nodes[bIdx].neighborIndices.push(aIdx);
    nodes[aIdx].connectedEdgeIndices.push(edgeIdx);
    nodes[bIdx].connectedEdgeIndices.push(edgeIdx);
  };

  // Connect each node to its 2 nearest neighbors + 1 cross-disciplinary bridge
  nodes.forEach((node) => {
    const byDist = nodes
      .filter((other) => other.index !== node.index)
      .sort(
        (a, b) =>
          node.localPos.distanceTo(a.localPos) -
          node.localPos.distanceTo(b.localPos)
      );
    addEdge(node.index, byDist[0].index);
    addEdge(node.index, byDist[1].index);

    const crossBridge = byDist.find(
      (other) =>
        other.data.archetype !== node.data.archetype &&
        !node.neighborIndices.includes(other.index)
    );
    if (crossBridge) {
      addEdge(node.index, crossBridge.index);
    }
  });

  // Pre-allocated Pool of 36 Luminous Synaptic Data Pulses
  const pulseGeo = new THREE.SphereGeometry(0.056, 12, 12);
  const trailGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const pulsePool: SynapticPulse[] = Array.from({ length: 36 }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(pulseGeo, mat);
    mesh.visible = false;
    globeGroup.add(mesh);

    const trailMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const trailMesh = new THREE.Mesh(trailGeo, trailMat);
    trailMesh.visible = false;
    globeGroup.add(trailMesh);

    return {
      active: false,
      edgeIndex: 0,
      reverse: false,
      t: 0,
      speed: 1.4,
      targetNode: 0,
      mesh,
      mat,
      trailMesh,
      trailMat,
    };
  });

  let pulsePoolCursor = 0;

  const fireSynapticFromNode = (nodeIdx: number) => {
    const sourceNode = nodes[nodeIdx];
    if (!sourceNode) return;
    sourceNode.flare = 1.0;

    for (const edgeIndex of sourceNode.connectedEdgeIndices) {
      const edge = edges[edgeIndex];
      edge.energy = 1.0;

      const pulse = pulsePool[pulsePoolCursor % pulsePool.length];
      pulsePoolCursor += 1;

      const reverse = edge.to === nodeIdx;
      pulse.active = true;
      pulse.edgeIndex = edgeIndex;
      pulse.reverse = reverse;
      pulse.t = 0;
      pulse.speed = reducedMotion ? 0.9 : 1.45 + Math.random() * 0.45;
      pulse.targetNode = reverse ? edge.from : edge.to;

      pulse.mat.color.set(currentTheme === 'dark' ? 0xffffff : 0x0f172a);
      pulse.trailMat.color.copy(sourceNode.baseColor);
      pulse.mesh.visible = true;
      pulse.trailMesh.visible = true;
    }
  };

  // Interactive Orbit, Hover & Selection State
  let rotY = 0.4;
  let rotX = 0.22;
  let targetRotY = 0.4;
  let targetRotX = 0.22;
  let velY = 0;
  let velX = 0;
  let isDragging = false;
  let pointerMovedDuringDrag = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let hoveredNodeIdx: number | null = null;
  let selectedNodeIdx: number = 0; // Start anchored on DU Fluency Chapter
  let lastRaycastTs = 0;
  let lastHudEmitTs = 0;
  let ambientPulseTimer = 0;

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const ndc = new THREE.Vector2();

  const updatePointerNdc = (clientX: number, clientY: number) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    return true;
  };

  const emitHudForNode = (
    nodeIdx: number | null,
    interaction: 'hover' | 'selected',
    force = false
  ) => {
    const now = performance.now();
    if (!force && now - lastHudEmitTs < 50) return;
    lastHudEmitTs = now;

    if (nodeIdx === null || !nodes[nodeIdx]) {
      options.onHudUpdate(null);
      return;
    }

    const targetNode = nodes[nodeIdx];
    targetNode.coreMesh.getWorldPosition(_worldPos);
    _proj.copy(_worldPos).project(camera);

    const w = renderer.domElement.clientWidth || initW;
    const h = renderer.domElement.clientHeight || initH;
    const x = ((_proj.x + 1) * 0.5) * w;
    const y = ((-_proj.y + 1) * 0.5) * h;

    options.onHudUpdate({
      node: targetNode.data,
      x,
      y,
      connectedCount: targetNode.neighborIndices.length,
      interaction,
    });
  };

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    pointerMovedDuringDrag = false;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    renderer.domElement.style.cursor = 'grabbing';
  };

  const onPointerMove = (e: PointerEvent) => {
    if (isDragging) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        pointerMovedDuringDrag = true;
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      targetRotY += dx * 0.0085;
      targetRotX = Math.max(-1.05, Math.min(1.05, targetRotX + dy * 0.0075));
      velY = dx * 0.003;
      velX = dy * 0.0025;
      return;
    }

    const now = performance.now();
    if (now - lastRaycastTs < 34) return;
    lastRaycastTs = now;

    if (!updatePointerNdc(e.clientX, e.clientY)) return;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitProxies, false);

    if (hits.length > 0) {
      const hitIdx = hits[0].object.userData.nodeIndex as number;
      if (hitIdx !== hoveredNodeIdx) {
        hoveredNodeIdx = hitIdx;
        fireSynapticFromNode(hitIdx);
        emitHudForNode(hitIdx, 'hover', true);
      }
      renderer.domElement.style.cursor = 'pointer';
    } else if (hoveredNodeIdx !== null) {
      hoveredNodeIdx = null;
      renderer.domElement.style.cursor = 'grab';
      emitHudForNode(selectedNodeIdx, 'selected', true);
    } else {
      renderer.domElement.style.cursor = 'grab';
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (isDragging && !pointerMovedDuringDrag) {
      if (updatePointerNdc(e.clientX, e.clientY)) {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitProxies, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.nodeIndex as number;
          selectedNodeIdx = hitIdx;
          fireSynapticFromNode(hitIdx);
          emitHudForNode(hitIdx, 'selected', true);
          options.onNodeActivate?.(
            nodes[hitIdx].data,
            nodes[hitIdx].neighborIndices.length
          );
        }
      }
    }
    isDragging = false;
    renderer.domElement.style.cursor = hoveredNodeIdx !== null ? 'pointer' : 'grab';
  };

  const onPointerLeave = () => {
    isDragging = false;
    if (hoveredNodeIdx !== null) {
      hoveredNodeIdx = null;
      emitHudForNode(selectedNodeIdx, 'selected', true);
    }
    renderer.domElement.style.cursor = 'grab';
  };

  const domEl = renderer.domElement;
  domEl.style.cursor = 'grab';
  domEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  domEl.addEventListener('pointerleave', onPointerLeave);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    if (disposed) return;
    isVisible = false;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    options.onContextLost?.();
  };
  domEl.addEventListener('webglcontextlost', onContextLost);

  // Fire an introductory pulse on mount
  fireSynapticFromNode(selectedNodeIdx);

  // Animation loop with software WebGL fenceSync pacing
  let frameId = 0;
  let lastTime = performance.now();

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  const applyThemePalette = () => {
    const dark = currentTheme === 'dark';
    coreSphereMat.color.setHex(dark ? 0x0b0e20 : 0xeef2ff);
    coreSphereMat.opacity = dark ? 0.56 : 0.44;
    wireframeMat.color.setHex(dark ? 0x38bdf8 : 0x6d28d9);
    wireframeMat.opacity = dark ? 0.1 : 0.11;
    dustMat.color.setHex(dark ? 0x93c5fd : 0x6366f1);
    dustMat.opacity = dark ? 0.45 : 0.35;
    ringMats.forEach((m) => {
      m.opacity = dark ? 0.34 : 0.28;
    });
    edges.forEach((edge) => {
      edge.baseOpacity = dark ? 0.34 : 0.32;
      edge.mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      edge.mat.needsUpdate = true;
    });
  };

  const tick = () => {
    if (disposed) return;

    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!isVisible || document.hidden) {
      frameId = window.setTimeout(tick, 180);
      return;
    }

    // Gentle auto-rotation when idle + inertia damping
    if (!isDragging) {
      if (!reducedMotion && hoveredNodeIdx === null) {
        targetRotY += dt * 0.16;
      }
      targetRotY += velY;
      targetRotX = Math.max(-1.05, Math.min(1.05, targetRotX + velX));
      velY *= Math.exp(-5.5 * dt);
      velX *= Math.exp(-5.5 * dt);
    }

    rotY = THREE.MathUtils.damp(rotY, targetRotY, 7.5, dt);
    rotX = THREE.MathUtils.damp(rotX, targetRotX, 7.5, dt);
    globeGroup.rotation.y = rotY;
    globeGroup.rotation.x = rotX;

    // Subtle counter-rotation of outer meridian rings
    if (!reducedMotion) {
      orbitalRings[0].rotation.z += dt * 0.12;
      orbitalRings[1].rotation.z -= dt * 0.09;
      dustPoints.rotation.y -= dt * 0.04;
    }

    // Autonomous ambient synaptic pulse so the constellation breathes
    ambientPulseTimer += dt;
    if (!reducedMotion && ambientPulseTimer > 2.4) {
      ambientPulseTimer = 0;
      const pool =
        filterArchetype === 'all'
          ? nodes
          : nodes.filter((n) => n.data.archetype === filterArchetype);
      if (pool.length > 0) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        fireSynapticFromNode(pick.index);
      }
    }

    // Animate node flares, filter focus, and ring ripples
    const activeIdx = hoveredNodeIdx ?? selectedNodeIdx;
    for (const node of nodes) {
      const matchesFilter =
        filterArchetype === 'all' || node.data.archetype === filterArchetype;
      const isFocused = node.index === activeIdx;

      node.flare = Math.max(0, node.flare - dt * 1.45);

      const targetCoreScale = isFocused
        ? 1.48
        : matchesFilter
          ? 1.0 + node.flare * 0.36
          : 0.62;
      const nextScale = THREE.MathUtils.damp(
        node.coreMesh.scale.x,
        targetCoreScale,
        10,
        dt
      );
      node.coreMesh.scale.setScalar(nextScale);

      const ringScale = isFocused
        ? 1.5 + Math.sin(now * 0.005) * 0.14
        : 1.0 + node.flare * 0.85;
      node.ringMesh.scale.setScalar(
        THREE.MathUtils.damp(node.ringMesh.scale.x, ringScale, 9, dt)
      );
      node.ringMat.opacity = matchesFilter
        ? Math.min(1, 0.52 + node.flare * 0.48 + (isFocused ? 0.3 : 0))
        : 0.14;

      node.coreMat.emissiveIntensity = matchesFilter
        ? (currentTheme === 'dark' ? 0.95 : 0.55) +
          node.flare * 1.15 +
          (isFocused ? 0.65 : 0)
        : 0.12;
    }

    // Animate curved filament brightness
    for (const edge of edges) {
      edge.energy = Math.max(0, edge.energy - dt * 1.15);
      const fromMatches =
        filterArchetype === 'all' ||
        nodes[edge.from].data.archetype === filterArchetype;
      const toMatches =
        filterArchetype === 'all' ||
        nodes[edge.to].data.archetype === filterArchetype;
      const filterMult = fromMatches || toMatches ? 1 : 0.2;
      edge.mat.opacity = Math.min(
        0.95,
        (edge.baseOpacity + edge.energy * 0.56) * filterMult
      );
    }

    // Advance luminous synaptic data pulses along CatmullRomCurve3 arcs
    for (const pulse of pulsePool) {
      if (!pulse.active) continue;
      pulse.t += dt * pulse.speed;
      if (pulse.t >= 1) {
        pulse.active = false;
        pulse.mesh.visible = false;
        pulse.trailMesh.visible = false;
        if (nodes[pulse.targetNode]) {
          nodes[pulse.targetNode].flare = Math.max(
            nodes[pulse.targetNode].flare,
            0.88
          );
        }
        continue;
      }

      const curve = edges[pulse.edgeIndex].curve;
      const u = pulse.reverse ? 1 - pulse.t : pulse.t;
      const uTrail = pulse.reverse
        ? Math.min(1, u + 0.075)
        : Math.max(0, u - 0.075);

      curve.getPoint(u, _vecA);
      curve.getPoint(uTrail, _vecB);

      pulse.mesh.position.copy(_vecA);
      pulse.trailMesh.position.copy(_vecB);

      const env = Math.sin(pulse.t * Math.PI);
      pulse.mesh.scale.setScalar(0.65 + env * 0.75);
      pulse.trailMesh.scale.setScalar(0.5 + env * 0.65);
    }

    renderer.render(scene, camera);

    // Sync floating HUD screen projection smoothly
    emitHudForNode(
      activeIdx,
      hoveredNodeIdx !== null ? 'hover' : 'selected',
      false
    );

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  };

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  emitHudForNode(selectedNodeIdx, 'selected', true);
  frameId = window.requestAnimationFrame(tick);

  return {
    resize(width: number, height: number) {
      if (disposed || width < 10 || height < 10) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    },
    setTheme(theme: ThemeMode) {
      currentTheme = theme;
      applyThemePalette();
      if (xrayActive) {
        applyXrayWireframe(globeGroup, true, xrayWireMat, 0x22d3ee);
      }
    },
    setXrayMode(enabled: boolean) {
      if (disposed || xrayActive === enabled) return;
      xrayActive = enabled;
      applyXrayWireframe(globeGroup, enabled, xrayWireMat, 0x22d3ee);
    },
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
    },
    setVisible(visible: boolean) {
      isVisible = visible;
    },
    setFilterArchetype(archetype: PeerArchetypeId | 'all') {
      filterArchetype = archetype;
      if (archetype !== 'all') {
        const matching = nodes.filter((n) => n.data.archetype === archetype);
        matching.forEach((n, i) => {
          if (i < 3) fireSynapticFromNode(n.index);
        });
        if (matching[0]) {
          selectedNodeIdx = matching[0].index;
          emitHudForNode(selectedNodeIdx, 'selected', true);
        }
      } else {
        fireSynapticFromNode(selectedNodeIdx);
      }
    },
    focusNode(nodeId: string) {
      const target = nodes.find((n) => n.data.id === nodeId);
      if (!target) return;
      selectedNodeIdx = target.index;
      // Rotate globe smoothly so the chosen node faces forward toward the viewer
      const angleY = -Math.atan2(target.localPos.x, target.localPos.z);
      const angleX = Math.asin(
        Math.max(-0.85, Math.min(0.85, target.localPos.y / GLOBE_RADIUS))
      );
      targetRotY = angleY;
      targetRotX = angleX;
      fireSynapticFromNode(target.index);
      emitHudForNode(target.index, 'selected', true);
      options.onNodeActivate?.(target.data, target.neighborIndices.length);
    },
    fireBurstFromActive() {
      fireSynapticFromNode(hoveredNodeIdx ?? selectedNodeIdx);
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('webglcontextlost', onContextLost);

      coreSphereGeo.dispose();
      coreSphereMat.dispose();
      wireframeGeo.dispose();
      wireframeMat.dispose();
      xrayWireMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMats.forEach((m) => m.dispose());
      dustGeo.dispose();
      dustMat.dispose();
      nodeCoreGeo.dispose();
      nodeRingGeo.dispose();
      hitProxyGeo.dispose();
      hitProxyMat.dispose();
      nodes.forEach((n) => {
        n.coreMat.dispose();
        n.ringMat.dispose();
      });
      edges.forEach((e) => {
        e.line.geometry.dispose();
        e.mat.dispose();
      });
      pulseGeo.dispose();
      trailGeo.dispose();
      pulsePool.forEach((p) => {
        p.mat.dispose();
        p.trailMat.dispose();
      });
      envTex.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // Ignore if context is already lost
      }
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    },
  };
}
