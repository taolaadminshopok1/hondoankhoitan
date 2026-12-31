/**
 * IntroTrailerScene.tsx
 * Real-time 5-shot 3D cinematic intro trailer (18–22s) launching on app open.
 * Features ESC skip, synchronized Vietnamese subtitles, procedural lightning,
 * 60Hz fluorescent stutter, hero altar close-up, blackout Vong Khói Tàn flash,
 * and smooth Title Reveal -> Main Menu with 3 primary entry actions.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
import { buildAncestralHouse } from '../engine/geometry/HouseArchitecture';
import { HorrorVfxSystem } from '../engine/vfx/HorrorVfxSystem';
import { horrorAudio } from '../engine/audio/HorrorAudioEngine';
import { BrandMarkIcon, FlameIcon, HouseIcon, CubeIcon, VolumeOffIcon, VolumeOnIcon } from '../ui/Icons';

const SUBTITLES = [
  { start: 0.4, end: 3.9, text: '“Tháng Bảy năm 1999... cơn mưa kéo dài không dứt trên mái ngói An Trạch.”' },
  { start: 4.2, end: 7.9, text: '“Không ai còn nhớ vì sao cánh cửa gỗ phía sau lại chốt từ bên ngoài.”' },
  { start: 8.2, end: 12.6, text: '“Chỉ còn ba nén nhang cháy đỏ... và tờ lịch dừng lại ngày 14 tháng 7.”' },
  { start: 13.0, end: 16.5, text: '“Đừng quay lưng lại... khói đang chảy ngược xuống sàn nhà.”' },
];

interface TrailerRigProps {
  elapsedRef: React.MutableRefObject<number>;
  onPhaseChange: (shot: number, fade: number, subtitle: string) => void;
  audioEnabled: boolean;
}

const TrailerRig: React.FC<TrailerRigProps> = ({ elapsedRef, onPhaseChange, audioEnabled }) => {
  const { camera, scene } = useThree();
  const built = useMemo(() => buildAncestralHouse(), []);
  const moonRef = useRef<THREE.DirectionalLight>(null);
  const tubeRef = useRef<THREE.PointLight>(null);
  const altarLightRef = useRef<THREE.PointLight>(null);
  const lightningTriggered = useRef(false);
  const bellTriggered = useRef(false);
  const subDropTriggered = useRef(false);
  const lastShot = useRef(0);
  const lastSub = useRef('');
  const lastFade = useRef(1);
  const chromaOffset = useMemo(() => new THREE.Vector2(0.0006, 0.0004), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const clock = state.clock.elapsedTime;

    // Update shaders & animations
    built.smokeMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = clock;
      mat.uniforms.uReverseGravity.value = t > 12.8 ? 0.95 : t > 8.0 ? (t - 8.0) * 0.14 : 0.0;
    });
    built.flameMaterials.forEach((mat) => { mat.uniforms.uTime.value = clock; });
    built.rainMaterials.forEach((mat) => { mat.uniforms.uTime.value = clock; });
    built.shaftMaterials.forEach((mat) => { mat.uniforms.uTime.value = clock; });
    built.crtMaterial.uniforms.uTime.value = clock;
    if (built.pendulum) built.pendulum.rotation.z = Math.sin(clock * 2.2) * 0.14;
    if (built.fanBlades) built.fanBlades.rotation.z -= dt * 1.4;

    // Choreography across 5 shots
    let shot = 1;
    let fade = 0; // 0 = visible, 1 = black
    let showSpirit = false;
    let spiritDissolve = 0.95;

    if (t < 4.0) {
      // Shot 1: Rainy courtyard + lightning flash
      shot = 1;
      const u = t / 4.0;
      camera.position.set(THREE.MathUtils.lerp(-1.4, 0.25, u), THREE.MathUtils.lerp(1.45, 1.85, u), THREE.MathUtils.lerp(7.6, 5.4, u));
      camera.lookAt(0, 1.45, 1.2);
      fade = t < 0.7 ? 1 - t / 0.7 : 0;

      const flash = t > 1.8 && t < 2.15;
      if (moonRef.current) {
        moonRef.current.intensity = flash ? 6.5 : 1.35;
        moonRef.current.color.set(flash ? '#DCEBFF' : '#6A8EB0');
      }
      if (flash && audioEnabled && !lightningTriggered.current) {
        lightningTriggered.current = true;
        horrorAudio.playLightningThunder();
      }
      scene.fog = new THREE.FogExp2('#0B1016', 0.055);
    } else if (t < 8.0) {
      // Shot 2: Slow dolly down dark corridor, flickering 60Hz fluorescent tube
      shot = 2;
      const u = (t - 4.0) / 4.0;
      camera.position.set(THREE.MathUtils.lerp(0.15, 0.0, u), 1.54, THREE.MathUtils.lerp(3.2, 1.15, u));
      camera.lookAt(0, 1.48, -1.25);
      const stutter = Math.sin(clock * 29.0) * Math.sin(clock * 8.3) > 0.45 ? 0.1 : 1.0;
      if (tubeRef.current) tubeRef.current.intensity = 2.1 * stutter;
      built.fluorescentTubeMat.emissiveIntensity = 1.9 * stutter;
      scene.fog = new THREE.FogExp2('#0A0B0E', 0.068);
    } else if (t < 13.0) {
      // Shot 3: Hero Altar Close-up (incense, oil lamps, di ảnh, 14/07/1999 calendar)
      shot = 3;
      const u = (t - 8.0) / 5.0;
      camera.position.set(THREE.MathUtils.lerp(1.05, -0.35, u), THREE.MathUtils.lerp(1.62, 1.52, u), THREE.MathUtils.lerp(0.65, -0.05, u));
      camera.lookAt(0, 1.42, -1.32);
      if (tubeRef.current) tubeRef.current.intensity = 0.25;
      if (altarLightRef.current) altarLightRef.current.intensity = 3.8 + Math.sin(clock * 11) * 0.4;
      scene.fog = new THREE.FogExp2('#0D0707', 0.06);
    } else if (t < 17.0) {
      // Shot 4: Blackout -> 0.45s Vong Khói Tàn silhouette flash + sub-drop + twitch
      shot = 4;
      const local = t - 13.0;
      if (audioEnabled && !subDropTriggered.current) {
        subDropTriggered.current = true;
        horrorAudio.playSubDrop();
        horrorAudio.playBronzeBell();
      }
      const inFlash = local > 0.9 && local < 1.38;
      showSpirit = inFlash;
      spiritDissolve = inFlash ? 0.10 : 0.98;
      const twitchX = inFlash ? (Math.random() - 0.5) * 0.08 : 0;
      const twitchY = inFlash ? (Math.random() - 0.5) * 0.06 : 0;
      camera.position.set(twitchX, 1.55 + twitchY, 0.72);
      camera.lookAt(0, 1.55, -0.6);
      if (tubeRef.current) tubeRef.current.intensity = 0;
      if (altarLightRef.current) {
        altarLightRef.current.intensity = inFlash ? 5.2 : 0.4;
        altarLightRef.current.color.set('#DC2626');
      }
      chromaOffset.set(inFlash ? 0.008 : 0.001, inFlash ? 0.004 : 0.0006);
      fade = local < 0.85 || local > 1.45 ? 0.88 : 0.0;
      scene.fog = new THREE.FogExp2('#060203', 0.075);
    } else {
      // Shot 5: Title Reveal drift behind anti-gravity crimson embers
      shot = 5;
      if (audioEnabled && !bellTriggered.current) {
        bellTriggered.current = true;
        horrorAudio.playBronzeBell();
      }
      const sway = (t - 17.0) * 0.14;
      camera.position.set(Math.sin(sway) * 1.4, 1.62, 1.65);
      camera.lookAt(0, 1.55, -1.25);
      showSpirit = true;
      spiritDissolve = 0.34;
      if (altarLightRef.current) {
        altarLightRef.current.intensity = 3.2;
        altarLightRef.current.color.set('#DC2626');
      }
      chromaOffset.set(0.0018, 0.0008);
      fade = 0.18;
      scene.fog = new THREE.FogExp2('#070304', 0.072);
    }

    built.spiritChar.group.visible = showSpirit;
    built.spiritChar.group.position.set(0, 0.08, shot === 4 ? -0.35 : -0.78);
    built.spiritChar.updateAnimation(clock, dt, { flashlightOnMe: shot === 4, dissolve: spiritDissolve });

    const subObj = SUBTITLES.find((s) => t >= s.start && t <= s.end);
    const nextSub = subObj?.text ?? '';
    const roundedFade = Math.round(fade * 50) / 50;
    if (lastShot.current !== shot || lastSub.current !== nextSub || Math.abs(lastFade.current - roundedFade) >= 0.04) {
      lastShot.current = shot;
      lastSub.current = nextSub;
      lastFade.current = roundedFade;
      onPhaseChange(shot, roundedFade, nextSub);
    }
  });

  return (
    <>
      <color attach="background" args={['#060405']} />
      <ambientLight color="#2E2624" intensity={0.32} />
      <hemisphereLight color="#4A5D74" groundColor="#1B120E" intensity={0.4} />
      <directionalLight
        ref={moonRef}
        position={[5, 9, 6]}
        color="#6A8EB0"
        intensity={1.35}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
      />
      <pointLight ref={tubeRef} position={[0, 2.85, 0.25]} color="#9FD1C5" intensity={0.6} distance={9} decay={2} />
      <pointLight ref={altarLightRef} position={[0, 1.56, -0.9]} color="#EA7A12" intensity={3.2} distance={8} decay={1.8} castShadow />
      <spotLight position={[0, 6.2, -3.35]} angle={0.42} penumbra={0.85} color="#6E92B2" intensity={11} distance={11} />
      <primitive object={built.root} />
      <HorrorVfxSystem rainDensity={0.9} emberLift={0.85} />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.88} intensity={0.55} />
        <ChromaticAberration offset={chromaOffset} radialModulation modulationOffset={0.3} />
        <Noise opacity={0.045} />
        <Vignette eskil={false} offset={0.22} darkness={0.72} />
      </EffectComposer>
    </>
  );
};

interface IntroTrailerSceneProps {
  onStartGame: () => void;
  onOpenStudio: () => void;
  onOpenVfx: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
}

export const IntroTrailerScene: React.FC<IntroTrailerSceneProps> = ({
  onStartGame,
  onOpenStudio,
  onOpenVfx,
  audioEnabled,
  onToggleAudio,
}) => {
  const elapsedRef = useRef(0);
  const [shot, setShot] = useState(1);
  const [fade, setFade] = useState(1);
  const [subtitle, setSubtitle] = useState('');

  // ESC immediately jumps to Title / Main Menu (shot 5)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        elapsedRef.current = 17.2;
        setShot(5);
        setFade(0.18);
        setSubtitle('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const skipToMenu = () => {
    elapsedRef.current = 17.2;
    setShot(5);
    setFade(0.18);
    setSubtitle('');
  };

  return (
    <div className="trailer-root">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-1.4, 1.45, 7.6], fov: 46, near: 0.1, far: 80 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
      >
        <TrailerRig
          elapsedRef={elapsedRef}
          audioEnabled={audioEnabled}
          onPhaseChange={(s, f, sub) => {
            setShot(s);
            setFade(f);
            setSubtitle(sub);
          }}
        />
      </Canvas>

      {/* Cinema fade scrim */}
      <div className="trailer-fade" style={{ opacity: fade }} />

      {/* Letterbox bars for international horror cinema feel */}
      <div className="letterbox-top" />
      <div className="letterbox-bot" />

      {/* Subtle corner controls */}
      <div className="trailer-corner">
        <button type="button" className="btn-ghost" onClick={onToggleAudio}>
          {audioEnabled ? <VolumeOnIcon size={14} /> : <VolumeOffIcon size={14} />}
          {audioEnabled ? 'Âm thanh' : 'Bật âm thanh'}
        </button>
        {shot < 5 && (
          <button type="button" id="btn-skip-trailer" className="btn-ghost" onClick={skipToMenu}>
            Bỏ qua [ESC]
          </button>
        )}
      </div>

      {/* Synchronized Vietnamese Subtitles during Shots 1–4 */}
      {shot < 5 && subtitle && (
        <div className="trailer-subtitle">{subtitle}</div>
      )}

      {/* Shot 5: Title Reveal & Main Menu */}
      {shot >= 5 && (
        <div className="main-menu-overlay">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <BrandMarkIcon size={44} />
          </div>
          <div className="eyebrow" style={{ textAlign: 'center', marginBottom: 8 }}>
            AN TRẠCH · 14/07/1999 · PSYCHOLOGICAL FOLK HORROR
          </div>
          <h1 className="menu-title">HỒN ĐOẠN KHÓI TÀN</h1>
          <div className="menu-subtitle">Severed Soul: Fading Incense — Vertical Slice v2.0</div>

          <div className="menu-actions">
            <button type="button" id="btn-menu-play" className="btn-primary menu-btn-lg" onClick={onStartGame}>
              <HouseIcon size={16} /> BẮT ĐẦU CHƠI (CHẾ ĐỘ NHIỆM VỤ)
            </button>
            <button type="button" id="btn-menu-studio" className="btn-ghost menu-btn-lg" onClick={onOpenStudio}>
              <CubeIcon size={16} /> THAM QUAN STUDIO 3D &amp; EXPORT GLB
            </button>
            <button type="button" id="btn-menu-vfx" className="btn-ghost menu-btn-lg" onClick={onOpenVfx}>
              <FlameIcon size={16} /> PHÒNG VFX &amp; SHADERS
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
