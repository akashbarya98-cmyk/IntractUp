import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { ThemeMode } from '@/components/ThemeProvider';
import { createAudioReactiveOrbMaterial } from '@/lib/glsl-shaders';
import {
  applyXrayWireframe,
  createXrayWireframeMaterial,
} from '@/lib/xray-wireframe';

export type SpeakerAudioMode = 'idle' | 'recording' | 'demo' | 'complete';

export interface SpeakerOrbAudioSource {
  getAnalyser: () => AnalyserNode | null;
  getMode: () => SpeakerAudioMode;
}

export interface SpeakerOrbController {
  setTheme: (theme: ThemeMode) => void;
  setXrayMode: (enabled: boolean) => void;
  setVisible: (visible: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setPointer: (nx: number, ny: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface OrbThemeSpec {
  bg: number;
  baseColor: number;
  violetColor: number;
  cyanColor: number;
  peakColor: number;
  ring1Color: number;
  ring2Color: number;
  ring3Color: number;
  particlePrimary: number;
  particleSecondary: number;
  bloomBaseStrength: number;
  bloomThreshold: number;
  exposure: number;
  darkModeFloat: number;
}

const DARK_SPEC: OrbThemeSpec = {
  bg: 0x07070f,
  baseColor: 0x080616,
  violetColor: 0x8b5cf6,
  cyanColor: 0x06b6d4,
  peakColor: 0xec4899,
  ring1Color: 0x8b5cf6,
  ring2Color: 0x06b6d4,
  ring3Color: 0xc084fc,
  particlePrimary: 0xa78bfa,
  particleSecondary: 0x22d3ee,
  bloomBaseStrength: 0.32,
  bloomThreshold: 0.84,
  exposure: 1.15,
  darkModeFloat: 1.0,
};

const LIGHT_SPEC: OrbThemeSpec = {
  bg: 0xf6f8fc,
  baseColor: 0x1e1b4b,
  violetColor: 0x6d28d9,
  cyanColor: 0x0891b2,
  peakColor: 0xbe185d,
  ring1Color: 0x6d28d9,
  ring2Color: 0x0891b2,
  ring3Color: 0x4f46e5,
  particlePrimary: 0x6d28d9,
  particleSecondary: 0x0891b2,
  bloomBaseStrength: 0.14,
  bloomThreshold: 0.92,
  exposure: 1.06,
  darkModeFloat: 0.0,
};

// Reusable math objects (zero GC in render loop)
const _dummy = new THREE.Object3D();
const _particleColA = new THREE.Color();
const _particleColB = new THREE.Color();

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

export function mountSpeakerAudioOrb(
  container: HTMLElement,
  audioSource: SpeakerOrbAudioSource,
  initialTheme: ThemeMode,
  initialReducedMotion: boolean,
  onContextLost?: () => void
): SpeakerOrbController {
  const initialWidth = Math.max(container.clientWidth || 320, 120);
  const initialHeight = Math.max(container.clientHeight || 220, 120);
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

  const initialSpec = initialTheme === 'dark' ? DARK_SPEC : LIGHT_SPEC;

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
  renderer.toneMappingExposure = initialSpec.exposure;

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
  const bgColor = new THREE.Color(initialSpec.bg);
  scene.background = bgColor;

  const camera = new THREE.PerspectiveCamera(
    38,
    initialWidth / initialHeight,
    0.1,
    40
  );
  camera.position.set(0, 0.08, 4.7);
  camera.lookAt(0, 0, 0);

  // Studio environment reflections for metallic telemetry rings
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  envScene.dispose();
  pmrem.dispose();

  // Subtle lighting for the 3 acoustic telemetry rings
  const hemiLight = new THREE.HemisphereLight(0xe0e7ff, 0x09090f, 1.0);
  scene.add(hemiLight);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3.4, 3.8, 4.2);
  scene.add(keyLight);

  // Selective UnrealBloomPass driven dynamically by Treble energy on hardware GPU
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(initialWidth, initialHeight),
      initialSpec.bloomBaseStrength,
      0.55,
      initialSpec.bloomThreshold
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  const disposables: Array<{ dispose: () => void }> = [];
  const xrayWireMat = createXrayWireframeMaterial({
    opacity: 0.88,
    emissiveIntensity: 1.7,
  });
  disposables.push(xrayWireMat);

  // Root Assembly
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // 1. Custom GLSL Audio-Reactive Liquid Orb (Bass bulge / Mid wave speed / Treble iridescent shimmer)
  const orbDetail = isSoftwareGl ? 18 : isCompactViewport ? 28 : 48;
  const orbGeo = new THREE.IcosahedronGeometry(0.96, orbDetail);
  const orbMat = createAudioReactiveOrbMaterial();
  const orbMesh = new THREE.Mesh(orbGeo, orbMat);
  rootGroup.add(orbMesh);
  disposables.push(orbGeo, orbMat);

  // 2. Three Thin Orbiting Acoustic Telemetry Rings (dynamically tilt on vocal volume spikes)
  const makeTelemetryRing = (
    radius: number,
    tube: number,
    colorHex: number,
    pipCount: number
  ) => {
    const group = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(radius, tube, 12, 96);
    const ringMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.05,
      metalness: 0.82,
      roughness: 0.18,
      transparent: true,
      opacity: 0.85,
    });
    group.add(new THREE.Mesh(ringGeo, ringMat));

    const pipGeo = new THREE.OctahedronGeometry(tube * 2.5, 0);
    for (let i = 0; i < pipCount; i++) {
      const a = (i / pipCount) * Math.PI * 2;
      const pip = new THREE.Mesh(pipGeo, ringMat);
      pip.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      group.add(pip);
    }

    disposables.push(ringGeo, ringMat, pipGeo);
    return { group, mat: ringMat };
  };

