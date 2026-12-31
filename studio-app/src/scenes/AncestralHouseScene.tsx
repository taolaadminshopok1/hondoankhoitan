import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  LIGHTING_STATES,
  LORE_HOTSPOTS,
  ZONE_LABELS,
  type LightingStateId,
  type LoreHotspot,
} from '../data/studioData';
import { CAMERA_PRESETS } from '../data/loreData';
import { buildAncestralHouse, type BuiltHouseResult } from '../engine/geometry/HouseArchitecture';
import { HorrorVfxSystem } from '../engine/vfx/HorrorVfxSystem';
import { exportObjectToGLB, measureObjectStats } from '../engine/exporter/GlbExporter';
import { horrorAudio } from '../engine/audio/HorrorAudioEngine';
import {
  CameraIcon,
  CloseIcon,
  CompassIcon,
  DownloadIcon,
  EyeIcon,
  FlashlightIcon,
  LayersIcon,
} from '../ui/Icons';

type CameraMode = 'orbit' | 'cinematic' | 'fps';

interface SceneContentProps {
  lightingState: LightingStateId;
  cameraMode: CameraMode;
  presetIdx: number;
  flashlightOn: boolean;
  roofVisible: boolean;
  showHotspots: boolean;
  selectedHotspotId: string | null;
  onSelectHotspot: (h: LoreHotspot) => void;
  houseRefCallback: (built: BuiltHouseResult) => void;
}

