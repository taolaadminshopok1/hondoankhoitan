/**
 * HouseArchitecture.ts
 * Builds the full 5-zone 1990s Vietnamese ancestral wooden house (nhà gỗ ba gian hai chái cổ).
 * Metric scale: 1 unit = 1.0 m, Y-up, Godot 4.x export compatible.
 * Named zone groups: zone_veranda, zone_altar, zone_bedroom, zone_mirror_hall, zone_kitchen_skylight.
 */
import * as THREE from 'three';
import { getPBRMaterials, makeCalligraphyTexture } from '../materials/ProceduralPBR';
import { buildHorrorItem } from './HorrorItemsBuilder';
import { createRainGlassMaterial } from '../shaders/RainGlassShader';
import { createIncenseSmokeMaterial } from '../shaders/IncenseSmokeShader';
import { createSpiritDissolveMaterial } from '../shaders/SpiritDissolveShader';
import { createCrtStaticMaterial } from '../shaders/CrtStaticShader';

export interface WallCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface BuiltHouseResult {
  root: THREE.Group;
  colliders: WallCollider[];
  roofGroup: THREE.Group;
  fluorescentTubeMat: THREE.MeshStandardMaterial;
  smokeMaterials: THREE.ShaderMaterial[];
  flameMaterials: THREE.ShaderMaterial[];
  rainMaterials: THREE.ShaderMaterial[];
  spiritMaterial: THREE.ShaderMaterial;
  crtMaterial: THREE.ShaderMaterial;
  pendulum?: THREE.Object3D;
  spiritGroup: THREE.Group;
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

/** Builds a tall tragic shrouded silhouette representing Thực thể Vong Khói Tàn. */
function buildSpiritEntity(spiritMat: THREE.ShaderMaterial): THREE.Group {
  const g = new THREE.Group();
  g.name = 'entity_vong_khoi_tan';

  // Draped tattered robe cone using LatheGeometry with slight organic waist pinch
  const robeProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.02),
    new THREE.Vector2(0.36, 0.45),
    new THREE.Vector2(0.28, 0.96),
    new THREE.Vector2(0.24, 1.38),
    new THREE.Vector2(0.32, 1.66),
    new THREE.Vector2(0.18, 1.84),
    new THREE.Vector2(0.06, 1.88),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(robeProfile, 26), spiritMat);
  g.add(body);

  // Shrouded hood head (faceless)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 16), spiritMat);
  head.scale.set(0.88, 1.25, 0.95);
  head.position.set(0, 1.98, 0.03);
  g.add(head);

  // Long hanging tattered mourning sleeves
  [-1, 1].forEach((side) => {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.72, 12, 1, true), spiritMat);
    sleeve.position.set(side * 0.30, 1.32, 0.05);
    sleeve.rotation.z = side * 0.24;
    sleeve.rotation.x = 0.15;
    g.add(sleeve);
  });

  return g;
}

