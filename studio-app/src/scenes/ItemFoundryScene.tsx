import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { ITEMS_CATALOG, ITEM_CATEGORY_LABELS, ZONE_LABELS } from '../data/studioData';
import rawCatalog from '../../../docs/03-assets-catalog/ITEMS_3D_DATABASE.json';
import { buildHorrorItem } from '../engine/geometry/HorrorItemsBuilder';
import { exportCatalogJson, exportObjectToGLB, measureObjectStats } from '../engine/exporter/GlbExporter';
import { DownloadIcon } from '../ui/Icons';

type RenderMode = 'pbr' | 'wireframe' | 'clay';

interface TurntableProps {
  itemId: string;
  renderMode: RenderMode;
  autoRotate: boolean;
  onReady: (root: THREE.Group, stats: { meshCount: number; triangleCount: number; vertexCount: number }) => void;
}

const ItemTurntableStage: React.FC<TurntableProps> = ({ itemId, renderMode, autoRotate, onReady }) => {
  const holderRef = useRef<THREE.Group>(null);
  const built = useMemo(() => buildHorrorItem(itemId), [itemId]);
  const originalMats = useRef<Map<THREE.Mesh, THREE.Material | THREE.Material[]>>(new Map());

  const { scaleFactor, centerY } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(built.group);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.12);
    const s = 1.18 / maxDim;
    return { scaleFactor: s, centerY: -box.min.y * s };
  }, [built]);

  useEffect(() => {
    originalMats.current.clear();
    built.group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        originalMats.current.set(child, child.material);
      }
    });
    const stats = measureObjectStats(built.group);
    onReady(built.group, stats);
  }, [built, onReady]);

  useEffect(() => {
    const clayMat = new THREE.MeshStandardMaterial({ color: '#B4AEA4', roughness: 0.78, metalness: 0.05 });
    const wireMat = new THREE.MeshBasicMaterial({ color: '#DC2626', wireframe: true });

    built.group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const orig = originalMats.current.get(child);
        if (!orig) return;
        if (renderMode === 'pbr') {
          child.material = orig;
        } else if (renderMode === 'clay') {
          child.material = clayMat;
        } else {
          child.material = wireMat;
        }
      }
    });

    return () => {
      clayMat.dispose();
      wireMat.dispose();
    };
  }, [built, renderMode]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    built.animatedMaterials.forEach((mat) => {
      if (mat.uniforms.uTime) mat.uniforms.uTime.value = t;
    });
    if (built.pendulum) {
      built.pendulum.rotation.z = Math.sin(t * 2.2) * 0.14;
    }
    if (autoRotate && holderRef.current) {
      holderRef.current.rotation.y += Math.min(delta, 0.05) * 0.35;
    }
  });

  return (
    <group ref={holderRef} position={[0, centerY, 0]} scale={scaleFactor}>
      <primitive object={built.group} />
    </group>
  );
};

interface ItemFoundrySceneProps {
  initialItemId?: string;
  onNotify: (msg: string) => void;
}

