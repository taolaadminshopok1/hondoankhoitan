/**
 * HouseArchitecture.ts (v2.0 — International AAA Upgrade)
 * Builds the 5-zone 1990s Vietnamese ancestral wooden house (nhà gỗ ba gian hai chái cổ):
 * - Hero Focal Point: multi-tiered carved gỗ gụ altar, Hoành phi/Câu đối, lư hương tam túc,
 *   brass candlesticks, withered lotus vase, five-fruit tray, 3 tea cups, di ảnh, oil lamps
 * - 1990s props: 14/07/1999 tear-off calendar, spinning iron fan, 03:00 pendulum clock,
 *   cracked mirror, cassette desk, wooden phản platform, chained bronze-locked secret door
 * - Volumetric light shafts (doorway + skylight well), zero-acne shadow tuning
 * - Full articulated Vong Khói Tàn, Bà Tư & Bé An characters for haunts & trailer
 * - Dynamic interactable door colliders
 */
import * as THREE from 'three';
import {
  getPBRMaterials,
  makeCalendar1999Texture,
  makeCalligraphyTexture,
} from '../materials/ProceduralPBR';
import { buildHorrorItem } from './HorrorItemsBuilder';
import { buildCharacter, type BuiltCharacter } from './CharacterModels';
import { createRainGlassMaterial } from '../shaders/RainGlassShader';
import { createIncenseSmokeMaterial } from '../shaders/IncenseSmokeShader';
import { createCrtStaticMaterial } from '../shaders/CrtStaticShader';
import { createFlameFlickerMaterial } from '../shaders/FlameFlickerShader';
import { createVolumetricShaftMaterial } from '../shaders/VolumetricShaftShader';

export interface WallCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  active: boolean;
}

export interface BuiltHouseResult {
  root: THREE.Group;
  colliders: WallCollider[];
  roofGroup: THREE.Group;
  fluorescentTubeMat: THREE.MeshStandardMaterial;
  smokeMaterials: THREE.ShaderMaterial[];
  flameMaterials: THREE.ShaderMaterial[];
  rainMaterials: THREE.ShaderMaterial[];
  shaftMaterials: THREE.ShaderMaterial[];
  crtMaterial: THREE.ShaderMaterial;
  pendulum?: THREE.Object3D;
  fanBlades?: THREE.Object3D;
  doorLeftPivot: THREE.Group;
  doorRightPivot: THREE.Group;
  secretDoorPivot: THREE.Group;
  secretChainGroup: THREE.Group;
  spiritChar: BuiltCharacter;
  baTuChar: BuiltCharacter;
  beAnChar: BuiltCharacter;
  altarCandleLights: THREE.PointLight[];
  incenseEmberMat: THREE.MeshStandardMaterial;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  name?: string,
  cast = true,
  receive = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

export function buildAncestralHouse(): BuiltHouseResult {
  const m = getPBRMaterials();
  const root = new THREE.Group();
  root.name = 'ancestral_house_hdkt';
  const colliders: WallCollider[] = [];
  const smokeMaterials: THREE.ShaderMaterial[] = [];
  const flameMaterials: THREE.ShaderMaterial[] = [];
  const rainMaterials: THREE.ShaderMaterial[] = [];
  const shaftMaterials: THREE.ShaderMaterial[] = [];
  const altarCandleLights: THREE.PointLight[] = [];

  const registerWall = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    name: string,
    active = true
  ) => {
    addBox(parent, w, h, d, x, y, z, mat, name);
    colliders.push({
      id: name,
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      active,
    });
  };

  const rainMat = createRainGlassMaterial(0.88);
  rainMaterials.push(rainMat);
  const crtMaterial = createCrtStaticMaterial(0.24);
  const incenseEmberMat = new THREE.MeshStandardMaterial({
    color: '#FF3B30',
    emissive: '#DC2626',
    emissiveIntensity: 3.4,
    roughness: 0.5,
  });

  // =========================================================================
  // ZONE 1: HIÊN TRƯỚC & SÂN MƯA
  // =========================================================================
  const veranda = new THREE.Group();
  veranda.name = 'zone_veranda';

