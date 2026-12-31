/**
 * GlbExporter.ts
 * Exports any Three.js Object3D (single horror item or full ancestral house)
 * as a binary .GLB file (Y-up metric scale, PBR Metallic-Roughness) for Godot 4.x.
 * Safely swaps custom ShaderMaterials for MeshStandardMaterial placeholders
 * so GLTFExporter and Godot 4's glTF importer succeed with zero errors.
 */
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

export interface ExportStats {
  filename: string;
  byteLength: number;
  meshCount: number;
  triangleCount: number;
}

function cloneAndSanitizeForGLB(source: THREE.Object3D): THREE.Object3D {
  const clone = source.clone(true);
  clone.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mat = child.material;
      if (mat instanceof THREE.ShaderMaterial) {
        const isSmoke = mat.name.includes('smoke');
        const isFlame = mat.name.includes('flame');
        const isSpirit = mat.name.includes('spirit');
        const isRain = mat.name.includes('rain');
        const isShaft = mat.name.includes('shaft');
        child.material = new THREE.MeshStandardMaterial({
          name: `${mat.name}_godot_placeholder`,
          color: isFlame ? '#D97706' : isSpirit ? '#1A1214' : isRain ? '#415A77' : isShaft ? '#84A7C7' : '#C8C2B8',
          emissive: isFlame ? '#EA580C' : isSpirit ? '#DC2626' : isShaft ? '#6F92B2' : '#000000',
          emissiveIntensity: isFlame ? 2.0 : isSpirit ? 0.65 : isShaft ? 0.45 : 0.0,
          roughness: isRain ? 0.14 : 0.85,
          metalness: 0.0,
          transparent: isSmoke || isFlame || isRain || isShaft,
          depthWrite: !(isSmoke || isFlame || isRain || isShaft),
          opacity: isShaft ? 0.14 : isSmoke ? 0.45 : isRain ? 0.35 : 0.9,
        });
      }
    }
  });
  return clone;
}

export function measureObjectStats(obj: THREE.Object3D): { meshCount: number; triangleCount: number; vertexCount: number } {
  let meshCount = 0;
  let triangleCount = 0;
  let vertexCount = 0;
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry) {
      meshCount += 1;
      const geo = child.geometry;
      const pos = geo.attributes.position;
      if (pos) vertexCount += pos.count;
      if (geo.index) {
        triangleCount += Math.floor(geo.index.count / 3);
      } else if (pos) {
        triangleCount += Math.floor(pos.count / 3);
      }
    }
  });
  return { meshCount, triangleCount, vertexCount };
}

export async function exportObjectToGLB(source: THREE.Object3D, filename: string): Promise<ExportStats> {
  const sanitized = cloneAndSanitizeForGLB(source);
  const stats = measureObjectStats(sanitized);
  const exporter = new GLTFExporter();

  const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      sanitized,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const jsonStr = JSON.stringify(result);
          resolve(new TextEncoder().encode(jsonStr).buffer);
        }
      },
      (err) => reject(err),
      { binary: true, includeCustomExtensions: false }
    );
  });

  const safeName = filename.endsWith('.glb') ? filename : `${filename}.glb`;
  const blob = new Blob([arrayBuffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return {
    filename: safeName,
    byteLength: arrayBuffer.byteLength,
    meshCount: stats.meshCount,
    triangleCount: stats.triangleCount,
  };
}

export function exportCatalogJson(data: unknown, filename = 'ITEMS_3D_DATABASE.json'): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
