/**
 * HorrorItemsBuilder.ts
 * Multi-layered procedural 3D asset foundry for ALL 14 items in ITEMS_3D_DATABASE.json.
 * Metric scale: 1 unit = 1.0 meter, Y-up, pivot at bottom center (y = 0).
 * Every returned THREE.Group is named identically to its catalog `id` for Godot 4 .GLB export.
 */
import * as THREE from 'three';
import {
  getPBRMaterials,
  makeCassetteLabelTexture,
  makeClockDialTexture,
  makePortraitCanvasTexture,
  makeTalismanTexture,
} from '../materials/ProceduralPBR';
import { createFlameFlickerMaterial } from '../shaders/FlameFlickerShader';
import { createIncenseSmokeMaterial } from '../shaders/IncenseSmokeShader';

export interface BuiltItemResult {
  group: THREE.Group;
  animatedMaterials: THREE.ShaderMaterial[];
  pendulum?: THREE.Object3D;
}

function addShadow(mesh: THREE.Mesh, cast = true, receive = true): THREE.Mesh {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

export function buildHorrorItem(itemId: string): BuiltItemResult {
  const m = getPBRMaterials();
  const group = new THREE.Group();
  group.name = itemId;
  const animatedMaterials: THREE.ShaderMaterial[] = [];
  let pendulum: THREE.Object3D | undefined;

  switch (itemId) {
    case 'bat_huong_co': {
      // Antique bronze incense burner — Lathe profile, tripod legs, twin dragon-ear handles, ash mound, 3 lit sticks
      const profile = [
        new THREE.Vector2(0.0, 0.04),
        new THREE.Vector2(0.075, 0.04),
        new THREE.Vector2(0.115, 0.08),
        new THREE.Vector2(0.132, 0.14),
        new THREE.Vector2(0.112, 0.19),
        new THREE.Vector2(0.125, 0.22),
        new THREE.Vector2(0.112, 0.225),
        new THREE.Vector2(0.10, 0.175),
        new THREE.Vector2(0.0, 0.175),
      ];
      const bowl = addShadow(new THREE.Mesh(new THREE.LatheGeometry(profile, 36), m.dongGi));
      bowl.name = 'burner_bowl';
      group.add(bowl);

      // Decorative brass ring collar
      const ring = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.008, 12, 36), m.vangCu));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.14;
      group.add(ring);

      // Three tripod feet
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
        const leg = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.011, 0.068, 12), m.dongGi));
        leg.position.set(Math.cos(ang) * 0.078, 0.032, Math.sin(ang) * 0.078);
        leg.rotation.z = -Math.cos(ang) * 0.2;
        leg.rotation.x = Math.sin(ang) * 0.2;
        group.add(leg);
      }

      // Twin side ear handles
      [-1, 1].forEach((side) => {
        const ear = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 10, 20, Math.PI * 1.45), m.dongGi));
        ear.position.set(side * 0.132, 0.18, 0);
        ear.rotation.z = side > 0 ? -Math.PI * 0.72 : Math.PI * 0.22;
        group.add(ear);
      });

      // Ash mound inside bowl
      const ashMat = new THREE.MeshStandardMaterial({ color: '#8A8479', roughness: 0.98, metalness: 0.0 });
      const ash = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.098, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), ashMat));
      ash.scale.y = 0.48;
      ash.position.y = 0.172;
      group.add(ash);

      // 3 lit incense sticks with glowing crimson tips + curling smoke plume
      const stickMat = new THREE.MeshStandardMaterial({ color: '#3E2218', roughness: 0.9 });
      const redTipMat = new THREE.MeshStandardMaterial({
        color: '#FF3B30',
        emissive: '#DC2626',
        emissiveIntensity: 3.0,
        roughness: 0.6,
      });
      const smokeMat = createIncenseSmokeMaterial({ opacity: 0.65 });
      animatedMaterials.push(smokeMat);

      [-0.022, 0, 0.022].forEach((ox, idx) => {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0032, 0.22, 8), stickMat);
        stick.position.set(ox, 0.295, idx === 1 ? -0.01 : 0.012);
        stick.rotation.z = ox * -1.4;
        group.add(stick);

        const ember = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), redTipMat);
        ember.position.set(ox * 1.15, 0.402, idx === 1 ? -0.01 : 0.012);
        group.add(ember);
      });

      const smokePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.62, 12, 24), smokeMat);
      smokePlane.name = 'smoke_plume';
      smokePlane.position.set(0, 0.70, 0);
      group.add(smokePlane);
      break;
    }

    case 'den_dau_thuy_tinh': {
      // 1990s Vietnamese glass kerosene lamp
      const baseProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.068, 0.0),
        new THREE.Vector2(0.072, 0.014),
        new THREE.Vector2(0.056, 0.036),
        new THREE.Vector2(0.075, 0.088),
        new THREE.Vector2(0.058, 0.128),
        new THREE.Vector2(0.034, 0.145),
        new THREE.Vector2(0.034, 0.172),
      ];
      const reservoir = addShadow(new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 32), m.dongGi));
      reservoir.name = 'lamp_base';
      group.add(reservoir);

      // Wick dial wheel
      const dial = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 14), m.vangCu));
      dial.rotation.z = Math.PI / 2;
      dial.position.set(0.048, 0.156, 0);
      group.add(dial);

      // Dark burnt glass chimney (bulged silhouette)
      const chimneyProfile = [
        new THREE.Vector2(0.032, 0.165),
        new THREE.Vector2(0.036, 0.185),
        new THREE.Vector2(0.058, 0.235),
        new THREE.Vector2(0.046, 0.285),
        new THREE.Vector2(0.032, 0.355),
        new THREE.Vector2(0.035, 0.365),
      ];
      const glassMat = new THREE.MeshPhysicalMaterial({
        name: 'glass_chimney',
        color: '#D8CFC0',
        transparent: true,
        opacity: 0.38,
        roughness: 0.16,
        metalness: 0.08,
        side: THREE.DoubleSide,
      });
      const chimney = new THREE.Mesh(new THREE.LatheGeometry(chimneyProfile, 28), glassMat);
      chimney.name = 'glass_chimney';
      group.add(chimney);

      // Flickering flame shader inside chimney
      const flameMat = createFlameFlickerMaterial(0.32);
      animatedMaterials.push(flameMat);
      const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.038, 0.072, 6, 12), flameMat);
      flame.name = 'flame_anchor';
      flame.position.set(0, 0.215, 0);
      group.add(flame);
      const flameCross = flame.clone();
      flameCross.rotation.y = Math.PI / 2;
      group.add(flameCross);
      break;
    }

    case 'di_anh_rach': {
      // Torn ancestral portrait frame with carved wood molding & glass
      const frame = new THREE.Group();
      frame.position.y = 0.22;
      const back = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.025), m.goLimDark));
      frame.add(back);

      const railGeoH = new THREE.BoxGeometry(0.35, 0.035, 0.045);
      const railGeoV = new THREE.BoxGeometry(0.035, 0.44, 0.045);
      const top = addShadow(new THREE.Mesh(railGeoH, m.goLim));
      top.position.set(0, 0.205, 0.012);
      const bot = addShadow(new THREE.Mesh(railGeoH, m.goLim));
      bot.position.set(0, -0.205, 0.012);
      const left = addShadow(new THREE.Mesh(railGeoV, m.goLim));
      left.position.set(-0.158, 0, 0.012);
      const right = addShadow(new THREE.Mesh(railGeoV, m.goLim));
      right.position.set(0.158, 0, 0.012);
      frame.add(top, bot, left, right);

      const portraitMat = new THREE.MeshStandardMaterial({
        map: makePortraitCanvasTexture(true),
        roughness: 0.72,
        metalness: 0.0,
      });
      const art = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.37), portraitMat);
      art.position.z = 0.015;
      frame.add(art);

      const glassMat = new THREE.MeshStandardMaterial({
        color: '#9BA8B2',
        transparent: true,
        opacity: 0.14,
        roughness: 0.1,
        metalness: 0.2,
      });
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.285, 0.375), glassMat);
      glass.position.z = 0.028;
      frame.add(glass);

      // Stand leg behind
      const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.016), m.goLimDark));
      leg.position.set(0, -0.09, -0.075);
      leg.rotation.x = 0.42;
      frame.add(leg);
      frame.rotation.x = -0.1;
      group.add(frame);
      break;
    }

    case 'bua_giay_do': {
      // Slightly curled Dó paper talisman hanging from a red cord
      const geo = new THREE.PlaneGeometry(0.125, 0.31, 8, 22);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const x = pos.getX(i);
        pos.setZ(i, Math.sin((y + 0.155) * 14.0) * 0.012 + Math.abs(x) * 0.06);
      }
      geo.computeVertexNormals();
      const talismanMat = new THREE.MeshStandardMaterial({
        map: makeTalismanTexture(),
        roughness: 0.94,
        metalness: 0.0,
        side: THREE.DoubleSide,
      });
      const slip = addShadow(new THREE.Mesh(geo, talismanMat));
      slip.position.y = 0.175;
      group.add(slip);

      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.06, 8), new THREE.MeshStandardMaterial({ color: '#991B1B', roughness: 0.9 }));
      cord.position.y = 0.34;
      group.add(cord);
      break;
    }

    case 'chia_khoa_dong_gi': {
      // Extruded ornate antique skeleton key
      const bow = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 12, 24), m.dongGi));
      bow.position.y = 0.135;
      const bowInner = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 8, 16), m.vangCu));
      bowInner.position.y = 0.135;
      const shaft = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0058, 0.11, 14), m.dongGi));
      shaft.position.y = 0.055;
      const collar = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.004, 8, 14), m.vangCu));
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.095;
      const bit1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.008), m.dongGi));
      bit1.position.set(0.018, 0.016, 0);
      const notch = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.011, 0.009), m.satRi));
      notch.position.set(0.024, 0.016, 0);
      const keyGroup = new THREE.Group();
      keyGroup.add(bow, bowInner, shaft, collar, bit1, notch);
      keyGroup.position.y = 0.02;
      group.add(keyGroup);
      break;
    }

    case 'cassette_khoc_dem': {
      // 1990s C-60 Cassette tape with dual spools & handwritten 1997 label
      const shellMat = new THREE.MeshStandardMaterial({ color: '#1F1E22', roughness: 0.36, metalness: 0.12 });
      const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.114, 0.022), shellMat));
      body.position.y = 0.068;
      group.add(body);

      const tapeLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.158, 0.072),
        new THREE.MeshStandardMaterial({ map: makeCassetteLabelTexture(), roughness: 0.8 })
      );
      tapeLabel.position.set(0, 0.076, 0.0116);
      group.add(tapeLabel);

      // Clear window strip
      const winMat = new THREE.MeshStandardMaterial({ color: '#453B34', roughness: 0.25, metalness: 0.2 });
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.026), winMat);
      win.position.set(0, 0.068, 0.0121);
      group.add(win);

      // Spools
      [-0.036, 0.036].forEach((sx, idx) => {
        const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.026, 16), new THREE.MeshStandardMaterial({ color: '#E2DDD4', roughness: 0.7 }));
        spool.name = idx === 0 ? 'spool_left' : 'spool_right';
        spool.rotation.x = Math.PI / 2;
        spool.position.set(sx, 0.068, 0);
        group.add(spool);
      });

      // Lower raised magnetic tape ridge
      const lip = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.022, 0.028), shellMat));
      lip.position.set(0, 0.018, 0);
      group.add(lip);

      // Loose tangled ribbon curve
      const ribbonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 0.008, 0.015),
        new THREE.Vector3(-0.02, 0.004, 0.065),
        new THREE.Vector3(0.03, 0.005, 0.052),
        new THREE.Vector3(0.06, 0.008, 0.018),
      ]);
      const ribbon = new THREE.Mesh(
        new THREE.TubeGeometry(ribbonCurve, 24, 0.0022, 6, false),
        new THREE.MeshStandardMaterial({ color: '#2B1B15', roughness: 0.4, metalness: 0.3 })
      );
      group.add(ribbon);
      break;
    }

    case 'bup_be_vai_be_an': {
      // Stitched rag doll with faded blue pajamas & missing left button eye
      const skinMat = new THREE.MeshStandardMaterial({ color: '#C6B39A', roughness: 0.94 });
      const clothMat = new THREE.MeshStandardMaterial({ color: '#586978', roughness: 0.96 });
      const hairMat = new THREE.MeshStandardMaterial({ color: '#1F1B1A', roughness: 0.92 });
      const threadRed = new THREE.MeshStandardMaterial({ color: '#B91C1C', roughness: 0.85 });

      const torso = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.064, 0.14, 16), clothMat));
      torso.position.y = 0.15;
      group.add(torso);

      const head = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 18), skinMat));
      head.position.y = 0.275;
      group.add(head);

      // Yarn hair cap + side braid
      const hairCap = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.071, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat));
      hairCap.position.set(0, 0.282, -0.008);
      group.add(hairCap);
      const braid = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.095, 10), hairMat));
      braid.position.set(0.066, 0.228, -0.008);
      braid.rotation.z = 0.28;
      group.add(braid);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0035, 8, 12), threadRed);
      tie.position.set(0.072, 0.195, -0.008);
      tie.rotation.x = Math.PI / 2;
      group.add(tie);

      // One button eye (right) & stitched X where left eye fell off
      const button = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12), new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.5 }));
      button.rotation.x = Math.PI / 2;
      button.position.set(0.025, 0.282, 0.062);
      group.add(button);
      const stitch1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.003, 0.004), threadRed);
      stitch1.position.set(-0.025, 0.282, 0.066);
      stitch1.rotation.z = 0.78;
      const stitch2 = stitch1.clone();
      stitch2.rotation.z = -0.78;
      group.add(stitch1, stitch2);

      // Arms & legs
      [-1, 1].forEach((side) => {
        const arm = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.12, 10), clothMat));
        arm.position.set(side * 0.068, 0.175, 0.01);
        arm.rotation.z = side * 0.45;
        group.add(arm);

        const leg = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.11, 10), clothMat));
        leg.position.set(side * 0.032, 0.052, 0.02);
        leg.rotation.x = -0.15;
        group.add(leg);
      });
      // Red wrist tie
      const wrist = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0035, 8, 12), threadRed);
      wrist.position.set(0.088, 0.135, 0.01);
      wrist.rotation.z = 0.45;
      group.add(wrist);
      break;
    }

    case 'bat_com_cung_cung': {
      // Ceramic rice bowl with blue rim + rice mound + upright wooden chopsticks
      const bowlProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.042, 0.0),
        new THREE.Vector2(0.046, 0.015),
        new THREE.Vector2(0.082, 0.052),
        new THREE.Vector2(0.094, 0.095),
        new THREE.Vector2(0.088, 0.095),
        new THREE.Vector2(0.072, 0.055),
        new THREE.Vector2(0.0, 0.04),
      ];
      const bowl = addShadow(new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 32), m.suCu));
      group.add(bowl);

      const blueStripe = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.004, 8, 32), new THREE.MeshStandardMaterial({ color: '#29487A', roughness: 0.3 }));
      blueStripe.rotation.x = Math.PI / 2;
      blueStripe.position.y = 0.082;
      group.add(blueStripe);

      const rice = addShadow(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
          new THREE.MeshStandardMaterial({ color: '#DFDCD2', roughness: 0.96 })
        )
      );
      rice.scale.y = 0.62;
      rice.position.y = 0.072;
      group.add(rice);

      [-0.011, 0.011].forEach((cx) => {
        const chopstick = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0055, 0.24, 8), m.goLim));
        chopstick.position.set(cx, 0.19, 0);
        chopstick.rotation.z = cx * -0.9;
        group.add(chopstick);
      });
      break;
    }

    case 'so_gia_pha_chay_xem': {
      // Charred genealogy ledger with stepped blackened edges & red cover
      const coverMat = new THREE.MeshStandardMaterial({ color: '#5A1B18', roughness: 0.88 });
      const charredMat = new THREE.MeshStandardMaterial({ color: '#1A1615', roughness: 0.98, emissive: '#3F0B0B', emissiveIntensity: 0.2 });

      const bottomCover = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.30), coverMat));
      bottomCover.position.y = 0.004;
      const pages = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.208, 0.032, 0.285), m.giayDo));
      pages.position.set(0.004, 0.024, 0);
      const topCover = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.008, 0.292), coverMat));
      topCover.position.set(0.002, 0.044, 0);
      const burnCorner = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.048, 0.08), charredMat));
      burnCorner.position.set(0.076, 0.024, 0.112);
      burnCorner.rotation.y = 0.25;
      group.add(bottomCover, pages, topCover, burnCorner);

      // Spine binding cords
      for (let i = -2; i <= 2; i++) {
        const tie = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.052, 0.008), new THREE.MeshStandardMaterial({ color: '#D4C59F', roughness: 0.9 }));
        tie.position.set(-0.108, 0.024, i * 0.055);
        group.add(tie);
      }
      break;
    }

    case 'guong_dong_bat_quai': {
      // Octagonal Ba Gua bronze mirror with cracked face & red tassel
      const outer = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.024, 8), m.dongGi));
      outer.rotation.x = Math.PI / 2;
      outer.position.y = 0.21;
      group.add(outer);

      const trim = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.01, 10, 8), m.vangCu));
      trim.position.set(0, 0.21, 0.011);
      trim.rotation.z = Math.PI / 8;
      group.add(trim);

      const mirrorFace = new THREE.Mesh(
        new THREE.CircleGeometry(0.095, 24),
        new THREE.MeshStandardMaterial({ color: '#6E7A82', metalness: 0.92, roughness: 0.18 })
      );
      mirrorFace.position.set(0, 0.21, 0.013);
      group.add(mirrorFace);

      // Crack lines across mirror glass
      const crackMat = new THREE.MeshBasicMaterial({ color: '#09090B' });
      [0.3, 2.2, 4.1].forEach((ang) => {
        const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.003, 0.09), crackMat);
        crack.position.set(Math.cos(ang) * 0.035, 0.21 + Math.sin(ang) * 0.035, 0.0145);
        crack.rotation.z = ang - Math.PI / 2;
        group.add(crack);
      });

      // Red tassel hanging below
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 8), new THREE.MeshStandardMaterial({ color: '#B91C1C', roughness: 0.85 }));
      cord.position.y = 0.035;
      group.add(cord);
      break;
    }

    case 'dong_ho_qua_lac': {
      // Antique wall pendulum clock stopped at 03:17
      const cabinet = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.66, 0.14), m.goLimDark));
      cabinet.position.y = 0.36;
      const crown = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.17), m.goLim));
      crown.position.y = 0.70;
      const plinth = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.16), m.goLim));
      plinth.position.y = 0.025;
      group.add(cabinet, crown, plinth);

      const dial = new THREE.Mesh(
        new THREE.CircleGeometry(0.11, 28),
        new THREE.MeshStandardMaterial({ map: makeClockDialTexture(), roughness: 0.55 })
      );
      dial.position.set(0, 0.50, 0.072);
      group.add(dial);

      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.01, 10, 28), m.vangCu);
      bezel.position.set(0, 0.50, 0.072);
      group.add(bezel);

      // Pendulum recess & animated swinging brass bob
      const recess = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.02), new THREE.MeshStandardMaterial({ color: '#0B0908', roughness: 0.95 }));
      recess.position.set(0, 0.21, 0.065);
      group.add(recess);

      const pendPivot = new THREE.Group();
      pendPivot.name = 'clock_pendulum';
      pendPivot.position.set(0, 0.35, 0.072);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.20, 8), m.vangCu);
      rod.position.y = -0.10;
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 20), m.vangCu);
      bob.rotation.x = Math.PI / 2;
      bob.position.y = -0.20;
      pendPivot.add(rod, bob);
      group.add(pendPivot);
      pendulum = pendPivot;
      break;
    }

    case 'chuong_gio_xuong': {
      // 5-tube darkened bronze wind chime suspended from wood crown
      const crown = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.024, 20), m.goLimDark));
      crown.position.y = 0.50;
      group.add(crown);

      const lengths = [0.22, 0.26, 0.30, 0.24, 0.20];
      lengths.forEach((len, i) => {
        const ang = (i / 5) * Math.PI * 2;
        const tube = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, len, 14), m.dongGi));
        tube.position.set(Math.cos(ang) * 0.062, 0.44 - len * 0.5, Math.sin(ang) * 0.062);
        group.add(tube);
      });

      const clapper = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.014, 16), m.goLim));
      clapper.position.y = 0.28;
      group.add(clapper);

      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.13), new THREE.MeshStandardMaterial({ map: makeTalismanTexture(), side: THREE.DoubleSide, roughness: 0.9 }));
      tag.position.y = 0.095;
      group.add(tag);
      break;
    }

    case 'lu_nuoc_gieng_troi': {
      // Glazed terracotta rain jar (chum sành) with dark water surface
      const jarProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.16, 0.0),
        new THREE.Vector2(0.24, 0.14),
        new THREE.Vector2(0.28, 0.34),
        new THREE.Vector2(0.24, 0.52),
        new THREE.Vector2(0.17, 0.62),
        new THREE.Vector2(0.20, 0.67),
        new THREE.Vector2(0.18, 0.68),
        new THREE.Vector2(0.15, 0.61),
      ];
      const glazedMat = new THREE.MeshStandardMaterial({
        color: '#4E2E20',
        roughness: 0.34,
        metalness: 0.08,
        side: THREE.DoubleSide,
      });
      const jar = addShadow(new THREE.Mesh(new THREE.LatheGeometry(jarProfile, 36), glazedMat));
      group.add(jar);

      const water = new THREE.Mesh(
        new THREE.CircleGeometry(0.16, 28),
        new THREE.MeshStandardMaterial({
          name: 'water_surface',
          color: '#0D151D',
          roughness: 0.05,
          metalness: 0.45,
        })
      );
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.59;
      group.add(water);
      break;
    }

    case 'dai_radio_den_pin':
    default: {
      // 1990s corroded tin cylindrical flashlight
      const body = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.19, 20), m.satRi));
      body.rotation.z = Math.PI / 2;
      body.position.y = 0.04;
      group.add(body);

      const head = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.029, 0.068, 22), m.satRi));
      head.rotation.z = Math.PI / 2;
      head.position.set(0.118, 0.04, 0);
      group.add(head);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0045, 10, 22), m.dongGi);
      rim.rotation.y = Math.PI / 2;
      rim.position.set(0.15, 0.04, 0);
      group.add(rim);

      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(0.044, 22),
        new THREE.MeshStandardMaterial({
          color: '#FDE9B5',
          emissive: '#D97706',
          emissiveIntensity: 1.65,
          roughness: 0.15,
        })
      );
      lens.rotation.y = Math.PI / 2;
      lens.position.set(0.151, 0.04, 0);
      group.add(lens);

      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.018), new THREE.MeshStandardMaterial({ color: '#991B1B', roughness: 0.6 }));
      sw.position.set(0.02, 0.068, 0);
      group.add(sw);
      break;
    }
  }

  return { group, animatedMaterials, pendulum };
}