export const ItemFoundryScene: React.FC<ItemFoundrySceneProps> = ({ initialItemId, onNotify }) => {
  const [selectedId, setSelectedId] = useState(initialItemId || ITEMS_CATALOG[0].id);
  const [renderMode, setRenderMode] = useState<RenderMode>('pbr');
  const [autoRotate, setAutoRotate] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [stats, setStats] = useState({ meshCount: 0, triangleCount: 0, vertexCount: 0 });
  const exportRootRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (initialItemId) setSelectedId(initialItemId);
  }, [initialItemId]);

  const item = ITEMS_CATALOG.find((x) => x.id === selectedId) || ITEMS_CATALOG[0];

  const handleReady = useMemo(
    () => (root: THREE.Group, st: { meshCount: number; triangleCount: number; vertexCount: number }) => {
      exportRootRef.current = root;
      setStats(st);
    },
    []
  );

  const handleExport = async () => {
    if (!exportRootRef.current) return;
    setExporting(true);
    try {
      const res = await exportObjectToGLB(exportRootRef.current, `${item.id}.glb`);
      onNotify(`Đã xuất ${res.filename} (${(res.byteLength / 1024).toFixed(1)} KB · ${res.triangleCount} tris)`);
    } catch {
      onNotify('Xuất .GLB thất bại — thử lại.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="split-studio">
      {/* Left sidebar: 14 Catalog Props */}
      <aside className="studio-sidebar">
        <div className="hud-label" style={{ padding: '4px 6px 8px' }}>
          KHO VẬT PHẨM 3D ({ITEMS_CATALOG.length}/14)
        </div>
        {ITEMS_CATALOG.map((entry, idx) => (
          <button
            key={entry.id}
            type="button"
            className={`list-item ${entry.id === selectedId ? 'active' : ''}`}
            onClick={() => setSelectedId(entry.id)}
          >
            <div className="list-item-code">
              {String(idx + 1).padStart(2, '0')} · {entry.eraYear}
            </div>
            <div className="list-item-name">{entry.nameVi}</div>
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 12 }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              exportCatalogJson(rawCatalog);
              onNotify('Đã tải xuống ITEMS_3D_DATABASE.json');
            }}
          >
            <DownloadIcon size={13} /> Export Catalog JSON
          </button>
        </div>
      </aside>

      {/* Center 3D Turntable */}
      <div className="viewport-stage">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [1.55, 1.15, 1.95], fov: 38, near: 0.05, far: 30 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <color attach="background" args={['#0B0B0F']} />
          <ambientLight intensity={0.42} />
          <directionalLight position={[3, 5, 4]} intensity={2.2} color="#F3E6CE" castShadow />
          <directionalLight position={[-3.5, 2.5, -2.5]} intensity={1.1} color="#7DA0BF" />
          <pointLight position={[0, 1.2, 2.0]} intensity={0.9} color="#DC2626" distance={6} decay={2} />

          <Environment resolution={256} frames={1}>
            <Lightformer form="ring" intensity={1.4} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={8} color="#F5E1C8" />
            <Lightformer form="rect" intensity={1.1} position={[-5, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[4, 2, 1]} color="#7CA0C0" />
            <Lightformer form="rect" intensity={0.8} position={[5, 1, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 2, 1]} color="#991B1B" />
          </Environment>

          {/* Subtle Museum Pedestal Disc */}
          <mesh position={[0, -0.04, 0]} receiveShadow>
            <cylinderGeometry args={[0.92, 0.98, 0.08, 48]} />
            <meshStandardMaterial color="#18181D" roughness={0.62} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.88, 0.91, 48]} />
            <meshBasicMaterial color="#DC2626" opacity={0.42} transparent />
          </mesh>

          <ItemTurntableStage
            itemId={selectedId}
            renderMode={renderMode}
            autoRotate={autoRotate}
            onReady={handleReady}
          />

          <ContactShadows position={[0, 0.003, 0]} opacity={0.55} scale={3.2} blur={2.4} far={2.4} />
          <OrbitControls makeDefault enableDamping target={[0, 0.56, 0]} minDistance={0.7} maxDistance={4.8} />
        </Canvas>

        <div className="hud-panel hud-bottom-center">
          {(['pbr', 'clay', 'wireframe'] as RenderMode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`btn-ghost ${renderMode === m ? 'active' : ''}`}
              onClick={() => setRenderMode(m)}
            >
              {m === 'pbr' ? 'PBR Thực Tế' : m === 'clay' ? 'Clay Khối' : 'Wireframe'}
            </button>
          ))}
          <button
            type="button"
            className={`btn-ghost ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            {autoRotate ? 'Đang Xoay' : 'Dừng Xoay'}
          </button>
        </div>
      </div>

      {/* Right Inspector */}
      <aside className="studio-inspector">
        <div>
          <span className="tag-badge crimson">{ITEM_CATEGORY_LABELS[item.category]}</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', margin: '10px 0 2px', lineHeight: 1.1 }}>
            {item.nameVi}
          </h2>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            {item.nameEn} · ID: {item.id}
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          disabled={exporting}
          onClick={() => void handleExport()}
          style={{ width: '100%' }}
        >
          <DownloadIcon size={15} /> {exporting ? 'Đang Xuất GLB...' : `Export ${item.id}.glb`}
        </button>

        <div>
          <div className="hud-label">Lore &amp; Đầu Mối</div>
          <p style={{ fontSize: '0.82rem', lineHeight: 1.6, color: '#d4cfc5', margin: '4px 0 8px' }}>
            {item.loreSummary}
          </p>
          <div className="char-quote">{item.storyClue}</div>
        </div>

        <div>
          <div className="hud-label">Thông Số Kỹ Thuật &amp; PBR (Metric 1:1)</div>
          <div className="spec-row"><span className="spec-key">Khu vực</span><span className="spec-val">{ZONE_LABELS[item.zoneId]}</span></div>
          <div className="spec-row"><span className="spec-key">Kích thước (R×C×S)</span><span className="spec-val">{item.dimensionsM.width}×{item.dimensionsM.height}×{item.dimensionsM.depth} m</span></div>
          <div className="spec-row"><span className="spec-key">Mesh / Tris / Verts</span><span className="spec-val">{stats.meshCount} / {stats.triangleCount} / {stats.vertexCount}</span></div>
          <div className="spec-row"><span className="spec-key">Vật liệu chính</span><span className="spec-val">{item.pbrSpecs.primaryMaterial}</span></div>
          <div className="spec-row"><span className="spec-key">Metalness / Rough</span><span className="spec-val">{item.pbrSpecs.metalness} / {item.pbrSpecs.roughness}</span></div>
          <div className="spec-row"><span className="spec-key">Canon Level</span><span className="spec-val">{item.canonLevel}</span></div>
        </div>

        <div>
          <div className="hud-label">Hướng Dẫn Import Godot 4.x</div>
          <p style={{ fontSize: '0.78rem', lineHeight: 1.56, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {item.godotImportNotes}
          </p>
        </div>
      </aside>
    </div>
  );
};
