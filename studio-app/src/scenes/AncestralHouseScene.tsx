import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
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
import { buildFpsViewmodel } from '../engine/geometry/CharacterModels';
import { HorrorVfxSystem } from '../engine/vfx/HorrorVfxSystem';
import { exportObjectToGLB, measureObjectStats } from '../engine/exporter/GlbExporter';
import { horrorAudio } from '../engine/audio/HorrorAudioEngine';
import { HauntDirector, type HauntEventId } from '../engine/gameplay/HauntDirector';
import {
  CASSETTE_DIALOGUE,
  CLIMAX_DIALOGUE,
  INTERACTABLES,
  INTRO_MONOLOGUE,
  QUEST_STEPS,
  type DialogueChoice,
  type DialogueLine,
  type InteractableDef,
  type InventoryItem,
} from '../engine/gameplay/QuestManager';
import { DialogueSystem, QuickInventoryBar } from '../ui/DialogueSystem';
import {
  CameraIcon,
  CloseIcon,
  CompassIcon,
  DownloadIcon,
  EyeIcon,
  FlashlightIcon,
  LayersIcon,
} from '../ui/Icons';

export type CameraMode = 'orbit' | 'cinematic' | 'fps';

interface SceneContentProps {
  lightingState: LightingStateId;
  cameraMode: CameraMode;
  playMode: boolean;
  presetIdx: number;
  flashlightOn: boolean;
  hasLampEquipped: boolean;
  roofVisible: boolean;
  showHotspots: boolean;
  selectedHotspotId: string | null;
  dialogueOpen: boolean;
  sanity: number;
  questStep: number;
  doorOpen: boolean;
  secretUnlocked: boolean;
  hauntDirector: HauntDirector;
  onSelectHotspot: (h: LoreHotspot) => void;
  onNearestInteractable: (it: InteractableDef | null) => void;
  houseRefCallback: (built: BuiltHouseResult) => void;
  onAshBurstChange: (val: number) => void;
  ashBurst: number;
  onChromaChange?: (val: number) => void;
}

