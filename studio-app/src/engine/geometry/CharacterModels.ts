/**
 * CharacterModels.ts
 * Anatomically proportioned, multi-layered 3D character builder for Hồn Đoạn Khói Tàn v2.0:
 * 1. Minh Khang — FPS Viewmodel (Left: Glass Kerosene Lamp, Right: Corroded Tin Flashlight)
 * 2. Minh Khang — Full Body (for Character Showcase & Mirror reflection silhouette)
 * 3. Vong Khói Tàn — Tall gaunt apparition with tattered rippling áo dài robes & 35° head tilt
 * 4. Bà Tư — Stooped elder holding smoking incense bundle
 * 5. Bé An — Child apparition holding torn glowing paper lantern
 */
import * as THREE from 'three';
import { createSpiritDissolveMaterial } from '../shaders/SpiritDissolveShader';
import { createFlameFlickerMaterial } from '../shaders/FlameFlickerShader';
import { createIncenseSmokeMaterial } from '../shaders/IncenseSmokeShader';
import { buildHorrorItem } from './HorrorItemsBuilder';

export type CharacterId = 'minh_khang' | 'vong_khoi_tan' | 'ba_tu' | 'be_an';

export interface BuiltCharacter {
  group: THREE.Group;
  head?: THREE.Object3D;
  body?: THREE.Object3D;
  animatedMaterials: THREE.ShaderMaterial[];
  updateAnimation: (t: number, dt: number, opts?: { flashlightOnMe?: boolean; dissolve?: number }) => void;
}

function makeCapsuleLimb(
  rTop: number,
  rBot: number,
  len: number,
  mat: THREE.Material
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 14), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Builds sculpted human head using LatheGeometry for realistic jaw, cheeks & cranium silhouette. */
function buildSculptedHead(skinMat: THREE.Material, scale = 1.0): THREE.Group {
  const head = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, -0.105), // chin bottom
    new THREE.Vector2(0.042, -0.095), // jaw
    new THREE.Vector2(0.068, -0.055), // lower cheek
    new THREE.Vector2(0.078, 0.0), // cheekbone
    new THREE.Vector2(0.082, 0.055), // temple
    new THREE.Vector2(0.072, 0.105), // forehead
    new THREE.Vector2(0.042, 0.132),
    new THREE.Vector2(0.0, 0.138),
  ];
  const skull = new THREE.Mesh(new THREE.LatheGeometry(profile, 22), skinMat);
  skull.scale.set(0.92, 1.0, 1.06);
  skull.castShadow = true;
  head.add(skull);

  // Subtle nose bridge
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.042, 8), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, -0.004, 0.086);
  head.add(nose);

  head.scale.setScalar(scale);
  return head;
}