const HouseSceneContent: React.FC<SceneContentProps> = ({
  lightingState,
  cameraMode,
  presetIdx,
  flashlightOn,
  roofVisible,
  showHotspots,
  selectedHotspotId,
  onSelectHotspot,
  houseRefCallback,
}) => {
  const { camera, scene, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const moonRef = useRef<THREE.DirectionalLight>(null);
  const tubeLightRef = useRef<THREE.PointLight>(null);
  const oilLightRef = useRef<THREE.PointLight>(null);
  const bedroomLightRef = useRef<THREE.PointLight>(null);
  const skylightRef = useRef<THREE.SpotLight>(null);
  const flashlightRef = useRef<THREE.SpotLight>(null);
  const flashlightTarget = useMemo(() => new THREE.Object3D(), []);
  const keys = useRef<Record<string, boolean>>({});
  const fpsYaw = useRef(0);
  const fpsPitch = useRef(-0.04);
  const draggingFps = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const presetGoal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  const built = useMemo(() => buildAncestralHouse(), []);

  useEffect(() => {
    houseRefCallback(built);
    scene.add(flashlightTarget);
    return () => {
      scene.remove(flashlightTarget);
    };
  }, [built, houseRefCallback, scene, flashlightTarget]);

  // Toggle roof visibility cleanly for 3/4 blueprint inspection
  useEffect(() => {
    built.roofGroup.visible = roofVisible;
  }, [built, roofVisible]);

  // Smooth camera transition when preset changes
  useEffect(() => {
    if (cameraMode === 'orbit') {
      const p = CAMERA_PRESETS[presetIdx];
      presetGoal.current = {
        pos: new THREE.Vector3(...p.pos),
        target: new THREE.Vector3(...p.target),
      };
    } else if (cameraMode === 'fps') {
      camera.position.set(0.0, 1.56, 3.8);
      fpsYaw.current = 0;
      fpsPitch.current = -0.02;
    }
  }, [presetIdx, cameraMode, camera]);

  // FPS Keyboard + Pointer look controls (non-blocking drag look works reliably inside iframes too)
  useEffect(() => {
    const dom = gl.domElement;
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const onMouseDown = (e: MouseEvent) => {
      if (cameraMode === 'fps') {
        draggingFps.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      } else {
        presetGoal.current = null;
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (cameraMode === 'fps' && draggingFps.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
        fpsYaw.current -= dx * 0.0045;
        fpsPitch.current = Math.max(-0.85, Math.min(0.85, fpsPitch.current - dy * 0.0038));
      }
    };
    const onMouseUp = () => {
      draggingFps.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [cameraMode, gl]);

  const fogColor = useMemo(() => new THREE.Color('#0F151D'), []);
  const bgColor = useMemo(() => new THREE.Color('#0C1117'), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cfg = LIGHTING_STATES[lightingState];

    // Smoothly interpolate fog & background
    fogColor.lerp(tmpColor.set(cfg.fogHex), dt * 2.4);
    bgColor.lerp(tmpColor.set(cfg.bgHex), dt * 2.4);
    scene.background = bgColor;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(fogColor);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, cfg.fogDensity, dt * 2.4);
    }

    // Lighting interpolation + realistic 1990s fluorescent flicker
    if (ambientRef.current) {
      ambientRef.current.color.lerp(tmpColor.set(cfg.ambientHex), dt * 2.5);
      ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, cfg.ambientIntensity, dt * 2.5);
    }
    if (moonRef.current) {
      moonRef.current.color.lerp(tmpColor.set(cfg.moonHex), dt * 2.5);
      moonRef.current.intensity = THREE.MathUtils.lerp(moonRef.current.intensity, cfg.moonIntensity, dt * 2.5);
    }
    if (tubeLightRef.current) {
      const stutter =
        lightingState === 'midnight_lamp'
          ? Math.sin(t * 23.0) * Math.sin(t * 7.1) > 0.72
            ? 0.08
            : 1.0
          : lightingState === 'dusk_rain'
            ? 0.94 + Math.sin(t * 42.0) * 0.05
            : 0.0;
      const targetTube = cfg.tubeIntensity * stutter;
      tubeLightRef.current.intensity = THREE.MathUtils.lerp(tubeLightRef.current.intensity, targetTube, dt * 8.0);
      built.fluorescentTubeMat.emissiveIntensity = Math.max(0, targetTube * 0.95);
    }
    if (oilLightRef.current) {
      const flicker = 0.88 + 0.12 * Math.sin(t * 11.4) + 0.06 * Math.cos(t * 19.2);
      oilLightRef.current.color.lerp(tmpColor.set(cfg.oilLampHex), dt * 2.2);
      oilLightRef.current.intensity = THREE.MathUtils.lerp(oilLightRef.current.intensity, cfg.oilLampIntensity * flicker, dt * 6.0);
    }
    if (bedroomLightRef.current) {
      const flicker = 0.9 + 0.1 * Math.sin(t * 8.8 + 1.4);
      bedroomLightRef.current.intensity = THREE.MathUtils.lerp(
        bedroomLightRef.current.intensity,
        (lightingState === 'ghost_hour' ? 1.55 : 1.25) * flicker,
        dt * 3.0
      );
    }

    // Update all GLSL shader uniforms smoothly
    built.smokeMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uReverseGravity.value = THREE.MathUtils.lerp(
        mat.uniforms.uReverseGravity.value,
        cfg.smokeReverse,
        dt * 2.2
      );
    });
    built.flameMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
    });
    built.rainMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uRainIntensity.value = cfg.rainDensity;
    });
    built.spiritMaterial.uniforms.uTime.value = t;
    built.spiritMaterial.uniforms.uDissolve.value = THREE.MathUtils.lerp(
      built.spiritMaterial.uniforms.uDissolve.value,
      cfg.spiritDissolve,
      dt * 1.8
    );
    built.spiritGroup.visible = built.spiritMaterial.uniforms.uDissolve.value < 0.94;
    built.spiritGroup.position.z = THREE.MathUtils.lerp(
      built.spiritGroup.position.z,
      lightingState === 'ghost_hour' ? -0.35 : -0.82,
      dt * 0.9
    );

    built.crtMaterial.uniforms.uTime.value = t;
    built.crtMaterial.uniforms.uCurseLevel.value = THREE.MathUtils.lerp(
      built.crtMaterial.uniforms.uCurseLevel.value,
      cfg.crtCurse,
      dt * 2.0
    );

    if (built.pendulum) {
      built.pendulum.rotation.z =
        lightingState === 'dusk_rain'
          ? Math.sin(t * 2.6) * 0.015
          : Math.sin(t * (lightingState === 'ghost_hour' ? 3.1 : 2.1)) * 0.14;
    }

    // Camera modes
    if (cameraMode === 'orbit' && presetGoal.current && controlsRef.current) {
      camera.position.lerp(presetGoal.current.pos, dt * 4.2);
      controlsRef.current.target.lerp(presetGoal.current.target, dt * 4.2);
      controlsRef.current.update();
      if (camera.position.distanceTo(presetGoal.current.pos) < 0.04) {
        presetGoal.current = null;
      }
    } else if (cameraMode === 'cinematic') {
      const sweep = t * 0.11;
      camera.position.set(Math.sin(sweep) * 3.1, 1.72 + Math.sin(sweep * 2.0) * 0.18, 2.35 + Math.cos(sweep) * 2.2);
      camera.lookAt(Math.sin(sweep * 0.5) * 0.6, 1.38, -1.25);
    } else if (cameraMode === 'fps') {
      euler.set(fpsPitch.current, fpsYaw.current, 0);
      camera.quaternion.setFromEuler(euler);
      forwardVec.set(0, 0, -1).applyQuaternion(camera.quaternion);
      forwardVec.y = 0;
      forwardVec.normalize();
      rightVec.crossVectors(forwardVec, upVec).normalize();

      const speed = (keys.current.ShiftLeft ? 3.2 : 2.15) * dt;
      const next = camera.position.clone();
      if (keys.current.KeyW || keys.current.ArrowUp) next.addScaledVector(forwardVec, speed);
      if (keys.current.KeyS || keys.current.ArrowDown) next.addScaledVector(forwardVec, -speed);
      if (keys.current.KeyD || keys.current.ArrowRight) next.addScaledVector(rightVec, speed);
      if (keys.current.KeyA || keys.current.ArrowLeft) next.addScaledVector(rightVec, -speed);

      // Keep inside outer grounds + collide with solid interior walls
      next.x = Math.max(-6.2, Math.min(6.2, next.x));
      next.z = Math.max(-4.5, Math.min(6.5, next.z));
      const pad = 0.28;
      let blocked = false;
      for (const c of built.colliders) {
        if (next.x > c.minX - pad && next.x < c.maxX + pad && next.z > c.minZ - pad && next.z < c.maxZ + pad) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        camera.position.x = next.x;
        camera.position.z = next.z;
      }
      const bob =
        keys.current.KeyW || keys.current.KeyS || keys.current.KeyA || keys.current.KeyD
          ? Math.sin(t * 7.5) * 0.032
          : 0;
      camera.position.y = 1.56 + bob;
    }

    // Flashlight tracks camera
    if (flashlightRef.current) {
      flashlightRef.current.position.copy(camera.position);
      flashlightRef.current.intensity = THREE.MathUtils.lerp(
        flashlightRef.current.intensity,
        flashlightOn ? 9.5 : 0.0,
        dt * 12.0
      );
      camera.getWorldDirection(forwardVec);
      flashlightTarget.position.copy(camera.position).addScaledVector(forwardVec, 5.0);
      flashlightRef.current.target = flashlightTarget;
    }
  });

  const cfg = LIGHTING_STATES[lightingState];

  return (
    <>
      <fogExp2 attach="fog" args={[cfg.fogHex, cfg.fogDensity]} />
      <ambientLight ref={ambientRef} color={cfg.ambientHex} intensity={cfg.ambientIntensity} />
      <hemisphereLight ref={hemiRef} color="#4A5C6E" groundColor="#1F1612" intensity={0.42} />

      {/* Cool exterior moonlight / dusk rain directional */}
      <directionalLight
        ref={moonRef}
        position={[5.5, 9.5, 6.2]}
        color={cfg.moonHex}
        intensity={cfg.moonIntensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
      />

      {/* Central 1990s fluorescent tube light */}
      <pointLight ref={tubeLightRef} position={[0, 2.85, 0.25]} color={cfg.tubeHex} intensity={cfg.tubeIntensity} distance={10} decay={2} />

      {/* Warm oil lamp glow over ancestral altar */}
      <pointLight
        ref={oilLightRef}
        position={[0, 1.52, -0.95]}
        color={cfg.oilLampHex}
        intensity={cfg.oilLampIntensity}
        distance={8.5}
        decay={1.8}
        castShadow
      />

      {/* Left wing bedroom kerosene lamp */}
      <pointLight ref={bedroomLightRef} position={[-3.72, 0.98, -1.15]} color="#D97706" intensity={1.35} distance={6.5} decay={2} />

      {/* Right wing eerie CRT bounce glow */}
      <pointLight position={[4.45, 0.95, 0.5]} color={lightingState === 'ghost_hour' ? '#DC2626' : '#5F827E'} intensity={1.15} distance={4.8} decay={2} />

      {/* Open skylight well moonlight beam */}
      <spotLight
        ref={skylightRef}
        position={[0, 6.5, -3.35]}
        angle={0.42}
        penumbra={0.85}
        color="#6E92B2"
        intensity={12}
        distance={11}
        decay={1.6}
      />

      {/* Player Flashlight Cone */}
      <spotLight
        ref={flashlightRef}
        color="#F8E7C8"
        intensity={flashlightOn ? 9.5 : 0}
        angle={0.44}
        penumbra={0.68}
        distance={14}
        decay={1.6}
      />

      <primitive object={built.root} />

      <HorrorVfxSystem rainDensity={cfg.rainDensity} emberLift={cfg.emberLift} />

      {/* 10 Interactive Lore Hotspots */}
      {showHotspots &&
        LORE_HOTSPOTS.map((hs) => (
          <Html key={hs.id} position={hs.position} center distanceFactor={9.5}>
            <button
              type="button"
              className={`hotspot-pin ${selectedHotspotId === hs.id ? 'selected' : ''}`}
              title={`${hs.indexLabel} · ${hs.title}`}
              onClick={(e) => {
                e.stopPropagation();
                horrorAudio.playHotspotChime();
                onSelectHotspot(hs);
              }}
            >
              {hs.indexLabel}
            </button>
          </Html>
        ))}

      {cameraMode === 'orbit' && (
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.07}
          maxPolarAngle={Math.PI * 0.495}
          minDistance={1.1}
          maxDistance={18.5}
          target={[0, 1.35, 0.2]}
        />
      )}

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.92} intensity={0.48} />
        <Noise opacity={0.035 + (lightingState === 'ghost_hour' ? 0.04 : 0)} />
        <Vignette eskil={false} offset={0.22} darkness={cfg.vignetteStrength} />
      </EffectComposer>
    </>
  );
};

