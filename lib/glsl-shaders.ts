import * as THREE from 'three';

/**
 * Shared 3D Simplex Noise + Analytic 3D Curl Noise GLSL chunk.
 * Uses mediump-safe arithmetic for mobile GPU & WebGL1/WebGL2 compatibility.
 */
const GLSL_SIMPLEX_AND_CURL_NOISE = /* glsl */ `
vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(
    permute(
      permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0)
    )
    + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 curlNoise(vec3 p) {
  const float e = 0.085;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);

  vec3 oB = vec3(19.19, 47.31, 11.73);
  vec3 oC = vec3(73.15, 17.83, 61.41);

  float dCy = snoise(p + oC + dy) - snoise(p + oC - dy);
  float dBz = snoise(p + oB + dz) - snoise(p + oB - dz);

  float dAz = snoise(p + dz) - snoise(p - dz);
  float dCx = snoise(p + oC + dx) - snoise(p + oC - dx);

  float dBx = snoise(p + oB + dx) - snoise(p + oB - dx);
  float dAy = snoise(p + dy) - snoise(p - dy);

  float inv2e = 1.0 / (2.0 * e);
  return vec3(dCy - dBz, dAz - dCx, dBx - dAy) * inv2e;
}
`;

/**
 * 1. Hero Inner Core: Custom GLSL Iridescent Liquid-Metal Shader
 * - Vertex: 3D Simplex/Curl-noise liquid ripples intensifying near cursor
 * - Fragment: Fresnel rim-lighting (pow(1.0 - dot(viewDir, normal), 3.0))
 *   blending obsidian/indigo interiors into razor-sharp violet (#8B5CF6) & cyan (#06B6D4) edges.
 */