export function buildCharacter(id: CharacterId): BuiltCharacter {
  const group = new THREE.Group();
  group.name = `char_${id}`;
  const animatedMaterials: THREE.ShaderMaterial[] = [];

  if (id === 'minh_khang') {
    const skinMat = new THREE.MeshStandardMaterial({ color: '#B59479', roughness: 0.68, metalness: 0.02 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: '#3F443C', roughness: 0.90, metalness: 0.0 });
    const trouserMat = new THREE.MeshStandardMaterial({ color: '#1F2024', roughness: 0.92, metalness: 0.0 });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#171515', roughness: 0.85, metalness: 0.04 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: '#1B1410', roughness: 0.62, metalness: 0.08 });

    const body = new THREE.Group();
    // Legs
    [-0.1, 0.1].forEach((lx) => {
      const thigh = makeCapsuleLimb(0.082, 0.068, 0.44, trouserMat);
      thigh.position.set(lx, 0.64, 0);
      const calf = makeCapsuleLimb(0.064, 0.048, 0.42, trouserMat);
      calf.position.set(lx, 0.25, 0.01);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.22), shoeMat);
      shoe.position.set(lx, 0.035, 0.055);
      shoe.castShadow = true;
      body.add(thigh, calf, shoe);
    });

    // Pelvis & tapered torso
    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.20, 16), trouserMat);
    hips.position.y = 0.88;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.152, 0.56, 18), shirtMat);
    torso.scale.set(1.12, 1.0, 0.72);
    torso.position.y = 1.24;
    torso.castShadow = true;
    // Shirt collar & placket
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 18), shirtMat);
    collar.rotation.x = Math.PI / 2 - 0.12;
    collar.position.set(0, 1.50, 0.01);
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.018), new THREE.MeshStandardMaterial({ color: '#333830', roughness: 0.92 }));
    placket.position.set(0, 1.26, 0.128);
    body.add(hips, torso, collar, placket);

    // Arms (right holding flashlight forward)
    const armL = new THREE.Group();
    armL.position.set(-0.24, 1.44, 0);
    const uL = makeCapsuleLimb(0.054, 0.048, 0.30, shirtMat);
    uL.position.y = -0.14;
    const fL = makeCapsuleLimb(0.044, 0.036, 0.28, skinMat);
    fL.position.set(-0.02, -0.38, 0.05);
    fL.rotation.x = -0.35;
    armL.add(uL, fL);

    const armR = new THREE.Group();
    armR.position.set(0.24, 1.44, 0);
    armR.rotation.x = -0.68;
    const uR = makeCapsuleLimb(0.054, 0.048, 0.29, shirtMat);
    uR.position.y = -0.14;
    const fR = makeCapsuleLimb(0.044, 0.036, 0.28, skinMat);
    fR.position.set(0, -0.34, 0.14);
    fR.rotation.x = -0.78;
    const flashlight = buildHorrorItem('dai_radio_den_pin').group;
    flashlight.position.set(0.01, -0.44, 0.28);
    flashlight.rotation.y = -Math.PI / 2;
    armR.add(uR, fR, flashlight);
    body.add(armL, armR);

    // Neck & Head + layered dark hair
    const neck = makeCapsuleLimb(0.052, 0.058, 0.12, skinMat);
    neck.position.y = 1.54;
    const head = buildSculptedHead(skinMat, 1.0);
    head.position.set(0, 1.67, 0.01);
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
      hairMat
    );
    hair.scale.set(0.95, 1.04, 1.08);
    hair.position.set(0, 0.04, -0.008);
    head.add(hair);
    // Subtle dark eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#110D0C', roughness: 0.2 });
    [-0.028, 0.028].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), eyeMat);
      eye.position.set(ex, 0.018, 0.078);
      head.add(eye);
    });
    body.add(neck, head);
    group.add(body);

    return {
      group,
      head,
      body,
      animatedMaterials,
      updateAnimation: (t) => {
        body.position.y = Math.sin(t * 1.45) * 0.01;
        head.rotation.y = Math.sin(t * 0.55) * 0.08;
        head.rotation.x = Math.sin(t * 0.9) * 0.03;
      },
    };
  }

  if (id === 'vong_khoi_tan') {
    // Tall gaunt tragic horror entity (~2.28m) with rippling tattered áo dài & crimson ember cracks
    const spiritMat = createSpiritDissolveMaterial(0.18);
    const coreDark = new THREE.MeshStandardMaterial({
      color: '#0D080A',
      emissive: '#7F1D1D',
      emissiveIntensity: 0.55,
      roughness: 0.96,
    });
    animatedMaterials.push(spiritMat);

    const body = new THREE.Group();
    // Multi-layered tattered robe skirt
    const innerRobe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.44, 1.92, 22, 16, true),
      spiritMat
    );
    innerRobe.position.y = 0.98;
    body.add(innerRobe);

    // 6 overlapping tattered trailing fabric strips billowing in wind
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.38, 4, 14), spiritMat);
      strip.position.set(Math.cos(ang) * 0.28, 0.72, Math.sin(ang) * 0.24);
      strip.rotation.y = -ang + Math.PI / 2;
      strip.rotation.x = 0.08;
      body.add(strip);
    }

    // Elongated gaunt torso & collar
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.65, 16), coreDark);
    torso.scale.set(1.18, 1, 0.65);
    torso.position.y = 1.66;
    body.add(torso);

    // Elongated drooping mourning sleeves & clawed ash fingers
    [-1, 1].forEach((side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.28, 1.92, 0.02);
      arm.rotation.z = side * 0.18;
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.14, 0.92, 12, 6, true), spiritMat);
      sleeve.position.y = -0.44;
      const hand = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.18, 8), coreDark);
      hand.rotation.x = Math.PI;
      hand.position.y = -0.94;
      arm.add(sleeve, hand);
      body.add(arm);
    });

    // Head with hood & glowing fissure face cracks (tilted abnormally ~35°!)
    const head = new THREE.Group();
    head.position.set(0, 2.08, 0.05);
    const skull = buildSculptedHead(coreDark, 1.08);
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(0.165, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.72),
      spiritMat
    );
    hood.scale.set(1.05, 1.32, 1.24);
    hood.position.set(0, 0.04, -0.025);
    // Glowing vertical ember crack across shadowed face
    const crackMat = new THREE.MeshStandardMaterial({
      color: '#FF3B30',
      emissive: '#DC2626',
      emissiveIntensity: 3.2,
    });
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.11), crackMat);
    crack.position.set(-0.01, 0.01, 0.095);
    crack.rotation.z = 0.28;
    const crack2 = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.065), crackMat);
    crack2.position.set(0.025, 0.025, 0.093);
    crack2.rotation.z = -0.52;
    head.add(skull, hood, crack, crack2);
    head.rotation.z = 0.58; // ~33–35° eerie tilt!
    body.add(head);

    // Rising black smoke cloak trail
    const smokeMat = createIncenseSmokeMaterial({ reverseGravity: 0.75, opacity: 0.58, flowSpeed: 0.9 });
    animatedMaterials.push(smokeMat);
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.4, 10, 20), smokeMat);
    aura.position.set(0, 1.25, -0.15);
    body.add(aura);

    group.add(body);

    return {
      group,
      head,
      body,
      animatedMaterials,
      updateAnimation: (t, _dt, opts) => {
        spiritMat.uniforms.uTime.value = t;
        smokeMat.uniforms.uTime.value = t;
        if (opts?.dissolve !== undefined) {
          spiritMat.uniforms.uDissolve.value = opts.dissolve;
        }
        // Subtle stop-motion horror twitch when player flashlight hits entity
        const twitch = opts?.flashlightOnMe ? (Math.sin(t * 37.0) > 0.7 ? 0.14 : 0) : 0;
        const jerk = Math.sin(t * 3.2) * 0.025 + Math.sin(t * 17.5) * (twitch * 0.4);
        body.position.y = Math.sin(t * 1.1) * 0.04;
        head.rotation.z = 0.56 + Math.sin(t * 2.1) * 0.08 + twitch;
        head.rotation.x = 0.14 + jerk;
      },
    };
  }

  if (id === 'ba_tu') {
    // Aged stooped grandmother holding glowing incense sticks
    const dissolveMat = createSpiritDissolveMaterial(0.32);
    dissolveMat.uniforms.uBaseAshColor.value.set('#3F2D24');
    dissolveMat.uniforms.uBurnEdgeColor.value.set('#D97706');
    dissolveMat.uniforms.uRimColor.value.set('#9BA8B4');
    animatedMaterials.push(dissolveMat);

    const body = new THREE.Group();
    const aoBaBa = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.05, 18), dissolveMat);
    aoBaBa.position.y = 0.88;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 16), dissolveMat);
    skirt.position.y = 0.28;
    body.add(aoBaBa, skirt);

    const head = new THREE.Group();
    head.position.set(0, 1.48, 0.07); // slightly stooped forward
    const skull = buildSculptedHead(dissolveMat, 0.94);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), new THREE.MeshStandardMaterial({ color: '#9CA3AF', roughness: 0.9, transparent: true, opacity: 0.72 }));
    bun.position.set(0, 0.02, -0.10);
    head.add(skull, bun);
    head.rotation.x = 0.18;
    body.add(head);

    // Hands folded holding 3 glowing incense sticks
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.42, 12), dissolveMat);
    arm.position.set(0, 1.08, 0.18);
    arm.rotation.z = Math.PI / 2;
    body.add(arm);

    const stickMat = new THREE.MeshStandardMaterial({ color: '#3E2218', roughness: 0.9 });
    const emberMat = new THREE.MeshStandardMaterial({ color: '#FF453A', emissive: '#DC2626', emissiveIntensity: 3.0 });
    [-0.02, 0, 0.02].forEach((ox) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.26, 6), stickMat);
      st.position.set(ox, 1.24, 0.22);
      const em = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), emberMat);
      em.position.set(ox, 1.37, 0.22);
      body.add(st, em);
    });

    group.add(body);
    return {
      group,
      head,
      body,
      animatedMaterials,
      updateAnimation: (t, _dt, opts) => {
        dissolveMat.uniforms.uTime.value = t;
        if (opts?.dissolve !== undefined) dissolveMat.uniforms.uDissolve.value = opts.dissolve;
        body.position.y = Math.sin(t * 1.1) * 0.015;
      },
    };
  }

  // Bé An — child scale (~1.14m) holding glowing torn paper lantern
  const dissolveMat = createSpiritDissolveMaterial(0.28);
  dissolveMat.uniforms.uBaseAshColor.value.set('#536878');
  dissolveMat.uniforms.uBurnEdgeColor.value.set('#F59E0B');
  dissolveMat.uniforms.uRimColor.value.set('#93C5FD');
  animatedMaterials.push(dissolveMat);

  const body = new THREE.Group();
  const pajamas = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.68, 16), dissolveMat);
  pajamas.position.y = 0.56;
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.30, 14), dissolveMat);
  legs.position.y = 0.15;
  body.add(pajamas, legs);

  const head = new THREE.Group();
  head.position.set(0, 0.99, 0.01);
  const skull = buildSculptedHead(dissolveMat, 0.78);
  const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.18, 10), new THREE.MeshStandardMaterial({ color: '#1F1B1A', transparent: true, opacity: 0.78 }));
  braid.position.set(0.072, -0.05, -0.01);
  braid.rotation.z = 0.25;
  const redTie = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.004, 6, 10), new THREE.MeshStandardMaterial({ color: '#DC2626', emissive: '#991B1B', emissiveIntensity: 0.8 }));
  redTie.position.set(0.088, -0.10, -0.01);
  head.add(skull, braid, redTie);
  body.add(head);

  // Torn paper lantern glowing softly warm in right hand
  const lantern = new THREE.Group();
  lantern.position.set(0.22, 0.68, 0.22);
  const lBody = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.088, 1),
    new THREE.MeshStandardMaterial({
      color: '#FDE68A',
      emissive: '#D97706',
      emissiveIntensity: 1.65,
      transparent: true,
      opacity: 0.82,
      roughness: 0.9,
    })
  );
  lBody.scale.set(0.88, 1.25, 0.88);
  const flameMat = createFlameFlickerMaterial(0.22);
  animatedMaterials.push(flameMat);
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.06), flameMat);
  const lLight = new THREE.PointLight('#F59E0B', 2.4, 4.2, 2);
  lantern.add(lBody, flame, lLight);
  body.add(lantern);

  group.add(body);
  return {
    group,
    head,
    body,
    animatedMaterials,
    updateAnimation: (t, _dt, opts) => {
      dissolveMat.uniforms.uTime.value = t;
      flameMat.uniforms.uTime.value = t;
      if (opts?.dissolve !== undefined) dissolveMat.uniforms.uDissolve.value = opts.dissolve;
      lantern.rotation.z = Math.sin(t * 2.2) * 0.12;
      body.position.y = Math.sin(t * 1.6) * 0.014;
    },
  };
}