  const yard = new THREE.Mesh(new THREE.PlaneGeometry(38, 32), m.gachTau);
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, 0.0, 0.5);
  yard.receiveShadow = true;
  yard.name = 'courtyard_ground';
  veranda.add(yard);

  addBox(veranda, 13.4, 0.08, 8.75, 0, 0.04, -0.68, m.gachTau, 'house_floor_slab', false, true);
  addBox(veranda, 2.4, 0.08, 0.44, 0, 0.04, 3.76, m.daReu, 'front_step_low', false, true);
  addBox(veranda, 13.4, 0.14, 0.24, 0, 0.07, 3.55, m.daReu, 'veranda_curb', false, true);

  // Low brick courtyard garden wall framing establishing shot
  registerWall(veranda, 4.5, 0.85, 0.26, -5.2, 0.42, 6.4, m.tuongVoi, 'yard_wall_l');
  registerWall(veranda, 4.5, 0.85, 0.26, 5.2, 0.42, 6.4, m.tuongVoi, 'yard_wall_r');
  addBox(veranda, 0.46, 1.48, 0.46, -2.85, 0.74, 6.4, m.daReu, 'gate_pillar_l');
  addBox(veranda, 0.46, 1.48, 0.46, 2.85, 0.74, 6.4, m.daReu, 'gate_pillar_r');

  // 4 carved lim wood veranda columns on stone plinths
  [-5.6, -2.1, 2.1, 5.6].forEach((cx, idx) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.24, 18), m.daReu);
    plinth.position.set(cx, 0.20, 3.35);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    veranda.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.148, 2.55, 20), m.goLimDark);
    col.position.set(cx, 1.56, 3.35);
    col.castShadow = true;
    col.receiveShadow = true;
    col.name = `veranda_column_${idx}`;
    veranda.add(col);
    colliders.push({ id: `col_${idx}`, minX: cx - 0.16, maxX: cx + 0.16, minZ: 3.19, maxZ: 3.51, active: true });
  });

  addBox(veranda, 13.4, 0.24, 0.26, 0, 2.86, 3.35, m.goLimDark, 'veranda_beam');

  // Hanging weathered talisman gently fluttering from front beam
  const gateTalisman = buildHorrorItem('bua_giay_do');
  gateTalisman.group.position.set(-0.95, 2.28, 3.42);
  gateTalisman.group.rotation.z = 0.08;
  veranda.add(gateTalisman.group);

  // Front Oil Lamp pickup prop resting on veranda bench (NV 01!)
  addBox(veranda, 1.55, 0.06, 0.48, 3.25, 0.46, 2.85, m.goLim, 'veranda_bench');
  [-0.65, 0.65].forEach((lx) => addBox(veranda, 0.08, 0.42, 0.42, 3.25 + lx, 0.25, 2.85, m.goLimDark));
  const verandaLamp = buildHorrorItem('den_dau_thuy_tinh');
  verandaLamp.group.position.set(2.95, 0.49, 2.85);
  verandaLamp.group.name = 'pickup_veranda_lamp';
  veranda.add(verandaLamp.group);
  flameMaterials.push(...verandaLamp.animatedMaterials);

  // Front wall segments along Z = +2.0
  registerWall(veranda, 1.4, 3.0, 0.22, -5.9, 1.58, 2.0, m.tuongVoi, 'front_wall_far_left');
  registerWall(veranda, 1.7, 3.0, 0.22, -2.55, 1.58, 2.0, m.tuongVoi, 'front_wall_mid_left');
  addBox(veranda, 1.8, 0.92, 0.22, -4.3, 0.54, 2.0, m.tuongVoi);
  addBox(veranda, 1.8, 0.85, 0.22, -4.3, 2.66, 2.0, m.tuongVoi);
  const winGlassL = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.24), rainMat);
  winGlassL.position.set(-4.3, 1.62, 2.02);
  winGlassL.name = 'window_rain_glass_left';
  veranda.add(winGlassL);
  addBox(veranda, 0.06, 1.24, 0.08, -4.3, 1.62, 2.04, m.goLimDark);
  addBox(veranda, 1.76, 0.06, 0.08, -4.3, 1.62, 2.04, m.goLimDark);

  registerWall(veranda, 1.7, 3.0, 0.22, 2.55, 1.58, 2.0, m.tuongVoi, 'front_wall_mid_right');
  registerWall(veranda, 1.4, 3.0, 0.22, 5.9, 1.58, 2.0, m.tuongVoi, 'front_wall_far_right');
  addBox(veranda, 1.8, 0.92, 0.22, 4.3, 0.54, 2.0, m.tuongVoi);
  addBox(veranda, 1.8, 0.85, 0.22, 4.3, 2.66, 2.0, m.tuongVoi);
  const winGlassR = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.24), rainMat);
  winGlassR.position.set(4.3, 1.62, 2.02);
  winGlassR.name = 'window_rain_glass_right';
  veranda.add(winGlassR);
  addBox(veranda, 0.06, 1.24, 0.08, 4.3, 1.62, 2.04, m.goLimDark);
  addBox(veranda, 1.76, 0.06, 0.08, 4.3, 1.62, 2.04, m.goLimDark);

  // Main doorway (cửa bức bàn) hinged for interactive open/slam!
  addBox(veranda, 1.85, 0.82, 0.24, 0, 2.66, 2.0, m.goLimDark, 'door_lintel');
  addBox(veranda, 1.85, 0.14, 0.26, 0, 0.15, 2.0, m.goLimDark, 'door_threshold');

  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-0.9, 0.22, 1.98);
  doorLeftPivot.rotation.y = -0.78;
  const panelL = addBox(doorLeftPivot, 0.88, 2.04, 0.07, 0.44, 1.02, 0, m.goGuHero, 'door_buc_ban_left');
  addBox(panelL, 0.68, 0.65, 0.09, 0, 0.45, 0, m.goLimDark);
  addBox(panelL, 0.68, 0.72, 0.09, 0, -0.45, 0, m.goLimDark);
  veranda.add(doorLeftPivot);

  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(0.9, 0.22, 1.98);
  doorRightPivot.rotation.y = 0.72;
  const panelR = addBox(doorRightPivot, 0.88, 2.04, 0.07, -0.44, 1.02, 0, m.goGuHero, 'door_buc_ban_right');
  addBox(panelR, 0.68, 0.65, 0.09, 0, 0.45, 0, m.goLimDark);
  addBox(panelR, 0.68, 0.72, 0.09, 0, -0.45, 0, m.goLimDark);
  veranda.add(doorRightPivot);

  // Volumetric moonlight shaft pouring through ajar cửa bức bàn
  const doorShaftMat = createVolumetricShaftMaterial('#84A7C7', 0.14);
  shaftMaterials.push(doorShaftMat);
  const doorShaft = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.8, 22, 1, true), doorShaftMat);
  doorShaft.position.set(0, 1.35, 0.85);
  doorShaft.rotation.x = 1.15;
  veranda.add(doorShaft);

  // Porch hanging bulb
  addBox(veranda, 0.02, 0.55, 0.02, 0, 2.62, 2.75, m.satRi, 'porch_cord', false);
  const porchBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#CBE5DF', emissive: '#9FD1C5', emissiveIntensity: 1.75 })
  );
  porchBulb.position.set(0, 2.34, 2.75);
  veranda.add(porchBulb);

  root.add(veranda);

  // =========================================================================
  // ZONE 2: GIAN GIỮA — HERO BÀN THỜ TỔ TIÊN (MULTI-TIERED CARVED ALTAR)
  // =========================================================================
  const altarHall = new THREE.Group();
  altarHall.name = 'zone_altar';

  [-2.6, 2.6].forEach((wx, i) => {
    registerWall(altarHall, 0.18, 3.1, 1.95, wx, 1.63, -0.82, m.tuongVoi, `inner_wall_back_${i}`);
    registerWall(altarHall, 0.18, 3.1, 0.75, wx, 1.63, 1.62, m.tuongVoi, `inner_wall_front_${i}`);
    addBox(altarHall, 0.2, 0.9, 1.15, wx, 2.72, 0.70, m.goLimDark);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.145, 3.45, 18), m.goLimDark);
    p.position.set(wx, 1.8, 0.12);
    p.castShadow = true;
    altarHall.add(p);
  });

  // Back wall behind altar + flanking doorways
  registerWall(altarHall, 2.3, 3.2, 0.2, 0, 1.68, -1.8, m.goLimDark, 'altar_backing_wall');
  registerWall(altarHall, 0.45, 3.1, 0.2, -2.4, 1.63, -1.8, m.tuongVoi, 'rear_stub_l');
  registerWall(altarHall, 0.45, 3.1, 0.2, 2.4, 1.63, -1.8, m.tuongVoi, 'rear_stub_r');
  addBox(altarHall, 1.15, 0.95, 0.2, -1.68, 2.7, -1.8, m.goLimDark);
  addBox(altarHall, 1.15, 0.95, 0.2, 1.68, 2.7, -1.8, m.goLimDark);

  // HERO MULTI-TIERED CARVED GỖ GỤ ALTAR
  const altarTable = new THREE.Group();
  altarTable.name = 'hero_ancestral_altar';
  // Tabletop slab + raised upper step
  addBox(altarTable, 2.16, 0.09, 0.84, 0, 1.12, -1.24, m.goGuHero);
  addBox(altarTable, 2.08, 0.05, 0.30, 0, 1.19, -1.48, m.goGuHero);
  // Carved apron fascia & gilded dragon relief molding
  addBox(altarTable, 2.04, 0.24, 0.72, 0, 0.96, -1.24, m.sonThepVang);
  addBox(altarTable, 1.88, 0.14, 0.045, 0, 0.96, -0.87, m.vangCu);
  // Lower ornate carved trim drops (dạ cá)
  for (let i = -3; i <= 3; i++) {
    addBox(altarTable, 0.18, 0.08, 0.04, i * 0.27, 0.81, -0.88, m.vangCu);
  }
  // Curved chân quỳ sculpted legs
  [-0.92, 0.92].forEach((lx) => {
    [-1.56, -0.92].forEach((lz) => {
      addBox(altarTable, 0.13, 0.96, 0.13, lx, 0.56, lz, m.goGuHero);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.16, 12), m.sonThepVang);
      foot.position.set(lx, 0.14, lz);
      altarTable.add(foot);
    });
  });
  // Lower offering tier table (bàn cơm cúng dưới)
  addBox(altarTable, 1.72, 0.07, 0.56, 0, 0.44, -1.16, m.goLimDark);
  // Canopy cornice framing top of altar
  addBox(altarTable, 2.28, 0.14, 0.36, 0, 2.52, -1.56, m.goGuHero);
  addBox(altarTable, 2.12, 0.06, 0.12, 0, 2.42, -1.40, m.vangCu);
  altarHall.add(altarTable);

  // Register collider for hero altar so player cannot walk through it
  colliders.push({ id: 'hero_altar', minX: -1.12, maxX: 1.12, minZ: -1.72, maxZ: -0.78, active: true });

  // Hoành Phi & Câu Đối (1024px faded gilded calligraphy)
  const hoanhPhi = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.46, 0.06),
    new THREE.MeshStandardMaterial({ map: makeCalligraphyTexture('ĐỨC LƯU QUANG', false), roughness: 0.48, metalness: 0.32 })
  );
  hoanhPhi.position.set(0, 2.86, -1.62);
  hoanhPhi.rotation.x = 0.12;
  altarHall.add(hoanhPhi);

  [-1.08, 1.08].forEach((cx, i) => {
    const txt = i === 0 ? 'TỔ TÔNG CÔNG ĐỨC THIÊN' : 'TỬ HIẾU TÔN HIỀN VẠN';
    const scroll = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.62, 0.045),
      new THREE.MeshStandardMaterial({ map: makeCalligraphyTexture(txt, true), roughness: 0.54, metalness: 0.28 })
    );
    scroll.position.set(cx, 1.88, -1.66);
    altarHall.add(scroll);
  });

  // 3 bài vị ancestor tablets
  [-0.44, 0, 0.44].forEach((bx) => {
    addBox(altarHall, 0.13, 0.34, 0.04, bx, 1.38, -1.50, m.sonThepVang);
    addBox(altarHall, 0.09, 0.25, 0.046, bx, 1.39, -1.50, m.vangCu);
  });

  // Hero bronze tripod burner (lư hương) + Fresnel curling smoke
  const burnerBuilt = buildHorrorItem('bat_huong_co');
  burnerBuilt.group.position.set(0, 1.17, -1.12);
  burnerBuilt.group.scale.setScalar(1.12);
  altarHall.add(burnerBuilt.group);
  smokeMaterials.push(...burnerBuilt.animatedMaterials);

  const grandSmokeMat = createIncenseSmokeMaterial({ flowSpeed: 0.55, opacity: 0.72 });
  smokeMaterials.push(grandSmokeMat);
  const grandSmoke = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.0, 16, 28), grandSmokeMat);
  grandSmoke.position.set(0, 2.42, -1.10);
  altarHall.add(grandSmoke);
  const grandSmokeCross = grandSmoke.clone();
  grandSmokeCross.rotation.y = Math.PI / 3;
  altarHall.add(grandSmokeCross);

  // Pair of brass candlesticks (chân nến đồng) with melting wax tapers & real flicker flames!
  [-0.50, 0.50].forEach((cx) => {
    const holder = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0), new THREE.Vector2(0.068, 0), new THREE.Vector2(0.032, 0.06),
        new THREE.Vector2(0.022, 0.16), new THREE.Vector2(0.052, 0.21), new THREE.Vector2(0.024, 0.22),
      ], 20),
      m.dongGi
    );
    holder.position.set(cx, 1.165, -1.22);
    holder.castShadow = true;
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.14, 12), new THREE.MeshStandardMaterial({ color: '#E8E0CC', roughness: 0.72 }));
    wax.position.set(cx, 1.44, -1.22);
    const fMat = createFlameFlickerMaterial(0.32);
    flameMaterials.push(fMat);
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.068, 6, 10), fMat);
    flame.position.set(cx, 1.54, -1.22);
    const cLight = new THREE.PointLight('#E68A2E', 1.4, 3.6, 2);
    cLight.position.set(cx, 1.58, -1.18);
    altarCandleLights.push(cLight);
    altarHall.add(holder, wax, flame, cLight);
  });

  // Flanking glass oil lamps
  [-0.84, 0.84].forEach((lx) => {
    const lamp = buildHorrorItem('den_dau_thuy_tinh');
    lamp.group.position.set(lx, 1.17, -1.14);
    altarHall.add(lamp.group);
    flameMaterials.push(...lamp.animatedMaterials);
  });

  // Vase of withered lotus flowers (lọ hoa sen khô)
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.052, 0), new THREE.Vector2(0.072, 0.08),
      new THREE.Vector2(0.065, 0.18), new THREE.Vector2(0.028, 0.24), new THREE.Vector2(0.042, 0.29),
    ], 22),
    m.suCu
  );
  vase.position.set(-0.76, 1.21, -1.46);
  altarHall.add(vase);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4A3B2B', roughness: 0.92 });
  const dryPetalMat = new THREE.MeshStandardMaterial({ color: '#7D5B54', roughness: 0.96 });
  for (let s = 0; s < 3; s++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.26, 6), stemMat);
    stem.position.set(-0.76 + (s - 1) * 0.03, 1.54, -1.46 + (s % 2) * 0.02);
    stem.rotation.z = (s - 1) * 0.22;
    const pod = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.048, 8), dryPetalMat);
    pod.rotation.x = Math.PI;
    pod.position.set(-0.76 + (s - 1) * 0.055, 1.66, -1.46 + (s % 2) * 0.02);
    altarHall.add(stem, pod);
  }

  // Five-fruit offering tray (đĩa ngũ quả cũ)
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.045, 22), m.dongGi);
  tray.position.set(0.76, 1.24, -1.46);
  altarHall.add(tray);
  const fruitColors = ['#5A662D', '#8C5B19', '#6E2A22', '#4D5C2B', '#7C4B20'];
  fruitColors.forEach((fc, fi) => {
    const ang = (fi / 5) * Math.PI * 2;
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), new THREE.MeshStandardMaterial({ color: fc, roughness: 0.65 }));
    fruit.position.set(0.76 + Math.cos(ang) * 0.052, 1.29, -1.46 + Math.sin(ang) * 0.052);
    altarHall.add(fruit);
  });

  // 3 tiny porcelain altar tea cups in front of burner
  [-0.14, 0, 0.14].forEach((tx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 0.038, 12), m.suCu);
    cup.position.set(tx, 1.185, -0.92);
    altarHall.add(cup);
  });

  // Torn ancestral portrait frame (di ảnh Bà Tư)
  const portrait = buildHorrorItem('di_anh_rach');
  portrait.group.position.set(0, 1.68, -1.56);
  portrait.group.scale.setScalar(1.16);
  altarHall.add(portrait.group);

  // 1999 Vietnamese tear-off block calendar (14/07/1999) on left inner wall!
  const calFrame = addBox(altarHall, 0.28, 0.36, 0.035, -2.48, 1.62, -0.78, m.sonThepVang, 'calendar_1999_frame');
  calFrame.rotation.y = Math.PI / 2;
  const calFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.31),
    new THREE.MeshStandardMaterial({ map: makeCalendar1999Texture(), roughness: 0.85 })
  );
  calFace.position.set(-2.455, 1.62, -0.78);
  calFace.rotation.y = Math.PI / 2;
  calFace.name = 'calendar_1999_face';
  altarHall.add(calFace);

  // Wall pendulum clock stopped at 03:00
  const clock = buildHorrorItem('dong_ho_qua_lac');
  clock.group.position.set(2.44, 1.48, 0.25);
  clock.group.rotation.y = -Math.PI / 2;
  altarHall.add(clock.group);
  const pendulum = clock.pendulum;

  // Antique iron standing fan (quạt sắt cổ) slowly spinning in corner
  const fanGroup = new THREE.Group();
  fanGroup.name = 'antique_iron_fan';
  fanGroup.position.set(-1.95, 0.08, 1.42);
  fanGroup.rotation.y = 0.65;
  const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.06, 18), m.satRi);
  fanBase.position.y = 0.03;
  const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.05, 12), m.satRi);
  fanPole.position.y = 0.56;
  const fanCage = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 24), m.satRi);
  fanCage.position.set(0, 1.08, 0.05);
  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, 1.08, 0.06);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.01), new THREE.MeshStandardMaterial({ color: '#4B5563', metalness: 0.72, roughness: 0.45 }));
    const ang = (b / 3) * Math.PI * 2;
    blade.position.set(Math.sin(ang) * 0.11, Math.cos(ang) * 0.11, 0);
    blade.rotation.z = -ang;
    fanBlades.add(blade);
  }
  fanGroup.add(fanBase, fanPole, fanCage, fanBlades);
  altarHall.add(fanGroup);

  // Lim wood tea bench (bộ tràng kỷ) & teapot set
  addBox(altarHall, 1.82, 0.08, 0.76, 0, 0.50, 0.65, m.goGuHero, 'trang_ky_table');
  [-0.78, 0.78].forEach((tx) => {
    [-0.3, 0.3].forEach((tz) => addBox(altarHall, 0.09, 0.44, 0.09, tx, 0.28, 0.65 + tz, m.goLimDark));
  });
  colliders.push({ id: 'trang_ky_table', minX: -0.96, maxX: 0.96, minZ: 0.22, maxZ: 1.08, active: true });
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), m.suCu);
  teapot.scale.y = 0.76;
  teapot.position.set(-0.22, 0.60, 0.62);
  altarHall.add(teapot);
  for (let c = 0; c < 3; c++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.045, 12), m.suCu);
    cup.position.set(0.05 + c * 0.12, 0.56, 0.68 + (c % 2) * 0.08);
    altarHall.add(cup);
  }

  // Hanging 1990s 1.2m fluorescent tube light
  addBox(altarHall, 1.26, 0.06, 0.12, 0, 3.05, 0.25, m.satRi, 'fluorescent_housing');
  const fluorescentTubeMat = new THREE.MeshStandardMaterial({
    color: '#DDF2EE',
    emissive: '#9FD1C5',
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.18, 12), fluorescentTubeMat);
  tube.rotation.z = Math.PI / 2;
  tube.position.set(0, 2.99, 0.25);
  altarHall.add(tube);

  // Articulated 3D Characters anchored inside house
  const spiritChar = buildCharacter('vong_khoi_tan');
  spiritChar.group.position.set(-0.42, 0.08, -0.58);
  spiritChar.group.rotation.y = 0.25;
  altarHall.add(spiritChar.group);

  const baTuChar = buildCharacter('ba_tu');
  baTuChar.group.position.set(0.68, 0.08, -0.68);
  baTuChar.group.visible = false;
  altarHall.add(baTuChar.group);

  const beAnChar = buildCharacter('be_an');
  beAnChar.group.position.set(-0.55, 0.08, -3.15);
  beAnChar.group.visible = false;
  root.add(altarHall);

  // =========================================================================
  // ZONE 3: CHÁI TRÁI — BUỒNG NGỦ BÀ TƯ & BÉ AN
  // =========================================================================
  const bedroom = new THREE.Group();
  bedroom.name = 'zone_bedroom';
  registerWall(bedroom, 0.22, 3.1, 7.2, -6.6, 1.63, -1.5, m.tuongVoi, 'outer_wall_left');
  registerWall(bedroom, 2.4, 3.1, 0.2, -5.4, 1.63, -1.8, m.tuongVoi, 'bedroom_rear_left');
  registerWall(bedroom, 0.5, 3.1, 0.2, -2.85, 1.63, -1.8, m.tuongVoi, 'bedroom_rear_right');
  addBox(bedroom, 1.25, 0.9, 0.2, -3.6, 2.7, -1.8, m.goLimDark);

  // Phản gỗ / Raised wooden bed + chiếu cói + torn mosquito net (vaiManRach)
  addBox(bedroom, 1.85, 0.14, 1.48, -5.3, 0.42, -0.55, m.goGuHero, 'ba_tu_bed_frame');
  addBox(bedroom, 1.72, 0.04, 1.38, -5.3, 0.51, -0.55, m.chieuCoi, 'bed_chieu_coi');
  addBox(bedroom, 0.10, 1.05, 1.48, -6.22, 0.62, -0.55, m.goLimDark);
  colliders.push({ id: 'bed_col', minX: -6.25, maxX: -4.35, minZ: -1.32, maxZ: 0.22, active: true });
  [-6.16, -4.44].forEach((px) => {
    [-1.24, 0.14].forEach((pz) => addBox(bedroom, 0.06, 1.72, 0.06, px, 1.28, pz, m.goLimDark));
  });
  const netTop = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.4), m.vaiManRach);
  netTop.rotation.x = Math.PI / 2;
  netTop.position.set(-5.3, 2.12, -0.55);
  bedroom.add(netTop);
  const netCurtain = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.45), m.vaiManRach);
  netCurtain.position.set(-5.3, 1.4, -1.24);
  bedroom.add(netCurtain);

  const doll = buildHorrorItem('bup_be_vai_be_an');
  doll.group.position.set(-4.52, 0.53, 0.08);
  doll.group.rotation.y = 0.72;
  bedroom.add(doll.group);

  // Cracked wall mirror for Haunt 01 (Mirror Apparition!)
  const mirrorFrame = addBox(bedroom, 0.05, 1.05, 0.68, -6.46, 1.45, 0.58, m.goLimDark, 'bedroom_mirror_frame');
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.92),
    new THREE.MeshStandardMaterial({ color: '#6E7C84', roughness: 0.08, metalness: 0.92 })
  );
  mirrorGlass.position.set(-6.43, 1.45, 0.58);
  mirrorGlass.rotation.y = Math.PI / 2;
  bedroom.add(mirrorGlass);
  mirrorFrame.name = 'bedroom_mirror_frame';

  addBox(bedroom, 0.44, 0.56, 0.44, -3.72, 0.36, -1.15, m.goLimDark);
  const bedLamp = buildHorrorItem('den_dau_thuy_tinh');
  bedLamp.group.position.set(-3.72, 0.64, -1.15);
  bedroom.add(bedLamp.group);
  flameMaterials.push(...bedLamp.animatedMaterials);

  // Study desk with 1999 cassette player & scattered tapes (NV 03!)
  addBox(bedroom, 1.05, 0.05, 0.60, -3.45, 0.76, 1.38, m.goLim, 'study_desk_bedroom');
  [-0.44, 0.44].forEach((dx) => {
    [-0.24, 0.24].forEach((dz) => addBox(bedroom, 0.06, 0.68, 0.06, -3.45 + dx, 0.42, 1.38 + dz, m.goLimDark));
  });
  const cassetteDeck = buildHorrorItem('cassette_khoc_dem');
  cassetteDeck.group.position.set(-3.45, 0.80, 1.35);
  cassetteDeck.group.scale.setScalar(1.35);
  bedroom.add(cassetteDeck.group);

  // Ajar wardrobe
  addBox(bedroom, 0.56, 1.92, 1.12, -5.98, 1.04, 1.30, m.goLimDark, 'wardrobe_body');
  colliders.push({ id: 'wardrobe_col', minX: -6.3, maxX: -5.68, minZ: 0.7, maxZ: 1.88, active: true });
  const doorLeftW = addBox(bedroom, 0.04, 1.82, 0.50, -5.66, 1.04, 1.06, m.goLim);
  doorLeftW.rotation.y = -0.45;
  const talisman = buildHorrorItem('bua_giay_do');
  talisman.group.position.set(-5.58, 1.48, 0.95);
  talisman.group.rotation.y = Math.PI / 2 - 0.45;
  bedroom.add(talisman.group);

  root.add(bedroom);

  // =========================================================================
  // ZONE 4: CHÁI PHẢI — HÀNH LANG GƯƠNG & PHÒNG KHÓA XÍCH (CLIMAX)
  // =========================================================================
  const mirrorHall = new THREE.Group();
  mirrorHall.name = 'zone_mirror_hall';
  registerWall(mirrorHall, 0.22, 3.1, 7.2, 6.6, 1.63, -1.5, m.tuongVoi, 'outer_wall_right');
  registerWall(mirrorHall, 0.5, 3.1, 0.2, 2.85, 1.63, -1.8, m.tuongVoi, 'mirror_rear_l');
  registerWall(mirrorHall, 2.4, 3.1, 0.2, 5.4, 1.63, -1.8, m.tuongVoi, 'mirror_rear_r');
  addBox(mirrorHall, 1.25, 0.9, 0.2, 3.6, 2.7, -1.8, m.goLimDark);

  // Chained Secret Storage Door with rusted bronze chain & padlock (NV 05!)
  const secretDoorPivot = new THREE.Group();
  secretDoorPivot.name = 'secret_chained_door';
  secretDoorPivot.position.set(3.0, 0.08, -1.8);
  addBox(secretDoorPivot, 1.18, 2.18, 0.09, 0.59, 1.09, 0, m.goLimDark, 'secret_door_panel');
  const secretChainGroup = new THREE.Group();
  secretChainGroup.name = 'secret_door_chains';
  for (let i = 0; i < 6; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 12), m.dongGi);
    link.position.set(0.18 + i * 0.16, 1.12 + (i % 2) * 0.04, 0.068);
    link.rotation.y = (i % 2) * 0.7;
    secretChainGroup.add(link);
  }
  const padlock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.05), m.dongGi);
  padlock.position.set(0.59, 1.06, 0.085);
  secretChainGroup.add(padlock);
  secretDoorPivot.add(secretChainGroup);
  mirrorHall.add(secretDoorPivot);
  colliders.push({ id: 'secret_door_col', minX: 2.95, maxX: 4.25, minZ: -1.92, maxZ: -1.68, active: true });

  // Archive cabinet & Ba Gua mirror
  addBox(mirrorHall, 0.58, 2.15, 1.36, 6.0, 1.16, -0.45, m.goLimDark, 'archive_cabinet');
  const bagua = buildHorrorItem('guong_dong_bat_quai');
  bagua.group.position.set(5.25, 1.35, -1.66);
  bagua.group.scale.setScalar(1.38);
  mirrorHall.add(bagua.group);

  // Low shelf with genealogy ledger & red-string key cluster
  addBox(mirrorHall, 1.05, 0.80, 0.50, 4.92, 0.48, -1.25, m.goLimDark);
  const ledger = buildHorrorItem('so_gia_pha_chay_xem');
  ledger.group.position.set(4.82, 0.88, -1.25);
  mirrorHall.add(ledger.group);
  const keyItem = buildHorrorItem('chia_khoa_dong_gi');
  keyItem.group.position.set(5.22, 0.89, -1.22);
  mirrorHall.add(keyItem.group);

  // 1990s CRT TV
  addBox(mirrorHall, 0.68, 0.54, 0.52, 4.45, 0.35, 1.32, m.goLimDark);
  addBox(mirrorHall, 0.62, 0.52, 0.46, 4.45, 0.88, 1.32, new THREE.MeshStandardMaterial({ color: '#242529', roughness: 0.46, metalness: 0.2 }), 'crt_tv_chassis');
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), crtMaterial);
  crtScreen.position.set(4.45, 0.89, 1.085);
  crtScreen.rotation.y = Math.PI;
  mirrorHall.add(crtScreen);

  // Locked chest
  addBox(mirrorHall, 0.72, 0.48, 0.52, 5.88, 0.32, 1.18, m.satRi, 'locked_iron_chest');
  root.add(mirrorHall);

  // =========================================================================
  // ZONE 5: BẾP CỦI & GIẾNG TRỜI SAU NHÀ
  // =========================================================================
  const kitchen = new THREE.Group();
  kitchen.name = 'zone_kitchen_skylight';
  registerWall(kitchen, 13.4, 3.1, 0.22, 0, 1.63, -5.0, m.tuongVoi, 'rear_outer_wall');
  kitchen.add(beAnChar.group);

  addBox(kitchen, 3.2, 0.14, 1.7, 0, 0.05, -3.35, m.daReu, 'skylight_stone_rim', false, true);
  const wellWater = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 1.32),
    new THREE.MeshStandardMaterial({ color: '#0B131C', roughness: 0.05, metalness: 0.58 })
  );
  wellWater.rotation.x = -Math.PI / 2;
  wellWater.position.set(0, 0.13, -3.35);
  kitchen.add(wellWater);

  // Volumetric moonlight shaft streaming straight down the open skylight well
  const wellShaftMat = createVolumetricShaftMaterial('#6F92B2', 0.18);
  shaftMaterials.push(wellShaftMat);
  const wellShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 4.4, 24, 1, true), wellShaftMat);
  wellShaft.position.set(0, 2.25, -3.35);
  kitchen.add(wellShaft);

  // Brick wood stove + lighter pickup
  const brickMat = new THREE.MeshStandardMaterial({ color: '#45241D', roughness: 0.94 });
  addBox(kitchen, 1.65, 0.72, 0.96, -5.15, 0.44, -3.6, brickMat, 'brick_stove_bep_cui');
  colliders.push({ id: 'stove_col', minX: -6.0, maxX: -4.25, minZ: -4.15, maxZ: -3.05, active: true });
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), m.satRi);
  pot.scale.y = 0.72;
  pot.position.set(-5.05, 0.88, -3.55);
  kitchen.add(pot);
  const emberBed = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), incenseEmberMat);
  emberBed.rotation.x = -Math.PI / 2;
  emberBed.position.set(-5.05, 0.805, -3.55);
  kitchen.add(emberBed);

  // Brass lighter resting near stove (NV 02!)
  const lighter = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.025), m.vangCu);
  lighter.position.set(-4.52, 0.84, -3.32);
  lighter.name = 'pickup_brass_lighter';
  kitchen.add(lighter);

  const rainJar = buildHorrorItem('lu_nuoc_gieng_troi');
  rainJar.group.position.set(2.05, 0.08, -3.28);
  kitchen.add(rainJar.group);
  const chime = buildHorrorItem('chuong_gio_xuong');
  chime.group.position.set(0.95, 2.28, -2.55);
  kitchen.add(chime.group);

  addBox(kitchen, 1.38, 0.06, 0.92, 4.45, 0.68, -3.45, m.goLim, 'kitchen_dining_table');
  [-0.58, 0.58].forEach((tx) => {
    [-0.36, 0.36].forEach((tz) => addBox(kitchen, 0.07, 0.60, 0.07, 4.45 + tx, 0.38, -3.45 + tz, m.goLimDark));
  });
  const riceBowl = buildHorrorItem('bat_com_cung_cung');
  riceBowl.group.position.set(4.45, 0.71, -3.45);
  kitchen.add(riceBowl.group);
  root.add(kitchen);

  // =========================================================================
  // ROOF GROUP (toggled for 3/4 cutaway view)
  // =========================================================================
  const roofGroup = new THREE.Group();
  roofGroup.name = 'house_roof_ngoi_am_duong';
  const frontRoof = addBox(roofGroup, 14.3, 0.14, 5.2, 0, 3.65, 1.25, m.ngoiAmDuong, 'roof_front_slope');
  frontRoof.rotation.x = 0.28;
  const rearRoofL = addBox(roofGroup, 5.6, 0.14, 4.5, -4.4, 3.55, -3.05, m.ngoiAmDuong, 'roof_rear_left');
  rearRoofL.rotation.x = -0.26;
  const rearRoofR = addBox(roofGroup, 5.6, 0.14, 4.5, 4.4, 3.55, -3.05, m.ngoiAmDuong, 'roof_rear_right');
  rearRoofR.rotation.x = -0.26;
  addBox(roofGroup, 14.4, 0.24, 0.28, 0, 4.35, -1.05, m.goLimDark, 'roof_ridge_beam');
  root.add(roofGroup);

  return {
    root,
    colliders,
    roofGroup,
    fluorescentTubeMat,
    smokeMaterials,
    flameMaterials,
    rainMaterials,
    shaftMaterials,
    crtMaterial,
    pendulum,
    fanBlades,
    doorLeftPivot,
    doorRightPivot,
    secretDoorPivot,
    secretChainGroup,
    spiritChar,
    baTuChar,
    beAnChar,
    altarCandleLights,
    incenseEmberMat,
  };
}