interface AncestralHouseSceneProps {
  lightingState: LightingStateId;
  onChangeLighting: (id: LightingStateId) => void;
  onInspectItem: (itemId: string) => void;
  onNotify: (msg: string) => void;
}

export const AncestralHouseScene: React.FC<AncestralHouseSceneProps> = ({
  lightingState,
  onChangeLighting,
  onInspectItem,
  onNotify,
}) => {
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [presetIdx, setPresetIdx] = useState(1); // Start inside altar view for maximum AAA drama!
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [roofVisible, setRoofVisible] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [selectedHotspot, setSelectedHotspot] = useState<LoreHotspot | null>(null);
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);
  const [polyStats, setPolyStats] = useState({ meshCount: 0, triangleCount: 0 });
  const builtHouseRef = useRef<BuiltHouseResult | null>(null);

  const handleHouseReady = useMemo(
    () => (built: BuiltHouseResult) => {
      builtHouseRef.current = built;
      const stats = measureObjectStats(built.root);
      setPolyStats({ meshCount: stats.meshCount, triangleCount: stats.triangleCount });
    },
    []
  );

  // Hotkey F for flashlight
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyF') {
        setFlashlightOn((v) => {
          horrorAudio.playFlashlightClick();
          return !v;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleExportHouse = async () => {
    if (!builtHouseRef.current) return;
    setExporting(true);
    try {
      const res = await exportObjectToGLB(builtHouseRef.current.root, 'ancestral_house_hdkt.glb');
      onNotify(`Đã xuất ${res.filename} (${Math.round(res.byteLength / 1024)} KB · ${res.triangleCount.toLocaleString()} tris)`);
    } catch {
      onNotify('Xuất .GLB thất bại — vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  const handleHotspotSelect = (hs: LoreHotspot) => {
    setSelectedHotspot(hs);
    setDiscovered((prev) => (prev.includes(hs.id) ? prev : [...prev, hs.id]));
  };

  const cfg = LIGHTING_STATES[lightingState];

  return (
    <div className="viewport-stage">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA_PRESETS[1].pos, fov: 50, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <HouseSceneContent
          lightingState={lightingState}
          cameraMode={cameraMode}
          presetIdx={presetIdx}
          flashlightOn={flashlightOn}
          roofVisible={roofVisible}
          showHotspots={showHotspots}
          selectedHotspotId={selectedHotspot?.id ?? null}
          onSelectHotspot={handleHotspotSelect}
          houseRefCallback={handleHouseReady}
        />
      </Canvas>

      {/* Atmospheric crimson bleed edge for Giờ Dần */}
      <div
        className="sanity-overlay"
        style={{
          boxShadow:
            cfg.crimsonEdge > 0
              ? `inset 0 0 ${Math.round(110 + cfg.crimsonEdge * 90)}px rgba(153, 27, 27, ${cfg.crimsonEdge * 0.65})`
              : 'none',
        }}
      />

      {cameraMode === 'fps' && <div className="crosshair" />}

      {/* Top Left Status Panel */}
      <div className="hud-panel hud-top-left">
        <div className="hud-label">
          {cfg.actLabel} · {cfg.subtitle}
        </div>
        <div className="hud-whisper">{cfg.whisperText}</div>
        <div style={{ display: 'flex', gap: 10, marginTop: 10, fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-muted)' }}>
          <span>HOTSPOTS: {discovered.length}/10</span>
          <span>TRIS: {polyStats.triangleCount.toLocaleString()}</span>
          <span>MESH: {polyStats.meshCount}</span>
        </div>
      </div>

      {/* Top Right Action Strip */}
      <div className="hud-top-right">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {(['dusk_rain', 'midnight_lamp', 'ghost_hour'] as LightingStateId[]).map((sid) => (
            <button
              key={sid}
              type="button"
              id={`btn-state-${sid}`}
              className={`btn-ghost ${lightingState === sid ? 'active' : ''}`}
              onClick={() => onChangeLighting(sid)}
            >
              {LIGHTING_STATES[sid].labelVi}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className={`btn-ghost ${flashlightOn ? 'active' : ''}`}
            onClick={() => {
              horrorAudio.playFlashlightClick();
              setFlashlightOn((v) => !v);
            }}
          >
            <FlashlightIcon size={14} /> Đèn Pin (F)
          </button>
          <button
            type="button"
            className={`btn-ghost ${!roofVisible ? 'active' : ''}`}
            onClick={() => {
              setRoofVisible((v) => !v);
              if (roofVisible) {
                setCameraMode('orbit');
                setPresetIdx(5); // cutaway 3/4 view
              }
            }}
          >
            <LayersIcon size={14} /> {roofVisible ? 'Mở Mái 3/4' : 'Đậy Mái Ngói'}
          </button>
          <button
            type="button"
            className={`btn-ghost ${showHotspots ? 'active' : ''}`}
            onClick={() => setShowHotspots((v) => !v)}
          >
            <EyeIcon size={14} /> Điểm Ký Ức
          </button>
          <button type="button" className="btn-primary" disabled={exporting} onClick={() => void handleExportHouse()}>
            <DownloadIcon size={14} /> {exporting ? 'Đang Xuất...' : 'Export House .GLB'}
          </button>
        </div>
      </div>

      {/* Bottom Camera Controls Bar */}
      <div className="hud-panel hud-bottom-center">
        <button
          type="button"
          className={`btn-ghost ${cameraMode === 'orbit' ? 'active' : ''}`}
          onClick={() => setCameraMode('orbit')}
        >
          <CompassIcon size={14} /> Orbit
        </button>
        <button
          type="button"
          className={`btn-ghost ${cameraMode === 'cinematic' ? 'active' : ''}`}
          onClick={() => setCameraMode('cinematic')}
        >
          <CameraIcon size={14} /> Điện Ảnh
        </button>
        <button
          type="button"
          className={`btn-ghost ${cameraMode === 'fps' ? 'active' : ''}`}
          onClick={() => {
            setCameraMode('fps');
            setRoofVisible(true);
            onNotify('Chế độ FPS: Dùng WASD di chuyển, kéo chuột xoay góc nhìn, phím F bật/tắt đèn pin.');
          }}
        >
          Đi Bộ FPS (WASD)
        </button>
        <span style={{ width: 1, height: 18, background: 'var(--border-subtle)', margin: '0 4px' }} />
        {CAMERA_PRESETS.slice(0, 5).map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`btn-ghost ${cameraMode === 'orbit' && presetIdx === idx ? 'active' : ''}`}
            onClick={() => {
              setCameraMode('orbit');
              setPresetIdx(idx);
            }}
          >
            {p.label.split(' · ')[1] || p.label}
          </button>
        ))}
      </div>

      {/* Selected Lore Hotspot Drawer */}
      {selectedHotspot && (
        <div className="lore-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <div className="hud-label" style={{ color: '#f87171' }}>
                HOTSPOT {selectedHotspot.indexLabel} · {ZONE_LABELS[selectedHotspot.zoneId]}
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: 0 }}>
                {selectedHotspot.title}
              </h3>
            </div>
            <button type="button" className="btn-ghost" onClick={() => setSelectedHotspot(null)} aria-label="Đóng">
              <CloseIcon size={14} />
            </button>
          </div>
          <p style={{ fontSize: '0.84rem', lineHeight: 1.58, color: '#d4cfc5', margin: '10px 0 8px' }}>
            {selectedHotspot.excerpt}
          </p>
          <p style={{ fontSize: '0.78rem', lineHeight: 1.5, color: 'var(--text-muted)', margin: '0 0 10px' }}>
            <strong>Ghi chép ẩn:</strong> {selectedHotspot.hiddenNote}
          </p>
          <div className="char-quote" style={{ marginBottom: 12 }}>
            {selectedHotspot.dialogueQuote}
          </div>
          {selectedHotspot.linkedItemId && (
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => onInspectItem(selectedHotspot.linkedItemId!)}
            >
              Mở Vật Phẩm Trong Kho .GLB
            </button>
          )}
        </div>
      )}
    </div>
  );
};