  const telemetryRing1 = makeTelemetryRing(1.42, 0.011, initialSpec.ring1Color, 4);
  telemetryRing1.group.rotation.set(Math.PI * 0.38, Math.PI * 0.14, 0);
  rootGroup.add(telemetryRing1.group);

  const telemetryRing2 = makeTelemetryRing(1.66, 0.009, initialSpec.ring2Color, 3);
  telemetryRing2.group.rotation.set(-Math.PI * 0.32, -Math.PI * 0.24, 0);
  rootGroup.add(telemetryRing2.group);

  const telemetryRing3 = makeTelemetryRing(1.9, 0.0075, initialSpec.ring3Color, 6);
  telemetryRing3.group.rotation.set(Math.PI * 0.22, -Math.PI * 0.42, 0);
  rootGroup.add(telemetryRing3.group);

  // 3. Orbiting Acoustic Micro-Particles (InstancedMesh)
  const particleCount = isCompactViewport || isSoftwareGl ? 18 : 36;
  const particleGeo = new THREE.OctahedronGeometry(0.026, 0);
  const particleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.82,
  });
  const particlesMesh = new THREE.InstancedMesh(
    particleGeo,
    particleMat,
    particleCount
  );
  disposables.push(particleGeo, particleMat);

  const particleOrbits = Array.from({ length: particleCount }, (_, i) => ({
    radius: 1.5 + (i % 5) * 0.14,
    angle: (i / particleCount) * Math.PI * 2,
    speed: (0.28 + (i % 4) * 0.12) * (i % 2 === 0 ? 1 : -1),
    inclination: ((i % 7) - 3) * 0.28,
    phase: i * 1.37,
    scale: 0.65 + (i % 3) * 0.35,
  }));
  rootGroup.add(particlesMesh);

  let currentSpec: OrbThemeSpec = initialSpec;

  const applyTheme = (theme: ThemeMode) => {
    currentSpec = theme === 'dark' ? DARK_SPEC : LIGHT_SPEC;
    bgColor.setHex(currentSpec.bg);
    renderer.toneMappingExposure = currentSpec.exposure;

    orbMat.uniforms.uBaseColor.value.setHex(currentSpec.baseColor);
    orbMat.uniforms.uVioletColor.value.setHex(currentSpec.violetColor);
    orbMat.uniforms.uCyanColor.value.setHex(currentSpec.cyanColor);
    orbMat.uniforms.uPeakColor.value.setHex(currentSpec.peakColor);
    orbMat.uniforms.uDarkMode.value = currentSpec.darkModeFloat;

    telemetryRing1.mat.color.setHex(currentSpec.ring1Color);
    telemetryRing1.mat.emissive.setHex(currentSpec.ring1Color);
    telemetryRing2.mat.color.setHex(currentSpec.ring2Color);
    telemetryRing2.mat.emissive.setHex(currentSpec.ring2Color);
    telemetryRing3.mat.color.setHex(currentSpec.ring3Color);
    telemetryRing3.mat.emissive.setHex(currentSpec.ring3Color);

    if (bloomPass) {
      bloomPass.threshold = currentSpec.bloomThreshold;
    }

    _particleColA.setHex(currentSpec.particlePrimary);
    _particleColB.setHex(currentSpec.particleSecondary);
    for (let i = 0; i < particleCount; i++) {
      particlesMesh.setColorAt(i, i % 2 === 0 ? _particleColA : _particleColB);
    }
    if (particlesMesh.instanceColor) {
      particlesMesh.instanceColor.needsUpdate = true;
    }
  };

  applyTheme(initialTheme);

  // Pre-allocated audio analysis buffers
  let freqData = new Uint8Array(128);
  let timeData = new Uint8Array(256);

  // Smoothed Bass / Mids / Treble & Vocal Spike Transient Envelope
  let smoothVolume = 0.08;
  let smoothBass = 0.06;
  let smoothMid = 0.06;
  let smoothTreble = 0.05;
  let smoothPitch = 0.35;
  let spikeTilt = 0;
  let wavePhase = 0;

  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;

  let isVisible = true;
  let reducedMotion = initialReducedMotion;
  let disposed = false;
  let xrayActive = false;
  let rafId: number | null = null;
  let timeoutId: number | null = null;
  let lastTime = performance.now();
  let elapsed = 0;

  const glCtx = renderer.getContext();
  const isWebGL2 =
    typeof WebGL2RenderingContext !== 'undefined' &&
    glCtx instanceof WebGL2RenderingContext;

  const scheduleNextFrame = (fn: () => void) => {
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

  const sampleAudioBands = (timeSec: number) => {
    const mode = audioSource.getMode();
    const analyser = audioSource.getAnalyser();

    let rawVol = 0.06;
    let rawBass = 0.05;
    let rawMid = 0.04;
    let rawTreble = 0.03;
    let rawPitch = 0.34;

    if (mode === 'recording' && analyser) {
      const binCount = analyser.frequencyBinCount;
      if (freqData.length !== binCount) {
        freqData = new Uint8Array(binCount);
      }
      const fftSize = analyser.fftSize;
      if (timeData.length !== fftSize) {
        timeData = new Uint8Array(fftSize);
      }
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);

      let sqSum = 0;
      for (let i = 0; i < timeData.length; i++) {
        const centered = (timeData[i] - 128) / 128;
        sqSum += centered * centered;
      }
      const rms = Math.sqrt(sqSum / timeData.length);

      // Explicit frequency band split: Bass (1..7), Mids (8..28), Treble (29..68)
      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;
      let weightedFreq = 0;
      let totalMag = 0;
      const maxBin = Math.min(binCount, 68);

      for (let i = 1; i < maxBin; i++) {
        const val = freqData[i] / 255;
        weightedFreq += i * val;
        totalMag += val;
        if (i <= 7) bassSum += val;
        else if (i <= 28) midSum += val;
        else trebleSum += val;
      }

      rawBass = Math.min(1, (bassSum / 7) * 1.55);
      rawMid = Math.min(1, (midSum / 21) * 1.7);
      rawTreble = Math.min(1, (trebleSum / Math.max(1, maxBin - 29)) * 2.1);
      rawVol = Math.min(1, Math.max(rms * 3.2, (rawBass + rawMid) * 0.58));
      rawPitch =
        totalMag > 0.12
          ? Math.min(1, Math.max(0, (weightedFreq / totalMag - 4) / 34))
          : 0.36;
    } else if (mode === 'demo') {
      // Realistic speech cadence with independent Bass, Mid, and Treble bands
      const clauseGate = Math.sin(timeSec * 1.35) > -0.6 ? 1.0 : 0.22;
      const syllable =
        0.48 +
        0.36 * Math.sin(timeSec * 8.6 + Math.sin(timeSec * 2.1)) +
        0.24 * Math.sin(timeSec * 14.2);
      const emphasis = 0.7 + 0.3 * Math.sin(timeSec * 2.8 + 0.7);
      const sibilance = Math.pow(
        Math.max(0, Math.sin(timeSec * 12.4 + 0.4)),
        3.0
      );

      rawBass = Math.min(
        1,
        Math.max(0.1, (0.34 + 0.46 * Math.abs(Math.sin(timeSec * 4.1))) * clauseGate)
      );
      rawMid = Math.min(
        1,
        Math.max(0.14, (0.4 + 0.52 * syllable) * emphasis * clauseGate)
      );
      rawTreble = Math.min(
        1,
        Math.max(0.08, (0.22 + 0.65 * sibilance + 0.2 * Math.abs(Math.cos(timeSec * 9.8))) * clauseGate)
      );
      rawVol = Math.min(1, rawBass * 0.36 + rawMid * 0.52 + rawTreble * 0.28);
      rawPitch = Math.min(
        1,
        Math.max(
          0.12,
          0.44 + 0.34 * Math.sin(timeSec * 2.4) + 0.16 * Math.cos(timeSec * 6.2)
        )
      );
    } else {
      rawVol = 0.07 + 0.025 * Math.sin(timeSec * 1.8);
      rawBass = 0.06 + 0.02 * Math.sin(timeSec * 1.3);
      rawMid = 0.05 + 0.02 * Math.cos(timeSec * 2.0);
      rawTreble = 0.04 + 0.015 * Math.sin(timeSec * 2.7);
      rawPitch = 0.34 + 0.08 * Math.sin(timeSec * 0.9);
    }

    return { rawVol, rawBass, rawMid, rawTreble, rawPitch };
  };

  const renderTick = () => {
    if (disposed || !isVisible) return;

    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    const { rawVol, rawBass, rawMid, rawTreble, rawPitch } =
      sampleAudioBands(elapsed);

    // Band-specific smoothing (Bass = slower heavy bulge, Mids = responsive wave, Treble = snappy shimmer)
    const bassLerp = 1 - Math.exp(-(rawBass > smoothBass ? 9.5 : 4.2) * dt);
    const midLerp = 1 - Math.exp(-(rawMid > smoothMid ? 14.0 : 6.8) * dt);
    const trebleLerp = 1 - Math.exp(-(rawTreble > smoothTreble ? 18.0 : 8.5) * dt);
    const volLerp = 1 - Math.exp(-(rawVol > smoothVolume ? 15.0 : 6.5) * dt);

    // Detect vocal volume spikes for dynamic telemetry ring tilting
    const transientSpike = Math.max(0, rawVol - smoothVolume);
    spikeTilt = Math.min(
      1,
      spikeTilt * Math.exp(-5.5 * dt) + transientSpike * 2.8
    );

    smoothBass += (rawBass - smoothBass) * bassLerp;
    smoothMid += (rawMid - smoothMid) * midLerp;
    smoothTreble += (rawTreble - smoothTreble) * trebleLerp;
    smoothVolume += (rawVol - smoothVolume) * volLerp;
    smoothPitch += (rawPitch - smoothPitch) * (1 - Math.exp(-8 * dt));

    const motionScale = reducedMotion ? 0.0 : 1.0;

    // Integrate Mids-driven surface wave speed cleanly without jitter
    wavePhase += dt * (0.9 + smoothMid * 4.2) * motionScale;

    // 1. Update GLSL Audio-Reactive Liquid Orb Shader Uniforms
    orbMat.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
    orbMat.uniforms.uWavePhase.value = wavePhase;
    orbMat.uniforms.uBass.value = smoothBass * motionScale;
    orbMat.uniforms.uMid.value = smoothMid * motionScale;
    orbMat.uniforms.uTreble.value = smoothTreble * motionScale;
    orbMat.uniforms.uVolume.value = smoothVolume * motionScale;
    orbMat.uniforms.uPitch.value = smoothPitch;
    orbMat.uniforms.uMotionScale.value = motionScale;

    orbMesh.rotation.y += (0.22 + smoothMid * 0.5) * dt * motionScale;
    orbMesh.rotation.x = Math.sin(elapsed * 0.5) * 0.14 * motionScale;

    // 2. Treble-driven Selective Emissive Bloom Intensity
    if (bloomPass) {
      bloomPass.strength =
        currentSpec.bloomBaseStrength +
        smoothTreble * (currentSpec.darkModeFloat > 0.5 ? 0.44 : 0.16) +
        smoothVolume * (currentSpec.darkModeFloat > 0.5 ? 0.14 : 0.05);
    }

    // 3. Dynamically Tilt & Spin the 3 Thin Orbiting Acoustic Telemetry Rings with Volume Spikes
    const tiltKick = (smoothVolume * 0.45 + spikeTilt * 0.65) * motionScale;

    telemetryRing1.group.rotation.x =
      Math.PI * 0.38 + Math.sin(elapsed * 1.4) * 0.12 * motionScale + tiltKick * 0.72;
    telemetryRing1.group.rotation.y =
      Math.PI * 0.14 + Math.cos(elapsed * 1.1) * 0.14 * motionScale - tiltKick * 0.48;
    telemetryRing1.group.rotation.z +=
      (0.42 + smoothMid * 1.65) * dt * motionScale;
    telemetryRing1.group.scale.setScalar(1 + smoothBass * 0.14 * motionScale);
    telemetryRing1.mat.emissiveIntensity =
      (currentSpec.darkModeFloat > 0.5 ? 0.95 : 0.45) +
      smoothTreble * 1.4 +
      spikeTilt * 0.9;

    telemetryRing2.group.rotation.x =
      -Math.PI * 0.32 - Math.cos(elapsed * 1.2) * 0.14 * motionScale - tiltKick * 0.68;
    telemetryRing2.group.rotation.y =
      -Math.PI * 0.24 + Math.sin(elapsed * 0.95) * 0.16 * motionScale + tiltKick * 0.62;
    telemetryRing2.group.rotation.z -=
      (0.32 + smoothTreble * 1.9) * dt * motionScale;
    telemetryRing2.group.scale.setScalar(1 + smoothMid * 0.12 * motionScale);
    telemetryRing2.mat.emissiveIntensity =
      (currentSpec.darkModeFloat > 0.5 ? 1.0 : 0.48) +
      smoothVolume * 1.3 +
      smoothTreble * 0.85;

    telemetryRing3.group.rotation.x =
      Math.PI * 0.22 + Math.sin(elapsed * 0.85 + 1.2) * 0.16 * motionScale + tiltKick * 0.54;
    telemetryRing3.group.rotation.y =
      -Math.PI * 0.42 - Math.cos(elapsed * 1.05) * 0.12 * motionScale - tiltKick * 0.75;
    telemetryRing3.group.rotation.z +=
      (0.24 + smoothVolume * 1.45) * dt * motionScale;
    telemetryRing3.group.scale.setScalar(1 + smoothTreble * 0.11 * motionScale);
    telemetryRing3.mat.emissiveIntensity =
      (currentSpec.darkModeFloat > 0.5 ? 0.85 : 0.42) +
      smoothTreble * 1.55;

    // 4. Orbiting Acoustic Micro-Particles
    const speedBoost = 1 + smoothVolume * 2.6;
    for (let i = 0; i < particleCount; i++) {
      const p = particleOrbits[i];
      const ang = p.angle + elapsed * p.speed * speedBoost * motionScale;
      const rad = p.radius + smoothBass * 0.24 * motionScale;
      _dummy.position.set(
        Math.cos(ang) * rad,
        Math.sin(ang * 1.5 + p.phase) * 0.55 * Math.sin(p.inclination + 0.6),
        Math.sin(ang) * rad
      );
      _dummy.scale.setScalar(p.scale * (0.85 + smoothTreble * 0.9));
      _dummy.rotation.set(ang, ang * 0.7, 0);
      _dummy.updateMatrix();
      particlesMesh.setMatrixAt(i, _dummy.matrix);
    }
    particlesMesh.instanceMatrix.needsUpdate = true;

    // 5. Smooth Pointer Parallax
    const pLerp = 1 - Math.exp(-6 * dt);
    pointerX += (targetPointerX - pointerX) * pLerp;
    pointerY += (targetPointerY - pointerY) * pLerp;
    rootGroup.rotation.y = pointerX * 0.34 * motionScale;
    rootGroup.rotation.x = -pointerY * 0.24 * motionScale;

    if (composer && !isSoftwareGl) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
    scheduleNextFrame(renderTick);
  };

  renderTick();

  return {
    setTheme(theme: ThemeMode) {
      applyTheme(theme);
    },
    setXrayMode(enabled: boolean) {
      if (disposed || xrayActive === enabled) return;
      xrayActive = enabled;
      applyXrayWireframe(rootGroup, enabled, xrayWireMat, 0x22d3ee);
    },
    setVisible(visible: boolean) {
      if (isVisible === visible) return;
      isVisible = visible;
      if (visible && !disposed) {
        lastTime = performance.now();
        renderTick();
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
    setPointer(nx: number, ny: number) {
      targetPointerX = Math.max(-1, Math.min(1, nx));
      targetPointerY = Math.max(-1, Math.min(1, ny));
    },
    resize(width: number, height: number) {
      if (disposed || width <= 0 || height <= 0) return;
      const safeW = Math.max(120, Math.floor(width));
      const safeH = Math.max(120, Math.floor(height));
      camera.aspect = safeW / safeH;
      camera.position.z = safeW / safeH < 1.15 ? 5.3 : 4.65;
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
