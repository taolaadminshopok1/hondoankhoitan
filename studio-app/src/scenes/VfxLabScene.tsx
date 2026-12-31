import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { SHADER_CATALOG, type ShaderLabId } from '../engine/shaders/shaderCatalog';
import { createIncenseSmokeMaterial } from '../engine/shaders/IncenseSmokeShader';
import { createSpiritDissolveMaterial } from '../engine/shaders/SpiritDissolveShader';
import { createRainGlassMaterial } from '../engine/shaders/RainGlassShader';
import { createFlameFlickerMaterial } from '../engine/shaders/FlameFlickerShader';
import { createCrtStaticMaterial } from '../engine/shaders/CrtStaticShader';
import { createSanityVignetteMaterial } from '../engine/shaders/SanityVignetteShader';
import { HorrorVfxSystem } from '../engine/vfx/HorrorVfxSystem';
import { HAUNT_CATALOG, type HauntEventId } from '../engine/gameplay/HauntDirector';
import { horrorAudio } from '../engine/audio/HorrorAudioEngine';
import { CheckIcon, CopyIcon } from '../ui/Icons';

interface LabStageProps {
  shaderId: ShaderLabId;
  paramA: number;
  paramB: number;
}

const ShaderLabStage: React.FC<LabStageProps> = ({ shaderId, paramA, paramB }) => {
  const materials = useMemo(
    () => ({
      smoke: createIncenseSmokeMaterial({ opacity: 0.84 }),
      spirit: createSpiritDissolveMaterial(0.28),
      rain: createRainGlassMaterial(0.85),
      flame: createFlameFlickerMaterial(0.35),
      crt: createCrtStaticMaterial(0.5),
      sanity: createSanityVignetteMaterial(0.5),
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    materials.smoke.uniforms.uTime.value = t;
    materials.smoke.uniforms.uReverseGravity.value = paramA;
    materials.smoke.uniforms.uCurlStrength.value = 0.25 + paramB * 1.15;

    materials.spirit.uniforms.uTime.value = t;
    materials.spirit.uniforms.uDissolve.value = paramA * 0.92;
    materials.spirit.uniforms.uEdgeWidth.value = 0.04 + paramB * 0.16;

    materials.rain.uniforms.uTime.value = t;
    materials.rain.uniforms.uRainIntensity.value = 0.15 + paramA * 0.95;

    materials.flame.uniforms.uTime.value = t;
    materials.flame.uniforms.uDraftStrength.value = paramA * 1.2;
    materials.flame.uniforms.uIntensity.value = 0.7 + paramB * 1.6;

    materials.crt.uniforms.uTime.value = t;
    materials.crt.uniforms.uCurseLevel.value = paramA;

    materials.sanity.uniforms.uTime.value = t;
    materials.sanity.uniforms.uSanityLoss.value = paramA;
    materials.sanity.uniforms.uBpm.value = Math.round(paramB * 110);
  });

  return (
    <>
      <color attach="background" args={['#070709']} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 4]} intensity={1.35} color="#E7DCCB" />
      <pointLight position={[-2, 1.5, 2]} intensity={1.1} color="#DC2626" distance={8} />

      <HorrorVfxSystem rainDensity={0} emberLift={paramA} ashCount={140} compact />

      {shaderId === 'incense_smoke' && (
        <group position={[0, -0.85, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.24, 0.18, 0.34, 24]} />
            <meshStandardMaterial color="#5F4C2B" metalness={0.85} roughness={0.42} />
          </mesh>
          <mesh position={[0, 1.25, 0]} material={materials.smoke}>
            <planeGeometry args={[1.65, 2.2, 24, 32]} />
          </mesh>
          <mesh position={[0, 1.25, 0]} rotation={[0, Math.PI / 3, 0]} material={materials.smoke}>
            <planeGeometry args={[1.65, 2.2, 24, 32]} />
          </mesh>
        </group>
      )}

      {shaderId === 'spirit_dissolve' && (
        <group position={[0, -1.0, 0]}>
          <mesh position={[0, 1.05, 0]} material={materials.spirit}>
            <cylinderGeometry args={[0.38, 0.56, 1.85, 28, 28, true]} />
          </mesh>
          <mesh position={[0, 2.02, 0]} material={materials.spirit}>
            <sphereGeometry args={[0.28, 28, 24]} />
          </mesh>
        </group>
      )}

      {shaderId === 'rain_glass' && (
        <group>
          <mesh position={[0, 0, -0.25]}>
            <boxGeometry args={[2.5, 1.9, 0.08]} />
            <meshStandardMaterial color="#241711" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.05]} material={materials.rain}>
            <planeGeometry args={[2.3, 1.7]} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.06, 1.72, 0.06]} />
            <meshStandardMaterial color="#1A120E" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[2.32, 0.06, 0.06]} />
            <meshStandardMaterial color="#1A120E" roughness={0.82} />
          </mesh>
        </group>
      )}

      {shaderId === 'flame_flicker' && (
        <group position={[0, -0.65, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.18, 0.26, 0.44, 24]} />
            <meshStandardMaterial color="#6B532B" metalness={0.85} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.85, 0]} material={materials.flame}>
            <planeGeometry args={[0.62, 1.05, 12, 20]} />
          </mesh>
          <mesh position={[0, 0.85, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.flame}>
            <planeGeometry args={[0.62, 1.05, 12, 20]} />
          </mesh>
          <pointLight position={[0, 0.9, 0.2]} color="#D97706" intensity={4.5} distance={6} />
        </group>
      )}

      {shaderId === 'crt_static' && (
        <group>
          <mesh position={[0, 0, -0.45]}>
            <boxGeometry args={[2.2, 1.65, 0.9]} />
            <meshStandardMaterial color="#1F2024" roughness={0.48} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.015]} material={materials.crt}>
            <planeGeometry args={[1.92, 1.38]} />
          </mesh>
        </group>
      )}

      {shaderId === 'sanity_vignette' && (
        <group>
          <mesh position={[0, 0, -0.6]}>
            <planeGeometry args={[3.4, 2.2]} />
            <meshStandardMaterial color="#3A2820" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, -0.25]}>
            <planeGeometry args={[0.55, 0.85]} />
            <meshStandardMaterial color="#C8B692" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.25]} material={materials.sanity}>
            <planeGeometry args={[3.6, 2.35]} />
          </mesh>
        </group>
      )}

      <OrbitControls makeDefault enableDamping maxDistance={5.8} minDistance={1.5} />
    </>
  );
};

