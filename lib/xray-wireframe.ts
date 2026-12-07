import * as THREE from 'three';

export interface SpatialTelemetrySnapshot {
  cameraFov: number;
  cameraZ: number;
  rendererLabel: 'WebGL2' | 'WebGL1' | 'CSS/2D';
}

/**
 * Shared zero-re-render telemetry bus updated directly from the persistent
 * Three.js stage render loop and read by the X-Ray Spatial Telemetry Bar.
 */
export const spatialTelemetryStore: SpatialTelemetrySnapshot = {
  cameraFov: 42.0,
  cameraZ: 5.55,
  rendererLabel: 'WebGL2',
};

/**
 * Creates a glowing laser-cyan holographic wireframe material for X-Ray Blueprint mode.
 */
export function createXrayWireframeMaterial(options?: {
  opacity?: number;
  emissiveIntensity?: number;
  color?: number;
  emissive?: number;
}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: options?.color ?? 0x06b6d4,
    emissive: options?.emissive ?? 0x22d3ee,
    emissiveIntensity: options?.emissiveIntensity ?? 1.65,
    wireframe: true,
    transparent: true,
    opacity: options?.opacity ?? 0.86,
    roughness: 0.22,
    metalness: 0.35,
    depthWrite: false,
  });
}

interface CachedLineState {
  colorHex: number;
  opacity: number;
  vertexColors: boolean;
}

function isInvisibleHitProxy(material: THREE.Material | THREE.Material[]): boolean {
  if (Array.isArray(material)) {
    return material.every((m) => m.visible === false || (m.transparent && m.opacity === 0));
  }
  if (material.visible === false) return true;
  if (material.transparent && material.opacity === 0) return true;
  return false;
}

/**
 * Traverses a Three.js Object3D tree and non-destructively swaps mesh materials
 * into glowing laser-cyan wireframe materials (preserving invisible hit proxies
 * and any mesh marked `userData.skipXray = true`), restoring the exact original
 * materials when toggled off.
 */
export function applyXrayWireframe(
  root: THREE.Object3D,
  enabled: boolean,
  xrayMaterial: THREE.MeshStandardMaterial,
  lineXrayColorHex = 0x22d3ee
): void {
  root.traverse((obj) => {
    if (obj.userData?.skipXray === true) return;

    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (enabled) {
        if (!mesh.userData.__xrayOrigMat) {
          if (isInvisibleHitProxy(mesh.material)) return;
          mesh.userData.__xrayOrigMat = mesh.material;
        }
        mesh.material = xrayMaterial;
      } else if (mesh.userData.__xrayOrigMat) {
        mesh.material = mesh.userData.__xrayOrigMat as
          | THREE.Material
          | THREE.Material[];
        delete mesh.userData.__xrayOrigMat;
      }
      return;
    }

    if (
      ((obj as THREE.Line).isLine || (obj as THREE.LineSegments).isLineSegments) &&
      (obj as THREE.Line).material instanceof THREE.LineBasicMaterial
    ) {
      const line = obj as THREE.Line;
      const mat = line.material as THREE.LineBasicMaterial;
      if (enabled) {
        if (!line.userData.__xrayOrigLine) {
          line.userData.__xrayOrigLine = {
            colorHex: mat.color.getHex(),
            opacity: mat.opacity,
            vertexColors: mat.vertexColors,
          } satisfies CachedLineState;
        }
        mat.vertexColors = false;
        mat.color.setHex(lineXrayColorHex);
        mat.opacity = Math.max(mat.opacity, 0.85);
        mat.needsUpdate = true;
      } else if (line.userData.__xrayOrigLine) {
        const cached = line.userData.__xrayOrigLine as CachedLineState;
        mat.vertexColors = cached.vertexColors;
        mat.color.setHex(cached.colorHex);
        mat.opacity = cached.opacity;
        mat.needsUpdate = true;
        delete line.userData.__xrayOrigLine;
      }
    }
  });
}