const HouseSceneContent: React.FC<SceneContentProps> = ({
  lightingState,
  cameraMode,
  playMode,
  presetIdx,
  flashlightOn,
  hasLampEquipped,
  roofVisible,
  showHotspots,
  selectedHotspotId,
  dialogueOpen,
  sanity,
  questStep,
  doorOpen,
  secretUnlocked,
  hauntDirector,
  onSelectHotspot,
  onNearestInteractable,
  houseRefCallback,
  onAshBurstChange,
  ashBurst,
}) => {
  const { camera, scene, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const moonRef = useRef<THREE.DirectionalLight>(null);
  const tubeLightRef = useRef<THREE.PointLight>(null);
  const oilLightRef = useRef<THREE.PointLight>(null);
  const bedroomLightRef = useRef<THREE.PointLight>(null);
  const flashlightRef = useRef<THREE.SpotLight>(null);
  const flashlightTarget = useMemo(() => new THREE.Object3D(), []);
  const viewmodelRig = useMemo(() => buildFpsViewmodel(), []);

  const keys = useRef<Record<string, boolean>>({});
  const fpsYaw = useRef(0);
  const fpsPitch = useRef(-0.04);
  const lagYaw = useRef(0);
  const lagPitch = useRef(0);
  const footstepTimer = useRef(0);
  const draggingFps = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const presetGoal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const lastNearestId = useRef<string | null>(null);
  const chromaOffset = useMemo(() => new THREE.Vector2(0.0005, 0.0003), []);

  const built = useMemo(() => buildAncestralHouse(), []);

  useEffect(() => {
    houseRefCallback(built);
    scene.add(flashlightTarget);
    scene.add(viewmodelRig.group);
    return () => {
      scene.remove(flashlightTarget);
      scene.remove(viewmodelRig.group);
    };
  }, [built, houseRefCallback, scene, flashlightTarget, viewmodelRig]);

  useEffect(() => {
    built.roofGroup.visible = roofVisible;
  }, [built, roofVisible]);

  // Unlock pointer lock whenever dialogue/choice opens so player can click effortlessly
  useEffect(() => {
    if (dialogueOpen && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [dialogueOpen]);

  // Sync dynamic secret door collider
  useEffect(() => {
    const col = built.colliders.find((c) => c.id === 'secret_door_col');
    if (col) col.active = !secretUnlocked;
    built.secretChainGroup.visible = !secretUnlocked;
  }, [built, secretUnlocked]);

  useEffect(() => {
    if (cameraMode === 'orbit') {
      const p = CAMERA_PRESETS[presetIdx];
      presetGoal.current = { pos: new THREE.Vector3(...p.pos), target: new THREE.Vector3(...p.target) };
    } else if (cameraMode === 'fps') {
      camera.position.set(0.0, 1.56, 4.95);
      fpsYaw.current = 0;
      fpsPitch.current = -0.02;
    }
  }, [presetIdx, cameraMode, camera]);

  // Keyboard + Pointer Lock / fallback Drag Look
  useEffect(() => {
    const dom = gl.domElement;
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const onMouseDown = (e: MouseEvent) => {
      if (cameraMode === 'fps' && !dialogueOpen) {
        if (playMode && document.pointerLockElement !== dom && dom.requestPointerLock) {
          try {
            dom.requestPointerLock();
          } catch {
            // Headless or sandboxed frame fallback to drag-look
          }
        }
        draggingFps.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      } else {
        presetGoal.current = null;
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (cameraMode !== 'fps' || dialogueOpen) return;
      let dx = 0;
      let dy = 0;
      if (document.pointerLockElement === dom) {
        dx = e.movementX;
        dy = e.movementY;
      } else if (draggingFps.current) {
        dx = e.clientX - lastMouse.current.x;
        dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      } else {
        return;
      }
      fpsYaw.current -= dx * 0.0028;
      fpsPitch.current = Math.max(-0.88, Math.min(0.88, fpsPitch.current - dy * 0.0024));
      lagYaw.current = THREE.MathUtils.clamp(lagYaw.current + dx * 0.0014, -0.09, 0.09);
      lagPitch.current = THREE.MathUtils.clamp(lagPitch.current + dy * 0.0014, -0.07, 0.07);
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
  }, [cameraMode, playMode, dialogueOpen, gl]);

  const fogColor = useMemo(() => new THREE.Color('#0F151D'), []);
  const bgColor = useMemo(() => new THREE.Color('#0C1117'), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const lastBurstRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cfg = LIGHTING_STATES[lightingState];
    const haunt = hauntDirector.update(dt);

    if (Math.abs(haunt.ashBurst - lastBurstRef.current) > 0.06) {
      lastBurstRef.current = haunt.ashBurst;
      onAshBurstChange(haunt.ashBurst);
    }

    const blackoutMul = 1.0 - haunt.blackoutFactor * 0.96;

    // Smooth fog & background interpolation
    fogColor.lerp(tmpColor.set(cfg.fogHex), dt * 2.4);
    bgColor.lerp(tmpColor.set(cfg.bgHex), dt * 2.4);
    scene.background = bgColor;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(fogColor);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, cfg.fogDensity, dt * 2.4);
    }

    // Lighting + haunt blackout
    if (ambientRef.current) {
      ambientRef.current.color.lerp(tmpColor.set(cfg.ambientHex), dt * 2.5);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        cfg.ambientIntensity * (0.28 + 0.72 * blackoutMul),
        dt * 3.5
      );
    }
    if (moonRef.current) {
      moonRef.current.color.lerp(tmpColor.set(cfg.moonHex), dt * 2.5);
      moonRef.current.intensity = THREE.MathUtils.lerp(moonRef.current.intensity, cfg.moonIntensity, dt * 2.5);
    }
    if (tubeLightRef.current) {
      const stutter =
        haunt.tubeForceOff
          ? 0.0
          : lightingState === 'midnight_lamp'
            ? Math.sin(t * 23.0) * Math.sin(t * 7.1) > 0.72 ? 0.08 : 1.0
            : lightingState === 'dusk_rain'
              ? 0.94 + Math.sin(t * 42.0) * 0.05
              : 0.0;
      const targetTube = cfg.tubeIntensity * stutter * blackoutMul;
      tubeLightRef.current.intensity = THREE.MathUtils.lerp(tubeLightRef.current.intensity, targetTube, dt * 10.0);
      built.fluorescentTubeMat.emissiveIntensity = Math.max(0, targetTube * 0.95);
    }
    if (oilLightRef.current) {
      const flicker = 0.88 + 0.12 * Math.sin(t * 11.4) + 0.06 * Math.cos(t * 19.2);
      oilLightRef.current.color.lerp(tmpColor.set(cfg.oilLampHex), dt * 2.2);
      oilLightRef.current.intensity = THREE.MathUtils.lerp(
        oilLightRef.current.intensity,
        cfg.oilLampIntensity * flicker * blackoutMul,
        dt * 8.0
      );
    }
    built.altarCandleLights.forEach((l) => {
      l.intensity = THREE.MathUtils.lerp(l.intensity, 1.45 * blackoutMul, dt * 9.0);
    });
    if (bedroomLightRef.current) {
      const flicker = 0.9 + 0.1 * Math.sin(t * 8.8 + 1.4);
      bedroomLightRef.current.intensity = THREE.MathUtils.lerp(
        bedroomLightRef.current.intensity,
        (lightingState === 'ghost_hour' ? 1.55 : 1.25) * flicker * blackoutMul,
        dt * 3.0
      );
    }

    // Dynamic door swings
    const targetFrontRot = doorOpen ? 1.38 : 0.42;
    built.doorLeftPivot.rotation.y = THREE.MathUtils.lerp(built.doorLeftPivot.rotation.y, -targetFrontRot, dt * 4.5);
    built.doorRightPivot.rotation.y = THREE.MathUtils.lerp(built.doorRightPivot.rotation.y, targetFrontRot, dt * 4.5);
    built.secretDoorPivot.rotation.y = THREE.MathUtils.lerp(
      built.secretDoorPivot.rotation.y,
      secretUnlocked ? -1.42 : 0.0,
      dt * 3.2
    );

    // Living 1990s props animation
    if (built.pendulum) built.pendulum.rotation.z = Math.sin(t * (lightingState === 'ghost_hour' ? 3.1 : 2.1)) * 0.14;
    if (built.fanBlades) built.fanBlades.rotation.z -= dt * (haunt.blackoutFactor > 0.5 ? 0.1 : 1.65);

    // Shader updates
    built.smokeMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uReverseGravity.value = THREE.MathUtils.lerp(
        mat.uniforms.uReverseGravity.value,
        haunt.activeEvent === 'gio_dan_shift' ? 1.0 : cfg.smokeReverse,
        dt * 2.2
      );
    });
    built.flameMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uIntensity.value = Math.max(0.0, 1.45 * blackoutMul);
    });
    built.rainMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uRainIntensity.value = cfg.rainDensity;
      mat.uniforms.uRedBleed.value = lightingState === 'ghost_hour' ? 0.85 : 0.18;
    });
    built.shaftMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = t;
    });
    built.crtMaterial.uniforms.uTime.value = t;
    built.crtMaterial.uniforms.uCurseLevel.value = THREE.MathUtils.lerp(
      built.crtMaterial.uniforms.uCurseLevel.value,
      cfg.crtCurse,
      dt * 2.0
    );

    // Articulated Characters & Haunt overrides
    const targetDissolve = haunt.spiritOverrideDissolve ?? cfg.spiritDissolve;
    built.spiritChar.group.visible = targetDissolve < 0.94;
    if (haunt.spiritOverridePos) {
      built.spiritChar.group.position.set(...haunt.spiritOverridePos);
    } else {
      built.spiritChar.group.position.set(-0.42, 0.08, lightingState === 'ghost_hour' ? -0.35 : -0.82);
    }
    built.spiritChar.updateAnimation(t, dt, { flashlightOnMe: flashlightOn && cameraMode === 'fps', dissolve: targetDissolve });

    built.baTuChar.group.visible = questStep === 3 || lightingState === 'ghost_hour';
    built.baTuChar.updateAnimation(t, dt, { dissolve: questStep === 3 ? 0.35 : 0.55 });

    built.beAnChar.group.visible = secretUnlocked || questStep >= 5;
    built.beAnChar.updateAnimation(t, dt, { dissolve: secretUnlocked ? 0.18 : 0.72 });

    // Chromatic aberration linked to Sanity + HauntEvent
    const sanityLoss = (100 - sanity) / 100;
    const targetChroma = Math.max(haunt.chromaticOffset, 0.0004 + sanityLoss * 0.0028);
    chromaOffset.set(targetChroma, targetChroma * 0.55);

    // Camera modes + FPS movement & AABB Collision
    let moving = false;
    if (cameraMode === 'orbit' && presetGoal.current && controlsRef.current) {
      camera.position.lerp(presetGoal.current.pos, dt * 4.2);
      controlsRef.current.target.lerp(presetGoal.current.target, dt * 4.2);
      controlsRef.current.update();
      if (camera.position.distanceTo(presetGoal.current.pos) < 0.04) presetGoal.current = null;
    } else if (cameraMode === 'cinematic') {
      const sweep = t * 0.11;
      camera.position.set(Math.sin(sweep) * 3.1, 1.72 + Math.sin(sweep * 2.0) * 0.18, 2.35 + Math.cos(sweep) * 2.2);
      camera.lookAt(Math.sin(sweep * 0.5) * 0.6, 1.38, -1.25);
    } else if (cameraMode === 'fps') {
      euler.set(fpsPitch.current, fpsYaw.current, 0);
      camera.quaternion.setFromEuler(euler);
      if (!dialogueOpen) {
        forwardVec.set(0, 0, -1).applyQuaternion(camera.quaternion);
        forwardVec.y = 0;
        forwardVec.normalize();
        rightVec.crossVectors(forwardVec, upVec).normalize();

        const speed = (keys.current.ShiftLeft ? 3.1 : 2.15) * dt;
        const next = camera.position.clone();
        if (keys.current.KeyW || keys.current.ArrowUp) { next.addScaledVector(forwardVec, speed); moving = true; }
        if (keys.current.KeyS || keys.current.ArrowDown) { next.addScaledVector(forwardVec, -speed); moving = true; }
        if (keys.current.KeyD || keys.current.ArrowRight) { next.addScaledVector(rightVec, speed); moving = true; }
        if (keys.current.KeyA || keys.current.ArrowLeft) { next.addScaledVector(rightVec, -speed); moving = true; }

        next.x = Math.max(-6.2, Math.min(6.2, next.x));
        next.z = Math.max(-4.5, Math.min(6.1, next.z));
        const pad = 0.28;
        let blockedX = false;
        let blockedZ = false;
        for (const c of built.colliders) {
          if (!c.active) continue;
          if (next.x > c.minX - pad && next.x < c.maxX + pad && camera.position.z > c.minZ - pad && camera.position.z < c.maxZ + pad) {
            blockedX = true;
          }
          if (camera.position.x > c.minX - pad && camera.position.x < c.maxX + pad && next.z > c.minZ - pad && next.z < c.maxZ + pad) {
            blockedZ = true;
          }
        }
        if (!blockedX) camera.position.x = next.x;
        if (!blockedZ) camera.position.z = next.z;
      }
      const bob = moving ? Math.sin(t * 7.8) * 0.035 : 0;
      const shakeX = haunt.cameraShake > 0 ? (Math.random() - 0.5) * haunt.cameraShake : 0;
      const shakeY = haunt.cameraShake > 0 ? (Math.random() - 0.5) * haunt.cameraShake : 0;
      camera.position.y = 1.56 + bob + shakeY;
      camera.position.x += shakeX;

      if (moving) {
        footstepTimer.current += dt;
        if (footstepTimer.current > 0.54) {
          footstepTimer.current = 0;
          horrorAudio.playFootstep();
        }
      }

      // Dynamic nearest interactable detection in Play Mode
      if (playMode) {
        let best: InteractableDef | null = null;
        let bestDist = Infinity;
        for (const it of INTERACTABLES) {
          const dx = camera.position.x - it.position[0];
          const dz = camera.position.z - it.position[2];
          const d = Math.hypot(dx, dz);
          if (d < it.radius && d < bestDist) {
            best = it;
            bestDist = d;
          }
        }
        const nextId = best?.id ?? null;
        if (nextId !== lastNearestId.current) {
          lastNearestId.current = nextId;
          onNearestInteractable(best);
        }
      }
    }

    // Dynamic FOV kick during haunt events
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 50 + haunt.fovKick;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 8.0);
        camera.updateProjectionMatrix();
      }
    }

    // Minh Khang FPS Viewmodel attached to camera with walk bobbing & mouse lag!
    const showVm = cameraMode === 'fps' && playMode;
    viewmodelRig.group.visible = showVm;
    if (showVm) {
      lagYaw.current = THREE.MathUtils.lerp(lagYaw.current, 0, dt * 9.0);
      lagPitch.current = THREE.MathUtils.lerp(lagPitch.current, 0, dt * 9.0);
      viewmodelRig.group.position.copy(camera.position);
      viewmodelRig.group.quaternion.copy(camera.quaternion);
      viewmodelRig.hasLampGroup.visible = hasLampEquipped;
      viewmodelRig.lampLight.intensity = hasLampEquipped ? 2.4 * blackoutMul : 0;
      viewmodelRig.lampFlameMats.forEach((fm) => {
        fm.uniforms.uTime.value = t;
        fm.uniforms.uIntensity.value = blackoutMul > 0.2 ? 1.4 : 0.0;
      });
      const breathX = Math.sin(t * 1.4) * 0.008;
      const breathY = Math.cos(t * 1.8) * 0.008;
      const walkBob = moving ? Math.sin(t * 8.2) * 0.022 : 0;
      viewmodelRig.hasLampGroup.position.set(-0.31 - lagYaw.current * 0.35 + breathX, -0.34 + breathY + walkBob + lagPitch.current * 0.25, -0.52);
      viewmodelRig.flashlightGroup.position.set(0.31 - lagYaw.current * 0.35 - breathX, -0.28 + breathY - walkBob + lagPitch.current * 0.25, -0.48);
    }

    // Flashlight tracks camera
    if (flashlightRef.current) {
      flashlightRef.current.position.copy(camera.position);
      flashlightRef.current.intensity = THREE.MathUtils.lerp(
        flashlightRef.current.intensity,
        flashlightOn ? 10.5 : 0.0,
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
      <hemisphereLight color="#4E647B" groundColor="#1F1510" intensity={0.48} />

      <directionalLight
        ref={moonRef}
        position={[5.5, 9.5, 6.2]}
        color={cfg.moonHex}
        intensity={cfg.moonIntensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
      />

      <pointLight ref={tubeLightRef} position={[0, 2.85, 0.25]} color={cfg.tubeHex} intensity={cfg.tubeIntensity} distance={10} decay={2} />
      <pointLight
        ref={oilLightRef}
        position={[0, 1.56, -0.95]}
        color={cfg.oilLampHex}
        intensity={cfg.oilLampIntensity}
        distance={8.5}
        decay={1.8}
        castShadow
        shadow-bias={-0.0005}
      />
      <pointLight ref={bedroomLightRef} position={[-3.72, 0.98, -1.15]} color="#D97706" intensity={1.35} distance={6.5} decay={2} />
      <pointLight position={[4.45, 0.95, 0.5]} color={lightingState === 'ghost_hour' ? '#DC2626' : '#5F827E'} intensity={1.15} distance={4.8} decay={2} />
      <spotLight position={[0, 6.5, -3.35]} angle={0.42} penumbra={0.85} color="#6E92B2" intensity={12} distance={11} decay={1.6} />

      <spotLight
        ref={flashlightRef}
        color="#F8E7C8"
        intensity={flashlightOn ? 10.5 : 0}
        angle={0.45}
        penumbra={0.68}
        distance={14}
        decay={1.6}
      />

      <primitive object={built.root} />
      <HorrorVfxSystem rainDensity={cfg.rainDensity} emberLift={cfg.emberLift} ashBurst={ashBurst} />

      {showHotspots &&
        !playMode &&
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
        <ChromaticAberration offset={chromaOffset} radialModulation modulationOffset={0.3} />
        <Noise opacity={0.032 + ((100 - sanity) / 100) * 0.048} />
        <Vignette eskil={false} offset={0.22} darkness={cfg.vignetteStrength + ((100 - sanity) / 100) * 0.22} />
      </EffectComposer>
    </>
  );
};

interface AncestralHouseSceneProps {
  lightingState: LightingStateId;
  initialPlayMode?: boolean;
  onChangeLighting: (id: LightingStateId) => void;
  onInspectItem: (itemId: string) => void;
  onNotify: (msg: string) => void;
}

export const AncestralHouseScene: React.FC<AncestralHouseSceneProps> = ({
  lightingState,
  initialPlayMode = false,
  onChangeLighting,
  onInspectItem,
  onNotify,
}) => {
  const [playMode, setPlayMode] = useState(initialPlayMode);
  const [cameraMode, setCameraMode] = useState<CameraMode>(initialPlayMode ? 'fps' : 'orbit');
  const [presetIdx, setPresetIdx] = useState(1);
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [roofVisible, setRoofVisible] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [selectedHotspot, setSelectedHotspot] = useState<LoreHotspot | null>(null);
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);
  const [polyStats, setPolyStats] = useState({ meshCount: 0, triangleCount: 0 });
  const builtHouseRef = useRef<BuiltHouseResult | null>(null);
  const hauntDirector = useMemo(() => new HauntDirector(), []);

  // Story Play Mode States
  const [questStep, setQuestStep] = useState(1);
  const [sanity, setSanity] = useState(100);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [doorOpen, setDoorOpen] = useState(false);
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [nearest, setNearest] = useState<InteractableDef | null>(null);
  const [dialogueLines, setDialogueLines] = useState<DialogueLine[]>(initialPlayMode ? INTRO_MONOLOGUE : []);
  const [dialogueChoices, setDialogueChoices] = useState<DialogueChoice[] | null>(null);
  const [endingId, setEndingId] = useState<'burn_talisman' | 'call_be_an' | null>(null);
  const [ashBurst, setAshBurst] = useState(0);

  const handleHouseReady = useCallback((built: BuiltHouseResult) => {
    builtHouseRef.current = built;
    const stats = measureObjectStats(built.root);
    setPolyStats({ meshCount: stats.meshCount, triangleCount: stats.triangleCount });
  }, []);

  const triggerHaunt = useCallback((id: HauntEventId, sanityLoss: number) => {
    hauntDirector.trigger(id);
    setSanity((s) => Math.max(8, s - sanityLoss));
  }, [hauntDirector]);

  const addInv = useCallback((item: InventoryItem) => {
    setInventory((prev) => (prev.some((x) => x.id === item.id) || prev.length >= 5 ? prev : [...prev, item]));
  }, []);

  const handleInteract = useCallback(() => {
    if (!playMode || !nearest || dialogueLines.length > 0) return;

    switch (nearest.id) {
      case 'veranda_lamp': {
        horrorAudio.playPickup();
        addInv({ id: 'oil_lamp', name: 'Đèn Dầu 1990s', desc: 'Soi sáng lối đi trong những gian gỗ tối.' });
        setQuestStep((q) => Math.max(q, 2));
        setDialogueLines([
          { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Bình dầu vẫn còn gần đầy... Ai đó mới châm lửa gần đây thôi.' },
        ]);
        break;
      }
      case 'front_door': {
        setDoorOpen((v) => !v);
        horrorAudio.playDoorSlam();
        break;
      }
      case 'brass_lighter': {
        horrorAudio.playPickup();
        addInv({ id: 'brass_lighter', name: 'Bật Lửa Đồng', desc: 'Dùng để thắp 3 nén nhang tại Bàn Thờ.' });
        setDialogueLines([
          { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Chiếc bật lửa đồng cạnh bếp củi... Đã đến lúc thắp nhang trên Bàn Thờ rồi.' },
        ]);
        break;
      }
      case 'ancestral_altar': {
        const hasLighter = inventory.some((i) => i.id === 'brass_lighter');
        if (!hasLighter) {
          setDialogueLines([
            { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Ba nén nhang lạnh ngắt... Mình cần tìm Bật Lửa Đồng ở Bếp Củi sau nhà.' },
          ]);
        } else {
          onChangeLighting('midnight_lamp');
          triggerHaunt('altar_blackout', 22);
          setQuestStep((q) => Math.max(q, 3));
          setDialogueLines([
            { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Cái quái gì vậy?! Đèn dầu vừa tắt hết... Chỉ còn 3 đầu nhang đỏ rực!' },
            { speaker: 'Bà Tư (Tiếng Vọng)', portrait: 'concepts/character_ba_tu.jpg', text: 'Đừng thắp thêm hương nữa con ạ... Vào buồng ngủ nghe cuộn băng năm 99 đi...' },
          ]);
        }
        break;
      }
      case 'cassette_1999': {
        horrorAudio.playPickup();
        addInv({ id: 'cassette_1999', name: 'Băng Cassette 1999', desc: 'Bản ghi âm đêm 14/07/1999.' });
        triggerHaunt('spatial_whisper', 18);
        setQuestStep((q) => Math.max(q, 4));
        setDialogueLines(CASSETTE_DIALOGUE);
        break;
      }
      case 'bedroom_mirror': {
        triggerHaunt('mirror_apparition', 20);
        setDialogueLines([
          { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Trong gương... có ai vừa đứng ngay sát sau lưng mình!' },
        ]);
        break;
      }
      case 'calendar_1999': {
        triggerHaunt('corridor_flicker', 14);
        setDialogueLines([
          { speaker: 'Ghi Chép Lốc Lịch 1999', portrait: 'concepts/character_ba_tu.jpg', text: '“14/07/1999 — 03:00 sáng. Chùm chìa khóa buộc chỉ đỏ để ở kệ Hành Lang Gương.”' },
        ]);
        break;
      }
      case 'red_string_key': {
        horrorAudio.playPickup();
        addInv({ id: 'red_string_key', name: 'Chìa Khóa Chỉ Đỏ', desc: 'Mở ổ khóa xích đồng ở cuối Hành Lang Gương.' });
        setQuestStep((q) => Math.max(q, 5));
        setDialogueLines([
          { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Chìa khóa đồng buộc chỉ đỏ đây rồi... Căn phòng khóa xích nằm ngay bên cạnh.' },
        ]);
        break;
      }
      case 'secret_chained_door': {
        const hasKey = inventory.some((i) => i.id === 'red_string_key');
        if (!hasKey) {
          setDialogueLines([
            { speaker: 'Minh Khang', portrait: 'concepts/character_minh_khang.jpg', text: 'Cửa bị quấn xích đồng chặt cứng. Phải tìm Chìa Khóa Chỉ Đỏ gần kệ Gương Bát Quái.' },
          ]);
        } else {
          horrorAudio.playChainUnlock();
          setSecretUnlocked(true);
          onChangeLighting('ghost_hour');
          triggerHaunt('gio_dan_shift', 28);
          setDialogueLines(CLIMAX_DIALOGUE);
          setDialogueChoices([
            { label: 'Đốt Bùa Trấn Trạch (Khóa Vong)', endingId: 'burn_talisman' },
            { label: 'Gọi Tên Bé An Siêu Thoát (Sự Thật)', endingId: 'call_be_an' },
          ]);
        }
        break;
      }
      default:
        break;
    }
  }, [playMode, nearest, dialogueLines.length, inventory, addInv, onChangeLighting, triggerHaunt]);

  // Global hotkeys (F flashlight, E interact, 1-5 inventory)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyF') {
        setFlashlightOn((v) => {
          horrorAudio.playFlashlightClick();
          return !v;
        });
      } else if (e.code === 'KeyE') {
        handleInteract();
      } else if (playMode && e.code.startsWith('Digit')) {
        const n = Number(e.code.replace('Digit', '')) - 1;
        if (n >= 0 && n < 5 && inventory[n]) setActiveSlot(n);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleInteract, playMode, inventory]);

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

  const handleResetGame = () => {
    setQuestStep(1);
    setSanity(100);
    setInventory([]);
    setSecretUnlocked(false);
    setDoorOpen(false);
    setEndingId(null);
    setDialogueChoices(null);
    setDialogueLines(INTRO_MONOLOGUE);
    onChangeLighting('dusk_rain');
  };

  const cfg = LIGHTING_STATES[lightingState];
  const currentQuest = QUEST_STEPS[Math.min(questStep - 1, QUEST_STEPS.length - 1)];
  const hasLamp = inventory.some((x) => x.id === 'oil_lamp');

  return (
    <div className="viewport-stage">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: playMode ? [0, 1.56, 4.95] : CAMERA_PRESETS[1].pos, fov: 50, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <HouseSceneContent
          lightingState={lightingState}
          cameraMode={cameraMode}
          playMode={playMode}
          presetIdx={presetIdx}
          flashlightOn={flashlightOn}
          hasLampEquipped={hasLamp}
          roofVisible={roofVisible}
          showHotspots={showHotspots}
          selectedHotspotId={selectedHotspot?.id ?? null}
          dialogueOpen={dialogueLines.length > 0 || endingId !== null}
          sanity={sanity}
          questStep={questStep}
          doorOpen={doorOpen}
          secretUnlocked={secretUnlocked}
          hauntDirector={hauntDirector}
          onSelectHotspot={(hs) => {
            setSelectedHotspot(hs);
            setDiscovered((prev) => (prev.includes(hs.id) ? prev : [...prev, hs.id]));
          }}
          onNearestInteractable={setNearest}
          houseRefCallback={handleHouseReady}
          ashBurst={ashBurst}
          onAshBurstChange={setAshBurst}
        />
      </Canvas>

      {/* Atmospheric crimson bleed edge linked to Sanity */}
      <div
        className="sanity-overlay"
        style={{
          boxShadow: `inset 0 0 ${Math.round(90 + (100 - sanity) * 1.4)}px rgba(153, 27, 27, ${Math.min(0.75, cfg.crimsonEdge * 0.65 + (100 - sanity) / 220)})`,
        }}
      />

      {/* Dynamic FPS Crosshair turning into glowing ring near [E] target */}
      {cameraMode === 'fps' && !endingId && (
        <div className={`crosshair ${nearest && playMode ? 'interact' : ''}`} />
      )}
      {cameraMode === 'fps' && playMode && nearest && dialogueLines.length === 0 && !endingId && (
        <div className="interact-prompt">{nearest.label}</div>
      )}

      {/* Top Left HUD: Quest Tracker in Play Mode OR Status in Studio Mode */}
      <div className="hud-panel hud-top-left">
        {playMode ? (
          <>
            <div className="hud-label" style={{ color: '#f87171' }}>
              {currentQuest.code} · {currentQuest.title}
            </div>
            <div style={{ fontSize: '0.8rem', lineHeight: 1.45, color: '#e7e2d8' }}>{currentQuest.objective}</div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                <span>TÂM TRÍ (SANITY)</span>
                <span>{sanity}%</span>
              </div>
              <div className="sanity-bar">
                <div className="sanity-fill" style={{ width: `${sanity}%`, background: sanity < 35 ? '#dc2626' : sanity < 65 ? '#d97706' : '#7fb3a8' }} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="hud-label">{cfg.actLabel} · {cfg.subtitle}</div>
            <div className="hud-whisper">{cfg.whisperText}</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-muted)' }}>
              <span>HOTSPOTS: {discovered.length}/10</span>
              <span>TRIS: {polyStats.triangleCount.toLocaleString()}</span>
              <span>MESH: {polyStats.meshCount}</span>
            </div>
          </>
        )}
      </div>

      {/* Top Right Controls */}
      <div className="hud-top-right">
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className={`btn-ghost ${playMode ? 'active' : ''}`}
            onClick={() => {
              const next = !playMode;
              setPlayMode(next);
              setCameraMode(next ? 'fps' : 'orbit');
              if (next) setDialogueLines(INTRO_MONOLOGUE);
            }}
          >
            {playMode ? 'Chế Độ Nhiệm Vụ: BẬT' : 'Chơi Nhiệm Vụ FPS'}
          </button>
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

        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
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
          {!playMode && (
            <>
              <button
                type="button"
                className={`btn-ghost ${!roofVisible ? 'active' : ''}`}
                onClick={() => {
                  setRoofVisible((v) => !v);
                  if (roofVisible) { setCameraMode('orbit'); setPresetIdx(5); }
                }}
              >
                <LayersIcon size={14} /> {roofVisible ? 'Mở Mái 3/4' : 'Đậy Mái'}
              </button>
              <button type="button" className={`btn-ghost ${showHotspots ? 'active' : ''}`} onClick={() => setShowHotspots((v) => !v)}>
                <EyeIcon size={14} /> Hotspots
              </button>
            </>
          )}
          <button type="button" className="btn-primary" disabled={exporting} onClick={() => void handleExportHouse()}>
            <DownloadIcon size={14} /> {exporting ? 'Đang Xuất...' : 'Export .GLB'}
          </button>
        </div>
      </div>

      {/* Play Mode Quick Inventory Bar OR Studio Camera Controls Bar */}
      {playMode && !endingId && dialogueLines.length === 0 && (
        <QuickInventoryBar items={inventory} activeIndex={activeSlot} onSelect={setActiveSlot} />
      )}

      {!playMode && (
        <div className="hud-panel hud-bottom-center">
          <button type="button" className={`btn-ghost ${cameraMode === 'orbit' ? 'active' : ''}`} onClick={() => setCameraMode('orbit')}>
            <CompassIcon size={14} /> Orbit
          </button>
          <button type="button" className={`btn-ghost ${cameraMode === 'cinematic' ? 'active' : ''}`} onClick={() => setCameraMode('cinematic')}>
            <CameraIcon size={14} /> Điện Ảnh
          </button>
          <button
            type="button"
            className={`btn-ghost ${cameraMode === 'fps' ? 'active' : ''}`}
            onClick={() => { setCameraMode('fps'); setRoofVisible(true); onNotify('WASD di chuyển, kéo chuột nhìn xung quanh, phím F bật/tắt đèn pin.'); }}
          >
            FPS (WASD)
          </button>
          <span style={{ width: 1, height: 18, background: 'var(--border-subtle)', margin: '0 4px' }} />
          {CAMERA_PRESETS.slice(0, 5).map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`btn-ghost ${cameraMode === 'orbit' && presetIdx === idx ? 'active' : ''}`}
              onClick={() => { setCameraMode('orbit'); setPresetIdx(idx); }}
            >
              {p.label.split(' · ')[1] || p.label}
            </button>
          ))}
        </div>
      )}

      {/* Cinematic Typewriter Dialogue & Climax Choices */}
      {dialogueLines.length > 0 && !endingId && (
        <DialogueSystem
          lines={dialogueLines}
          choices={dialogueChoices}
          onAdvanceComplete={() => setDialogueLines([])}
          onSelectChoice={(ch) => {
            setDialogueLines([]);
            setDialogueChoices(null);
            setEndingId(ch.endingId);
            horrorAudio.playBronzeBell();
          }}
        />
      )}

      {/* Lore Hotspot Drawer (Studio Mode) */}
      {!playMode && selectedHotspot && (
        <div className="lore-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <div className="hud-label" style={{ color: '#f87171' }}>
                HOTSPOT {selectedHotspot.indexLabel} · {ZONE_LABELS[selectedHotspot.zoneId]}
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: 0 }}>{selectedHotspot.title}</h3>
            </div>
            <button type="button" className="btn-ghost" onClick={() => setSelectedHotspot(null)} aria-label="Đóng">
              <CloseIcon size={14} />
            </button>
          </div>
          <p style={{ fontSize: '0.84rem', lineHeight: 1.58, color: '#d4cfc5', margin: '10px 0 8px' }}>{selectedHotspot.excerpt}</p>
          <p style={{ fontSize: '0.78rem', lineHeight: 1.5, color: 'var(--text-muted)', margin: '0 0 10px' }}>
            <strong>Ghi chép ẩn:</strong> {selectedHotspot.hiddenNote}
          </p>
          <div className="char-quote" style={{ marginBottom: 12 }}>{selectedHotspot.dialogueQuote}</div>
          {selectedHotspot.linkedItemId && (
            <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={() => onInspectItem(selectedHotspot.linkedItemId!)}>
              Mở Vật Phẩm Trong Kho .GLB
            </button>
          )}
        </div>
      )}

      {/* Cinematic Ending Reveal Overlay */}
      {endingId && (
        <div className="ending-overlay">
          <div className="eyebrow">{endingId === 'burn_talisman' ? 'ENDING A · TÀN NHANG' : 'ENDING C · SIÊU THOÁT (KẾT CỤC THẬT)'}</div>
          <h2 className="menu-title" style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}>
            {endingId === 'burn_talisman' ? 'TRO TÀN KHÔNG TAN' : 'KHÓI BAY LÊN TRỜI'}
          </h2>
          <p style={{ maxWidth: 560, textAlign: 'center', lineHeight: 1.7, color: '#d4cfc5', marginBottom: 24 }}>
            {endingId === 'burn_talisman'
              ? 'Bạn đã đốt lá bùa trấn trạch để khóa chặt nỗi sợ bên trong căn phòng xích đồng. Căn nhà im lặng trở lại — nhưng chiếc đồng hồ trên vách vẫn kẹt ở đúng 03:00.'
              : 'Bạn gọi đúng tên Trần Minh An giữa làn khói đỏ Giờ Dần. Khói nhang dừng cuộn ngược, tan thành làn sương trắng bay thẳng lên Giếng Trời. Cơn mưa đêm 14/07/1999 cuối cùng đã tạnh.'}
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn-primary" onClick={handleResetGame}>Chơi Lại Chương Này</button>
            <button type="button" className="btn-ghost" onClick={() => { setEndingId(null); setPlayMode(false); setCameraMode('orbit'); }}>
              Chuyển Sang Studio 3D
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
