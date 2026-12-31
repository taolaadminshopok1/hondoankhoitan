/**
 * HorrorVfxSystem.tsx (v2.0)
 * Uses GPU InstancedMesh for falling ash, anti-gravity crimson incense embers,
 * and slanted monsoon rain streaks — dramatically lowering draw calls (< 5 draws total!).
 */
import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface HorrorVfxProps {
  rainDensity: number;
  emberLift: number;
  ashCount?: number;
  compact?: boolean;
  ashBurst?: number; // 0..1 spike triggered by Altar Blackout haunt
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
  ashCount = 240,
  compact = false,
  ashBurst = 0,
}) => {
  const ashMeshRef = useRef<THREE.InstancedMesh>(null);
  const emberMeshRef = useRef<THREE.InstancedMesh>(null);
  const rainMeshRef = useRef<THREE.InstancedMesh>(null);

  const spread = compact ? 3.8 : 13.8;
  const depth = compact ? 3.8 : 11.4;
  const emberCount = compact ? 75 : 130;
  const rainCount = compact ? 0 : 280;

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const ashParticles = useMemo(() => {
    const rand = seededRand(1999);
    return Array.from({ length: ashCount }, () => ({
      x: (rand() - 0.5) * spread,
      y: rand() * (compact ? 3.1 : 3.9),
      z: (rand() - 0.5) * depth + (compact ? 0 : 0.4),
      speed: 0.1 + rand() * 0.28,
      phase: rand() * Math.PI * 2,
      scale: 0.7 + rand() * 0.9,
    }));
  }, [ashCount, spread, depth, compact]);

  const emberParticles = useMemo(() => {
    const rand = seededRand(300);
    return Array.from({ length: emberCount }, () => ({
      x: (rand() - 0.5) * (compact ? 2.4 : 5.2),
      y: rand() * 2.9,
      z: (compact ? 0 : -1.1) + (rand() - 0.5) * (compact ? 2.2 : 3.6),
      speed: 0.34 + rand() * 0.78,
      phase: rand() * Math.PI * 2,
      scale: 0.65 + rand() * 0.85,
    }));
  }, [emberCount, compact]);

  const rainParticles = useMemo(() => {
    if (rainCount === 0) return [];
    const rand = seededRand(714);
    return Array.from({ length: rainCount }, (_, i) => {
      const inSkylight = i > rainCount * 0.64;
      return {
        x: inSkylight ? (rand() - 0.5) * 2.8 : (rand() - 0.5) * 15.2,
        y: rand() * 4.8,
        z: inSkylight ? -3.35 + (rand() - 0.5) * 1.5 : 3.55 + rand() * 3.8,
        len: 0.35 + rand() * 0.32,
        speed: 7.4 + rand() * 2.2,
      };
    });
  }, [rainCount]);

  const ashGeo = useMemo(() => new THREE.PlaneGeometry(0.026, 0.026), []);
  const emberGeo = useMemo(() => new THREE.PlaneGeometry(0.032, 0.032), []);
  const rainGeo = useMemo(() => new THREE.BoxGeometry(0.008, 1.0, 0.008), []);

  useEffect(() => {
    return () => {
      ashGeo.dispose();
      emberGeo.dispose();
      rainGeo.dispose();
    };
  }, [ashGeo, emberGeo, rainGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (ashMeshRef.current) {
      const burstMul = 1.0 + ashBurst * 3.5;
      for (let i = 0; i < ashCount; i++) {
        const p = ashParticles[i];
        p.y -= p.speed * dt * (1.0 - emberLift * 0.45) * burstMul;
        p.x += Math.sin(t * 0.8 + p.phase) * 0.08 * dt * burstMul;
        if (p.y < 0.06) p.y = compact ? 3.1 : 3.8;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(t * 0.7 + p.phase, t * 0.9, p.phase);
        const sc = p.scale * (1.0 + ashBurst * 0.7);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        ashMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      ashMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (emberMeshRef.current) {
      const liftMul = 0.25 + emberLift * 1.45 + ashBurst * 1.8;
      for (let i = 0; i < emberCount; i++) {
        const p = emberParticles[i];
        p.y += p.speed * dt * liftMul;
        p.x += Math.sin(t * 1.85 + p.phase) * 0.16 * dt;
        if (p.y > 3.35) p.y = 0.12;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, state.camera.rotation.y, t * 1.4 + p.phase);
        dummy.scale.setScalar(p.scale * (0.45 + emberLift * 0.85));
        dummy.updateMatrix();
        emberMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      emberMeshRef.current.instanceMatrix.needsUpdate = true;
      const mat = emberMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(1, 0.18 + emberLift * 0.76 + ashBurst * 0.65);
    }

    if (rainMeshRef.current && rainCount > 0) {
      for (let i = 0; i < rainCount; i++) {
        const p = rainParticles[i];
        p.y -= p.speed * dt * (0.4 + rainDensity * 0.85);
        if (p.y < -0.1) p.y = 4.7;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, -0.09);
        dummy.scale.set(1, p.len * (0.5 + rainDensity * 0.7), 1);
        dummy.updateMatrix();
        rainMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainMeshRef.current.instanceMatrix.needsUpdate = true;
      const mat = rainMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.06 + rainDensity * 0.34;
    }
  });

  return (
    <group name="vfx_instanced_root">
      <instancedMesh ref={ashMeshRef} args={[ashGeo, undefined, ashCount]} frustumCulled={false}>
        <meshBasicMaterial color="#CEC6B8" transparent opacity={0.44} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={emberMeshRef} args={[emberGeo, undefined, emberCount]} frustumCulled={false}>
        <meshBasicMaterial
          color="#EF2323"
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </instancedMesh>

      {rainCount > 0 && (
        <instancedMesh ref={rainMeshRef} args={[rainGeo, undefined, rainCount]} frustumCulled={false}>
          <meshBasicMaterial color="#A3BCCE" transparent opacity={0.32} depthWrite={false} />
        </instancedMesh>
      )}
    </group>
  );
};
