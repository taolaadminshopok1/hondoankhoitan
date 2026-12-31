/**
 * HorrorVfxSystem.tsx
 * GPU BufferGeometry particle systems:
 * - Falling ash & pale dust (tro_tan)
 * - Anti-gravity rising crimson incense sparks (tan_nhang_nguoc)
 * - Slanted monsoon rain streaks across veranda & open skylight well (mua_san_hien)
 * - Floating dust motes illuminated near flashlight / altar (bui_den_pin)
 */
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface HorrorVfxProps {
  rainDensity: number;
  emberLift: number;
  ashCount?: number;
  compact?: boolean;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const HorrorVfxSystem: React.FC<HorrorVfxProps> = ({
  rainDensity,
  emberLift,
  ashCount = 260,
  compact = false,
}) => {
  const ashRef = useRef<THREE.Points>(null);
  const emberRef = useRef<THREE.Points>(null);
  const rainRef = useRef<THREE.LineSegments>(null);

  const spread = compact ? 3.8 : 13.5;
  const depth = compact ? 3.8 : 11.2;

  const ashData = useMemo(() => {
    const rand = seededRand(1997);
    const positions = new Float32Array(ashCount * 3);
    const speeds = new Float32Array(ashCount);
    for (let i = 0; i < ashCount; i++) {
      positions[i * 3] = (rand() - 0.5) * spread;
      positions[i * 3 + 1] = rand() * (compact ? 3.2 : 3.9);
      positions[i * 3 + 2] = (rand() - 0.5) * depth + (compact ? 0 : 0.4);
      speeds[i] = 0.08 + rand() * 0.22;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, speeds };
  }, [ashCount, spread, depth, compact]);

  const emberCount = compact ? 90 : 120;
  const emberData = useMemo(() => {
    const rand = seededRand(317);
    const positions = new Float32Array(emberCount * 3);
    const speeds = new Float32Array(emberCount);
    const phases = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      positions[i * 3] = (rand() - 0.5) * (compact ? 2.4 : 4.6);
      positions[i * 3 + 1] = rand() * 2.8;
      positions[i * 3 + 2] = (compact ? 0 : -1.1) + (rand() - 0.5) * (compact ? 2.2 : 3.2);
      speeds[i] = 0.28 + rand() * 0.65;
      phases[i] = rand() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, speeds, phases };
  }, [emberCount, compact]);

  const rainCount = compact ? 0 : 320;
  const rainGeo = useMemo(() => {
    if (rainCount === 0) return null;
    const rand = seededRand(714);
    const positions = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      const inSkylight = i > rainCount * 0.62;
      const x = inSkylight ? (rand() - 0.5) * 2.9 : (rand() - 0.5) * 15.0;
      const z = inSkylight ? -3.35 + (rand() - 0.5) * 1.55 : 3.65 + rand() * 3.4;
      const y = rand() * 4.8;
      const len = 0.34 + rand() * 0.28;
      const idx = i * 6;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      positions[idx + 3] = x - 0.04;
      positions[idx + 4] = y - len;
      positions[idx + 5] = z + 0.02;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [rainCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (ashRef.current) {
      const pos = ashRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ashCount; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        y -= ashData.speeds[i] * dt * (1.0 - emberLift * 0.55);
        x += Math.sin(t * 0.6 + i) * 0.04 * dt;
        if (y < 0.05) y = compact ? 3.2 : 3.7;
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
    }

    if (emberRef.current) {
      const pos = emberRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const liftMul = 0.25 + emberLift * 1.35;
      for (let i = 0; i < emberCount; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        y += emberData.speeds[i] * dt * liftMul;
        x += Math.sin(t * 1.8 + emberData.phases[i]) * 0.14 * dt;
        if (y > 3.25) y = 0.15;
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
      const mat = emberRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.18 + emberLift * 0.78;
    }

    if (rainRef.current && rainGeo) {
      const pos = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const speed = 7.8 * (0.45 + rainDensity * 0.75);
      for (let i = 0; i < rainCount; i++) {
        const idx = i * 2;
        let y1 = pos.getY(idx);
        let y2 = pos.getY(idx + 1);
        const len = y1 - y2;
        y1 -= speed * dt;
        y2 = y1 - len;
        if (y1 < -0.1) {
          y1 = 4.6 + (i % 7) * 0.2;
          y2 = y1 - len;
        }
        pos.setY(idx, y1);
        pos.setY(idx + 1, y2);
      }
      pos.needsUpdate = true;
      const mat = rainRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = 0.08 + rainDensity * 0.34;
    }
  });

  return (
    <group name="vfx_particles_root">
      <points ref={ashRef} geometry={ashData.geo}>
        <pointsMaterial
          color="#C9C2B6"
          size={compact ? 0.028 : 0.036}
          transparent
          opacity={0.42}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points ref={emberRef} geometry={emberData.geo}>
        <pointsMaterial
          color="#EF2323"
          size={compact ? 0.038 : 0.046}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {rainGeo && (
        <lineSegments ref={rainRef} geometry={rainGeo}>
          <lineBasicMaterial color="#9BB4C9" transparent opacity={0.32} depthWrite={false} />
        </lineSegments>
      )}
    </group>
  );
};