/** Builds Minh Khang's FPS Viewmodel hands holding Glass Kerosene Lamp (left) + Tin Flashlight (right). */
export function buildFpsViewmodel(): {
  group: THREE.Group;
  lampFlameMats: THREE.ShaderMaterial[];
  hasLampGroup: THREE.Group;
  flashlightGroup: THREE.Group;
  lampLight: THREE.PointLight;
} {
  const group = new THREE.Group();
  group.name = 'fps_viewmodel';

  const sleeveMat = new THREE.MeshStandardMaterial({ color: '#3F443C', roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#B59479', roughness: 0.68 });

  // Left hand holding Glass Kerosene Oil Lamp
  const hasLampGroup = new THREE.Group();
  hasLampGroup.position.set(-0.32, -0.34, -0.52);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.36, 12), sleeveMat);
  armL.rotation.set(Math.PI * 0.42, 0.1, 0.25);
  armL.position.set(-0.08, -0.10, 0.16);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), skinMat);
  handL.scale.set(1.0, 0.82, 1.3);
  handL.position.set(0, -0.02, 0.0);
  const lampBuilt = buildHorrorItem('den_dau_thuy_tinh');
  lampBuilt.group.scale.setScalar(0.72);
  lampBuilt.group.position.set(0.01, -0.02, -0.02);
  const lampLight = new THREE.PointLight('#E8851A', 2.4, 6.2, 2);
  lampLight.position.set(0.01, 0.18, -0.02);
  hasLampGroup.add(armL, handL, lampBuilt.group, lampLight);
  group.add(hasLampGroup);

  // Right hand holding Corroded Tin Flashlight
  const flashlightGroup = new THREE.Group();
  flashlightGroup.position.set(0.32, -0.28, -0.48);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.36, 12), sleeveMat);
  armR.rotation.set(Math.PI * 0.46, -0.08, -0.22);
  armR.position.set(0.06, -0.08, 0.16);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), skinMat);
  handR.scale.set(1.0, 0.82, 1.3);
  const flBuilt = buildHorrorItem('dai_radio_den_pin');
  flBuilt.group.rotation.y = Math.PI / 2;
  flBuilt.group.position.set(-0.01, 0.01, -0.06);
  flashlightGroup.add(armR, handR, flBuilt.group);
  group.add(flashlightGroup);

  return {
    group,
    lampFlameMats: lampBuilt.animatedMaterials,
    hasLampGroup,
    flashlightGroup,
    lampLight,
  };
}