export function createIridescentLiquidCoreMaterial(): THREE.ShaderMaterial {
  const vertexShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform float uCursorProximity;
    uniform vec3 uCursorDir;
    uniform float uMotionScale;

    varying vec3 vWorldNormal;
    varying vec3 vWorldPosition;
    varying float vDisplacement;
    varying float vCurlEnergy;

    ${GLSL_SIMPLEX_AND_CURL_NOISE}

    vec3 computeLiquidOffset(vec3 basePos, vec3 baseNorm, out float dispOut, out float energyOut) {
      float t = uTime * 0.38;
      float cursorBoost = 1.0 + uCursorProximity * 1.45;
      float localFocus = smoothstep(0.15, 1.0, dot(baseNorm, normalize(uCursorDir)));

      vec3 samplePos = basePos * 1.38 + vec3(t * 0.45, -t * 0.35, t * 0.28);
      vec3 curl = curlNoise(samplePos);
      float ripple = snoise(basePos * 2.25 + curl * 0.42 + vec3(0.0, t * 0.9, -t * 0.6));
      float micro = snoise(basePos * 4.1 - vec3(t * 1.1, t * 0.7, 0.0)) * 0.35;

      float amp = (0.075 + 0.065 * uCursorProximity + 0.055 * localFocus * uCursorProximity) * uMotionScale;
      float radialDisp = (ripple * 0.72 + micro * 0.28) * amp * cursorBoost;
      vec3 tangentialSwirl = curl * (0.022 * amp * 4.5);

      dispOut = radialDisp;
      energyOut = clamp(length(curl) * 0.38 + abs(ripple) * 0.5 + localFocus * uCursorProximity * 0.45, 0.0, 1.5);
      return basePos + baseNorm * radialDisp + tangentialSwirl;
    }

    void main() {
      vec3 baseNorm = normalize(normal);

      // Tangent frame for GPU normal reconstruction after curl displacement
      vec3 upRef = abs(baseNorm.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 tangent = normalize(cross(upRef, baseNorm));
      vec3 bitangent = normalize(cross(baseNorm, tangent));

      float dispC;
      float energyC;
      vec3 displacedPos = computeLiquidOffset(position, baseNorm, dispC, energyC);

      float eps = 0.03;
      float dT;
      float eT;
      float dB;
      float eB;
      vec3 posT = computeLiquidOffset(position + tangent * eps, normalize(position + tangent * eps), dT, eT);
      vec3 posB = computeLiquidOffset(position + bitangent * eps, normalize(position + bitangent * eps), dB, eB);

      vec3 perturbedNormal = normalize(cross(posT - displacedPos, posB - displacedPos));
      if (dot(perturbedNormal, baseNorm) < 0.0) {
        perturbedNormal = -perturbedNormal;
      }

      vec4 worldPos = modelMatrix * vec4(displacedPos, 1.0);
      vWorldPosition = worldPos.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * perturbedNormal);
      vDisplacement = dispC;
      vCurlEnergy = energyC;

      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform float uCursorProximity;
    uniform vec3 uCoreColor;
    uniform vec3 uMidColor;
    uniform vec3 uRimColorA;
    uniform vec3 uRimColorB;
    uniform float uRimBoost;

    varying vec3 vWorldNormal;
    varying vec3 vWorldPosition;
    varying float vDisplacement;
    varying float vCurlEnergy;

    void main() {
      vec3 normal = normalize(vWorldNormal);
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);

      // Exact Fresnel rim-lighting calculation: pow(1.0 - dot(viewDir, normal), 3.0)
      float ndotv = clamp(dot(viewDir, normal), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 3.0);
      float sharpEdge = pow(1.0 - ndotv, 5.2);

      // Iridescent phase shift along liquid-metal ridges
      float ridge = smoothstep(-0.08, 0.14, vDisplacement);
      float iridPhase = 0.5 + 0.5 * sin(vCurlEnergy * 3.6 + uTime * 0.9 + normal.y * 2.8 + normal.x * 2.1);

      vec3 rimHue = mix(uRimColorA, uRimColorB, iridPhase);
      vec3 interior = mix(uCoreColor, uMidColor, ridge * 0.65 + (1.0 - ndotv) * 0.35);

      // Subtle liquid-chrome specular sheen along displaced peaks
      vec3 lightDir = normalize(vec3(0.55, 0.72, 0.48));
      vec3 halfVec = normalize(lightDir + viewDir);
      float spec = pow(max(dot(normal, halfVec), 0.0), 44.0);
      vec3 specTint = mix(uRimColorA, uRimColorB, 0.65) * spec * (0.55 + uCursorProximity * 0.45);

      // Blend obsidian/indigo interior into glowing electric violet & cyan edges
      float glowGain = uRimBoost * (1.0 + uCursorProximity * 0.45);
      vec3 color = mix(interior, rimHue * (1.15 * glowGain), fresnel);
      color += rimHue * sharpEdge * (0.95 * glowGain) + specTint;

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    precision: 'mediump',
    uniforms: {
      uTime: { value: 0 },
      uCursorProximity: { value: 0 },
      uCursorDir: { value: new THREE.Vector3(0, 0, 1) },
      uMotionScale: { value: 1 },
      uCoreColor: { value: new THREE.Color(0x070514) },
      uMidColor: { value: new THREE.Color(0x1e1b4b) },
      uRimColorA: { value: new THREE.Color(0x8b5cf6) },
      uRimColorB: { value: new THREE.Color(0x06b6d4) },
      uRimBoost: { value: 1.32 },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 2. Scroll-Driven Multi-Target GPU Particle Morphing Shader (THREE.Points + BufferGeometry)
 * - 4 pre-computed 3D formation attributes: aPosHero, aPosArena, aPosStudio, aPosOrbit
 * - Smooth uMorphProgress [0..3] synced to scroll with 3D curl-noise swirl turbulence
 * - Cursor magnetic repulsion + velocity wake + velocity-based color shifting:
 *   violet (#8B5CF6) -> electric cyan (#06B6D4) -> iridescent white on fast movement
 */
export function createGpuParticleFieldMaterial(): THREE.ShaderMaterial {
  const vertexShader = /* glsl */ `
    precision mediump float;

    attribute vec3 aPosHero;
    attribute vec3 aPosArena;
    attribute vec3 aPosStudio;
    attribute vec3 aPosOrbit;
    attribute float aSize;
    attribute float aPhase;
    attribute float aColorBias;
    attribute vec3 aRandom;

    uniform float uTime;
    uniform float uPixelRatio;
    uniform float uMorphProgress;
    uniform float uMorphVelocity;
    uniform vec3 uMouse3D;
    uniform vec3 uMouseVel3D;
    uniform float uMouseStrength;
    uniform float uCursorVelocity;
    uniform float uMotionScale;

    varying float vColorBias;
    varying float vAlpha;
    varying float vVelocityEnergy;
    varying float vRepelHeat;
    varying float vPhase;

    ${GLSL_SIMPLEX_AND_CURL_NOISE}

    mat2 rot2D(float angle) {
      float c = cos(angle);
      float s = sin(angle);
      return mat2(c, -s, s, c);
    }

    void main() {
      // Smooth piecewise 4-formation weights from uMorphProgress in [0.0, 3.0]
      float p = clamp(uMorphProgress, 0.0, 3.0);

      // Subtle per-particle stagger so particles peel off and re-assemble organically
      float stagger = (aRandom.x - 0.5) * 0.14;

      float t01 = smoothstep(0.0, 1.0, clamp(p + stagger * sin(clamp(p, 0.0, 1.0) * 3.14159), 0.0, 1.0));
      float t12 = smoothstep(0.0, 1.0, clamp((p - 1.0) + stagger * sin(clamp(p - 1.0, 0.0, 1.0) * 3.14159), 0.0, 1.0));
      float t23 = smoothstep(0.0, 1.0, clamp((p - 2.0) + stagger * sin(clamp(p - 2.0, 0.0, 1.0) * 3.14159), 0.0, 1.0));

      // Formation 1: Hero 3D Acoustic Torus / Soundwave Vortex with harmonic breathing
      vec3 posHero = aPosHero;
      float heroAngle = atan(posHero.z, posHero.x);
      float acousticPulse = sin(heroAngle * 5.0 - uTime * 2.1 + aPhase) * 0.11 * uMotionScale;
      vec3 heroDir = normalize(posHero + vec3(0.0001));
      posHero += heroDir * acousticPulse;
      posHero.xz = rot2D(uTime * 0.14 * uMotionScale) * posHero.xz;

      // Formation 2: Growth Promise & Competitions 3D Interconnected Neural Constellation
      vec3 posArena = aPosArena;
      posArena.xz = rot2D(uTime * 0.06 * uMotionScale) * posArena.xz;
      posArena.y += sin(uTime * 1.15 + aPhase * 2.0) * 0.08 * uMotionScale;

      // Formation 3: Skill Studio Wide 3D Acoustic Horizon Wave rippling softly
      vec3 posStudio = aPosStudio;
      float waveA = sin(posStudio.x * 0.58 + uTime * 1.15 * uMotionScale) * 0.34;
      float waveB = cos(posStudio.z * 0.62 - uTime * 0.85 * uMotionScale + aPhase * 0.4) * 0.24;
      float waveC = sin((posStudio.x - posStudio.z) * 0.36 + uTime * 0.65 * uMotionScale) * 0.16;
      posStudio.y += (waveA + waveB + waveC) * uMotionScale;

      // Formation 4: Core Committee & Footer Tilted 3D Spiral Galaxy / Orbital Ring
      vec3 posOrbit = aPosOrbit;
      float orbitRadius = max(0.8, length(posOrbit.xz));
      float keplerSpin = (uTime * (0.28 / pow(orbitRadius, 0.42))) * uMotionScale;
      posOrbit.xz = rot2D(keplerSpin) * posOrbit.xz;
      // Tilt the spiral galaxy cleanly for dramatic leadership framing
      posOrbit.yz = rot2D(0.42) * posOrbit.yz;
      posOrbit.xy = rot2D(-0.18) * posOrbit.xy;

      // Blend sequentially across the 4 formations
      vec3 morphedPos = mix(posHero, posArena, t01);
      morphedPos = mix(morphedPos, posStudio, t12);
      morphedPos = mix(morphedPos, posOrbit, t23);

      // Mid-transition organic swirl envelope (peaks at 0.5, 1.5, 2.5)
      float seg01 = sin(t01 * 3.14159265) * (1.0 - step(1.0, p));
      float seg12 = sin(t12 * 3.14159265) * step(1.0, p) * (1.0 - step(2.0, p));
      float seg23 = sin(t23 * 3.14159265) * step(2.0, p);
      float morphEnvelope = clamp(seg01 + seg12 + seg23, 0.0, 1.0);

      // 3D Curl-Noise Turbulence during scroll morph transitions
      vec3 curlSample = morphedPos * 0.34 + vec3(uTime * 0.22, p * 0.9, -uTime * 0.17) + aRandom * 0.45;
      vec3 curlVec = curlNoise(curlSample);
      float swirlAmp = (0.14 + morphEnvelope * (1.55 + uMorphVelocity * 0.95)) * uMotionScale;
      vec3 pos = morphedPos + curlVec * swirlAmp;

      // Subtle vortex twist around Y while morphing between formations
      float twistAngle = morphEnvelope * (0.65 + aRandom.y * 0.45) * uMotionScale;
      pos.xz = rot2D(twistAngle) * pos.xz;

      // Cursor Magnetic Repulsion + Velocity Wake in 3D space
      vec3 toParticle = pos - uMouse3D;
      float dist = length(toParticle);
      float influenceRadius = 4.6 + clamp(uCursorVelocity, 0.0, 1.6) * 1.4;
      float proximity = 1.0 - smoothstep(0.0, influenceRadius, dist);
      float magneticField = proximity * proximity * uMouseStrength * uMotionScale;

      vec3 safeDir = dist > 0.001 ? toParticle / dist : vec3(0.0, 1.0, 0.0);
      vec3 swirlTangent = normalize(cross(vec3(0.15, 0.25, 1.0), safeDir) + vec3(0.0001));

      // Strong magnetic push + helical wake along cursor motion vector
      float repelStrength = (1.65 + uCursorVelocity * 1.85) * magneticField;
      pos += safeDir * repelStrength;
      pos += swirlTangent * (magneticField * (0.85 + uCursorVelocity * 0.9) * sin(uTime * 1.6 + aPhase));
      pos += uMouseVel3D * (magneticField * 0.55);

      // Compute combined kinetic velocity energy for color shifting:
      // 0.0 = calm violet, ~0.5 = electric cyan, 1.0+ = iridescent white burst
      float curlSpeed = clamp(length(curlVec) * morphEnvelope * 0.42, 0.0, 1.0);
      float cursorBoost = proximity * clamp(uCursorVelocity * 1.15 + 0.28, 0.0, 1.8) * uMouseStrength;
      float scrollBoost = clamp(uMorphVelocity * (0.55 + morphEnvelope * 0.95), 0.0, 1.25);
      float velocityEnergy = clamp(cursorBoost * 0.92 + scrollBoost * 0.68 + curlSpeed * 0.55, 0.0, 1.45);

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      float depth = max(1.4, -mvPosition.z);

      float twinkle = 0.72 + 0.28 * sin(uTime * 1.9 + aPhase * 6.2831);
      float sizeBoost = 1.0 + magneticField * 0.72 + clamp(velocityEnergy, 0.0, 1.0) * 0.35;
      gl_PointSize = clamp((aSize * sizeBoost * uPixelRatio * 23.0) / depth, 1.6, 40.0);
      gl_Position = projectionMatrix * mvPosition;

      vColorBias = aColorBias;
      vAlpha = twinkle * (1.0 - smoothstep(5.0, 46.0, depth));
      vVelocityEnergy = velocityEnergy;
      vRepelHeat = clamp(magneticField * (0.8 + uCursorVelocity * 0.9), 0.0, 1.0);
      vPhase = aPhase;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform float uOpacity;
    uniform vec3 uVioletColor;
    uniform vec3 uCyanColor;
    uniform vec3 uHotWhiteColor;
    uniform float uDarkMode;

    varying float vColorBias;
    varying float vAlpha;
    varying float vVelocityEnergy;
    varying float vRepelHeat;
    varying float vPhase;

    void main() {
      vec2 centered = gl_PointCoord - vec2(0.5);
      float dist = length(centered);
      if (dist > 0.5) discard;

      // Soft circular radial bokeh falloff (zero square pixel edges)
      float core = exp(-dist * dist * 19.0);
      float halo = 1.0 - smoothstep(0.04, 0.5, dist);
      float alpha = (core * 0.8 + halo * 0.36) * vAlpha * uOpacity;

      // Velocity-based color shifting:
      // Calm: violet (#8B5CF6) with subtle per-particle cyan variation
      // Medium velocity: electric cyan (#06B6D4)
      // High velocity / magnetic repulsion: luminous iridescent white
      float cyanShift = clamp(vColorBias * 0.42 + smoothstep(0.08, 0.62, vVelocityEnergy) * 0.88, 0.0, 1.0);
      vec3 baseTone = mix(uVioletColor, uCyanColor, cyanShift);

      float whiteShift = smoothstep(0.55, 1.18, vVelocityEnergy + vRepelHeat * 0.45);
      // Subtle iridescent prismatic glint at peak velocity
      vec3 iridTint = vec3(
        0.95 + 0.05 * sin(uTime * 3.5 + vPhase * 4.0),
        0.97 + 0.03 * sin(uTime * 3.5 + vPhase * 4.0 + 2.094),
        1.0
      );
      vec3 hotTarget = uHotWhiteColor * iridTint;
      vec3 finalColor = mix(baseTone, hotTarget, whiteShift);

      // Luminous bloom lift on dark mode when cursor or scroll morph excites particles
      float bloomLift = 1.0 + (vVelocityEnergy * 0.38 + vRepelHeat * 0.48) * (0.35 + 0.65 * uDarkMode);
      finalColor *= bloomLift;

      // Boost core crispness on light mode so particles stay legible on alabaster canvas
      float modeAlphaScale = mix(0.86 + whiteShift * 0.14, 1.0, uDarkMode);

      gl_FragColor = vec4(finalColor, clamp(alpha * modeAlphaScale, 0.0, 1.0));
    }
  `;

  return new THREE.ShaderMaterial({
    precision: 'mediump',
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uMorphProgress: { value: 0 },
      uMorphVelocity: { value: 0 },
      uMouse3D: { value: new THREE.Vector3(0, 0, 2.5) },
      uMouseVel3D: { value: new THREE.Vector3(0, 0, 0) },
      uMouseStrength: { value: 0 },
      uCursorVelocity: { value: 0 },
      uMotionScale: { value: 1 },
      uOpacity: { value: 0.78 },
      uVioletColor: { value: new THREE.Color(0x8b5cf6) },
      uCyanColor: { value: new THREE.Color(0x06b6d4) },
      uHotWhiteColor: { value: new THREE.Color(0xf8fbff) },
      uDarkMode: { value: 1 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * 3. 30-Second Speaker Booth: GLSL Audio-Reactive Liquid Orb Shader
 * - Bass: low-frequency slow volumetric bulge
 * - Mids: organic surface wave speed (integrated uWavePhase) & flowing liquid ridges
 * - Treble: high-frequency iridescent shimmer & emissive bloom intensity
 */
export function createAudioReactiveOrbMaterial(): THREE.ShaderMaterial {
  const vertexShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform float uWavePhase;
    uniform float uBass;
    uniform float uMid;
    uniform float uTreble;
    uniform float uVolume;
    uniform float uMotionScale;

    varying vec3 vWorldNormal;
    varying vec3 vWorldPosition;
    varying float vDisplacement;
    varying float vShimmer;

    ${GLSL_SIMPLEX_AND_CURL_NOISE}

    vec3 computeAudioSurface(vec3 basePos, vec3 baseNorm, out float totalDisp, out float shimmerOut) {
      // 1. Bass -> low-frequency slow volumetric bulge
      float bassBulge = uBass * 0.22 * uMotionScale;
      float lowWave = snoise(basePos * 1.15 + vec3(uTime * 0.35, -uTime * 0.28, uTime * 0.22));
      float bassDisp = lowWave * (0.05 + uBass * 0.24) * uMotionScale;

      // 2. Mids -> organic surface wave speed & curl liquid waves
      vec3 midSample = basePos * 2.15 + vec3(uWavePhase * 0.42, -uWavePhase * 0.36, uWavePhase * 0.28);
      vec3 curl = curlNoise(midSample);
      float midWave = snoise(basePos * 2.55 + curl * 0.32 + vec3(0.0, uWavePhase * 0.65, -uWavePhase * 0.45));
      float midDisp = midWave * (0.04 + uMid * 0.2) * uMotionScale;

      // 3. Treble -> high-frequency iridescent micro-shimmer ripples
      float hiWave = snoise(basePos * 5.6 + vec3(uTime * 2.8, -uTime * 2.3, uTime * 1.9));
      float trebleDisp = hiWave * (0.012 + uTreble * 0.095) * uMotionScale;

      totalDisp = bassBulge + bassDisp + midDisp + trebleDisp;
      shimmerOut = clamp(abs(hiWave) * (0.35 + uTreble * 1.35) + length(curl) * 0.25 * uMid, 0.0, 2.0);

      return basePos * (1.0 + bassBulge) + baseNorm * (bassDisp + midDisp + trebleDisp);
    }

    void main() {
      vec3 baseNorm = normalize(normal);

      vec3 upRef = abs(baseNorm.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 tangent = normalize(cross(upRef, baseNorm));
      vec3 bitangent = normalize(cross(baseNorm, tangent));

      float dispC;
      float shimmerC;
      vec3 displacedPos = computeAudioSurface(position, baseNorm, dispC, shimmerC);

      float eps = 0.035;
      float dT;
      float sT;
      float dB;
      float sB;
      vec3 posT = computeAudioSurface(position + tangent * eps, normalize(position + tangent * eps), dT, sT);
      vec3 posB = computeAudioSurface(position + bitangent * eps, normalize(position + bitangent * eps), dB, sB);

      vec3 perturbedNormal = normalize(cross(posT - displacedPos, posB - displacedPos));
      if (dot(perturbedNormal, baseNorm) < 0.0) {
        perturbedNormal = -perturbedNormal;
      }

      vec4 worldPos = modelMatrix * vec4(displacedPos, 1.0);
      vWorldPosition = worldPos.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * perturbedNormal);
      vDisplacement = dispC;
      vShimmer = shimmerC;

      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform float uBass;
    uniform float uMid;
    uniform float uTreble;
    uniform float uVolume;
    uniform float uPitch;
    uniform float uDarkMode;
    uniform vec3 uBaseColor;
    uniform vec3 uVioletColor;
    uniform vec3 uCyanColor;
    uniform vec3 uPeakColor;

    varying vec3 vWorldNormal;
    varying vec3 vWorldPosition;
    varying float vDisplacement;
    varying float vShimmer;

    void main() {
      vec3 normal = normalize(vWorldNormal);
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);

      float ndotv = clamp(dot(viewDir, normal), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.85);
      float razorRim = pow(1.0 - ndotv, 5.0);

      // Pitch & treble iridescent spectrum modulation
      float iridAngle = vShimmer * 2.2 + normal.y * 2.6 + uTime * (0.9 + uTreble * 2.5);
      float spectralMix = clamp(0.5 + 0.5 * sin(iridAngle) * 0.55 + (uPitch - 0.5) * 0.85, 0.0, 1.0);

      vec3 primaryEdge = mix(uVioletColor, uCyanColor, spectralMix);
      vec3 peakEdge = mix(primaryEdge, uPeakColor, smoothstep(0.45, 0.95, uVolume * 0.7 + uTreble * 0.5));

      // Crest highlights on bass/mid surface waves
      float waveCrest = smoothstep(-0.08, 0.24, vDisplacement);
      vec3 interior = mix(uBaseColor, primaryEdge * (0.45 + 0.35 * (1.0 - uDarkMode)), waveCrest * (0.55 + uMid * 0.45));

      // Specular studio key reflection
      vec3 keyDir = normalize(vec3(0.55, 0.7, 0.45));
      vec3 halfVec = normalize(keyDir + viewDir);
      float spec = pow(max(dot(normal, halfVec), 0.0), 36.0);

      // Treble drives iridescent shimmer & emissive bloom intensity (> 0.85 blooms via UnrealBloomPass)
      float bloomDrive = mix(0.88, 1.25, uDarkMode) + uTreble * 1.15 + uVolume * 0.55;
      float shimmerGlint = pow(clamp(vShimmer * 0.65, 0.0, 1.0), 2.2) * (0.28 + uTreble * 0.85);

      vec3 color = mix(interior, peakEdge * bloomDrive, fresnel);
      color += peakEdge * razorRim * (0.85 + uTreble * 0.95);
      color += mix(uCyanColor, vec3(1.0), 0.5) * (spec * 0.65 + shimmerGlint * 0.48);

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    precision: 'mediump',
    uniforms: {
      uTime: { value: 0 },
      uWavePhase: { value: 0 },
      uBass: { value: 0.06 },
      uMid: { value: 0.05 },
      uTreble: { value: 0.04 },
      uVolume: { value: 0.07 },
      uPitch: { value: 0.35 },
      uMotionScale: { value: 1 },
      uDarkMode: { value: 1 },
      uBaseColor: { value: new THREE.Color(0x090718) },
      uVioletColor: { value: new THREE.Color(0x8b5cf6) },
      uCyanColor: { value: new THREE.Color(0x06b6d4) },
      uPeakColor: { value: new THREE.Color(0xec4899) },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 4. Full-Viewport Liquid Plasma Ripple Backdrop Shader (Behind 3D Floating Core)
 * - Simulates dark liquid obsidian / iridescent plasma (Dark Mode) and
 *   pearlescent silver-indigo caustics (Light Mode).
 * - Driven by smoothed cursor position (uMouse), velocity (uVelocity), and an 8-node
 *   expanding ripple trail buffer (uTrail) that dissipates smoothly over ~1.2 seconds.
 * - Restrained contrast keeps all foreground typography razor-sharp and WCAG legible.
 */
export function createLiquidPlasmaBackdropMaterial(): THREE.ShaderMaterial {
  const vertexShader = /* glsl */ `
    precision mediump float;

    varying vec2 vUv;

    void main() {
      vUv = uv;
      // Render at far clip depth behind all 3D scene geometry without perspective distortion
      gl_Position = vec4(position.xy, 0.9998, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    precision mediump float;

    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform vec2 uVelocity;
    uniform float uSpeed;
    uniform vec4 uTrail[8];
    uniform vec3 uBgColor;
    uniform vec3 uDarkPrimary;
    uniform vec3 uDarkSecondary;
    uniform vec3 uDarkTertiary;
    uniform vec3 uLightPrimary;
    uniform vec3 uLightSecondary;
    uniform vec3 uLightTertiary;
    uniform float uDarkMode;
    uniform float uImmersion;
    uniform float uMotionScale;
    uniform float uQuality;

    varying vec2 vUv;

    ${GLSL_SIMPLEX_AND_CURL_NOISE}

    float liquidField(vec2 p, float t, float detailMix) {
      float n1 = snoise(vec3(p * 1.45, t * 0.14));
      vec2 warp = vec2(
        snoise(vec3(p * 1.85 + vec2(3.1, 1.7), t * 0.18 + n1 * 0.35)),
        snoise(vec3(p * 1.85 + vec2(-2.4, 4.3), -t * 0.16 + n1 * 0.35))
      );
      float n2 = snoise(vec3((p + warp * 0.36) * 2.35, t * 0.22));
      float n3 = snoise(vec3((p - warp * 0.22) * 4.1, t * 0.28)) * detailMix;
      return n1 * 0.45 + n2 * 0.42 + n3 * 0.13;
    }

    void main() {
      float aspect = max(uResolution.x, 1.0) / max(uResolution.y, 1.0);
      vec2 aspectScale = vec2(aspect, 1.0);
      vec2 p = (vUv - 0.5) * aspectScale;
      float t = uTime * (0.35 + 0.65 * uMotionScale);
      float detailMix = mix(0.28, 1.0, uQuality);

      // 1. Accumulate cursor-driven expanding ripples & ~1.2s dissipating energy trail
      float rippleWave = 0.0;
      float wakeGlow = 0.0;
      vec2 fluidWarp = vec2(0.0);

      for (int i = 0; i < 8; i++) {
        vec4 node = uTrail[i];
        float age = uTime - node.z;
        float valid = step(0.001, node.w) * step(0.0, age) * step(age, 1.32);
        // Smooth ~1.2s dissipation envelope
        float decay = exp(-age * 2.15) * smoothstep(1.26, 0.02, age) * valid * node.w;

        vec2 delta = (vUv - node.xy) * aspectScale;
        float dist = length(delta);
        vec2 dir = delta / max(dist, 0.001);

        // Expanding concentric liquid wavefront
        float waveRadius = 0.025 + age * 0.27;
        float bandDist = dist - waveRadius;
        float ringEnv = exp(-bandDist * bandDist * (75.0 / (1.0 + age * 1.8)));
        float phase = sin(dist * 32.0 - age * 11.5);
        float ringPulse = ringEnv * (0.58 + 0.42 * phase) * decay;

        // Soft luminous plasma wake along cursor trajectory
        float trailSpot = exp(-dist * dist * (18.0 + age * 22.0)) * decay;

        rippleWave += ringPulse;
        wakeGlow += trailSpot;
        fluidWarp += dir * (ringPulse * 0.075 + trailSpot * 0.032);
      }

      // Immediate velocity-stretched plasma droplet right at smoothed uMouse
      vec2 mDelta = (vUv - uMouse) * aspectScale;
      vec2 velScaled = uVelocity * aspectScale;
      float velMag = length(velScaled);
      vec2 velDir = velMag > 0.001 ? velScaled / velMag : vec2(1.0, 0.0);
      float alongVel = dot(mDelta, velDir);
      vec2 perpVel = mDelta - velDir * alongVel;
      float stretch = 1.0 + min(velMag * 1.35, 1.8);
      float stretchedDistSq = dot(perpVel, perpVel) + (alongVel / stretch) * (alongVel / stretch);
      float cursorWake = exp(-stretchedDistSq * 21.0) * clamp(uSpeed * 0.85, 0.0, 1.15);

      wakeGlow = clamp(wakeGlow + cursorWake * 0.72, 0.0, 1.65);
      rippleWave = clamp(rippleWave, 0.0, 1.45);

      // 2. Domain-warped liquid obsidian / pearlescent caustic field with chromatic dispersion
      vec2 dispAxis = normalize(fluidWarp + velDir * 0.002 + vec2(0.0005, 0.0003));
      float dispersionAmt = (0.007 + rippleWave * 0.024 + wakeGlow * 0.015) * uMotionScale;
      vec2 warpedP = p + fluidWarp * 1.15 - velScaled * (cursorWake * 0.065);

      float fR = liquidField(warpedP + dispAxis * dispersionAmt, t, detailMix);
      float fG = liquidField(warpedP, t + 0.05, detailMix);
      float fB = liquidField(warpedP - dispAxis * dispersionAmt, t + 0.1, detailMix);

      // Caustic ridge filaments derived from zero-crossings of the liquid noise
      float causticR = pow(1.0 - min(abs(fR), 1.0), 3.6);
      float causticG = pow(1.0 - min(abs(fG), 1.0), 3.6);
      float causticB = pow(1.0 - min(abs(fB), 1.0), 3.6);
      vec3 chromaticCaustics = vec3(causticR, causticG, causticB);

      // Ambient dark obsidian / light alabaster fluid folds
      float fold = smoothstep(-0.55, 0.65, fG);
      float vignette = 1.0 - smoothstep(0.32, 1.48, length(p));

      // 3. Dark Mode: Liquid obsidian + Neural Intent adaptive dispersion colors
      vec3 darkObsidian = uBgColor + vec3(0.012, 0.011, 0.028) * fold * (0.65 + 0.35 * vignette);
      vec3 darkPrimary = mix(uDarkPrimary, vec3(0.38, 0.32, 0.86), uImmersion * 0.25);
      vec3 darkSecondary = mix(uDarkSecondary, vec3(0.95, 0.68, 0.24), uImmersion * 0.25);
      vec3 darkTertiary = uDarkTertiary;

      // Restrained ambient liquid caustics
      float ambientCaustic = (causticR + causticG + causticB) * 0.333;
      vec3 darkAmbient = mix(darkPrimary, darkSecondary, smoothstep(-0.35, 0.45, fB)) * ambientCaustic * 0.095;

      // Chromatic dispersion energy ripples & cursor trails
      vec3 darkTrailDispersion =
        darkTertiary * chromaticCaustics.r * (0.22 * wakeGlow + 0.26 * rippleWave) +
        darkSecondary * chromaticCaustics.g * (0.30 * wakeGlow + 0.40 * rippleWave) +
        darkPrimary * chromaticCaustics.b * (0.34 * wakeGlow + 0.36 * rippleWave);

      // Razor-soft luminous ridge crest on the expanding ripple wavefront
      float rippleCrest = smoothstep(0.18, 0.95, rippleWave);
      vec3 darkRippleHighlight = mix(darkPrimary, darkSecondary, 0.62) * (rippleCrest * 0.21 + wakeGlow * 0.08);

      vec3 darkColor = darkObsidian + darkAmbient + darkTrailDispersion * 0.62 + darkRippleHighlight;
      // Keep dark backdrop safely restrained below UnrealBloomPass threshold (~0.85) so text stays razor-sharp
      darkColor = min(darkColor, vec3(0.34, 0.36, 0.44));

      // 4. Light Mode: Editorial Alabaster + Pearlescent Persona Caustics
      vec3 lightSilver = vec3(0.84, 0.87, 0.96);
      vec3 lightPrimary = uLightPrimary;
      vec3 lightSecondary = uLightSecondary;
      vec3 lightTertiary = uLightTertiary;

      // Subtle pearlescent liquid folds (ultra-light so dark slate ink maintains > 10:1 contrast)
      vec3 lightColor = mix(uBgColor, lightSilver, fold * 0.16 * (0.55 + 0.45 * vignette));
      lightColor = mix(lightColor, lightPrimary, ambientCaustic * 0.055);

      // Prismatic cursor ripple dispersion
      float lightRippleMix = clamp(wakeGlow * 0.18 + rippleWave * 0.26, 0.0, 0.32);
      vec3 pearlTint =
        lightTertiary * chromaticCaustics.r * 0.42 +
        lightSecondary * chromaticCaustics.g * 0.48 +
        lightPrimary * chromaticCaustics.b * 0.55;
      lightColor = mix(lightColor, mix(lightSilver, pearlTint, 0.68), lightRippleMix);
      // Faint pearlescent specular glint along ripple crests
      lightColor += vec3(0.03, 0.035, 0.05) * smoothstep(0.25, 0.95, rippleWave);
      lightColor = clamp(lightColor, vec3(0.84, 0.86, 0.93), vec3(0.995, 0.996, 1.0));

      vec3 finalColor = mix(lightColor, darkColor, uDarkMode);
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `;

  const initialTrail = Array.from(
    { length: 8 },
    () => new THREE.Vector4(0.5, 0.5, -10.0, 0.0)
  );

  return new THREE.ShaderMaterial({
    precision: 'mediump',
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uSpeed: { value: 0 },
      uTrail: { value: initialTrail },
      uBgColor: { value: new THREE.Color(0x07070a) },
      uDarkPrimary: { value: new THREE.Color(0x7c3aed) },
      uDarkSecondary: { value: new THREE.Color(0x06b6d4) },
      uDarkTertiary: { value: new THREE.Color(0xd946ef) },
      uLightPrimary: { value: new THREE.Color(0x756be8) },
      uLightSecondary: { value: new THREE.Color(0x22aed4) },
      uLightTertiary: { value: new THREE.Color(0xc294eb) },
      uDarkMode: { value: 1 },
      uImmersion: { value: 0 },
      uMotionScale: { value: 1 },
      uQuality: { value: 1 },
    },
    vertexShader,
    fragmentShader,
    depthWrite: false,
    depthTest: true,
    fog: false,
  });
}