interface VfxLabSceneProps {
  onNotify: (msg: string) => void;
}

export const VfxLabScene: React.FC<VfxLabSceneProps> = ({ onNotify }) => {
  const [activeId, setActiveId] = useState<ShaderLabId>('incense_smoke');
  const [paramA, setParamA] = useState(0.55);
  const [paramB, setParamB] = useState(0.62);
  const [codeTab, setCodeTab] = useState<'godot' | 'glsl'>('godot');
  const [copied, setCopied] = useState(false);

  const entry = SHADER_CATALOG.find((s) => s.id === activeId) || SHADER_CATALOG[0];

  const paramLabels: Record<ShaderLabId, [string, string]> = {
    incense_smoke: ['Reverse Gravity (Giờ Dần)', 'Curl Turbulence'],
    spirit_dissolve: ['Dissolve Threshold', 'Burn Edge Width'],
    rain_glass: ['Mật Độ Mưa (Rain Intensity)', 'Độ Phản Quang'],
    flame_flicker: ['Sức Gió Lùa (Draft)', 'Cường Độ Sáng'],
    crt_static: ['Curse Level (Nhiễu Đỏ)', 'Tracking Drift'],
    sanity_vignette: ['Sanity Loss', 'Nhịp Tim (BPM)'],
  };

  const activeCode = codeTab === 'godot' ? entry.godotCode : entry.glslCode;

  const handleCopy = () => {
    void navigator.clipboard.writeText(activeCode);
    setCopied(true);
    onNotify(`Đã sao chép code ${codeTab === 'godot' ? 'Godot 4 .gdshader' : 'Three.js GLSL'}!`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="split-studio">
      <aside className="studio-sidebar">
        <div className="hud-label" style={{ padding: '4px 6px 8px' }}>
          6 GLSL HORROR SHADERS
        </div>
        {SHADER_CATALOG.map((sh) => (
          <button
            key={sh.id}
            type="button"
            className={`list-item ${sh.id === activeId ? 'active' : ''}`}
            onClick={() => setActiveId(sh.id)}
          >
            <div className="list-item-code">
              {sh.code} · {sh.budget}
            </div>
            <div className="list-item-name">{sh.nameVi}</div>
          </button>
        ))}

        <div className="hud-label" style={{ padding: '14px 6px 4px', borderTop: '1px solid var(--border-subtle)', marginTop: 8 }}>
          TEST 5 KỊCH BẢN HÙ (HAUNTS)
        </div>
        {HAUNT_CATALOG.map((h) => (
          <button
            key={h.id}
            type="button"
            className="list-item"
            title={h.desc}
            onClick={() => {
              const id: HauntEventId = h.id;
              if (!horrorAudio.isActive()) horrorAudio.start('ghost_hour');
              if (id === 'mirror_apparition') {
                setActiveId('spirit_dissolve'); setParamA(0.18); setParamB(0.85);
                horrorAudio.playSubDrop(); horrorAudio.playSpatialWhisper();
              } else if (id === 'corridor_flicker') {
                setActiveId('spirit_dissolve'); setParamA(0.32); setParamB(0.5);
                horrorAudio.playFlashlightClick(); horrorAudio.playSubDrop();
              } else if (id === 'altar_blackout') {
                setActiveId('incense_smoke'); setParamA(1.0); setParamB(0.95);
                horrorAudio.playDoorSlam();
              } else if (id === 'spatial_whisper') {
                setActiveId('sanity_vignette'); setParamA(0.88); setParamB(0.92);
                horrorAudio.playSpatialWhisper();
              } else {
                setActiveId('crt_static'); setParamA(1.0); setParamB(0.9);
                horrorAudio.playBronzeBell(); horrorAudio.playSubDrop();
              }
              onNotify(`Test ${h.code}: ${h.nameVi} — ${h.desc}`);
            }}
          >
            <div className="list-item-code">{h.code}</div>
            <div className="list-item-name">{h.nameVi}</div>
          </button>
        ))}
      </aside>

      <div className="viewport-stage">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.25, 3.2], fov: 44 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <ShaderLabStage shaderId={activeId} paramA={paramA} paramB={paramB} />
        </Canvas>
        <div className="hud-panel hud-top-left">
          <div className="hud-label">{entry.code} · LIVE WEBGL2</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>{entry.nameVi}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Godot 4 Port: {entry.godotFile}
          </div>
        </div>
      </div>

      <aside className="studio-inspector">
        <div>
          <span className="tag-badge crimson">{entry.budget}</span>
          <p style={{ fontSize: '0.82rem', lineHeight: 1.58, color: '#d4cfc5', margin: '10px 0 0' }}>
            {entry.description}
          </p>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <span>{paramLabels[activeId][0]}</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{paramA.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={1} step={0.01} value={paramA} onChange={(e) => setParamA(Number(e.target.value))} />
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <span>{paramLabels[activeId][1]}</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{paramB.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={1} step={0.01} value={paramB} onChange={(e) => setParamB(Number(e.target.value))} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className={`btn-ghost ${codeTab === 'godot' ? 'active' : ''}`} onClick={() => setCodeTab('godot')}>
              Godot 4
            </button>
            <button type="button" className={`btn-ghost ${codeTab === 'glsl' ? 'active' : ''}`} onClick={() => setCodeTab('glsl')}>
              WebGL GLSL
            </button>
          </div>
          <button type="button" className="btn-ghost" onClick={handleCopy}>
            {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />} {copied ? 'Đã Chép' : 'Copy'}
          </button>
        </div>

        <pre className="code-block">{activeCode}</pre>
      </aside>
    </div>
  );
};