export function buildAncestralHouse(): BuiltHouseResult {
  const m = getPBRMaterials();
  const root = new THREE.Group();
  root.name = 'ancestral_house_hdkt';
  const colliders: WallCollider[] = [];
  const smokeMaterials: THREE.ShaderMaterial[] = [];
  const flameMaterials: THREE.ShaderMaterial[] = [];
  const rainMaterials: THREE.ShaderMaterial[] = [];

  const registerWall = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    name: string
  ) => {
    addBox(parent, w, h, d, x, y, z, mat, name);
    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
    });
  };

  // Shared shader instances
  const rainMat = createRainGlassMaterial(0.85);
  rainMaterials.push(rainMat);
  const crtMaterial = createCrtStaticMaterial(0.28);
  const spiritMaterial = createSpiritDissolveMaterial(0.95);

  // =========================================================================
  // ZONE 1: HIÊN TRƯỚC & SÂN MƯA (Front Veranda & Rainy Courtyard)
  // =========================================================================
  const veranda = new THREE.Group();
  veranda.name = 'zone_veranda';

  // Outer courtyard wet terracotta ground (extends broadly so scene feels grounded)
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(36, 30), m.gachTau);
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, 0.0, 0.5);
  yard.receiveShadow = true;
  yard.name = 'courtyard_ground';
  veranda.add(yard);

  // Raised house floor slab
  addBox(veranda, 13.4, 0.08, 8.75, 0, 0.04, -0.68, m.gachTau, 'house_floor_slab', false, true);

  // Front stone threshold steps
  addBox(veranda, 2.2, 0.08, 0.42, 0, 0.04, 3.75, m.daReu, 'front_step_low', false, true);
  addBox(veranda, 13.4, 0.14, 0.24, 0, 0.07, 3.55, m.daReu, 'veranda_curb', false, true);

  // 4 Lim wood veranda columns resting on stone plinths
  [-5.6, -2.1, 2.1, 5.6].forEach((cx, idx) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 16), m.daReu);
    plinth.position.set(cx, 0.19, 3.35);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    veranda.add(plinth);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 2.55, 18), m.goLimDark);
    col.position.set(cx, 1.56, 3.35);
    col.castShadow = true;
    col.receiveShadow = true;
    col.name = `veranda_column_${idx}`;
    veranda.add(col);
  });

  // Front veranda eave beam
  addBox(veranda, 13.4, 0.22, 0.24, 0, 2.86, 3.35, m.goLimDark, 'veranda_beam');

  // Front wall segments along Z = +2.0 (door opening at -0.9..+0.9, windows at -4.3 & +4.3)
  registerWall(veranda, 1.4, 3.0, 0.22, -5.9, 1.58, 2.0, m.tuongVoi, 'front_wall_far_left');
  registerWall(veranda, 1.7, 3.0, 0.22, -2.55, 1.58, 2.0, m.tuongVoi, 'front_wall_mid_left');
  // Window left sill + lintel + rain glass
  addBox(veranda, 1.8, 0.92, 0.22, -4.3, 0.54, 2.0, m.tuongVoi);
  addBox(veranda, 1.8, 0.85, 0.22, -4.3, 2.66, 2.0, m.tuongVoi);
  const winGlassL = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.24), rainMat);
  winGlassL.position.set(-4.3, 1.62, 2.02);
  winGlassL.name = 'window_rain_glass_left';
  veranda.add(winGlassL);
  // Window mullions left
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

  // Main front doorway lintel + ajar traditional wooden panel doors (cửa bức bàn)
  addBox(veranda, 1.85, 0.82, 0.24, 0, 2.66, 2.0, m.goLimDark, 'door_lintel');
  addBox(veranda, 1.85, 0.14, 0.26, 0, 0.15, 2.0, m.goLimDark, 'door_threshold');

  [-1, 1].forEach((side) => {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(side * 0.9, 0.22, 1.98);
    doorPivot.rotation.y = side > 0 ? 0.85 : -1.05; // slightly ajar inviting tension
    const panel = addBox(doorPivot, 0.88, 2.04, 0.07, -side * 0.44, 1.02, 0, m.goLim, `door_buc_ban_${side}`);
    // Recessed decorative slats
    addBox(panel, 0.68, 0.65, 0.09, 0, 0.45, 0, m.goLimDark);
    addBox(panel, 0.68, 0.72, 0.09, 0, -0.45, 0, m.goLimDark);
    veranda.add(doorPivot);
  });

  // Low wooden wall bench outside veranda
  addBox(veranda, 1.55, 0.06, 0.48, 3.85, 0.46, 2.85, m.goLim, 'veranda_bench');
  [-0.65, 0.65].forEach((lx) => {
    addBox(veranda, 0.08, 0.42, 0.42, 3.85 + lx, 0.25, 2.85, m.goLimDark);
  });

  // Porch hanging bulb cable & glass
  const cord = addBox(veranda, 0.02, 0.55, 0.02, 0, 2.62, 2.75, m.satRi);
  cord.castShadow = false;
  const porchBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#CBE5DF', emissive: '#9FD1C5', emissiveIntensity: 1.6 })
  );
  porchBulb.position.set(0, 2.34, 2.75);
  veranda.add(porchBulb);

  root.add(veranda);

  // =========================================================================
  // ZONE 2: GIAN GIỮA — BÀN THỜ TỔ TIÊN (Central Ancestral Altar Hall)
  // =========================================================================
  const altarHall = new THREE.Group();
  altarHall.name = 'zone_altar';

  // Inner partition walls with clean doorways at Z = 0.15..1.25
  [-2.6, 2.6].forEach((wx, i) => {
    registerWall(altarHall, 0.18, 3.1, 1.95, wx, 1.63, -0.82, m.tuongVoi, `inner_wall_back_${i}`);
    registerWall(altarHall, 0.18, 3.1, 0.75, wx, 1.63, 1.62, m.tuongVoi, `inner_wall_front_${i}`);
    addBox(altarHall, 0.2, 0.9, 1.15, wx, 2.72, 0.70, m.goLimDark);
    // Tall timber pillar
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.145, 3.45, 16), m.goLimDark);
    p.position.set(wx, 1.8, 0.12);
    p.castShadow = true;
    altarHall.add(p);
  });

  // Solid back screen wall behind altar (X: -1.15..1.15) with twin doorways flanking to Kitchen
  registerWall(altarHall, 2.3, 3.2, 0.2, 0, 1.68, -1.8, m.goLimDark, 'altar_backing_wall');
  // Outer stubs beyond rear doorways (X: -2.6..-2.2 and +2.2..+2.6)
  registerWall(altarHall, 0.45, 3.1, 0.2, -2.4, 1.63, -1.8, m.tuongVoi, 'rear_stub_l');
  registerWall(altarHall, 0.45, 3.1, 0.2, 2.4, 1.63, -1.8, m.tuongVoi, 'rear_stub_r');
  addBox(altarHall, 1.15, 0.95, 0.2, -1.68, 2.7, -1.8, m.goLimDark);
  addBox(altarHall, 1.15, 0.95, 0.2, 1.68, 2.7, -1.8, m.goLimDark);

  // Monumental carved red-lacquered ancestral altar (án gian thờ)
  const altarTable = new THREE.Group();
  altarTable.name = 'ancestral_altar_table';
  addBox(altarTable, 2.02, 0.10, 0.78, 0, 1.12, -1.24, m.sonThepVang);
  addBox(altarTable, 1.94, 0.24, 0.66, 0, 0.95, -1.24, m.sonThepVang);
  // Gold filigree trim panel
  addBox(altarTable, 1.78, 0.12, 0.04, 0, 0.95, -0.89, m.vangCu);
  // Lower offering tier
  addBox(altarTable, 1.75, 0.07, 0.62, 0, 0.42, -1.16, m.goLimDark);
  // Four carved thick legs
  [-0.86, 0.86].forEach((lx) => {
    [-1.56, -0.92].forEach((lz) => {
      addBox(altarTable, 0.12, 1.04, 0.12, lx, 0.60, lz, m.sonThepVang);
    });
  });
  altarHall.add(altarTable);

  // Hoành phi (horizontal plaque) & Câu đối (vertical twin couplets)
  const hoanhPhi = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.48, 0.06),
    new THREE.MeshStandardMaterial({ map: makeCalligraphyTexture('ĐỨC LƯU QUANG', false), roughness: 0.48, metalness: 0.28 })
  );
  hoanhPhi.position.set(0, 2.78, -1.62);
  hoanhPhi.rotation.x = 0.12;
  altarHall.add(hoanhPhi);

  [-1.02, 1.02].forEach((cx, i) => {
    const txt = i === 0 ? 'TỔ TÔNG CÔNG ĐỨC THIÊN' : 'TỬ HIẾU TÔN HIỀN VẠN';
    const scroll = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.56, 0.045),
      new THREE.MeshStandardMaterial({ map: makeCalligraphyTexture(txt, true), roughness: 0.55, metalness: 0.25 })
    );
    scroll.position.set(cx, 1.88, -1.66);
    altarHall.add(scroll);
  });

  // 3 Ancestral tablets (bài vị) behind burner
  [-0.42, 0, 0.42].forEach((bx) => {
    addBox(altarHall, 0.13, 0.34, 0.04, bx, 1.34, -1.48, m.sonThepVang);
    addBox(altarHall, 0.09, 0.25, 0.046, bx, 1.35, -1.48, m.vangCu);
  });

  // Place actual catalog props inside altar hall!
  const burnerBuilt = buildHorrorItem('bat_huong_co');
  burnerBuilt.group.position.set(0, 1.17, -1.12);
  altarHall.add(burnerBuilt.group);
  smokeMaterials.push(...burnerBuilt.animatedMaterials);

  // Add grand atmospheric incense smoke curtain rising / reversing above the burner
  const grandSmokeMat = createIncenseSmokeMaterial({ flowSpeed: 0.55, opacity: 0.72 });
  smokeMaterials.push(grandSmokeMat);
  const grandSmoke = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.95, 16, 28), grandSmokeMat);
  grandSmoke.position.set(0, 2.38, -1.10);
  grandSmoke.name = 'altar_grand_smoke';
  altarHall.add(grandSmoke);
  const grandSmokeCross = grandSmoke.clone();
  grandSmokeCross.rotation.y = Math.PI / 3;
  altarHall.add(grandSmokeCross);

  // Flanking glass oil lamps
  [-0.76, 0.76].forEach((lx) => {
    const lamp = buildHorrorItem('den_dau_thuy_tinh');
    lamp.group.position.set(lx, 1.17, -1.16);
    altarHall.add(lamp.group);
    flameMaterials.push(...lamp.animatedMaterials);
  });

  // Torn portrait di_anh_rach centered on altar
  const portrait = buildHorrorItem('di_anh_rach');
  portrait.group.position.set(0, 1.62, -1.56);
  portrait.group.scale.setScalar(1.12);
  altarHall.add(portrait.group);

  // Antique wall pendulum clock stopped at 03:17
  const clock = buildHorrorItem('dong_ho_qua_lac');
  clock.group.position.set(2.44, 1.48, 0.25);
  clock.group.rotation.y = -Math.PI / 2;
  altarHall.add(clock.group);
  const pendulum = clock.pendulum;

  // Lim wood tea bench (bộ tràng kỷ) & cracked ceramic teapot
  addBox(altarHall, 1.82, 0.08, 0.76, 0, 0.50, 0.65, m.goLim, 'trang_ky_table');
  [-0.78, 0.78].forEach((tx) => {
    [-0.3, 0.3].forEach((tz) => {
      addBox(altarHall, 0.09, 0.44, 0.09, tx, 0.28, 0.65 + tz, m.goLimDark);
    });
  });
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), m.suCu);
  teapot.scale.y = 0.76;
  teapot.position.set(-0.22, 0.60, 0.62);
  altarHall.add(teapot);
  for (let c = 0; c < 3; c++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.045, 12), m.suCu);
    cup.position.set(0.05 + c * 0.12, 0.56, 0.68 + (c % 2) * 0.08);
    altarHall.add(cup);
  }

  // Hanging 1990s 1.2m fluorescent tube light fixture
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
  tube.name = 'fluorescent_tube_1990s';
  altarHall.add(tube);

  // Vong Khói Tàn entity anchored silently near left-rear corner of the altar
  const spiritGroup = buildSpiritEntity(spiritMaterial);
  spiritGroup.position.set(-0.42, 0.08, -0.58);
  spiritGroup.rotation.y = 0.25;
  altarHall.add(spiritGroup);

  root.add(altarHall);

  // =========================================================================
  // ZONE 3: CHÁI TRÁI — BUỒNG NGỦ BÀ TƯ & BÉ AN (Bedroom Wing)
  // =========================================================================
  const bedroom = new THREE.Group();
  bedroom.name = 'zone_bedroom';

  // Left outer wall (X = -6.6)
  registerWall(bedroom, 0.22, 3.1, 7.2, -6.6, 1.63, -1.5, m.tuongVoi, 'outer_wall_left');
  // Rear wall between bedroom and kitchen (Z = -1.8, opening at -4.2..-3.0)
  registerWall(bedroom, 2.4, 3.1, 0.2, -5.4, 1.63, -1.8, m.tuongVoi, 'bedroom_rear_left');
  registerWall(bedroom, 0.5, 3.1, 0.2, -2.85, 1.63, -1.8, m.tuongVoi, 'bedroom_rear_right');
  addBox(bedroom, 1.25, 0.9, 0.2, -3.6, 2.7, -1.8, m.goLimDark);

  // Raised wooden bed (giường gỗ lim) + woven sedge mat (chiếu cói) + draped mosquito net frame
  addBox(bedroom, 1.85, 0.14, 1.48, -5.3, 0.42, -0.55, m.goLim, 'ba_tu_bed_frame');
  addBox(bedroom, 1.72, 0.04, 1.38, -5.3, 0.51, -0.55, m.chieuCoi, 'bed_chieu_coi');
  addBox(bedroom, 0.10, 1.05, 1.48, -6.22, 0.62, -0.55, m.goLimDark); // headboard
  // Four mosquito net posts
  [-6.16, -4.44].forEach((px) => {
    [-1.24, 0.14].forEach((pz) => {
      addBox(bedroom, 0.06, 1.72, 0.06, px, 1.28, pz, m.goLimDark);
    });
  });
  const netMat = new THREE.MeshStandardMaterial({
    color: '#A9A8A1',
    transparent: true,
    opacity: 0.22,
    roughness: 0.98,
    side: THREE.DoubleSide,
  });
  const netTop = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.4), netMat);
  netTop.rotation.x = Math.PI / 2;
  netTop.position.set(-5.3, 2.12, -0.55);
  bedroom.add(netTop);
  const netCurtain = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.45), netMat);
  netCurtain.position.set(-5.3, 1.4, -1.24);
  bedroom.add(netCurtain);

  // Bé An's stitched rag doll resting silently on bed corner
  const doll = buildHorrorItem('bup_be_vai_be_an');
  doll.group.position.set(-4.52, 0.53, 0.08);
  doll.group.rotation.y = 0.72;
  bedroom.add(doll.group);

  // Bedside stool + lit kerosene oil lamp
  addBox(bedroom, 0.44, 0.56, 0.44, -3.72, 0.36, -1.15, m.goLimDark);
  const bedLamp = buildHorrorItem('den_dau_thuy_tinh');
  bedLamp.group.position.set(-3.72, 0.64, -1.15);
  bedroom.add(bedLamp.group);
  flameMaterials.push(...bedLamp.animatedMaterials);

  // Ajar 2-door wooden wardrobe (tủ áo gỗ)
  addBox(bedroom, 0.56, 1.92, 1.12, -5.98, 1.04, 1.20, m.goLimDark, 'wardrobe_body');
  const doorLeftW = addBox(bedroom, 0.04, 1.82, 0.50, -5.66, 1.04, 0.96, m.goLim);
  doorLeftW.rotation.y = -0.45; // ajar!
  const doorRightW = addBox(bedroom, 0.04, 1.82, 0.50, -5.68, 1.04, 1.45, m.goLim);
  doorRightW.rotation.y = 0.08;

  // Talisman tucked on wardrobe face
  const talisman = buildHorrorItem('bua_giay_do');
  talisman.group.position.set(-5.58, 1.48, 0.85);
  talisman.group.rotation.y = Math.PI / 2 - 0.45;
  bedroom.add(talisman.group);

  // Study desk with open school notebook
  addBox(bedroom, 0.92, 0.05, 0.58, -3.35, 0.76, 1.38, m.goLim);
  [-0.4, 0.4].forEach((dx) => {
    [-0.24, 0.24].forEach((dz) => {
      addBox(bedroom, 0.06, 0.68, 0.06, -3.35 + dx, 0.42, 1.38 + dz, m.goLimDark);
    });
  });

  root.add(bedroom);

  // =========================================================================
  // ZONE 4: CHÁI PHẢI — HÀNH LANG GƯƠNG & KHO (Mirror Hallway & Archive)
  // =========================================================================
  const mirrorHall = new THREE.Group();
  mirrorHall.name = 'zone_mirror_hall';

  // Right outer wall (X = +6.6)
  registerWall(mirrorHall, 0.22, 3.1, 7.2, 6.6, 1.63, -1.5, m.tuongVoi, 'outer_wall_right');
  // Rear wall between mirror hall and kitchen (opening at +3.0..+4.2)
  registerWall(mirrorHall, 0.5, 3.1, 0.2, 2.85, 1.63, -1.8, m.tuongVoi, 'mirror_rear_l');
  registerWall(mirrorHall, 2.4, 3.1, 0.2, 5.4, 1.63, -1.8, m.tuongVoi, 'mirror_rear_r');
  addBox(mirrorHall, 1.25, 0.9, 0.2, 3.6, 2.7, -1.8, m.goLimDark);

  // Tall wooden archive cabinet
  addBox(mirrorHall, 0.58, 2.15, 1.36, 6.0, 1.16, -0.45, m.goLimDark, 'archive_cabinet');

  // Ba Gua cracked bronze mirror mounted on rear wall
  const bagua = buildHorrorItem('guong_dong_bat_quai');
  bagua.group.position.set(5.25, 1.35, -1.66);
  bagua.group.scale.setScalar(1.35);
  mirrorHall.add(bagua.group);

  // Low shelf with 1997 Cassette tape + genealogy ledger
  addBox(mirrorHall, 1.15, 0.80, 0.52, 3.72, 0.48, -1.25, m.goLimDark);
  const cassette = buildHorrorItem('cassette_khoc_dem');
  cassette.group.position.set(3.62, 0.89, -1.20);
  cassette.group.scale.setScalar(1.3);
  mirrorHall.add(cassette.group);

  const ledger = buildHorrorItem('so_gia_pha_chay_xem');
  ledger.group.position.set(4.02, 0.88, -1.25);
  ledger.group.rotation.y = -0.3;
  mirrorHall.add(ledger.group);

  // 1990s CRT box television on wooden stool (using CrtStaticShader!)
  addBox(mirrorHall, 0.68, 0.54, 0.52, 4.45, 0.35, 1.32, m.goLimDark);
  addBox(mirrorHall, 0.62, 0.52, 0.46, 4.45, 0.88, 1.32, new THREE.MeshStandardMaterial({ color: '#242529', roughness: 0.46, metalness: 0.2 }), 'crt_tv_chassis');
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), crtMaterial);
  crtScreen.position.set(4.45, 0.89, 1.085);
  crtScreen.rotation.y = Math.PI;
  crtScreen.name = 'crt_static_screen';
  mirrorHall.add(crtScreen);

  // Locked rusted iron chest
  addBox(mirrorHall, 0.72, 0.48, 0.52, 5.88, 0.32, 1.18, m.satRi, 'locked_iron_chest');
  addBox(mirrorHall, 0.08, 0.12, 0.06, 5.51, 0.46, 1.18, m.dongGi);

  // Flashlight resting on chest lid
  const flashlightProp = buildHorrorItem('dai_radio_den_pin');
  flashlightProp.group.position.set(5.82, 0.56, 1.16);
  flashlightProp.group.rotation.y = -0.8;
  mirrorHall.add(flashlightProp.group);

  root.add(mirrorHall);

  // =========================================================================
  // ZONE 5: BẾP CỦI & GIẾNG TRỜI SAU NHÀ (Kitchen & Open Skylight Well)
  // =========================================================================
  const kitchen = new THREE.Group();
  kitchen.name = 'zone_kitchen_skylight';

  // Rear exterior wall (Z = -5.0)
  registerWall(kitchen, 13.4, 3.1, 0.22, 0, 1.63, -5.0, m.tuongVoi, 'rear_outer_wall');

  // Wet stone basin directly beneath open Skylight Well (X: -1.6..1.6, Z: -4.2..-2.5)
  addBox(kitchen, 3.2, 0.14, 1.7, 0, 0.05, -3.35, m.daReu, 'skylight_stone_rim', false, true);
  const wellWater = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 1.32),
    new THREE.MeshStandardMaterial({ color: '#0B131C', roughness: 0.06, metalness: 0.52 })
  );
  wellWater.rotation.x = -Math.PI / 2;
  wellWater.position.set(0, 0.13, -3.35);
  wellWater.name = 'skylight_well_water';
  kitchen.add(wellWater);

  // Brick wood stove (bếp củi) charred black on left side
  const brickMat = new THREE.MeshStandardMaterial({ color: '#45241D', roughness: 0.94, bumpScale: 0.03 });
  addBox(kitchen, 1.65, 0.72, 0.96, -5.15, 0.44, -3.6, brickMat, 'brick_stove_bep_cui');
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), m.satRi);
  pot.scale.y = 0.72;
  pot.position.set(-5.05, 0.88, -3.55);
  kitchen.add(pot);
  const emberBed = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 14),
    new THREE.MeshStandardMaterial({ color: '#DC2626', emissive: '#B91C1C', emissiveIntensity: 1.8 })
  );
  emberBed.rotation.x = -Math.PI / 2;
  emberBed.position.set(-5.05, 0.805, -3.55);
  kitchen.add(emberBed);

  // Rain jar (chum sành) beside skylight
  const rainJar = buildHorrorItem('lu_nuoc_gieng_troi');
  rainJar.group.position.set(2.05, 0.08, -3.28);
  kitchen.add(rainJar.group);

  // Bronze wind chime suspended inside skylight rim
  const chime = buildHorrorItem('chuong_gio_xuong');
  chime.group.position.set(0.95, 2.28, -2.55);
  kitchen.add(chime.group);

  // Low wooden dining table + offering rice bowl with upright chopsticks
  addBox(kitchen, 1.38, 0.06, 0.92, 4.45, 0.68, -3.45, m.goLim, 'kitchen_dining_table');
  [-0.58, 0.58].forEach((tx) => {
    [-0.36, 0.36].forEach((tz) => {
      addBox(kitchen, 0.07, 0.60, 0.07, 4.45 + tx, 0.38, -3.45 + tz, m.goLimDark);
    });
  });
  const riceBowl = buildHorrorItem('bat_com_cung_cung');
  riceBowl.group.position.set(4.45, 0.71, -3.45);
  kitchen.add(riceBowl.group);

  root.add(kitchen);

  // =========================================================================
  // ROOF GROUP (can be toggled invisible in 3/4 Cutaway Blueprint camera!)
  // =========================================================================
  const roofGroup = new THREE.Group();
  roofGroup.name = 'house_roof_ngoi_am_duong';

  // Sloped front roof plane covering veranda overhang
  const frontRoof = addBox(roofGroup, 14.3, 0.14, 5.2, 0, 3.65, 1.25, m.ngoiAmDuong, 'roof_front_slope');
  frontRoof.rotation.x = 0.28;

  // Sloped rear roof left & right of open skylight aperture
  const rearRoofL = addBox(roofGroup, 5.6, 0.14, 4.5, -4.4, 3.55, -3.05, m.ngoiAmDuong, 'roof_rear_left');
  rearRoofL.rotation.x = -0.26;
  const rearRoofR = addBox(roofGroup, 5.6, 0.14, 4.5, 4.4, 3.55, -3.05, m.ngoiAmDuong, 'roof_rear_right');
  rearRoofR.rotation.x = -0.26;
  // Ridge beam (đòn nóc)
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
    spiritMaterial,
    crtMaterial,
    pendulum,
    spiritGroup,
  };
}
